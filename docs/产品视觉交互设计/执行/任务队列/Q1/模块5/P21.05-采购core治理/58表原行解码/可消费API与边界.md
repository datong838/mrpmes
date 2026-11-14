# 58表原行有限解码：交审说明

2026-10-27。此包只新增configurationGovernance中的四文件（decoder、catalog生成器、catalog、作者verify）；未改六表auditor、codec、政策或四Schema稳定文件，未安装依赖、全局build、挂载/HMR、Git或真实业务。

## 输入、输出和摘要

`decodeCorePurchaseSourceRow({table, modelPointer, canonicalRowBytes, rowDigest})` 只接受这四个自有字段。table限定58张准确原表，modelPointer必须与原161 `/tables/N`相同。row bytes必须是`q1.purchase.core.canonical.1`原列对象的规范字节：拒重复JSON键（含转义同名）、非JSON、非规范空白/键序、NUL键值、缺列、多观察列；不填NULL/default。原jsonb仅保其JSON数据，不补成空对象。

`corePurchaseSourceRowDigest(table,row)` 返回
`coreDigest('input', {profile:'q1.purchase.source-row.candidate.1',table,modelPointer,row})`。
这是新增独立本地传输摘要，沿已对齐codec角色域分离，保原大小写/原数组/精确数字字符串。它不是161新增列，不证明477原哈希兼容，不是已采用revision最终content codec。用T/B等其它角色摘要会被拒。

`corePurchaseSourceValueEqual(type,a,b)` 提供有限类型语义比较：UUID大小写相同身份；bigint和numeric精确比较；timestamptz以微秒及显式offset比较。不为比较改原行字节或重签历史。

返回冻结副本：`decoded/typeShapePassed`仅表示有限解码未发现错误且没有未知类型；`issues`列实际失败；`unresolvedChecks`列未实现原CHECK/未知类型/SQL NULL歧义；`checksVerified`只列实际有限执行的CHECK（可含SQL UNKNOWN）；`externalFK`列每个原FK的目标表/列和“未提供目标行未证”或SQL MATCH SIMPLE空分支；`unresolvedUniqueness`明确单行接口无完整关系，未证明PK/UNIQUE全集合。`typedJsonbPending`逐原字段列未绑定具名正文Schema。任何情况下`passed/authorSourcesComplete/reportAuthorized`始终false。

## 原列解码profile

58表全部实际类型已具名支持：uuid、bigint、integer、boolean、date、timestamptz、text、varchar(n)、char(n)、numeric(20,6)、jsonb。源catalog按原模型SHA `46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63`逐字生成；原表定义、CHECK、FK、nullable及真实pointer全保，不把观察字段当raw。

bigint为规范有符号十进制字符串，范围[-9223372036854775808,9223372036854775807]，无加号/前导零/负零。各正版本约束在已实现原CHECK另外执行，不能把“bigint类型”默认为“版本必正”。numeric(p,s)为无指数/加号/前导零/负零的精确字符串，整数位<=p-s、小数位<=s，不静默舍入或float；原值字符串保留。INTEGER按有符号32位且JSON安全整数。

日期有限profile为四位正年ISO日历；timestamptz须秒、显式Z或±HH:MM，最多六位小数，offset不超15:59；按精确微秒比较。本包不模拟PostgreSQL所有可接受日期拼写/无穷值/舍入，超profile值拒绝，不称SQL完整兼容。

字符类型拒NUL、按Unicode码点核n；char(n)这里只核长度上限，不模拟填充及尾空格比较语义。jsonb经过严格JSON解析、原键值NUL检查；实际typed内容和Schema均未绑定，不凭对象/数组/标量形状称完整。

**jsonb literal null无法仅凭四字段包装区分SQL NULL与JSON null**，无论原列nullable与否都记录`sql-null-vs-json-null`未证，不能默认已确认SQL空。普通非JSON列null可按SQL空检查nullable。未来如需独立封闭传输`sqlNullColumns`证据，由总负责人另采纳；本包未改稳定四Schema或161列。

## CHECK、FK与未证范围

仅支持原CHECK的有限固定语法：integer/bigint与整数常量比较、单列受控字符串IN枚举、精确hash/subject_kind固定regex、jsonb_typeof(...)=object、已通过精确numeric解码后的非NaN、UUID previous_revision_id非自指。其他117种原CHECK表达式中的未支持项逐条保原表达式和`check_not_implemented`；不eval SQL、不假TRUE。普通SQL NULL引起已实现CHECK UNKNOWN按CHECK可接受保存；jsonb null仍保持歧义未证。

FK仅交出原义务，未提供同tenant目标行不称存在。即使目标表位于58表目录，也不把“目录存在”当“原行存在”。此包无关系集合输入，故不证明PK/唯一键、范围/并发、自然人独立、当前IAM、原政策、生产工单/用途父、checker算法采纳、来源全集合、报告或批准。

## 作者验证及交审

`buildCorePurchaseSourceRowCatalog.py --check`核58表及准确原源；`verify-core-purchase-source-rows.mjs`首轮36组，包括58表字段类型覆盖、正常行、NULL/缺列/多列、极值/越界bigint/numeric、UUID/精确微秒语义、NUL、严格JSON、错表/指针/摘要角色、jsonb空对象及null未证、复合CHECK未证、不改原件。作者核为有限局部证据，不能当独立验收或collector通过。结果和源码pin位于本目录，请模块5负责人独审。

# 销售工程计划当前源编码与草稿内容及BIGINT版本设计

2026-10-17；MEM-0322。working134仍831表/12786列/7473外键；完整v0.7不切。不执行SQL或任何数据库操作。业务链见[系统436](../../system/新MES系统设计/436-U22销售工程计划五十七入口现行来源与完整业务链设计.md)。

## 1. 物理源编码和稀疏范围

actual134的675表10644列组成当前码册：484域内/已有来源并集与191个FK父类型补充。FK类型闭包不等于查询计划，不逐动作全读675表；profile→受信分支编译→required/NA/excluded→真实根/完整子集/竞争/下游谓词才决定实际读取。编码详[完整列/PK](../../system/新MES系统设计/全波次设计附件/U21完整契约/chain436/销售工程计划134物理源编码与外键父码册.json)。

raw稀疏sets严格等于受准required+NA，遗漏/排除均有原分支证据。源行仍完整列，decimal/有符号BIGINT、smallint、二进制及数组维度/NULL语义固定，不把历史原件改当前摘要。深层同父/竞争全集/新插入/权限和锁跨度由guard及谓词/范围围栏保证，不能说有PK/FK就已保证。

## 2. 三类真实内容与新精确版本

新外层57操作保原业务参数和领域结果，用独立native Schema选定原oneOf版本；28无URI原角色按原路径/字节保存，不杜撰旧URI。159整数版本/序号改精确正BIGINT字符串，261原字符串范围统一，上界9223372036854775807；物理BIGINT源保最小负值。数量、金额和普通计数不混作CAS。

八族content Schema解释domain_draft_revision.payload；六类顶层行codec解释domain_draft_line.line_payload，原嵌套工程/质量组行角色仍按原完整目录。真实schema_revision_id/line_digest与不可变来源修订关联，不用完整request Schema冒行内容。新响应返回真实原修订/Schema/digest和已落source lines的registry；原稿不覆盖，新稿不先编造未来正式ID。

order.remaining固定实际series/Q/F/C/R、原腿/关闭，impact.current固定多域真实影响与实际处置，新的source/guard连接当前读视图；既有原批准请求、原报告等冻结依据保原字节，当前有效性另外核。全部原单转正和工程/生产来源映射仍单外层事务及真实receipt/resultSnapshot，不拆正式事务来满足分页。

## 3. 134员工债务与销售报价约束

financial_document已区分business_partner/employee且partner_id可空。报价财务接受必须沿financial_document_line查真实FD，核kind=business_partner与报价实际customer/法人/币；不能NULL外键旁路后接受员工报销债务。员工个人也可另有客户身份，但两个债务域不合并。原接受/反向容量和已结历史不改，不因成本归属或客户报价接受生成银行付款。

生产source_origin依真实销售或整单批准备货、原draft line/schema/digest出生，stock不造订单；当前客户归属沿真实allocation/合法后续变化。订单和排程关闭/重开分别按原movement/capacity净量，不恢复物理hold或既有已履约量。时间RANGE分区与租户横向路由仍分开设计。

## 4. 证据与未完

172父/171 native完整比较、428新角色、675表列/PK与1014整数边界参考均为静态设计核查，未运行数据库或完整Schema引擎。56页462读字段原样复用，当前133/362动作对具134来源设计，余229；不冒100%旧能力已证明。全部831表逐表分区/唯一/FK/排斥与租户路由、26规则、容量恢复SLO和全轮终审继续。

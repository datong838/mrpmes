# MEM-0509 P3：现金原源一次纳入与账户契约差异

Rules：只完善方案；旧资料/完整156只读；本专题只写P3目录。共享模型、正文、项目记忆、注册、根序与导航由主代理串行合并；本包不分正式AV、不扣426，不执行SQL、KMS、银行或产品编码。

## 阅读顺序与交付状态

本篇 → [完整模型差异](完整模型差异候选.json) → [45非空字段来源](45非空字段与具名来源映射.json) → [准确接口差异](准确接口差异清单.json) → [35定义候选Schema](contracts/现金账户与具名来源候选.bundle.schema.json) → [资料生产与当前准入](资料producer与当前准入职责.json) → [closure跨协议政策影响](closure跨协议政策影响矩阵.json) → [有限自审](有限结构自审报告.json)。原来源指纹见[基线pins](基线pins.json)。

候选包含7个财务入口B/R共14定义，保原unit/AV/page仅作追溯，候选B不沿用已登记身份冒新注册。新增四类现金资料、关户非秘密摘要、原源登记及closure局部安全角色、专用政策叶，合计35定义。它们是完整字段候选，不代表全套native治理/五角色/全部安全运输新响应已经采用。

模型提案为4新表/60列/26个新表FK（准确数以JSON为准）；完整156当前仍886表/13793列/8034FK，本包不切换。共享依赖明确列原表摘要、完整旧列/唯一/CHECK/FK与精确请求变更，不能假称独立闭包已经成立。

## 1. 管理代码与首次现金装配

银行、现金新create B明确accountCode为1—64字符，长值拒绝，不截断；bankName保2000，cash新增displayName为1—200。结果增加真实根版本；cash create还返回真实initialCustodyEventId/openingFactId。cashAccountId准确指cash_vault，不存在cash_account表。

保留openingSourceRevisionId，但准确限定为CashVaultOpeningAdmission.v1。它引用真实已签发的CashCountEvidence.v1、CashRecipientConfirmation.v1、CashSourceWatermark.v1；三处DocRef的schemaCode分别封闭到准确角色，不能互换文档类型。具名完整包当前属候选，不把早期一个自由UUID字段解释成已有全部能力。

盘点由实际人员形成；受领由真实保管人确认，服务只能受权记录和核验；collector采原台账与全claim真实完整水位，不能把max(created_at)、首屏或零成员自报当完整。金额为精确非负numeric(20,4)字符串，真零也有实际证据且执行一次纳入保护。当前purpose/政策/资料签发与本次native最终批准分别核，不要求未来vault、claim、回执或执行proof作为输入。

45个实际非空列逐一有来源，另外明示initial old custodian/previous/old confirmation为SQL NULL；同事务创建vault/subject/initial custody/opening/claim与真实签收结果。原vault的subject及current custody复合FK已是initially_deferred，保其装配语义；不能为插入方便永久留空或取消责任。

## 2. 原源身份与全时间一次纳入

- cash_opening_source_identity：先由受准流程真实登记的跨日期/文件稳定现金保管源；原完整source_identity_value保2000，system/register code来自受准目录。可信固定分帧SHA256只作目录键，命中必须逐完整原元组精确比较；碰撞/原材料不全拒绝，不换盐或用新文件ID造新源。当前row_version与registered/claimed/restricted/retired受同序writer控制。
- cash_opening_source_claim：同一source、同一vault、同一初始opening分别全时间唯一；真零同样claim。claim与正式opening及source推进claimed在同事务完成；日后期初更正保原claim，不重建第二次纳入。换代码、文档、日期或重新注册别名不能重复确认同一现实存量。

原source无行时按已有法人/政策祖先与固定自然谓词保护absence，结合全时间唯一及适用SERIALIZABLE重验。已有source按真CAS、完整claim集合与共同全序锁重核；所有登记/导入/纠正writer必须共同采用。源的拆分/合并/重命名要独立受准连续关系，不能让普通建账人员自行换目录代码绕过。

claim对opening的复合FK要求新增共享UNIQUE(tenant_id,id,cash_vault_id,legal_entity_id,currency_code,basis_kind)，使真实同vault/法人币及approved_opening被绑定；原156尚无此完整唯一。该一项交主代理新增，原opening列/其它约束不改。缺行保护、长元组digest实际正确及所有writer采用仍不是CHECK自证。

## 3. 关户原件、核验与非秘密摘要

新bank_account_closure_assessment与其evidence成员独立记录真实外部关户责任核验；旧所有权核验仍是旧事实，不能充外部关户。summary只从实际verified_closed assessment生成BankClosureVerifiedSummary.v1；close新B只收closureSummaryRevisionIds，并核真实内容、当前账户版本、政策、完整未决资金依赖及独立批准。成功R的closed只表示本地新增用途被关闭，不发送银行指令。

敏感关户原件不能走普通文件或AI。156原两evidence_kind与旧requestReviewGrant的ownership目的精确硬限制仍保原记录；本包只请求两物理kind CHECK增加bank_closure_confirmation、upload grant CHECK增加专用bank_closure_evidence_upload，所有旧额度/窗口/清单/扫描/保留/销毁/当前许可守卫保持。两个typed政策新叶必须独立签发、用途/profile准确匹配，不拿联合根、同kind字符串或旧采纳自动授closure消费。

[跨协议矩阵](closure跨协议政策影响矩阵.json)定位107全部11协议、22原Schema及5相关政策叶：新begin、review grant、assessment有局部准确候选；其余运输/多状态响应、原键对账、字节读取、扫描回调仍须新purpose准确消费者联合装配。只扩物理CHECK不能称107已支持。

固定负守卫：closure证据不进入旧recordVerification，不生成ownership verified，不被bank activate/resume当核验依据；新task/grant/上传许可不跨purpose复用，不授一般AI、普通file或Wiki读取。扫描clean仍只证明字节准入；新类别不自动证明银行事实。

## 4. 自审结果与剩余

253项有限检查通过，包含四表元数据/真FK类型和目标唯一（显式计待合并共享唯一）、60列具体业务含义与来源、45非空映射、35定义元结构及78合成Schema例。原56例在严格新bundle重新运行，另加22个表示边界：正BIGINT上界/越界、numeric(20,4)上界/NaN/第五小数、Digest/数字/时间末尾换行、非法2月30、闰年及date-only等。

所有新pattern原尾部$加严格终止(?![\s\S])。FormatChecker显式用Python内建datetime/date实际日历校验，避免缺可选date-time依赖导致format被忽略；不因此宣称完整业务值或可信生产者已验证。首次描述检查发现空/过短字段说明，已按真实业务值源补齐60列后重核，未放宽检查。

未执行SQL/真实producer/签名/权限/银行/KMS/并发或企业验收。完整native角色、所有writer、根目录（cash_vault及新source根）、七治理/final、岗位输出和sharedDependencies尚需主代理整组采用；426及财务54不在本专题扣减。

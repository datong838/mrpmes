# MEM-0510 P3：七账户现金入口与专用关户完整契约候选

Rules：本轮只完善方案和Schema描述；旧资料、509封定包与完整157只读；只写本P3目录。共享模型、计划、记忆、注册、根序和导航由主代理维护。本包无产品实现、正式新AV、数据库/KMS/银行操作，不扣426或财务54。

## 阅读导航

1. [7准确身份与原503/root509完整差异](7准确入口原503与root509完整差异映射.json)：保原unit/AV/page，7套完整B/R共14定义，当前候选没有新注册AV。
2. [自包含完整候选Schema](账户现金与专用关户完整候选.bundle.schema.json)：102定义，包含完整B/R、20技术操作请求/响应、多状态资源、现金与关户具名内容、五政策准确叶。
3. [91字段实际来源与效力](7业务结果逐字段真实来源与效力.json)：每个B/R叶的值源、157真实字段与类型、历史/当前/新值/私有比较角色；不是按字段名猜物理列。
4. [20技术运输目录](专用closure20运输与精确角色目录.json)：请求/响应定位、实际主实体、raw bytes边界及原结果/当前读取的区别。
5. [producer、当前读取、历史重放及五政策](真实producer当前读取历史重放与五政策职责.json)：任务真实生产、受权核验与人的职责、私有上传/扫描/每段读取、未知恢复与留存。
6. [旧17协议拒绝与新版本矩阵](旧17协议精确拒绝与新版本映射.json)：34原Schema的准确字节和旧kind/purpose约束，新closure消费者/旧ownership拒绝边界。
7. [157实际字段码册](157真实字段键与安全禁止投影码册.json)：36相关表/534字段及真实键约束，仅元数据依据，绝不是把全表交普通collector、AI或Wiki的授权。
8. [独立引擎与有限边界报告](独立引擎与有限边界自审报告.json)、[基线阅读pins](基线与原文阅读pins.json)。

主基线为完整157：911表/14214列/8221FK/13月载荷，以及root509的37定义覆盖。没有回退P3原509初稿中“closure必须先有旧ownership verified”的过约束；没有把旧35定义初稿冒成当前权威。

## 七入口的实际新语义

银行createDraft保持号码安全版/真实identity一次绑定及原ownership类别证据；账户管理码统一64，拒C0/C1和首尾ASCII空格，不静默trim或截断，bankName仍2000。draft不自动启用，close仍保持原有据外部关闭语义，不暗加无证draft本地退役。

closure assessment的旧ownership引用明确可NULL；有值只作真实同账户/号码历史上下文，不能代本次外部关户。review_purpose与真实专用task含purpose六列强父存在于157；verified_closed/rejected及真实外部日期/拒绝原因分别保真。schema中的checks/verdict、UUID和常量仅是声明形状，云端仍须核真实原证、当前人/目的/任务/政策/范围与独立批准；全true不自授成功。

现金create保明确displayName、真实原源identity与一次claim、具名opening三证、45非空字段值源；真零期初同样占一次纳入。transferCustody的movementWatermark在本510候选明确为cashwm1:真实已有文档UUID:SHA256，解码CashCustodyWatermark.v1，原2000任意字符串语义不再被当成可信水位；这是明确新候选差异，原509/503归档不改。watermark捕获全部期初/正反向移动/当前保管头，后继新增与回填有效日都在锁内重核，交接不产生payment或cash movement。

resume中的riskResolutionRevisionId明确加载真实具名BankRiskResolution.v1，包含真实原限制签收、风险来源与已经发生的解除依据；有普通文件UUID或政策UUID不等风险已解除。两种新具名文档都是待签发/登记的设计，不声称运行注册表已有资料或证据。

## 三种角色必须分开

|角色|本包明确职责|不得推出什么|
|---|---|---|
|原结果lookup|按可信tenant/原责任人/原operation/原稳定key，真实secure operation receipt与冻结canonical原结果按原Schema返回|旧task/grant曾有效不授今天读字节；not_found/unknown不准换key再执行|
|当前资源/字节读取|当前人/设备/会话/用途、真实task/grant/证据control/摘要/窗口/吊销逐请求逐段重核|历史签收或当前UUID存在不授原件；不能completed→open恢复权限|
|真实新执行|明确合法新业务意图、当前准确政策/profile/算法/人/批准/来源/完整根及final|超时不是新业务意图；输入checks常量不是实际证据|

技术写操作的原key重放按真实冻结响应；当前资源状态另由get查询，不能用今天状态覆盖原结果。多状态Schema列允许状态词汇，不代表可以任意拼状态。号码原值、密文/指纹、比较材料、原件/OCR/对象位置/密钥句柄不进入普通raw、AI、Wiki或一般回执。

157没有reconciliation_task实体。本包unknown只给真实已确证的operationReceiptId或NULL以及重查提示，不预造reconciliationTaskId；签收不存在/无法确认不等未执行。对象存储写成但DB签收未知，按原session/partNumber/摘要/实际对象版对账，不另造块或消耗两次额度。

## 专用closure运输和政策闭环

20候选技术操作覆盖task create/get/cancel、evidence begin/get、upload grant get、putPart/parts/seal/abort、可信scan callback、review grant申请/get/revoke、原件字节/read status、assessment、summary签发/get及原键lookup。

新任务由真实受权指派者选择已有账户/当前号码/具名核验人、真实期限及独立责任依据形成；成功才返回taskID。任务创建请求给lifecyclePolicyRevisionId，但实际task.policy_revision_id必须存其完整lifecycle参数引用的真实ownership_verification政策版；不能直接存lifecycle UUID。grant再匹配task实际政策、专用closure profile/算法IO与当前权源。原lifecycle→核验版冻结关系保原文/结果；今天资格另核。

evidence_intake、scanner_profile、scan_admission、ownership_verification和account_lifecycle五叶精确分工。新closure类不能进入旧recordVerification，不能产生ownership verified、activate/resume资格或一般AI原件权限。旧17协议实际UUID参数很多不能靠Schema识别引用对象的purpose，所以矩阵明确固定消费者真实资源目的拒绝；两处旧硬限制（begin两类enum、reviewGrant ownership常量）不能冒充全部旧服务已经运行拒绝。

上传每块重核真实session=open、专用uploadGrant、当前责任人/期限/配额/内容，同块同内容重放不重复预算。seal用完整非空冻结清单，初始parts快照可以真实空，seal不能0字节；扫描只有真实clean才有安全证据ID，error/blocked不冒clean。provider报告和客户verdict均不自证，回调者、实际私有字节/manifest/digest/受准scanner与准入政策全部核。

原件只专用责任视图、raw bytes，no-store，不给公共URL/原文件名/普通下载/OCR或AI。每段单闭区间用精确整数，范围/字节数/许可须实际核。原readKey已授权或发送时只返回原状态，不自动重发字节；续段或真实再次读取需合法明确意图和当前资格。authorized、sent、denied、delivery_unknown分真；吊销拦后续授权，已发送字节和人工截图不能技术撤回。

summary从真实已提交verified_closed assessment及完整成员产生，旧task可以已经completed，这是历史责任事实；不能为了生成摘要强迫重开任务。今日summary生产者仍有当前非秘密投影权，今日读原件则另需当前task/grant权源；两者不同。KMS/网络/私有对象操作在业务锁外，PG真实元数据/控制/签收/结果按同片事务，绝不宣称跨对象存储单一ACID。

留存另用原retention政策与真实evidence control/legal_hold/引用。erase_requested/erase_failed/unknown不写成erased；真实确认后才记erase_confirmed与当前已毁状态。恢复先合并权威吊销/销毁墓碑与禁用密钥事实，不因旧备份复活已毁字节。

## 自审结果和后续

593项有限检查全部通过，其中204个合成Schema案例。包含102定义元结构与全部局部引用，7完整B/R、20请求及全部20响应的已知/拒绝/未知分支，任务/上传/扫描/原件许可多状态、NULL旧核验、rejected日期、BIGINT/金额/NaN/末尾换行、真实日历、管理码/显示名、原未来字段/自授执行拒绝等。FormatChecker显式以Python内建日历检查日期，防可选date-time依赖缺失导致漏验。

错误UUID用途另有合成角色匹配见证：把lifecycle版存task政策、grant错核验版、旧ownership目的复用均拒绝；相同错误用途的UUID结构本身可以通过Schema，报告明确不冒真实注册表加载/签名/权限验收。闭区间算例只是设计关系，不是实际网络发送或并发验证。

仍未完整采用：当前/必要历史/条件source固定谓词和捕获、七治理、全根/缺行/所有writer/final、完整五角色及七岗/报表/AI-Wiki输出。当前151来源/502角色不因本包变化自动升级；两作者/新技术操作无正式新AV，426与财务54不扣。主代理整组复核后串行同步记忆与导航。

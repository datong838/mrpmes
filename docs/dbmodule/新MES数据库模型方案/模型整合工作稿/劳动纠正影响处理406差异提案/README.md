# 劳动纠正影响处理：独立字段与约束差异提案

## MEM-0414 完整整合候选入口

两张406处理表、37字段、15FK及两项既有唯一已合入[完整140候选](../劳动纠正处理140整合候选414/README.md)：852表13165列7705FK、13月载荷，另补两条事件不自指局部CHECK。139、407/408原字节和现行接口选择保持。本目录以下“未整合”均是406—408历史截点；不再以“未有完整模型”为当前缺项，但当前来源/guard/编译/消费者的精确采用仍待。


MEM-0406，候选，未整合进139。依据62/MEM-0405、126/133、500/505及139真实定义；只方案，无DDL、数据库、权限或程序变更。先定义业务完成判据，再列字段与跨表约束。本提案不把“纠正提交成功”升级为工资/成本已经调整完成。

## 1. 不覆盖原影响，追加处理证据

保留labor_correction_payroll_impact和labor_correction_cost_impact原行及捕获版本/required_action。新增两类不可变处理事件，分别归工资和成本领域：同一影响可以有草稿、正式结果、独立核验、发现失效后重开等多条历史，不能把原影响的required_action改成已完成，也不能覆盖旧处理证据。

每个影响本身是既有真实串行协调根。新事件使用event_no连续序列和previous_event_id完整同影响链；首事件唯一、一个前驱最多一个后继。当前处理进度按链末事件解释，但原处理结果在核验截点之后是否仍有效，还必须核当前领域状态。后续结果被撤销或源再次纠正时，界面立即标待复核；异步重开事件迟到不能让失效结果继续显示完成。

这是普通租户业务全时间事件表，routing_unit=tenant，与该租户工资/成本/报告根同片，不按created_at分区。预计增长或冷热归档另按实际容量评审；不能为分区破坏前驱唯一与跨月同影响链。时间索引只用于查找，不作为业务身份。

## 2. 字段与物理约束

[完整字段字典](字段字典.csv)逐列列类型、NULL及职责；[结构差异](schema-delta.json)含两新表、真实目标FK、两条既有表唯一增补及逐表CHECK/唯一/索引。此为独立差异，未把新对象算入当前850表/13128列，也不预先称它是模型140。

两表共同字段：id/tenant/created_at/created_by、impact_id、event_no、previous_event_id、event_kind、stage_code、idempotency_key、intent_digest、observed_at、target_receipt_id、target_result_document_id、evidence_schema_revision_id、evidence_document_revision_id、evidence_digest。工资另有target_run_id，成本另有target_calculation_id和target_context_id。事件event_kind=progress/verified/reopened；不允许UPDATE/DELETE，不伪造row_version。

跨表强约束：impact_id真实指本类影响，前驱三列FK强同租户/影响；目标结果三列FK(tenant,result_id,receipt_id)指command_result_document新增的对应唯一，不能拿另一次回执搭配。成本context三列FK(tenant,context_id,calculation_id)指真实context新增对应唯一，避免context属于另一成本计算。工资run、actor、证据Schema和证据修订各有真FK。NULL分支用显式IS NULL/IS NOT NULL，不能借SQL三值绕必填。

这些FK证明存在与身份组合，不证明“结果确实处理了本影响”。同员工、同金额、同订单或相近日期均不足；还须下面的确定性内容核验。跨文档摘要一致不等独立批准或当前授权。

## 3. 分阶段完成判据

|领域阶段|必须核验的实际结果|是否可显示本项处理完成|
|---|---|---|
|payroll_recomputed|真实新/修订工资批次的原结果，完整涵盖本影响所涉原劳动→resolution→有效替代/撤回来源|仅原required_action允许草算重建且精确源归约通过时可verified；不能显示工资已发布|
|payroll_adjustment_drafted|真实调整草稿及原责任映射|只progress，不能verified或显示已清偿|
|payroll_published|真实发布批次、相关个人statement/经济责任basis与原影响及更正源的完整映射|满足原调整/批准/期间及责任守恒后可verified；仍不代表银行已付|
|cost_calculated|真实计算及不可变context/result、受准当前来源与本影响覆盖范围|仅原required_action允许重算且完整时可verified；不冒正式成本head已换|
|cost_published|真实发布结果、实际context/当前scope/head及完整更正源覆盖|满足原冻结发布/预算/比较器条件后可verified；不冒总账/估值已变|
|cost_no_change_verified|conservative_order_scope内完整重核，确定本次更正不影响该原计算的实际计价输入/结果|具名受权核验及固定证据齐才verified；不能仅因两次总额相同判无影响|
|reopened|新来源或原处理结果失效的受准证据|不要求虚构目标回执/run/context；保原链并显示待复核|

工资原required_action=adjustment_required时不以recomputed或drafted结案；成本原调整要求同样不能以草算替代正式发布。原pending_recompute只允许相应重算或更高正式阶段，具体政策不得降低已发布事实所需处理。若实际原值不在已支持枚举，拒绝该组合，不任意字符串匹配。

原工资80已付70，调整草稿85只能显示草稿待发布、原责任仍欠10；发布85才成为欠15，处理事件不创建新付款。成本no_change是本影响在指定源截点已核无实际改变，不代表整订单所有成本永远无影响，也不删除保守影响行。

## 4. 核验证据的固定内容与来源

证据以严格角色payroll-impact-handling.design.406.1或cost-impact-handling.design.406.1登记，不接受任意附件或AI文本。固定正文包含：tenant/impact/correction/report、原影响捕获版本和required_action、本次event/stage/observed_at、精确目标合同/profile与原回执/结果身份、原已用输入/输出Schema及摘要、实际readView/来源完整性、逐条劳动resolution的old/new/withdraw映射、当前有效状态、相关工资源/行/run/statement/basis或成本计算/context/五源/范围/head映射、受准核验算法修订、结论与缺项、当前执行者及受准发行来源。

逐条映射必须完整且唯一，撤回明确说明如何排除/反向，替代明确新来源，add明确真实新增劳动；不能仅在输入数组提到correction_id就算已处理。工资始终保持员工、真实雇主、责任期和币种；成本保其原conservative_order_scope与精确内容核验区别。结果原件不得反指包含自身的完整处理事件/最终外壳而形成摘要环：先冻结目标原结果，再生成核验证据，最后追加处理事件。

proof不可只放hasHandled=true或一个hash。精确证据Schema与现行调用Schema的采用列入后续差异整合，未整合前仅候选，不能声称当前597全部消费者已支持；本提案不是绕过1499未完成类型的通用object通道。

## 5. 写入者、并发与原子性

普通工资/成本命令仍产生自身结果，新增处理记录由同一领域受限内部步骤追加；不增加给普通客户端的“标已解决”按钮，不调用第二遍原业务端点。目标结果已封存后可在原事务末尾追加事件，或由受准对账步骤只读核验既有结果后追加；后者只登记证据，绝不重做工资/成本效力。

impact_id真实行可作为串行协调根但无CAS版本，不填expectedVersion=0/1；在共同根计划中先登记本影响与全部工资责任/run、成本scope等准确类别，按515统一全序取保护。目录准确扩展/Schema尚未采用前，不把新增两表称已兼容44根计划。持锁后读取完整前驱链/当前结果/原源及新行谓词，事件号须前驱+1；唯一冲突在新有效事务按原idempotency_key核对，不继续旧视图。

同一impact与idempotency_key/intent返回原事件，异意图拒绝。网络unknown只查原链和稳定键，不重新计算、发布或生成新银行动作。一份真实目标结果可以处理多个实际影响，但每个影响分别完整核验并登记，不能把target_receipt_id设全表唯一。

源再次纠正、发布撤回、可比head变化或受准核验结论推翻时，通过当前有效性检查阻止误显完成，并追加reopened；之后再完成须新证据/事件。历史verified永不回写为别的结果。当前进度与历史审计读取均核今天权限；生产岗只见获准交接状态，薪资明细/私有原件不因处理事件可见而公开。

## 5.1 前驱迁移与登记意图的固定规则

首次事件只允许progress或verified；没有前态不能reopened。progress可追加progress、verified或reopened，verified之后只允许reopened，reopened之后可追加progress或verified；同一成功键只重放原事件，不生成新迁移。verified后发现新待处理阶段，先明确重开原因，不用一个较低阶段progress悄悄覆盖完成。

登记意图规范版本为impact-handling-intent.406.1：有序字段tenant_id、impact_id、event_kind、stage_code、observed_at、target_receipt_id、target_result_document_id、领域目标ID、evidence_schema_revision_id、evidence_document_revision_id、evidence_digest及本稳定idempotency_key。UUID统一小写规范串，摘要小写hex，observed_at统一UTC到微秒；可空目标使用显式NULL。以固定字段次序的JSON数组、无额外空白、严格UTF-8规范字节计算SHA-256，不用浮点或本地时间文本。自动生成的id/event_no/previous_event_id/created_at/created_by不参与业务意图摘要，但登记者身份与权限另核，重放仍核当前可见权。

当前观察时间来自受信核验过程，不由客户端任意填；所有证据里的同截点须按原格式规则一致。相同稳定键却目标/阶段/证据变化即冲突；要表达新的处理事实，使用受准新登记意图并遵前驱迁移，不能重用旧键覆盖记录。目标原回执必须是该准确合同的完整成功结果且实际效力与所称阶段一致，不能仅凭completed_at非NULL认成功，失败/unknown回执不成为verified证据。

## 6. 采用影响与本轮完成边界

62和65/66增加阶段化显示；HR-02/03、FIN-05使用精确impact→处理事件→原结果，RPT-019/017等仍按自身数据集粒度读取，不因本提案自动增列或计额。域岗位Wiki解释处理完成与工资发布/支付、成本发布之间的区别。

本轮完成独立字段/键/NULL/前驱/原结果/阶段和恢复设计；未更新139主模型、475码册、511读取或512/515写目录。后续采用必须一次评估模型、来源/内容Schema、写入者准确类别、页面/输出/知识及正常/冲突/unknown/权限场景。提案有精确待采用项，不把“已写提案”当闭环已经发布，也不扩大旧MES物理依赖。

## 7. MEM-0407 固定证据与岗位读取类型

本节先定义证据和读取责任，再提供[类型目录](407证据读取候选目录.json)。工资、成本证据各一个封闭Schema，另有同影响读取请求及两个领域响应；均为独立差异候选，不修改既有597动作或139来源Schema。所有object封闭、关键字段必填，原生数值版使用正BIGINT十进制字符串且另核上界；不以布尔complete或任意object充真实内容。

证据包含原影响捕获身份/版本、实际更正和报告、准入/阶段/原结果身份、逐resolution的add/replace/withdraw与旧新劳动锚/载荷时刻、同视图来源行集、逐条处理映射、责任与当前有效性检查、受准发行及必要人工复核。工资映射到真实source/line、发表statement与basis，成本映射到真实计算/context/归属行及scope/publication。金额相同不是处理完成证明，证据不包含薪资金额，加载它仍按敏感目的授权。

JSON Schema只检查形状和本地分支：verified要求来源完整、至少一条真实resolution映射、checks逐项passed和当前结果有效；工资adjustment_required仅published可verified，draft只progress；成本no_change要求具名review、完整范围且没有伪未来目标。reopened要求原前驱依据并保持目标NULL，允许来源不完整以记录真实失效。add旧劳动NULL、withdraw新劳动NULL、replace两者齐，不能把缺失填任意UUID。

确定性消费器还必须核：所有tenant/impact/correction/report及目标原件互相对应；resolution集合恰好等于该影响所需完整集合，不能漏选有利行；映射行不重复；BIGINT不超真实列上界；同一readView/意图/截点；原source/line/run、statement/basis或cost/context/publication确实属于目标结果与相同经济范围；原格式摘要按对应codec验证。checks里的passed与issuer字段均须由受准服务从原件计算，不信客户端自报。Schema无法证明这些跨数据事实，须按真实来源核，不把结构通过报成业务已验证。

读取响应区分pending、in_progress、verified_at_cutoff、needs_review；后两者由实际链末事件加当前源/结果有效性推导，不能照搬最后一个verified。原结果失效或当前完整性不足时，已核验的旧事件仍保历史，当前显示needs_review并列安全原因，不等待异步reopened入库。无事件为pending，progress为in_progress，reopened为needs_review；verified仅在本次读取所核范围仍有效且完整时为verified_at_cutoff。显示原核验截点和本次readAsOf，不能承诺未来永远有效。

生产岗若无工资影响对象读取权，不返回该对象及其ID/计数；获准但仅交接状态的视图不返回目标run、敏感证据或结果原件ID。响应以navigationAvailable表达是否有获准跳转，真正打开仍重核当前权限。详细响应中的target也保持可空；NULL不表示没有核算事实。HR-02/03与FIN-05/相关任务使用精确影响ID读取，不按姓名金额日期搜索并自动结案；批量读取须明确全部范围/分页，不把当前页已处理数说成全部完成。AI与Wiki只解释有权状态，不能调用“标完成”。

本轮类型检查范围仅新候选；未安装验证库、未运行完整Schema引擎或真实服务。后续整合仍要把固定角色、准确根类别、领域内部写入步骤和页面读取一起采用。普通$ref全部在本目录可定位，不含不透明递归DocRef；本补充不减少原1499位置，也不称新的差异已经整合进139。

## 8. MEM-0408 协调根、内部写入和岗位采用

本节在515的44重要根上增加六张139已存在的报告/劳动/影响控制表，形成[50根候选目录](coordination408/50真实根与固定排序候选.json)及严格准备类型；不是把本差异的两张新事件表冒作139已存在表。两类handling_event由各自真实impact根串行保护，新增事件不是独立可抢占的预算根。protocol=shared-root-coordination.design.408.1是待统一采用的设计修订，旧515原件及所有真实历史按原身份保留。

新增report_control_state、report_labor_state、labor_entry_state、shared_labor_state及两类labor_correction_*_impact均登记rank2/080.domain-aggregate。原23类别和44根相对次序不变，新六根按同类真实表名/可信租户/完整PK排序；不临时加“报告优先”或“影响优先”的私有序。原文中“锁报告再检查劳动”表达依赖职责，实际取得保护必须先完整计划再按本全序，不能把叙述顺序当锁序。

报告/劳动state使用实际version；两类impact没有版本列，作为已有不可变锚只允许shared_read或exclusive_guard，不填CAS=0/1，不允许exclusive_mutation。它们的contentDigest仅核原不可变行规范内容，并不替代实际取得行级保护。50根不等850表所有必要根已齐，涉及未登记根仍须精确扩展，禁止自由tableCode/other类别兜底。

### 8.1 三类步骤的准确职责

|步骤|现有根与保护|可写结果与不能产生的效力|
|---|---|---|
|真实labor_only纠正|原报告control、劳动state、全部被改entry/shared group、实际已用工资run/责任与成本scope及当前权限期间；无关根不强加|原126/133劳动效力、影响记录与原回执；不执行工资发布、成本发布或银行动作|
|工资处理结果登记|准确impact/报告及必要劳动根、真实目标run/责任basis、当前权源期间与完整后继链谓词|只追加payroll handling事件及固定证据；原目标结果已存在或在同一事务实际产生，不再调用工资命令|
|成本处理结果登记|准确impact/报告/劳动根、原及目标成本计算/context/scope和实际当前head，含五源完整性/可比性谓词|只追加cost handling事件；no_change核验无伪目标，不再计算/发布或变总账|

工资处理的真实目标生产者仅payroll.calculateDraft、payroll.adjust、payroll.publishApproved；payroll.reconcilePayment不能据“已付”代本项来源已重算或调整发布。成本目标生产者仅cost.calculateDraft、cost.publishApproved。异步核验可由真实production.correctReport的原回执触发，精确选择六AV之一，登记步骤须为受准工资/成本服务身份，不继承原操作人并不具备的核验权。

[步骤与592单元绑定](coordination408/内部处理步骤与准确父单元绑定.json)列所有允许来源AV/单元；不是新增公开业务命令。准备类型的restrictedStep=none表示原领域命令，sourceReceipt为NULL；record_*_handling为只登记证据，必须提供已经完成的真实来源回执并与选定来源单元/租户/profile相同。不得因selectedUnitKey指向原工资命令而再次dispatch它。sourceReceipt不是本次未来回执，更不能输入一个预造UUID充原完成结果。

### 8.2 同事务钩子与异步只登记

同事务钩子在原完整计划/权限/批准下，等实际目标结果已形成并封存后核精确谱系，再追加证据和处理事件；不得在预执行源中要求未来目标回执。新impact同事务首次出生时，靠原已存在报告根和声明自然键/完整缺行谓词保护，不能给尚不存在的新impact预造UUID并假装锁到了行；本事务自己已实际插入的行只在事务内识别，不作为调用者事前许可。

异步步骤加载实际原触发回执和目标原结果，重新核当前权限、源/结果有效性、完整链及限定范围，仅登记处理，不做原业务。两种路径遵同一impact/key/intent与前驱唯一，正常完成一次；unknown只按稳定键和原事件查结果，不换键重跑核算或发布。外部通知/AI不进入数据库事务。

全计划先合并重复根到最强模式，先取得payment/run/cost等原前序，再按登记表序取得本节新增根；发现需要更早根或新成员时释放、重准备，不持后序锁补前序。SERIALIZABLE谓词、已有根、自然唯一和真实state CAS共同防新增源使用/后继/第二次纠正，单锁已出现impact行不证明源图完整。不能为省锁跳过期间、当前IAM、自然人独立性或其它领域硬约束。

### 8.3 页面和输出采用清单

SHOP-02沿原报告展示本次实际劳动更正，并仅展示获权的交接状态；HR-02/03按准确payroll impact读取407响应；FIN-05按准确cost impact读取407响应。处理状态是本影响的责任交接，不替工资run/成本scope/银行的实际业务状态。需要工资源、成本原件或调整操作时进入其原受权任务，不能在本面板放“强制标完成”。

DOC-02/Wiki和AI只引用有权状态及固定知识解释，不直接读取证据/私人结果。RPT-019/017/020本轮保原数据集粒度/金额算法，不自动新增handling事件计数或把多事件JOIN放大工资/成本总额；若以后新增处理时效指标，须另定“每impact当前一条”与截点/权限，不SUM全部历史事件。

本轮完善的是独立差异的准确根与候选调用/读取采用责任，未改变139主模型、现行475行资源、512选择或当前515组件指针。50根/592单元候选为结构与协议要求，不代表全592完整根配方已审完，也不关闭1499内容位置。差异整合与全域语义终审仍需继续，不以真实部署为当前文档阶段的前置。

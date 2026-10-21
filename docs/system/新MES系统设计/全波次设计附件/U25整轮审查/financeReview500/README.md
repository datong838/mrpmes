# 财务54项职责、经济根与规范来源身份复核

MEM-0500，2026-10-20。仅方案设计；54项尚未联合采用，现行499选择/模型154/源载体151保持。

## 阅读顺序

本篇→[54项准确目录](54原身份页面实际正文与效力目录500.json)→[局部条件定位](54原生正文局部条件与引用定位500.json)→[154关键表原约束](154财务关键原表约束只读摘录500.json)→[规范源键算例](规范源键分帧与防重候选算例500.json)→[人工预期](十六项跨财务设计人工预期500.json)。

## 1. 范围与原职责

G08原57项中，通用纠正及两材料成本用途已在前波候选采用；本波余54项/51命令，45主入口和9子任务。到期两AV、期间关闭和重开各两AV逐值保留。mold.recordMaintenanceExpense仍属FIN-07余项，不随模具22归零。

|族|原单元数|真实效力及边界|
|---|---:|---|
|settlement：结算来源、真实接受价税与释放|3|确认真实来源及价税/信用归属；释放仅撤原接受分量，不删除交付或自动退款|
|invoice：开票登记、作废与债务分离|2|登记真实票/行及债务分配；作废保原票与责任，不重复生成或冲销实物|
|period：期间逐scope关闭和有界重开|4|头状态不授写；实际叶栅栏/水位、原关闭、许可次数对象期限与正式写同序列|
|payment：实际收付、稳定行与核销|4|登记事实不发银行指令；核销/用途/工资共享一次额度，反向恢复原五维，退款新入款|
|bill：收票、控制、观察与正式准入|8|草稿不收票；观察不授使用；准入核完整当前责任和正真实分量，保零实收严格特例|
|fundPlan：资金计划修订和实际匹配|14|计划不是银行余额或支付指令；匹配已发生款只建立归属，反匹配不退款或删真实款|
|cost：五源冻结草算与独立发布|2|不完整仅预览；完整草算不占正式预算；发布采原冻结结果，扣本head旧贡献加新贡献|
|expense：三性质费用、批准成立与生命周期|7|草稿不生债务；charge/credit方向分明，限制保历史，替代/反向须实际清真实依赖|
|mold：模具维修费用依据与实际归属|1|该项属FIN-07原剩余，不能因模具原22已完成而跳过；unknown/no_charge/estimated与真实分配/反向分支分别保留|
|bankAccount：银行账户准入与生命周期|5|草稿、核实激活、暂停恢复和关闭分别准入；停用不删除原流水/付款/债务关系|
|cashAccount：现金账户和保管交接|2|建立/交接不凭空生成现金；保实际经办与接收责任、未决差异及原流水|
|commercial：商业折让独立批准|1|折让依据、价税/债务分量与实际退货/退款分开，不制造或抹除实物|
|interest：利息按日计算及固定规则|1|日基数/利率来源/计息日历/舍入/总计口径由受准版本定义，旧企业公式仅具名案例|

逐项身份与效力如下；下表不是原源码全部分支已读透的证明。表物理名另见JSON，经实际154核验存在；未确认名显式未定位。

|岗位|命令|原AV|真实效力|
|---|---|---|---|
|FIN-01|`settlement.confirmSources`|`AV458-7ed712f1e937cfca8766`|确认真实来源及价税/信用归属；释放仅撤原接受分量，不删除交付或自动退款|
|FIN-01|`settlement.bindAcceptanceProvenance`|`AV458-46774880e1eb9f871bdc`|确认真实来源及价税/信用归属；释放仅撤原接受分量，不删除交付或自动退款|
|FIN-01|`settlement.releaseAcceptanceAllocation`|`AV458-a1750c13ea0a2f65c017`|确认真实来源及价税/信用归属；释放仅撤原接受分量，不删除交付或自动退款|
|FIN-02|`invoice.registerIssued`|`AV458-b39c7d61c37938449b93`|登记真实票/行及债务分配；作废保原票与责任，不重复生成或冲销实物|
|FIN-02|`invoice.recordVoid`|`AV458-ce8354588b16bae2b56e`|登记真实票/行及债务分配；作废保原票与责任，不重复生成或冲销实物|
|FIN-02|`period.close`|`AV458-c80d81afc26b0406c71c`|按原AV岗位和scope执行真实关闭预检/栅栏；两个页面身份不合并。|
|FIN-02|`period.reopenApproved`|`AV458-5735782dfc2d54bb495e`|按原AV岗位及有界许可开放restricted，不把期间头改open冒全域解锁。|
|FIN-03|`payment.allocate`|`AV458-63433c9e155a12dc1973`|真实付款/债务/成功行同身份，五维估值和purpose/mirror共同计额。|
|FIN-03|`payment.cancelAllocation`|`AV458-428b6b1170d98dba2de6`|有界部分反向原五维；原用途保留时direct重绑不误释放资金。|
|FIN-04|`payment.registerActual`|`AV458-6a45e8c56c534f98bc31`|核受准来源键及真实证据，登记真实款和已证成功行，不发款。|
|FIN-04|`payment.recordCorrection`|`AV458-dca981ddb31cf8eb8538`|按refund/bank_reversal/registration_correction真实分支；元数据补认不再生原款。|
|FIN-04|`bill.endorse`|`AV458-08aebceba7a605ea50d7`|草稿不收票；观察不授使用；准入核完整当前责任和正真实分量，保零实收严格特例|
|FIN-04|`bill.cancelEndorsement`|`AV458-439f45a2dc1276e86eeb`|草稿不收票；观察不授使用；准入核完整当前责任和正真实分量，保零实收严格特例|
|FIN-04|`bill.split`|`AV458-bc342d40aae81d5f2a31`|草稿不收票；观察不授使用；准入核完整当前责任和正真实分量，保零实收严格特例|
|FIN-04|`bill.reconcileMaturity`|`AV458-2bc6da05921cd82d157b`|observation_record：只登记真实银行观察，admissionId=NULL，不创建付款/准入或归属。|
|FIN-04|`bill.reconcileMaturity`|`AV458-8cb5ff5c6fedee65535d`|current_admission：使用已存在真实观察，核bill/control和完整责任，准入实际资金分量/用途，不重复观察或付款。|
|FIN-04|`bill.reception.createDraft`|`AV458-685ed647d12657efc908`|草稿不收票；观察不授使用；准入核完整当前责任和正真实分量，保零实收严格特例|
|FIN-04|`bill.reception.reviseDraft`|`AV458-0f18be8ede0fc71f5f14`|草稿不收票；观察不授使用；准入核完整当前责任和正真实分量，保零实收严格特例|
|FIN-04|`bill.reception.publishDraft`|`AV458-8e8359314839c8aa49ec`|草稿不收票；观察不授使用；准入核完整当前责任和正真实分量，保零实收严格特例|
|FIN-04|`fundPlan.createDraft`|`AV458-8246b933907f3b1a8c1e`|创建可编辑计划草稿，无正式收付款或额度占用。|
|FIN-04|`fundPlan.reviseDraft`|`AV458-2f6cf53a0c004d2b8c79`|只修订真实可编辑版本，不能覆盖已发布内容。|
|FIN-04|`fundPlan.submit`|`AV458-5e16e2e466aca5de9518`|冻结待审版及来源，不等批准或发布。|
|FIN-04|`fundPlan.approve`|`AV458-44f214bc796f22d83731`|独立审核实际冻结版本，不付款。|
|FIN-04|`fundPlan.publish`|`AV458-2118a19c86edbf4f48a2`|正式生效该计划版，不生成资金事实。|
|FIN-04|`fundPlan.forkRevision`|`AV458-9b205080ea24c3ef7f4c`|从真实原版派生新修订，原实际匹配不随新修订复制。|
|FIN-04|`fundPlan.matchActual`|`AV458-2e4fa02b393343f46f49`|按同法人、方向、币及来源政策匹配真实发生款，不扣第二份付款预算。|
|FIN-04|`fundPlan.reverseMatch`|`AV458-25e1a3f6d8e12d73aab0`|有界反向原匹配并留历史，不撤销实际款或退款。|
|FIN-04|`fundPlan.close`|`AV458-a320028b7b770efa88cf`|终结本计划未执行范围，已匹配实际历史保留。|
|FIN-04|`fundPlan.reopenRemaining`|`AV458-ff5e40f82d1d436e1950`|只重开获准剩余范围，不恢复旧款可花额度。|
|FIN-04|`fundPlan.withdrawSubmission`|`AV458-744094d8dc7bb9ca8033`|撤回尚可撤的待审版本，不撤实际付款。|
|FIN-04|`fundPlan.returnForRevision`|`AV458-ba08ceab9eee4da56c65`|审核退回真实待审版，保审核原因和原冻结内容。|
|FIN-04|`fundPlan.revokeUnpublishedApproval`|`AV458-2dabc31e2cca5ffe6f25`|仅撤尚未发布批准，不以此废止已发布计划。|
|FIN-04|`fundPlan.cancelDraft`|`AV458-8a8e55785ba8f82084b8`|取消真实未物化草稿，不删除已发布版/匹配。|
|FIN-05|`cost.calculateDraft`|`AV458-3ba971997b614871eb20`|完整时冻结input/result/context/归属；不完整createsCalculation=false，缺项不伪0。|
|FIN-05|`cost.publishApproved`|`AV458-b14135a1b37c324258be`|独立批准并采冻结结果；核当前根/所有可比head，只替换本scope。|
|FIN-06|`period.close`|`AV458-45c444164f3dc475e0e9`|按原AV岗位和scope执行真实关闭预检/栅栏；两个页面身份不合并。|
|FIN-06|`period.reopenApproved`|`AV458-14c9335260350220538d`|按原AV岗位及有界许可开放restricted，不把期间头改open冒全域解锁。|
|FIN-07|`expense.approvePost`|`AV458-78efd109d40dbf9d0c30`|核真实冻结修订、依赖、校验及独立批准，唯一物化费用及条件债务。|
|FIN-07|`expense.createDraft`|`AV458-fcfc56cc4d7663103114`|三性质和charge/credit完整校验后保存草稿，不生费用/债务/control。|
|FIN-07|`expense.replaceApproved`|`AV458-03d56ffd132b60a08c0d`|绑定原费用与真实替代草稿；清旧依赖、唯一物化新费用，已付差额保责任。|
|FIN-07|`expense.restoreApproved`|`AV458-55f0e592c3e3e5254809`|只恢复受准restricted根，不复活reversed/superseded或失效成本。|
|FIN-07|`expense.restrict`|`AV458-647ee4cdabb73b4fef1c`|阻止受限根新用途；保已发生费用、实物流、付款和成本事实。|
|FIN-07|`expense.reverseApproved`|`AV458-e4bbdf36dae47b9d0492`|清真实依赖并追加原根反向与金融处置，不能伪退款。|
|FIN-07|`expense.reviseDraft`|`AV458-5e55ce0fd6dcac95ee33`|修改允许编辑的真实草稿并使旧校验/依赖按规则失效。|
|FIN-07|`mold.recordMaintenanceExpense`|`AV458-b8a33ccf78f57cb0c9d6`|该项属FIN-07原剩余，不能因模具原22已完成而跳过；unknown/no_charge/estimated与真实分配/反向分支分别保留|
|FIN-04|`bankAccount.activateVerified`|`AV460-8f1b8ae58adc280848a7`|草稿、核实激活、暂停恢复和关闭分别准入；停用不删除原流水/付款/债务关系|
|FIN-04|`bankAccount.close`|`AV460-19356e9f8a5ab4da7da1`|草稿、核实激活、暂停恢复和关闭分别准入；停用不删除原流水/付款/债务关系|
|FIN-04|`bankAccount.createDraft`|`AV460-e8de5ab126162759b3ba`|草稿、核实激活、暂停恢复和关闭分别准入；停用不删除原流水/付款/债务关系|
|FIN-04|`bankAccount.resume`|`AV460-77a8e4b4f28f9da0403f`|草稿、核实激活、暂停恢复和关闭分别准入；停用不删除原流水/付款/债务关系|
|FIN-04|`bankAccount.suspend`|`AV460-fe4d3dfe96c00a09a287`|草稿、核实激活、暂停恢复和关闭分别准入；停用不删除原流水/付款/债务关系|
|FIN-04|`cashAccount.create`|`AV460-9010731620946af6869d`|建立/交接不凭空生成现金；保实际经办与接收责任、未决差异及原流水|
|FIN-04|`cashAccount.transferCustody`|`AV460-df1fd09f0b0e5dde357f`|建立/交接不凭空生成现金；保实际经办与接收责任、未决差异及原流水|
|FIN-01|`commercial.approveAllowance`|`AV460-81214e97149b71221444`|折让依据、价税/债务分量与实际退货/退款分开，不制造或抹除实物|
|FIN-07|`interest.calculateDaily`|`AV460-78c16b1ed45cb565a322`|日基数/利率来源/计息日历/舍入/总计口径由受准版本定义，旧企业公式仅具名案例|

## 2. 来源键长度复核结论与固定编码候选

实际选中的payment.registerActual内层sourceSystem/externalTransactionKey各允许2000字符；154的payment.source_namespace为varchar(128)、source_event_key为varchar(200)，成功行的namespace/event/line也是128/200/200。433第2节和数据库363已明确长原键留受保护证据、规范编译器缩编。因此这不是已证截断缺陷，也不为此直接扩列。当前欠项是精确算法、冲突处理及跨版同源规则的联合采用。

候选paysrc1规范：source_namespace由可信来源登记解析为不超过128字符的稳定命名域（同来源机构/账户的配置别名须解析到同一权威域，不能另建alias绕防重），不从caller长标签直接截取；该域绑定真实来源机构/通道及核准身份规则。source_event_key以`paysrc1:`加64位小写SHA256十六进制构成，长度72。摘要输入依次为固定域分隔文字`mrpmes.payment.source.identity.v1`、受信来源账户稳定身份、原机构交易/现金凭证稳定标识、受准经济分量标识；每项UTF-8字节前置4字节无符号大端长度。该受信来源账户身份由机构/账户/法人/适用通道共同解析，不把可变账户展示名当身份。单条真实事件也须固定whole分量标识；本金/手续费分支必须核完整互斥分量及原整行总额，不能让whole与拆分两次登记。

原键保前导零、大小写、空白、Unicode原字节；只有来源机构已核准的具名规则才可做确定性规范化，原字节及规范化前后映射保档。不能拼分隔符或JSON默认字符串化，不能根据文件名、上传ID、命令key、用户、今日日期、当前算法修订或随机UUID改变自然身份。受准namespace及component资格由服务决定，不可由调用者自由选。以上是新候选算法，不要求既有真实发布过的系统已经采用。

成功行source_line_key同样使用独立固定域分隔`mrpmes.payment.source.line.identity.v1`、同实际源元组及机构原行标识分帧摘要，并以`payline1:`为前缀，不能把行号顺序或确认revision当身份。明细缺可靠行键时维持待核，不随机造paid行。当前5项机械算例只覆盖事件键分帧，不冒行键协议或真实机构已验证。

在原来源根和自然唯一竞争保护下，先解析该来源是否已有真实根：若规范键相同，必须读取受保护原证据并逐完整规范元组比对。完全同元组按原款/原结果或具名补认处理；同键不同元组为冲突，阻断并保诊断，不合并、不加盐重试、不生成第二款。历史原件无法可靠解释时待核；原DocRef外形相同不等规范身份已证。受保护归档应保原字节、规范元组、固定算法身份和实际payment/成功行映射；模型已有受保护证据文档可承载本提案，但确切正文Schema、生产者/dispatcher和消费选择尚未采用，不虚构新实体表。

算法升级保自然身份连续性：纯配置/发行修订不得进入自然键；需要改变身份语义时，先出完整旧新映射与防重方案，写端使用单一受准解析权威，同一事件只领一个根。不能新前缀再登记，也不按当前规则重写旧证据。并发重复以真实自然唯一和同根事务对账；提交未知只查原key，重复来源被拦也不等原命令结果已成功。

## 3. 数据约束与共享经济根

|项|154实际设计与本轮决定|
|---|---|
|成本新产品初始化|cost_calculation现保calculation_protocol=NULL旧候选分支及cost_native.2完整分支。NULL是此前设计追溯，不证明真实运行存量需要双写。新产品初始化正式写路径只接受cost_native.2，完整context/policy/source固定。后续统一模型提案再决定移除NULL旁路及所有消费者，不在本轮直接改154或把草稿历史误当运行兼容义务。|
|成本五项非空金额|仅完整计算创建；不完整预览不落五项0。来源数量known0、金额known0、quantity_only、unknown各自分型。|
|费用signed|请求credit幅度正、正式效力负；实际credit链与原法人/币/性质/当事方一致，不给全部金额加非负约束。|
|资金计划精度|fund_plan_line.expected_amount为numeric(20,6)，实际款20,4和估值20,6各按原职责。计划匹配换算/尾差须具名政策，不直接截六位成四位。|
|期间scope|真实六叶inventory/receivable/payable/payroll/cost/general_ledger，fence_version>0、source_watermark>=0。0是合法水位，不能当假CAS或关闭许可。|
|费用→能源→成本|energy origin的cost_source_allocation不填伪expense FK；沿真实line_source→use→valuation→charge_source→expense核经济根与分量。line_source_id并非cost_source_allocation物理列。|
|共享付款|原款/稳定成功行跨修订，netallocation+direct+payroll等一次计量，mirror不重复；退款不恢复原outgoing。|
|共享费用|energy/mold/direct/opening/当前head完整去重；新atom或换分区/用途/修订不新生额度。替代扣自己旧head加新head，他scope保留。|

## 4. 端云、岗位、AI与输出

桌面及AI只提交真实业务意图/草稿，云端可信来源规范器解析银行/现金来源、校验受权原件、当前权限/批准、完整预算与期间；私有source/lock/writer原件不交客户端自签。离线可留草稿/采集材料，不能离线授新可用资金或发布成本。

FIN01看结算来源/价税/接受额度；FIN02看真实发票及期间；FIN03看原实际款、已证成功行、原/净用途、未分配及待对账；FIN04区分票面/保管/观察/准入；FIN05区分预览/冻结结果/当前head/五源与分母；FIN06看逐scope关闭与有界重开；FIN07看费用真实性质、当事方、生命周期及经济根。此为职责设计，逐列DTO/查询/报告与当前选择的联合采用尚待下一组，不报已有页面实现。

各角色只见有权投影，masked/unknown/NA/known0分别显示。按法人、币、方向和真实唯一根聚合，join前固化粒度；不得合计不同币或将可见子集合冒全企业总额。AI解释重复来源、缺项和过配，准备草稿；不猜到账、利率、单位成本、成功员工或替人批准。Wiki按域岗维护受准SOP/规则版本，银行账号原文和员工工资raw不进普通检索。

## 5. 实际阅读、有限证据和下一步

本轮整篇复读433、数据库363、440、494、492、499、500；504读取页首至110行；58读取现行纪律与前部章节，后部历史输出截断不计整篇。54实际native根/内层位置和局部条件用只读解析抽取，未据此声称每个被引用正文已深读。旧REAL10/15等此前范围只作接续，不冒本轮新增全读。

5项分帧算例为本地编码核查，16项业务预期未执行。没有运行Schema全引擎、SQL/并发、真实银行/企业案例或业务模型，未改任何旧资料。现行618/613、187候选/426原余、G08余54保持。

后续按整组完成：54精确B/result→154当前与必要历史受限来源/可信键及根final→五角色/原key→七岗/相关输出及Wiki联合。优先资金/费用/成本同经济根，期间、票据与计划不遗漏；再剩余领域、56岗位/22输出、逐表路由和十四要求终审。本波不是整体完成，不以文件/字段计数抵业务覆盖。

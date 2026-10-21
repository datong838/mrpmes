# P2：资金计划、成本、费用、期间与模具费用来源审查

MEM-0508 并行专题候选，基线 MEM-0507。只完善设计，未执行 SQL、数据库、银行或产品代码。本文及附件由主代理纳入本波记忆与导航，子代理不改共享登记。

## 范围与阅读边界

精确核 28 个原 unit/AV/page：资金计划 14、成本 2、期间 4、费用 7、模具费用 1。FIN-02/FIN-06 的关闭和重开各保两个独立身份。逐入口核 finance500 实际请求子树、503 B/R 与服务职责、504 来源计划，以及完整156中的实际表字段/主键/唯一/CHECK/FK。

复读 R492、499、500 全文及 DB384，R90 资金计划 NEW-FIN01—09；旧文中139/154数量按历史截点解释。原请求结构展开、关键 payload 条件与职责解释，不等于全部深层 DocRef 正文或旧MES所有源码在本轮全读。

详细位置、字段、分组、真实 CAS、分支与逐表关系见 [review.json](review.json)；有限验证见 [核查报告](有限核查报告.json)。107张表在本专题只是物理元数据与具名条件来源词汇，不是全租户原数据的读取授权。

## 本轮发现的八项差异

### P2-F01 资金计划编号scope和长度冲突

证据：R90 NEW-FIN-01 payload.planCode称主体内编号；503 B-create.payload.planCode maxLength=2000；156 fund_plan.code varchar(64)；unique(tenant_id,code)，不是tenant+legal_entity+code。

影响：同租户两法人同编号会被当前模型拒绝；65字符请求可过B却落库失败。

建议：新产品候选统一法人内64字符规范码，改唯一为tenant_id/legal_entity_id/code；若保全租户编号须明确改产品文案及API。先差异提案与完整消费者复核，不改156、不截断输入。

### P2-F02 资金计划现行版与发布/替代状态没有一致物理协议

证据：B-fundPlan.publish.supersededRevision及R.publishedRevisionId；156 fund_plan无current_revision_id；fund_plan_revision CHECK仅draft/pending/approved/tracking/closed/cancelled，无published/superseded；同plan/revision_no唯一，但无单一现行版部分唯一或专用current头。

影响：R90 published/superseded与实际tracking等没有受控映射；两已批准版并发发布没有明确数据库现行头约束。

建议：增专用fund_plan_control或明确身份头current_revision_id/版本与发布事件；定义统一draft/pending/approved/published/superseded/closed/cancelled语义或具名逻辑映射，单当前唯一和FK/事件强父及全部writer一起审；不能仅挑MAX(revision_no)。

### P2-F03 关闭/重开原事件与逐行净余量缺承载

证据：B-reopenRemaining.payload.lines[].closeEventId与reopenAmount；R.reopenEventId；B-close.payload.lineScopes[].remainingAmount/closeReason；156仅5张fund_plan*表，fund_plan_line无close/reopen状态/量/事件列，5表incoming FK亦无专用close/reopen事实。

影响：无法按实际原关闭分量扣累计重开；只改整版status或把closeEventId当receipt UUID不能证明逐行净余量。

建议：追加不可变计划生命周期/逐行关闭事实/逐行重开事实与真实原关闭强父，配line控制/净关闭CAS；关闭/重开用6位预测币额，累计有界；不删除/改写历史匹配。提案名仅建议，不宣称表已在156存在。

### P2-F04 稳定clientLineKey尚无明确行承载与跨版映射

证据：B create/revise/fork payload.lines[].clientLineKey maxLength2000；156 fund_plan_line只有revision_id/line_no，无client_line_key；没有计划行映射表。

影响：重试/完整替换/跨修订展示无法仅靠line_no维持准确稳定身份，2000字符也不能直接塞现有未定义列。

建议：受控行键规格和实际列/唯一、响应映射及修订来源关系一次补提案；保原allocation指原line，不凭稳定键自动复制或搬移。

### P2-F05 504 history混入当前可变控制

证据：cost.history含expense_document/expense_lifecycle_control/energy_charge_source/energy_allocation_run/line/labor_entry_state等；expense.history含cost_publication_scope/payment_use_scope等当前头。

影响：若按history免当前性检查，会以旧active/旧head/旧version放行新效力。

建议：本review按实际控制语义重分current；历史event/context/allocation留已提交历史。相同物理表历史档案与当前行使用不同purpose、readView、codec，不能混用。

### P2-F06 期间预检和报表影响来源阶段需补齐

证据：504 period名单未含period_reopen_report_definition；B-reopen.payload.affectedReportDefinitionRevisionIds；156实际有period_reopen_report_definition；156 period_close_scope_binding.precheck_id；实际period_precheck_run/subject/blocker三表存在。

影响：报表影响与实际close原证据不足；但把本次尚未生成precheck设前置required会形成环。

建议：现有关闭/重开历史加载其已提交precheck及report定义；本次真实blocker从完整业务集合计算后生成新预检，既有原预检只作比较/历史，不能当本次未来proof。

### P2-F07 成本分母与材料/人工/能源归属来源不能只沿504表名并集

证据：成本B实际denominatorDefinition/scopeEvidence及五源职责；504 cost清单未含material_native_use_event/material_use_cost_reallocation/report_completion_component/reversal/report_execution_binding/energy_allocation_basis等真实承载。

影响：材料用途更正、有效产出分母或能源归属可能缺失；表数量一致不证明五源完整。

建议：按真实工单scope补具名条件来源及FK可达深链；只选实际启用codec/政策路径，权重/转换及原冻结档仍按原Schema，不能全表或全FK递归获取。

### P2-F08 关账水位真实BIGINT和结果integer需固定传输

证据：156 period_scope_state.source_watermark/period_close_scope_binding.source_watermark=bigint；503 R-period.close closedScopes[].sourceWatermark type=integer且无BIGINT字符串上限。

影响：JSON整数在JS客户端可能丢失大于2^53的真实水位；raw层exact字符串不能自动修好旧结果DTO。

建议：后续版本将实际水位统一非负BIGINT十进制字符串，含0及<=9223372036854775807；原设计候选不冒真实运行兼容义务，集中修准确R/DTO/consumer。

## 准确单元与业务效力

|原动作|页面|准确AV|准备/最终守卫要点|
|---|---|---|---|
|period.close|FIN-02|AV458-c80d81afc26b0406c71c|完整实际blocks0后按实际scope/fence/watermark关闭；不得只信expectedBlockerCount。|
|period.reopenApproved|FIN-02|AV458-5735782dfc2d54bb495e|核实际closed scope/原close_run，生成有限grant及commands/subjects/report影响；不发未来execute proof。|
|fundPlan.createDraft|FIN-04|AV458-8246b933907f3b1a8c1e|不存在则受保护插新身份、修订、完整行与来源；草稿不占实际资金。|
|fundPlan.reviseDraft|FIN-04|AV458-2f6cf53a0c004d2b8c79|只draft且未审批冻结；clientLineKey稳定，不按line_no猜跨修订同一行。|
|fundPlan.submit|FIN-04|AV458-5e16e2e466aca5de9518|完整校验后冻结payload_digest与当前依赖、创建真实审批申请；不授资金操作。|
|fundPlan.approve|FIN-04|AV458-44f214bc796f22d83731|实际pending→approved；独立批准绑定内容/法人/窗口/币/来源，变化退回。|
|fundPlan.publish|FIN-04|AV458-2118a19c86edbf4f48a2|先锁plan现行资格及完整同plan修订，核批准和前版当前性；具体当前版物理承载缺口见P2-F02。|
|fundPlan.forkRevision|FIN-04|AV458-9b205080ea24c3ef7f4c|保持原版继续有效，新修订完整行；旧allocation不搬移、不复制。|
|fundPlan.matchActual|FIN-04|AV458-2e4fa02b393343f46f49|同币正4位，发布资格及两侧净余额，跨所有plan使用的同payment匹配池完整。|
|fundPlan.reverseMatch|FIN-04|AV458-25e1a3f6d8e12d73aab0|加载原allocation及所有reverses_id后继，累计反向≤原未反量；只减匹配，不撤付款。|
|fundPlan.close|FIN-04|AV458-a320028b7b770efa88cf|核每行真实未执行余量，保存关闭量与理由；逐行关闭原事件承载缺口见P2-F03。|
|fundPlan.reopenRemaining|FIN-04|AV458-ff5e40f82d1d436e1950|只重开原closeEvent未重开余量，permission/validUntil真实；事件承载缺口阻断采用。|
|fundPlan.withdrawSubmission|FIN-04|AV458-744094d8dc7bb9ca8033|提交者/受准撤审岗，审批尚可撤回；同事务处理真实审批申请与修订，不撤已发布事实。|
|fundPlan.returnForRevision|FIN-04|AV458-ba08ceab9eee4da56c65|真实审查责任人退回当前pending申请，保原历史，返回draft不冒批准撤销。|
|fundPlan.revokeUnpublishedApproval|FIN-04|AV458-2dabc31e2cca5ffe6f25|仅已批准未发布，原批准真实可撤，独立证据及授权；已发布不得此路改写。|
|fundPlan.cancelDraft|FIN-04|AV458-8a8e55785ba8f82084b8|只有允许取消状态；有实际申请才核并取消，没申请不得强造一个；保全部历史分配。|
|cost.calculateDraft|FIN-05|AV458-3ba971997b614871eb20|按真实五源/分母生成完整冻结计算或不完整预览；不得由来源表是否非空决定完整性。|
|cost.publishApproved|FIN-05|AV458-b14135a1b37c324258be|读取原冻结字节与当前可比head/经济容量；只采纳冻结结果，自己head推进不能改原输入摘要。|
|period.close|FIN-06|AV458-45c444164f3dc475e0e9|完整实际blocks0后按实际scope/fence/watermark关闭；不得只信expectedBlockerCount。|
|period.reopenApproved|FIN-06|AV458-14c9335260350220538d|核实际closed scope/原close_run，生成有限grant及commands/subjects/report影响；不发未来execute proof。|
|expense.approvePost|FIN-07|AV458-78efd109d40dbf9d0c30|批准成立首次物化；相同draft不可产生第二expense/control/conversion。|
|expense.createDraft|FIN-07|AV458-fcfc56cc4d7663103114|新draft无expense/control；真实原charge和所选性质依据才required，相关未选表excluded或有据NA。|
|expense.replaceApproved|FIN-07|AV458-03d56ffd132b60a08c0d|旧根superseded与新draft唯一物化联合事务；分开生命周期/转换两批准，原资金差额仍真实保留。|
|expense.restoreApproved|FIN-07|AV458-55f0e592c3e3e5254809|仅restricted可恢复；重核独立批准和当前资格，不自动复活旧成本效力。|
|expense.restrict|FIN-07|AV458-647ee4cdabb73b4fef1c|当前active→restricted，保已知债务/已发生事实；无需声称六类历史贡献已清零才可限制。|
|expense.reverseApproved|FIN-07|AV458-e4bbdf36dae47b9d0492|原六类claim实际处置及金融同事务分支；reversed追加事件，不删历史、不自动退款。|
|expense.reviseDraft|FIN-07|AV458-5e55ce0fd6dcac95ee33|核draft.version与digest，冻结后不可就地编辑；完整替代不得丢性质或运输分支。|
|mold.recordMaintenanceExpense|FIN-07|AV458-b8a33ccf78f57cb0c9d6|三分支独立所需集合；set_basis不要求expense，allocate核既有费用三元组，reverse核原allocation净额。|

## 来源阶段及字段使用

504 的 history 表名集合不能直接当不可变档案。本专题把当前费用/control、能源run/line/charge_source、人工state、成本scope/head等放回 current；已提交event/context/原分配保 committedHistory。conditional按明确B分支、原强父与受准政策选择，未选有据NA/excluded，查询失败或无权不能伪装0。

新计划/草稿/费用/批准/预检/转换/发布事件在当前前置阶段尚不存在，不要求先提供未来UUID。既有转换、关闭、预检或结果在原key对账、历史比较时可按原purpose加载；同名表、DocRef外形和相同UUID不替实际Schema与强父校验。

所有行保真实完整PK，尤其labor_entry_data是(tenant_id,id,created_at)。普通raw只输出对应元数据允许的最小字段；JSONB正文另走实际typed codec和受权文档加载，不能把policy/source_body等任意包丢给岗位或AI。

## 共同经济守恒与事务

计划预测6位，实际资金匹配/反匹配4位；本币同主体同方向。匹配池跨全部计划/修订，重发版不再生付款额度，计划与债务核销不相加。关闭/重开只原未执行量，精确历史承载未补前不标采用。

成本五源、分母/WIP和原冻结输入按真实政策；缺估值不能0，已知零分母保单位成本NULL。材料用途更正、有效产出、能源归属深链加入具名条件来源。草算不占正式额度；发布减自身旧head加冻结新贡献并保其它scope。原费用经济根/atom跨直接、能源、模具、期初连续，不换路径再生额度。

费用三性质、charge/credit与原charge、六类实际claim、生命周期与转换两批准保持独立。restrict保历史、restore不复活reversed/superseded。已付100替代80仍有20责任，不凭同事务文档改写说退款。模具set_basis/allocate/reverse分别所需来源，不把unknown写0。

rootCandidates只列156真实存在的CAS列。不可变context/event/allocation不造版本；132根并不证明所有财务根完整。最终合并由root按全局顺序加入受准财务协调根，完整writer/缺行谓词与实际唯一、SERIALIZABLE保护；发现早序资源释放重取，事务内不等网络/人。prepared plan不等实际已持锁。

## 核查结果与后续

353项有限文件/身份/主键/CAS/来源分组检查通过，另含6个合成设计算术例；没有运行完整领域执行器、真实数据、SQL、锁竞争、权限、算法或企业案例验收。文件指纹是定位证据，不能折算阅读或业务完成率。

本专题不改156模型、502准确选择、151全局来源、132根或正式AV/unit，不减少426待办/G08 54。主代理应先汇总上述模型差异与公共源合同，再设计一个联合修订，随后统一全部54的当前/历史/条件codec、治理、根final、原key、角色/岗位输出。不得为凑已完成绕过未承载的关闭事件、当前版或精确传输问题。

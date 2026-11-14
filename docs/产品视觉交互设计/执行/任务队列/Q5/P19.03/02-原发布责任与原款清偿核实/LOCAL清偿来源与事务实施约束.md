# P19.03/02 原发布责任与原款清偿核实：实施约束

当前为本包设计与局部实现依据，完整清偿源、writer、B/R、页面尚未交付。普通LOCAL发布已获根有限采用，后继清偿另行建立来源和批准；本文不构成清偿执行授权。

## 准确动作与两个版本层

动作沿 `payroll.reconcilePayment / UNIT515-3bdb6d9dbf07692bf0bbd0b2 / AV458-4b433703f299076a8b3c`，516 entry264、515 P3 entry12。原native464输入12项、payload6项、结果6项和外层9项完整留在《准确身份与完整原节点.json》《准确native464完整fork.json》。完整输入不退化为“金额+打勾”。approvalRef和dependencySnapshotId不得NULL；partySource、partyAdmission、recipientPlan、cohortGuard不可省略。

party文档引用原形为id/contentSchemaRevisionId/contentDigest；发布来源的documentRevisionId/schemaRevisionId/digest不得直接传入代用。原494/505固定139模型的具名来源版不能换161 SHA冒相容；后续LOCAL清偿必须另列具名布局、真实字节、来源及效力边界，保留原native门未过，不在页面显示成正式银行已批准。

payment.row_version是不可变原款的技术观察版本；不能作为可推进的预算CAS。真实串行约束至少包括同原款完整占量、同稳定员工行占量、当前用途scope头、原工资control/当前basis、期间和批准来源；payment值不变不表示这些预算没变化。control和用途scope各用本身当前版本，不借paymentVersion替代。

## 当前已实现的活起源

`reconciliationParent.mjs`消费同realm实际publication和实际wage双状态，私有owner、当前头和各自单调generation均固定。领取令牌只在私有WeakMap，单发布只有一个后继领取；绑定后不得释放再造第二组当前control。归档JSON、副本token、另一个run/receipt均不构成领取。

最后一个外部来源getter结束后，分别做publicationOriginal(...,false)与ownsPayrollCase的纯私有头检查，之后不再调用时钟、外部来源或await。每次异步内容核验之后，未来writer仍须重核当前活来源；纯内容核不授当前办理权。

底层撤源→恢复同值也改变generation；失败观察保持stale，须显式重读并清除本次准备/批准。重读只返回reader和clearPreparedAndApprovalRequired，不返回用于重置清偿current heads的初始ledger。已发布责任的历史依据不随新草算变成另一责任；新草算更新当前读取观察，不要求给合法旧发布重签。当前撤权拒绝新桥读取或办理，原发布已成立R及原工资原件保留。

## 具名完整初始来源的责任

01来源中的原statement900、basis901、control902、payment903及paid70是原责任投影。新完整源需显式绑定其原身份，尤其原allocation `19300000-0000-4000-8000-000000000033`，不能重新随机生成一笔70再称旧事实。80/70/10投影只能作一致性核对，不能当完整银行、分配、估值或普通用途全集。

本地合成资料须命名为独立LOCAL初始数据集，并提供实际文档正文、引用摘要、布局及完整范围。对同原款、同稳定员工行、同责任原根的原allocation/reverse/refund、普通债务核销及反向、用途scope/events、所有员工行当前版及历史版，逐类提供完整集合或有依据的完整无记录说明。仅一个complete=true或空数组不证明无占量。真实外部生产者、正式IAM/issuer、SQL事务和银行调用未实现的边界应可见，不把原发布批准充当新清偿批准。

现已增加未挂载的`reconciliationSources.mjs`及`reconciliationLocalTables.mjs`：具名初始fixture提供原70支出、3000批次支出（2200/800两个员工分量）、20另一员工收入，3银行根+4受益组件，4稳定行与确认版、3原估值、原70完整allocation；组件不再造第二笔付款。普通核销/反向/用途/其它消费者的空集只对这个明确由本地生产者初始化的集合成立，不证明外部数据库无记录，也不供提交后重置当前头。

原70的payment.evidence现为完整bank_statement结构，含existing_event、bankStatement、bankRowKeyDigest、beneficiaryProof；受益证明本体不能代整个payment.evidence。该body通过原378标准结构检查，其LOCAL引用正文仍不因此通过native139来源生产者门。新源保存27个实际文档与完整引用摘要；原工资/发布原文生成前后不变。

初始历史receipt是独立typed command_receipt行，不以document ID冒receipt ID：命令名`LOCAL.reconciliationInitialFact`、outcome=`local_fixture_initial`、completed_at=NULL，表示具名合成初始事实，不能解读成本次payroll.reconcilePayment提交完成。初始历史approval_instance也有独立ID，workflow-only，不绑定新清偿命令；subject_id挂独立business_subject目录ID，该目录kind沿517/typedRegistrationMap/369，object_id为原statement。不是裸statement UUID冒subject，也不宣正式注册writer已运行。当前新清偿批准仍false。

九类初始表的全部列、显式NULL和字段类型codec已沿161派生；列类型通过不等于全CHECK、全部引用目标、当前源资格或SQL事务已通过。银行原文的tenant/legal/currency/规范事件/valueDate必须同物理原款，确认原文的sourceStatement须同真实银行根三引用，转换正文两币/fxRate须同原allocation。原三个重新计算摘要仍被接受的首红保留，修后定向复核另存。

## 161四个经济节点的新增复读

原件完整保存于《161普通债务与用途预算完整节点.json》，按当前10选择模型SHA `46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63`。

|节点|指针|约束与清偿消费|
|---|---|---|
|financial_document|/tables/80|真实employee债务partner_id=NULL且employee_id非NULL；净额+税额=总额。工资statement不是financial_document，不能复用其UUID补普通债务父。|
|settlement_allocation|/tables/85|正向行reversal_of_id必须NULL；反向从其真实专用事实另读。employee核销必须有同employee/payment/legal/payment币的稳定行。工资batch不能通过NULL对手方绕过普通核销限制。实际债务估值/原付款估值/两币/本位及汇差保持各自含义，不向工资转换套用五维FX。|
|payment_use_scope|/tables/691|同payment/legal/currency的受准economic_use_key是当前用途身份，row_version与current_event_id共同观察。导入别名不能再生一份占用。|
|payment_use_event|/tables/692|direct_use有正量且无settlement父；settlement_mirror有正量及同款同币实际核销父；withdrawn量为确证0且无核销父，只纠正误归属，不代表退款。origin_kind必须落真实trade_settlement或bill_event专用父，不能自由table/id。|

镜像只解释已计入的普通核销，不再叠加扣款；不能以“mirror”字符串免读其实际父或金额。真正direct_use计入原款预算；它并无任意employee line字段，不能给它虚造工资成功行外键。若来源声明其占特定员工行，需要另外具名且真实的受益人归属依据，未知时拒绝计算该行完整可用量。

## 两币、两层额度及历史

原款占量=该款allocate+该款refund−该款同原款reverse+普通核销净量+其它真实direct等净量。退款使用另一真实incoming，旧outgoing占量不释放。责任已付=该责任allocate−reverse−refund，薪资币合算；退款的原付款币不跨currency求和。稳定员工行的当前actual_amount减去该稳定行所有历史消费及普通核销/其它归属净量；换current revision不清零历史。

recipient行version必须等于所指revision_no，confirmed必须有真实正actual_amount及真实value_date；restricted未知量保NULL，void不造金额。0余量不作正额新容量，负余量保留为异常。current revision与历史源、登记时点、业务值日不同。

reverse沿原allocation保原statement、employee、root、period、同原款同币同稳定行与原转换；refund沿同原allocation责任父，但付款必须新incoming。161强父要求反向/退款statement_id仍为原allocation的statement_id，即使current basis已前进也不可改指新statement。累计两币返还上限、原转换和尾差分配须单独实现，现纯算术测试不证明这部分通过。

## 后续实际事务和呈现

清偿私有owner接管当时实际发布初始头，之后仅使用自己的live当前头；每个提交独立准备、校验/批准、原键幂等。文档和typed效果先在隔离暂存中构成，全部来源/版本/期间/批准守卫后原子发布；拒绝、异常和await期间撤权不能残留孤立文档。末次纯守卫后不再外调，回执、trace和changed objects逐个来自本次实际写入。

界面从原已发布责任→核对真实原款和员工成功资料→分项选择allocate/reverse/refund→独立复核/批准→登记清偿→原键恢复与完整历史。缺原源、部分成功、限制行、双预算不足、来源过期、撤读/撤办、unknown分别有可执行恢复路线；unknown保原键只查，不重提新款或重签旧发布。本人门户及其它端岗适用性另核，不能以一张窄屏截图充六端。

原R的paymentBudgetAfter不能用本次算术输出代替：还须完整after-view、实际来源/准入/recipient/历史和新写入覆盖、真实回执/对象/后读集。原505的input-view加write-overlay不等于新global committed read view，亦不授未来额度。

# 48项事件误引用、准确业务结果与修正候选

MEM-0501，2026-10-20。只完善方案，旧MES只读。D501-EVENT-COLLAPSE保持开放直到准确选择与消费者联合采用；不冒生产故障，也不把新文件存在当已修正现行选择。

## 1. 发现与影响边界

从财务54展开到实际选中的response/event，发现23项指向同一`urn:mrpmes:native489:fork:e3b0c44298fc1c149afbf4c8`。原定义强制eventType=fund_plan.draft.created，result必需planId/revisionId/lineIds。再逐行扫描现行613协议，恰48行直接引用这一原角色：G08=23、G12=7、G10=5、G11=4、G02=4、G01=3、G09=2。48均仍在426原待审队列，未计入187完整候选。

其中只有fundPlan.createDraft的效力/原结果字段与此事件相合；其它47事件类型或结果不合。相合的createDraft也在本候选成组明确定义身份，不说48全都业务内容错误。URI后缀恰为SHA256空字节摘要前24位是可观察事实，不能由此断言实际生成代码为何出错；本阶段不查改产品或生成器代码。已证是当前直接角色引用错配，不宣称所有深层alias/所有领域原事件已排查无误。

[直接影响与原件](613原单元48直接事件误引用及修正候选501.json)→[48准确候选Schema](contracts/48-command-specific-events-and-results.bundle.schema.json)→[逐字段条件](48事件结果逐字段与条件原样承接501.json)→[财务54原响应事件](财务54响应事件实际原件与尚未展开边界501.json)→[物理outbox](154真实outbox物理列及事件身份约束501.json)→[有限核查](501直接误引用与48准确事件有限核查.json)。

## 2. 按真实效力分别设计事件

|岗位/组|命令|新候选事件|原真实响应结果字段|
|---|---|---|---|
|FIN-04/G08|`fundPlan.createDraft`|`fund_plan.draft.created`|planId/revisionId/lineIds|
|FIN-04/G08|`fundPlan.reviseDraft`|`fund_plan.draft.revised`|revisionId/lineIds|
|FIN-04/G08|`fundPlan.submit`|`fund_plan.revision.submitted`|revisionId/approvalRequestId|
|FIN-04/G08|`fundPlan.approve`|`fund_plan.revision.approved`|revisionId/approvalId|
|FIN-04/G08|`fundPlan.publish`|`fund_plan.revision.published`|planId/publishedRevisionId|
|FIN-04/G08|`fundPlan.forkRevision`|`fund_plan.draft.forked`|planId/draftRevisionId/lineIds|
|FIN-04/G08|`fundPlan.matchActual`|`fund_plan.actual.matched`|allocationId/remainingPlanAmount|
|FIN-04/G08|`fundPlan.reverseMatch`|`fund_plan.actual.match_reversed`|reversalAllocationId/originalAllocationId|
|FIN-04/G08|`fundPlan.close`|`fund_plan.remaining.closed`|revisionId/closedLineIds|
|FIN-04/G08|`fundPlan.reopenRemaining`|`fund_plan.remaining.reopened`|revisionId/reopenEventId/reopenedLineIds|
|FIN-04/G08|`fundPlan.withdrawSubmission`|`fund_plan.submission.withdrawn`|revisionId/newState/resolutionEventId|
|FIN-04/G08|`fundPlan.returnForRevision`|`fund_plan.revision.returned`|revisionId/newState/resolutionEventId|
|FIN-04/G08|`fundPlan.revokeUnpublishedApproval`|`fund_plan.unpublished_approval.revoked`|revisionId/newState/revocationEventId|
|FIN-04/G08|`fundPlan.cancelDraft`|`fund_plan.draft.cancelled`|revisionId/newState/resolutionEventId|
|HR-02/G09|`commission.calculateDraft`|`commission.draft.calculated`|commissionRunId/totalAmount/currencyCode|
|DOC-03/G11|`dataset.publish`|`dataset.revision.published`|datasetRevisionId|
|DOC-03/G11|`template.publish`|`template.revision.published`|templateRevisionId|
|DOC-03/G11|`output.createJob`|`output.job.queued`|outputJobId/jobState|
|ADM-02/G12|`import.preview`|`import.preview.completed`|previewBatchId/validRowCount/invalidRowCount/sourceWatermarkDigest；或previewBatchId/validRowCount/invalidRowCount/sourceWatermarkDigest/inputSetId/inputSetDigest/targetContract/manifestItemId/selectedRowCount/freezeState|
|ADM-02/G12|`import.commitValidated`|`import.batch.result_recorded`|batchId/batchState/rowResults/hasMore/nextCursor；或batchId/batchState/rowResults/hasMore/nextCursor/inputSetId/inputSetDigest|
|MGT-03/G10|`price.approveObservation`|`price.observation.approved`|observationId|
|MGT-03/G10|`exposure.publishSnapshot`|`exposure.snapshot.published`|snapshotId/quantityTonnes/hasUnmatchedSources|
|MGT-03/G10|`hedge.recordTrade`|`hedge.trade.recorded`|tradeId|
|MGT-03/G10|`hedge.approveTrade`|`hedge.trade.approved`|tradeId|
|MGT-03/G10|`hedge.allocateCloseLegs`|`hedge.close_legs.allocated`|allocationIds/unmatchedLots|
|FIN-04/G08|`bankAccount.activateVerified`|`bank_account.verified_activation.recorded`|accountId/state|
|FIN-04/G08|`bankAccount.close`|`bank_account.closed`|accountId/state|
|FIN-04/G08|`bankAccount.createDraft`|`bank_account.draft.created`|accountId/state|
|FIN-04/G08|`bankAccount.resume`|`bank_account.resumed`|accountId/state|
|FIN-04/G08|`bankAccount.suspend`|`bank_account.suspended`|accountId/state|
|FIN-04/G08|`cashAccount.create`|`cash_account.created`|cashAccountId/state|
|FIN-04/G08|`cashAccount.transferCustody`|`cash_account.custody.transferred`|cashAccountId/handoverEventId|
|FIN-01/G08|`commercial.approveAllowance`|`commercial.allowance.approved`|allowanceDecisionId/adjustmentDocumentId|
|ENG-01/G01|`dictionary.engineeringParameter.publishDraft`|`engineering_parameter.revision.published`|definitionId/publishedRevisionId|
|ENG-01/G01|`dictionary.itemUomConversion.publishDraft`|`item_uom_conversion.revision.published`|definitionId/publishedRevisionId|
|ENG-02/G01|`dictionary.operationType.publishDraft`|`operation_type.revision.published`|definitionId/publishedRevisionId|
|QLT-01/G02|`dictionary.qualityCharacteristic.publishDraft`|`quality_characteristic.revision.published`|definitionId/publishedRevisionId|
|FIN-07/G08|`interest.calculateDaily`|`receivable_interest.daily.calculated`|interestRunId/rawTotal/roundedTotal/currencyCode|
|DOC-03/G11|`label.reprintApproved`|`label.reprint_job.approved`|reprintJobId/executionPermitRequestId|
|ADM-02/G12|`masterData.applyRetirement`|`master_data.retirement.applied`|subjectId/retirementRequestId|
|ADM-02/G12|`masterData.approveRetirement`|`master_data.retirement.approved`|retirementRequestId|
|ADM-02/G12|`masterData.requestRetirement`|`master_data.retirement.requested`|retirementRequestId|
|ADM-02/G12|`notification.publishScoped`|`notification.batch.recorded`|noticeBatchId|
|ADM-02/G12|`opening.approveBatch`|`opening.batch.approved`|approvedOpeningBatchId|
|HR-01/G09|`qualification.approve`|`qualification.approved`|qualificationId|
|QLT-04/G02|`qualityCase.close`|`quality_case.closed`|caseId|
|QLT-04/G02|`qualityCase.submitMeasure`|`quality_case.measure.submitted`|measureId|
|QLT-04/G02|`qualityCase.verifyEffectiveness`|`quality_case.effectiveness.verified`|effectivenessCheckId|

这48份新候选事件以各命令实际效力的现有响应result作为明确业务快照来源，并逐条保其字段、required、方向/精度与全部oneOf条件，形成50分支；不是把所有财务事件自动复制成响应。原23财务以外25项也同样按准确动作命名，其它31财务事件仍按原各自语义复核，未套这条规则。未来若需增减事件字段，应单独出用途与来源映射，不能无条件镜像整个响应或泄露权限过滤后的页当完整事实。

## 3. 实际效力、事件与回执分层

候选事件固定命令/AV/unit/type和501Schema；服务端填写真实eventId/tenant/receipt、实际aggregateType/id/version、occurredAt和typed结果。身份来自同一领域提交/outbox真实行；outbox只有aggregate_version，不把旧sequence整数默认为不可变业务行CAS或自动填1。具体聚合归属由各领域固定处理器在真实写集中决定，不能由客户端/AI传自由表名。此处物理定位不冒这些处理器和来源已完整采用。

新增effectRecord为受保护实际效力原件的文档/Schema/摘要引用。原件记录准确命令、主体、原回执、真实结果和实际写入映射，先固定裸效力再归档并形成event；不包含自己的摘要或完整event回指。UUID/摘要外形不授执行或下载权，须核真实producer/Schema/原件同父和当前用途权限。event与effectRecord/事实/receipt/outbox同一真实事务，不等网络/审批/打印。发布后outbox投递状态/重试另行变化，不能回写事件业务正文。

固定事件只证明具名事实：计划approved不是已付款；成本/提成/利息calculated不是已过账或已收付；账户draft不是active；output queued、label reprint approved不是输出/打印成功；notification.batch.recorded不是消息已送达；套保登记/批准/分配不发交易所指令；主数据批准停用不等已执行停用。当前真效力仍按原守卫、期间、批准和完整来源，事件不反过来给自己授权。

## 4. 导入分页、异步结果和未知状态

import.preview与import.commitValidated各保两个原分支：含inputSet的冻结输入集和旧标准形式分别按其真实Schema解释，不用新空UUID补齐。commit保posted/partial/rejected和行posted/rejected/unknown、hasMore/nextCursor；分页result只是一份原结果页，不足以代表完整批。受保护effectRecord须定位同一冻结批和完整结果档/稳定游标/计数摘要，普通事件投影不得用第一页sum或未出现行宣称全批成功。这里没有修改导入目标61或允许通用导入范围。

异步任务实际done/failed、消息交付确认、设备物理打印等均是后续各自真实事件；本候选不能提前发。重放原回执不再写新事件；worker按真实eventId及领域效果幂等，投递次数不变业务次数。unknown仍查原key/真实任务，不能新key再导入、再打印或再通知。

## 5. 新产品候选历史和当前采用

48旧事件定义及54原响应事件原件完整保留证据，新候选96定义（48事件+48结果）使用准确AV/unit固定身份，不从空来源键编共享ID。来源身份至少含角色、命令、profile/AV及Schema路径/字节；为空或同ID不同内容应拒登记。只有内容相同还不够，命令事件类型/实际效力/结果分支必须一致才可共享；同tradeId、revisionId之类外形不能合并。

这些都是新产品设计候选历史，不能据此假定旧MES或新产品已运行过错误事件。未来若确有已发布原事件，保原Schema/字节做受保护历史解释，有真实证据才补关联映射，不能改旧档案“修好”。当前完整采用187/426、499选择618/613、154模型及151来源载体保持；D501在选择器、五角色和消费者实际改用前不关闭，不拿局部候选充全领域已完成。

## 6. 岗位、输出、Wiki与验证边界

事件面向authorized_domain_workers，普通UI/AI/Wiki只消费当前有权的最小投影。银行账户证据、对手方工资、通知收件人及导入逐行诊断保原目的权限；普通提醒不广播本包完整原件。投影处理器须核命令/AV/unit/type/Schema组合与receipt同父，不只按eventType通配处理；不同岗位共享读取不生第二效力。

16人工语义预期未执行。有限检查核613直接槽、48原身份、50原结果分支原样保留、事件名64长度及无外部引用；未执行完整Schema引擎（当前环境无可用引擎）、SQL/并发或实际发布。机械比较不证明业务字段物理写入均已映射。财务54中带nativeResult/nativeEvent/baseResult的原件明确仍须分层，不把本附件原样归档当54纯B/result已编译。

下一回财务54完整B/result与所有私有证明分责，继而154来源/根final、五角色与七岗输出；在该组与其它受影响25项采用时逐个替换本48事件角色并核消费者。再其它领域和全岗位/22输出/逐表路由/十四要求终审。

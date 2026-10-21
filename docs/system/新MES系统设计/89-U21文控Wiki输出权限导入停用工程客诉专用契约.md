# U21文控Wiki输出权限导入停用工程客诉专用契约

2026-10-11；U21-D候选，API-076—103共28项。与[83总体](83-U21接口总体与核心契约约束.md)共同阅读；104历史业务命令专用结构全部形成，新增/查询/端云/模型收敛仍待，U21未整波。

## API-076 发布文件修订 `document.publishRevision`

POST `/v1/commands/document.publishRevision`。[document.publishRevision请求](全波次设计附件/U21完整契约/schemas/document.publishRevision.request.schema.json)／[响应](全波次设计附件/U21完整契约/schemas/document.publishRevision.response.schema.json)。结果类型`published`，需要批准引用。

前提与守恒：上传校验完成、批准及适用范围一致；同名不等同同版，替代引用无环。

授权：文控发布岗按具体文件范围；不得靠发布扩大工资合同附件权限。

事务：发布状态/绑定/批准与回执原子；历史任务引用不追最新。

专用错误：DOCUMENT_DIGEST_MISMATCH|DOCUMENT_SCOPE_CONFLICT；提交结果事件`document.revision.published`。预览/模拟/申请事件只表明相应结果持久保存，不是正式订单/资源/库存事实。

|请求位置|类型与语义|必需|
|---|---|---|
|payload.documentRevision|object；|是|
|payload.documentRevision.id|string；业务对象ID|是|
|payload.documentRevision.expectedVersion|integer；读取时对象版本|是|
|payload.contentDigest|string；已校验文件字节摘要|是|
|payload.businessSubjectIds|array；实际适用业务对象|是|
|payload.businessSubjectIds[]|string；实际适用业务对象|是|
|payload.scope|object；|是|
|payload.scope.siteIds|array；工厂范围|否|
|payload.scope.siteIds[]|string；工厂范围|是|
|payload.scope.departmentIds|array；部门范围|否|
|payload.scope.departmentIds[]|string；部门范围|是|
|payload.scope.subjectIds|array；有限业务对象桥身份|否|
|payload.scope.subjectIds[]|string；有限业务对象桥身份|是|
|payload.scope.roleIds|array；岗位范围|否|
|payload.scope.roleIds[]|string；岗位范围|是|
|payload.accessPolicyRevisionId|string；文件权限版|是|
|payload.validFrom|string；生效|是|
|payload.validTo|string；失效|否|
|payload.supersedesRevisionId|string；可选替代版|否|

承接范围：`document_revision`, `document_business_link`, `document_access`；该范围不是逐字段落库充分证明。模型差异：GAP-U21-24。

## API-077 提交知识修订审核 `wiki.submitRevision`

POST `/v1/commands/wiki.submitRevision`。[wiki.submitRevision请求](全波次设计附件/U21完整契约/schemas/wiki.submitRevision.request.schema.json)／[响应](全波次设计附件/U21完整契约/schemas/wiki.submitRevision.response.schema.json)。结果类型`requested`，批准依业务对象/岗位合同复核。

前提与守恒：机器采集仅草稿；出处/单位/日期核验，旧参考与候选不能当现行制度。

授权：领域知识编写者与责任审核岗分离。

事务：提交修订/来源/审核申请与回执；不发布不获动作权限。

专用错误：KB_SOURCE_UNVERIFIED|KB_REVISION_TYPE_CONFLICT；提交结果事件`wiki.revision.submitted`。预览/模拟/申请事件只表明相应结果持久保存，不是正式订单/资源/库存事实。

|请求位置|类型与语义|必需|
|---|---|---|
|payload.articleRevision|object；|是|
|payload.articleRevision.id|string；业务对象ID|是|
|payload.articleRevision.expectedVersion|integer；读取时对象版本|是|
|payload.contentDigest|string；条目内容摘要|是|
|payload.libraryIds|array；目标知识库视图|是|
|payload.libraryIds[]|string；目标知识库视图|是|
|payload.applicabilityScope|object；|是|
|payload.applicabilityScope.siteIds|array；工厂范围|否|
|payload.applicabilityScope.siteIds[]|string；工厂范围|是|
|payload.applicabilityScope.departmentIds|array；部门范围|否|
|payload.applicabilityScope.departmentIds[]|string；部门范围|是|
|payload.applicabilityScope.subjectIds|array；有限业务对象桥身份|否|
|payload.applicabilityScope.subjectIds[]|string；有限业务对象桥身份|是|
|payload.applicabilityScope.roleIds|array；岗位范围|否|
|payload.applicabilityScope.roleIds[]|string；岗位范围|是|
|payload.sourceReferences|array；有定位出处与证据类型|是|
|payload.sourceReferences[]|object；|是|
|payload.sourceReferences[].documentRevisionId|string；受权原始文件版|否|
|payload.sourceReferences[].externalReferenceId|string；受控外部来源映射|否|
|payload.sourceReferences[].locator|string；页/段/表/行定位|是|
|payload.sourceReferences[].contentDigest|string；来源内容摘要|是|
|payload.sourceReferences[].evidenceLevel|string；不把合成案例冒称运行证据|是|
|payload.revisionKind|string；条目身份|是|
|payload.requestedValidFrom|string；申请生效|否|

承接范围：`kb_article_revision`, `kb_membership`, `kb_source_reference`；该范围不是逐字段落库充分证明。模型差异：GAP-U21-24。

## API-078 批准知识发布 `wiki.publishApproved`

POST `/v1/commands/wiki.publishApproved`。[wiki.publishApproved请求](全波次设计附件/U21完整契约/schemas/wiki.publishApproved.request.schema.json)／[响应](全波次设计附件/U21完整契约/schemas/wiki.publishApproved.response.schema.json)。结果类型`published`，需要批准引用。

前提与守恒：审核批准与内容/来源/适用/权限一致；发布不表示索引已就绪；enterprise_policy须企业责任确认。

授权：领域知识发布责任岗，不自动获得业务正式动作权。

事务：发布修订/当前指针/索引outbox/回执同提交；索引异步失败仍如实显示不可检索。

专用错误：KB_APPROVAL_STALE|KB_SOURCE_CHANGED；提交结果事件`wiki.published`。预览/模拟/申请事件只表明相应结果持久保存，不是正式订单/资源/库存事实。

|请求位置|类型与语义|必需|
|---|---|---|
|payload.articleRevision|object；|是|
|payload.articleRevision.id|string；业务对象ID|是|
|payload.articleRevision.expectedVersion|integer；读取时对象版本|是|
|payload.contentDigest|string；批准内容摘要|是|
|payload.approvalDependencyDigest|string；来源/适用/权限冻结点|是|
|payload.validFrom|string；正式生效|是|
|payload.validTo|string；到期|是|
|payload.accessPolicyRevisionId|string；检索与阅读授权版|是|
|payload.publicationPolicyRevisionId|string；发布/替代/失效政策|是|

承接范围：`kb_article_revision`, `kb_membership`, `kb_index_task`；该范围不是逐字段落库充分证明。模型差异：GAP-U21-24。

## API-079 失效知识修订 `wiki.invalidate`

POST `/v1/commands/wiki.invalidate`。[wiki.invalidate请求](全波次设计附件/U21完整契约/schemas/wiki.invalidate.request.schema.json)／[响应](全波次设计附件/U21完整契约/schemas/wiki.invalidate.response.schema.json)。结果类型`posted`，批准依业务对象/岗位合同复核。

前提与守恒：来源变化不得继续现行回答；替代明确，历史引用保留。

授权：知识责任维护岗，不能删历史证据。

事务：失效状态/当前指针/撤索引缓存outbox/回执；读侧即时状态权限栅栏拒旧缓存，不等索引任务完成。

专用错误：KB_DEPENDENCY_STALE|KB_REPLACEMENT_NOT_PUBLISHED；提交结果事件`wiki.invalidated`。预览/模拟/申请事件只表明相应结果持久保存，不是正式订单/资源/库存事实。

|请求位置|类型与语义|必需|
|---|---|---|
|payload.articleRevision|object；|是|
|payload.articleRevision.id|string；业务对象ID|是|
|payload.articleRevision.expectedVersion|integer；读取时对象版本|是|
|payload.invalidationKind|string；失效原因|是|
|payload.effectiveAt|string；失效时刻|是|
|payload.replacementRevisionId|string；可选已发布替代|否|
|payload.impactSnapshotDigest|string；依赖条目/引用/权限缓存影响|是|

承接范围：`kb_article_revision`, `kb_index_task`；该范围不是逐字段落库充分证明。模型差异：GAP-U21-24。

## API-080 确认已读指定知识版 `wiki.acknowledgeRead`

POST `/v1/commands/wiki.acknowledgeRead`。[wiki.acknowledgeRead请求](全波次设计附件/U21完整契约/schemas/wiki.acknowledgeRead.request.schema.json)／[响应](全波次设计附件/U21完整契约/schemas/wiki.acknowledgeRead.response.schema.json)。结果类型`recorded`，批准依业务对象/岗位合同复核。

前提与守恒：确认主体从会话确定；必须指定实际修订，考试失败不能假称通过。

授权：获权阅读者本人，代录另授权变体。

事务：阅读回执防重保存，不等同岗位任务完成或安全资格批准。

专用错误：KB_NOT_VISIBLE|READ_CHALLENGE_INVALID；提交结果事件`wiki.read.acknowledged`。预览/模拟/申请事件只表明相应结果持久保存，不是正式订单/资源/库存事实。

|请求位置|类型与语义|必需|
|---|---|---|
|payload.articleRevisionId|string；实际获权已读版|是|
|payload.readChallengeId|string；服务端阅读任务或一次性挑战|是|
|payload.assessmentResult|string；需要考试按真实结果|是|
|payload.acknowledgedAt|string；端上确认时刻，云审计另登记时间|是|

承接范围：`kb_read_receipt`；该范围不是逐字段落库充分证明。模型差异：GAP-U21-24。

## API-081 发布报表数据集定义 `dataset.publish`

POST `/v1/commands/dataset.publish`。[dataset.publish请求](全波次设计附件/U21完整契约/schemas/dataset.publish.request.schema.json)／[响应](全波次设计附件/U21完整契约/schemas/dataset.publish.response.schema.json)。结果类型`published`，需要批准引用。

前提与守恒：解析器注册且只读，列/参数类型、行级范围及敏感字段目的核查通过。

授权：报表数据定义发布岗；不是数据库任意查询权。

事务：冻结数据集定义/回执，不读取未授权业务数据。

专用错误：DATASET_RESOLVER_NOT_REGISTERED|DATASET_FIELD_POLICY_CONFLICT；提交结果事件`dataset.published`。预览/模拟/申请事件只表明相应结果持久保存，不是正式订单/资源/库存事实。

|请求位置|类型与语义|必需|
|---|---|---|
|payload.datasetRevision|object；|是|
|payload.datasetRevision.id|string；业务对象ID|是|
|payload.datasetRevision.expectedVersion|integer；读取时对象版本|是|
|payload.resolverKey|string；已注册有限查询解析器，不接SQL文本|是|
|payload.columns|array；显式列类型单位权限|是|
|payload.columns[]|object；|是|
|payload.columns[].name|string；输出字段代码|是|
|payload.columns[].title|string；显示名|是|
|payload.columns[].valueType|string；受控类型|是|
|payload.columns[].precision|integer；|否|
|payload.columns[].scale|integer；|否|
|payload.columns[].uomId|string；数量字段单位|否|
|payload.columns[].currencyCode|string；已启用货币代码，不按浏览器语言猜币种|否|
|payload.columns[].nullable|boolean；|是|
|payload.columns[].fieldPurpose|string；字段目的|是|
|payload.parameterContractRevisionId|string；有限查询参数定义版|是|
|payload.accessPolicyRevisionId|string；数据集字段目的授权|是|
|payload.contentDigest|string；定义摘要|是|

承接范围：`report_dataset_revision`；该范围不是逐字段落库充分证明。模型差异：GAP-U21-25。

## API-082 发布报表或标签模板 `template.publish`

POST `/v1/commands/template.publish`。[template.publish请求](全波次设计附件/U21完整契约/schemas/template.publish.request.schema.json)／[响应](全波次设计附件/U21完整契约/schemas/template.publish.response.schema.json)。结果类型`published`，需要批准引用。

前提与守恒：字段与数据合同完全兼容；布局无脚本/SQL外链；输出字段权限不由模板扩权。

授权：模板发布岗，读数据集权另查。

事务：发布模板与数据引用/回执；模板改变不改业务事实。

专用错误：TEMPLATE_DATASET_INCOMPATIBLE|TEMPLATE_UNSAFE_CONTENT；提交结果事件`template.published`。预览/模拟/申请事件只表明相应结果持久保存，不是正式订单/资源/库存事实。

|请求位置|类型与语义|必需|
|---|---|---|
|payload.templateKind|string；输出种类|是|
|payload.reportRevision|object；|否|
|payload.reportRevision.id|string；业务对象ID|是|
|payload.reportRevision.expectedVersion|integer；读取时对象版本|是|
|payload.labelRevision|object；|否|
|payload.labelRevision.id|string；业务对象ID|是|
|payload.labelRevision.expectedVersion|integer；读取时对象版本|是|
|payload.datasetRevision|object；|是|
|payload.datasetRevision.id|string；业务对象ID|是|
|payload.datasetRevision.expectedVersion|integer；读取时对象版本|是|
|payload.documentRevisionId|string；模板文件版|是|
|payload.layoutContractRevisionId|string；受控布局格式版|是|
|payload.contentDigest|string；布局与数据合同摘要|是|

承接范围：`report_definition_revision`, `label_template_revision`；该范围不是逐字段落库充分证明。模型差异：GAP-U21-25。

## API-083 创建受控输出任务 `output.createJob`

POST `/v1/commands/output.createJob`。[output.createJob请求](全波次设计附件/U21完整契约/schemas/output.createJob.request.schema.json)／[响应](全波次设计附件/U21完整契约/schemas/output.createJob.response.schema.json)。结果类型`queued`，批准依业务对象/岗位合同复核。

前提与守恒：模板/数据集有效，全部字段与输出目的授权；实例数据源截至一致。

授权：输出用户按主体/字段目的，每次导出重新授权。

事务：任务/冻结输入/回执/outbox提交；queued不是已生成/已打印。

专用错误：OUTPUT_SCOPE_FORBIDDEN|OUTPUT_SNAPSHOT_STALE；提交结果事件`output.job.created`。预览/模拟/申请事件只表明相应结果持久保存，不是正式订单/资源/库存事实。

|请求位置|类型与语义|必需|
|---|---|---|
|payload.datasetRevision|object；|是|
|payload.datasetRevision.id|string；业务对象ID|是|
|payload.datasetRevision.expectedVersion|integer；读取时对象版本|是|
|payload.templateRevisionId|string；正式模板版|是|
|payload.parameters|object；|是|
|payload.parameters.fromDate|string；业务期间始|否|
|payload.parameters.toDate|string；业务期间末|否|
|payload.parameters.asOf|string；截至时点|是|
|payload.parameters.siteIds|array；有限工厂|否|
|payload.parameters.siteIds[]|string；有限工厂|是|
|payload.parameters.businessSubjectIds|array；有限业务对象|否|
|payload.parameters.businessSubjectIds[]|string；有限业务对象|是|
|payload.parameters.currencyCode|string；已启用货币代码，不按浏览器语言猜币种|否|
|payload.parameters.statusCodes|array；状态过滤|否|
|payload.parameters.statusCodes[]|string；数据集注册状态码|是|
|payload.purpose|string；输出目的|是|
|payload.outputFormat|string；受控格式|是|
|payload.dataSnapshotDigest|string；获权查询结果/截至摘要|是|
|payload.destination|string；云文件或受控原生执行目标|是|

承接范围：`report_dataset_revision`, `document_revision`, `native_tool_execution`；该范围不是逐字段落库充分证明。模型差异：GAP-U21-26。

## API-084 批准重打标签 `label.reprintApproved`

POST `/v1/commands/label.reprintApproved`。[label.reprintApproved请求](全波次设计附件/U21完整契约/schemas/label.reprintApproved.request.schema.json)／[响应](全波次设计附件/U21完整契约/schemas/label.reprintApproved.response.schema.json)。结果类型`queued`，需要批准引用。

前提与守恒：先核对原执行是否成功/未知；未知不得当普通补打，新执行须真实批准范围。

授权：标签补打专岗，批准份数/对象/终端，不能仅凭导出权。

事务：补打申请/原任务引用/回执，不直接声称打印成功；原生执行另许可和真实结果。

专用错误：ORIGINAL_PRINT_OUTCOME_UNKNOWN|REPRINT_APPROVAL_SCOPE_MISMATCH；提交结果事件`label.reprint.approved`。预览/模拟/申请事件只表明相应结果持久保存，不是正式订单/资源/库存事实。

|请求位置|类型与语义|必需|
|---|---|---|
|payload.originalOutputJob|object；|是|
|payload.originalOutputJob.id|string；业务对象ID|是|
|payload.originalOutputJob.expectedVersion|integer；读取时对象版本|是|
|payload.labelObjectId|string；真实批次/容器标签对象|是|
|payload.templateRevisionId|string；原或明确批准模板版|是|
|payload.copyCount|integer；份数|是|
|payload.reprintPurpose|string；补打原因|是|
|payload.terminalId|string；受控终端|是|
|payload.printerBindingId|string；批准打印机绑定|是|
|payload.originalExecution|object；|是|
|payload.originalExecution.id|string；业务对象ID|是|
|payload.originalExecution.expectedVersion|integer；读取时对象版本|是|

承接范围：`label_template_revision`, `native_tool_execution`；该范围不是逐字段落库充分证明。模型差异：GAP-U21-26。

## API-085 发布访问策略修订 `policy.publish`

POST `/v1/commands/policy.publish`。[policy.publish请求](全波次设计附件/U21完整契约/schemas/policy.publish.request.schema.json)／[响应](全波次设计附件/U21完整契约/schemas/policy.publish.response.schema.json)。结果类型`published`，需要批准引用。

前提与守恒：授权者有可授予上限，策略模拟无跨tenant/字段泄露；不把平台管理员当资金批准人。

授权：授权政策责任岗＋双人/分岗批准。

事务：新策略与审计/缓存失效/回执；执行读写每次重验，不等终端缓存同步。

专用错误：POLICY_ESCALATION_FORBIDDEN|POLICY_EVALUATION_FAILED；提交结果事件`policy.published`。预览/模拟/申请事件只表明相应结果持久保存，不是正式订单/资源/库存事实。

|请求位置|类型与语义|必需|
|---|---|---|
|payload.policyRevision|object；|是|
|payload.policyRevision.id|string；业务对象ID|是|
|payload.policyRevision.expectedVersion|integer；读取时对象版本|是|
|payload.subjectRoleId|string；获权岗位|是|
|payload.resourceKind|string；有限资源类|是|
|payload.commandCodes|array；注册语义动作，不接受任意代码|是|
|payload.commandCodes[]|const；['engineering.publishRevision', 'demand.importPreview', 'demand.convertToOrder', 'order.confirm', 'order.requestChange', 'order.pause', 'order.close', 'order.reopen', 'schedule.simulate', 'schedule.release', 'schedule.change', 'schedule.closeRemaining', 'schedule.reopen', 'production.submitReport', 'production.correctReport', 'inspection.submitResult', 'quality.approveDisposition', 'quality.releaseQuantity', 'inventory.issueReserved', 'inventory.returnMaterial', 'inventory.moveLocation', 'inventory.postCountAdjustment', 'purchase.approveQuantity', 'receipt.registerTemporary', 'receipt.confirmActual', 'subcontract.dispatch', 'subcontract.receivePartial', 'delivery.approveNotice', 'delivery.postShipment', 'settlement.confirmSources', 'payment.allocate', 'payment.cancelAllocation', 'period.close', 'period.reopenApproved', 'quote.publish', 'price.approveObservation', 'agreement.publish', 'auxMaterial.postSupply', 'auxMaterial.postReturn', 'return.approve', 'return.receiveIsolated', 'return.dispose', 'commercial.approveAllowance', 'mold.accept', 'mold.lend', 'mold.return', 'mold.recordUse', 'mold.retire', 'mold.restoreQualified', 'employee.assignEffective', 'employee.renewContract', 'qualification.approve', 'payroll.calculateDraft', 'payroll.publishApproved', 'payroll.reconcilePayment', 'payroll.adjust', 'maintenance.report', 'maintenance.assign', 'maintenance.submitCompletion', 'equipment.restoreAccepted', 'energy.confirmReading', 'energy.registerMeterEvent', 'energy.allocateApproved', 'cost.calculateDraft', 'cost.publishApproved', 'commission.calculateDraft', 'interest.calculateDaily', 'bill.split', 'bill.endorse', 'bill.cancelEndorsement', 'bill.reconcileMaturity', 'hedge.recordTrade', 'hedge.approveTrade', 'hedge.allocateCloseLegs', 'exposure.publishSnapshot', 'document.publishRevision', 'wiki.submitRevision', 'wiki.publishApproved', 'wiki.invalidate', 'wiki.acknowledgeRead', 'dataset.publish', 'template.publish', 'output.createJob', 'label.reprintApproved', 'policy.publish', 'delegation.grantLimited', 'delegation.revoke', 'businessLock.release', 'correction.executeApproved', 'import.preview', 'import.commitValidated', 'opening.approveBatch', 'notification.publishScoped', 'device.bindAuthorized', 'masterData.requestRetirement', 'masterData.approveRetirement', 'masterData.applyRetirement', 'engineering.previewChange', 'engineering.applyApprovedChange', 'engineering.publishEquivalence', 'qualityCase.submitMeasure', 'qualityCase.verifyEffectiveness', 'qualityCase.close', 'order.applyApprovedChange']|是|
|payload.fieldPurpose|string；数据目的|是|
|payload.scope|object；|是|
|payload.scope.siteIds|array；工厂范围|否|
|payload.scope.siteIds[]|string；工厂范围|是|
|payload.scope.departmentIds|array；部门范围|否|
|payload.scope.departmentIds[]|string；部门范围|是|
|payload.scope.subjectIds|array；有限业务对象桥身份|否|
|payload.scope.subjectIds[]|string；有限业务对象桥身份|是|
|payload.scope.roleIds|array；岗位范围|否|
|payload.scope.roleIds[]|string；岗位范围|是|
|payload.validFrom|string；生效|是|
|payload.validTo|string；结束|是|
|payload.simulationReportId|string；授权正反例评审报告|是|

承接范围：`access_policy_revision`；该范围不是逐字段落库充分证明。模型差异：GAP-U21-27。

## API-086 授予限时代理 `delegation.grantLimited`

POST `/v1/commands/delegation.grantLimited`。[delegation.grantLimited请求](全波次设计附件/U21完整契约/schemas/delegation.grantLimited.request.schema.json)／[响应](全波次设计附件/U21完整契约/schemas/delegation.grantLimited.response.schema.json)。结果类型`recorded`，需要批准引用。

前提与守恒：grantor来自登录主体且原权有效；代理不超过原范围/期限，禁止高风险自批和转授。

授权：本人有限授权或企业授权管理岗，上限不可被AI修改。

事务：代理/动作范围/审计/回执；执行时再查禁用/到期。

专用错误：DELEGATION_SCOPE_EXCEEDED|SELF_APPROVAL_FORBIDDEN；提交结果事件`delegation.granted`。预览/模拟/申请事件只表明相应结果持久保存，不是正式订单/资源/库存事实。

|请求位置|类型与语义|必需|
|---|---|---|
|payload.granteeUserId|string；代理人|是|
|payload.policyRevision|object；|是|
|payload.policyRevision.id|string；业务对象ID|是|
|payload.policyRevision.expectedVersion|integer；读取时对象版本|是|
|payload.scope|object；|是|
|payload.scope.siteIds|array；工厂范围|否|
|payload.scope.siteIds[]|string；工厂范围|是|
|payload.scope.departmentIds|array；部门范围|否|
|payload.scope.departmentIds[]|string；部门范围|是|
|payload.scope.subjectIds|array；有限业务对象桥身份|否|
|payload.scope.subjectIds[]|string；有限业务对象桥身份|是|
|payload.scope.roleIds|array；岗位范围|否|
|payload.scope.roleIds[]|string；岗位范围|是|
|payload.allowedCommandCodes|array；有限动作|是|
|payload.allowedCommandCodes[]|const；['engineering.publishRevision', 'demand.importPreview', 'demand.convertToOrder', 'order.confirm', 'order.requestChange', 'order.pause', 'order.close', 'order.reopen', 'schedule.simulate', 'schedule.release', 'schedule.change', 'schedule.closeRemaining', 'schedule.reopen', 'production.submitReport', 'production.correctReport', 'inspection.submitResult', 'quality.approveDisposition', 'quality.releaseQuantity', 'inventory.issueReserved', 'inventory.returnMaterial', 'inventory.moveLocation', 'inventory.postCountAdjustment', 'purchase.approveQuantity', 'receipt.registerTemporary', 'receipt.confirmActual', 'subcontract.dispatch', 'subcontract.receivePartial', 'delivery.approveNotice', 'delivery.postShipment', 'settlement.confirmSources', 'payment.allocate', 'payment.cancelAllocation', 'period.close', 'period.reopenApproved', 'quote.publish', 'price.approveObservation', 'agreement.publish', 'auxMaterial.postSupply', 'auxMaterial.postReturn', 'return.approve', 'return.receiveIsolated', 'return.dispose', 'commercial.approveAllowance', 'mold.accept', 'mold.lend', 'mold.return', 'mold.recordUse', 'mold.retire', 'mold.restoreQualified', 'employee.assignEffective', 'employee.renewContract', 'qualification.approve', 'payroll.calculateDraft', 'payroll.publishApproved', 'payroll.reconcilePayment', 'payroll.adjust', 'maintenance.report', 'maintenance.assign', 'maintenance.submitCompletion', 'equipment.restoreAccepted', 'energy.confirmReading', 'energy.registerMeterEvent', 'energy.allocateApproved', 'cost.calculateDraft', 'cost.publishApproved', 'commission.calculateDraft', 'interest.calculateDaily', 'bill.split', 'bill.endorse', 'bill.cancelEndorsement', 'bill.reconcileMaturity', 'hedge.recordTrade', 'hedge.approveTrade', 'hedge.allocateCloseLegs', 'exposure.publishSnapshot', 'document.publishRevision', 'wiki.submitRevision', 'wiki.publishApproved', 'wiki.invalidate', 'wiki.acknowledgeRead', 'dataset.publish', 'template.publish', 'output.createJob', 'label.reprintApproved', 'policy.publish', 'delegation.grantLimited', 'delegation.revoke', 'businessLock.release', 'correction.executeApproved', 'import.preview', 'import.commitValidated', 'opening.approveBatch', 'notification.publishScoped', 'device.bindAuthorized', 'masterData.requestRetirement', 'masterData.approveRetirement', 'masterData.applyRetirement', 'engineering.previewChange', 'engineering.applyApprovedChange', 'engineering.publishEquivalence', 'qualityCase.submitMeasure', 'qualityCase.verifyEffectiveness', 'qualityCase.close', 'order.applyApprovedChange']|是|
|payload.validUntil|string；截止|是|
|payload.delegationReason|string；事由|是|

承接范围：`authorization_delegation`；该范围不是逐字段落库充分证明。模型差异：GAP-U21-27。

## API-087 撤销代理授权 `delegation.revoke`

POST `/v1/commands/delegation.revoke`。[delegation.revoke请求](全波次设计附件/U21完整契约/schemas/delegation.revoke.request.schema.json)／[响应](全波次设计附件/U21完整契约/schemas/delegation.revoke.response.schema.json)。结果类型`posted`，批准依业务对象/岗位合同复核。

前提与守恒：原授权/当前范围可撤销；未执行动作即失效，已提交事实不自动撤销。

授权：原授权者或有明确上位撤销权的责任岗。

事务：撤销状态/即时授权栅栏/审计缓存outbox/回执，不靠通知后才生效。

专用错误：DELEGATION_NOT_REVOCABLE；提交结果事件`delegation.revoked`。预览/模拟/申请事件只表明相应结果持久保存，不是正式订单/资源/库存事实。

|请求位置|类型与语义|必需|
|---|---|---|
|payload.delegation|object；|是|
|payload.delegation.id|string；业务对象ID|是|
|payload.delegation.expectedVersion|integer；读取时对象版本|是|
|payload.effectiveAt|string；撤销生效|是|
|payload.revocationReason|string；原因|是|

承接范围：`authorization_delegation`；该范围不是逐字段落库充分证明。模型差异：未在本批发现新的结构缺口，仍需运行核验。

## API-088 受控解除业务锁 `businessLock.release`

POST `/v1/commands/businessLock.release`。[businessLock.release请求](全波次设计附件/U21完整契约/schemas/businessLock.release.request.schema.json)／[响应](全波次设计附件/U21完整契约/schemas/businessLock.release.response.schema.json)。结果类型`posted`，需要批准引用。

前提与守恒：先查原执行/回执/事实；unknown/仍活动不能释放造成重发；不删除正式回执。

授权：业务锁恢复专岗，技术管理员不获得正式业务纠正权。

事务：锁终态/释放证据/回执，不重执原动作，不删除事实。

专用错误：LOCK_EXECUTION_STILL_ACTIVE|LOCK_OUTCOME_UNKNOWN；提交结果事件`business.lock.released`。预览/模拟/申请事件只表明相应结果持久保存，不是正式订单/资源/库存事实。

|请求位置|类型与语义|必需|
|---|---|---|
|payload.lockId|string；业务锁身份|是|
|payload.expectedLockVersion|integer；锁版本|是|
|payload.subject|object；|是|
|payload.subject.id|string；业务对象ID|是|
|payload.subject.expectedVersion|integer；读取时对象版本|是|
|payload.originalCommandCode|const；['engineering.publishRevision', 'demand.importPreview', 'demand.convertToOrder', 'order.confirm', 'order.requestChange', 'order.pause', 'order.close', 'order.reopen', 'schedule.simulate', 'schedule.release', 'schedule.change', 'schedule.closeRemaining', 'schedule.reopen', 'production.submitReport', 'production.correctReport', 'inspection.submitResult', 'quality.approveDisposition', 'quality.releaseQuantity', 'inventory.issueReserved', 'inventory.returnMaterial', 'inventory.moveLocation', 'inventory.postCountAdjustment', 'purchase.approveQuantity', 'receipt.registerTemporary', 'receipt.confirmActual', 'subcontract.dispatch', 'subcontract.receivePartial', 'delivery.approveNotice', 'delivery.postShipment', 'settlement.confirmSources', 'payment.allocate', 'payment.cancelAllocation', 'period.close', 'period.reopenApproved', 'quote.publish', 'price.approveObservation', 'agreement.publish', 'auxMaterial.postSupply', 'auxMaterial.postReturn', 'return.approve', 'return.receiveIsolated', 'return.dispose', 'commercial.approveAllowance', 'mold.accept', 'mold.lend', 'mold.return', 'mold.recordUse', 'mold.retire', 'mold.restoreQualified', 'employee.assignEffective', 'employee.renewContract', 'qualification.approve', 'payroll.calculateDraft', 'payroll.publishApproved', 'payroll.reconcilePayment', 'payroll.adjust', 'maintenance.report', 'maintenance.assign', 'maintenance.submitCompletion', 'equipment.restoreAccepted', 'energy.confirmReading', 'energy.registerMeterEvent', 'energy.allocateApproved', 'cost.calculateDraft', 'cost.publishApproved', 'commission.calculateDraft', 'interest.calculateDaily', 'bill.split', 'bill.endorse', 'bill.cancelEndorsement', 'bill.reconcileMaturity', 'hedge.recordTrade', 'hedge.approveTrade', 'hedge.allocateCloseLegs', 'exposure.publishSnapshot', 'document.publishRevision', 'wiki.submitRevision', 'wiki.publishApproved', 'wiki.invalidate', 'wiki.acknowledgeRead', 'dataset.publish', 'template.publish', 'output.createJob', 'label.reprintApproved', 'policy.publish', 'delegation.grantLimited', 'delegation.revoke', 'businessLock.release', 'correction.executeApproved', 'import.preview', 'import.commitValidated', 'opening.approveBatch', 'notification.publishScoped', 'device.bindAuthorized', 'masterData.requestRetirement', 'masterData.approveRetirement', 'masterData.applyRetirement', 'engineering.previewChange', 'engineering.applyApprovedChange', 'engineering.publishEquivalence', 'qualityCase.submitMeasure', 'qualityCase.verifyEffectiveness', 'qualityCase.close', 'order.applyApprovedChange']|是|
|payload.originalIdempotencyKey|string；原操作键|是|
|payload.reconciliationDigest|string；原回执/事实/运行终态对账|是|
|payload.releasePolicyRevisionId|string；解锁政策|是|

承接范围：`command_receipt`, `business_subject`；该范围不是逐字段落库充分证明。模型差异：GAP-U21-28。

## API-089 执行批准受控纠正 `correction.executeApproved`

POST `/v1/commands/correction.executeApproved`。[correction.executeApproved请求](全波次设计附件/U21完整契约/schemas/correction.executeApproved.request.schema.json)／[响应](全波次设计附件/U21完整契约/schemas/correction.executeApproved.response.schema.json)。结果类型`posted`，需要批准引用。

前提与守恒：明确有限专用动作/对象/字段与批准；不得任意更新表或SQL；原下游快照仍有效。

授权：纠正专岗和专用领域动作权共同满足。

事务：纠正计划与委托专用命令按事务规范执行；成功回执对应真实领域事实，不平行造第二事实。

专用错误：CORRECTION_PLAN_STALE|CORRECTION_COMMAND_NOT_ALLOWED；提交结果事件`correction.executed`。预览/模拟/申请事件只表明相应结果持久保存，不是正式订单/资源/库存事实。

|请求位置|类型与语义|必需|
|---|---|---|
|payload.correctionPlan|object；|是|
|payload.correctionPlan.id|string；业务对象ID|是|
|payload.correctionPlan.expectedVersion|integer；读取时对象版本|是|
|payload.allowedCommandCode|const；['production.correctReport', 'inventory.postCountAdjustment', 'payment.cancelAllocation', 'payroll.adjust', 'engineering.applyApprovedChange']|是|
|payload.targetSubjects|array；批准有限对象范围|是|
|payload.targetSubjects[]|object；|是|
|payload.targetSubjects[].id|string；业务对象ID|是|
|payload.targetSubjects[].expectedVersion|integer；读取时对象版本|是|
|payload.typedPayloadRevisionId|string；受权冻结的专用命令载荷版|是|
|payload.payloadDigest|string；批准专用载荷摘要|是|
|payload.dependencySnapshotDigest|string；下游闭包/期间版本摘要|是|

承接范围：`approval_instance`, `command_receipt`, `business_subject`；该范围不是逐字段落库充分证明。模型差异：GAP-U21-28。

## API-090 预览通用受控导入 `import.preview`

POST `/v1/commands/import.preview`。[import.preview请求](全波次设计附件/U21完整契约/schemas/import.preview.request.schema.json)／[响应](全波次设计附件/U21完整契约/schemas/import.preview.response.schema.json)。结果类型`preview`，批准依业务对象/岗位合同复核。

前提与守恒：上传/模板/schema一致且目标命令允许批导入；数据权限/引用逐行校验，文件脚本不执行。

授权：导入岗仍须目标动作与字段目的授权。

事务：只持久预览行/摘要/回执，尚无正式业务事实。

专用错误：IMPORT_SCHEMA_INCOMPATIBLE|IMPORT_TARGET_NOT_ALLOWED；提交结果事件`import.previewed`。预览/模拟/申请事件只表明相应结果持久保存，不是正式订单/资源/库存事实。

|请求位置|类型与语义|必需|
|---|---|---|
|payload.fileRevisionId|string；受权上传文件版|是|
|payload.fileDigest|string；文件摘要|是|
|payload.datasetRevision|object；|是|
|payload.datasetRevision.id|string；业务对象ID|是|
|payload.datasetRevision.expectedVersion|integer；读取时对象版本|是|
|payload.templateRevisionId|string；导入模板版|是|
|payload.schemaVersion|string；输入结构版|是|
|payload.scope|object；|是|
|payload.scope.siteIds|array；工厂范围|否|
|payload.scope.siteIds[]|string；工厂范围|是|
|payload.scope.departmentIds|array；部门范围|否|
|payload.scope.departmentIds[]|string；部门范围|是|
|payload.scope.subjectIds|array；有限业务对象桥身份|否|
|payload.scope.subjectIds[]|string；有限业务对象桥身份|是|
|payload.scope.roleIds|array；岗位范围|否|
|payload.scope.roleIds[]|string；岗位范围|是|
|payload.atomicityMode|string；整批或独立行|是|
|payload.targetCommandCode|const；['engineering.publishRevision', 'demand.importPreview', 'demand.convertToOrder', 'order.confirm', 'order.requestChange', 'order.pause', 'order.close', 'order.reopen', 'schedule.simulate', 'schedule.release', 'schedule.change', 'schedule.closeRemaining', 'schedule.reopen', 'production.submitReport', 'production.correctReport', 'inspection.submitResult', 'quality.approveDisposition', 'quality.releaseQuantity', 'inventory.issueReserved', 'inventory.returnMaterial', 'inventory.moveLocation', 'inventory.postCountAdjustment', 'purchase.approveQuantity', 'receipt.registerTemporary', 'receipt.confirmActual', 'subcontract.dispatch', 'subcontract.receivePartial', 'delivery.approveNotice', 'delivery.postShipment', 'settlement.confirmSources', 'payment.allocate', 'payment.cancelAllocation', 'period.close', 'period.reopenApproved', 'quote.publish', 'price.approveObservation', 'agreement.publish', 'auxMaterial.postSupply', 'auxMaterial.postReturn', 'return.approve', 'return.receiveIsolated', 'return.dispose', 'commercial.approveAllowance', 'mold.accept', 'mold.lend', 'mold.return', 'mold.recordUse', 'mold.retire', 'mold.restoreQualified', 'employee.assignEffective', 'employee.renewContract', 'qualification.approve', 'payroll.calculateDraft', 'payroll.publishApproved', 'payroll.reconcilePayment', 'payroll.adjust', 'maintenance.report', 'maintenance.assign', 'maintenance.submitCompletion', 'equipment.restoreAccepted', 'energy.confirmReading', 'energy.registerMeterEvent', 'energy.allocateApproved', 'cost.calculateDraft', 'cost.publishApproved', 'commission.calculateDraft', 'interest.calculateDaily', 'bill.split', 'bill.endorse', 'bill.cancelEndorsement', 'bill.reconcileMaturity', 'hedge.recordTrade', 'hedge.approveTrade', 'hedge.allocateCloseLegs', 'exposure.publishSnapshot', 'document.publishRevision', 'wiki.submitRevision', 'wiki.publishApproved', 'wiki.invalidate', 'wiki.acknowledgeRead', 'dataset.publish', 'template.publish', 'output.createJob', 'label.reprintApproved', 'policy.publish', 'delegation.grantLimited', 'delegation.revoke', 'businessLock.release', 'correction.executeApproved', 'import.preview', 'import.commitValidated', 'opening.approveBatch', 'notification.publishScoped', 'device.bindAuthorized', 'masterData.requestRetirement', 'masterData.approveRetirement', 'masterData.applyRetirement', 'engineering.previewChange', 'engineering.applyApprovedChange', 'engineering.publishEquivalence', 'qualityCase.submitMeasure', 'qualityCase.verifyEffectiveness', 'qualityCase.close', 'order.applyApprovedChange']|是|

承接范围：`data_exchange_batch`, `data_exchange_row`；该范围不是逐字段落库充分证明。模型差异：GAP-U21-29。

## API-091 提交已校验导入 `import.commitValidated`

POST `/v1/commands/import.commitValidated`。[import.commitValidated请求](全波次设计附件/U21完整契约/schemas/import.commitValidated.request.schema.json)／[响应](全波次设计附件/U21完整契约/schemas/import.commitValidated.response.schema.json)。结果类型`batch`，需要批准引用。

前提与守恒：预览全行校验/批准/引用版本未漂移；模式相同；childKey=batch+sourceRowKey全时间防重。

授权：导入和目标业务动作双授权，不允许批量旁路批准。

事务：whole_batch全行一起提交或回滚；per_row只限互相独立业务，每行正式事实/回执同提交，失败不重做成功行。

专用错误：IMPORT_APPROVAL_STALE|IMPORT_ROW_DEPENDENCY_CONFLICT；提交结果事件`import.batch.posted/partial/rejected`。预览/模拟/申请事件只表明相应结果持久保存，不是正式订单/资源/库存事实。

|请求位置|类型与语义|必需|
|---|---|---|
|payload.previewBatch|object；|是|
|payload.previewBatch.id|string；业务对象ID|是|
|payload.previewBatch.expectedVersion|integer；读取时对象版本|是|
|payload.validatedDigest|string；全行规范载荷与审批摘要|是|
|payload.sourceWatermarkDigest|string；原来源水位|是|
|payload.atomicityMode|string；与预览一致|是|
|payload.rowKeys|array；批准行范围|是|
|payload.rowKeys[]|string；源稳定行键|是|
|payload.targetCommandCode|const；['engineering.publishRevision', 'demand.importPreview', 'demand.convertToOrder', 'order.confirm', 'order.requestChange', 'order.pause', 'order.close', 'order.reopen', 'schedule.simulate', 'schedule.release', 'schedule.change', 'schedule.closeRemaining', 'schedule.reopen', 'production.submitReport', 'production.correctReport', 'inspection.submitResult', 'quality.approveDisposition', 'quality.releaseQuantity', 'inventory.issueReserved', 'inventory.returnMaterial', 'inventory.moveLocation', 'inventory.postCountAdjustment', 'purchase.approveQuantity', 'receipt.registerTemporary', 'receipt.confirmActual', 'subcontract.dispatch', 'subcontract.receivePartial', 'delivery.approveNotice', 'delivery.postShipment', 'settlement.confirmSources', 'payment.allocate', 'payment.cancelAllocation', 'period.close', 'period.reopenApproved', 'quote.publish', 'price.approveObservation', 'agreement.publish', 'auxMaterial.postSupply', 'auxMaterial.postReturn', 'return.approve', 'return.receiveIsolated', 'return.dispose', 'commercial.approveAllowance', 'mold.accept', 'mold.lend', 'mold.return', 'mold.recordUse', 'mold.retire', 'mold.restoreQualified', 'employee.assignEffective', 'employee.renewContract', 'qualification.approve', 'payroll.calculateDraft', 'payroll.publishApproved', 'payroll.reconcilePayment', 'payroll.adjust', 'maintenance.report', 'maintenance.assign', 'maintenance.submitCompletion', 'equipment.restoreAccepted', 'energy.confirmReading', 'energy.registerMeterEvent', 'energy.allocateApproved', 'cost.calculateDraft', 'cost.publishApproved', 'commission.calculateDraft', 'interest.calculateDaily', 'bill.split', 'bill.endorse', 'bill.cancelEndorsement', 'bill.reconcileMaturity', 'hedge.recordTrade', 'hedge.approveTrade', 'hedge.allocateCloseLegs', 'exposure.publishSnapshot', 'document.publishRevision', 'wiki.submitRevision', 'wiki.publishApproved', 'wiki.invalidate', 'wiki.acknowledgeRead', 'dataset.publish', 'template.publish', 'output.createJob', 'label.reprintApproved', 'policy.publish', 'delegation.grantLimited', 'delegation.revoke', 'businessLock.release', 'correction.executeApproved', 'import.preview', 'import.commitValidated', 'opening.approveBatch', 'notification.publishScoped', 'device.bindAuthorized', 'masterData.requestRetirement', 'masterData.approveRetirement', 'masterData.applyRetirement', 'engineering.previewChange', 'engineering.applyApprovedChange', 'engineering.publishEquivalence', 'qualityCase.submitMeasure', 'qualityCase.verifyEffectiveness', 'qualityCase.close', 'order.applyApprovedChange']|是|

承接范围：`data_exchange_batch`, `data_exchange_row`, `command_receipt`；该范围不是逐字段落库充分证明。模型差异：GAP-U21-29。

## API-092 批准业务期初批次 `opening.approveBatch`

POST `/v1/commands/opening.approveBatch`。[opening.approveBatch请求](全波次设计附件/U21完整契约/schemas/opening.approveBatch.request.schema.json)／[响应](全波次设计附件/U21完整契约/schemas/opening.approveBatch.response.schema.json)。结果类型`approved`，需要批准引用。

前提与守恒：同一实物或债务不从多个入口重复导入；物权/保管/在外/预留与价量分别核。

授权：初始化批准岗与领域责任复核；非平台全能权。

事务：只保存期初批准；正式提交沿导入/专用命令，同步保留原来源。

专用错误：OPENING_SOURCE_DUPLICATED|OPENING_RECONCILIATION_FAILED；提交结果事件`opening.batch.approved`。预览/模拟/申请事件只表明相应结果持久保存，不是正式订单/资源/库存事实。

|请求位置|类型与语义|必需|
|---|---|---|
|payload.openingPreviewBatch|object；|是|
|payload.openingPreviewBatch.id|string；业务对象ID|是|
|payload.openingPreviewBatch.expectedVersion|integer；读取时对象版本|是|
|payload.openingKinds|array；有限期初范围|是|
|payload.openingKinds[]|string；期初来源类别|是|
|payload.asOf|string；业务截点|是|
|payload.scope|object；|是|
|payload.scope.siteIds|array；工厂范围|否|
|payload.scope.siteIds[]|string；工厂范围|是|
|payload.scope.departmentIds|array；部门范围|否|
|payload.scope.departmentIds[]|string；部门范围|是|
|payload.scope.subjectIds|array；有限业务对象桥身份|否|
|payload.scope.subjectIds[]|string；有限业务对象桥身份|是|
|payload.scope.roleIds|array；岗位范围|否|
|payload.scope.roleIds[]|string；岗位范围|是|
|payload.sourceDigest|string；期初全来源/单位币种/重复核验|是|
|payload.reconciliationReportId|string；期初余额与来源核对报告|是|

承接范围：`data_exchange_batch`, `inventory_txn`, `financial_document`；该范围不是逐字段落库充分证明。模型差异：GAP-U21-29。

## API-093 发布范围内业务通知 `notification.publishScoped`

POST `/v1/commands/notification.publishScoped`。[notification.publishScoped请求](全波次设计附件/U21完整契约/schemas/notification.publishScoped.request.schema.json)／[响应](全波次设计附件/U21完整契约/schemas/notification.publishScoped.response.schema.json)。结果类型`recorded`，批准依业务对象/岗位合同复核。

前提与守恒：接收者实际有权读引用对象与字段；不因通知把工资/底价推给无权者。

授权：对应域通知发布权，外部邮件微信不由本合同默认发送。

事务：内部消息/outbox与回执；已读不等同任务完成，失败不回滚原事实。

专用错误：NOTICE_RECIPIENT_NOT_AUTHORIZED|NOTICE_SOURCE_INVALID；提交结果事件`notification.published`。预览/模拟/申请事件只表明相应结果持久保存，不是正式订单/资源/库存事实。

|请求位置|类型与语义|必需|
|---|---|---|
|payload.businessEventId|string；真实业务事件来源|是|
|payload.scope|object；|是|
|payload.scope.siteIds|array；工厂范围|否|
|payload.scope.siteIds[]|string；工厂范围|是|
|payload.scope.departmentIds|array；部门范围|否|
|payload.scope.departmentIds[]|string；部门范围|是|
|payload.scope.subjectIds|array；有限业务对象桥身份|否|
|payload.scope.subjectIds[]|string；有限业务对象桥身份|是|
|payload.scope.roleIds|array；岗位范围|否|
|payload.scope.roleIds[]|string；岗位范围|是|
|payload.recipientUserIds|array；有限接收人|是|
|payload.recipientUserIds[]|string；有限接收人|是|
|payload.templateRevisionId|string；受控通知模板|是|
|payload.purpose|string；通知用途|是|
|payload.expiresAt|string；待办通知时限|是|

承接范围：`business_notice`, `outbox_event`；该范围不是逐字段落库充分证明。模型差异：GAP-U21-29。

## API-094 绑定受控设备终端 `device.bindAuthorized`

POST `/v1/commands/device.bindAuthorized`。[device.bindAuthorized请求](全波次设计附件/U21完整契约/schemas/device.bindAuthorized.request.schema.json)／[响应](全波次设计附件/U21完整契约/schemas/device.bindAuthorized.response.schema.json)。结果类型`recorded`，需要批准引用。

前提与守恒：绑定挑战与终端/设备/用户相符，工具清单受版本约束；绑定不等同每次执行许可。

授权：设备绑定责任岗，操作员不能扩权绑定任意原生工具。

事务：绑定与策略/审计/回执，不执行打印或采集正式事实。

专用错误：DEVICE_CHALLENGE_INVALID|DEVICE_BINDING_SCOPE_EXCEEDED；提交结果事件`device.bound`。预览/模拟/申请事件只表明相应结果持久保存，不是正式订单/资源/库存事实。

|请求位置|类型与语义|必需|
|---|---|---|
|payload.terminal|object；|是|
|payload.terminal.id|string；业务对象ID|是|
|payload.terminal.expectedVersion|integer；读取时对象版本|是|
|payload.deviceFingerprint|string；受控设备指纹摘要|是|
|payload.bindingKind|string；有限设备用途|是|
|payload.scope|object；|是|
|payload.scope.siteIds|array；工厂范围|否|
|payload.scope.siteIds[]|string；工厂范围|是|
|payload.scope.departmentIds|array；部门范围|否|
|payload.scope.departmentIds[]|string；部门范围|是|
|payload.scope.subjectIds|array；有限业务对象桥身份|否|
|payload.scope.subjectIds[]|string；有限业务对象桥身份|是|
|payload.scope.roleIds|array；岗位范围|否|
|payload.scope.roleIds[]|string；岗位范围|是|
|payload.capabilityPolicyRevisionId|string；设备/原生工具策略|是|
|payload.challengeResponseDigest|string；一次性绑定挑战响应|是|

承接范围：`terminal_instance`, `capability_lease`；该范围不是逐字段落库充分证明。模型差异：GAP-U21-29。

## API-095 申请主数据停用 `masterData.requestRetirement`

POST `/v1/commands/masterData.requestRetirement`。[masterData.requestRetirement请求](全波次设计附件/U21完整契约/schemas/masterData.requestRetirement.request.schema.json)／[响应](全波次设计附件/U21完整契约/schemas/masterData.requestRetirement.response.schema.json)。结果类型`requested`，批准依业务对象/岗位合同复核。

前提与守恒：对象类受停用合同支持，列明既有引用及例外；申请不实际失效。

授权：对应主数据责任申请岗。

事务：保存申请/引用摘要/继续范围/回执，不直接删除历史对象。

专用错误：RETIREMENT_REFERENCE_SCOPE_INVALID；提交结果事件`master.retirement.requested`。预览/模拟/申请事件只表明相应结果持久保存，不是正式订单/资源/库存事实。

|请求位置|类型与语义|必需|
|---|---|---|
|payload.subject|object；|是|
|payload.subject.id|string；业务对象ID|是|
|payload.subject.expectedVersion|integer；读取时对象版本|是|
|payload.effectiveAt|string；计划停用|是|
|payload.referenceSnapshotDigest|string；在制/历史引用快照|是|
|payload.continuationScopes|array；|是|
|payload.continuationScopes[]|object；|是|
|payload.continuationScopes[].subjectId|string；既有有限任务|是|
|payload.continuationScopes[].allowedCommandCode|const；['engineering.publishRevision', 'demand.importPreview', 'demand.convertToOrder', 'order.confirm', 'order.requestChange', 'order.pause', 'order.close', 'order.reopen', 'schedule.simulate', 'schedule.release', 'schedule.change', 'schedule.closeRemaining', 'schedule.reopen', 'production.submitReport', 'production.correctReport', 'inspection.submitResult', 'quality.approveDisposition', 'quality.releaseQuantity', 'inventory.issueReserved', 'inventory.returnMaterial', 'inventory.moveLocation', 'inventory.postCountAdjustment', 'purchase.approveQuantity', 'receipt.registerTemporary', 'receipt.confirmActual', 'subcontract.dispatch', 'subcontract.receivePartial', 'delivery.approveNotice', 'delivery.postShipment', 'settlement.confirmSources', 'payment.allocate', 'payment.cancelAllocation', 'period.close', 'period.reopenApproved', 'quote.publish', 'price.approveObservation', 'agreement.publish', 'auxMaterial.postSupply', 'auxMaterial.postReturn', 'return.approve', 'return.receiveIsolated', 'return.dispose', 'commercial.approveAllowance', 'mold.accept', 'mold.lend', 'mold.return', 'mold.recordUse', 'mold.retire', 'mold.restoreQualified', 'employee.assignEffective', 'employee.renewContract', 'qualification.approve', 'payroll.calculateDraft', 'payroll.publishApproved', 'payroll.reconcilePayment', 'payroll.adjust', 'maintenance.report', 'maintenance.assign', 'maintenance.submitCompletion', 'equipment.restoreAccepted', 'energy.confirmReading', 'energy.registerMeterEvent', 'energy.allocateApproved', 'cost.calculateDraft', 'cost.publishApproved', 'commission.calculateDraft', 'interest.calculateDaily', 'bill.split', 'bill.endorse', 'bill.cancelEndorsement', 'bill.reconcileMaturity', 'hedge.recordTrade', 'hedge.approveTrade', 'hedge.allocateCloseLegs', 'exposure.publishSnapshot', 'document.publishRevision', 'wiki.submitRevision', 'wiki.publishApproved', 'wiki.invalidate', 'wiki.acknowledgeRead', 'dataset.publish', 'template.publish', 'output.createJob', 'label.reprintApproved', 'policy.publish', 'delegation.grantLimited', 'delegation.revoke', 'businessLock.release', 'correction.executeApproved', 'import.preview', 'import.commitValidated', 'opening.approveBatch', 'notification.publishScoped', 'device.bindAuthorized', 'masterData.requestRetirement', 'masterData.approveRetirement', 'masterData.applyRetirement', 'engineering.previewChange', 'engineering.applyApprovedChange', 'engineering.publishEquivalence', 'qualityCase.submitMeasure', 'qualityCase.verifyEffectiveness', 'qualityCase.close', 'order.applyApprovedChange']|是|
|payload.continuationScopes[].startsAt|string；例外开始|是|
|payload.continuationScopes[].endsAt|string；截止|是|
|payload.retirementPolicyRevisionId|string；受控停用政策|是|

承接范围：`master_retirement_request`, `master_retirement_continuation`；该范围不是逐字段落库充分证明。模型差异：未在本批发现新的结构缺口，仍需运行核验。

## API-096 批准主数据停用范围 `masterData.approveRetirement`

POST `/v1/commands/masterData.approveRetirement`。[masterData.approveRetirement请求](全波次设计附件/U21完整契约/schemas/masterData.approveRetirement.request.schema.json)／[响应](全波次设计附件/U21完整契约/schemas/masterData.approveRetirement.response.schema.json)。结果类型`approved`，需要批准引用。

前提与守恒：未新增引用且有限例外不包含新业务释放；范围期限可审计。

授权：领域停用批准岗与申请职责分离。

事务：批准及例外冻结/回执，不先停用后补手续。

专用错误：RETIREMENT_APPROVAL_SCOPE_CHANGED；提交结果事件`master.retirement.approved`。预览/模拟/申请事件只表明相应结果持久保存，不是正式订单/资源/库存事实。

|请求位置|类型与语义|必需|
|---|---|---|
|payload.retirementRequest|object；|是|
|payload.retirementRequest.id|string；业务对象ID|是|
|payload.retirementRequest.expectedVersion|integer；读取时对象版本|是|
|payload.referenceSnapshotDigest|string；批准时引用未漂移|是|
|payload.continuationDigest|string；有限既有任务及动作时限摘要|是|
|payload.effectiveAt|string；批准生效|是|

承接范围：`master_retirement_request`, `master_retirement_continuation`；该范围不是逐字段落库充分证明。模型差异：未在本批发现新的结构缺口，仍需运行核验。

## API-097 执行批准主数据停用 `masterData.applyRetirement`

POST `/v1/commands/masterData.applyRetirement`。[masterData.applyRetirement请求](全波次设计附件/U21完整契约/schemas/masterData.applyRetirement.request.schema.json)／[响应](全波次设计附件/U21完整契约/schemas/masterData.applyRetirement.response.schema.json)。结果类型`posted`，需要批准引用。

前提与守恒：申请已批准且未执行；引用增长使批准失效；禁止新业务引用，既有范围限时继续。

授权：停用执行与对应域对象权限，不是数据库删除权。

事务：停用状态/例外/申请应用/回执同事务，历史FK保留。

专用错误：RETIREMENT_NEW_REFERENCE_FOUND|RETIREMENT_APPROVAL_STALE；提交结果事件`master.retirement.applied`。预览/模拟/申请事件只表明相应结果持久保存，不是正式订单/资源/库存事实。

|请求位置|类型与语义|必需|
|---|---|---|
|payload.retirementRequest|object；|是|
|payload.retirementRequest.id|string；业务对象ID|是|
|payload.retirementRequest.expectedVersion|integer；读取时对象版本|是|
|payload.subject|object；|是|
|payload.subject.id|string；业务对象ID|是|
|payload.subject.expectedVersion|integer；读取时对象版本|是|
|payload.referenceSnapshotDigest|string；当前引用摘要|是|
|payload.approvedScopeDigest|string；批准例外与生效摘要|是|

承接范围：`master_retirement_request`, `master_retirement_continuation`, `business_subject`；该范围不是逐字段落库充分证明。模型差异：未在本批发现新的结构缺口，仍需运行核验。

## API-098 预览工程变更影响 `engineering.previewChange`

POST `/v1/commands/engineering.previewChange`。[engineering.previewChange请求](全波次设计附件/U21完整契约/schemas/engineering.previewChange.request.schema.json)／[响应](全波次设计附件/U21完整契约/schemas/engineering.previewChange.response.schema.json)。结果类型`preview`，批准依业务对象/岗位合同复核。

前提与守恒：新修订已发布/目标授权可读；按已发生分级，不能自动更新全部最新。

授权：工程变更预览岗，无应用事实权。

事务：只保存影响计划/快照/回执，不改任务/库存历史。

专用错误：ENGINEERING_PREVIEW_SCOPE_INVALID|NEW_REVISION_NOT_PUBLISHED；提交结果事件`engineering.change.previewed`。预览/模拟/申请事件只表明相应结果持久保存，不是正式订单/资源/库存事实。

|请求位置|类型与语义|必需|
|---|---|---|
|payload.oldSpecRevision|object；|是|
|payload.oldSpecRevision.id|string；业务对象ID|是|
|payload.oldSpecRevision.expectedVersion|integer；读取时对象版本|是|
|payload.newSpecRevision|object；|是|
|payload.newSpecRevision.id|string；业务对象ID|是|
|payload.newSpecRevision.expectedVersion|integer；读取时对象版本|是|
|payload.cutoverAt|string；候选切换点|是|
|payload.targetTasks|array；范围任务|是|
|payload.targetTasks[]|object；|是|
|payload.targetTasks[].id|string；业务对象ID|是|
|payload.targetTasks[].expectedVersion|integer；读取时对象版本|是|
|payload.treatmentPolicyRevisionId|string；未释放/已释放/在制/已完分级处置规则|是|
|payload.inputSnapshotDigest|string；库存质量资格与任务冻结点|是|

承接范围：`engineering_change_plan`, `engineering_change_target`；该范围不是逐字段落库充分证明。模型差异：未在本批发现新的结构缺口，仍需运行核验。

## API-099 执行批准工程切换 `engineering.applyApprovedChange`

POST `/v1/commands/engineering.applyApprovedChange`。[engineering.applyApprovedChange请求](全波次设计附件/U21完整契约/schemas/engineering.applyApprovedChange.request.schema.json)／[响应](全波次设计附件/U21完整契约/schemas/engineering.applyApprovedChange.response.schema.json)。结果类型`posted`，需要批准引用。

前提与守恒：批准范围与任务依赖不漂移；在制/已发生按明确处置，不重写历史规格。

授权：工程应用与任务处理双权限＋批准。

事务：计划目标/任务新引用及必要处置/回执按批准原子范围同提交；不可部分偷偷切换后宣称全完成。

专用错误：ENGINEERING_PLAN_STALE|WIP_TREATMENT_REQUIRED；提交结果事件`engineering.change.applied`。预览/模拟/申请事件只表明相应结果持久保存，不是正式订单/资源/库存事实。

|请求位置|类型与语义|必需|
|---|---|---|
|payload.changePlan|object；|是|
|payload.changePlan.id|string；业务对象ID|是|
|payload.changePlan.expectedVersion|integer；读取时对象版本|是|
|payload.contentDigest|string；批准完整计划摘要|是|
|payload.targetTaskVersions|array；逐任务执行版本|是|
|payload.targetTaskVersions[]|object；|是|
|payload.targetTaskVersions[].id|string；业务对象ID|是|
|payload.targetTaskVersions[].expectedVersion|integer；读取时对象版本|是|
|payload.dependencyDigest|string；材料在制质量全部依赖|是|
|payload.cutoverAt|string；切换时刻|是|

承接范围：`engineering_change_plan`, `engineering_change_target`, `work_operation`；该范围不是逐字段落库充分证明。模型差异：未在本批发现新的结构缺口，仍需运行核验。

## API-100 发布受控规格等同或替代 `engineering.publishEquivalence`

POST `/v1/commands/engineering.publishEquivalence`。[engineering.publishEquivalence请求](全波次设计附件/U21完整契约/schemas/engineering.publishEquivalence.request.schema.json)／[响应](全波次设计附件/U21完整契约/schemas/engineering.publishEquivalence.response.schema.json)。结果类型`published`，需要批准引用。

前提与守恒：统计等同不自动生产替代；制造需客户质量条件；默认不做传递闭包，不让A→B→C自动A→C。

授权：工程规则发布岗；制造用途客户/质量批准独立。

事务：保存有限规则/条件/批准/回执，任务采用仍重验目的。

专用错误：EQUIVALENCE_PURPOSE_MISMATCH|SUBSTITUTION_CUSTOMER_APPROVAL_REQUIRED；提交结果事件`engineering.equivalence.published`。预览/模拟/申请事件只表明相应结果持久保存，不是正式订单/资源/库存事实。

|请求位置|类型与语义|必需|
|---|---|---|
|payload.sourceSpecRevision|object；|是|
|payload.sourceSpecRevision.id|string；业务对象ID|是|
|payload.sourceSpecRevision.expectedVersion|integer；读取时对象版本|是|
|payload.targetSpecRevision|object；|是|
|payload.targetSpecRevision.id|string；业务对象ID|是|
|payload.targetSpecRevision.expectedVersion|integer；读取时对象版本|是|
|payload.purpose|string；统计等同/制造替代|是|
|payload.direction|string；方向|是|
|payload.conversionRatio|string；转换比例；numeric(12,6)|是|
|payload.uomId|string；转换基准单位|是|
|payload.customerScope|object；|是|
|payload.customerScope.siteIds|array；工厂范围|否|
|payload.customerScope.siteIds[]|string；工厂范围|是|
|payload.customerScope.departmentIds|array；部门范围|否|
|payload.customerScope.departmentIds[]|string；部门范围|是|
|payload.customerScope.subjectIds|array；有限业务对象桥身份|否|
|payload.customerScope.subjectIds[]|string；有限业务对象桥身份|是|
|payload.customerScope.roleIds|array；岗位范围|否|
|payload.customerScope.roleIds[]|string；岗位范围|是|
|payload.validFrom|string；生效|是|
|payload.validTo|string；结束|是|
|payload.qualityApprovalRef|string；制造替代质量确认|否|
|payload.customerEvidenceRevisionIds|array；证据文件修订，服务器查摘要及访问范围|否|
|payload.customerEvidenceRevisionIds[]|string；受权且已完成上传的文件修订ID|是|

承接范围：`spec_equivalence_rule`；该范围不是逐字段落库充分证明。模型差异：GAP-U21-30。

## API-101 提交客诉措施 `qualityCase.submitMeasure`

POST `/v1/commands/qualityCase.submitMeasure`。[qualityCase.submitMeasure请求](全波次设计附件/U21完整契约/schemas/qualityCase.submitMeasure.request.schema.json)／[响应](全波次设计附件/U21完整契约/schemas/qualityCase.submitMeasure.response.schema.json)。结果类型`recorded`，批准依业务对象/岗位合同复核。

前提与守恒：客诉可处理且责任范围有效；planned不伪成完成，completed有证据。

授权：质量措施责任岗，AI只能草稿不代签责任。

事务：措施与证据/回执；不自动折让/退货/补发或关闭客诉。

专用错误：CASE_MEASURE_EVIDENCE_MISSING|CASE_NOT_ACTIONABLE；提交结果事件`quality.case.measure.submitted`。预览/模拟/申请事件只表明相应结果持久保存，不是正式订单/资源/库存事实。

|请求位置|类型与语义|必需|
|---|---|---|
|payload.case|object；|是|
|payload.case.id|string；业务对象ID|是|
|payload.case.expectedVersion|integer；读取时对象版本|是|
|payload.measureType|string；遏制纠正预防|是|
|payload.ownerEmployeeId|string；责任人|是|
|payload.dueAt|string；截止|是|
|payload.description|string；具体措施|是|
|payload.evidenceRevisionIds|array；证据文件修订，服务器查摘要及访问范围|是|
|payload.evidenceRevisionIds[]|string；受权且已完成上传的文件修订ID|是|
|payload.measureStatus|string；计划或实际已完成|是|

承接范围：`quality_case_measure`；该范围不是逐字段落库充分证明。模型差异：GAP-U21-31。

## API-102 独立验证措施效果 `qualityCase.verifyEffectiveness`

POST `/v1/commands/qualityCase.verifyEffectiveness`。[qualityCase.verifyEffectiveness请求](全波次设计附件/U21完整契约/schemas/qualityCase.verifyEffectiveness.request.schema.json)／[响应](全波次设计附件/U21完整契约/schemas/qualityCase.verifyEffectiveness.response.schema.json)。结果类型`recorded`，批准依业务对象/岗位合同复核。

前提与守恒：措施实际完成；窗口/样本有明确基准，inconclusive不能视effective。

授权：独立效果验证责任岗，按政策禁止自验高风险措施。

事务：效果验证事实/证据/回执，不关case或改退货资金事实。

专用错误：EFFECTIVENESS_SAMPLE_INCOMPLETE|EFFECTIVENESS_ROLE_CONFLICT；提交结果事件`quality.case.effectiveness.verified`。预览/模拟/申请事件只表明相应结果持久保存，不是正式订单/资源/库存事实。

|请求位置|类型与语义|必需|
|---|---|---|
|payload.measure|object；|是|
|payload.measure.id|string；业务对象ID|是|
|payload.measure.expectedVersion|integer；读取时对象版本|是|
|payload.startsAt|string；验证窗口开始|是|
|payload.endsAt|string；验证窗口结束|是|
|payload.sampleScopeDigest|string；对象样本和复发范围|是|
|payload.result|string；真实结论|是|
|payload.evidenceRevisionIds|array；证据文件修订，服务器查摘要及访问范围|是|
|payload.evidenceRevisionIds[]|string；受权且已完成上传的文件修订ID|是|
|payload.verificationPolicyRevisionId|string；效果验证方案|是|

承接范围：`quality_effectiveness_check`, `quality_case_measure`；该范围不是逐字段落库充分证明。模型差异：GAP-U21-31。

## API-103 受控关闭客诉 `qualityCase.close`

POST `/v1/commands/qualityCase.close`。[qualityCase.close请求](全波次设计附件/U21完整契约/schemas/qualityCase.close.request.schema.json)／[响应](全波次设计附件/U21完整契约/schemas/qualityCase.close.response.schema.json)。结果类型`posted`，需要批准引用。

前提与守恒：必要措施完成且独立有效验证，客户确认/商流处置依政策齐全；客诉关闭不等于折让/退货清账。

授权：质量客诉关闭岗＋批准，不让AI自行关闭。

事务：关闭状态/批准/证据与回执，已有实物/债务事实不改变。

专用错误：CASE_MEASURE_INCOMPLETE|CASE_EFFECTIVENESS_NOT_PROVEN|CUSTOMER_RESPONSE_MISSING；提交结果事件`quality.case.closed`。预览/模拟/申请事件只表明相应结果持久保存，不是正式订单/资源/库存事实。

|请求位置|类型与语义|必需|
|---|---|---|
|payload.case|object；|是|
|payload.case.id|string；业务对象ID|是|
|payload.case.expectedVersion|integer；读取时对象版本|是|
|payload.measureIds|array；必须完成措施|是|
|payload.measureIds[]|string；必须完成措施|是|
|payload.effectivenessCheckIds|array；独立有效验证|是|
|payload.effectivenessCheckIds[]|string；独立有效验证|是|
|payload.customerResponseRevisionId|string；客户回应证据|是|
|payload.closurePolicyRevisionId|string；关闭条件政策|是|
|payload.closureDigest|string；措施/验证/客户/商业处理摘要|是|

承接范围：`quality_case`, `quality_case_measure`, `quality_effectiveness_check`；该范围不是逐字段落库充分证明。模型差异：GAP-U21-31。

## 条件、异步与完整模型审查补充

小数数据集列必须precision/scale并验证scale≤precision；模板report或label只能选对应修订。制造替代必须质量批准与客户证据，统计等同不能暗含生产替代。措施planned可尚无完成证据，completed必须证据；以后独立验证仍必需。

导入行posted必须真实receipt且无error；rejected必需error且无成功receipt；unknown必需OUTCOME_UNKNOWN且先对账。hasMore=true须冻结游标，整批最终结果不能只看当前页。whole_batch失败全回滚，per_row仅独立业务且已成功行不重做。批结果事件按posted/partial/rejected命名，不用committed称呼拒绝批次；事件与真实结果分支绑定。

output.createJob和label.reprintApproved的queued是任务已登记，不是文件已生成或物理已打印。原生执行许可/真实结果独立；知识发布也不等于向量索引已就绪。Wiki撤销读取权限/状态时即时拒绝旧缓存，不等待异步索引删除才能阻断泄露。

实际模型复核：native_tool_execution没有output_id，step_id实际可空（U21-E核查修正），但缺明确输出来源，尚不足独立普通打印输出。GAP-U21-26修正为真实输出任务/产物关联及AI或非AI受控来源，不伪造AI run来支持普通打印。masterData的subject为business_subject桥，执行同时检查真实目标对象的领域版本/引用快照；不能只看桥row_version就声称对象状态未变。

技术锁释放只改变锁恢复状态：unknown或原执行尚活动必须阻断；不能删除命令回执再制造“可重发”。correction.executeApproved引用唯一领域命令回执和冻结专用载荷，不另做一份通用更新；转发执行键由批准计划和范围稳定派生，同原事实纠正来源防重。请求的typedPayloadRevisionId须服务端真有受权类型化记录，不接受用户任意文件脚本。

本批授权policy/代理的命令子集暂按104历史命令白名单；U21新增命令与查询形成后必须同步注册范围，再评估可授予上限。不会因新增一个名字就让所有旧策略自动获得动作权。

## U21-F7注册动作目录对齐

policy.publish候选commandCodes扩展到当前254专用业务请求，由96及583核查；原D104目录为历史。候选枚举不等运行能力或已授权，服务和企业能力策略仍分别受控。

## MEM-0025导入目标当前收敛

导入原104目标枚举为历史候选；现按104文档的58产品许可目标，两请求必须引用importTargetManifestRevisionId。通用导入不得递归编排/绕安全渠道或自动生效规则；当前D字段字典420，原418/455检查保留历史。实际企业授权和外层事务仍未实现或验收。

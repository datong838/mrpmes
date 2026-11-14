# 实际归约原件与审批目标接口

本目录仅具名 LOCAL 来源工厂和可执行新前缀。没有归约领域提交、SQL、全局发行或批准豁免。取消裁定没有用于归约授权。准确归约身份 AV458-b0e62570a5e1c7776d5b；target/原logical闭包逐字使用 `本地归约审批/approvalContracts.json`。

`createActualReconciliationRegistry({verifyApprovalUse})` 仅由受信工作单元安装，同步 hook 必须真实执行独立审批 issuer 的 `verifyUse(owner,plan,target)` 并返回同 plan。不能由 UI 提供“原样返回”函数替权限。每 factory 独立 WeakMap，拒他 factory 的 owner/read/target/frame。

工厂接口：

- `create(root,birthKey,outcomeKey,{outcomeOwner,reportKey})`：own data owner → 真 Root3 当前已确认 unknown → 当前完整集合等实际首报 aggregate → O4 原 report 的 branded historical ForRoot。返回独立 `{owner,authority}`。只接 initial/shared5/7、第一轮五 current outcomes；不导入归档 owner，不授新执行。
- `setCurrent(authority,patch)`：scope/purpose/fields/end/observedAt/readAllowed/issueAllowed。固定 reporter 真实账号→员工→自然人，new LOCAL purpose grant 原件；旧资格只为原始输入，不重签。
- `transitionSchemas(owner,{key,action,expectedVersion})`：declare0→check1→activate2，activeVersion3；retire3。实际 schema body/bytes/digest/闭包与生命周期保私仓。activate 同操作真实登记 LOCAL supporting command definition 以及 identity/method/handling 完整投影。
- `registerOriginal(owner,{key,role,expectedSchemaVersion:'3',body})`：role piece/report。writer 分配 source input、incoming receipt、registry receipt 与 raw10；caller key 最大256原样保，sourceKey 用 `received/<真实receipt UUID>` 长45。caller 不能给未来 outcome/input/approval ID。
- `readOriginal/verifyOriginal`：原件 immutable，品牌 reader 且 current epoch。report.parents 含独立已登记 changed-piece 证据。撤读或缺 provenance 拒，恢复须新 read。
- `projectTarget(owner,reportKey,{expiresAt})`：生成闭合 full5 target，changed pieces 使用新证据 input，unchanged 保所有物理/身份/时间/旧 input；带全 current outcome、current attempt/piece CAS、原 O4 逐件与报告、new evidence、identity/policy/method/handling 全正文依赖。
- `verifyCurrentTarget(target)` / `verifyHistoricalTarget(target)`：直接供审批 issuer 前两 hook。前者核同真实 current head/epoch/schema/window；后者核原首报/O4 同root完整旧原件及新来源原件，既不要求旧 head 是现执行头，也不授写权。撤来源读拒。
- `readTargetProvenance(target)`：完整 target digest、source schema lifecycle、私仓 supporting command/投影与 policy；所有 body/bytes/Schema/receipt/registration 可回读核。command.body.requestSchemaId 等 target.command.schemaRevisionId，target.command.revisionId 是已登记 supporting command 的真实 ID。主线批准后必须复用，不能另生 command。
- `sealConsumerFrame(owner,target,plan)`：先核当前品牌 target，再调用受信真实审批 use verifier；plan.issuedOriginals.target 与摘要全等才封最终 frame。批准之前不能生成准确六字段 payload。frame 保 plan 原对象，不以 caller 自证 JSON 代替。
- `verifyConsumerFrame/verifyConsumerFrameForRoot`：品牌/epoch/真实现 head/原 O4/read rights/独立批准计划每次重核；ForRoot 再核接收私有 root。

## 新来源正文

piece Schema 为 `LOCAL.QLT02.actual-reconciliation-originals.1/piece`，包括 tenantId/attemptId/originalExecutionKey、原 `originalPieceInputRevisionId`、独立 `evidenceObservedAt`/`actualEvidenceReporterId`、basis=`independent_original_execution_observation`、reason 和完整 facts。facts 是准确 proposedFacts 但不含 originInputRevisionId；该字段只由 writer 的真实新 input ID 投影。previousOutcome 必须当前原 id/revision。物理原时间与独立证据观察时间分开；known physical/time 不改；confirmed identity 不改；unknown identity 仅依原账号/员工/稳定自然人证据显式确认。原 whole-group 已开始不能变 not_started，不重派执行。每 member 本有界 revision 只允许一份独立证据；同 key 同正文 replay，不同正文拒。

report Schema 为 `.1/report`：原首报 input ID、changed-piece evidence ID 非空子集（最多5）、原 execution、实际处置员工、observedAt、原 measurementFailed、reason。报告必须晚于证据 receipt。没有 measurementInputRevisionIds 字段：归约既有首报的物理/身份未知，不借本源补报新的测量值。

最终 frame 沿 O4：adapterVersion/frameId/bornHead/aggregate/context/issuerPolicy/registration/inputSchemaRecord，source.kind=`reconcileUnknown`；source.body 准确六字段 attemptControl/sourceInputRevisionId/actualStateOperatorId/originalExecutionKey/reconciliationApproval/pieceEffects。source.resolved 保 executionKey、原 measurementFailed、actualOriginalExecution（原明确 whole interval 及 basis）、独立新 pieceOriginals/reportOriginal、旧 originalReport/originalPieceObservations。`reconciliationAdmitted` 只在真实 branded plan 核过后由 seal 产生，不接受 UI 布尔值。native dependencySnapshot 仍来自 plan 的真实审批私仓，不由 source 猜 ID。四外层 native DocRefs 由主线 writer 装配，不属于此来源包。

## LOCAL supporting 定义与投影

命令 supporting definition 独立私仓注册：真实 schema/完整 body canonical UTF8文本与 SHA256/实际接收 receipt/registration/lifecycle；`formal139Registered=false`，不冒全局命令发行。准确原 logical schema 的原闭包由 lifecycle.roles.logical 持有；其 schema revision ID 在批准前已经固定。

identity/method/handling 也为具名 `LOCAL_fixed_source_projection`，分别保完整正文、独立 LOCAL structural Schema、bytes/digest/receipt、来源 physicalSources.mjs 精确 SHA 与对应指针；不把这些投影当正式原 provider 已发行的角色。source 文件后变更会拒当前读而不是静默重签。current_outcome 依赖 body.digest 为完整 raw 字节摘要，contentDigest 则保实际 raw.content_digest，二者不混同。current raw CAS Schema 来自 actual head 已激活记录，version 取真实原列，不填默认1。

## 真实新前缀 helper

`await actualReconciliationTargetPrefix({verifyApprovalUse,onProgress})` 实际运行 NEW birth→reserve→start→普通首报 world4 unknown，再登记两独立 changed-piece、report 和品牌 target。返回 `{root,state,controller,prefix,factory,owner,authority,target,reportKey,evidenceKeys,pieceEvidenceIds}`。`prefix` 为本进程真实 O4 和 Root 句柄；进程退出后不能通过保存 JSON 恢复它。

闭包装配示例：先 `let issuer,approvalOwner;`，helper 的 hook 用 `(plan,target)=>issuer.verifyUse(approvalOwner,plan,target)`，再以 helper.factory 两 verifier 创建 issuer，创建真实 approval owner 后赋 approvalOwner。第三 `readCommittedUse` 必须由主线同 world 查询，不能以默认 not_installed 或 boolean 代真实状态。批准五阶段真实运行后方可 planUse/seal；本 helper 不签批准、不提交归约、不消费 binding。

首证 first.json 的 07 requestSchemaId tuple 实红与 08级联保留，首 source 字节另存。不将首9绿移贴修后源。验证与封点以本目录邻近独审结果为准。

# P11.02 完整 raw 写集物化候选

本目录仅是离线纯函数候选。没有写数据库、运行 native、发行 Schema、证明真实旧版 reader 或成功业务回执。`sourceGuardAndBodyAdoptionComplete=false` 保留。现有合成集合可以用于有限后继语义检查，其旧 created typed_details 不符合原 created 角色；没有修饰它或借它声称旧双证明通过。普通新 record 继续 `QLT02-COLLECTION-CREATED-ORIGIN-01` incomplete。

`physicalRaw.mjs` 不使用分配器，不产生任何 domain/subject/receipt/fact/outbox 身份。输入为完整准确 logical B（不是裸 payload）、独立来源、`{before,after}` 与调用方上下文。它输出 `state/issues/rows.insert/rows.update/unresolvedRows/writeChecks/roleOriginals/commitCandidate/boundary`。完整合法列才进入 rows；缺字段的候选放 unresolvedRows。**rows 是非原子事务的审阅片段，不能直接提交；任何缺项使 commitCandidate=null。** 当前仍有具名角色/采用缺口，因此本批没有成功 commitCandidate。

接口：

```js
buildPhysicalRaw(kind, fullLogicalB, source, {before, after}, {
  tenantId, actorId, receiptId, at, currentContext,
  beforeRaw,      // 全列当前原读集，包含控制、business_subject；不能拿初始raw冒后续当前头
  subjects,       // caller 实际已分配的新目录完整行（reserve新attempt control）
  receipt, receiptSnapshot, receiptFacts, // 实际已分配的完整161原行
  outbox, eventPayload, response,         // 准确外R/事件；此层未取得完整事件ref闭包准入
  approvalWrites // 有批准分支的真实原binding消耗写集；不把local_verified转passed
})
```

kind 可用 reserve/start/cancel/outcome/reconcile 及原长名。`ctx.at` 是明确合成时钟的本次登记时点；员工来自原事实，actor 只进 created_by。旧控制 created_at/created_by/formal_subject_id 从完整 beforeRaw 保留，版本/状态/current指针必须与 before 一致。目录桥核真实 tenant/kind/object/id；`formal_subject_kind` 是161生成 STORED列，完整读行展示，writeChecks明确从 writableColumns 排除。

## 逐动作及原表映射

| 动作 | 新不可变行 | 当前控制写集 |
| --- | --- | --- |
| reserve | attempt、全部 attempt_piece、全部 coverage、reservation resolution、每件reserved event、调用方新business_subject | 新attempt_control版1、所有实际占用piece_control +1 |
| start | started resolution、每件started event | 原attempt_control +1、实际组全部piece_control +1 |
| cancel | cancelled resolution、每件实际已分配not_started outcome、每件outcome_recorded event | attempt cancelled +1；原piece available/active NULL +1，保管与真实发生次数不变 |
| outcome | outcome resolution、实际新outcome、实际改变piece事件 | attempt当前结果及实际改变piece控制；unknown不凭成功回执变成功检测 |
| reconcile | 原unknown同执行的新resolution、确有改变的新outcome修订、reconciled事件 | 对真实改变成员推进；原已确认成员原id/人/时点/input不重写、不重数 |

全部15张相关161表（另含binding、receipt/snapshot/fact/outbox）逐列 type/nullable/generated/keys/CHECK/FK保存在 `physicalRawContracts.json`，来自当前161选定原文件，不冒 source84已发行。`read-source-pins.json` 保原路径/SHA/阅读范围。`roleOriginals` 保存 parsed内容、canonical bytes与业务摘要；Schema文件SHA和业务摘要分列。

attempt.actual_operator_id ← 具名 responsibleOperatorId，不当逐件实际检测人。resolution/event.actual_operator_id ← 本次实际状态处置员工；outcome.actual_reporter_id/actual_operator_id ← 该件报告/检测人分支。coverage.method_binding_id / requirement_sample_no 从真实 requirement/use父链取，不把两种sampleNo盲等。attempt_piece.observed_piece_version 是真实准备前piece控制版，不FK今天头；sort_no沿本次冻结成员顺序。

逐件 outcome.source_input_revision_id 使用 **originInputRevisionId**；resolution/event使用本次状态 sourceInputRevisionId。cancel两者分别notStarted原input和本次状态input，不混为一个。修订前链仅161 `revision_no / previous_outcome_id / previous_revision_no`，没有 previousAttemptPieceId。

## 精确角色与 cancel 补丁结果

原 `roles/attempt_resolution.outcome.schema.json#/oneOf/2` cancelled必需：schemaVersion、phase、pieceOutcomes、dispatchFenceClosed:true、notStartedEvidenceRevisionId。每件12键为 attemptPieceId/pieceId/pieceOutcomeId/revisionNo/physicalEffect/startedAt/finishedAt/observedAt/actualReporterId/actualOperatorId/operatorIdentityState/sourceInputRevisionId。未开始效果/身份固定not_started、operator及开始结束NULL。原节点完整摘录见 `cancel-exact-role-excerpts.json`。

原 `piece_event.details` outcome_recorded必需 schemaVersion/action/attemptPieceId/pieceOutcomeId；reconciled另有originalExecutionKey。不得用projection.details中physicalEffect/reason冒这个原角色。primary f874版本现已逐件真实分配cancel outcome/resolution/event pointers；本物化器已实际消费，首轮5行可物化，不再列其未生成为当前缺口。保有“删掉cancel outcome则incomplete”的负例。

reservation/started/outcome四分支及两个content完整原Schema均实际有限验证。resolution/content 排audit、receipt和自hash但含parsed typed_outcome；outcome/content保真实root/resolution/前版/身份/原input，排audit/receipt/selfhash。完整B摘要不对裸payload hash。全部固定数组原顺序保留，不在此无依据重排。

## 当前明确差额和原子义务

1. 268正文只给 resolution/outcome 两个固定content角色。piece_event.details封闭角色存在，但没有在这些原文中发现独立event content前像角色。因此已产出的event hash另名 `LOCAL.QLT02.piece-event-content.1`，明确 `PIECE_EVENT_DIGEST_ROLE_LOCAL_ONLY`，不能充原content发行采用。完整原eventcodec需由准确候选职责补齐/采用，而非改原Schema。若其它准确文件已有义务，需补原路径/全文后再适配。
2. 原投影不是raw仓。新attempt_control需caller实际目录行；后续所有当前控制需完整当前raw及目录读集。初始9表typed合成镜像只有既有audit，后续不能拿它的版1冒版2。当前read proof或audit不足会明确缺项，不以本次ctx重写旧audit。
3. 真实command_receipt及command_receipt_snapshot/facts/outbox必须同事务。488§3和161 snapshot CHECK固定 raw receipt_outcome=posted；外R.status=completed，两者职责不同。snapshot固定mes.command-envelope.1、完整B/R及准确schema身份、真实snapshot ID和摘要；本地canonical实现尚未冒官方codec采用。fact要指真实formal subject及确切version/schema/target_created_at，不能用history_unavailable代本次新写事实。
4. outbox需真实调用方event_id/outbox_id/event_key/sequence、完整选中516/517事件ref闭包，result/receipt/sequence与原R映射相等。不能截128位command key凑64位event_key。这里只检查已提供raw形状与已供事件相等；显式标事件闭包/原生执行未装配，不能认为仅对象或DocRef存在就过。
5. 批准分支需要真实active→consumed binding CAS/use，完整独立draft/dependency/report/approval原件及当前用途。来源工厂的 local_verified 不是SQL validation_outcome=passed，本层不转换。139 execution binding/source/guard全部准入仍外层准确采用责任；488§4立即FK先实际posted snapshot再execution binding，不能凭“同事务”倒序。当前此层 `NATIVE_EXECUTION_BINDING_NOT_ASSEMBLED`，不分配假binding。
6. 原主resolution time规则没有给出异步多件不同interval的min/max归约，当前仅所有成员完全相同interval时直接承接原值；不同interval返回明确MAIN_RESOLUTION_TIME_RULE_REQUIRED，不能自行造统计时点。全组部分启动仍是本地来源范围，未声称原合同强制whole-group。

writeChecks还保inspection/collection/method及piece串行重读义务、当前控制CAS/前指针，按原类别次序和UUID排序。固定root不伪CAS推进。所有新事实、control、批准使用、回执/快照/facts/原事件必须一事务；本纯函数没有SQL CHECK/FK/并发/rollback/性能实测，未作完整writer证明。

## 有限验证与首记录

`verify-physicalRaw.mjs` 用真实独立source工厂 + primary pure transition实际生成候选；未改其源码。`raw-first-results.json` 保首11项原结果；recheck01/02及最终16项结果均新文件保留。`raw-final-results.json` 16/16，包括新版cancel、缺真实outcome负例、unknown已确认成员不重插、逐件origin与状态input分离、完整B摘要、原content parsed摘要、实际caller subject/current raw保旧audit、stale raw头拒绝、raw遗漏/多字段/bigint/NULL/身份分支拒绝、输入不变和重复稳定。对应examples保存完整可审阅原件/候选。所有用例结果incomplete符合上述具体差额，并未把“全部拒绝”当领域/原生已通过。

运行：`node 物化/verify-physicalRaw.mjs 新结果名.json`。该脚本只向本目录写证据；不覆盖首记录。JSON Schema引擎是当前本地有限实现，不冒完整标准引擎、真实issuer/reader、native、数据库或P11.02全包交付。

## startEvidenceRevisionId 的本地映射依据

重新全文阅读267、268、269后：267没有该字段映射等式；268§3要求“start给真实启动证据，不能来自reserve时刻”；269§3要求“可信nativeExecution或受控人工派工与真实start证据”。准确request同时要求sourceInputRevisionId和startAuthority；准确inner `startEvidenceRevisionId` 只约束UUID，并未写公开等式。故此实现的 `startEvidenceRevisionId=B.sourceInputRevisionId` **是具名本地producer装配规则，不是原合同强制等式或正式issuer采用事实**。

本地source.input.body明确是 independent_actual_start，核同executionKey/attempt/完整成员/startedAt/实际员工，内含相同authority和其完整原件。该证据原件是实际发生来源，source.input.id是其受理revision。另一个 startAuthority.manualAssignmentInputRevisionId 或 nativeExecutionId 的原件preparedAt在reservation时，内容是执行前授权/执行定位；它不能单独证明后来真实开始。尤其nativeExecutionId不是quality_input_evidence_revision。物化新增 ACTUAL_START_INPUT_MAPPING_UNPROVED 直接核实际发生原件与上述链；若将sourceInput仅改成授权资料将拒绝。issuer若给不同准确来源职责，应保原Schema/原件并补独立适配，不把本地等式普遍化。

`validatePhysicalRawRow` 是全列形状加具名局部约束（SQLbigint/枚举/前版形状/身份NULL分支等），**不是全161 CHECK表达式/FK/递延约束/事务引擎**。当前native/event始终有具名差额，commitCandidate必为NULL；没有local_candidate_complete绿例，更无可提交/完整SQL通过结论。

最终稳定追加：`raw-stable-results.json`为18/18，另加manual/native实际start映射正例与把执行前授权冒实际启动的负例。此前11/16项原记录保留。稳定源码/合同/SHA见`stable-point.json`。

# 离线来源候选稳定点

2026-10-28。只写离线physicalSources.mjs与本子目录测试/证据；未写live src、未挂载、未服务/HMR/浏览器/Git。当前最新稳定SHA与分档结果见clock-stable-point.json；repair-stable-point.json与stable-point.json保各自历史截点。

API：physicalSources、makeRecordBody、makeExistingAggregate、defaultPhysicalContext、observePhysicalSource、physicalSourceIssues；另有normalizeCollectionContent/collectionContentDigest。统一复用../physicalCodec.mjs；B原数组不排序，content2角色集合另按原顺序规则规范化。sourceGuardAndBodyAdoptionComplete=false，producerKind=local_visual_origin_producer。

字段样例：existing-shared-example.json、reserve-source-example.json、record-resolved-example.json。既有集合提供shared5件/7use、independent7件/7use、unknownCustody可已有采样但不能reserve。历史impact/批准仅解释独立具名既有集合，不供当前ordinary record消费；新record三scenario均报QLT02-COLLECTION-CREATED-ORIGIN-01 incomplete，无成功R。

resolved含executionKey（独立执行定位，非command key）、完整recordContentTemplates requirements/groups和留样/共享派生。outcome/reconcile总有明确measurementFailed bool。notStarted/dispatchFenceClosed/retestAdmitted/reconciliationAdmitted由完整独立原件派生，guard重新构造来源核对，caller不能自报flag。

aggregate.history含attempts、attemptResolutions、collectionResolutions、pieceEvents、outcomes（保resolutions旧协商名）。piece当前事件有完整父、afterVersion与双物理/保管状态。completedPhysicalAttempts按原attempt逐件去重；activeAttemptId核真父。当前已终结attempt可作retest原父，工厂不要求caller预先重复推历史；writer成功时归档。归约已确认件保原effect/人/时刻/input，原consumed不再增次数。

T/report/dependency/approval有原body/bytes/digest、目标、Scope、完整evidence和独立person；local validator从实际字节/集合/身份计算结论，角色明确local-evidence-validation，不是正式五工程checker passed或企业发行报告。不同证据集合独立T/绑定身份，不用一份通吃批准。method另保独立历史声明conversion/claim/receipt、SOP/器具/校准。固定plan/identity保local语义角色，不称企业全部Schema/HR签发已齐。

existingOriginals.rawOriginals对collection/requirement/group/piece/use、collectionControl/resolution、pieceControl/event九表保161全部列，并逐列集合核查；不是SQL/FK/CHECK或jsonb内层全引擎验收。完整collection.content2按实际inline Schema做有限关键字核查，其摘要取完整规范前像。其它HR/批准/固定plan语义对象不冒全表raw镜像，见rawRoleBoundary。

同一源码SHA：source-tests-final.json 43/43有限来源/guard/candidate writer接合、九raw列集合；source-final-recheck.json 12/12准确payload/content2、依赖批准变异、微秒边界、集合排序与真实复测。不是完整JSONSchema引擎、SQL/native、私有owner或UI验收。

首红保留：self-first-red-unit-mode.json（with_unit错值，修numeric）；integration-first-red-history.json（collectionResolutions接合名）；integration-second-red-resolved.json（writer派生键接合）；source-tests-first.json（别名重复生成employee qualification，record先报资格，已改共用唯一employee/person资格）。修后单列不覆原红。首final schema测试中人为推历史仅是当时source单测；source-final-recheck已去除此harness，改真实writer retest归档流程，不将先推历史冒生产要求。

defaultPhysicalContext仅本地示范，含scope/actorKey/accountId/readAllowed/executeAllowed/end/purpose/observedAt；真实private model须用当前观察执行guard，默认值不签发IAM。撤读/owner/await/原key/StrictMode由父模块负责，本source不自建UI权威仓或写领域事实。

## 15/30/26有限返修（2026-10-28追加）

独立首红输入在兄弟目录独立转换复核/repro-15、30、26原字节保留；返修前源码另保repair-15-30-26-before.mjs/SHA，不覆盖原红。新结果单列repair-15-30-26-results.json及repair-three-regressions/shapes.json。

15：当前头须等历史同身份原件；递归核每条初生0→1、NULL前态/前链、真实初状态，以及普通前件同control/根、version连续、物理/保管双状态连续；同步篡改当前/历史也不会只靠相等通过。30：仅所选真实样件已有已发生次数时强制retest，不能用normal/initial/NULL批准绕过；其它独立组未发生样件不被误拦。取消确证not_started不增实际次数、其后首个实际尝试仍可initial。

26：物理effect或操作者identity任一unknown都可进入原attempt归约；效果已知/身份未知时，独立新增identity witness明确引用原outcome/摘要/原execution及具名person，不从responsibleOperator或登录人默补。新确认保原effect/start/finish/observedAt，已确认成员完整保原人和输入；原结果不改，追加身份确认不增物理次数。

**既有aggregate/raw/data仅typed合成测试输入。没有准确旧版历史issuer或old source reader正例，未证明root“具名旧版真实双证明历史”已通过或可迁移，没有真实历史成功R。** 九表全列字段核查和局部typed语义只能作为后继离线测试资料；其模拟impact/approval不能回填新record。源中readerEvidence及physicalSources.boundary亦明确这些false边界。root04方向仍候选、未静态采用，本候选新record继续incomplete。

当前161的attempt.control.status必需等attempt.status，缺项不再报完整source guard=[]。原repro26 literal旧typed投影缺此字段，现严格拒绝；另用显式补字段的currentProjection测试身份归约，理由/精确diff见repair-current-projection-test-diff.json，不冒真实old reader。repair-current-control-harness-first.json保首次接合拒绝。原repro30的复测正例亦使用同样明确的当前投影副本，原initial绕过反例仍照原输入拒绝。

相邻首红repair-adjacent-censored-outcomes-first.json保删outcomes+归0次数仍通过的原结果；修后每条piece event.pieceOutcomeId均须在原outcome集合找到同内容/同attemptPiece/attempt/piece真父，不能清历史抹次数。repair-adjacent-final-results.json含该修复、其它独立组initial、取消未开始后首测等成对例。

## 34/36/37来源时钟与并行快照返修

最新稳定点见clock-stable-point.json（旧stable-point/repair-stable-point仍保各自历史SHA）。physicalSources现导用../physicalClock.mjs，新增getPhysicalActionAt(kind,a,scenario)；observe未给at时显式走该本地动作钟。S.observedAt保案例基准，非machine wallclock。显式at早于该动作真实源时序或已确认原事实会拒，不自动改值。

reserve后读取本attempt.reservedAt/真实0→1 reservation resolution发生时点，合成start=reservation+1秒、finish=start+0.1秒；current startedAt已有真实原件时保它。每个新retest有新reservation/执行key和新区间，晚于原attempt完成；已确认outcome不回写原时点。manual/native派工原件preparedAt为本次reservation，真实启动受理input receipt可在启动后，二者分开；retest批准在本次prepare、在新物理开始前，reconcile批准属于归约当前动作，不冒补签原物理执行批准。

并行另组piece.activeAttemptId不再机械等顶层a.attempt。每件须由所属group的当前attempt或attemptArchive完整快照证明，含自身真实control/head、完整成员/coverage；快照不能落后同control最新历史。复测原父也从本组最新完整已完成/失败快照取，不能取history旧reserved副本。其它组占用不互相假占、不跨组释放。

只实现具名whole-group来源案例；snapshot/started成员全组检查是该局部producer的声明范围，不声称原公共Schema/状态机所有partial start分支已完整，不改公共Schema消红。

新tests显式采用getPhysicalActionAt→observe(...at)，sourceContext.observedAt与writer ctx.at均等source.observedAt，原因记录在clock-harness-change-reasons.json。旧固定AT的33/43等绿只保原有限结构/状态范围，不转称因果通过；原repro34/36/37文件不动，旧起点与新起点对照及+/-1us见clock-repair-stable-results.json。另有clock-aware-regressions-final/shapes-final/wire-artifacts-final各自SHA和实际本地B/R。

helper after:null已在b7398a…交付版本被明确拒绝，helper-after-null-probe.json保存原样实际结果，故无无谓helper代码改版。helper源码仍只读未改；其新时钟场景12项有限重核单列clock-aware-wire-artifacts-final.json，不覆盖原first。

既有raw/data仍仅typed合成测试来源；没有准确旧issuer/reader/历史成功R正例，不声称真实旧版双证明历史或迁移通过。root04方向未在此静态采用；新record始终incomplete。

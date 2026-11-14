# LOCAL ordinary-first outcome 执行适配器

仅实现本隔离目录。未改Root3/O4、source/model/shared/live，未派agent，无activation或领域outcome提交；主线负责真实来源/完整raw/storage/atomic/UI。

## API与准确角色

`createOutcomeExecutionAdapter(trustedVerifier)` 返回 prepare/execute/read/packet/metadata，与start型调用一致。verifier必须同步用实际来源私仓和真实Root3 owner核验，并返回同一frame对象；identity函数、手写布尔、归档frame/clone不构成合格verifier。

- prepare(B,frame,ctx)：严格JSON数据copy、准确selected592逻辑请求/当前frame、actor/tenant/desktop/观察时点、同一started空outcomes、共享5件/7用途、全部物理原件及[]/非空实际measurement原件、当前新LOCAL首报授权；返回空属性opaque capsule。
- execute(capsule,B,frame,ctx,syncHandler)：实际native投影回完整logical B，只调用一次同步handler；handler精确返回 `{result,affectedObjects,evidence}`。promise/抛异常/错结果令capsule终结，不准重试。
- read(...)：仅已执行成功同工厂同capsule，重新核当前来源/B/ctx/帧摘要，返回clone。
- packet(...)：候选纯intent、B、transport、privateExecution、准确R/event、原件DocRefs/完整bytes/hash、命令定义/Schema生命周期候选、LOCAL archive/receipt/snapshot，字段尽量与start同型。全部为上层同world事务候选，不激活、不提交。

ctx保同start字段：nonce/key/at/tenantId/actorId/end/executeAllowed/sequence/receiptId/requestSchemaRevisionId/resultArchiveId/eventId/transactionId。业务future outcome/resolution等身份由真实handler的纯writer产生，本模块不生attempt/member/coverage/subject。

身份 `quality.measurementAttempt.recordOutcome / AV458-65096ac862f11c5bf896`。outcomeExecutionContracts.json原字节复制准确actual-outcome合同接续/outcome-five-role-catalog.json，12资源、21处原引用不重写。其roots是9个准确URI的数组，**不是start catalog的根对象**；模块仅从本registry逐层resolve logical/business/native/R/event，没有合并旧25资源registry或调用旧physicalResponse。外Schema名字仍有envelope428字面值，这是selected592原节点，不代表套旧428闭包。

准确nativeResponse只有status/receipt/result，无schemaVersion；outer/nativeResult等原有版本照保。R/event/transport/execution/native/logical均以本准确闭包校验，R主业务层 `/result/nativeResult/nativeResponse/result`，事件同实际result、同receipt/序号/来源与effect。仅使用现有限Schema validator，不冒完整JSONSchema或SQL执行。

metadata：version `LOCAL.QLT02.first-outcome-execution.1`；policy `LOCAL.QLT02.fixed-first-outcome-policy.1`；codec `LOCAL.QLT02.outcome-wire-json.1`；provider `LOCAL.QLT02.outcome-result-archive.1`。globalApprovalPolicyResolved/global139Issued/formal161ReceiptParentsResolved/formal641/sql均false。archive/provider ID与另localSnapshot ID分开，不冒641。

## 首报语义与新LOCAL政策

仅actual same-world当前started且current/history无本attempt已有outcome、全previousOutcome=NULL；unknown/既有outcome不能通过ordinary首报旁路reconcile。源应为O4 readActualOutcomeConsumerFrame/verify...ForRoot真实帧，不用existing fixture。

主sourceInput对应状态report；每件originInput分别对应实际piece原件，逐件物理/人/时点原字段相等，不全复制主input。measurement IDs可以[]，但明确没有引用已收到原值；非空必须精确等源中全部实际受理measurement原件，不接受随机UUID或后来的result-submission未来pieceOutcome引用。

result只推进同一个既有attempt/control版+1、新resolution、全5 outcomes修订1/真实outcome IDs及5pieceStates版+1。逐件报告员工/实际操作员工/identityState严格等原输入；known consumed+unknown person保持consumed和NULL，不抹已知物理事实。物理none→available、consumed→consumed、damaged→unusable、unknown→unknown，保管原值不自动回库。affectedObjects仅6个实际推进control；outcome revisionNo不是CAS。

unknown物理/身份/未齐时间优先给attempt unknown与incomplete_identity_or_effect；其余依真实measurementFailed给failed/completed。eligible_for_source_checks仅准进入完整来源校验，不是quality pass/accepted/release，failed+damaged也可能只有这一资格。本模块不派发/重测、不自动生成测值或计数；纯writer证据中计次按真实发生attempt。

新command-policy原件明文限定上述普通首次效果记录，workflowApprovalRequired=false/transportApprovalBindingRef=NULL。它是**新LOCAL首报固定免额外workflow政策**，不是旧start政策、旧qual、nullable形状或企业/source139/全局审批采用；reconciliation/correction/late continuation均不获此免批资格。原O4 issuer政策完整保入新policy，当前资格仍由真实verifier实时核。

每个packet有10docs/16待激活Schema记录；比start额外明确保准确response/event的候选角色记录。所有状态checked_pending_atomic_activation；真正activation/receipt/raw/outbox/worldswap由主unit处理。纯intent body仅完整B.business，不含key/receipt；payloadDigest是完整L含key，T/manifest摘要分别来自实际原件。

## 有限运行记录与来源漂移

`verify-outcome-execution.mjs 01` 仅一次真正actualStartedPrefix（真实born→reserve→独立manual/started→actual start）得到同一个world3。五个新O4 issuer/runtime在这个未提交world上分别构造有限替代case：receivedNormal、emptyNormal、mixedUnknown、failedDamaged、identityUnknown。它们是独立测试假设，不声明同一物理执行同时发生互相矛盾事实。没有clone owner/导入归档R，也没有逐例重建world。

首轮79个局部断言通过，逐项progress-01.jsonl；完整received五角色候选在packet-received-01.json，结果verify-outcome-execution-01.json。不把79或旧start有限41累加为总Goal41验收。覆盖错actor/ID、未执行读/capsule clone/crossfactory、错父/缺重复/跳版/报告人账号替/修订/保管/额外affected、失败重试、单次sync/async/null/accessor、纯intent、no-schemaVersion、五case状态/资格/物理身份分离、失写保历史读及世界全仓不变。

**01实值加载的是O4旧冻结74319e0d...，不是修后b087。** 测试已启动后，O4独立审查发现raw.source_key 256不符161的128，主模块修成incoming UUID派生45字符sourceKey且raw/receipt/input一致、caller key保256。Node已加载旧模块；01结束磁盘O4变b087a6e2...，故sourceStable=false如实保，不重签为新源通过。执行模块/本准确合同/Root3/prefix代码起止均同；实际01的短source key没有触发该独立长key差额。旧原字节保主模块outcome-originals-before-source-key-fix.source.txt，SHA核正是743。

source-key-delta.json是743→b087的静态逐行差异，不是修后来源运行测试。当前runner没有可安全追加新模块的hook，结束后opaque owner不可恢复到另一进程；未植入、未伪称复用、未重建整套prefix消漂移。修后actual4接合由主线单列实际证明，不能冒本包79全跑新源。

`semantic-guards-01.json` 是极小的**测试专用下层guard**对照：从首轮真实packet取序列化历史帧，导出本源同一validateContext函数作结构/语义检查；unknown/已有outcome/隐藏历史被拒，incomingKey不等callerKey的新映射不被机械拒。没有创建capsule、没有实际owner/issuer资格，不能冒新b087帧通过。该test-only文件不作为公开API或生产入口。

## 稳定交付

outcomeExecution.mjs SHA `f5af79c471486e9c191798a6c5e78ecc72ab5c0f8edf67db8021f0faa5d2ba0a`；outcomeExecutionContracts.json SHA `d49881caec2cc0051bc17cd4f65e273f3e82a93b87f2e67366708edb1d4d79e6`。codec/provider保持主线约定。首轮无执行模块实红；O4长key首红/修后由来源独审留，未覆盖或归为本模块修复。新测试必须新编号，勿覆盖01；不因无变化而重复昂贵整个prefix。

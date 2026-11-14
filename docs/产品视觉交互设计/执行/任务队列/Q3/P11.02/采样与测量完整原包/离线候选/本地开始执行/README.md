# LOCAL whole5 controlled-manual start 执行适配器

只实现本隔离目录。没有修改来源、Root3、pure transitions/raw、live、公共文件或服务；没有执行领域start提交、激活Schema或发仪器指令。

## API

`createStartExecutionAdapter(trustedVerifier)` 返回 `prepare/execute/read/packet/metadata`。verifier 必须同步验证实际来源帧，并原对象返回；主unit可用 `frame => verifyActualStartConsumerFrameForRoot(sourceOwner,frame,actualRootState)`，必须是实际私仓proof，不能把identity函数当合格来源。

- `prepare(B,frame,ctx)`：严格JSON data copy B/ctx；核准确start请求、当前frame、desktop/actor/tenant/观察时点、实际既有reserved attempt、五成员/七coverage、两份独立已登记人工授权/实际开始原件、真实员工和input/schema/receipt父元组。返回无公开属性的opaque capsule。
- `execute(capsule,B,frame,ctx,synchronousHandler)`：唯一一次实际native投影→logical同B→同步handler。handler输入 `{B,frame,ctx}`；只接受 `{result,affectedObjects,evidence}`，证据对象由真实纯writer提供；本模块不伪造domain rows。失败capsule终结，不准沿它重试。
- `read(...)`：仅已执行成功capsule，重新核当前来源、完整帧摘要、B/ctx；返回clone。普通clone、跨工厂、跨frame/改B/ctx均拒。
- `packet(...)`：同一已执行capsule生成候选 B/R/transport/privateExecution/event、事务与source docs、完整Schema原件、pure intent/命令定义、LOCAL receipt/archive/snapshot。原字段形态与reserve适配器同型，另有metadata/manifest/native-role bindings。没有activation和domain commit。

ctx为 `{nonce,key,at,tenantId,actorId,end,executeAllowed,sequence,receiptId,requestSchemaRevisionId,resultArchiveId,eventId,transactionId}`；主unit分配这些本次候选/本地容器身份。at须等实际frame.context.observedAt，key等B.idempotencyKey；sequence为真实上层分配的正int64事件序号，不能冒attempt控制版。

准确命令 `quality.measurementAttempt.recordStarted` / `AV458-8cece25a405c3911a4cb` / contracts.commands.start。startExecutionContracts.json 原字节复制 actual-start合同接续/start-five-role-catalog.json 的10资源/69refs，不改原引用。每个准确角色调用现有有限Schema validator校验，不冒完整JSONSchema/SQL引擎。

## 输出与职责限制

result 严格为原已存在 attemptId/controlId 的 started、控制版+1、新追加resolutionId及全5个pieceStates。piece/control必须与原成员真实一致，逐piece控制版+1，物理仍reserved、保管原值不变；affectedObjects只含实际推进的6个controls及准确版本。不能新生attempt/member/coverage/business_subject、自动消耗/回库或产生测值。

纯intent只保存准确B.business，body不含envelope key/receipt；传输、private execution、准确native request/角色绑定、原逻辑B及本地投影清单分别保。新privateExecution仅证明本次“记录实际开始”命令执行，原物理授权仍是 frame内独立已登记manualAssignment，不能反向拿新执行冒过去授权。

明确新命名固定LOCAL政策 `LOCAL.QLT02.fixed-controlled-manual-start-policy.1` 作为新原件声明：当前实际同根reserved共享5件/7用途、整组一次已发生开始、controlled_manual、专业桌面、已登记双原件和新LOCAL issuer政策；仅此固定本地recording免额外workflow批准，transportApprovalBindingRef=NULL。它不是旧qual授派工权、不是Schema可NULL自动免批、不是正式enterprise/139或global审批结论。native授权、partial/retest新执行及迟到异常补录不借本政策扩张。

metadata：

- version `LOCAL.QLT02.whole-group-start-execution.1`
- wireCodec `LOCAL.QLT02.start-wire-json.1`
- resultProvider `LOCAL.QLT02.start-result-archive.1`
- globalApprovalPolicyResolved/global139Issued/formal161ReceiptParentsResolved/formal641/sql 均false。

archive准确映射R.effectReceipt实际receiptId/snapshot-provider ID；另有不同localSnapshot ID，不将LOCAL provider冒641。所有14个Schema记录为checked_pending_atomic_activation，10docs/intentDraft/commandDefinition只是本工作单元分配候选，只有上层同world事务可决定激活/提交。

## 首轮有限运行证据

`verify-start-execution.mjs 01` 实际新建Root3，完成真实born→reserve同world，再实际declare/check/activate来源Schema、先登记manual、后登记独立happened-start，再通过实际 `readActualStartConsumerFrame` 和真实ForRoot verifier获取frame。manual.preparedAt为reservedAt+10us，实际start为+30us，没有沿旧错误等式伪造时间。

`verify-start-execution-01.json` 首轮全部有限断言通过，含完整准确候选packet。41个断言是本适配器的作者局部检查，数字巧合不代表整个P11.02的41目标验收；不是浏览器/SQL/global运行证明，也不是独立审查结论。

反例覆盖copy-frame/wrong actor/account当员工/改B、未执行读/capsule clone/crossfactory、8种输出错父/漏重复/跳版/保管篡改/额外affected、失败capsule重试、同步null/async handler、accessor零调用、撤issue后上下文拒读。正例检查同existing attempt、全五states、单handler、纯intent无key/receipt、五准确角色、新政策来源、archive非snapshot。结束时Root3 inspect全仓与reserved world2逐项同，证明本模块未激活或提交领域事实。

测试4个实际输入代码起止SHA同（源码/合同/O3/Root3）；本包首轮无实质红，不覆盖首轮记录。主线随后实际atomic/storage等集成另验，不把主线快照URI故障或修复计成本适配器证据。

稳定代码SHA：startExecution.mjs `f2cb853bbb539f1e0f1eceb9cd112a553ee31847577815b7b341bc4e59fbc70c`；startExecutionContracts.json `ff087e874b8ea7e560247223becc7eab51adc8f94f2723fac322972d5cc24f56`。运行命令使用 `/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node --max-old-space-size=4096 verify-start-execution.mjs <新编号>`；勿覆盖01。

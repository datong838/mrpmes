# 本地取消执行 native 作者包

API：`createCancelExecutionAdapter(trustedVerifier)` 返回 `{prepare, execute, read, packet, metadata}`，签名与 start/outcome 同型。`trustedVerifier(frame)` 必须同步调用实际 source 的 `verifyActualCancelConsumerFrameForRoot(owner,frame,rootState)` 并返回同一个 opaque frame。

- prepare(B, frame, ctx) → 私有 capsule；ctx 含 nonce、key、at、tenantId、actorId、end、executeAllowed、sequence、receiptId、requestSchemaRevisionId、resultArchiveId、eventId、transactionId。
- execute(capsule,B,frame,ctx,synchronousHandler) → `{result,affectedObjects,evidence}` 的克隆；每 capsule 只调用一次 handler。失败不可重试同 capsule。
- read / packet 同四参数；未 execute 或源当前失权/旧epoch/克隆 capsule 拒绝。packet 产生完整五角色与 docs/schemas/intent/definition/archive/receipt/snapshot 候选，不激活、不提交。

metadata：`LOCAL.QLT02.whole-group-cancel-execution.1`；codec `LOCAL.QLT02.cancel-wire-json.1`；provider `LOCAL.QLT02.cancel-result-archive.1`；policy `LOCAL.QLT02.fixed-whole-group-cancel-policy.1`。Contracts.roots 是具名 object；registry 为准确 selected592 六根+native 全引用闭包（12资源/21处ref）。

LOCAL 政策仅同 Root 真实 initial reserved shared5/7、双证确认未开始且本地单一派发 fence 已关闭，不是外部 device fence/企业 IAM/全局批准。原 accurate B 无额外批准项；新显式 LOCAL 政策免本限定记录的额外工作流审批。计次为0，不自动回库。主线仍须真正写逐件 not_started outcome 和 typed cancelled/event/raw，即便公开 R 不含 outcomes。

verify-cancel-execution.mjs 只用一份实际 born→reserve world2 的未提交前缀，真实登记三原件，复用该 prefix 顺序检查 native 候选。不调用 domain cancel、不修改 coordinator，不把有限 native 作者结果称独立事务/浏览器/全41通过。首轮文件编号保留，后续另号。

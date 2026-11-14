# 实际 born→reserve 同 world 独立复核

本轮只写本目录，实际执行当前 Root2 的出生算法，再以 Source2 真 opaque 来源登记/reader 交给当前 reserveAction；没有使用 controlled-world 变体、makeExistingAggregate、旧成功 R 或手写 after。未改作者代码、旧注册库、live、公共文件、Git、浏览器。仅有限 Node 内存工作单元审查，不代表 P11.02 全 41 项、正式 SQL/global/native 发行或角色全文整体验收。

## 首红：当前后继来源撤读后，当前头/验证/公开 view 绕过该来源读 gate

准确首输入步骤在 `review.mjs readGate`；`result-readGate.json` 保首结果。独立的新实际实例补证见 `result-readGateExtended.json`、`result-readGateProof.json`；带该实例完整原 B/R、出生历史 B/R/raw34、当前 raw63、来源 payload/登记描述符的输入在 `repro-readGateInput.json`。这些是独立实例，不混称同一随机原键。

1. 真正出生 world1，再真正 reserve 提交 world2。
2. 仅对实际 Source2 authority 执行 `setBornReserveCurrent({readAllowed:false})`，不改 Root2 的出生读取权。
3. `readLocalPhysicalBirthOriginal(state,reserveKey)` 正确返回 `forbidden_source_fields`。
4. 但同一状态 `readLocalBornHead(state,birthKey)` 仍成功，返回当前 aggregate 和 **63 行 currentRawRows**，包含 reserve 的当前 attempt/control/coverage/pieces/resolution 及 command_receipt、fact、outbox。
5. 撤权前真 reader 发出的旧 head，经 `verifyLocalBornHead(state,head)` 仍被验证成功；`localPhysicalBirthView(state)` 也仍返回 `attempt.status=reserved`、piece control v2。

根因：Root2 read/verify 出站头只重核出生 sourceFrame 与私有 world/generation/permission，project 只核出生身份读权；后继安装的 `world.commandReadGates` 仅在原 R reader/query 中执行。Source2 authority 撤字段权不会改变 Root2 generation，不能由原出生读权推导后继当前内容仍可读。

最小修复需覆盖当前头 reader、旧头 verifier、当前公开 projection 三路。出生原 B/R/raw34 的历史独立 reader 可以保留；当前已汇合的后继 raw/aggregate/schema 应重核其对应当前来源读 gate，拒绝时不得借出生原键返回整个当前 world。不能只拦 `readOriginal(reserveKey)`，也不能把 issue=false 当读权撤销。

## 本轮已经实际验证的有限正反例

- 实际正常同 world1→2：63 raw 行、history/commands/receipts/archives 各 2、docs26、schemas44；当前 attempt reserved，原出生历史 raw34 保原值。旧 Source2 consumer frame 失效，历史已登记来源 reader 仍可读。
- 15 个真实会到达的故障点：reserve 的 8 个领域表 insert/update、3 个 local table，以及 after_schemas / after_documents / local_snapshot / before_world_replace。每例 private inspect 全仓计数、table keys、worldRevision、sequence 与出生 world1 全同；后期增强用例还比对出生完整原包及当前 raw 原字节摘要。没有把本动作未写的其他表伪称已注入故障。
- 等待期间 source 撤读再恢复、root 撤读再恢复、当前 inspection CAS、issue 资格、reason、端能力变化均拒旧提交；null/Symbol 同步 hook 异常变稳定 error，保持 world1。
- 额外当前字段集合撤权、actor 换 collector 的实际等待反例另存具名结果。
- 克隆消费 frame 被拒；event accessor getter 调用数 0，世界不变。
- 同 event、同 hook 并发：准备后 beforeCommit 回调计数 1，最终两个返回同 receipt，只有一个 reserve 命令。真实第二 Source2 owner 在第一处理中 ack 被 `当前原尝试正在处理` 拒；同 world 最终只一个 reserve。
- lost：私有 world2 已提交但公开仍出生旧头/history1；原 pending key R reader 返回 unknown，当前完整 head 不可出站。notfound/offline 保同 key；来源撤读后 query 保 pending；恢复读权但 issue=false 后可以原 key 确认 R，commandCount 仍 2，query 走私仓读取分支而不重新执行 native。

## harness 首轮边界

`batch-results.json` 保首次批跑 exit，不按后补结果重写。首次 lost 把 mode 设在 Source2 发 frame 之后，真实 generation fence 正确拒绝 ack；保 `result-lost-first-harness.json`，修成先设 lost 再取实际 frame 后 `result-lost.json` 通过。该首项是测试构造错误，不是 unknown 产品缺陷。

`result-twoOwner-first-harness.json` 保首次过严断言：第二 owner ack 被拒时，返回 view 可继续显示第一 owner 已有确认；不能凭确认非 null 推断第二 owner 被准。`result-twoOwner-option-identity.json` 的两个 beforeCommit 函数对象不同，第二调用按原协议拒绝选项变化，不能据此宣称相同事件复用。最终 `result-twoOwner.json` / `result-doubleEvent.json` 使用同一个 hook，两个返回同回执、hook 一次。调用包装返回不同 Promise 对象没有被误当成重复执行。

最终 `review.mjs` 在原断言上增加原包/raw 摘要校验；早批次结果以各自保存的字段为准，未冒认其做过后来新增校验。所有 first-harness 与首红原记录保留。

## 源码范围

`source-start.json` 是本轮原字节起点，33 个静态导入及显式 URL 资源已保 `frozen-originals/`；实际执行未重写 import 的作者稳定源码。五主要文件：Root2 `0e5a21a1586bc4a51056acca368d247a18a21535162a8d409795f7b994041c24`；action `e838a023ea85021dbb5e1000134fbd80c4bd06887c38bfb8e6afd29395b0ce95`；storage `57e98d875adeaa79d1ce685c6da2a4ff76d362dad5b44c41fff31f2f5944121f`；source2 `db0e4bffe6fd4b7619419b3fc7435cf2a6cb4eff96a2a54437ac10de7b9ac8ef`；execution `b6de5c2c3913802f9b95019c935921e2eeefb70fd93b25e5143668adf90e95e2`。终点核对另见 `source-end.json`。

运行用 `/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node --max-old-space-size=3072 review.mjs <case>`。`run.py` 只调本目录 harness，最多两个独立 Node 实例；未运行会写作者目录的 smoke 脚本。

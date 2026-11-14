# 原读 gate 首红修后复核 01

只写本子目录，原32例首轮及首红输入全部保留。实际新建两个 Root2 实例，各自真正出生 world1→reserve world2，不使用 controlled 变体。`recheck.mjs` 是本轮独立入口；`result-normal.json`、`result-lost.json` 均通过，正常实例的准确原B/R/来源正文及登记在 `normal-input.json`。

原首红的三个入口已逐项复现修后行为：仅对真实 source authority 撤 readAllowed，reserveKey 原件 reader 返回 forbidden_source_fields；新 readLocalBornHead 与撤权前真 reader 发出的旧 head verifier 都拒绝；当前公开 view readable=true、rawReadable/currentReadable=false，aggregate/source/history/payload/currentRawRows/currentSchemaRecords 均不存在，summary 的 collectionStatus/currentState 为 unavailable。出生 key 的独立历史 reader 仍 completed，完整历史 record 摘要与出生时相同。

恢复 readAllowed=true 并保持 issueAllowed=false 后，已登记历史来源、已确认 reserve 原R及当前头63行均可读；当前 view 恢复 rawReadable，旧的 world1 consumer frame 仍被实际 Root2 world2 拒绝。没有把失写当失读，也没有借出生历史 available 伪称当前可读。

另一个 lost 实例私有世界已到 world2，但公开保原出生头/history1，原 reserveKey R unknown。notfound/offline 保原key；来源撤读后 project 遮蔽完整字段，query 保 pending；出生独立历史 reader 仍可读。恢复读取、保 issue=false，先真实重读当前view再 query，只确认原key，history2/commandCount2，原R可读。query代码读取原私仓命令，未重新执行 native。全程没有旧 project→source historyRoot→view 的递归/OOM。

五主要文件准确起点为 Root2 15f586a70510d2fda31df8b5a2a7cf1459f164b9def8d2840e4abad075a3122d / source2 8d5b89f58637663f8199ddea31bdb10af10f99c61ce48c91606624adeb3d7528 / storage 022326df087db24d909d4a4d09a4301727c0cfc82d329783b43877a181faff7a / action e838a023ea85021dbb5e1000134fbd80c4bd06887c38bfb8e6afd29395b0ce95 / execution b6de5c2c3913802f9b95019c935921e2eeefb70fd93b25e5143668adf90e95e2。`source-start.json` 与 `source-end.json` 的33个静态导入/显式URL资源起止全同，原字节备于 frozen-originals。

本轮结论限原读gate实红已修及两个实际 normal/lost 受控实例。本轮未重跑原15个无变化故障点，未把旧32项和本轮断言累加为全41验收，也未审定同伴负责的3个pure片段角色全文或global/SQL资格。没有新增实红。

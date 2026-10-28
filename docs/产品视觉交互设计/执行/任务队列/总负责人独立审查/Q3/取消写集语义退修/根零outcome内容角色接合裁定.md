# 取消零outcome的具名LOCAL内容角色接合裁定

针对QLT-CANCEL-PIECE-OUTCOME-01，批准采用 **LOCAL.QLT02.cancel-member-facts.1** 及 **LOCAL.QLT02.cancel-member-event-details.1** 两个独立本地内容角色，并补齐它们实际所需的外层本地内容Schema闭包。此裁定只编码当前P2已要求的取消0 piece_outcome语义，不给取消额外效力，也不把旧268修改成已通过。

根已直接回读两原角色完整文件并核SHA：attempt_resolution.outcome 518610…eaab /oneOf/2 的pieceOutcomes每项强制pieceOutcomeId/revisionNo；piece_event.details 1940a3…13f /oneOf/3强制pieceOutcomeId UUID。没有实际outcome行时不能填NULL或造UUID冒原型通过。原P2/161/268文件、所有旧B/R与原world保持只读；原角色对修后候选的拒绝须按真实差额保留。

新的resolution memberFacts完整保存同attempt的五件成员/实际piece身份、not_started、双时间NULL、真实报告人/观察时点、操作人NULL与not_started身份、独立notStarted原件及fence/report父链。每件去重且覆盖与原attempt members完全一致；不得有pieceOutcomeId/revisionNo或虚拟数据库行。resolution真实cancelled/not_started、六控制推进和完整逐件事实不减。

raw piece_event继续采用原161允许的action枚举与准确attempt_piece关联，piece_outcome_id=NULL；不发明raw cancel枚举。新LOCAL typed_details保准确成员、取消事实/证明与真实来源，版本/URI/内容角色清楚区分旧268。外层实际封闭内容若硬ref旧角色，只能发行新具名LOCAL内容版本/完整依赖，不能保旧schemaVersion/旧URI却偷换内部shape。发行DocRef须真的保存匹配正文/Schema/摘要及原业务行关联，不能只是清空验证器或把角色转unknown。

精确B/主R仍按原selected592取消合同完整验证，R仅attempt/resolutionId/pieceStates；实际新本地typed内容按新LOCAL闭包验证。旧268两角色及其不可适用外层的兼容性明确未过，不能将“原主R通过”扩大成“原268全角色/正式治理通过”。正式源/issuer/641/global139/SQL及外部device fence边界不变。

验收：实际0 outcome出生/无phantom ID、1resolution+五必要真实event/六控制及完整原件；原预占63基线下预期77总行只作该具名fixture的可核计数，不将77写成所有场景硬编码。故障/撤准/CAS/unknown原键恢复、历史及未开始证明按受影响点增量复核；旧82候选只读封存，修后必要新前缀一次复用，不为本裁定重跑全旧套。角色差额/主合同/原161/实际效力分列后才由根验收；本文件是实施方向，尚未关闭问题或采用修后产品。

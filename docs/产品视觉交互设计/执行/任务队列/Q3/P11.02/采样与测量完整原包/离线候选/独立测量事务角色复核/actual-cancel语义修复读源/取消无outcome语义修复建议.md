# QLT-CANCEL-PIECE-OUTCOME-01精确读源修正

根已确认取消额外5个piece_outcome违反准确动作效力，旧82行取消候选未采用。此前本独审把5 outcome作为预期写集，是漏核P2效力边界；旧18/6只证明旧实现与旧内部角色自洽，不能证明准确取消语义。旧结果/源码/原件保持原样，当前修正不把旧绿换成新采用证明。

## 精确原句与允许的raw分支

P2 `63准确入口业务分支事务岗位与159承载目录515.json /entries/33/conditionalEffectEntities/actualBranch`：

> 按本动作真实started/已证未启动cancel/逐piece效果/原unknown reconcile分支追加事实；只有outcome实际生成piece_outcome；不得TTL释放或再测。

existingTables是条件实体集合，不是cancel全部表写许可。此包据根裁定落实cancel不产生piece_outcome；不把同家族泛句扩成已决定未来reconcile全部写集。

当前161 SHA46f27b... 的event是`/tables/596`。`columns/24 piece_outcome_id`可NULL；`columns/23 attempt_piece_id`可空但本取消应真实非空。`check_constraints/5`第二支只要求attempt_piece_id非空且attempt_id非空，不要求piece_outcome_id。FK[16]强完整member/attempt/piece/collection/inspection同父；FK[12]/[17]定义可空outcome引用，不能据此凭空创造outcome。SQL未实际执行，原列/键/CHECK完整节点与指针均保在JSON。CHECK[6]只要求typed_details为JSON object，内层角色另核。

CHECK[9]的raw action枚举有outcome_recorded而无cancelled；不能新增未采用enum，也不能用reserved冒取消。可在新LOCAL角色中明确`factKind=cancel_before_start_not_started`，raw action仍用当前已允outcome_recorded，member/attempt完整真实，piece_outcome_id=NULL。

## 原内部角色确有未物化差额

原`piece_event.details.schema.json /oneOf/3`的outcome_recorded强需pieceOutcomeId UUID，缺失/NULL均拒。原`attempt_resolution.outcome.schema.json /oneOf/2/properties/pieceOutcomes/items`强需pieceOutcomeId+revisionNo；虽物理分支not_started双NULL/检测人NULL，仍不是无outcome事实角色。原resolution.content内含这份解析结构，不能只删ID后继续称旧quality.*.1通过。

已在冻结旧82原件的内存副本上做6个有限检查：旧形状可过（不是写许可），删除/NULL化outcome ID、event缺失/NULL引用、新语义塞旧content都如原应拒。未改任何原Schema或旧原件；完整输入与原拒在`原角色拒绝首结果.json`。这里没有新运行cancel或新role签发。

## 建议的最小明确修正

1. 新cancel有界语义分支直接产生1 resolution+5 events、更新6 controls，piece_outcome insert=0；after.outcomes保原空，history.outcomes保原不追加，event.pieceOutcomeId=NULL。不能调用旧f874 cancel造逻辑5 outcomes，再只删raw，否则after/sourceUsed/history/event仍会出现幽灵ID。旧generic helper的原拒绝不能按错误字符串过滤掉。
2. 新具名LOCAL cancelled-details保存完整5个真实memberFacts：attemptPieceId/pieceId、not_started、start/finish双NULL、actualOperatorId=NULL、operatorIdentityState=not_started、实际报告员工/观察时点/notStarted原input；顶层保原executionKey、独立notStarted与fence proof。没有pieceOutcomeId/revisionNo；不制造未来IDs。服务按实际member集和原证明做完整双射，数组shape不代此核。
3. 新LOCAL event-details同样显式保取消事实种类、原attempt/member/piece与双证；配套新LOCAL完整resolution/event content前像角色。建议URI/version用独立`.2`，与旧未采用`.1`及outcome角色分开。固定content仍排audit/本command receipt/selfhash，保原input/状态处置人/批准NULL/前链。实际role/schema/document/manifest/nativeBindings应准确列出新角色，旧quality.*.1保原拒，不能偷偷换解释或改原Schema。
4. raw resolution/event的actual_operator_id是**状态处置员工**，仍需非空实际员工；检测人NULL只在memberFacts物理身份，不可用NULL模板抹处置员工。reserved typed attempt原本可无startedAt属性，不能把raw SQL NULL要求扩成它必须带startedAt=NULL。原双证/实际关闭fence/全5member、当前CAS/旧event前链、custody不伪回库、计次0均保。
5. 原public B五字段、R业务三字段(attempt/resolutionId/pieceStates)不变，无需添加outcome字段。真实6个CAS目标/receipt/facts/outbox/LOCAL archive仍全绑定新actual after；若其它写集不变，63前缀+6 domain append+8 local append=77行，原11 append/82行预期作废。Schema/Doc数量应按新角色实际计，不硬填旧65/47。

上述为读源建议而非已发行新Schema。详细字段形状/建议URI在`最小修正映射建议.json`；原精确节点在`原节点与精确指针.json`。新source/body/guard/validator/producer实际接合与采用仍由主线完成；本独审不改实现或原源。

## reconcile断点

按指示停止进一步reconcile新增。历史ForRoot的真实9/9、13源起止稳定和world4/unknown原件已保；该Node在指示前已正常exit0，不能声称owner仍活，亦未从归档/newowner假恢复。可复用前缀和全部阶段/来源原文保在相邻`actual-reconcile历史原件接合/`，具体SHA/实际断点见`reconcile任务实际断点保全.json`。该unknown来自真正recordOutcome，和未采用cancel5行问题分开，不授归约写或批准。此后不继续推进，等待主线明确接续。

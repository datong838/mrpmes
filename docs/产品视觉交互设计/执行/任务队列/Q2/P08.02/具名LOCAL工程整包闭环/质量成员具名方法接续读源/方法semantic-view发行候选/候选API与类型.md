# 候选API与数据职责

所有代码仅在独立源码副本中，不能把此文件当live API已采用说明。

- `issueLocalEngineeringMethodSemanticView(actualSourceAuthority, materialReader, registryReader, methodReader)`：需要真正同源issuer、三独立席位、同tenant/issuer/roles/origin及准确本地method-registry/body.local.2合同和真正Method repository reader。成功 `{ok:true,state:'local_semantic_view_issued',reader}`。reader是WeakMap品牌，输出没有write owner/cap。重复tenant+kind+content拒绝，未为issuer加维度逃过574唯一键。
- `readLocalEngineeringMethodSemanticViewRegistry(reader)`：返回实际发行registration及当前source观察。registration包含真实contract_schema_revision、574全8列、codec与repository mapping LOCAL artifacts及编码行。codec/mapping是具名LOCAL发行原件，不冒161 algorithm300/命令回执或公共registry。
- `readLocalEngineeringMethodSemanticView(reader, methodId)`：仅从构造时绑定的真实Method reader选已received根；不是接收客户端proof。返回原raw Schema身份、真实出生关联及完整MethodProof、新semantic SchemaID、原fixedContent逐值投影、既有digest、新LOCAL content引用和消费摘要。
- `captureLocalEngineeringMethodSemanticViewFence(reader)`：只给真正reader捕获被动private fence；它不是准入或初始stale授权，实际读取仍先完成真实来源观察。
- `projectLocalEngineeringMethodSemanticView(proof)`：纯投影函数，输出本身不代表来源资格，不能从JSON恢复reader。

semantic Schema根仍为旧 `profile=engineering.method.fixed-content.local.1`；新登记/consumer code另命名。原method.source_schema_revision_id仍是原raw Schema ID；新279 content引用使用独立semantic Schema ID＋原content_digest，expectedVersion=NULL，真实subject/kind，固定purpose `local.engineering.quality.fixed-method-definition`。purpose仅此LOCAL consumer，未获得public139/IAM/M5采用。

`currentObservation`与control是当前根/provider观察；`currentReferenceEligible=false`、`referenceAdmissionState`明确另需Quality用途/准引用政策及完整源检查，`executionEligible=false`。本view不把出生报告过期解释为方法消失，也不把固定根可读解释为今天可采样。正常角色切换消费摘要稳定，真实grant变化改变摘要。

选中根原件闭包完整；若previous_revision_id非NULL则显式 `predecessors=not_loaded`，不把单根proof冒完整predecessor图。没有1000 publish、quality方法binding或工程包效力。

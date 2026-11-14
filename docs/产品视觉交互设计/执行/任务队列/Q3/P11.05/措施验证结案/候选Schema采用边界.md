# D515-P2-01 本地候选Schema采用边界

2026-10-27。只为submitMeasure补本地动态合成设计的显式候选身份；不改原Schema，不宣称生产者已发行，不新增领域Unit/AV/命令。verify/close保持其准确原合同。本地身份不能当正式contract_schema_revision已经发布的证据。

`candidate-schemas.json`包含三个新资源，registry键分别为：

- request：`urn:mrpmes:visual:q3:p1105:d515-p2-01:logical:local-candidate-1`
- response：`urn:mrpmes:visual:q3:p1105:d515-p2-01:response:local-candidate-1`
- domain-response：`urn:mrpmes:visual:q3:p1105:d515-p2-01:domain-response:local-candidate-1`

新固定版本：request `mes.visual.qlt04.measure.logical.local-candidate.1`；business `mes.visual.qlt04.measure.business.local-candidate.1`；response `mes.visual.qlt04.measure.response.local-candidate.1`。domain-response原先没有schemaVersion，本候选也不擅增该实例字段。

## 最小同步

1. logical顶层$id/schemaVersion和business.schemaVersion改新候选；command/AV仍原submitMeasure，保原业务字段并闭合payload。
2. payload新增必需existingMeasure=NULL或Ref、completedAt=NULL或datetime；planned强制NULL，completed强制datetime；原completed证据条件同时保留，不能用新条件盖掉它。
3. 外层response新$id/schemaVersion，result `$ref`指新domain资源；domain新$id，result增加required measureVersion。
4. **两层receipt**的requestSchemaVersion均指新request version，requestSchemaUri均指新request URI。requestSchemaRevisionId不硬填某个已发行ID；本地合成描述记录须实际绑定本候选URI/bytes及标记`not issued`，B/R摘要原像与它一致。
5. receipt.resultKind仍recorded、外层commandOutcome仍posted；完整affectedObjects保原bind464引用。合并本目录schema-catalog.registry注册验证，不篡改依赖ref。

`changesFromOriginal`逐项记修改；`originalSchemasExpectedToRejectCandidateAt`列旧Schema静态应拒的10实例路径，包括新固定常量、payload两新增字段、两层request版本/URI及R新增measureVersion。旧additionalProperties=false不得因merge丢失。原Schema未改，原红不得包装为原协议全绿。

## 边界与核查

本候选materialize D515选择的规范片段。fragment的additionalProperties=true只用于附加片段，最终payload仍false，合法字段为原字段加本两项；不是任意JSON开放入口。existingMeasure.expectedVersion与measureVersion使用原int64完整数值范围加严格终止；已核7个正反字符串（含max、max+1、0、前导0、尾随换行/空格）。仅maxLength19不能证明int64范围。

`build-candidate.py`从本目录原Schema目录和精确delta来源重生候选，`candidate-build-verification.json`记录有限核查。该记录不冒完整JSON Schema引擎/浏览器/来源资格验收；实际实现须另外验证完整B/R。

本候选只有logical B/完整R可供明确合成卡使用，**未提供或宣称原transport/execution/native producer/502 event完成适配**。已选502 event的原result仍只有measureId；如后续要显示新候选事件，必须另具名局部版本并明确采用差异，不能把新增measureVersion塞进原502封闭result再称已验。当前仅保持原事件准确源只读，不制造第二效力/第二事件。

同case、真实CAS、原计划内容保真、独立责任、完整证据、过去/未来完成时点、父祖先并发、同原key与原B/R结果一致仍是语义守卫，候选形状通过不代替这些判断。未获后端/数据库/运行签发授权，本文件不作其承诺。

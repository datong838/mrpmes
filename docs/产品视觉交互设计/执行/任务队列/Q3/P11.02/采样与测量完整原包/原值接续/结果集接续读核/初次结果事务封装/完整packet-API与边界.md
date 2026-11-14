# 完整初次结果packet候选 · 纯数据builder

主文件 `buildInitialResultPacketCandidate.mjs`。没有registry/owner、ID分配、HTTP、source grant或发布。输入全部为writer在真正closed source-ready内私有捕获的JSON资料，builder自身不认证opaque品牌。输入字段/role白名单/明确别名轴固定在`complete-packet-ABI.json`。

```js
buildInitialResultPacketCandidate({
 logicalRequest, preparedFrame, materialFrame, qualifiedFrame,
 authorityBundle, publicationAdmission,
 projectionCandidate,   // v2成功结果的 .candidate，不带ok包装
 nativePacketCandidate, // Nativev2成功结果的 .candidate，不带ok包装
 writer:{transactionId,completedAt,sequence,draftId,
   documents:{ /* ABI固定24个role，全部writer预分配新Doc UUID */ },
   criterionDocumentIdsByObservation:{ /* 3个已有本candidate测量obsID -> writer新Doc UUID */ }
 }
})
// -> {ok:true,issues:[],candidate} 或 {ok:false,issues,candidate:null,boundary}
validateInitialResultPacketCandidate(candidate, expectedRequest)
// expectedRequest必须是writer另行私有保存的完整原输入；不从candidate.sourceCapture取期望
```

## 输出固定keys

- phase=`allocated_uncommitted_packet_only`；B/T/privateExecution/R/event完整角色。
- baseNative：Nativev2原.candidate全文；forkNative：request/response/event及各自完整Encoding，原N/native基底不改。
- bodies：24键，恰catalog.selectedRoles11项+perCommand13项；可直接给authority.validateInitialPublicationCandidateBodies(...,{bodies})。criterionSnapshot是三个完整正文数组。
- documents：27个pending DocRecord：selected非criterion10+perCommand13+publication_policy_mirror1+criterion3。每项含writer实际分配id、role、实际Schema ID/URI、完整body/bodyBytes/bodyDigest/byteLength/codec和transactionId。没有安装或对外公开R。
- documentRefs、encodings：按writer.documents原role key；criterion为`criterion:<observationId>`。编码保完整canonical UTF8、字节向量、长度与digest。
- schemaDependencies：完整34个实际bundle定义记录（按实际ID去重），不是仅25个Doc根；schemaReferenceIndex含17个精确源节点到实际注册ID、13个ref边、原URI/base/指针索引及源pin，使原ref闭包可完整重建。
- projectionManifestRef=`documentRefs.projection_manifest`。
- intentDraft、commandDefinition：同writer分配身份的pending元数据。
- provider：`LOCAL.QLT02.initial-result-archive.1`及archiveId/receiptId/snapshotId；formal641=false。
- sourceCapture：prepared/material/qualified/bundle/admission全文纯数据；projectionCandidate、writer、aliases、boundary。

所有新增Doc UUID/criterion Doc/tx/draft相互去重，并不与native receipt/event、任何源父/Schema/role和新领域业务UUID碰撞。只允许明确同义轴：intentRevision=docs.pure_intent、commandRevision=docs.command_definition、archiveId=docs.result_archive、snapshotId=docs.local_snapshot；native receipt绑定292.receipt_id，event绑定Nativev2.eventId。receipt/事件还对全部捕获源父拒碰。

## source、Schema与policy mirror

builder先核v2 projection完整一致性和捕获material/normalized精确同，重建Nativev2并全文/编码强等。qualified frame必须完整同prepared/material；三个selected received沿同实际R2 input/recordKey/body/bytes/receipt回到原measurement，允许本集clientKey/sampleNo与原受理键不同，但typed原值/测量人/时点/UOM/仪器校准/physicalOrigin全文不变。M admission的全部方法/特性版本、数域/numericText/单位/仪器校准/测量人/时点/purpose，以及fixed bridge完整物理父同捕获源。两个D missing原件保理由/责任/时点/origins，policy/root/review父相符。不拿qualified.checks布尔字段当许可。

publicationAdmission/bundle/version/catalogDigest、B/material/prepared摘要、注册Schema/body/bytes/digest均强等。schemaDependencies只是原注册元数据镜像/依赖提案，真实authority品牌及其时窗仍由writer调用官方API核；纯builder不补来源资格。

publication policy原件是bootstrap header，不能给旧header添新SchemaID。writer必须为`publication_policy_mirror`提供**新Doc ID**，builder用原policy body/bytes/digest一字值不改，metadata保sourceOriginalId/digest与原NULL header，明确LOCAL mirror、非重签来源。新command.policyRef准确指这个本次待同world注册的mirror DocRef。未向原policy body添不允许字段。

## 五角色、fork与digest

- B完整保key；pure_intent取B.business，排除外层key/receipt。
- T按原selected角色完整生成，intentRef含writer draft与实际intent DocRef，commandRevision精确指本次definition；NULL approval是已捕获的新LOCAL policy范围，非global免批。
- privateExecution.payloadDigest=完整B（含key）的digest；transportDigest=真T；projectionManifestDigest=实际manifest DocRef.digest。全部schema revision来自实际bundle记录。
- N与Nativev2基底均保持`u22-operations437-native.design.1`原全文/编码；fork request/response仅按准确原内层角色派生`…native464`新正文并重算新bytes/digest。fork event另按原角色加入logical request Schema version/URI/实际注册ID。没有改N原件或复用基底digest假称fork。
- full outer R.receipt requestSchemaVersion=logical428、requestDigest=完整B；domainResponse/native fork、R/event的全部结果/inspection CAS版本/receipt/event/time/sequence全同本次原输入。
- LOCAL actualResultSnapshotId指本次archive Doc ID，snapshot另独立ID，不等同641；event sequence与inspectionVersion分别取writer真实候选，不推导相等。
- transaction_evidence.candidateDigest的本版精确前像为`{projection,qualified,prepared,material,publicationAdmission}`，固定全源捕获；不是只有领域rows。该作用域为本LOCAL builder定义，不冒正式摘要规则。

原privateExecution要求`newPrivateExecutionContextProduced=true`、效果/posted/completed等字面在这里是**未提交候选角色字段**。builder不创建opaque context或证明native invoke。实际writer必须自己WeakMap产生真实私有执行context，封私有expectedRequest、internal native恰一次，并在真正同world commit后这些候选断言才可对外成为事实。boundary始终opaquePrivateExecutionContextCreated/actualNativeInvocationVerified/domainCommitted=false。

## 完整强等与同world

`validateInitialResultPacketCandidate`用单独expectedRequest确定性重建**整包**，对B/T/private/R/event、sourceCapture、每Doc/schema/ref/全部编码和metadata强等。不能把各body schema绿、或自改packet.sourceCapture，再当自己的expectedRequest。source/admission/pure basis也不能恢复旧owner品牌。

未来唯一writer负责源ready新cycle、实际R2/M/D原件当前资格、authority true-brand/bodies报告、实际quality CAS、关门/await后/final重核、input与27领域mutation及所有支持docs/Schema/receipt/event/archive/snapshot/outbox同next world一次替换。builder没有current setter或业务commit接口，不能独立登记input/结果。SchemaMeta/正式139/full161/SQL/放行仍false。

## 有限运行证据

`complete-packet-first.json`保首21：3条测试试图直接修改冻结Nativev2 fixture而报readonly，原测试源保留；不是产品准入红。负例改用独立structuredClone纯数据后02为21/21。03补完整34定义/ref索引及显式全包重建validator；04为27/27；最终05为28/28（加入完整M请求/固定桥错配），源SHA见fixed point。

正例只用真实归档**无品牌纯数据**+显式synthetic authority/Schema IDs/事务Doc IDs，不称实际来源或新owner。覆盖原N/Native与fork独立字节、27 DocRef、政策mirror、全B/纯intent digest、源/Schema/receipt/time/sequence/ID碰撞、wrong recordKey/值/责任、M请求及父链、完整重建、detached R/ref/bytes/Schema edge拒、另一个一致但不同input不能匹配原私有expected、来源数组合法重排不改原件。没有跑23822、HTTP或任何actual prefix。

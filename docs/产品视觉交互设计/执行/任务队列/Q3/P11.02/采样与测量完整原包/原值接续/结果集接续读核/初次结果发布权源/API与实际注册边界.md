# 统一初次结果发布权源 · 实现1

唯一新模块 `initialPublicationAuthority.mjs`。不另建N/S状态，不持有质量CAS/world，不分配未来input/result/receipt/event身份，不登记任何业务实例。hard import真实S/D/N官方品牌接口，不接verifier/allocator callback或approved DTO。当前实现只适用于主线可信retained tuple；跨reader通用同owner品牌未证仍false。

## 主线实际bootstrap顺序

```js
const made = createInitialPublicationAuthority({
  materialSource, materialCurrentToken, materialHistoryToken, materialFrame,
  declarationReader, declarationContext, // D read_result_declarations
  inspectorReader, inspectorContext,     // D inspect_result_draft，只身份观察/材料
  normalizedRegistry,                   // 真N，active_LOCAL且实际SchemaID一致
  policyStatement, initialPublicationStatement, validUntil
}); // {authority,control,policyOriginal,boundary}
reviewInitialPublicationPolicy(made.control,{
  key,reviewerIdentityOriginalId,reason
});
const author=issueInitialPublicationPurpose(made.control,{
  identityOriginalId,purpose:'initial_publication.schema_author',validUntil
}); // {token,grant,boundary}
const reviewer=issueInitialPublicationPurpose(made.control,{
  identityOriginalId,purpose:'initial_publication.schema_review',validUntil
});
const publisher=issueInitialPublicationPurpose(made.control,{
  identityOriginalId,purpose:'initial_result.publish_local',validUntil
});
const history=issueInitialPublicationPurpose(made.control,{
  identityOriginalId,purpose:'initial_result.read_published_history',validUntil
});
declareInitialPublicationSchemaBundle(made.authority,author.token,{key,expectedVersion:'0'});
checkInitialPublicationSchemaBundle(made.authority,reviewer.token,{key,expectedVersion:'1'});
activateInitialPublicationSchemaBundle(made.authority,reviewer.token,{key,expectedVersion:'2'});
const bundle=readInitialPublicationSchemaBundle(made.authority,history.token);
verifyInitialPublicationSchemaBundle(made.authority,history.token,bundle);
const admission=readInitialPublicationAdmission(made.authority,publisher.token,{
  materialFrame,preparedFrame,logicalRequest
});
verifyInitialPublicationAdmission(made.authority,publisher.token,admission);
```

identityOriginalId是**D原件ID**，不是accountId/employeeId/personId：

- author取当前D policy.body.authorIdentityId。
- reviewer取当前D policy.body.reviewerIdentityId；review与Schema check/activate均核不同author的真实观察personId。
- publisher取真实inspectorContext.identity.id。
- history reader取真实declarationContext.identity.id。

四者三轴从真实D目录body读tenantId/siteId/accountId/employeeId/personId/validFrom/validUntil；两个用途可属于同自然人但必须各发不同purpose token。审核是新LOCAL独立观察review，不声称企业认证在场或原D已有发布权。

new policy原文明确只本新LOCAL namespace初次3measured/2linked missing/7uses、有限时窗与LOCAL transport approvalBindingRef=NULL；不授全局免批、NA、更正、复测替换、归约或放行。S material、D inspect、N prepare旧token未升级成新执行权；publisher拿到的是单独新LOCAL publish purpose，formalInspectionSubmit/IAM/global139仍false。

## 固定catalog与真正Schema定义生命周期

`publicationCatalog.json`含17个精确原JSON节点、13条ref边、16个源文件SHA及精确URI/JSON指针索引，覆盖原五角色、domainResponse/native fork、基底native request/response/event和新LOCAL criterion0a角色。只收当前selected闭包，不导入其它613身份。引用通过**外部索引**解析原base与source pointer，没有向旧节点注入`$id`/`$defs`，不改URN const或重写ref。没有新wrapper改wire语义。

`schemaBytes`是该原节点**原JSON值**的具名LOCAL canonical UTF8文本，不假称源文件某段原排版字节；源文件完整原字节另以path+SHA核。exact original node与源文件现值逐个实比。原无$id节点的注册metadata.schemaURI使用原selected contract URI别名，schema对象本身不补$id；`roleContractMapping`明确此本地记录、原URI、exactOriginalNodeUnchanged/globalIssuerAdopted=false。未修改原Schema，不冒正式139 issuer。

另有17个固定LOCAL支持Schema：publication_policy/review/grant/schema_lifecycle等元数据4项，未来writer perCommand13项（pure_intent、command_definition、projection_manifest、current_source、current_guard、native_role_bindings、source_used、native_source_used、transaction_evidence、result_archive、local_receipt、local_snapshot、outbox）。总34个定义record实际由私仓declare出生，含真实metadata UUID、Schema正文/bytes/digest/原路径指针、author person；独立check记录vocabulary与闭包报告；activate按真实前版/CAS从declared→checked→active_LOCAL。

N已有十字段Schema继续从真N读/verify，不另造N registry；S九角色材料Schema同理。这里新的定义注册不是业务实例注册。最初policy/review/grant是明确LOCAL bootstrap元数据，header不会重签成原139/正式DocRef；未来writer要安装这些支持材料须显式保其原件出处与LOCAL metadata语义，不把bootstrap header中NULL内容Schema列冒正式SQL父。

## finite与SchemaMeta分层

`publicationSchema.mjs`是**新具名有限validator副本**，保原unsupported failclosed。相对originalValueSchema只新增`title`字符串annotation支持并使用精确原节点外部resolver；不删title、条件、const，不修改原validator。基底原native request完整实际archive body正控通过，错误实际inspector UUID反例拒绝。所有34定义有限preflight通过。

本地`check`证明固定vocabulary/ref闭包被此有限实现接受，**不证明官方2020-12 meta-schema或标准引擎验证**。report始终standardEngine=false、officialSchemaMetaValidated=false。Schema定义可先激活，但actualBodiesChecked=false/bodyValidationDeferredToWriterCandidate=true；没有未来R/UUID时不能造Shape样例充实际业务正文。

## 后继writer候选正文检查，不注册实例

```js
const report=validateInitialPublicationCandidateBodies(authority,publishToken,admission,{bodies});
verifyInitialPublicationCandidateBodyReport(authority,publishToken,report,bodies);
```

bodies必须恰`catalog.selectedRoles`11项+上述13个perCommand支持角色，共24键；criterionSnapshot值是实际三个完整snapshot正文数组，其余各一完整body。logicalRequest/nativeRequest必须逐值同admission私仓保留原请求。所有实际body按对应精确Schema核，报告包含每body digest/Schema record ID及完整set digest，不存入正文registry，不分配未来身份。report是genuine同权源帧，clone/跨权源/epoch/稿变化拒绝。

该报告明确bodyShapesOnly=true、fullPacketRelationsVerified=false、instancesRegistered=false；不是各body分别绿就证明packet正确。最终writer仍须完整B/T/private/native/R/event/DocRefs/bytes/digest/ID集合/真正R2/M/D源/qualityCAS和同世界关系核。当前未有actual writer完整24键正文正例，本轮只跑精确native实际archive体正控及该API拒缺项/回调反例；不能将此包说成完整packet已实例验收。

## 关门、新reader cycle与历史DAG

```js
setInitialPublicationAccess(control,{readAllowed,issueAllowed}); // Boolean；变化epoch++
advanceInitialPublicationTime(control,observedAt);               // 单调UTC6
renewInitialPublicationSources(control,{
  materialCurrentToken,materialHistoryToken,materialFrame,
  declarationReader,declarationContext,inspectorReader,inspectorContext
}); // 同S/身份/namespace，epoch++，不会自动issue新purpose
```

真实Root gate/S/N/D更换或撤权后，旧闭包不复活。必须先取同Root真正fresh S/D/N并续各自source，显式renew publication authority，再各issue新purpose；后继qualified reader cycle另行捕获**新tokens**。不能把旧35 actual qualified frame、旧Schema frame或本轮合成frame当关门后当前资格。若D时间推进，先显式推进authority时点到真实观察，窗口不可越。

`readInitialPublicationHistoryPolicy`/verify只经新history token→S历史→D历史/P历史/N读门，不调用initial current head；source issue撤回/原物理head后继变化仍可在历史字段权成立时读政策。当前publish必须重新核S current/D inspector/N prepared。撤read拒，恢复不复活旧epoch；缺source/无权不降为absence。该API只给历史政策，不提供业务archive查询或结果owner恢复。

## 同world安装及未闭义务

所有B/T/private/R/event/actual result archive/snapshot/source/guard/rolebindings实例，以及规范input、26插入+inspection一update共27领域mutation、receipt/outbox必须由未来唯一writer在同next world一次出生。authority不提供register input/result、commit或quality version setter。Schema定义源可先active；定义到writer world的镜像/引用与实例可见性仍以实际domain commit为准，不能提前展示未来R。

原请求完整B含key的payloadDigest、T真transportDigest、pureIntent排key/receipt、N requestDigest五字段与result/input bodyDigest等仍需packet层逐层准确核。LOCAL result archive provider不等于641。源码静态pin、有限body检查、本地定义注册、实际loaded/fs图与正式139/SQL各分层；本包没有实际加载23822图或业务提交。

## 实际有限自核

`publication-authority-first.json`35项及first source5cc保留，02/03/04结果另档；最终04为38/38、源起止相同。正例使用明确synthetic S/D/N品牌adapter副本，真实hard-import模块只作DTO/未持有源负例；不造旧owner或真实来源资格。另有真实原节点/文件SHA逐个核、所有固定Schema preflight、基底native实际archive正文验证、未知keyword/错误title拒、namespace防重复、独立审核/精确4purpose、old purpose/clone/跨帧/换key/完整B变化拒、history/current分层、撤读/撤issue、epoch恢复/显式new source cycle续权与expiry等。没有运行23822、prefix或writer。

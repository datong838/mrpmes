# 初次结果发布：复用调查与最小统一边界

本轮只读14个实际模块的公开API/实现，不import运行、不取私有owner、不跑23822或新prefix。精确源码SHA、公开export、行号与原段在`复用证据与精确API.json`。结论仅限所读API：**未找到可直接承接inspection.submitResult的新执行授权、任意角色Schema生命周期、DocRefs及原子发布的generic受保护registry。** 不能把内部publish助手或“已checked_pending”说成实际注册/提交。

## 可复用与不能直接复用

|实际模块|证据行|可复用能力|明确限制|
|---|---:|---|---|
|physicalBirthCodec|30–59|纯canonical UTF8/bytes/SHA、strict JSON、UTC6、freeze|具名LOCAL codec，不是原JSON-v1/旧271摘要规范；没有权限/Schema注册|
|physicalBirthContent|44–57|完整collection等原角色内容规范及校验模式|固定五collection角色/created event，不能拿它登记criterion snapshot或submit结果|
|physicalOriginRegistry|55–71|真实WeakMap owner、declare/check/activate/retire、receipt与历史reader|固定seed handover Schema/五原件/物理purpose，不接submit任意角色|
|physicalBirthExecution|15–46|实际私有context、纯intent、原T/private/native、完整DocRefs/bytes、单次invoke|publish是内部函数；固定record常量/普通采样政策；不是新submit许可|
|physicalBirthPacket|17–58|完整schema/docs proposals、LOCAL archive/provider、receipt/snapshot/event模式|内部publishDoc；phase=allocated，待原工作单元原子安装；不能独立发布|
|physicalBirthUnit|111–125|next world装Schema active_local、docs、definition等后原子替换|private world；不是generic导出，观察setter不构成结果CAS|
|reserveExecution|33–65|每factory上下文隔离、DocRefs与完整packet proposal|仅reserve固定闭包；sourceVerifier不是本包真实S/D/N接口；不能用其回调自证submit资格|
|method source、D、N、S|各自export与生命周期原段|独立自然人观察、明确purpose、同key完整内容、历史/current分层模式|角色白名单各自限定；N仅规范Schema/prepare，S仅material，D仅声明/检查准备。都不授submit执行|
|source4 reconcile|41–59及factory末尾API|真实来源/原head/独立取证历史与current分层|unknown reconcile专用，approval hook工厂与固定角色；不能代submit原值/审批/结果源|
|physicalSchema/originalValueSchema|preflight及validate出口|finite keyword/$ref闭包/format白名单、unsupported failclosed|standardEngine=false；没有官方SchemaMeta、139 issuer或源代码发行证明|

可直接import的generic部分只有纯codec/有限validator等。旧角色registry可借鉴模式，不能直接把旧owner或旧purpose塞入新命令。无需重造第二个N或S registry，也不应再拆出Schema registry、权限registry、DocRef registry三个各自无法同仓证明的小owner。

## 建议唯一新独占目录

建议后继实现目录：

`结果集接续读核/初次结果发布权源/`

一个主模块 `initialPublicationAuthority.mjs` 统一持有**新LOCAL发布政策、独立review、purpose token、该命令支持Schema bundle生命周期和publication admission品牌**。固定catalog/Schema/说明可分文件，私仓/epoch一处。它不持有结果current CAS/world，不提供输入/result独立发布接口。当前本轮仅此方案，没有写上述实现。

### 最小受保护创建ABI（提案）

```js
createInitialPublicationAuthority({
  materialSource, materialCurrentToken, materialHistoryToken, // 真S
  declarationReader, declarationContext,                     // 真D read
  inspectorReader, inspectorContext,                         // 真D inspect，只身份/原材料
  normalizedRegistry,                                        // 真N
  policyStatement, initialPublicationStatement, validUntil
}) // {authority,control,policyOriginal,boundary}
reviewInitialPublicationPolicy(control,{key,reviewerIdentityOriginalId,reason})
issueInitialPublicationPurpose(control,{identityOriginalId,purpose,validUntil})
// -> opaque token + complete new LOCAL grant original
```

所有真品牌由新模块hard import S/D/N官方verify/read核；不收caller verifier或“approved”布尔字段，不把序列化材料恢复owner。D真实作者/审核者身份观察可复用，新review正文明确此次**发布**职责，personId独立；不声称企业登录在场或旧D/N已有该职责。

精确新purpose提议：

- `initial_publication.schema_author`
- `initial_publication.schema_review`
- `initial_result.publish_local`
- `initial_result.read_published_history`

S material-only、D inspect/receive、N prepare token只是材料来源，不自动提升任何一个上述purpose。newpolicy必须明确新LOCAL namespace、初次3measured/2linked missing/7uses、actualInspector与账号分轴、有限UTC合成日历、无NA/更正/复测替换/归约/质量放行。若此bounded LOCAL初次命令使用transport.approvalBindingRef=NULL，必须在此新政策原文独立审核说明；不是借S/D policy、NULL shape或普通handling旧码声称原global免批。

### 单一Schema bundle生命周期（提案）

```js
declareInitialPublicationSchemaBundle(authority,authorToken,{key,expectedVersion})
checkInitialPublicationSchemaBundle(authority,reviewToken,{key,expectedVersion})
activateInitialPublicationSchemaBundle(authority,reviewToken,{key,expectedVersion})
readInitialPublicationSchemaBundle(authority,readToken)
verifyInitialPublicationSchemaBundle(authority,readToken,frame)
```

角色/原节点来自模块固定、可审catalog，不接调用者任意Schema变更命令范围。每次declare生成实际LOCAL Schema registration records，完整正文/UTF8/sha/原path+pointer/ref闭包/author identity；check独立自然人、准确闭包与完整vocabulary admission，留实际check报告；activate同已check schemaDigest/CAS和新政策。旧URI节点逐字保存，任何语义变化必须另新LOCAL `$id`及完整反向引用闭包；不在原URN改定义/只换头常量。

复用N已经实际登记的u22十字段Schema记录，读/verify原注册品牌/版本/正文/字节，不再造另一份N状态权威。S九支持Schema也只作外部真实引用。新bundle至少覆盖：

1. 原selected logical B、transport T、private-execution、native request/response、outer response R及完整event，原常量和ref闭包准确；private-execution不是旧transactionEvidence。
2. 新LOCAL criterion_snapshot 0a55138e…、冻结纯intent（不含key/receipt）、新命令policy/definition、projection manifest、current source/guard/native rolebindings。
3. sourceUsed/nativeSourceUsed/transaction evidence、实际LOCAL result archive/provider、receipt/snapshot/outbox及领域event的完整支持正文Schema。

需要区分**原exact contract URI与本地注册记录**。逐字设计Schema可被本地record引用，metadata注明newLOCAL registration/design-copy/globalIssued=false；不得称原139 issuer已发行。如果使用新wrapper URI，则wire仍按原role const，注册关系必须明列selectedContractUri/localWrapperUri及实际投影差额；不能把wrapper新URI硬说成原wire requestSchemaUri。凡原完整provider要求未物化的部分保正式兼容false，不靠只换SchemaRevision UUID蒙混。

### 当前发布材料与历史凭据（提案）

```js
readInitialPublicationAdmission(authority,publishToken,{
  materialFrame,preparedFrame,logicalRequest
}) // genuine opaque admission frame; no future input/result IDs
verifyInitialPublicationAdmission(authority,publishToken,frame)
renewInitialPublicationSources(control,{ /* exact same source identities/purposes */ })
setInitialPublicationAccess(control,{readAllowed,issueAllowed})
advanceInitialPublicationTime(control,observedAt)
```

每public current入口核新token/当前policy/epoch/时窗；S.verifyInitialSubmitMaterial、D原grant和身份、N.prepare数据/Schema分别真核；F/P全部父链仍由S真实受保护reader核。当前trusted retained tuple不扩成未证明的跨reader统一owner品牌。N准备品牌不构成inspection CAS；S空历史只该新namespace。source观察不能变成第二current质量权威。

历史目的必须单独：新read-token→S历史目的/D历史目的→P实际历史原件→N读门；不能为读取已发布包再要求initial current head、执行权限或重新出站F/P当前头。发布后/pending期间，历史归档仍按其自身当前字段权核，不进入writer当前head/readGate再回来源的递归DAG。失权抛拒，owner不可达不降为not_found；unknown只同原key核读，不公开未来R或另建owner恢复。

## 与未来唯一writer的同world边界

新authority只发布政策/Schema元数据与当次admission，不能单独创建规范input/result。真正writer在私有唯一world中：

1. 捕获并核S/D/N当前材料、新执行admission、新bundle、确认epoch与quality before/CAS；完整原请求/依据私有冻结。
2. 在writer candidate内分配规范input、resultSet/观察/桥/choice、receipt/event/snapshot/archive/outbox身份；调用纯v2投影并与私有原请求same，单次native投影/执行。
3. B/T/private/native/manifest/source/guard/rolebindings、完整R/event及各DocRefs的Schema/body/bytes/digest先作为pending proposals。所有请求/实际父元组/hash/集合与whole candidate重核，不把codec多个视图各自合法当一致。
4. 26插入+inspection更新共27领域mutation，以及规范input、所有支持docs/Schema、receipt/event/archive/snapshot/outbox在同一next world一次安装；Schema/definition只在实际domain成功同世界成为active。失败不能留下孤立规范input、future R或已消费批准。Schema定义生命周期可先做，实例正文/结果事实不能先独立发布。
5. 首await后及final替换前再核真实source/token/确认/quality CAS，不缓存跨事件资格。最后world swap无外部callback/await；只有该writer拥有当前qualityCAS，S初始row_version不更新。

actual result snapshot provider使用新具名LOCAL archive语义，完整R.effectReceipt精确指它；不等于641。event全局sequence与inspectionVersion分开。publication authority本身不预分配这些业务ID，不调e90观察setter模拟CAS，不把prepared data变成submission input。

## 检查器、SchemaMeta与源码注册分层

- **有限执行**：现有validator明确finite/standardEngine=false，带keyword/format白名单和ref closure；应保原unsupported failclosed，不静默删title/条件/const来取绿。某annotation若新profile确切支持，须新实现/原文/pins明确，不改原源节点。
- **SchemaMeta**：所读API没有官方2020-12 meta-schema验证/完整标准引擎采用记录；Schema lifecycle check事件存在不等于SchemaMeta已过。新check报告须分别记 dialect、vocabulary admitted、finite actual-body validations、standardMetaValidated及标准实现/pins（未做false）。
- **角色注册**：完整Schema record+declare/check/activate、实例DocRefs与body/schema/digest互指，是实际LOCAL注册事实；不因拥有原URN或metadata.state就获得原provider正式资格。
- **源码注册/加载证据**：原path/SHA/ref闭包和执行模块/codec/validator实际loaded/fs图、选用profile/算法与check报告分别登记；本轮静态源码pin不是实际加载/运行注册。不得以抄源码或复制Schema代完成139/global sourceGuard采用。
- **业务提交/SQL**：只有未来同world实际writer发布与正确reader能证明该LOCAL业务事实；与SQL/FK执行、全161/正式139/企业IAM/质量放行分开，未做仍false。

此方案统一一处新publication私仓，复用既有S/D/N而不提升旧职责，也不复制新N/S权威；没有拆出多个泛型DTO registry来互相自证。

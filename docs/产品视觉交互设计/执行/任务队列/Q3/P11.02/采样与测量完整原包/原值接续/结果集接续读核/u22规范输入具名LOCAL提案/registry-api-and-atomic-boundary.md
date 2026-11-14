# 新 LOCAL Schema 私仓与规范输入准备层

`normalizedInputRegistry.mjs` 实现两件事：可独立登记的 **Schema/授权支持原件生命周期**，以及不能独立发布的 **规范输入prepared数据**。它没有 `register/commit/publish submissionInput` 接口。当前新增层不是完整规范submit producer，也没有让主线纯提案变成已登记292事实。

## 实际身份来源与新职责

模块静态import官方 `resultDeclarationSource.mjs`，内部实际调用 readResultDeclarationContext、verifyResultDeclarationContext、readResultDeclarationDirectory；不接verifier callback或caller自证身份DTO。初始与每次操作都先核真实frame品牌，再读身份/范围字段。克隆/跨reader frame不能代入。

构造需要同一D policy、tenant/site/inspection/attempt下的真实 `inspect_result_draft` 与 `read_result_declarations` 两用途reader/context。当前写/准备通过inspect当次current physical；历史Schema/prepared读取只用read_result_declarations的历史父，不因当前head推进而重造旧资料。

D原policy只授read/declare/inspect，**不继承规范Schema职责**。本私仓另实际出生新LOCAL policy原件，正文列独立author/reviewer、preparer/reader、有限时窗和四个新用途，并保存原授权说明；审核API另形成新LOCAL审核原文和支持回执。审核后才可发行 normalized_schema.author/review 私有能力。

author/reviewer只复用D真实目录中原policy对应的身份观察；既有D作者身份本身不是新grant。新授予为明确LOCAL bootstrap管理控制，审核核不同**观察自然人**，不是只比账号或UUID。此层不证明企业IAM或审核人真实登录/在场，boundary明确humanLoginOrPresenceVerified=false、enterpriseIAM=false；不能反称D过去已授这些用途。不得用任意body/用户名/账号代目录观察。

## ABI：Schema可以先做

```js
const created = createNormalizedInputRegistry({
  inspectorReader,
  inspectorContext: D.readResultDeclarationContext(inspectorReader, 'inspect_result_draft'),
  declarationReader,
  declarationContext: D.readResultDeclarationContext(declarationReader, 'read_result_declarations'),
  policyStatement, // 必填、非空白：明确新增LOCAL Schema/prepare-only授权原文
  validUntil      // 实际有限UTC6，不超过D policy时窗
});
const {registry, control} = created;
reviewNormalizedRegistryPolicy(control, {
  key, reviewerIdentityOriginalId, reason // 原D目录中的指定观察人，非空白审核原文
});
const author = issueNormalizedSchemaActor(control, {
  identityOriginalId: authorIdentityOriginalId,
  purpose: 'normalized_schema.author', validUntil
}).actor;
const reviewer = issueNormalizedSchemaActor(control, {
  identityOriginalId: reviewerIdentityOriginalId,
  purpose: 'normalized_schema.review', validUntil
}).actor;
transitionNormalizedInputSchema(registry, author,
  {key: declareKey, action:'declare', expectedVersion:'0'});
transitionNormalizedInputSchema(registry, reviewer,
  {key: checkKey, action:'check', expectedVersion:'1'});
transitionNormalizedInputSchema(registry, reviewer,
  {key: activateKey, action:'activate', expectedVersion:'2'});
const frame = readNormalizedInputSchema(registry);
verifyNormalizedInputSchema(registry, frame);
```

Schema record实际生成独立LOCAL id、原Schema全文、canonical bytes/digest与原URI，事件有各自支持回执、actor身份观察、政策/审核父和真实Schema CAS。check实际检查新十字段Schema的有限词汇支持；activate要求独立观察自然人。历史数组用副本，不冻结私仓后续追加。旧Schema/codec/D源不改、不占原URN、不冒global139登记。

Schema声明可先于292/resultSet事务，是本层已实现能力。新LOCAL政策/Schema支持文档的id/receipt是这类原件身份，**不是未来quality_input_evidence_revision或submit receipt**。

## ABI：规范输入只有prepared

```js
const token = prepareNormalizedInput(registry, {
  key: nativeRequest.idempotencyKey,
  nativeRequest, profileCode, wireVersion, commandCode
});
const historyFrame = readPreparedNormalizedInput(registry, token);
verifyPreparedNormalizedInput(registry, historyFrame); // 当前历史目的仍必核
const preparationFrame = validatePreparedNormalizedInput(registry, token);
verifyPreparedNormalizedInput(registry, preparationFrame); // 重新核当前inspect准备目的
```

prepare要求实际活动Schema、新LOCAL政策已审核、真实当次D inspector及其employee等于payload.actualInspectorId、真实inspection父一致。完整十字段/全部native前像沿已固定codec再核。key必须等于native原key；同key同完整body与native摘要返回**同一私有token对象**，不同完整body拒，原候选不替换。token没有UUID/字段；复制JSON不能恢复。

prepared frame有body、完整LOCAL编码、nativeRequest/摘要前像、实际Schema/政策/审核父和当次读取purpose，但没有inputRevisionId、submissionReceipt或resultId。`preparedDataOnly/noInputIdentityYet/noSubmissionReceiptYet`明确为true。read是历史资料可读，不等validate的当前准备条件；**两者都不授submit或writer效力**。未来writer不能只看read frame的成功就当作写许可。

每次read/verify重新核D当前token/epoch/purpose/policy/read条件；不缓存资格。当前head改变会使原inspect context失效，须明确重新读取实际context；历史read分开，不默认当前head或未来结果可用。撤权恢复后旧D token不复活。

只可用真实新Dreader/frame显式更新本私仓来源：

* `renewNormalizedRegistryReadSource(control,{reader,context})`：仅历史read目的、同原D policy/根/观察身份。
* `renewNormalizedRegistryInspectorSource(control,{reader,context})`：真实inspect目的，历史read先仍须可用；不会授新的submit职责。

D epoch变化后旧 normalized Schema actor也拒，需显式新发。换成另一source/identity、普通DTO或callback不能renew。prepared正文作为不可变数据可在实际新资格下再核；这不复活旧grant，更不证明未来命令已执行。

## 未来唯一出生：必须在实际submit writer同事务

下列是后继接口义务，**此轮没有实现**：

1. 真正submit工作单元取得专用执行职责、完整当前源/候选/选择/批准与inspection CAS；本层inspect_result_draft和新normalized policy均不能代替。
2. writer从同私有registry读取/validate/verify准备数据与真实Schema原件，核完整规范body/native摘要及实际caller/key；每个await后及最终同帧CAS前重核所有当前资格，不能用caller提供的`committed:true`或receipt DTO自证。
3. **由writer事务**暂分配规范input UUID、其真实submit receipt UUID、resultSet/observation/link/origin/choice等ID；构造292完整行和规范input/body docs/Schema父，source_key从本真实receipt UUID有界形成。prepared token从不提前持有这些未来ID。
4. 同一个实际world候选内安装规范input、resultSet及完整领域写集、真实inspection CAS、实际批准使用、完整R/event/snapshot/outbox；最后一次无外部回调原子替换才形成出生事实。失败不得留下一个独立“已登记input”。
5. actual norm input原件与receipt应从writer世界的实际已提交记录读取，不从本私仓prepare Map解释成已注册。需要同事务能力时应新具名writer接合，不新增任意外部callback“通知已commit”后补登记的双仓伪原子接口。
6. 提交回执未知仍保实际Root owner/原key查询；本层同key prepared幂等不表示命令成功，not_found不授权另生input/重发业务事实。

因此当前 `normalizedInputCreated/submissionReceiptCreated/resultSetSubmitted/inspectionSubmitAllowed/qualityReleaseAllowed/atomicWriterAPIProvided`全部false。规范input原件登记/read已提交事实是尚未实现的部分，不能因Schema激活或prepared读核通过签收。

## 自核与实际运行界限

已实际syntax/import，并用官方D导出拒绝普通DTO与多余callback自证。`registry-02.json` 26/26：其余正例用精确registry源码配**明确synthetic D私有token/context夹具**，检查新政策审核、独立Schema生命周期、私仓隔离、clone拒绝、同key幂等/改body拒、历史/当前准备分层、撤权及显式恢复、空白授权拒等。原24/24首点及源码也保留。

这些不是session23822真实D正例接合，不恢复归档owner，不运行新prefix/HTTP，不分配主线UUID。真实D/Schema运行接合由主线另以活源实际调用并留证；当前公开档案只作数据样本，不能当作D品牌context。

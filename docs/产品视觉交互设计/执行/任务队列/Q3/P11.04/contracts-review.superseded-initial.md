> 已撤回的初审证据：其中小数正则判断错误；current继承链未充分阅读。以 contracts-review.md 与 current-selection-chain.json 为准。保留原文以追溯纠正。

# P11.04 三身份完整合同读源审查

2026-10-27。审查范围仅 QLT03 createDraft / reviseDraft / registerNonconformance。原合同只读；本报告不是运行准入或独立业务验收。

## 准确版本和可复现提取

- 516 `domainReview516/主代理集中合并/213准确采用及全613身份候选516.json` entries99..101：三个原 Unit/AV/command，interactive_main，newSubmissionAllowed=true，runtimePermissionIssued=false；保留 inherited base515 定位。
- native489 `597变体1791未来139精确角色候选选版.json` roleRoutes99..101：request/response/event 三角色，sourceGuardAndBodyAdoptionComplete=false，不能写成发行服务。
- `envelope428/contracts/592-five-role-and-domain-result.bundle.schema.json`：每 AV 的 logical / transport / execution / response / event，另 domain-response 展开到实际 nativeResponse。
- `schema-catalog.json` 包含上述18个外层根和 native489 六个 B/R 根，共29资源。registry 以原 `$id` 注册；只省略未触及 `$defs`，保留的节点与所有 `$ref` 原样未改。sources 每项含完整文件SHA、原指针及被保留子指针。`build-catalog.py` 可重新生成。
- 已逐资源核源SHA、保留节点与原节点相等，51个保留引用均可解析。`catalog-verification.json`记录机器核查限定，非业务守卫验收。
- 三业务 payload 与完整 nativeResponse 原节点另在 `contracts-field-mapping.json`，避免只看内层业务result而漏回执/affectedObjects。

## B、R及五角色边界

592 logical 固定 `mes.logical-replay.design.428.1`、准确AV/command、business、idempotencyKey。business 精确引用 operations437-business.1 请求，必有 tenantId/actorId/entryCode/profileCode/wireVersion、businessDate/reason/payload 和 captureDependentProofsAllowed=false。不得将 native489 顶层请求塞入 logical.business。

transport 包装逻辑请求；execution 带实际执行上下文；event 引用实际领域结果。五角色是不同职责，不应将 transport/execution/event各绘成一次新的业务提交。三 logical/response、transport/execution/event 的准确固定常量均已包含在目录。

592 外层 R 固定 completed、完整 receipt 及 result。receipt 包含 receiptId、commandCode、原idempotencyKey、requestSchemaVersion/RevisionId/Uri、requestDigest、六位小数UTC completedAt、replayed、commandOutcome=posted。其 result 是 boundary509 后缀 domain-response，并非裸 native489 R；里面还有tenant/actor、sourceUsed、native137RoleBindings、effectReceipt。`result.nativeResult` 必有 schemaVersion/command/profile、nativeResponse、sourceUsed、effectDecision=allowed_domain_effect、diagnostic=null。

实际业务结果路径为 `/result/nativeResult/nativeResponse/result`。nativeResponse 还必须保 status、完整receipt，receipt含resultKind、affectedObjects完整数组以及每对象版本字符串。R中false/null/空数组均不可省略或擅补其它值。

## 三动作字段及状态

|动作|完整业务payload必需项|实际结果|
|---|---|---|
|createDraft|lot、inspection各id/expectedVersion；defectCode、affectedQuantity(value/uomId)、evidenceRevisionIds、description、draftPolicyRevisionId|draftId、draftVersion、state=draft；内层receipt.resultKind=draft|
|reviseDraft|以上全部；另draft(id/expectedVersion)、contentDigest|同一草稿真实新版本，state=draft；resultKind=draft|
|registerNonconformance|draft(id/expectedVersion)、contentDigest、validationReportId|nonconformanceId、state=open、sourceDraftId、lineMappings、hasMore；hasMore=true必带nextCursor；resultKind=recorded|

所有 expectedVersion / draftVersion / affectedObjects.version / lineMappings.version 均为1..9223372036854775807的精确十进制字符串，不能用Number。量为字符串，最多14整数位/6小数位，领域必须严格大于0且单位兼容；原Schema双反斜杠正则差异须保留，不能静默修原合同（见下）。证据1..500项，必须是受权完成上传的文档修订；字符串描述/原因均保 Unicode 内容，不裁剪用户原文。source UUID与shape通过不是资格通过。

## 源资格、CAS与不可伪造项

编制须具名实际父批次和检验原件、原版本/当前许可、单位与缺陷代码、原文件修订、实际本域草稿政策。修改必须同一个draft id及其当前 expectedVersion，lot/inspection也分别核当前原版；先读后写，CAS冲突不隐式覆盖。以独立已有已批T、完整校验/依赖/批准原件来登记；本包新建稿不可因点击登记凭空获得批准。新稿和T必须不同身份、不同事实历史。

原失败检验持续不通过；新建/修订只产生draft，登记只产生open不符合来源。三动作均不处置批准、不恢复库存量、不生成放行、不改原检验判定。应保独立已批T的来源、报告和实际批准证据；不得用一个UUID、布尔approved或另fixture绑定代真实来源。captureDependentProofsAllowed=false，因此不能捕获依赖时新造批准/证据补洞。

unknown 保原command/key及完整B，在原键只读查询；回执未找到仍unknown。明确收到实际原R才恢复本地头，不能换键重提、重放旧归档R伪装本会话新事实。回执查看需要当前读权，撤权应遮蔽而非删除历史；当前头和固定历史分开。

## 保留的源差异

1. native489 register nativeRequest.payload 必需 dependencySnapshotId；592 logical.business所引用operations437 register payload没有此字段且additionalProperties=false。必须按角色精确编码，不互相加字段。native489 nativeRequest还有可选approvalRef/dependencySnapshotId，而业务B没有它们。
2. 三动作 roleRoutes 均 sourceGuardAndBodyAdoptionComplete=false；516运行权限也false。Schema合格不代表正式入口已发版或来源已被服务采用。
3. affectedQuantity.value 原pattern含双反斜杠：原引擎会接受整数如600，普通小数600.123456不匹配；不得改原pattern后仍称原Schema通过。UI可保精确小数输入并明确显示原合同阻断，或另提差异，由主负责人处理。
4. 592 response只定义completed/posted成功体，不能向它硬塞blocked/unknown。阻断、过期、并发、撤权、unknown是本地流程/查询状态，未产生该成功R；不应制造假完成R。
5. 当前机器目录只核结构引用和原节点，无实际来源资格/SQL/运行准入证明。独立有界合成例可据合同实现，但必须持续标明合成、来源与未验范围。

## 验证器建议

现有 `configurationGovernance/schemaCheck.js` 明示有限shape checker，无 `$ref`处理，不可直接称完整Schema验证器。可以仅调用其展开后有限shape检查并明确限定；完整验证应使用 Draft202012Validator + FormatChecker 或 AJV2020，并按目录registry注册原$id，拒绝未解析ref。宿主python3本轮未装jsonschema/referencing，未擅装依赖。验证器可用性由负责人沿现有bundled runtime定位。

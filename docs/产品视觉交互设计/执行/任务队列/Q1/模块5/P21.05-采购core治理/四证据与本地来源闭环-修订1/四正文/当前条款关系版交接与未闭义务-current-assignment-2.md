# 四正文当前条款关系版交接（未闭源）

本轮交付是可执行的61表原行/完整FK/当前条款消费者。当前输入真实不完整，不交零gap正常授权正控，不生产新的四原件、不称bootstrap/完整collector/最终writer已闭。

新版bodyRevision为`PurchaseAuthorEvidenceBodies.current-assignment.local.2`。四个schemaCode仍沿R2的local.1家族；完整Schema文档各有新的`:current-assignment.2` URI、不同正文摘要。必须由主store为这些新文另分实际Schema UUID，不能复用59阶段Schema UUID或重签旧key/R。

## 实际文件和API

新实现仅在`交互原型/src/domains/configurationGovernance/corePurchaseEvidenceBodies.js`。导出：

- `inspectPurchaseEvidenceBody(schemaCode, body)`：返回status、shapeValid、semanticConsistent、issues、gaps及derived。status分rejected/incomplete/content_consistent；发行必须同时核结构、语义和gaps为空，不能只取semanticConsistent。
- `PURCHASE_EVIDENCE_SCHEMA_DOCUMENTS[原四schemaCode]`：含真实$schema/$id的完整新版文档，供实际登记。`PURCHASE_EVIDENCE_SCHEMAS`只供内部有限shape，不含meta关键词。
- `PURCHASE_EVIDENCE_BODY_REVISION`、`PURCHASE_EVIDENCE_TABLES`（61）、`PURCHASE_EVIDENCE_IAM_TABLES`（9物理表）、`PURCHASE_AUTHORIZATION_SEMANTIC_SET_CODES`（原416的7语义集），三种计数不混淆。
- `PURCHASE_EVIDENCE_INCREMENTAL_DEFINITIONS`及`decodePurchaseEvidenceIncrementalRow(envelope)`：761/773各18原列、原type/nullability/精确CHECK的增量解码。原58 catalog/decoder与原161不改；business_partner仍为此前原表13的增量。

`create-current-assignment-observation-case.mjs`导出`createRegisteredPurchaseEvidenceObservationCase({roleRegistry, allocateId, registeredAt})`。实际调用可信r的14Schema/2command注册，保精确R2字节；返回context、observeEvidenceBodies(frame)、captureEvidenceBodies(frame)、inspectSourceRegistration()。

observe只回四正文输入与逐项检查，不授资格。capture仍严格拒绝未闭的来源。现在相同case观测到CurrentSource/引用/写计划为incomplete，authorization因旧派任根错而rejected，不能发行。新factory不接受public frame上传来源行/批准/complete；它从保留的私有旧case取证并暴露问题，没有把999改成未来批准或历史成功。

## 773与当前头真实关系

原773 access_assignment_revision有18列：id、tenant_id、created_at、created_by、assignment_id、user_id、role_id、revision_no、previous_revision_id、scope_revision_id、validity_mode、valid_from、valid_until、source_authority_revision_id、draft_revision_id、approval_binding_id、approval_id、receipt_id。NULL只允许previous_revision_id/valid_until，finite窗及自环遵原CHECK。增量全定义与原model逐项相等。

766是稳定assignment身份及原初条款。766(tenant,assignment_control_id,id)指760(tenant,id,assignment_id)，所以control.assignment_id必须等766.id，绝非user_role_id。

760.current_assignment_revision_id指773，并强同assignment。消费者另核773.assignment/user/role完整元组等766，不把766重贴成revision。当前有效窗和当前scope取773；766旧窗过期不否定合法新条款，766旧窗有效也不能掩盖773到期。role scope与773 scope分别解释后求交；未知selector仍缺源。

必要current_event_id指原761 access_authority_event，故把它也纳入实际同帧源，不强守60。761包含18列和完整pending/active/版本/前链/批准分支CHECK；initialize只能pending，不可直接active。当前五控制仍无真实事件父，不能省略或拿一个999作五个头。

## 同帧完整FK程序

程序逐行读取原table.definition.foreign_keys。已捕获目标即逐完整列元组匹配，不只查id；UUID语义小写相等，BIGINT/精确numeric规范值比较，原nullable/MATCH SIMPLE或FULL区别保留。原列闭合/type/nullability先解码；未知CHECK/未实现MATCH不放行。源真有SQL NULL才按MATCH规则跳过，不能用漏列/空对象代NULL。

localRegistrations的14/2只经显式runtime载体匹配，不伪SQL行。无捕获的目标留完整formal外父列表；必要当前岗位父缺失另有blocking gap。已捕获范围内的creator/role/user_role/doc/draft/approval/receipt/policy definition等缺元组都是真gap，不因“尚无DB”免核。

当前31行/61集合的实测父缺共46项（精确输入与foreignKey.values见关系核查JSON），按目标汇总如下：

- access_assignment_revision：1
- access_authority_control：1
- access_authority_event：7
- access_role_assignment：1
- approval_command_binding：1
- business_rule_definition：1
- command_receipt：3
- contract_schema_revision：1
- document_revision：7
- domain_draft_revision：1
- permission：1
- position：2
- role：3
- user_account：14
- user_role：2

不得以这些计数替全源证明。它们反映当前旧fixture的真实错误：created_by=999无账号、派任根/当前条款错接、role/user_role/permission缺原根、role版非NULL的doc/draft/approval/receipt父未生产、policy definition缺失等。后续须可信bootstrap实际生产、保存并读回；本子包不构造已批准假史来填洞。

## 416现代授权尚未闭合

9个物理表不等于memberships/policies/denies/delegations/emergency_grants/object_acls/organization七个语义集合。七组必须有受准queryDefinition、精确参数/readView、真实全部行/行键、去重、终页、水位与围栏；未查询的代理/紧急/ACL/组织不能当NA。当前正文接口未接这些受控查询，因此逐组给缺口。

现代policy正文须由body_schema_revision_id/body_document_revision_id/body_digest三元组加载access-policy-body.2。原action_code是历史单入口；scope_schema只是受准结构。旧59 case的PurchaseAuthorFieldScope.local.1只是本地/旧布局观察资料，不作为现代授权。authorization.derived.decision固定反映当前不完整，不因normal路径找到allow就授准入；部分字段deny反例修复保留。

根将集中裁定authority-owner-inception.1及受准bootstrap/七语义查询/现代policy真实正文。当前缺的是具体权源和原件，不是“没有企业部署”。两自然人所有者/外部信任descriptor/独立批准不得由本case自动冒造。

## 14/2载体与NUL

localRegistrations仍封闭为schemaCode、同frame、registryId、registeredAt、14份schemaDocumentBytes/code/digest/实际UUID及2command的实际IDs/五roles。consumer实际parse/canonical/SHA并与固定20resource/R2身份匹配；同帧、成员恰一、注册时点不未来独立核。

原create/revise logical的`/properties/idempotencyKey/not/pattern`、两response的`/properties/receipt/properties/idempotencyKey/not/pattern`在解析后是真U+0000。它们可在本地runtime Map按原字节登记，不能伪为161 JSONB。physical161SchemaMirrorCompatible及4指针由程序计算，不收caller免核flag。原R2/原SHA不改，两个body/line可表示源行保原24规范摘要，不能把编译metadata冒成新原件。

## 历史、安全点与复跑

`59源阶段只读历史-fd30/`保存21个阶段文件及fd30源码原字节，原4格式Schema文件也留在原名。此前54有限核、四体零gap/issued/read等只属于旧阶段运行，不作本版完整授权通过结论。已发现的法人停用、4个独立复合父/部分deny、未来登记及assignment模型接缝首证都保留；本次新关系程序纠正后只报当前实际范围。

新版28断言验证：61/9/7分责、完整新Schema、缺父拒捕获、773原列/type/nullability/自环/窗、761禁止initialize-active、766不能冒773、读取773窗口及完整user/role父、全局765/762复合元组独立核。探针里的773/761只为缺源结构反例，不是已发行批准/回执或真实历史。

在项目根运行：

```sh
/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node 'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/四证据与本地来源闭环-修订1/四正文/verify-current-assignment-source.mjs' --check
/tmp/mrpmes-q1-jsonschema-01a17d97/venv/bin/python 'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/四证据与本地来源闭环-修订1/四正文/verify-current-schema-documents.py' --check
```

标准引擎只证明新四正文闭合shape；程序28核只证明已列来源/关系判据。新严格capture没有发行四原件，无最终T/E/R/event/221/641/847/outbox写者、无UI/正式DB业务效果。typed后置装配无环约定继续：先真实发行四原件，再由受控writer从冻结plan/真实refs/实际登记/最终时点装完整五角色与物理行；不在plan内嵌指向自身DocRef摘要的最终E。

至此封当前源码/Schema/来源pin及未闭义务，待主线程独审/真实bootstrap后续，不继续写或自行造源。

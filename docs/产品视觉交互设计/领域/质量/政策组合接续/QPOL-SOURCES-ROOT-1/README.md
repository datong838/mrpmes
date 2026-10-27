最终第四修：A32原15＋194＋时窗11独立全绿，九命令/13相关文件前后稳定，见[A32微秒与时区返修说明](A32微秒与时区返修说明.md)。Reader d231fc98、Codec30419c23为最终截点；原包/参数算法/Schema/profile不变，sources全只读。当前作者入口verify-fourth-sources.mjs、verify-fourth-calendar.mjs、verify-fourth-roots.mjs、verify-fourth-cohort.mjs及verify-microsecond-time.mjs。仍仅合成author前置与作者第一段，lifecycle false。下方此前结论及等待文字均为保留历史截点。

最新限定结论：A32第三修原15＋完整194独立全绿，五源SHA稳定；根原2必要集合及两族smoke全绿，已有限采纳本地合成author前置来源。见[独立证据与采纳边界](A32完整执行原包与原结果返修说明.md#独立复验与根有限采纳)。source已全只读，author可用、lifecycle false保持；不称企业签发/289/材料五动作验收。下方各轮等待文字均为保留的历史截点。

当前第三修冻结：见[A32完整执行原包与原结果返修说明](A32完整执行原包与原结果返修说明.md)。仅reader更新为fdc91401；来源包/Codec/原Schema/签profile不变。A原194由作者原断言复跑全绿，原15/根2/40/31/21分列全绿，等待A同组独立复验。当前作者入口verify-third-sources.mjs、verify-third-calendar.mjs、verify-third-roots.mjs、verify-third-cohort.mjs；历史截点与红/绿均保。

当前二次返修冻结：见[A32审批根与必要集合返修说明](A32审批根与必要集合返修说明.md)。原A15、根2、作者40/31及新21均由作者复跑通过，等A独立复验；当前有限入口为verify-sources-final.mjs、verify-a32-repair-final.mjs、verify-approval-roots.mjs。下方首轮/首修保历史截点，不能代当前独立结论。

当前A32返修稿：见[A32首正式返修说明](A32首正式返修说明.md)。原12作者复跑、原40和新31均通过；等待A独立复验，不冒独立结论。当前reader同时返回evidenceDetails与authorActorObservation。原40脚本/原输出保留，当前可复跑核查用verify-sources-current.mjs和verify-a32-repair.mjs。

# QPOL-SOURCES-ROOT-1｜两族完整 v3 作者前置来源

状态：2026-10-27，作者可测交稿。仅新增本目录与 `交互原型/src/domains/qualityPolicyMaterials/sources/`；原7提案、Schema、model161、选择516/517及旧稿/回执不改。根已具体采纳 ROOT-QPOL-V3-ADOPT-1。独立审及根整合另记，作者40/40不代A32验收。

本包是实际生成、可重复验证的**独立合成前置原件**：34表210条完整原行、41份原内容，根签包、两族issuer签profile、公钥包外许可、各自独立采纳与前置信任登记的原申请/审批/执行/转换/永久claim/回执。没有真实企业凭据，没有运行公共服务/SQL。所有前置工作流明确 `local_offline_simulated_prerequisite_history`，不冒旧已交cutting、stage fixture或待审质量稿的办理结果。

## 立即可用的 reader

入口 `src/domains/qualityPolicyMaterials/sources/sourceReader.js`：

```js
const r = await readQualityPolicySources({
  family: 'qualityObligation', // 或qualityExemptionScope
  purpose: 'author_v3',       // 审计可用source_audit
  now: '2026-10-27T02:00:00Z',
  canRead: true               // 由实际源拥有者的当前权限给，不采信上传副本
});
```

返回 `ok | denied | incomplete`。ok只证明本包前置原件可读且本地核查通过，两个标志分责：

- `authorSourcesComplete=true`：可据真实 definition/current CAS、独立固定adoption/profile/engine及Scope/evidence编制新v3；不表示材料校验已passed。
- `lifecycleSourcesComplete=false`：本族POLICY-NATIVE-MATERIALIZATION-CHECK.1准确target四Schema/真正实现、完整材料collector和独立治理政策289原生来源未建立；材料五动作/转换不能借本包已准状态放行。

有权结果提供完整 `createRequest`、`definition`（raw row_version及version读取别名）、`adoption`/`profile`完整原行、`engine{id,revision,body}`、`scope`材料模板、`scopeAuthorization`单独授权、`evidence`、`schemaPins`、本地作者 `commandRevisions`、原`rows`、sourceManifest、真实可选项。`schemaPins.createDraft|reviseDraft.request|response|event`每项均有原路径、pointer、SHA、asset和实际登记 `schemaRevisionId`。新作者R的业务 `schemaRevisionId`应取本次**request Schema**登记ID，不能取response Schema ID。

`SOURCE_CASES`是明确合成的完整create模板，不含未来draft/revision/native；来源资格仍须reader核当前许可，不因可import模板就准入。`SOURCE_PACKAGE_LOCATOR`给稳定定位。`verifySourcePackage(candidate,{now,expectedAuthority?})`供只读审查：包外根仍核代码固定摘要；不能传新自签根绕过。

无读权不返回rows/template/正文。source_reader无写/签发接口；真实UI的当前权限由源owner私有会话负责。read只读原件，不生成资格。两族任何必要角色错误均incomplete，未知不当空。module文件公有的静态合成包不是企业受限数据，不能类推为真实文件下载授权。

## Scope授权和全部输入分支

Scope保持291单legalEntityId，非292数组。模板2026-11-01拟生效，晚于实际执行时点仍合法。授权上限来自已签Scope原文档，不能从模板猜：

- 本案仅一个legalEntity和一个具名site；site=NULL会扩大到全主体，不授权。
- item/spec/partner目前无具名对象，明确授权这些维为NULL（不限）；不得把空options当有权读取任意非NULL对象。
- operation允许已明示不限的NULL，或本案实际完整operation_type包装工序。uom有实际完整mass/6位记录；因此Obligation explicit_operation_types和Exemption正数量+真实UOM都有真实源可选。
- 材料窗口授权2026-10-27T00:00:00.000000Z至2028-10-27T00:00:00.000000Z，当前不授open ended；可选合法未来子窗口。它与root/key/profile当前执行许可窗完全分开，不加startsAt<=now。
- Exemption主模板until_consumed/seconds=NULL；fixed_deadline+正秒数、两种basisRevocationEffect均保原Schema及真实来源。不得回填历史已签发origin。

证据是明确合成的公司/政策材料，不假扮客户或法规真实原件。若新增具体客户、法规或其它非NULL业务对象，应另建立真实完整合成原件和授权/引用角色；不能只改authorityKind或填任意UUID。

## 原件和原合同的对应

两族使用新独立definition；本族请求/adoption/profile/engine同根，旧candidate仍由ruleDrafts保原头/body/receipt。前置独立采纳先已发生于2026-10-24，新待审材料尚未出生。本包domain_draft仅前置信任/采纳申请，无quality_obligation_policy或quality_exemption_scope_policy稿；唯一business_rule_revision是显式包外历史前置根政策，不是未来材料native。

前置原申请和最终执行B按准确native489 selected原Schema建立，生成器同时核原B pin的原文件SHA与pointer正文；原完整执行R按准确response Schema保存。`flows[*]`归档原申请定位、执行原B、完整原R、原workflow与事件末摘要；原R只看真实本次提交版。前置离线记录器不宣称正式命令dispatcher、五动作服务已运行。

- adoption发布的原definition观察1→当前2、指针→本adoption；draft3→4、binding1→2。definition从原已准正文取，正式执行B不加伪definition字段；本地执行frame另保观察版。
- register_key/profile实际formal subject指trust execution；result subject指新key/profile。current161 business_subject是6列 `subject_kind/object_id`，不造历史槽列。
- 信任登记原R的affectedObjects恰draft/binding；新control出生1在result，不能列为修改旧control。固定key/profile/adoption/execution/conversion/claim没有伪业务CAS。
- 原件的转换/claim、binding消费、source稿/修订、report/dependency、instance/steps、原receipt全部同父FK，非只有ID形状或approved布尔。前置稿为header材料无domain_draft_line，lineMappings为空，原R lineMappingDigest明确按实际空映射集合计算，不造不存在的行映射。
- 员工/部门原行完整；user_account.employee_id为稳定自然人关系。两subject不同的账号若同employee仍同人。确无employee时只接受包外显式自然人映射，不能用identity_subject推人。独立前置根政策要求两必要审核人及独立最终执行者，四个自然人分离并有原记录和事件。

前置根政策是显式独立合成教学信任起点，由包外根签attestation，适用前置来源记录角色；不冒其已完成289所有评估/批准/发布的公共事务。未来材料governing policy不能用它降级替代。这也是lifecycleSourcesComplete保false的一项理由。

## 编码、签名和复跑

新v3完整原B规范沿根 `qpol.v3.original-request-content.local.1`：UTF-16代码单元键序、数组原序、UTF-8、Unicode序列保真不正规化、拒孤立surrogate/非JSON/非安全整数；业务定点量及CAS保字符串。producerContentDigest覆盖完整B，定位digest另为 `{commandCode,request:B}`。不是HTTP原wire，不改旧作者摘要。

前置包/原件同样用明确local canonical对象编码；原文件另保实际UTF-8 bytes SHA和byteSize。raw bytea仅在本地source codec中以base64承载原bytes，不能直接冒PG SQL字面值。签名算法Ed25519，使用Node crypto离线生成；浏览器SubtleCrypto验签。根在trustAnchors.json包外记录，sourceReader.js固定其完整摘要；issuer每族只许可本family及validation用途。真签名不自动授所有动作/用途。

教学私钥只在本目录 `offline-keys/`，权限600；浏览器目录只有公钥/SPKI、原签包和原记录。生成器从仓库根运行，复用这些明确教学key以保证原发行可重复，不把新生成key默默当旧根。删key后形成新根必须另审并显式改固定锚，不能靠页面自签。

```sh
/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node docs/产品视觉交互设计/领域/质量/政策组合接续/QPOL-SOURCES-ROOT-1/generate-sources.mjs
/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node docs/产品视觉交互设计/领域/质量/政策组合接续/QPOL-SOURCES-ROOT-1/verify-fourth-sources.mjs
```

生成器仅写本目录和专属sources，原源只读。当前有限核查40/40，包含两族可读/失读、12份原v3 B/R/event文件与实际Schema身份、独立Node crypto、所有非NULL FK、完整列、无未来材料出生、无私钥进入浏览器，以及有效根重签的撤销/改根/缺源/Schema互换/同人另账号/partial/执行者/三CAS反例。`作者来源有限核查结果.json`保实际输出与源码SHA。JSON Schema checker只实现本包使用的明确关键字，不冒通用Schema引擎或全SQL CHECK执行；原CHECK/FK/枚举完整保在modelContracts给独立审。

下一责任：A32独立核语义/原件/有效签名反例，根源审接入；C使用稳定reader做新v3作者及原保存/修订/unknown。材料checker、同稿五动作、M0—M6和289后续继续按根采纳门槛，不计本包已实现。

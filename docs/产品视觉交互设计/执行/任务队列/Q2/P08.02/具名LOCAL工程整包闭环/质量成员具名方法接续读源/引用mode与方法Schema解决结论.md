# 固定引用mode与582内容Schema：补充解决结论

本轮产品只读，无新生命周期执行。完整原文字段子树、精确pointer/SHA及提取脚本见《引用mode与方法Schema解决索引.json》。另对既有真实第1版原R做只读标准Schema/codec关系核对，结果见《既有实际R的raw与semantic有限形状核对.json》。这不是新的业务执行或公共源验收。

## 一、287/582实际mode没有由Schema自行决定

当前质量create/revise仍沿516 entries75/76→515 overrides147/148→P2 entries18/19的current sourceRole。本轮进一步回到coverage459 `/variants/75` 的准确父语义和native489 future139：

- 外层实际create fork `/$defs/e8daf396d6c0ba6ce36afd36` 的current137Source/current137Guard只是 `{id,contentSchemaRevisionId,contentDigest}` 原文档引用。
- 其nativeInput准确指向 `/$defs/8e338d4a82047ca645fd4eb3/$defs/ncca7f9b15d8f3af4f1f0d784`；inner source/guard引用同资源 `/$defs/n0dd66cb5bd415cd000a2f9ec`，仍是原DocRef，不能把文档身份三元组当作某个固定root的mode登记值。
- 487§1—4要求加载真实受权原文档，核tenant/readView/model/layout/compiledScope/capturePurpose和当前raw/增量同源。`source487.business.preflight.raw`的 `/allOf/1/properties/capturePurpose/const` 固定business_preflight；这是采集用途，不是domain_draft_reference.purpose或mode授权。原native判据和签发者仍必须核。

228§1明确reference_path、reference_kind、purpose、target_kind四项分责；§2—4要求产品签发者真实核kind/repository、Schema/codec、准入与用途，不能由普通草稿或AI登记。161 table279的FK6以(tenant,target_kind,reference_mode)指向table574真实产品镜像；FK7仅让content Schema ID同租户真实存在。table574唯一(tenant,subject_kind,mode)，content/identity version_column=NULL，manifest digest真实。表结构/allowedTables/字符串enum不产生这些行或准入。

可以确认的正证是：228§3明确**初始符号种子**给quality_characteristic_revision登记immutable_identity；后续working77六族符号种子仍包含它。符号种子自己标明非运行登记，不带真实tenant/actor/manifest/UUID。因此它支持“287身份模式的设计责任已明确”，不能提升为今天具体tenant的574行已收到/用途已获准。

582在所读种子没有匹配正登记；它作为固定对象也不自动获得immutable_identity。当前选中sourceRole未带287/582具体模式/用途行的实际值。本轮未取得真实同tenant产品发行镜像行、发行manifest及该DocRef对应的受权source139 raw/guard/原生模式解析程序，故**不能宣布582或当前287已可用immutable_identity/content**。这不是全无source合同；缺的是该合同要加载的准确原件和实际准入值。

## 二、582.source_schema_revision_id的确切已证责任

161 `/tables/582/columns/14`：非空uuid，描述“方法内容镜像”；`/tables/582/foreign_keys/4`只指同tenant contract_schema_revision。没有CHECK或已读原文把它唯一钉死到251某一URI，也没有279.content_schema_revision_id必须等该列的约束。不能由字段名宣布“现LOCAL这个FK必错”，也不能由非空FK宣布语义codec已齐。

251§1/2、数据库181和《固定内容签发候选目录》明确两层不同：source80保存SQL全列raw镜像；method.content规范只含真实method语义、全部583固定成员和SOP ID/原SHA，排审计、批准/转换等出生字段、自身content_digest和当前control。source_schema_revision_id本身属于语义包含字段（包含排除矩阵对应原行16），因此随意替换该列也会改变旧语义前像，不可声称摘要仍同。

原method.content Schema SHA `09c04434ee0d283f78c29cb0a935f9a2c93d741f58f16540f426b1a818f84c1a`，根常量是 `schemaVersion=quality.sampling-method.content.1`。候选目录还明确runtimeRegistered=false、raw和六content不得互换；它不证明某LOCAL issuer已实际签发此角色。

## 三、当前LOCAL真实原件能证明到哪里

现Publication的issuer constructor登记 `engineering.method.formal-source.local.1` 全raw Schema；582.source_schema_revision_id真实指此LOCAL登记。发布另从真实行建立 `profile=engineering.method.fixed-content.local.1` 语义前像后算content_digest，保旧raw Schema ID为其中method字段。完整原R精确核对：

- formalSource通过该实际raw Schema；fixedContent不通过该raw Schema。
- fixedContent也不通过原251 Schema（根字段/版本及相应结构不同），没有把它换tag再测。
- 582.source_schema_revision_id等实际raw登记ID；582.content_digest精确等旧LOCAL fixedContent摘要，不等全raw formalSource摘要。

所以这是可证明的LOCAL raw登记＋LOCAL语义前像/摘要，不是已证明原251或公共source139的semantic登记桥。当前原件事实应保持；没有足够原合同证据要求把582列追写成一个新semantic Schema ID。

## 四、不改旧582/R的新LOCAL方案可以成立，但须另发行

依据228对产品发行者真实Schema/codec/目标登记的要求，以及279与582两个Schema字段独立，可以提出下述**具名新LOCAL发行方案**，不能直接称公共139已采用：

1. 同实际issuer发行一个真正匹配旧fixedContent**原profile、原字段、原数组顺序与原bytes前像**的semantic-view Schema与确定projection/codec。新登记code/consumer profile可新命名；旧前像的 `engineering.method.fixed-content.local.1` 不改。
2. 发行明确root-kind→真实repository→semantic-view映射：固定tenant/root ID/formalSubject，原raw Schema ID、原出生回执/归档，新的semanticViewSchema ID，projection/codec固定代码和digest，以及既有语义content_digest。读取从branded真实根重建并逐值比原前像，不能信客户端补一个映射。
3. 实际产品签发574的content准入镜像与manifest/purpose规则。新279引用可用真实method subject/target_kind、新semanticViewSchema ID、既有content_digest、expected_version=NULL。582列继续保原raw Schema ID；不存在必须替成新view ID的已证约束，也不为此生成第二个method/claim/旧回执。
4. 新consumer明确接收这一LOCAL view角色并核当前授权/固定内容/完整原生来源，原raw仍按当时Schema解码。新的是登记、映射和消费合同，不是旧前像重签。

这个方案避免raw SchemaID和语义digest盲配，也避免换profile重算旧摘要。它仍需实际发行/验证；本轮没有实现。原公共139是否采纳该发行者、新root-kind/view映射和purpose、M5/source-role是否同版以及完整原生codec/IAM资格，仍需精确原件与采用证据。源角色存在、结构通过或本LOCAL issuer真实存在，都不能自动补这一步。

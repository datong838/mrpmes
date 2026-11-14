# 同父LOCAL quality来源：实施/审查清单

下列Q编号可直接变为实现断言和独立反例；目前只是读源清单，未声称新producer通过。不改Q3 fixture或原Schema，不借订单政策。

**准确根指针**：M5修订3 `source.schema.json#/properties/members/items/oneOf/3`（SHA215be353…b2d0）；正文`/properties/decodedBody/anyOf/0`，修订分支`anyOf/1`。161 `/tables/276..279`，222§1–3；完整路径SHA和子树在JSON。

**M1实际读取**：spec用`createSpecEngineeringReader(s)`→`readSpecEngineeringSource(handle)`；必须current_received，保tenant/item/customer/specId、specObservedVersion、head四标识、observation三代次及原record。route用`readRouteMaterial(s)`，核current而非latestReceived，cohort和head.body.specDraft与同spec当前稿相等；linked_spec_current。固定历史/pending不得冒当前；specObservedVersion不冒product_spec真实row_version原行。

|类型|模式|本分支有/无|
|---|---|---|
|numeric|range/lower_only/upper_only/record_only|均有numberDomain+uom；分别双界/仅下界/仅上界/无界|
|text|exact/approved_set/record_only|expectedText/非空唯一acceptedTextValues/两者都无|
|boolean|exact/record_only|原true或false/不造expectedBoolean|
|evidence|evidence_policy|真实evidencePolicyRevisionId；禁止其它预期字段|

所有标准共同保characteristic DocRef、characteristicRevisionId、sampleSize正int32、required boolean、六种standardOrigin、1..500唯一定义证据及完整samplingMethods；不混其它值类型字段。

- [ ] **Q01 来源入口**：只接受M1实际spec opaque reader与同父route session；禁止传body/hash/approved或Q3 basePlanBody替源。 验收：fake/clone owner拒；真current收到稿可创建，unknown/not_received/source_changed拒。

- [ ] **Q02 同父当前帧**：spec current_received与route current_received/current非NULL、tenant一致；route.current.head.body.specDraft=id/version精确等spec.head，route.cohort.specId/itemId/customerId吻合spec reader；sourceObservation linked_spec_current。 验收：错客户/物料/tenant、未收unknown、旧固定版/另稿/未保存改动不能冒当前。

- [ ] **Q03 完整质量正文**：workflow-set.4，bundle_spec(specDraft精确CAS)+bundle_route(routeDraft精确CAS)，coveragePolicy/groups/draftPolicy全实件。 验收：只改Q3 published父ID而借其固定S须拒；不补未来formal spec/route ID。

- [ ] **Q04 物理十槽**：十槽全部由私有producer真实出生或完整读取，不用native B/R更名。command/schema真实登记原件→draft/current_revision→immutable revision→全line/ref+decodedBody同复合父链。 验收：raw bytes/rowDigest逐原列解码，typedJSON二次核；metadata passed或UUID形状不准入。

- [ ] **Q05 两层全行**：每group一quality_group根，parent两列NULL；每standard一quality_standard，同revision真实group父和parent_kind=quality_group。每行独立ID/schema/payload/digest/正line_no。 验收：G1/K与G2/K允许；G1/K重复拒。不得拼接/截断key，inspect全子行齐；exempt子标准0真合法，不补假标准。

- [ ] **Q06 技术键**：clientGroupKey/routeStepKey/standard.clientLineKey 1..128码点；根和同parent层唯一；组步覆盖真实route全部步骤，操作类型及版本吻合。 验收：129拒不截，128非BMP正控；同operation不同步骤不合并，不漏必检步。

- [ ] **Q07 完整引用**：解析每业务ID路径，draft_line_id指所属真实group或standard；同revision，每路径唯一，真实subject桥/target_kind/purpose。 验收：spec/route根、group operation/sampling/resolver/exemption、standard characteristic/revision/uom/evidence/policy/method每次出现均入refs，不按不同UUID去重。

- [ ] **Q08 三引用mode**：DocRef按实际mutable注册为cas，正expected且content列NULL；immutable_identity expected/content列NULL；content真实schema/digest且expected NULL。 验收：不为id-only造version1，不把公式binding/approval字段当subject替身；每mode半组/错父拒。

- [ ] **Q09 标准与组**：inspect完整sampling/resolver/非空standards；exempt独立scope政策与原因且不含inspect列。标准共有字段完整，十模式互斥。 验收：记录型不自动pass或exempt；false/0/空expectedText按原字段允许保原文，required仍真boolean。

- [ ] **Q10 数值语义**：numeric有真实characteristicRevision数域signed/nonnegative和同固定单位；十进制精确20,6，range lower<=upper；不浮点或静默舍入。 验收：signed负界允许；nonnegative负拒；上下界倒置拒；7位/指数拒；不以业务单位显示名猜量纲。

- [ ] **Q11 方法全集**：samplingMethods default_only/listed_alternative；methods1..64、恰一isDefault、sortNo正int32、方法ID与排序唯一；保每个实际方法。 验收：0/2 default/重复method/sort拒；同名不同method不合并。方法valueKind/characteristicRevision/样件UOM与本标准实际匹配。

- [ ] **Q12 真实材料生产**：特性原文/固定修订/单位、sampling/coverage/resolver/exemption/draft政策、证据完整原文及方法SOP/固定名单/控制/出生来源各经LOCAL draft→实际独立review→issue动作。 验收：不能factory置approved或改Q3 fixture ID；每issued原件有同schema/issuer/actor/范围/时点/原文SHA和原B/R，未完成/撤销/错用途拒。

- [ ] **Q13 生命周期限制**：active/allowed与固定引用suspended政策分列；retired不新增。材料issued不等质量稿已发布；本地review不冒企业发行或普通质量放行。 验收：方法或政策任意改版/撤权/过期/hold使旧准备失效；不能保历史true继续资格。

- [ ] **Q14 保存与未知**：一次原子draft/revision/group+standard/refs/subjects/B-R；首await前深冻完整请求与当前父/材料/actor/reader/输入/确认epoch，每await后重核。 验收：old-current ABA、并发和坏原文不半提交；unknown不泄未收head/R，P1不解P2，保原key/digest只读回原R。

- [ ] **Q15 历史与权限**：current/fixed/pending分离；每次实际父reader/材料reader与本稿权限复核。 验收：撤spec/route/material/read连旧clone/history raw遮蔽；恢复不授write、不复活旧确认；data/Proxy locator反射后仍核历史态完整read-frame。

- [ ] **Q16 原摘要与LOCAL版本**：质量revise按219§2原固定digest/CAS及原producer codec守卫，保存完整原操作payload，不能套订单新摘要。M5泛description替代完整正文摘要原样保语义差异。 验收：新LOCAL实际bytecodec/Schema/issuer若不同具名并列，不重签旧profile或翻global const；不把本清单或shape check当资格。

**行Schema边界**：standard独立完整Schema为`engineering-nested-design/quality_standard.sampling-methods.line_payload.schema.json`，不含clientLineKey，key在行身份列。独立group原注册Schema文件本轮未证；请新LOCAL明确登记组投影Schema/bytes并保标准真实子行，不能胡填旧SchemaID。M5原行信封/表结构不是该payload Schema。

特性/方法/政策/证据的完整原文、实际review/issue与当前资格分别验证；材料生命周期输出不是企业正式发行。新实现完成后按实际API执行Q01–Q16，逐项保存首输入/原件/源码SHA，不再另造准备页。

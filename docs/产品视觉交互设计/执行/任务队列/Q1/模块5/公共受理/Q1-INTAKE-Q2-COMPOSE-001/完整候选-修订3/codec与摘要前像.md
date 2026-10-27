# 工程compose独立codec建议及互认门

本地候选名`q1.engineering.compose.json.local.1`；不是已选`canonical-json-v1`或`mes.command-envelope.1`的兼容声明。302角色登记只给前者简称，未在本包输入中找到其完整字节算法/下游实现互认。该缺口必须留在source.codecConformance，并阻断出生；根不能仅凭本建议测试转为verified。采购codec不纳入本包。

候选规则：严格UTF-8无BOM；Unicode scalar值，拒孤立代理项/重复或转义重复成员名/NUL；不正规化Unicode。对象键按UTF-16 code unit顺序（JS默认sort）；数组保持各原Schema规定顺序。JSON字符串用JSON.stringify转义，无可选空白，保null与空数组差别；没有的字段不补null。整数JSON仅安全范围，拒-0、小数token/指数token；SQL bigint/CAS以及定点数量/金额/比例均严格十进制字符串，字符串正文不重写。Schema/领域guard另核numeric(p,s)/非负/正数/比例，不浮点聚合。来源既有规范bytes不按本建议重新签名。

摘要算法建议SHA-256，hex小写。以下各前像独立保存实际bytes与用途，不因64位字符串相等混用：

|角色|精确建议前像|排除|
|---|---|---|
|bundle content|formula.1完整对象`{schemaVersion,bundle,members}`；members固定spec/route/bom/quality顺序，各bodyPayload保原选定分支|bundle_digest本就不在formula.1；不加control/receipt/report/binding|
|scope|可信reader产生的`{tenant_id,spec_id,site_ids,legal_entity_ids,purpose_code}`；site/legal集合按UUID字节排序去重；无法证明实际scope来源则不足|不由客户端选择scope或截断集合|
|member原content|原domain_draft_revision.content_digest及其原source command/schema/codec对应的实际canonical body bytes|不改create/revise原固定正文；不从formula.1剥控制字段猜旧digest|
|line与born|原选定line/formal-target Schema的完整投影；302所需4程序列必须实际存在并采用原NULL/分支|不能对任意PG jsonb::text求hash；不加未来eval/report|
|B|完整新chain436兼容本地B对象，保tenant/actor/entry/wireVersion/business及captureDependentProofsAllowed=false|不与native B/L同名替用|
|L|新logicalRequest完整对象，保AV/code/raw key/business|排除transport及私有证明|
|receipt request/response|**必须实际mes.command-envelope.1原编码者/Schema**的完整原消息及首次R|本建议不替代，不擅改161 canonicalization_code|

此表是新候选精确建议，不证明成员旧codec或line/formal-target已可消费；需要各原编码者提供登记/原bytes/独立对照后才能冻结实际birth codec。`codec对照字节.json`仅一般JSON语法测试向量，没有业务UUID、program、control、报告或任何效力实例。program参数若原Schema允许本建议拒绝的JSON数值，必须明确新增相容方案，不能先舍入或换字符串冒兼容。

原key/结果必须保存原Schema/实际bytes/摘要；今天查询不重算旧body，不把.5改成formula.1，不以今天scope或四稿替原事实。当前不足不得返回成功R/E或分配出生ID。

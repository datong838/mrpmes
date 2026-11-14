# 既有双issuer原件追加核对：264重复登记

本追加没有新运行Method/源全链，而是对独立实际 `跨实际issuer键-20261029T004818Z` 已归档两张完整R的registry进行跨原件唯一核对。该旧run的SHA为Doc `6d14c958…f5d`，原R/gzip/59启动末锁均保持不变。

现行模型161 SHA `46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63` 的 `/tables/264/unique/1`，即contract_schema_revision唯一键，是 `(tenant_id,schema_code,schema_digest)`。实际两个Material issuer有不同issuerId，但同一实际issuer账号；Doc registry按`[tenantId,issuerId]`独立生产，Schema code却用`@issuer:<同一账号>`，且相同tenant/actor/origin下所有14份结构Schema字节相同。

实际两registry中得到**14对**同上述完整唯一元组、不同实际Schema ID的行；publisher_manifest_digest不同不在该唯一键内，不能据此忽略冲突。完整每一对原行已保存《同账号双issuer登记原生264补充首证.json》，并指原始gzip。此为真实LOCAL原件与原生唯一责任不一致，未声称已执行SQL触发错误。

新88528仅修键/读围栏，registry/constructor相关逻辑未改。修后81154也实际建立第二owner，但因第二draft被221拦下，无其registry完整返回R；因此本追加**不冒新pin完整264登记出生已动态证明**。旧实际首证充分，且新代码尚无对应补正，应在后继具名registry发行设计中处理。不能靠给code随机拼UUID规避；须明确真实product issuer及可复用登记、采用manifest与实际owner范围的责任。

此前78标准只验证一owner原件的完整Schema/关联及字节，未检查跨owner264唯一，因此它的通过不覆盖此缺口。旧Doc读侧与221问题、旧SourceAdoption221问题的修后同义构造拒绝仍可有限保留，但不能据其通过宣布整个producer/登记全部正确。

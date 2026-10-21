# 原量归属正式主体及同计划一次应用差异提案

MEM-0433。相对完整141，仅两表：business_subject新增可空material_native_attribution_set_id、tenant复合FK与目标唯一，两个既有CHECK精确增一个目标分支；material_native_attribution_set新增(tenant_id,plan_document_revision_id)唯一。

[完整独立提案](model-proposal.json)与[精确前后差异](主体目标与同计划一次应用精确差异.json)保留原列/类型/关系。无新表，无分区改动；141现行854表13208列7725FK不变，本独立提案854表13209列7726FK。不能先插subject再插set以违反即时FK，不能保留原CHECK与新CHECK同时使用而拒绝新目标。

432政策参数族提案未合入本模型，须按同一基线集中合并，不用整个文件覆盖另提案。业务程序由docs/system/新MES系统设计/全波次设计附件/U25整轮审查/attribution433/README.md定位。未执行SQL或迁移。

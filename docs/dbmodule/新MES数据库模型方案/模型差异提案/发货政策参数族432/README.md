# 发货政策参数族一CHECK差异提案

MEM-0432。完整基线141保持只读；本目录model-proposal.json是独立差异候选，不是全局当前模型。仅rule_capability_profile_revision.parameter_family原26个值保留并增加shipmentPolicy，现27；inventory种类和SQL NULL的binding purpose沿原约束，无表/列/FK/分区变化。

先读[准确前后差异](唯一参数族CHECK扩展与完整原值保留提案.json)与[完整候选模型](model-proposal.json)，业务编制/治理正文由docs/system/新MES系统设计/全波次设计附件/U25整轮审查/policy432/README.md定位。集中整合时核原模型/原CHECK，不覆盖其它并行提案；替换旧CHECK而非并存两个不相容CHECK。未执行SQL或迁移。

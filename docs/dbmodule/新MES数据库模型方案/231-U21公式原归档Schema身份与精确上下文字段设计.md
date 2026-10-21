# U21公式原归档Schema身份与精确上下文字段设计

2026-10-15；MEM-0187，纯方案，working95候选，未运行SQL。

|对象|新增列|约束与含义|
|---|---|---|
|formula_program_revision|program_capture_schema_revision_id uuid NOT NULL|同租户contract_schema_revision真实FK；固定原program archive解释，独立于semantic_schema_revision_id|
|formula_evaluation_revision|capture_schema_revision_id uuid NOT NULL|同租户contract_schema_revision真实FK；原输入/结果/trace按原版解释|

两个原归档的document ID+sha强关系继续保留。Schema镜像当前被撤销时可按受控历史读取目的重放原结构；新业务使用仍核当前准入。不能把今日签发Schema写成原身份，不能从document MIME或当前程序导航猜原结构。

BOM节点上下文不是新工单/新业务主表；根需求、父边量与固定转换完整来源在原归档保留。新运行numeric/money统一约分有理数，最终业务numeric字段仍遵循明确精度/round。当前公开第二版正文、旧原归档、已保存输入及导入005/006镜像没有改；第三版全角色采纳尚待。

现行候选628表/8920列/5046FK；只两新增列/FK/索引，全部其他表/列/分区保持。当前阶段没有已部署新MES数据，设计修正不冒数据库迁移或旧数据回填。

[系统301](../../system/新MES系统设计/301-U21当前节点输入精确数值与原归档解释版本设计.md) · [新增字段](模型整合工作稿/公式原归档解释Schema新增字段.csv)。

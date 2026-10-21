# U21规则配置校验主体槽与原JSON字节归档字段方案

2026-10-13；MEM0063-working，[系统157](../../system/新MES系统设计/157-U21规则配置校验真实主体与源归档契约设计.md)。六新增business_subject UUID可空槽分别对应rule_publisher_key_revision/control、rule_capability_profile_revision/control、rule_profile_required_case、rule_profile_status_resolution。每槽同tenant实际FK、唯一及索引，恰好一目标与kind门同步；既有采纳槽保留。

工作稿working.50→.51，仅六列/六FK，普通全时间主体表不新增created_at分区。固定内容主体原digest与CAS主体区分；归档依赖仍需真实subject/schema/源版本producer，不用hash生成无FK主体。

十三来源180列不新增源业务字段，只签发规范私有序列化Schema。bytea采用偶数长度小写hex，源原字节digest由服务核；BIGINT列十进制string防前端精度丢失；JSONB采用serializedJson并严格二次Shape，SQLNULL与JSONnull不混。不用任意JSONB抽象对象把原字段语义当完成。

字段及来源Schema见[新增主体字段](模型整合工作稿/规则配置校验真实主体新增字段.csv)和[源登记候选](../../system/新MES系统设计/全波次设计附件/U21完整契约/U21规则配置私有源归档候选登记.json)。Schema元结构、首层反例、真实FK与原值类型静态核查不是SQL/签名运行/业务算法证明；完整capture/checker/角色与子合同仍待。

## 本波实际结果

157/数据库87：六个真实配置依赖主体槽，working.51=540定义7160列3663FK；17353全模型静态。13私有来源Codec候选/180字段，449形状NULL/边界检查；345业务234查询1967Schema。105已登记来源1405、Import02060/285、共享204保持；13候选不能直接与105相加或冒完整capture。JSON二次合同、完整capture/checker/producer与企业业务IO仍待。 全目标active，旧资料及v0.7未变。

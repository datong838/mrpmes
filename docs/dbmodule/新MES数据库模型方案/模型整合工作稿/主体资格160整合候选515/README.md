# 完整160：主体连接与无期限资格最小设计候选

MEM0515候选。以159原字节为基线，911表14217列8223FK、13月载荷，无新增表/服务。仅business_subject增加item_uom_conversion真实typed槽及原恰一/kind映射/同租户FK/普通唯一；resource_operator_qualification_snapshot.valid_to保date并可NULL，显式无期限CHECK。其它909表逐值保持，158锁根/50类定义与排序均不变。

[完整模型](model-proposal.json)、[160全字段字典](160全字段字典.csv)、[有限差异与来源](160两表最小差异与完整结构有限核查.json)。列/键/FK有限核对不冒SQL、并发、企业公式或全613当前来源自动兼容。旧159、来源151/159和各历史Schema保原身份；本次当前资格B及两表来源/字段读取由515准确差异覆盖，不只换SHA。双系统未来逻辑过渡仍无旧库物理依赖。

资格日窗终日包含，NULL是真实无期限；原source ID/版本/日期/等级由writer null-safe核对，FK不证明正文同值。正式转换保持原item_uom_conversion自然身份，由既有统一草稿/主体/签收路径连接，不把物料/单位或subject UUID冒definitionId，不加独立修订平台。只做方案，未SQL/部署或业务数据库操作。

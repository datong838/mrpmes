# 新MES项目记忆与文档入口

MEM-0066（2026-10-13）；最近闭合MEM-0066。goal active，仅方案文档；旧资料只读，不编码部署/操作数据库。

先00→01→03，再02/05详细原文；遵循58，历史09/快照，当前10。

180/数据库110：发现piece_only调整与底层inventory_txn_line_data主量非零CHECK冲突；提出line_effect_kind可空一列及显式legacy/native_change/dimension_only约束，10模式核查。原工作稿59与2036Schema不改；此冲突未整合前不能宣称纯群组过账模型成立。

[系统180](../system/新MES系统设计/180-U21纯群组调整底层分录约束冲突与修订方案.md)／[数据库110](../dbmodule/新MES数据库模型方案/110-U21零主量群组分录效果字段与约束差异提案.md)

先整合零主量分录效果列/约束及分区payload/完整源布局，再未知库存独立归组/发现完整private源/纯native目标/反向与7库存入口，全部U21至U25继续。

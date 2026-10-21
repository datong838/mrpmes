# U24输出六对象完整外键、唯一与CHECK约束提案

MEM-0223现行来源补强：[267来源补强](267-U24封存四来源字段与完整身份JSON引用提案.md)已为候选snapshot增加context/capture/参数query/seal回执四父链，候选现为126字段58FK；工作模型及公开登记仍未整合。下面122字段或“父链待补”为原波次状态。


2026-10-16；MEM-0221；对应[系统335](../../system/新MES系统设计/335-U24输出同父约束权限主体与状态守卫详细设计.md)。[候选关系JSON](../../system/新MES系统设计/全波次设计附件/U24逐栏输出/constraints335/六对象两扩展完整关系与CHECK候选.json)从334字段提案和现行U21-working.99真实结构合成，applied=false，不是已执行DDL或现行统一模型。

## 1. 字段修订与完整目标

新增三列把快照/任务实际actor与权限快照固定为同父。六新对象103列，现有Dataset和definition扩展19列，共122列。现有扩展物理允许NULL，旧资料不能无证回填；新profile独立核现代必需全集，不以nullable=true放开现代正式报表。所有新对象tenant FK/created_by/actor父关系和Schema/算法/文件/政策引用显式化，新增复合目标UQ也列在同JSON中。

job→snapshot固定tenant/dataset/purpose/scope/actor；snapshot→权限范围固定tenant/actor/purpose/scopeDigest；job→创建回执固定actor，原回执commandCode/key/body/result仍OUT-04核验，不宣称FK已证明正确命令。artifact→job固定同获选attempt及格式，同时→attempt证明真实原尝试。template→固定Dataset，job→template带同Dataset；不能把document_revision冒逻辑template身份。

## 2. 约束可证明的边界

全FK使用RESTRICT，涉及循环引用延迟到提交核；目标UQ保持全时间普通表，不改现有12分区候选。PARTITION与横向扩展仍按既定租户业务分片处理，此批无跨节点FK。CHECK只引用本行，显式IS NULL/IS NOT NULL分支处理状态证据，避免SQL三值逻辑让缺少证据通过。格式组合、完整性与当前授权跨对象仍为原事务责任。

所有生成和输出对象均保当前明确的状态/版本与追加历史，候选新表不默认时间分区。后续数据量预算可把大数据/文件字节独立归档，不能因为created_at存在就把全时间身份锚分区，导致外键缺时间或唯一性改变。源manifest引用必须纳入U25保留依赖，过期投影清理不删除原业务事实。

本轮只验证候选图结构和列类型，未在PostgreSQL解析或运行CHECK，未签发新版本或验证权限/并发。与输出精确profile及JSON引用codec一起审查后，再按独立整合波次更新工作模型；不能把候选表计入当前643对象。

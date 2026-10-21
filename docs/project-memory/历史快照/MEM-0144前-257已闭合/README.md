# 新MES项目记忆与文档入口

MEM-0143（2026-10-14）；最近闭合MEM-0143。goal active，仅方案文档；旧资料只读，不编码部署/操作数据库。

先00→01→03，再02/05详细原文；遵循58，历史09/快照，当前10。

257/数据库187：发现原标准未固定允许方法、collection原input receipt与本登记receipt被强制等值两缺项；提案1固定binding表16列+requirement binding1列+collection sourceReceipt1列及强同父/全源登记事务。28项元组/真实字段核，未改model80或375/257/2389。

[系统257](../system/新MES系统设计/257-U21实际采样方法选择受理回执与全源事务差异方案.md)／[数据库187](../dbmodule/新MES数据库模型方案/187-U21标准方法绑定及采样资料回执分离模型提案.md)

下一先整合257标准允许方法与两回执差异、完整raw/content/计划和实际来源角色同版，再实际collection/measurement/observation受理与读取、物理样件状态/native模板/consumer/工程余项；U21其余及U22—U25全审继续。

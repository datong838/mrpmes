# 新MES项目记忆与文档入口

MEM-0263（2026-10-16）；最近闭合MEM-0263。goal active，仅方案文档；旧资料只读，不编码部署/操作数据库。

先00→01→03，再02/05详细原文；遵循58，历史09/快照，当前10。

377/数据库307：working115=693对象/10362列/6033FK；责任control稳定业务identity5列+付款用途scope/event40列，新增31FK8UQ8CHECK/1空前序唯一。原定义/12分区/26族保留，当前14类payment引用；direct/mirror/withdrawn与核销取消原子联动，14守卫12算例；五角色绑定仍待，D2=9/9。

[系统377](../system/新MES系统设计/377-U24D2工资原责任业务唯一与付款用途模型115整合设计.md)／[数据库307](../dbmodule/新MES数据库模型方案/307-工资责任业务唯一与付款用途当前事件模型115字段设计.md)

以115实字段同步工资付款五操作及payment.recordPurposeAllocation支持producer三角色；工资canonical身份compiler与Scope、用途源分量、核销新增/取消的direct-mirror原子计划、全14付款引用/锁内预算/主体期间/原响应精确版联合审查。之后AI内部3/模具费1、55页26族/U23未合提案/普通放行scope/U25整轮自审；每波HTML刷新并--check。

# 新MES项目记忆与文档入口

MEM-0168（2026-10-15）；最近闭合MEM-0168。goal active，仅方案文档；旧资料只读，不编码部署/操作数据库。

先00→01→03，再02/05详细原文；遵循58，历史09/快照，当前10。

282/数据库212：数量账本五表+主体六raw521列、trace/selection、policyv2、capture88与planning/13步guard共12新Schema总2686，30字段/有限例；v1无默认升级，迟到reconcile不重发物理，发货曝光不冒客户签收。model88/386/257保持，caller/实际source准入未齐，GAP未闭。

[系统282](../system/新MES系统设计/282-U21数量溯源原始来源实物选择与下游政策角色设计.md)／[数据库212](../dbmodule/新MES数据库模型方案/212-U21数量账本来源格式消费守卫与政策版本对应.md)

下一normal-quality选择源集合和真实库存/issue/custody/consume/ship/return caller字段契约映射与policyv2/profile注册；再联合12动作/8query与导入精确绑定/U21余项→U22—U25整体自审。

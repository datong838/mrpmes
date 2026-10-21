# 共享物量与预约完整143评审候选

MEM-0439，2026-10-19。只方案，未建库、未部署。当前完整评审模型由142推进143，原142与438独立提案保原字节。

建议阅读：[完整143模型](model-proposal.json) → [13313列字典](143全字段字典13313列.csv) → [859表路由简表](分区路由/859表分区路由简表.csv) → [逐表路由与约束](分区路由/859表逐表分区与同租户路由.json) → [7781FK](分区路由/7781外键真实唯一目标与同片核对.json) → [唯一与分区键](分区路由/全部唯一与分区键逐项核对.json)。系统完整采用程序位于U25整轮审查/integration439。

142逐原值应用438六表四列，853表定义不动；新增custody.quantity_basis/physical_piece_count、classified_flow.quantity_basis、return_source.quantity_basis；库存line仅开放holding备货的staged/负片/已知0路线；主子reservation补明确非NULL piece分支。原13309列类型可空性与全部FK保持。native正常路线仍正量，设备拆回例外沿原合同；未知NULL不伪0，零原量生产use/安装未开放。

859表13313列7781FK，13张UTC RANGE月载荷与其唯一/引用保持；13是表数，不是保留月数。稳定原处置/门控/自然防重身份不贸然按时间切，created_at预留。全部关键跨域tenant同片事务，local_shard_identity本地引用不冒跨库；不宣称单租户无限横向写。

来源21资源含859行/raw/chunk/正式对象、范围loader/证据/准备及材料十九事实，60重要根真实PK/CAS。完整模型内已合并NULL basis约束修正，但未执行PostgreSQL或完整Schema引擎，不把静态CHECK解释冒已运行安全证明。437选定608业务五角色未随此文件自动改版，43材料单元原生角色与所有writer采用仍待；完整模型不等全系统合同完成。

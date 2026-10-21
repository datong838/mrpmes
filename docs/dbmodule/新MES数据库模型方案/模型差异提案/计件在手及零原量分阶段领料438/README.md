# 计件在手、零原量备货与可空预约约束差异

MEM-0438。当前完整评审候选仍142，以下为独立143提案，没有SQL或数据变更。

[六表四列精确前后差异](六表四列与可空基准约束精确差异.json)与[独立完整143模型](model-proposal.json)：859表、13313列、7781FK；13张月载荷表保持。六表中material_custody_event加quantity_basis/physical_piece_count，inventory_dimension_classified_flow和material_return_source各加quantity_basis；inventory_txn_line_data仅改staged计件条件；主/子reservation各补显式非NULL basis守卫。原列类型/可空不变，无新表/FK/分区。

142当前预约piece分支可能因basis为NULL得到SQL UNKNOWN而放过非法0原量记录，该设计约束缺口在143独立提案修复；不能把当前142宣称已具备本修正。新零原量只供计件备货holding、交接、退料及发运；生产原use和安装不开放。正原量旧路线继续。未知原量不伪0、原设备拆回已知0例外按原合同保留。

[共享程序与准确采用范围](../../../../system/新MES系统设计/全波次设计附件/U25整轮审查/material438/README.md)给双轴预算、十九事实/解析头、真实原处置累计恢复、60根全序候选与43单元待采用。完整143文件存在不等整体路由/来源/角色已采用，现行142不可激活新特性。

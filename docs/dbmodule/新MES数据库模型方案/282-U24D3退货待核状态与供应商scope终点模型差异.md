# U24 D3退货待核状态与供应商scope终点模型差异

2026-10-16；MEM-0238；纯方案。

[系统352](../../system/新MES系统设计/352-U24D3退货实物归属待核与供应商质量权利退出设计.md)先提案后更新working103：678对象/9967列/5757FK。客户行增加数量来源与quality来源两状态，供应商行增商业确认来源状态；NULL保旧未知，现代pending/complete由实际归属量/证据计算。状态不会改写已实际发生的退货或自动授予合格库存。

质量账户新增purchase_return_line定位及supplier_returned终点；consumer新增实际供应退货头/行/供应商。四完整组合FK核真实头/行/lot/UOM/全行quantity与目标账户，保全部原FK/UQ/列/12分区。四原CHECK表达式保留在新条件中，新kind不允许串旧客户/生产业务根；已有任何移动都不接受该终点作source。

真实客户实收和供应出库分别创建原returnLine/inventory txn/return_fulfillment。后续两个assign只补来源或适用quality权利，不再增减库存。unknown不填0，不按FIFO/比例倒推；客户hold隔离可先接已知实物量，缺源不恢复可用权利。

[七列四关系提案](../../system/新MES系统设计/全波次设计附件/U24逐栏输出/returns352/七字段四关系与退货待核提案.json)及[五表完整raw角色](../../system/新MES系统设计/全波次设计附件/U24逐栏输出/returns352/五表新raw角色目录.json)给具体字段、父关系及版本。下一补四命令完整角色；本批没有数据库操作或完整Schema引擎验证。

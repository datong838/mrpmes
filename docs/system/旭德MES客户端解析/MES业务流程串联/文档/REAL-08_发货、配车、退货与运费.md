# REAL-08 · 发货、配车、退货与运费
> 域：⑤ 销售发货｜优先级：P0｜确认岗：发货 / 仓管 / 结算｜对应主干：P7｜归属：`MES业务流程串联/文档/`｜**只读**
## ① 案例业务流程图
见上级 `MES_业务全链路.html` 或 `MES_案例业务流程.html` 的对应章节（含正常链与变体分支 SVG）。
## ② 链路明细（阶段 → 窗体 → 存储过程 → 数据表）
| # | 阶段 | 关键窗体 | 存储过程 | 数据表 | 说明 |
|--:|---|---|---|---|---|
| 1 | 发货通知 | Tfrmfhdlr 发货单通知录入 · TfrmSimpleFhjh 计划发货单 | edit_jhfhdnr · chang_fhzt | fhdml · fhdnr | 按订单生成，可批量关闭 |
| 2 | 配车发货 / 多批多库位出库 | Tfrmxsfhlr · TfrmChoseFhdForCar · TfrmChoosePh | edit_xsfhdnr · edit_2025xsfhdnr | xsfhdml · xsfhdnr · xsfhdFlow | 发货码单 |
| 3 | 出库与库存扣减 | TfrmBusiFlowData | edit_clckdnr | clckdnr · wlmz | 影响成品库存 |
| 4 | 运费管理 | TfrmCarManageCata · Tfrmxsyftzml | edit_carriage · edit_CarManage | carManageCata/Det · carriage_details | 业务费结算 |
| 5 | 发货对账 / 签收 | Tfrmxsfh（确认 / 取消对账） | edit_xsfhdnr | xsfhdml · xsfhdnr | 结算前置 |

## ③ 变体 / 分支（正常·边界·纠正·失败）
- [正常] 通知→配车→多批/多库位出库→签收对账
- [边界] 无订单 / 车间直发 / 等量全发
- [纠正] 退货原单
- [纠正] 改单 / 删单
- [正常] 运输单与业务费

## ④ 待证疑点（源码已读出但需真实案例确认）
- edit_xsfhdnr 与 2025 版在工序 / 部门及头修改上不同，2025 头修改已取消
- 谁负责更新头金额 / 已发量
- 期初退货与库位 Flow 缺失时的回退策略

## ⑤ 原输出与关闭条件
- 发货通知 / 标签 / 码单 / 配车运输及签收 / 退货单
- 订单、库存、车费、未结变化
- 下游存在时拒绝

## ⑥ 关联材料与线索
- 需补材料（G）：G-01 / G-02 / G-06 / G-08
- 命名线索（LC）：—

---
*本文件由 `脚本/build_case_process.py` 依据 45 / 47 生成。*

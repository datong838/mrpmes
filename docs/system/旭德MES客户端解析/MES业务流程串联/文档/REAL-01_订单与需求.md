# REAL-01 · 订单与需求
> 域：① 客户订单｜优先级：P0｜确认岗：销售 / 跟单 / 计划｜对应主干：P1｜归属：`MES业务流程串联/文档/`｜**只读**
## ① 案例业务流程图
见上级 `MES_业务全链路.html` 或 `MES_案例业务流程.html` 的对应章节（含正常链与变体分支 SVG）。
## ② 链路明细（阶段 → 窗体 → 存储过程 → 数据表）
| # | 阶段 | 关键窗体 | 存储过程 | 数据表 | 说明 |
|--:|---|---|---|---|---|
| 1 | 需求录入 / 导入 | Tfrmddlr 订单录入 · Tfrmkhdd 订单管理 · TfrmImportPreOrder 导入预示订单 | edit_khddml · edit_khddnr | khddml · khddnr · temp_order | 正式 / 预示 / 备货 / 样品 / 来料 多来源 |
| 2 | 订单要素调整 | TfrmAdjustOrderDate · TfrmAdjustOrderQauntity · TfrmChangeOrderClcz · TfrmSetOrderDeliveryDets | edit_khddnr · edit_khddColor | khddnr · khddnrColor · khddnrPrjDeliveryDets | 交期 / 数量 / 材质 / 批次交付计划 |
| 3 | 工艺路线指定 | TfrmEditOrderGy · TfrmOrderDoSettle · TfrmOrderPmDetails | edit_khddcpzpgx · edit_cpzpgx · change_cpzpgx | khddcpzpgxb · wlxhPmPrjCata · pmPackage | 订单工序 = 排产依据 |
| 4 | 确认 / 财务审核 | Tfrmkhdd 订单管理（整张 / 全部确认、财务审核） | edit_khddml · cacu_khddPmDetails | khddml · khddnr · khddPmDetails | 确认后进入排产池 |
| 5 | 排产明细形成 | TfrmPlanOrder · TfrmDOforOrder · TfrmViewOrderFlow | cacu_khddPmDetails | khddPmDetails · khddcpzpgxb | 订单明细 → 排产明细累计 |

## ③ 变体 / 分支（正常·边界·纠正·失败）
- [正常] 正式订单 → 确认 → 排产
- [正常] 预示订单 / 授权库存导入
- [正常] 备货 / 样品 / 来料
- [边界] 部分转正
- [纠正] 改单：改量 / 改交期 / 改材质
- [边界] 已有执行量时 关闭 / 重开 / 拒绝

## ④ 待证疑点（源码已读出但需真实案例确认）
- edit_khddnr 有 50 个参数；priceType 影响头汇总
- 2000-01-01 被转成空值 → 空日期的业务含义待确认
- 每保存记一次交期历史；dzt 不负责计划状态
- 界面如何驱动计划状态 需实证

## ⑤ 原输出与关闭条件
- 订单完整原打印
- 变更历史
- 确认 / 财审提示
- 变更后计划（下游受影响或保持不动）

## ⑥ 关联材料与线索
- 需补材料（G）：G-01 / G-05 / G-07 / G-08
- 命名线索（LC）：LC-00031 / LC-00091 / LC-00101

---
*本文件由 `脚本/build_case_process.py` 依据 45 / 47 生成。*

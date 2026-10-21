# REAL-03 · 生产长度与计量换算
> 域：② 生产与排产 / ⑨ 库存｜优先级：P0｜确认岗：工程 / 生产 / 仓管｜对应主干：P2 · P3 · P7｜归属：`MES业务流程串联/文档/`｜**只读**
## ① 案例业务流程图
见上级 `MES_业务全链路.html` 或 `MES_案例业务流程.html` 的对应章节（含正常链与变体分支 SVG）。
## ② 链路明细（阶段 → 窗体 → 存储过程 → 数据表）
| # | 阶段 | 关键窗体 | 存储过程 | 数据表 | 说明 |
|--:|---|---|---|---|---|
| 1 | 订单长度 / 单位录入 | Tfrmddlr · TfrmChangeOrderClcz | edit_khddnr | khddnr · pubdmxx | 明确 支/标准支/根/米/mm/kg/吨 |
| 2 | 报工长度换算 | TfrmOtherGySccl 工序报工 | edit_FinishDetails 系列 | produceFinishDetails | +80/+100 阈值、倍长、短料、精锯 |
| 3 | 完工累计 | TfrmDoAllDetails | edit_wlxhTotalFinished | wlxhFinishedQuan | 型号完工量 |
| 4 | 工序库存结转 | TfrmViewInnerDoDetaisl 内部库存明细帐 | cacu_flow_wlGyStore | wlGyStore · wlmz | 按长度 / 数量入账 |
| 5 | 销售计量 | Tfrmjsdml 销售结算单 | edit_xsjsdnr | xsjsdnr | 实物支 / 标准支换算 |

## ③ 变体 / 分支（正常·边界·纠正·失败）
- [正常] 等长
- [边界] +80 附近 / +100 附近（阈值下/等/上）
- [边界] 倍长与不足两倍
- [边界] 短料 / 精锯 / 坯料 / 组合件
- [边界] 原料截 40 与锯缝 +3 的适用分支
- [边界] 零长度 / 空长度

## ④ 待证疑点（源码已读出但需真实案例确认）
- FLOOR 与 ROUND、阈值和 NULL 在各过程处理不同
- 报告实物 / 标准支 / 完工累计 / 工序库存 / 销售计量 需逐列对账，不能一列代替
- lenMulti（倍长）来源需确认

## ⑤ 原输出与关闭条件
- 原录入与流转卡
- 库存明细与汇总
- 累计完工 / 已发 / 应结量（注明单位与舍入）

## ⑥ 关联材料与线索
- 需补材料（G）：G-05 / G-06 / G-08
- 命名线索（LC）：—

---
*本文件由 `脚本/build_case_process.py` 依据 45 / 47 生成。*

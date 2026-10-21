# REAL-02 · 工艺/BOM/排产及需求
> 域：② 生产与排产｜优先级：P0｜确认岗：计划 / 车间｜对应主干：P2｜归属：`MES业务流程串联/文档/`｜**只读**
## ① 案例业务流程图
见上级 `MES_业务全链路.html` 或 `MES_案例业务流程.html` 的对应章节（含正常链与变体分支 SVG）。
## ② 链路明细（阶段 → 窗体 → 存储过程 → 数据表）
| # | 阶段 | 关键窗体 | 存储过程 | 数据表 | 说明 |
|--:|---|---|---|---|---|
| 1 | 产品工程 / 工艺路线 | Tfrmzzwlmz 产品工程 · TfrmEditOrderGy | edit_new_gyxx · edit_khddcpzpgx | wlmz · produceRoadMap · produceComGy | 路线 / BOM 主数据 |
| 2 | 欠料 / 需求计算 | Tfrmwlxq · TfrmNeedPmCata · TfrmNoDoQuantity | edit_MaterilNeed 系列 · look_clxq | materialNeedCata/Details · wlxhFinishedQuan | 最多 7 级展开 |
| 3 | 多机台排产 | TfrmNewPm · Tfrm2025GyPmDet · TfrmPmDetails1 · TfrmPmOrder | edit_SchedulDetails · edit_order_job | orderSchedulDetails · scheduleTotalInfo · khddPmDetails | 产能/交期/模具共同约束 |
| 4 | 完成分配 / 末行超产 | TfrmDOforOrder · TfrmDoAllDetails | cacu_khddPmDetails · edit_order_job | khddPmDetails · khddcpzpgxb | 主 / 子计划累计与剩余量 |

## ③ 变体 / 分支（正常·边界·纠正·失败）
- [正常] 产品工程→路线/BOM→欠料→多机排产→完成分配
- [边界] 同义加工号 samePmno / normalPmno、组合工序、备货
- [边界] 末行超产分配（lastRow / beforeMinus）
- [纠正] 冻结 / 暂停 / 关计划
- [边界] BOM 第 7 级及超过 7 级

## ④ 待证疑点（源码已读出但需真实案例确认）
- look_clxq 最多 7 级展开；超过 7 级如何处理
- 订单库存按 交期 → 单号 → 行号 先后分配
- 可发货是否加回；负需求如何在外层显示
- TfrmNewPm 日期 / 产能来源与自比较关联 需实证

## ⑤ 原输出与关闭条件
- 作业令 / 流转卡
- 欠料 / 需求清单
- 订单流转
- 设备计划（含主/子累计、间隔日期、余量）

## ⑥ 关联材料与线索
- 需补材料（G）：G-01 / G-05 / G-06 / G-08
- 命名线索（LC）：LC-01913

---
*本文件由 `脚本/build_case_process.py` 依据 45 / 47 生成。*

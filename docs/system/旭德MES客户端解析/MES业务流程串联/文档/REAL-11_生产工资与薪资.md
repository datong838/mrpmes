# REAL-11 · 生产工资与薪资
> 域：② 生产与排产 / ⑬ 薪资管理｜优先级：P0｜确认岗：薪资 / 主管｜对应主干：P2 · S3｜归属：`MES业务流程串联/文档/`｜**只读**
## ① 案例业务流程图
见上级 `MES_业务全链路.html` 或 `MES_案例业务流程.html` 的对应章节（含正常链与变体分支 SVG）。
## ② 链路明细（阶段 → 窗体 → 存储过程 → 数据表）
| # | 阶段 | 关键窗体 | 存储过程 | 数据表 | 说明 |
|--:|---|---|---|---|---|
| 1 | 报工分摊 / 计件基础 | TfrmOtherGySccl · TfrmWagesRpt | edit_FinishDetails | produceFinishDetails · produceWorkers | 多人同一报告头多行 |
| 2 | 工价 / 系数维护 | view_wages_standard · 路线工价 | edit_* 工价 | view_wages_standard · produceRoadMap |  |
| 3 | 计算工资 | TfrmWagesRpt（生产工资 / 计算工人工资） | （客户端四套 SQL，直连） | salaryData · salaryCatalog | 非存储过程，客户端直连 |
| 4 | 保存 / 发布 | TfrmWagesRpt | （客户端保存） | salaryData | 发布 vs 支付区别 |

## ③ 变体 / 分支（正常·边界·纠正·失败）
- [正常] 单人计件 / 计重
- [正常] 多人数等分
- [正常] 权重分摊
- [边界] 特殊部门
- [边界] 质量非合格 / 退货 / 跨月补录
- [纠正] 手工修改并保存

## ④ 待证疑点（源码已读出但需真实案例确认）
- TfrmWagesRpt 四套 SQL：已存 wages、数量或重量/1000×工价/人数 ROUND2、(addPrice×weight+quantity×price)×权重…
- 各页分别用哪一套计算式
- 连接倍增及「先分再舍入」的差额如何处理

## ⑤ 原输出与关闭条件
- 匿名 每人每行 工资明细
- 月汇总 / 原保存报表
- 调整项（不得默认等于工资发放 / 社保全过程）

## ⑥ 关联材料与线索
- 需补材料（G）：G-01 / G-05 / G-09 / G-08
- 命名线索（LC）：—

---
*本文件由 `脚本/build_case_process.py` 依据 45 / 47 生成。*

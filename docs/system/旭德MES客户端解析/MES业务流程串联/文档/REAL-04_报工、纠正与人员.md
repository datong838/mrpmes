# REAL-04 · 报工、纠正与人员
> 域：② 生产与排产｜优先级：P0｜确认岗：车间 / 模具 / 薪资｜对应主干：P2｜归属：`MES业务流程串联/文档/`｜**只读**
## ① 案例业务流程图
见上级 `MES_业务全链路.html` 或 `MES_案例业务流程.html` 的对应章节（含正常链与变体分支 SVG）。
## ② 链路明细（阶段 → 窗体 → 存储过程 → 数据表）
| # | 阶段 | 关键窗体 | 存储过程 | 数据表 | 说明 |
|--:|---|---|---|---|---|
| 1 | 报工新增 add | TfrmOtherGySccl 工序报工 · 扫码报工 | edit_FinishDetails 系列 | produceFinishDetails · produceFinishCata | 完工上报＝业务主干起点 |
| 2 | 报工更正 upe | TfrmOtherGySccl | edit_FinishDetails | produceFinishDetails（旧行撤回 / 新行增加） | 有旧行 / 无旧行 两分支 |
| 3 | 报工删除 del | TfrmOtherGySccl | edit_FinishDetails | produceFinishDetails |  |
| 4 | 人员 / 责任部门 | Tfrmxgyg 员工工序资格 | edit_FinishDetails（写 produceWorkers） | produceWorkers · view_produce_workerCount | 跨班多人 · 头 / 行关联 |
| 5 | 模具 / 工资联动 | Tfrmmjsyjl · TfrmWagesRpt | edit_mjsyjl · edit_FinishDetails | mjsyjl · produceWorkers | 试模 / 生产，工价来源 |

## ③ 变体 / 分支（正常·边界·纠正·失败）
- [正常] add 新增
- [纠正] upe 有旧行
- [纠正] upe 无旧行
- [纠正] del 删除
- [纠正] 改产品 / 加工号 / 部门 / 质量 / 日期 / 人员
- [边界] 跨班多人、试模 / 生产
- [边界] 已发或已结后的纠正

## ④ 待证疑点（源码已读出但需真实案例确认）
- 撤旧加新的顺序；人员头 / 行关联关系
- OUTPUT 返回值与提前 RETURN 的处理
- 入口是否存在外层 ADO 事务（无显式 BEGIN 不等于没有）
- 数量更正不能只验证报工行，需连带库存 / 计划 / 模具

## ⑤ 原输出与关闭条件
- 原报工单
- 工资 / 模具 / 计划 / 库存 前后对照
- 失败提示与拒绝条件
- 无旧行时的新行序

## ⑥ 关联材料与线索
- 需补材料（G）：G-01 / G-02 / G-08
- 命名线索（LC）：LC-01826 / LC-01827 / LC-01828 / LC-01829

---
*本文件由 `脚本/build_case_process.py` 依据 45 / 47 生成。*

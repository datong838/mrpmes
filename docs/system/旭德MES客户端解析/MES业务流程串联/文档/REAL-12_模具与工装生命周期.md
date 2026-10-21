# REAL-12 · 模具与工装生命周期
> 域：③ 模具管理｜优先级：P1｜确认岗：模具 / 采购｜对应主干：P5｜归属：`MES业务流程串联/文档/`｜**只读**
## ① 案例业务流程图
见上级 `MES_业务全链路.html` 或 `MES_案例业务流程.html` 的对应章节（含正常链与变体分支 SVG）。
## ② 链路明细（阶段 → 窗体 → 存储过程 → 数据表）
| # | 阶段 | 关键窗体 | 存储过程 | 数据表 | 说明 |
|--:|---|---|---|---|---|
| 1 | 入库 / 验收（共模） | TFrmshtzd · TfrmVerifyIntoStock 模具核准入库 | edit_mjshd · edit_shd | clshdml · clshdnr · mjqcxx | 走材料审核单体系 |
| 2 | 台账 / 库位 | Tfrmmjgl 模具管理 · TfrmChangeModalPosition | look_all_mjxx | mjqcxx · modelInOut | 启用 / 报废 / 核准报废 |
| 3 | 试模 / 生产使用 | Tfrmmjsyjldj · Tfrmmjgzk 模具跟踪卡 | edit_mjsyjl · edit_modelInOut | mjsyjl · modelInOut · wlztz | 跟踪卡 = 挤压工位核心凭证 |
| 4 | 维护 / 借还 / 返修 | TfrmModelDay · TfrmModInOut 模具返修出入厂 | edit_modelWhjl · edit_modelInOut | modelWhjl · modelInOut |  |
| 5 | 报废 / 费用结算 | Tfrmmjbfsj 模具报废 · Tfrmmjfyjs 模具费用结算 | del_modal · look_mjfyjs | mjqcxx · cljhcgdnr | 核准报废（权限项） |

## ③ 变体 / 分支（正常·边界·纠正·失败）
- [正常] 采购/共模/验收入库 → 试模 → 维护/借还 → 报废
- [边界] 收费保证 / 减免
- [边界] 同模号不同物料 / 换机
- [纠正] 重复收货

## ④ 待证疑点（源码已读出但需真实案例确认）
- look_order_store 实际为模具统计、与 look_all_mjxx 同体；双源使用是否重复
- 无 01 状态分支
- 1005.05 重复校验豁免、体积 2.7×0.7、入库前 3 天范围 需企业解释

## ⑤ 原输出与关闭条件
- 模具台账 / 跟踪卡 / 日常统计 / 费用结算
- 多源吨位、寿命、持有状态与报废恢复 前后

## ⑥ 关联材料与线索
- 需补材料（G）：G-01 / G-06 / G-08
- 命名线索（LC）：—

---
*本文件由 `脚本/build_case_process.py` 依据 45 / 47 生成。*

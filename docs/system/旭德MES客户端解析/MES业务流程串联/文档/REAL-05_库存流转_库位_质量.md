# REAL-05 · 库存流转 / 库位 / 质量
> 域：⑧ 材料出入库与库存｜优先级：P0｜确认岗：仓管 / 生产｜对应主干：P2 · P11｜归属：`MES业务流程串联/文档/`｜**只读**
## ① 案例业务流程图
见上级 `MES_业务全链路.html` 或 `MES_案例业务流程.html` 的对应章节（含正常链与变体分支 SVG）。
## ② 链路明细（阶段 → 窗体 → 存储过程 → 数据表）
| # | 阶段 | 关键窗体 | 存储过程 | 数据表 | 说明 |
|--:|---|---|---|---|---|
| 1 | 自产入库 | TfrmOtherGySccl · TfrmViewInnerDoDetaisl | edit_FinishDetails · cacu_flow_wlGyStore | produceFinishDetails · wlGyStore | 成型自产合格 |
| 2 | 同部门移位 / 跨部门调拨 | TfrmBusiFlowData · 内部库存明细帐 | edit_clckdnr 系列 | wlGyStore · clpdbnr | sourcePosition / storePosition |
| 3 | 外协侧库存 | TfrmViewOutDoDetaisl 外协加工明细 | edit_outDoCkd / edit_outDoRkd | outDoCkDetails · outDoRkDetails | 外发在制品 |
| 4 | 报废 / 返工恢复 | 质检与库存联动 | DB_* 质量过程 | qaState · scrapFlag | 报废 0/1/2 ↔ qaState 0/2/1 |
| 5 | 销售接收 / 退货 | Tfrmxsfhlr · Tfrmxsthml | edit_xsfhdnr · edit_thjl | xsfhdnr · thjlnr |  |

## ③ 变体 / 分支（正常·边界·纠正·失败）
- [正常] 自产合格
- [边界] 待返工
- [纠正] 报废 → 返工恢复
- [正常] 同部门移位 / 跨部门调拨
- [边界] samePmno 合并 / 不合并
- [边界] 批号合并 / 不合并
- [边界] 期初与历史切点
- [边界] 客户逾期 / 呆滞，需求 = 已发量边界

## ④ 待证疑点（源码已读出但需真实案例确认）
- 2024 库存含报废；2026 总量排报废；2027 历史从 2025-07-01
- 明细两 Memo 库位处理不同，一版移出列用 storePosition
- look_2025khStore 逾期 / 呆滞在等量边界可能同时命中
- 需选用版本并解释原值，不能擅改原结果

## ⑤ 原输出与关闭条件
- 同截止 内部明细 / 汇总
- 流转平衡
- 实物盘点与标准支对照
- 零库存 / 报废 / 退货 / 供应商虚拟仓 逐项

## ⑥ 关联材料与线索
- 需补材料（G）：G-01 / G-08 / G-09
- 命名线索（LC）：—

---
*本文件由 `脚本/build_case_process.py` 依据 45 / 47 生成。*

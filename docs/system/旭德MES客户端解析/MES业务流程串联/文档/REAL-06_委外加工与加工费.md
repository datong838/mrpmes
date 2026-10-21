# REAL-06 · 委外加工与加工费
> 域：④ 委外加工｜优先级：P0｜确认岗：委外 / 采购 / 仓管｜对应主干：P4｜归属：`MES业务流程串联/文档/`｜**只读**
## ① 案例业务流程图
见上级 `MES_业务全链路.html` 或 `MES_案例业务流程.html` 的对应章节（含正常链与变体分支 SVG）。
## ② 链路明细（阶段 → 窗体 → 存储过程 → 数据表）
| # | 阶段 | 关键窗体 | 存储过程 | 数据表 | 说明 |
|--:|---|---|---|---|---|
| 1 | 委外出库 | Tfrmwljgdlr 委外加工出库单编辑 | edit_outDoCkd · edit_outDoBill | outDoCkdCata · outDoCkDetails | 外发在制品 |
| 2 | 外协单价 / 产能维护 | TfrmEditOutDoPriceSettle 外协价格与产能 | edit_outDoCapactiyPrice | outDoCapacityPrice | 需审核 |
| 3 | 委外入库 / 部分返回 | Tfrmwjgrknr2 委外加工入库单编辑 | edit_outDoRkd | outDoRkdCata · outDoRkDetails | 与生产完工共用结转引擎 |
| 4 | 委外结算 | TfrmBatchOutDoJS 委外批量结算 | edit_outDoBill | outDoBillCata/Det | 进采购发票 / 应付 |

## ③ 变体 / 分支（正常·边界·纠正·失败）
- [正常] 发出 → 部分返回 → 结算
- [边界] 无订单 / 辅料 / 倍长 / 待返工 / 报废 / 返工
- [纠正] 改旧行 / 换供应商 / 删除
- [边界] 跨工序设备归属

## ④ 待证疑点（源码已读出但需真实案例确认）
- 新量 × lenMulti 与 旧量 FLOOR((len−40)/(orderLen+3)) 不对称
- scrapFlag 0/1/2 映射 qaState 0/2/1
- 新旧返工采购累计不同；设备 TOP1 无排序关联 需确认
- lenMulti 来源需确认

## ⑤ 原输出与关闭条件
- 供应商在外账
- 回厂库存
- 采购到货 / 订单 / 计划完工
- 加工结算与逆向恢复

## ⑥ 关联材料与线索
- 需补材料（G）：G-02 / G-05 / G-08
- 命名线索（LC）：LC-00733

---
*本文件由 `脚本/build_case_process.py` 依据 45 / 47 生成。*

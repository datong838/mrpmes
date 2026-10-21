# REAL-09 · 销售结算、定价与开票
> 域：⑥ 销售结算与应收｜优先级：P0｜确认岗：结算 / 财务｜对应主干：P8｜归属：`MES业务流程串联/文档/`｜**只读**
## ① 案例业务流程图
见上级 `MES_业务全链路.html` 或 `MES_案例业务流程.html` 的对应章节（含正常链与变体分支 SVG）。
## ② 链路明细（阶段 → 窗体 → 存储过程 → 数据表）
| # | 阶段 | 关键窗体 | 存储过程 | 数据表 | 说明 |
|--:|---|---|---|---|---|
| 1 | 销售定价 / 报价审核 | Tfrmsailprice · TfrmSailPriceAudit · TfrmBatchAdjustSalePrice | edit_bjxx · edit_prate | sailprice · khddnr | 定价方式 + 批量调整 + 送审 |
| 2 | 销售结算单 | Tfrmjsdlr · TfrmChooseJsdnr | edit_xsjsdnr · edit_2025xsjsdnr | xsjsdml · xsjsdnr | 多发货合并 / 部分结算 |
| 3 | 销售发票 | TfrmBillCatalog · TfrmEdtBill | edit_sailBill | sailBillCat · sailBillDet | 含税 / 未税、币种 |
| 4 | 未开票 / 对账 | Tfrmyskwkpmx · TfrmHtAccBook 黄田对账 | look_* 系列 | xsjsdnr · accBookDetails |  |

## ③ 变体 / 分支（正常·边界·纠正·失败）
- [正常] 多发货合并 / 部分结算
- [正常] 重量 / 支 / 米 计价
- [边界] 含税 / 未税、不同币种
- [边界] 缺市场价 / 手工金额
- [纠正] 折让 / 退货、作废发票

## ④ 待证疑点（源码已读出但需真实案例确认）
- edit_sailBill 的 zf 只撤来源累计；发票自身作废在哪个入口
- ABS / 负量符号与提前 return
- 源码 result 为 char(2) 却装 4 位错误码，如何由客户端解释

## ⑤ 原输出与关闭条件
- 报价审核
- 原结算单
- 发票完整输出（每行/小计/头税价/未开票及冲销前后）

## ⑥ 关联材料与线索
- 需补材料（G）：G-01 / G-05 / G-06 / G-08
- 命名线索（LC）：LC-01017 / LC-02345

---
*本文件由 `脚本/build_case_process.py` 依据 45 / 47 生成。*

# REAL-10 · 应收应付、资金与票据
> 域：⑥ 销售结算与应收 / ⑦ 采购与应付资金｜优先级：P0｜确认岗：会计 / 出纳｜对应主干：P8 · P9｜归属：`MES业务流程串联/文档/`｜**只读**
## ① 案例业务流程图
见上级 `MES_业务全链路.html` 或 `MES_案例业务流程.html` 的对应章节（含正常链与变体分支 SVG）。
## ② 链路明细（阶段 → 窗体 → 存储过程 → 数据表）
| # | 阶段 | 关键窗体 | 存储过程 | 数据表 | 说明 |
|--:|---|---|---|---|---|
| 1 | 应收：预收 / 关联公司 / 铺底 / 未来票据 | Tfrmyszkml · Tfrmyszkrjz 资金日记账 | edit_wlztz · edit_yfwlztz | wlkqcye · wlztz |  |
| 2 | 应付六来源（采购/模具/委外/运输/调整/期初） | Tfrmyfkbook · TfrmOutDoBillCata 采购发票 | edit_yfkqcye · edit_outDoBill | yfkqcye · yfwlztz |  |
| 3 | 收付 / 部分核销 / 多单 | TfrmCapitalMain 资金台帐 · TfrmChooseHkhl | edit_fkrjz | fkrjz · hkhl | 一款多单 |
| 4 | 承兑背书 / 冻结 / 找零 / 拆分 | TfrmChooseHkhl · TfrmCapitalMain | edit_fkrjz · hkhlHonourDet | hkhlHonourDet | 票据台账 |
| 5 | 跨期反核 / 关账限制 | TFrmfjz 反记账 | db_fjz | kjqj · fkrjz |  |

## ③ 变体 / 分支（正常·边界·纠正·失败）
- [正常] 应收含预收/关联公司/铺底/未来票据回还
- [正常] 应付采购/模具/委外/运输/调整/期初 六来源
- [边界] 收付部分核销 / 多单
- [边界] 承兑背书 / 冻结 / 找零 / 拆分
- [纠正] 跨期反核销

## ④ 待证疑点（源码已读出但需真实案例确认）
- look_yszk_zz 累计重算与当月头金额不同
- look_yfkye 账面 / 总余额口径不同
- new 应付明细更早且无运输支
- 发票修改来源 0 撤旧、到期 GETDATE、固定历史日期、同账户转入出

## ⑤ 原输出与关闭条件
- 同截点 应收应付总账 / 明细 / 未开票
- 资金流水 / 上期余额
- 票据台账（注明运行日期）

## ⑥ 关联材料与线索
- 需补材料（G）：G-01 / G-02 / G-06 / G-08
- 命名线索（LC）：—

---
*本文件由 `脚本/build_case_process.py` 依据 45 / 47 生成。*

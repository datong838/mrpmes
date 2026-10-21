# REAL-13 · 采购 / 材料收货质检 / 废铝换棒
> 域：⑦ 采购与应付资金 / ⑧ 材料出入库｜优先级：P1｜确认岗：采购 / 收货 / 质检｜对应主干：P3｜归属：`MES业务流程串联/文档/`｜**只读**
## ① 案例业务流程图
见上级 `MES_业务全链路.html` 或 `MES_案例业务流程.html` 的对应章节（含正常链与变体分支 SVG）。
## ② 链路明细（阶段 → 窗体 → 存储过程 → 数据表）
| # | 阶段 | 关键窗体 | 存储过程 | 数据表 | 说明 |
|--:|---|---|---|---|---|
| 1 | 申请 / 核准采购 | Tfrmclcgsj 申请物料明细 · TfrmSetBuyQauantityAndGys 核准采购 | edit_MaterilNeed · audit_clcgdnr | materialNeedCata/Details · cljhcgdnr |  |
| 2 | 暂收 / 缺价 | TFrmclrkxx 入库单 | edit_newclrkd · edit_rkdpldh | clrkdml · clrkdnr | pmFee / 价精度 |
| 3 | 入库 / 质检 | TFrmrkd 入库单登记表 · TFrmmyclpdb 物料盘点表 | edit_clrkd · edit_shd · edit_wlfl | clrkdml · clrkdnr · clshdml · clzj |  |
| 4 | 退货 | （入口待确认） | edit_shd（无 del 分支） | clshdml · clshdnr | 整单删除入口不明 |
| 5 | 废铝换棒 | TfrmWasteAlCata · TfrmWasteAlRkCata | edit_wastOut · edit_wastAlRk | wasteOutCata/Details · wasteAlRkCata/Details | 铝棒循环补给 |

## ③ 变体 / 分支（正常·边界·纠正·失败）
- [正常] 申请→核准采购→暂收/缺价→入库/质检→退货→票
- [边界] 多采购串关联
- [纠正] 改料 / 改量 / 改来源 / 删单
- [正常] 废铝出 → 铝棒回厂及差额

## ④ 待证疑点（源码已读出但需真实案例确认）
- 采购关联串 <号#量=行> 格式与注释不一致
- edit_clrkd / newclrkd 价精度 / pmFee 不同；upe 无旧行时 rkly 硬 01
- edit_shd 没有 del 分支 → 哪个入口负责整单删除

## ⑤ 原输出与关闭条件
- 申请 / 合同 / 收货 / 入库 / 退货
- 材料质量与库存
- 采购 已购 / 已收
- 废铝换棒台账 前后

## ⑥ 关联材料与线索
- 需补材料（G）：G-01 / G-02 / G-05 / G-08
- 命名线索（LC）：—

---
*本文件由 `脚本/build_case_process.py` 依据 45 / 47 生成。*

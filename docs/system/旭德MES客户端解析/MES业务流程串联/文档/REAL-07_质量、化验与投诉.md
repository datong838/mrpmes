# REAL-07 · 质量、化验与投诉
> 域：⑪ 质检化验｜优先级：P0｜确认岗：检验 / 质量｜对应主干：P6｜归属：`MES业务流程串联/文档/`｜**只读**
## ① 案例业务流程图
见上级 `MES_业务全链路.html` 或 `MES_案例业务流程.html` 的对应章节（含正常链与变体分支 SVG）。
## ② 链路明细（阶段 → 窗体 → 存储过程 → 数据表）
| # | 阶段 | 关键窗体 | 存储过程 | 数据表 | 说明 |
|--:|---|---|---|---|---|
| 1 | 铝棒化验 | Tfrmhysjlr 铝棒化验数据录入 | edit_hysj | rllhysj | 成分投入 |
| 2 | 质检标准 / 项目 | TfrmQaItems · TfrmChooseQaItem | edit_zjd · DB_AddZJD / DB_DelZJD | qaItem · qaItemType · jcyzl · zjlcd | 数值 / 字符 / 图片 标准 |
| 3 | 质检记录 | TfrmQaDataCata · TfrmEditQaRecorder | DB_AddZJXX · DB_CancelZJXX · DB_EditCpzjd | qaItemRecorder · qaItem | 多样本 / 边界值 |
| 4 | 放行 / 待返工 / 报废 | 质检与库存联动 | DB_* 质量过程 | qaState · scrapFlag |  |
| 5 | 投诉关联 / 报告 | TfrmEditWlQuInfo · TfrmQaLblSet · TfrmVieQaItemPdf | edit_quInfo | wlQuInfo · lblSetDetails | wlQuInfo.ftpFileName 关联服务层 |

## ③ 变体 / 分支（正常·边界·纠正·失败）
- [正常] 数值 / 字符 / 图片 标准
- [正常] 多个样本
- [边界] 边界值 / 空结果 / 超限
- [边界] 放行 / 待返工 / 报废
- [纠正] 收料质检撤销
- [正常] 客户投诉关联整改、铝棒化验

## ④ 待证疑点（源码已读出但需真实案例确认）
- 判定发生在 事件 / 过程 / 人工 哪一层
- 空结果是否算合格；qaState 与 scrapFlag 不能直接同码复用
- 标准变更是否追溯改写历史报告

## ⑤ 原输出与关闭条件
- 完整质检报告 / 化验输出
- 审核角色
- 库存与返工归属
- 图片 / 参数模板、未通过及撤检提示

## ⑥ 关联材料与线索
- 需补材料（G）：G-09 / G-01 / G-08
- 命名线索（LC）：—

---
*本文件由 `脚本/build_case_process.py` 依据 45 / 47 生成。*

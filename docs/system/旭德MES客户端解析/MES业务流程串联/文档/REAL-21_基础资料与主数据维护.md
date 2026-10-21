# REAL-21 · 基础资料与主数据维护
> 域：⑩ 基础资料与主数据｜优先级：P1｜确认岗：主数据责任岗（工程 / 采购 / 销售 / 设备 / 人事）｜对应主干：S1｜归属：`MES业务流程串联/文档/`｜**只读**
## ① 案例业务流程图
见上级 `MES_业务全链路.html` 或 `MES_案例业务流程.html` 的对应章节（含正常链与变体分支 SVG）。
## ② 链路明细（阶段 → 窗体 → 存储过程 → 数据表）
| # | 阶段 | 关键窗体 | 存储过程 | 数据表 | 说明 |
|--:|---|---|---|---|---|
| 1 | 物料主数据（类别 / 物料 / 价格） | Tfrmclxx 物料基础信息 · Tfrmclxxxg 物料信息编辑 | edit_wlxx · edit_wlfl · 作废价格 | pubclxx · khGoodsDetails · wlmz · sailprice | 新类别 / 修改物料 / 待审核物料 / 作废价格 |
| 2 | 产品工程 / 型号规格与技术附件 | Tfrmzzwlmz 产品工程 · Tfrmzzwlmzxg 产品工程数据编辑 | edit_new_gyxx · edit_cpzpgx · edit_wlxx | wlmz · wlPmNo · wlxhPmNoCapacity · outDokhDetails | 锁定 / 解锁产品 · 确认图纸 / 文件 · 同义型号（chooseSameWlxh） |
| 3 | 客户 / 供应商往来主数据 | Tfrmkhxg 往来企业信息编辑 | edit_khxx（入口待确认） | khxx（客户 / 供应商身份与地区字段） | 保存 / 取消 · 名称可见性 / 地区 / 身份 |
| 4 | 定价 / 报价主数据 | Tfrmeditprice 定价编辑 · Tfrmsailprice 销售定价 | edit_bjxx · edit_prate | sailprice · khddnr | 新建 / 保存 / 删除一行 / 打印 |
| 5 | 设备 / 工艺参数主数据 | Tfrmscsb 设备信息 | edit_sbxx | pubsbxx · pubgyxx · temp_sbxx | 修改设备资料 / 删除设备 / 产能参数 |
| 6 | 部门与人员主数据 | Tfrmygxx 部门与员工信息 · Tfrmxgyg 员工信息编辑 | edit_ygxx · edit_czqx | pubygxx · pubYgxxTips · pubbmxx · employeeStation | 入转离 / 兼岗 / 班组工序资格 |
| 7 | 主数据引用与对账（产品进出存） | TfrmCpJxc 产品进出存报表 | look_* 系列 | yearInitStoreForMegerPh · clpdbnr · temp_store · xsfhdnr | 跨多表引用：主数据 → 库存 / 发货 / 结算 |

## ③ 变体 / 分支（正常·边界·纠正·失败）
- [正常] 新增 物料 / 产品 / 客户 / 设备 / 人员 主数据
- [正常] 修改 / 停用 / 作废（价格作废、物料作废）
- [正常] 物料类别 新增 / 修改 / 删除
- [边界] 待审核物料 → 审核通过 / 驳回
- [边界] 图纸 / 技术附件 / 文件确认、产品锁定 / 解锁
- [边界] 同义型号（选择同义型材）
- [边界] 客户 地区 / 身份 / 名称可见性 变更
- [失败] 重名 / 重复编码 / 被下游引用时停用

## ④ 待证疑点（源码已读出但需真实案例确认）
- Tfrmeditprice 定价编辑 / Tfrmkhxg 往来企业信息编辑 / Tfrmxgyg 员工信息编辑 在《窗体功能全解》中关联表为空 → 其写入路径不在静态过程清单内，可能客户端直连或动态 SQL，须 G-09 补证
- ★ 基础资料是全部主干的共享上游：物料 / 产品 / 客户 / 人员 / 单位一处变更，P1 订单、P2 排产与报工、P3 采购、P6 质检、P7 发货 均受影响，变更影响面须由真实案例界定
- 物料 / 产品的停用、作废是否级联历史单据（khddnr / produceFinishDetails / clpdbnr）需实证
- 引用面很宽：Tfrmclxx→khGoodsDetails / pubclxx / sailprice；Tfrmygxx→pubygxx(24) / pubYgxxTips(23)；Tfrmscsb→pubsbxx(14)；Tfrmzzwlmz→wlmz(32) / wlPmNo(21)
- 同义型号（同义型材 wlxh）与产品锁定的业务含义须企业解释（G-05 / G-11）

## ⑤ 原输出与关闭条件
- 物料 / 产品 / 客户 / 供应商 / 设备 / 人员 / 定价 的完整主数据清单（脱敏样本）
- 类别 / 停用 / 作废 的级联范围与历史单据影响
- 待审核物料、图纸 / 文件确认、产品锁定 的前后状态
- 主数据变更后被引用链路（P1 / P2 / P3 / P6 / P7）的下游前后对照

## ⑥ 关联材料与线索
- 需补材料（G）：G-01 / G-05 / G-07 / G-09 / G-11 / G-08
- 命名线索（LC）：LC-01622 / LC-01826 / LC-01827 / LC-01828 / LC-01829 / LC-01913

---
*本文件由 `脚本/build_case_process.py` 依据 45 / 47 生成。*

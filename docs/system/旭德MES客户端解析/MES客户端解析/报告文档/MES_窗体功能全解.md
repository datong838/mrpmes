# MES 桌面客户端 · 窗体功能全解

> 来源：`E:\MES\XDAPP.exe` 内嵌 Delphi DFM 窗体资源（293 个窗体）静态解析。**纯本地只读，未连库、未运行客户端、未写 E:\MES。**

## 0. 总览

| 指标 | 数值 |
|---|---|
| 窗体（含 DFM 资源） | **293** |
| 拿到中文标题 | 292 |
| 带数据网格（可推表） | 142 |
| 主菜单项（TFRMMAIN） | **134** |
| 主菜单分组 | 14 |
| 业务导航按钮（Tfrmguid） | 28 |
| 业务域 | 20 |

> 注：全量提取到 357 个 `Tfrm*` 类名，其中 293 个有独立窗体资源；其余 64 个是**屏幕/布局变体**（后缀 H/L/X/T/D/P 或数字），与基窗体同功能。

## 1. 主菜单能力树（TFRMMAIN）

这是客户端**唯一的主菜单**（Delphi `TMainMenu`），库中无菜单表 —— 菜单是硬编码的。

**工具条区：** Label2 · 软件已到期，请按合同付清余款 · Label4 · Label5 · Label7 · Label8 · yes · Label10 · Label12 · Label13 · Label14 · Label15 · 重新注册 · - · 今日物料库存 · 物料待检信息 · 发货清单 · 发布消息 · 退出

### 基础资料（21 项）

- 使用单位信息
- 部门与员工
- 职务体系
- 往来企业资料
- 资金帐户
- 工艺工序
- 生产设备
- 库位设置
- 打印模版设置
- 质检报告模板
- 物料信息
- 材料材质
- 产品工程
- 文档管理
- 外协价格与产能
- 旧产能设定
- 铝锭价格
- 通用质检标准
- 期初物料库存
- 期初应付余额
- 应收帐款余额

### 能耗（3 项）

- 表设置
- 抄表
- 分摊统计

### 采购（5 项）

- 采购询价
- 采购计划
- 采购/加工发票
- 应付款调整
- 应付帐款台帐

### 生产（28 项）

- 班组工作日历
- 产能日历
- 欠料与排产
- 排产明细
- 未产型材与棒量
- 作业令
- 订单日历
- 计划日历
- 产品流转平衡表
- 产量日历
- 班组生产日历
- 材质日历
- 色质日历
- 扫码报工
- 生产流转调整
- 生产流转
- 生产工资
- 质检记录
- 委外出库
- 委外入库
- 外协库存
- 产能分析
- 物料需求分析
- 滞留材料报警
- 设备报修与维护
- 物料生产流转
- 铝棒化验数数据
- 异常成品率

### 套保（2 项）

- 期货交易
- 铝价采销对比

### 成本统计（2 项）

- 产品消耗统计
- 超物料计划报表

### 物料（11 项）

- 申请物料
- 采购入库
- 物料领用
- 废铝出库单
- 废铝加工铝棒返厂
- 物料盘点调整
- 原辅料库存
- 产品库存
- 物料月末结帐
- 物料差异分配
- 部门消耗统计

### 模具工装（6 项）

- 模具工装入库
- 模具工装台账
- 模具工装使用
- 模具工装维护
- 模具工装返修
- 日常统计

### 资金（3 项）

- 资金日记账
- 资金台帐
- 资金计划

### 销售（19 项）

- 销售定价
- 订单管理
- 理论订单库存
- 发货通知
- 配车发货
- 皇田对账
- 运费管理
- 销售退回
- 客户投诉
- 结算交易单
- 销售发票
- 销售运费台账
- 其它销售费用
- 业务费用结算
- 应收帐款调整
- 应收账款余额
- 销售汇总
- 产品分布
- 销售反馈信息

### 报表（3 项）

- 模版打印
- 质检报告
- 客户化报表...

### 系统（11 项）

- 锁定桌面
- 业务导航
- 消息
- 结算/会计期间
- 单据锁定
- 操作权限
- 月度反记账
- 完工数检查
- 导入数据
- 导入明显账
- 操作日志

### 窗口（4 项）

- 垂直并立
- 水平并立
- 叠层
- 排列图标

### 帮助（2 项）

- 每天知道多一点
- 帮助主题

## 2. 业务导航（Tfrmguid，28 个入口）

客户信息 | 销售报价 | 销售订单 | 订单进度 | 生产排产 | 质量检验 | 原辅库存 | 外协出库 | 外协入库 | 欠料表 | 生产流转 | 交易结算 | 配车发货 | 模具台账 | 模具入库 | 采购计划 | 物料领用 | 应收账款 | 货款回笼 | 采购入库 | 采购发票 | 发货通知 | 申请物料 | 产品工程 | 产品库存 | 外协库存 | 扫码报工 | 注销

## 3. 窗体分域统计

| 业务域 | 窗体数 | 代表窗体 |
|---|--:|---|
| ① 客户订单 | 19 | 调整订单交货期、调整订单数量、更改订单材质、订单录入 |
| ② 生产与排产 | 35 | 生产线状态、工序排产、超计划消耗、生产产量日历 |
| ③ 模具管理 | 14 | 模具送/返修单、模具报废、模具费用结算、模具管理 |
| ④ 委外加工 | 9 | 委外批量结算、外协价格与产能编辑、外协价格与产能、外协加工明细 |
| ⑤ 销售发货 | 8 | 期初发货/产量、发货通知一览、发货单通知录入、发货明细 |
| ⑥ 销售结算与应收 | 18 | 销售发票、销售发票编辑、资金日记账、黄田对账 |
| ⑦ 采购与应付资金 | 18 | 材料采购价格对比、资金帐号、资金台帐、资金计划 |
| ⑧ 材料出入库与库存 | 19 | 申请物料明细、申请物料单编辑、物料出库单录入、材料差异分类明细 |
| ⑨ 仓库与物料 | 10 | BOM--物料用量计算公式、修改库位、材料备注信息、物料基础信息 |
| ⑩ 基础资料 | 16 | 批量调整定价、包装方式、材料材质、产品进出存报表 |
| ⑪ 质检化验 | 8 | 编辑质检记录、铝棒化验数数据、铝棒化验数数据、质检记录 |
| ⑫ 设备与能源 | 10 | 能耗表编辑、抄表、能耗计量表设置、抄表目录 |
| ⑬ 薪资管理 | 1 | 生产工资报表 |
| ⑭ 文档审批 | 2 | 文档管理、文档明细 |
| ⑮ 业务费结算 | 7 | 车辆运费管理、车辆运费管理单据编辑、销售运费单、销售运费 |
| ⑯ 系统与权限 | 15 | 操作与权限、操作日志、数据修改工具、打印格式设置 |
| ⑰ 报表查询 | 4 | 部门物料消耗统计、物料序时明细帐、物料消耗统计、统计小助手 |
| ⑲ 长江铝价/期货 | 5 | 铝价采销对比、长江/上海铝锭价格、期货交易目录、期货交易流水 |
| ⑳ 通用选择器/查询弹窗 | 48 | 选择资金帐号、选择预订单、选择工序、选取采购计划单 |
| ㉑ 系统/第三方组件 | 27 | TStringGridEx Editor、关于旭德MES、业务导航 |

## 4. 全部窗体逐个说明

### ① 客户订单（19 个窗体）

| 窗体类 | 标题（中文） | 主要业务动作 | 关联数据表（按字段重合推断） | 列数 |
|---|---|---|---|--:|
| `TfrmAdjustOrderDate` | 调整订单交货期 | 确认、取消 | — | 0 |
| `TfrmAdjustOrderQauntity` | 调整订单数量 | 确认、取消 | — | 0 |
| `TfrmChangeOrderClcz` | 更改订单材质 | 确认、取消 | — | 0 |
| `Tfrmddlr` | 订单录入 | 打印预览、保存列宽、打印、新建、删除、确认订单、保存、退出、新增一行 | — | 0 |
| `TfrmDoAllDetails` | 作业令汇总 | 打印流转卡、保存列、自动调整 | — | 0 |
| `TfrmDOforOrder` | 订单生产流转 | 刷新、新建、修改、删除、驳回工艺、同步工艺、导出、退出 | produceFinishDetails(21)、yearInitStoreForMegerPh(8)、temp_store(6)、outDoCkDetails(5)、khddnr(5)、outDoRkDetails(4)、clpdbnr(4)、sailprice(4) | 42 |
| `TfrmEditOrderGy` | 编辑订单工序 | 刷新、删除、保存、退出 | khddcpzpgxb(5)、wlxhPmPrjCata(3)、pmPackage(2)、pubgyxx(2)、khddPmDetails(2) | 7 |
| `TfrmImportPreOrder` | 导入预示订单 | 删除行、保存订单、保存授权、导出、退出 | — | 0 |
| `Tfrmkhdd` | 订单管理 | 刷新、调整数量、导入订单、删除、导出、查询、整张确认、全部确认、财务审核、退出、导入日期： | khddnr(20)、temp_order(9)、khddml(8)、outDoRkDetails(5)、outDoCkDetails(5)、clpdbml(5)、wlPmNo(5)、clpdbnr(5) | 37 |
| `TfrmNormalFlow` | 订单流转编辑 | 删除一行、保存、退出、重量合计：、支数合计：、修改时间：、保存后自动新增 | — | 0 |
| `TfrmOrderDoSettle` | 订单生产工序设置 | 结算计量：、删除、上移一行、下移一行、保存、退出 | — | 0 |
| `TfrmOrderFlowDetails` | 订单生产流转明细 | 标准支合计：、合计完工：、退出 | produceFinishDetails(7)、outDoCkDetails(3)、khddcpzpgxb(2)、wlxhPmPrjCata(2)、khddPmDetails(2)、outDoRkDetails(2)、yearInitStoreForMegerPh(2)、clpdbnr(2) | 11 |
| `TfrmOrderPmDetails` | 订单日历 | 新建、删除、打印格式、打印、查询、导出、退出 | — | 0 |
| `TfrmPlanOrder` | 订单PO计划 | 刷新、保存、导出、退出 | temp_sbxx(1)、pubsbxx(1)、modelInOut(1)、outDoCkDetails(1)、khddcpzpgxb(1)、wlxhPmPrjCata(1)、produceFinishDetails(1)、khddPmDetails(1) | 3 |
| `TfrmSetDoPrintCol` | 设置作业令打印列 | 不打印项目、打印项目、取消 | — | 0 |
| `TfrmSetOrderDeliveryDets` | 订单批次交付计划 | 保存、删除、退出 | — | 0 |
| `TfrmTransOrderPm` | 调拨订单 | 本次调拨合计：、退出 | — | 0 |
| `TfrmViewOrderFlow` | 订单流转浏览 | 打印、查询、刷新、退出、合计(吨)： | produceFinishDetails(7)、outDoCkDetails(3)、yearInitStoreForMegerPh(3)、sailprice(3)、fhdnr(3)、xsfhdnr(3)、outDoRkDetails(2)、clpdbml(2) | 13 |
| `TorderPmDetailsForm` | 订单排产明细 | — | outDoCapacityPrice(2) | 6 |

### ② 生产与排产（35 个窗体）

| 窗体类 | 标题（中文） | 主要业务动作 | 关联数据表（按字段重合推断） | 列数 |
|---|---|---|---|--:|
| `TdeviceStateForm` | 生产线状态 | — | temp_sbxx(1)、pubsbxx(1) | 3 |
| `Tfrm2025GyPmDet` | 工序排产 | 合计排产：、打印、保存、删除、复制前行、退出 | — | 0 |
| `Tfrmcjhxh` | 超计划消耗 | 刷新、查询、打印、退出 | — | 5 |
| `TfrmFinishPmDetails` | 生产产量日历 | 新建、删除、打印格式、打印、查询、导出、退出 | — | 0 |
| `TfrmFinishScbzPmDetails` | 班组生产产量日历 | 新建、删除、打印格式、打印、查询、导出、退出 | — | 0 |
| `TfrmFlowData` | 流水数据 | 合计支数： | — | 0 |
| `Tfrmgx` | 工序信息 | 新增、修改、删除、刷新、退出、保存、修改工序信息、删除选中工序、新建工序类别、修改工序类别、删除工序类别 | pubgyxx(2) | 10 |
| `TfrmGyPcPower` | 工序排产权限 | 删除、刷新、退出 | pubygxx(1)、pubYgxxTips(1)、temp_delygxx(1)、pubbmxx(1)、temp_sbxx(1) | 2 |
| `Tfrmgyxg` | 工艺工序信息编辑 | 保存、新建 | — | 0 |
| `TfrmmodelView` | 图纸浏览 | — | — | 0 |
| `TfrmNeedPmCata` | 车间欠料表 | 页面刷新、单行刷新、导出、退出 | yearInitStoreForMegerPh(29)、clpdbnr(6)、temp_store(5)、produceFinishDetails(5)、sailprice(5)、outDoRkDetails(4)、outDoCkDetails(4)、xsfhdnr(4) | 32 |
| `TfrmNewPm` | 排产明细 | 调整次序、取消次序、修改交期、生成计采、计划号排序 | khddnr(11)、khddPmDetails(6)、wlxhPmPrjCata(6)、khddcpzpgxb(6)、temp_order(5)、outDoCkDetails(5)、clpdbml(5)、clpdbnr(5) | 35 |
| `TfrmNoDoQuantity` | 未产订单型材与棒量 | 刷新、导出、退出 | khddnr(5)、khddcpzpgxb(4)、orderSchedulDetails(3)、khddPmDetails(3)、outDoRkDetails(3)、outDoCkDetails(3)、wasteAlRkDetails(3)、produceFinishDetails(3) | 12 |
| `TfrmOrderStore` | 理论订单库存 | 导出、退出 | outDoRkDetails(4)、outDoCkDetails(4)、yearInitStoreForMegerPh(3)、rllhysj(3)、wasteAlRkDetails(3)、temp_order(2)、pubkhxx(2)、temp_yfkqc(2) | 7 |
| `TfrmOtherGySccl` | 工序报工 | 新建、修改、删除、打印、退出 | produceFinishDetails(10)、sailprice(6)、khddnr(5)、clpdbnr(4)、wlPmNo(4)、outDoCapacityPrice(4)、yearInitStoreForMegerPh(3)、fhdnr(3) | 19 |
| `TfrmPmAssTool` | 设备产能日历 | 导出、退出 | khddPmDetails(4)、outDoCkDetails(3)、khddcpzpgxb(3)、wlxhPmPrjCata(3)、tempMjxx2(3)、tempMjxx(3)、temp_sbxx(2)、produceFinishDetails(2) | 12 |
| `TfrmPmClczDetails1` | 材质日历 | 新建、删除、打印格式、打印、查询、导出、退出 | — | 0 |
| `TfrmPmColor` | 色质日历 | 新建、删除、打印格式、打印、查询、导出、退出 | — | 0 |
| `TfrmPmDetails1` | 生产计划日历 | 新建、删除、打印格式、打印、查询、导出、退出 | — | 0 |
| `TfrmPmMaterial` | 材质统计 | 新建、删除、打印格式、打印、查询、导出、退出 | — | 0 |
| `TfrmPmOrder` | 调整作业次序 | 确认、取消 | — | 0 |
| `TfrmPmRoadMap` | 加工编号工艺路线 | 删除、保存、解锁、退出 | — | 0 |
| `Tfrmprate` | 异常成品率 | 新建、刷新、查询、删除、打印格式、打印、退出、确认、取消 | productionrate(4)、other_sellfee_details(2) | 5 |
| `TfrmRoadMapBindPmno` | 工艺路线专用加工编号 | 删除、刷新、取消 | wlPmNo(5)、yearInitStoreForMegerPh(4)、temp_order(3)、cljhcgdnr(2)、khddPmDetails(2)、wlxhPmPrjCata(2)、sailprice(2)、clpdbnr(2) | 7 |
| `TfrmRoadMapBom` | 工艺路线物料清单 | 刷新、删除、上移、下移、确认、退出 | — | 0 |
| `TfrmScbzSchedule` | 班组工作日历 | 删除、打印格式、打印、查询、导出、退出 | — | 0 |
| `Tfrmscclfx` | 产能分析 | 打印设置、打印、查询、退出 | — | 11 |
| `TfrmSePmInterDay` | 设置间隔天数 | 取消 | — | 0 |
| `TfrmSetFinishedRate` | 设置成品率 | 确认、取消 | — | 0 |
| `TfrmViewInnerDoDetaisl` | 内部库存明细帐 | 导出、退出 | yearInitStoreForMegerPh(13)、sailprice(5)、clpdbnr(5)、outDoRkDetails(5)、outDoCkDetails(5)、xsfhdnr(5)、produceFinishDetails(5)、temp_store(4) | 21 |
| `TfrmViewNoDoSch` | 末生产计划明细 | 打印、查询、刷新、退出 | khddnr(3)、orderSchedulDetails(3)、temp_pmPricePass(2)、outDoRkDetails(2)、outDoCkDetails(2)、thjlnr(2) | 10 |
| `TfrmViewPmNoFile` | 加工图纸 | — | — | 0 |
| `TfrmViewSchedul` | 生产计划浏览 | 打印、查询、刷新、退出、合计(吨)： | orderSchedulDetails(7)、khddcpzpgxb(3)、khddPmDetails(2)、produceFinishDetails(2) | 10 |
| `TfrmWlPmFlowRpt` | 产品流转平衡表 | 刷新、导出、退出、先近先出调整 | yearInitStoreForMegerPh(29)、clpdbnr(6)、temp_store(5)、produceFinishDetails(5)、sailprice(5)、outDoRkDetails(4)、outDoCkDetails(4)、xsfhdnr(4) | 32 |
| `Tfrmwlxq` | 物料需求分析 | 导出、退出、删除 | — | 0 |

### ③ 模具管理（14 个窗体）

| 窗体类 | 标题（中文） | 主要业务动作 | 关联数据表（按字段重合推断） | 列数 |
|---|---|---|---|--:|
| `TfrmEdtModInOut` | 模具送/返修单 | 新建、保存、打印、退出 | — | 0 |
| `Tfrmmjbfsj` | 模具报废 | 确认、取消 | — | 0 |
| `Tfrmmjfyjs` | 模具费用结算 | 结算总计、导出、退出 | cljhcgdnr(3)、clshdnr(3)、mjqcxx(2) | 14 |
| `Tfrmmjgl` | 模具管理 | 刷新、费用结算、导出、修改库位、驳回报废、删除模具、退出、优化查询 | clshdnr(7)、mjqcxx(5)、cljhcgdnr(4)、mjsyjl(4)、tempMjxx2(3)、tempMjxx(3)、pubclxx(3)、yearInitStoreForMegerPh(2) | 18 |
| `Tfrmmjgzk` | 模具跟踪卡 | 导出、打印格式、打印、退出 | produceFinishDetails(5)、mjsyjl(4)、cljhcgdml(2)、wlztz(2)、cljhcgdnr(2)、wlpdjl(2)、yfwlztz(2)、khddnr(2) | 10 |
| `Tfrmmjsyjlml` | 模具使用记录目录 | 刷新、导出、退出 | mjsyjl(9)、cljhcgdnr(3)、cljhcgdml(2)、wlztz(2)、wlpdjl(2)、yfwlztz(2)、modelInOut(2)、tempMjxx2(2) | 13 |
| `Tfrmmjysjldj` | 模具使用原始记录表 | 新建、打印格式、打印、删除、保存、退出、删除一行 | — | 0 |
| `TfrmModelDay` | 模具日常维护 | 刷新、查询、打印、退出 | modelWhjl(6)、modelInOut(3)、cljhcgdnr(2)、tempMjxx2(2)、tempMjxx(2)、mjsyjl(2) | 6 |
| `TfrmModelDayEdt` | 模具日常维护单据 | 新建、刷新、删除、保存、打印格式、打印、退出 | — | 0 |
| `TfrmModelStat` | 模具日常统计 | 导出、退出 | — | 0 |
| `TfrmModInOut` | 模具返修出入厂 | 新建、导出、退出 | modelInOut(7)、modelWhjl(3)、outDoCkdCata(3)、outDoRkdCata(3)、temp_yfkqc(3)、tempMjxx2(3)、tempMjxx(3)、wasteAlRkCata(2) | 9 |
| `TFrmshdbrowes` | 模具工装入库清单 | 导出、删除、修改库位、退出、未审核 | clshdnr(16)、clrkdnr(8)、mjqcxx(7)、cljhcgdnr(6)、xsjsdnr(5)、clshdml(4)、materialNeedDetails(4)、wlpdjl(4) | 27 |
| `Tfrmshtzd` | 模具工装入库单 | 保存、删除一行、退出、已作废、删除当前采购计划、查询最大批号 | — | 0 |
| `TfrmVerifyIntoStock` | 模具核准入库--[模具使用记录] | 取消 | mjsyjl(7)、cljhcgdml(2)、wlztz(2)、cljhcgdnr(2)、wlpdjl(2)、yfwlztz(2) | 9 |

### ④ 委外加工（9 个窗体）

| 窗体类 | 标题（中文） | 主要业务动作 | 关联数据表（按字段重合推断） | 列数 |
|---|---|---|---|--:|
| `TfrmBatchOutDoJS` | 委外批量结算 | 结算计量：、取消 | — | 0 |
| `TfrmEditOutDoPriceSettle` | 外协价格与产能编辑 | 修改时间：、审核时间：、审核人：、审核、取消、保存、新建 | — | 0 |
| `TfrmOutDoPriceSettle` | 外协价格与产能 | 修改、刷新、删除、审核、取消审核、导出、退出、未审核 | outDoCapacityPrice(17)、sailprice(5)、yearInitStoreForMegerPh(4)、wlmz(4)、wlQuInfo(4)、khddnr(4)、produceFinishDetails(4)、temp_pmPricePass(3) | 29 |
| `TfrmViewOutDoDetaisl` | 外协加工明细 | 结算、批量结算、导出、退出、含盘点调整 | yearInitStoreForMegerPh(6)、outDoRkDetails(5)、outDoCkDetails(5)、tempMjxx2(4)、tempMjxx(4)、wasteAlRkDetails(4)、outDoCkdCata(3)、wasteAlRkCata(3) | 19 |
| `TfrmWjgBook` | 外协加工台帐 | 导出、批量结算、退出、含盘点调整、删除0 | — | 0 |
| `Tfrmwjgrkml2` | 委外加工入库单目录 | 刷新、结算、批量结算、导出、退出、按单号排序、按日期排序、未结算、调整、已结算 | outDoRkDetails(11)、outDoCkDetails(10)、outDoCkdCata(7)、outDoRkdCata(7)、yearInitStoreForMegerPh(7)、clpdbnr(5)、khddnr(5)、sailprice(5) | 35 |
| `Tfrmwjgrknr2` | 委外加工入库单编辑 | 打印单据、打印流转卡、删除行、查询库存、保存、退出、调整、删除当前行 | — | 0 |
| `Tfrmwljg` | 委外加工出库目录 | 刷新、结算、批量结算、导出、退出、按单号排序、按日期排序、未结算、调整、已结算 | outDoCkDetails(11)、outDoRkDetails(10)、outDoCkdCata(7)、outDoRkdCata(7)、yearInitStoreForMegerPh(7)、clpdbnr(5)、khddnr(5)、sailprice(5) | 31 |
| `Tfrmwljgdlr` | 委外加工出库单编辑 | 打印、删除、保存、退出、调整、删除当前行 | — | 0 |

### ⑤ 销售发货（8 个窗体）

| 窗体类 | 标题（中文） | 主要业务动作 | 关联数据表（按字段重合推断） | 列数 |
|---|---|---|---|--:|
| `TfrmBusiFlowData` | 期初发货/产量 | 删除、刷新、退出 | tempMjxx2(3)、tempMjxx(3)、wasteAlRkDetails(3)、yearInitStoreForMegerPh(2)、temp_store(2)、temp_pmPricePass(2)、clczxx(2)、khddnr(2) | 13 |
| `Tfrmfh` | 发货通知一览 | 刷新、打印标签、批量关闭、生成发货、导出、退出、分类排序、合计重量：、新建、修改、删除、发货确认 | khddnr(9)、fhdnr(8)、xsfhdnr(8)、temp_order(5)、yearInitStoreForMegerPh(5)、sailprice(5)、clpdbml(5)、clpdbnr(5) | 21 |
| `Tfrmfhdlr` | 发货单通知录入 | 删除、保存、打印、删除当前行、退出 | — | 0 |
| `TfrmSailDetails` | 发货明细 | 合计标准支数： | xsfhdnr(4)、xsfhdFlow(3)、xsjsdnr(3)、fhdnr(3)、xsfhdml(2)、clpdbml(2)、clpdbnr(2)、khddnr(2) | 6 |
| `TfrmSetDate` | 更改发货日期 | 确认、取消 | — | 0 |
| `TfrmSimpleFhjh` | 计划发货单 | 结算计量：、取消、确认 | — | 0 |
| `Tfrmxsfh` | 配车发货一览 | 当前选中合计：、刷新、全选、取消全选、确认对账、取消对账、打印标签、查询、导出、删除、退出、未结算、新建、修改 | xsfhdnr(10)、yearInitStoreForMegerPh(8)、khddnr(8)、temp_order(6)、fhdnr(6)、wlmz(5)、sailprice(5)、clpdbml(5) | 33 |
| `Tfrmxsfhlr` | 配车发货单录入 | 删除、保存、打印、删除当前行、退出 | — | 0 |

### ⑥ 销售结算与应收（18 个窗体）

| 窗体类 | 标题（中文） | 主要业务动作 | 关联数据表（按字段重合推断） | 列数 |
|---|---|---|---|--:|
| `TfrmBillCatalog` | 销售发票 | 刷新、查询、导出、作废、退出、调整 | sailBillCat(5)、sailBillDet(2)、outDoRkdCata(2)、outDoCkdCata(2)、temp_yfkqc(2)、accBookDetails(2)、outDoBillDet(2) | 8 |
| `TfrmEdtBill` | 销售发票编辑 | 新建、删除、选择结算单、导出、保存、退出 | xsjsdnr(10)、clrkdnr(7)、clpdbnr(7)、clshdnr(6)、clpdbml(6)、khddnr(6)、thjlnr(6)、clckdnr(5) | 17 |
| `Tfrmhkhl` | 资金日记账 | 保存、取消、新建 | — | 0 |
| `TfrmHtAccBook` | 黄田对账 | 批量读入、删除行、保存对账、导出、退出 | — | 0 |
| `Tfrmjsdlr` | 销售结算单 | 销售结算交易单、结算日期：、新建、刷新、删除、保存、退出、结算单号:、删除一行 | — | 0 |
| `Tfrmjsdml` | 销售结算单登记目录 | 销售结算单目录、刷新、新建、查询、删除、退出、新开结算单、打开当前结算单 | xsjsdml(10)、xsjsdnr(9)、khddnr(9)、clrkdnr(7)、clpdbml(6)、clpdbnr(6)、clshdnr(5)、wlpdjl(5) | 30 |
| `Tfrmsailprice` | 销售定价 | 刷新、批量调整、全选、全不选、送审、审核、驳回、同步工价、导出、退出 | sailprice(21)、khddnr(8)、wlmz(8)、yearInitStoreForMegerPh(5)、xsfhdnr(5)、clpdbml(5)、wlPmNo(5)、clpdbnr(5) | 33 |
| `TfrmSailPriceAudit` | 报价审核 | 审核：、审核意见：、取消 | — | 0 |
| `TfrmTotalSale` | 销售汇总表 | 导出、退出 | — | 0 |
| `Tfrmtzwlznr` | 应收往来账调整 | 确认、取消 | — | 0 |
| `Tfrmxsthml` | 销售退回 | 删除、打印格式、打印、查询、刷新、退出、新建 | thjlml(6)、thjlnr(5)、temp_order(2)、khddnr(2)、clrkdnr(2)、clckdnr(2)、wlpdjl(2)、xsjsdnr(2) | 15 |
| `Tfrmxsthnr` | 销售退回录入 | 删除一行、打印格式、打印、保存、退出、删除当前行 | — | 0 |
| `Tfrmyskmxz` | 应收账款明细帐 | 打印、退出 | hkhl(4)、outDoCkdCata(3)、outDoRkdCata(3)、fkrjz(3)、modelInOut(2)、temp_yfkqc(2)、sailBillDet(2)、sailBillCat(2) | 29 |
| `Tfrmyskwkpmx` | 未开票明细 | 导出、退出 | xsjsdnr(7)、clrkdnr(6)、clshdnr(5)、mjqcxx(5)、clpdbml(5)、clpdbnr(5)、wlpdjl(5)、thjlnr(5) | 13 |
| `Tfrmyszk` | 客户期初应收账款余额 | 新建、修改、保存、删除、退出、新增 | yfkqcye(3)、wlkqcye(3)、tempMjxx2(2)、tempMjxx(2)、temp_yfkqc(2)、pubdqxx(2) | 6 |
| `Tfrmyszkml` | 应收账款管理 | 刷新、导出、退出、删除空行 | pubkhxx(4)、yfkqcye(3)、wlkqcye(3)、temp_order(2)、yearInitStoreForMegerPh(2)、temp_yfkqc(2) | 18 |
| `Tfrmyszkrjz` | 资金日记账 | 新建、删除、审核通过、撤销审核、导出、退出 | hkhl(10)、fkrjz(4)、outDoCkdCata(2)、outDoRkdCata(2)、temp_yfkqc(2)、wlztz(2)、outDoBillCata(2) | 24 |
| `Tfrmyszktz` | 应收款调整一览 | 导出、刷新、退出 | wlztz(7)、yfwlztz(5)、hkhl(4)、clrkdnr(3)、clshdnr(3)、fkrjz(3)、yfkqcye(3)、xsjsdml(3) | 11 |

### ⑦ 采购与应付资金（18 个窗体）

| 窗体类 | 标题（中文） | 主要业务动作 | 关联数据表（按字段重合推断） | 列数 |
|---|---|---|---|--:|
| `TfrmBuyPrice` | 材料采购价格对比 | 导出、刷新、退出 | — | 0 |
| `TfrmCapitalAccount` | 资金帐号 | 修改、删除、保存、刷新、退出、修改设备资料、删除当前设备 | pubBankAccount(4)、pubygxx(2)、pubYgxxTips(2)、temp_delygxx(2)、pubBankAccUser(2)、employeeTrans(2) | 8 |
| `TfrmCapitalMain` | 资金台帐 | 导出、退出 | fkrjz(4)、hkhl(4) | 10 |
| `TfrmCapProject` | 资金计划 | 导出、退出 | — | 0 |
| `Tfrmcgxj` | 采购询价 | 新建、修改、查询、打印设置、打印、退出、新建询价单、询价单修改、当前交易价格确认 | sailprice(5)、wlmz(2)、temp_pmPricePass(2) | 11 |
| `Tfrmclcgjh` | 物料采购计划 | 刷新、全选、全不选、驳回、导出、退出、新建采购计划、修改当前采购计划 | cljhcgdnr(11)、cljhcgdml(4)、tempMjxx2(4)、tempMjxx(4)、clcgsqdnr(4)、mjsyjl(3)、clshdnr(3)、outDoCapacityPrice(3) | 28 |
| `Tfrmclcgjhlr` | 物料采购计划单编辑 | 删除、打印合同、打印申请、保存、退出、删除一行 | — | 0 |
| `Tfrmeditcgxj` | 讯价编辑 | 新建、保存、删除一行、打印、退出 | — | 0 |
| `TFrmfjz` | 反记账 | 取消 | — | 0 |
| `TfrmImportReciData` | 导入应付款明细数据 | 导入、刷新、删除行、删除列、退出 | — | 0 |
| `TfrmOutDoBillCata` | 采购发票 | 删除、导出、退出 | outDoBillCata(9)、carManageCata(3)、outDoBillDet(2)、hkhl(2)、salaryCatalog(2)、wlxhPmPrjCata(2)、khddPmDetails(2) | 13 |
| `TfrmOutDoBillDet` | 采购发票编辑 | 删除行、保存、退出 | xsjsdnr(10)、clrkdnr(7)、clpdbnr(7)、khddnr(7)、clshdnr(6)、clpdbml(6)、thjlnr(6)、clckdnr(5) | 19 |
| `TfrmSetBuyQauantityAndGys` | 核准采购 | 取消 | — | 0 |
| `Tfrmyfkbook` | 应付款台账 | 删除0、导出、退出 | pubkhxx(4)、temp_yfkqc(4)、yfkqcye(4)、wlkqcye(3)、temp_order(2)、yearInitStoreForMegerPh(2) | 16 |
| `Tfrmyfkmxz` | 应付账款明细帐 | 批量对账、导出、退出 | temp_yfkqc(3)、hkhl(3)、modelInOut(2)、outDoRkdCata(2)、fkrjz(2)、xsjsdml(2)、wlztz(2)、outDoBillCata(2) | 17 |
| `Tfrmyftzwlznr` | 应付往来账调整 | 确认、取消 | — | 0 |
| `Tfrmyfzk` | 客户期初应付账款余额 | 合计应付款：、结算公司：、刷新、修改、导出、保存、删除、退出、新增 | yfkqcye(7)、tempMjxx2(2)、tempMjxx(2)、temp_yfkqc(2)、wlkqcye(2) | 11 |
| `Tfrmyfzktz` | 应付往来账款调整一览 | 新建调整、删除、刷新、导出、退出 | yfwlztz(6)、wlztz(4)、clrkdml(3)、outDoRkdCata(3)、cljhcgdml(2)、cljhcgdnr(2)、wlpdjl(2)、mjsyjl(2) | 10 |

### ⑧ 材料出入库与库存（19 个窗体）

| 窗体类 | 标题（中文） | 主要业务动作 | 关联数据表（按字段重合推断） | 列数 |
|---|---|---|---|--:|
| `Tfrmclcgsj` | 申请物料明细 | 全不选、撤销已买、未打印 | materialNeedDetails(9)、pubclxx(4)、materialNeedCata(2)、yearInitStoreForMegerPh(2)、outDoCapacityPrice(2)、produceRpCostPrice(2)、temp_sbxx(2) | 32 |
| `Tfrmclcgsjlr` | 申请物料单编辑 | 新建、保存、打印、删除、整张驳回、驳回、退出 | — | 0 |
| `Tfrmclckd` | 物料出库单录入 | 删除、打印、保存、退出、复制上行材物数据 | — | 0 |
| `Tfrmclcyfl` | 材料差异分类明细 | 刷新、打印、退出 | — | 0 |
| `Tfrmclly` | 物料领用 | 刷新、导出、退出、新建、修改、删除 | clckdnr(7)、clrkdnr(5)、mjqcxx(4)、clshdnr(4)、clckdml(3)、pubclxx(3)、xsjsdnr(3)、wlpdjl(3) | 21 |
| `Tfrmclpdb` | 期初物料盘点表 | 刷新、删除、导出、退出、新增期初库存材料 | clpdbnr(15)、clpdbml(12)、clpdblr(7)、yearInitStoreForMegerPh(6)、outDoRkDetails(6)、outDoCkDetails(6)、sailprice(6)、khddnr(6) | 24 |
| `Tfrmclqclr` | 期初物料库存明细 | 保存、删除一行 | — | 0 |
| `TFrmclrkxx` | 入库单 | 打印、删除一行、作废、保存、退出、已作废 | — | 0 |
| `TfrmEditStoreBalance` | 现货平衡表-当日数据 | 保存、取消、新建 | — | 0 |
| `TFrmmyclpdb` | 物料盘点表 | 查询、生成、刷新、退出 | myclkcpdbml(23)、pubclxx(5)、clpdblr(4)、clpdbml(4)、clpdbnr(4)、cljhcgdnr(2)、khGoodsDetails(2)、clshdnr(2) | 30 |
| `TFrmrkd` | 入库单登记表 | 刷新、导出、取消对账、结算、退出 | clrkdnr(12)、clrkdml(9)、clshdnr(7)、mjqcxx(6)、yfwlztz(4)、clckdnr(4)、outDoRkdCata(4)、clshdml(3) | 33 |
| `TfrmStickClczStore` | 铝棒材质库存 | 刷新、退出 | wlPmNo(1)、khddcpzpgxb(1)、clczxx(1)、wlxhPmPrjCata(1)、khddnr(1)、wasteOutDetails(1)、khddPmDetails(1)、wasteAlRkDetails(1) | 2 |
| `Tfrmtodaykccl` | 原辅料库存 | 刷新、退出、删除0 | pubclxx(4)、cljhcgdnr(2)、khGoodsDetails(2) | 25 |
| `TfrmWastAlDetails` | 废铝换铝棒出库单 | 删除一行、保存、退出 | — | 0 |
| `TfrmWastAlRkDetails` | 废铝换铝棒返厂入库单 | 删除一行、保存、退出 | — | 0 |
| `TfrmWasteAlCata` | 废铝换铝棒出库 | 修改、导出、刷新、退出 | wasteAlRkCata(3)、wasteOutCata(3)、outDoCkdCata(2)、outDoRkdCata(2)、temp_yfkqc(2)、carManageCata(2) | 6 |
| `TfrmWasteAlRkCata` | 废铝换铝棒返厂 | 修改、导出、刷新、退出 | wasteAlRkCata(4)、wasteOutCata(3)、carManageCata(3)、outDoCkdCata(2)、outDoRkdCata(2)、temp_yfkqc(2) | 7 |
| `Tfrmwlpdtz` | 物料盘点调整 | 调整期间、新建、删除、打印格式、打印、查询、刷新、退出 | wlpdjl(6)、pubclxx(4)、xsjsdnr(4)、clrkdnr(4)、cljhcgdnr(3)、clckdnr(3)、clshdnr(3)、mjqcxx(3) | 12 |
| `Tfrmwlpdtzedit` | 物料盘点调整编辑 | 调整数量、调整方向、物料盘点调整、调整期间、调整说明、确认、取消 | — | 0 |

### ⑨ 仓库与物料（10 个窗体）

| 窗体类 | 标题（中文） | 主要业务动作 | 关联数据表（按字段重合推断） | 列数 |
|---|---|---|---|--:|
| `TfrmBomQuanRelation` | BOM--物料用量计算公式 | 确认、取消 | — | 0 |
| `TfrmChangeModalPosition` | 修改库位 | 确认、取消 | clshdnr(5)、mjqcxx(4)、clrkdnr(3)、temp_store(3)、yearInitStoreForMegerPh(2)、tempMjxx2(2)、tempMjxx(2)、temp_yfkqc(2) | 9 |
| `TFrmclbzxx` | 材料备注信息 | — | — | 0 |
| `Tfrmclxx` | 物料基础信息 | 刷新、新类别、修改物料、作废价格、导出、退出、待审核物料、保存、删除物料、修改类别、删除类别 | khGoodsDetails(5)、pubclxx(4)、outDoCapacityPrice(3)、cljhcgdnr(3)、clpdbml(2)、clpdbnr(2)、produceRpCostPrice(2)、sailprice(2) | 11 |
| `Tfrmclxxxg` | 物料信息编辑 | 保存、取消、删除、审核、作废、新建 | — | 0 |
| `TfrmEditWlQuInfo` | 编辑客户投诉 | 保存、取消 | — | 0 |
| `TfrmOneProduceBom` | 物料BOM清单 | 刷新、退出 | khddcpzpgxb(6)、wlxhPmPrjCata(6)、produceRoadMap(5)、produceBom(4)、produceComGy(3)、khddPmDetails(3)、pmPackage(2)、outDoRkDetails(2) | 15 |
| `TfrmStorePos` | 库位设置 | 删除库位、导出、查询、撤销合并、撤销、退出 | — | 0 |
| `TfrmStorePositionEdt` | 库位设置 | 取消 | — | 0 |
| `TfrmWlQuInfo` | 物料质量备忘 | 新建、修改、删除、导出、退出 | wlQuInfo(13)、outDoCapacityPrice(3)、temp_order(2)、wlxhPmPrjCata(2)、produceRpCostPrice(2)、qaItem(2)、tempMjxx2(2)、tempMjxx(2) | 16 |

### ⑩ 基础资料（16 个窗体）

| 窗体类 | 标题（中文） | 主要业务动作 | 关联数据表（按字段重合推断） | 列数 |
|---|---|---|---|--:|
| `TfrmBatchAdjustSalePrice` | 批量调整定价 | 确认、取消 | — | 0 |
| `TfrmBzfs` | 包装方式 | 【状态：新增】、刷新、保存、退出、查询：、取消 | pubdmxx(1) | 2 |
| `TfrmClcz` | 材料材质 | 保存、删除、刷新、打印、退出、修改工序信息、删除选中工序 | clczxx(4)、wlPmNo(1)、khddcpzpgxb(1)、wlxhPmPrjCata(1)、khddnr(1)、wasteOutDetails(1)、khddPmDetails(1)、wasteAlRkDetails(1) | 4 |
| `TfrmCpJxc` | 产品进出存报表 | 调整、导出、退出、删除0 | yearInitStoreForMegerPh(29)、clpdbnr(6)、temp_store(5)、produceFinishDetails(5)、sailprice(5)、outDoRkDetails(4)、outDoCkDetails(4)、xsfhdnr(4) | 32 |
| `Tfrmdwxx` | 单位信息 | 确认、取消 | — | 0 |
| `Tfrmeditprice` | 定价编辑 | 新建、保存、删除一行、打印、退出 | — | 0 |
| `TfrmEmployeeTrans` | 员工调动 | 删除、刷新、退出 | employeeTrans(3)、pubJobStation(2) | 12 |
| `TfrmJobStation` | 职务体系 | 刷新、保存、导出、退出 | pubJobStation(8) | 15 |
| `Tfrmkhxg` | 往来企业信息编辑 | 保存、取消 | — | 0 |
| `Tfrmkhxx` | 往来企业信息 | 刷新、新企业、新类别、修改、退出、确认、取消、删除客户、修改客户、删除类别、修改类别 | pubkhxx(4)、temp_yfkqc(2)、temp_order(2)、yearInitStoreForMegerPh(2)、outDoCapacityPrice(2) | 12 |
| `Tfrmsheet` | 客户定制报表 | 预览、新建、刷新、导出、删除、保存、退出、打印格式、打印预览、打印、删除使用者 | — | 0 |
| `Tfrmxgyg` | 员工信息编辑 | 最后修改：、保存、取消 | pubJobStation(2)、employeeStation(2)、pubygxx(1)、pubYgxxTips(1)、qaItem(1) | 3 |
| `Tfrmygxx` | 部门与员工信息 | 保存、刷新、退出 | pubygxx(24)、pubYgxxTips(23)、pubbmxx(2)、pubBmGroup(2)、temp_delygxx(2) | 35 |
| `TfrmYgxxFile` | 员工附件文件 | 删除文档、退出 | pubygxxFiles(2)、khddml(1) | 3 |
| `Tfrmzzwlmz` | 产品工程 | 刷新、删除、撤销、保存定额、导出、打印、查询、退出、无确认涵 | wlmz(32)、wlPmNo(21)、khddnr(12)、yearInitStoreForMegerPh(6)、sailprice(5)、temp_order(4)、temp_store(4)、wlxhPmNoCapacity(4) | 63 |
| `Tfrmzzwlmzxg` | 产品工程数据编辑 | 保存、锁定产品、解锁产品、确认图纸、退出、确认文件、保存工艺、删除、保存编号、复制报价、刷新 | outDokhDetails(4)、tempMjxx2(2)、tempMjxx(2)、temp_yfkqc(2) | 5 |

### ⑪ 质检化验（8 个窗体）

| 窗体类 | 标题（中文） | 主要业务动作 | 关联数据表（按字段重合推断） | 列数 |
|---|---|---|---|--:|
| `TfrmEditQaRecorder` | 编辑质检记录 | 保存、退出 | — | 0 |
| `Tfrmhysjlr` | 铝棒化验数数据 | 合计投入量：、保存、退出 | — | 0 |
| `Tfrmhysjml` | 铝棒化验数数据 | 修改、删除、导出、刷新、退出 | rllhysj(18)、outDoRkDetails(2)、outDoCkDetails(2)、outDoCkdCata(2)、outDoRkdCata(2)、khddnrPrjDeliveryDets(2)、wasteAlRkDetails(2) | 20 |
| `TfrmQaDataCata` | 质检记录 | 删除、导出、退出 | qaItemRecorder(4)、tempMjxx2(2)、tempMjxx(2)、temp_pmPricePass(2)、khddPmDetails(2) | 17 |
| `TfrmQaItems` | 通用质检项目 | 新类别、删除、导出、退出、保存 | qaItem(15)、wlQuInfo(2)、outDoCapacityPrice(2) | 26 |
| `TfrmQaLblSet` | 质检报告模板 | 新建、保存、导出、导入、打印、删除列、删除行、撤销、退出、新建空白 | — | 0 |
| `TfrmSetQaRptPmPara` | 设置质检报告工艺参数 | 取消 | — | 0 |
| `TfrmVieQaItemPdf` | 质检指示图 | — | — | 0 |

### ⑫ 设备与能源（10 个窗体）

| 窗体类 | 标题（中文） | 主要业务动作 | 关联数据表（按字段重合推断） | 列数 |
|---|---|---|---|--:|
| `TfrmEditEnergyMeterSet` | 能耗表编辑 | 确认、取消、删除 | — | 0 |
| `TfrmEditMeterRecorder` | 抄表 | 退出、保存 | — | 0 |
| `TfrmEnergyMeterSet` | 能耗计量表设置 | 刷新、新建、修改、退出 | energyMeterCata(7) | 11 |
| `TfrmMeterRecorderCata` | 抄表目录 | 刷新、新建、修改、退出 | energyMeterRecorder(4)、energyMeterCata(4)、produceRpCostPrice(2)、produceFinishDetails(2) | 12 |
| `TfrmMeterShared` | 能耗表统计分摊 | 刷新、退出 | — | 0 |
| `TfrmSbRepairCata` | 设备保修与维修 | 新建、删除、驳回处理、导出、退出 | sbRepairCata(12)、pubsbxx(2) | 18 |
| `TfrmSbRepairEdit` | 设备报修及维护 | 保存、取消 | — | 0 |
| `Tfrmsbxxxg` | 设备信息编辑 | — | — | 0 |
| `Tfrmscsb` | 设备信息 | 修改、刷新、退出、修改设备资料、删除当前设备 | pubsbxx(14)、temp_sbxx(3)、pubgyxx(2) | 22 |
| `TfrmSetDeviceType` | 设置挤压机型 | 取消、确认 | — | 0 |

### ⑬ 薪资管理（1 个窗体）

| 窗体类 | 标题（中文） | 主要业务动作 | 关联数据表（按字段重合推断） | 列数 |
|---|---|---|---|--:|
| `TfrmWagesRpt` | 生产工资报表 | 修改、导出、保存报表、退出 | produceFinishDetails(5)、produceWorkers(4)、yearInitStoreForMegerPh(3)、tempMjxx2(3)、temp_pmPricePass(3)、tempMjxx(3)、outDoCkDetails(2)、sailprice(2) | 21 |

### ⑭ 文档审批（2 个窗体）

| 窗体类 | 标题（中文） | 主要业务动作 | 关联数据表（按字段重合推断） | 列数 |
|---|---|---|---|--:|
| `TfrmDocCata` | 文档管理 | 新建、删除、审核通过、驳回、导出、退出、待我审核 | docCata(7)、temp_sbxx(2) | 11 |
| `TfrmDocDetails` | 文档明细 | 指定审核人：、删除文件、审核通过、驳回、作废、保存、取消 | — | 0 |

### ⑮ 业务费结算（7 个窗体）

| 窗体类 | 标题（中文） | 主要业务动作 | 关联数据表（按字段重合推断） | 列数 |
|---|---|---|---|--:|
| `TfrmCarManageCata` | 车辆运费管理 | 单据结算、批量结算、刷新、导出、退出 | carManageDet(10)、carManageCata(6)、outDoRkdCata(3)、outDoCkdCata(2)、sailBillDet(2)、outDoCapacityPrice(2)、khGoodsDetails(2) | 26 |
| `TfrmCarManageDet` | 车辆运费管理单据编辑 | 打印、删除行、保存、退出、(结算)、重量合计：、计划费用合计： | — | 0 |
| `TFrmxsyfdnr` | 销售运费单 | 新建、删除、打印格式、保存、打印、退出 | — | 0 |
| `Tfrmxsyftzml` | 销售运费 | 新建、删除、刷新、查询、打印格式、打印、退出 | carriage_details(5)、other_sellfee_catalog(2) | 9 |
| `Tfrmxtxsfyml` | 其它销售费用 | 新建、刷新、查询、打印格式、打印、退出 | other_sellfee_details(7)、carriage_details(2)、productionrate(2) | 10 |
| `Tfrmxtxsfynr` | 其它销售费用录入 | 新建、刷新、删除、打印格式、打印、保存、退出 | — | 0 |
| `Tfrmywfjs` | 业务费用结算 | 打印格式、打印、保存、退出 | mjqcxx(3)、clrkdnr(3)、clshdnr(3)、wlpdjl(2)、xsjsdnr(2) | 30 |

### ⑯ 系统与权限（15 个窗体）

| 窗体类 | 标题（中文） | 主要业务动作 | 关联数据表（按字段重合推断） | 列数 |
|---|---|---|---|--:|
| `Tfrmczqy` | 操作与权限 | 确认密码：、刷新、新增、复制权限、修改口令、删除、保存、导出权限、退出、删除操作员 | — | 0 |
| `Tfrmczrz` | 操作日志 | 刷新、导出、退出 | czrz(8) | 9 |
| `Tfrmdatatools` | 数据修改工具 | 确认、排序字段、数据表级数据修改 | — | 0 |
| `TFrmFormat` | 打印格式设置 | 不打印项目、打印项目 | — | 0 |
| `TfrmImportData` | 导入数据 | 导入、导出、退出 | — | 0 |
| `TFrmkjqj` | 会计期间 | — | — | 0 |
| `TfrmLblSet` | 打印模板设置 | 新建、保存、导出、导入、打印、删除列、删除行、撤销、导入订单、退出、新建空白 | — | 0 |
| `TfrmLockBusiDoc` | 单据锁定/解锁 | 解锁、锁定、退出 | — | 0 |
| `TfrmPrtPageSet` | 打印页面设置 | 确认、取消 | — | 0 |
| `TfrmSetCostAndPrice` | 设置产品序成本和定价 | 删除、保存、取消 | — | 0 |
| `TfrmSetDataField` | 定义模板单元格数据源 | 取消 | — | 0 |
| `TfrmSetDbGridDisplayCol` | 设置显示列 | 确认、取消 | — | 0 |
| `TfrmSetScbzSchedule` | 班组设置 | 确认、取消 | pubgyxx(1)、tempMjxx2(1)、wlQuInfo(1)、passGy(1)、temp_pmPricePass(1)、tempMjxx(1)、tempGyDetails(1)、temp_sbxx(1) | 3 |
| `TfrmSetTips` | 设置批注 | 确认、取消 | — | 0 |
| `TFrmygde` | 员工定额设置 | — | — | 0 |

### ⑰ 报表查询（4 个窗体）

| 窗体类 | 标题（中文） | 主要业务动作 | 关联数据表（按字段重合推断） | 列数 |
|---|---|---|---|--:|
| `Tfrmbmclxh` | 部门物料消耗统计 | 刷新、修改、退出 | — | 0 |
| `Tfrmclyjz` | 物料序时明细帐 | 导出、退出 | cljhcgdnr(2)、clckdnr(2)、clshdnr(2)、myclkcpdbml(2)、mjsyjl(2)、mjqcxx(2)、clpdbml(2)、clrkdnr(2) | 19 |
| `Tfrmcpclxhtj` | 物料消耗统计 | 刷新、修改、删除、打印格式、打印、退出 | — | 0 |
| `Tfrmtjxzs` | 统计小助手 | 当前数据合计： | — | 0 |

### ⑲ 长江铝价/期货（5 个窗体）

| 窗体类 | 标题（中文） | 主要业务动作 | 关联数据表（按字段重合推断） | 列数 |
|---|---|---|---|--:|
| `TfrmAlBalance` | 铝价采销对比 | 导出、退出 | xsjsdnr(2) | 12 |
| `TfrmCJalPriceCata` | 长江/上海铝锭价格 | 删除、退出、保存 | cjAlPrice(3) | 6 |
| `TFrmFutureCata` | 期货交易目录 | 修改、删除、审核、撤销审核、导出、退出 | futureReport(15)、futureDetails(12)、futureSpotBalance(12) | 42 |
| `TfrmfutureEdit` | 期货交易流水 | 结算价：、保存、新建、退出 | — | 0 |
| `TfrmFutureReport` | 套期保值当日收盘整理 | ④当日合计买：、⑤当日合计卖：、结算价：、保存、取消 | — | 0 |

### ⑳ 通用选择器/查询弹窗（48 个窗体）

| 窗体类 | 标题（中文） | 主要业务动作 | 关联数据表（按字段重合推断） | 列数 |
|---|---|---|---|--:|
| `TfrmChooseAccNumber` | 选择资金帐号 | 确认、取消 | pubBankAccount(4)、pubBankAccUser(1)、produceRoadMap(1)、outDoCapacityPrice(1)、clczxx(1)、produceComGy(1)、carManageDet(1)、sailBillDet(1) | 4 |
| `TFrmChooseAdvanceOrder` | 选择预订单 | 确认、取消 | temp_order(3)、khddml(3)、khddnr(3)、orderPayDet(2)、orderNoDoDate(1)、outDoRkDetails(1)、objPmOrder(1)、outDoCkDetails(1) | 4 |
| `TfrmChooseCancelGy` | 选择工序 | 确认、取消 | — | 0 |
| `Tfrmchoosecgjh` | 选取采购计划单 | 查询：、确认、取消 | cljhcgdnr(5)、tempMjxx2(3)、tempMjxx(3)、cljhcgdml(2)、mjsyjl(2)、temp_order(2)、yearInitStoreForMegerPh(2)、pubclxx(2) | 10 |
| `TfrmChooseClcz` | 选择材质 | 确认、取消、查询： | wlPmNo(1)、khddcpzpgxb(1)、clczxx(1)、wlxhPmPrjCata(1)、khddnr(1)、wasteOutDetails(1)、khddPmDetails(1)、wasteAlRkDetails(1) | 1 |
| `TfrmChooseClrkdml` | 选择材料采购入库单 | 取消、全选、全不选 | clshdml(2)、clrkdml(2)、mjqcxx(2)、clshdnr(2)、temp_sbxx(2) | 8 |
| `TfrmChooseCompany` | 选择结算公司 | 确认、取消 | pubAccset(2)、yfkqcye(1)、pubBankAccount(1) | 2 |
| `TfrmChooseDoType` | 选择产品表面处理色质 | 删除、下移、上移、查询：、新增属性、确认、取消 | — | 2 |
| `TfrmChooseEnergyMeter` | 选择能耗表 | 确认、取消 | energyMeterCata(3) | 5 |
| `TfrmChooseGoodsType` | 选择物料类别 | 确认、取消、查询： | — | 0 |
| `Tfrmchoosegxwl` | 选取模具 | 查询：、确认、取消 | clshdnr(7)、mjqcxx(4)、clrkdnr(4)、materialNeedDetails(3)、xsjsdnr(3)、outDoRkDetails(2)、outDoCkDetails(2)、yearInitStoreForMegerPh(2) | 9 |
| `Tfrmchoosegy` | 选择生产班组 | 确认、取消 | pubbmxx(1)、temp_sbxx(1)、pubscbz(1)、pubygxx(1)、pubYgxxTips(1)、temp_delygxx(1) | 3 |
| `TfrmChooseHkhl` | 选择承兑汇票 | 确认、取消 | hkhl(5)、fkrjz(3)、temp_yfkqc(2)、wlztz(2) | 12 |
| `TfrmChooseJobStation` | 选择职务 | 取消、查询： | pubJobStation(2)、pubbmxx(1)、temp_sbxx(1)、pubgyxx(1)、tempMjxx2(1)、wlQuInfo(1)、passGy(1)、temp_pmPricePass(1) | 4 |
| `TfrmChooseJsdnr` | 选择结算单和应收调整 | 确认、取消 | xsjsdnr(11)、clpdbnr(8)、khddnr(7)、clrkdnr(7)、xsjsdml(6)、clshdnr(6)、clpdbml(6)、outDoRkDetails(6) | 21 |
| `TfrmChooseMaterialNeed` | 选择物料申请计划 | 取消 | pubclxx(3)、outDoCapacityPrice(2)、khGoodsDetails(2)、materialNeedDetails(2) | 8 |
| `TfrmChooseOrder` | 选取订单 | 查询：、确认、取消 | khddnr(11)、temp_order(6)、fhdnr(6)、thjlnr(5)、clpdbnr(5)、xsfhdnr(5)、tempMjxx2(4)、tempMjxx(4) | 17 |
| `TfrmChooseOrderAndDo` | 选择生产作业令 | 取消 | khddnr(9)、khddcpzpgxb(5)、khddPmDetails(5)、clpdbml(5)、clpdbnr(5)、temp_order(4)、yearInitStoreForMegerPh(4)、outDoRkDetails(4) | 21 |
| `TfrmChooseOrderPr` | 选择定价方式 | 确认、取消 | — | 0 |
| `TfrmChooseOutDoRkd` | 选择委外加工入库单 | 取消、全选、全不选 | outDoRkdCata(3)、outDoCkdCata(2)、wasteAlRkCata(2)、wasteOutCata(2)、fkrjz(2)、temp_yfkqc(2)、hkhl(2)、temp_sbxx(2) | 9 |
| `TfrmChoosePh` | 选择产品批号 | 取消 | clrkdnr(2)、clpdbnr(2)、xsfhdFlow(2)、mjqcxx(1)、outDoRkDetails(1)、outDoCkDetails(1)、yearInitStoreForMegerPh(1)、temp_store(1) | 3 |
| `TfrmChoosePmCata` | 选择排产计划 | 取消 | wlxhPmPrjCata(6)、khddPmDetails(4)、khddcpzpgxb(3) | 13 |
| `TfrmChoosePmNo` | 选择加工编号 | 确认、取消 | wlPmNo(12)、khddnr(8)、wlmz(5)、yearInitStoreForMegerPh(4)、temp_order(3)、wlxhPmPrjCata(3)、sailprice(3)、clpdbml(3) | 20 |
| `TfrmChoosePosition` | 选择库位 | 确认、取消 | pubStorePosition(2)、yearInitStoreForMegerPh(2)、pubStoreCata(1) | 4 |
| `TfrmChoosePrjCata` | 选择计划 | 计划合计：、刷新、新建、删除、退出 | wlxhPmPrjCata(5)、khddPmDetails(4)、cljhcgdnr(2)、sailprice(2)、khddcpzpgxb(2) | 11 |
| `TfrmChoosePrjForPm` | 选择生产计划 | 确认、取消 | produceFinishDetails(4)、outDoCkDetails(2)、temp_store(2)、wlxhPmPrjCata(2)、khddPmDetails(2) | 5 |
| `TfrmchooseProduce` | 选择产品 | 查询：、确认、取消 | wlPmNo(7)、yearInitStoreForMegerPh(5)、wlmz(5)、temp_order(3)、temp_store(3)、khddnr(3)、temp_pmPricePass(2)、outDoRkDetails(2) | 11 |
| `TfrmChooseQaItem` | 选择质检项目 | 确认、取消 | qaItem(2) | 5 |
| `TfrmChooseQaItemType` | 选择检查项目类别 | 确认、取消 | qaItemType(1) | 2 |
| `TfrmChooseReDep` | 选择责任部门 | 确认、取消 | — | 0 |
| `TfrmChooseSailBill` | 选择销售发票 | 确认、取消 | — | 0 |
| `TfrmChooseYfCar` | 选择应付运费 | 取消、全选 | carManageCata(2)、wlztz(2)、yfwlztz(2) | 6 |
| `TfrmChooseYfktz` | 选择应付款调整 | 取消 | wlztz(3)、yfwlztz(3) | 6 |
| `TfrmChooseYskCancelHkhl` | 选择回笼资金 | 确认、取消 | — | 0 |
| `TfrmChoseFhdForCar` | 选择发货单 | 确认、取消 | xsfhdml(2)、fhdml(1)、xsfhdFlow(1)、xsfhdnr(1)、xsjsdnr(1)、outDoRkDetails(1)、wlztz(1)、outDoCkDetails(1) | 4 |
| `TFrmFilter` | 查询条件 | 请输入查询条件：、查询条件：、确认、取消 | — | 0 |
| `Tfrmfindcgsq` | 选取采购申请单 | 查询、确认、取消、全选 | cljhcgdnr(4)、clcgsqdnr(4)、pubclxx(3)、clckdnr(2)、clcgsqdml(2)、temp_sbxx(2)、cljhcgdml(2)、wlztz(2) | 10 |
| `TFrmFindrkgys` | 选择供应商 | 查询：、确认、取消 | — | 0 |
| `Tfrmfindxsfhd` | 选取发货码单 | 查询、确认、取消 | xsfhdnr(7)、khddnr(6)、fhdnr(5)、xsjsdnr(4)、sailprice(4)、clpdbml(4)、clpdbnr(4)、thjlnr(4) | 13 |
| `TFrmfindyg` | 员工信息 | 查询：、取消 | pubygxx(2)、temp_delygxx(2)、pubYgxxTips(2) | 5 |
| `TFrmlookupobject` | 查询条件 | 请输入查询条件：、查询条件：、确认、取消 | — | 0 |
| `TFrmzxd2findgy` | 选取工序 | 查询：、取消 | pubgyxx(1)、tempMjxx2(1)、wlQuInfo(1)、passGy(1)、temp_pmPricePass(1)、tempMjxx(1)、tempGyDetails(1)、produceComGy(1) | 3 |
| `TFrmzxdfindbm` | 选取部门 | 查询：、取消 | — | 0 |
| `TFrmzxdfindcl` | 选取物料 | 名称与规格查询：、取消、确认 | pubclxx(6)、cljhcgdnr(2)、khGoodsDetails(2) | 7 |
| `TFrmzxdfindclph` | 选取材料批号 | 取消 | temp_store(2)、produceFinishDetails(2)、mjqcxx(1)、outDoRkDetails(1)、outDoCkDetails(1)、yearInitStoreForMegerPh(1)、clrkdnr(1)、clpdbnr(1) | 2 |
| `TFrmzxdfindkh` | 选取客户 | 查询：、确认、取消 | temp_yfkqc(2)、temp_order(2)、yearInitStoreForMegerPh(2)、pubkhxx(2)、cljhcgdnr(1)、khGoodsDetails(1)、fkrjz(1)、thjlml(1) | 2 |
| `TFrmzxdfindsb` | 选取设备 | 查询：、退出 | wlxhPmNoCapacity(6)、khddcpzpgxb(3)、temp_sbxx(3)、pubsbxx(3)、khddPmDetails(3)、wlmz(3) | 14 |
| `TFrmzxdfindyg` | 选取员工 | 查询、确认、取消 | — | 0 |

### ㉑ 系统/第三方组件（27 个窗体）

| 窗体类 | 标题（中文） | 主要业务动作 | 关联数据表（按字段重合推断） | 列数 |
|---|---|---|---|--:|
| `TDataModule3` | — | — | — | 0 |
| `TfmStringGridExEdit` | TStringGridEx Editor | 取消 | — | 0 |
| `Tfrmabout` | 关于旭德MES | — | — | 0 |
| `Tfrmguid` | 业务导航 | 交易结算 | — | 0 |
| `Tfrminfocall` | 消息通知栏 | — | — | 0 |
| `TfrmInfoWnd` | 提示 | 确认、取消 | — | 0 |
| `Tfrmkeyclose` | 桌面保护 | 解锁密码: | — | 0 |
| `Tfrmknowmuch` | 每天知道多一点 | 退出、确认、新建、修改 | — | 0 |
| `Tfrmlogin` | 确认 | 退出 | — | 0 |
| `TFRMMAIN` | Label1 | 退出、打印模版设置、应付款调整 | — | 0 |
| `TfrmShowInfo` | 提示 | — | — | 0 |
| `Tfrmsplash` | welcome | — | — | 0 |
| `TfrmTemTool` | 工具 | 导入 | — | 0 |
| `TfrmWaitForm` | 正在努力的处理.... | — | — | 0 |
| `Tfrmwriteinfo` | 发布消息 | — | — | 0 |
| `TLoginDialog` | Database Login | — | — | 0 |
| `TPasswordDialog` | Enter password | — | — | 0 |
| `TQRAboutBox` | About QuickReport | — | — | 0 |
| `TQRCompEd` | Report Settings | — | — | 0 |
| `TQREnvironmentEditor` | User Defined Functions Edtor | — | — | 0 |
| `TQRExprEditorForm` | Expression settings | — | — | 0 |
| `TQRExpressionBuilder` | Expression Wizard | — | — | 0 |
| `TQRLabelEditorForm` | Text Settings | — | — | 0 |
| `TQRProgressForm` | Printing progress | — | — | 0 |
| `TQRStandardPreview` | Print Preview | — | — | 0 |
| `Tsysreport` | aaaaaaaasssssssggggssss | — | — | 0 |
| `TwokererBusiTime` | 作业时间 | 确认、取消 | — | 0 |

---

*生成脚本：`脚本\extract_forms.py`（DFM 提取）、`脚本\build_form_catalogue.py`（分域+映射）、`脚本\build_ui_tree.py`（本文件）。*
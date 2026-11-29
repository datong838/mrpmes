# M4-c 范围决策清单（页面级：留 / 裁 / 待定）

> 机器生成：`python3 scripts/gen_m4c_scope.py --write`（只读盘点，不改代码）
> 数据源：`tasknet/M4-端点对照表.json`（调用面 + 声明面）、`端型分类表.md`、页面目录

## 一、判据

> **口径（2026-11-29 用户定调）：页面全部保留。**"没有 API"是设计未落地、前端未接线，
> 不是废弃理由。本表只回答"这条链现在通到哪一步"，不回答"要不要这个页面"。

| 分类 | 判据 | 处理 |
|---|---|---|
| `KEEP-已通契约` | 有 API 面 + 端点对上契约 | 不动 |
| `KEEP-待补` | 有 API 面 + 契约缺 | 缺口进端点决策表 |
| `KEEP-待接线` | 无 API 面 | 按设计意图补链路（不裁） |

> 「有 API 面」= 该页面目录下出现过 API 调用**或** API 字符串声明。
> 只看调用会误判：`salesOrders`（URL 在包装函数里）、`stockLedger`（注入的 fetchImpl）、
> `knowledgeWiki`（端点在工厂函数返回值里）三个真接线页面，按调用面都会算成"零 API"。

## 二、总览

| 分类 | 页面数 | 占比 |
|---|---|---|
| `KEEP-待补` | 254 | 69.8% |
| `KEEP-待接线` | 84 | 23.1% |
| `KEEP-已通契约` | 26 | 7.1% |
| **合计** | **364** | 100% |

| 端 | 页面数 | KEEP-已通 | KEEP-待补 | CUT-演示 | REVIEW-无API |
|---|---|---|---|---|---|
| D专业桌面 | 276 | 22 | 199 | 0 | 0 |
| W Web协同 | 47 | 2 | 28 | 0 | 0 |
| H车间触摸 | 7 | 0 | 7 | 0 | 0 |
| M移动任务 | 16 | 1 | 9 | 0 | 0 |
| N经营管理 | 9 | 1 | 5 | 0 | 0 |
| U设备与同步 | 9 | 0 | 6 | 0 | 0 |

## 三、待接线清单（设计已定、前端未接线）

> 共 84 个页面一行网络代码都没有。按用户定调：**全部保留**，
> 它们是"设计到位、实现落后"，要按设计意图把链路补上（不是裁掉）。
> ★ = 端型表标注的设计变体页；同一业务域往往同时存在正式页与设计变体，接线时优先正式页。

<details><summary>D专业桌面：55 个</summary>

| 页面 | 中文名 | 测试 | 目录 |
|---|---|---|---|
| `accountAccess` | 账号、角色与权限 | 有 | `client/renderer/src/pages/d/accountAccess` |
| `complaintVerificationWorkspace` | 核对客诉措施效果 | 有 | `client/renderer/src/pages/d/complaintVerificationWorkspace` |
| `costCompleteness` | 成本来源完整性 | 有 | `client/renderer/src/pages/d/costCompleteness` |
| `costMonthly` | 成本月度汇总 | 有 | `client/renderer/src/pages/d/costMonthly` |
| `costing` | 工单 PO-2026-26 · 成本来源 | 有 | `client/renderer/src/pages/d/costing` |
| `customerDemand` | 客户需求 | 有 | `client/renderer/src/pages/d/customerDemand` |
| `delegationReview` | 审批委托查看 | 有 | `client/renderer/src/pages/d/delegationReview` |
| `dispatchRead` | 查看派工安排与现场交接 | 有 | `client/renderer/src/pages/d/dispatchRead` |
| `drawingSpec` | 查看图纸与规格参数 | 有 | `client/renderer/src/pages/d/drawingSpec` |
| `engineeringBom` | 产品 A-01 工程资料 | 有 | `client/renderer/src/pages/d/engineeringBom` |
| `engineeringChange` | 工程变更、替代与适用范围 | 有 | `client/renderer/src/pages/d/engineeringChange` |
| `engineeringChangePreview` | 工程规格变更对照 | 有 | `client/renderer/src/pages/d/engineeringChangePreview` |
| `equipmentMaintenancePlan` | — | 有 | `client/renderer/src/pages/d/equipmentMaintenancePlan` |
| `equipmentTaskRoute` | 设备维护与现场数据 | 有 | `client/renderer/src/pages/d/equipmentTaskRoute` |
| `financeTaskRoute` | 资金收付与核销跟进 | 有 | `client/renderer/src/pages/d/financeTaskRoute` |
| `foreignCurrencyMatch` | 外币收款核销对照 | 有 | `client/renderer/src/pages/d/foreignCurrencyMatch` |
| `fundPlanCompare` | 查看资金计划调整 | 有 | `client/renderer/src/pages/d/fundPlanCompare` |
| `hedgeClosing` | 套保当日收盘整理 | 有 | `client/renderer/src/pages/d/hedgeClosing` |
| `inspectionRetest` | 查看初测与复测 | 有 | `client/renderer/src/pages/d/inspectionRetest` |
| `inspectionSamples` | 检验样品测量 | 有 | `client/renderer/src/pages/d/inspectionSamples` |
| `inspectionStandards` | — | 有 | `client/renderer/src/pages/d/inspectionStandards` |
| `invoiceHistory` | 发票记录与后续处理 | 有 | `client/renderer/src/pages/d/invoiceHistory` |
| `maintenanceJourney` | — | 有 | `client/renderer/src/pages/d/maintenanceJourney` |
| `masterImports` | 主资料变更与批次治理 | 有 | `client/renderer/src/pages/d/masterImports` |
| `materialVariance` | 材料差异分类明细 | 有 | `client/renderer/src/pages/d/materialVariance` |
| `moldUsage` | 模具使用与维护提醒 | 有 | `client/renderer/src/pages/d/moldUsage` |
| `orderLifecycle` | 订单变更与生命周期 | 有 | `client/renderer/src/pages/d/orderLifecycle` |
| `orderPreparation` | 交付准备 · 批次明细 | 有 | `client/renderer/src/pages/d/orderPreparation` |
| `orderSettlement` | 查看订单交付与结算 | 有 | `client/renderer/src/pages/d/orderSettlement` |
| `parameterProfiles` | 工序参数清单 | 有 | `client/renderer/src/pages/d/parameterProfiles` |
| `partitionPolicyConfig` | — | 有 | `client/renderer/src/pages/d/partitionPolicyConfig` |
| `payments` | 实际收付与承兑票据 | 有 | `client/renderer/src/pages/d/payments` |
| `payrollCalculation` | — | 有 | `client/renderer/src/pages/d/payrollCalculation` |
| `payrollCorrection` | 查看本人工资更正草稿 | 有 | `client/renderer/src/pages/d/payrollCorrection` |
| `payrollReview` | 查看工资审核与支付 | 有 | `client/renderer/src/pages/d/payrollReview` |
| `payrollSettlement` | 工资发布与清偿 | 有 | `client/renderer/src/pages/d/payrollSettlement` |
| `personnelChange` | 任职变更草稿 | 有 | `client/renderer/src/pages/d/personnelChange` |
| `procurement` | 采购需求与报价 | 有 | `client/renderer/src/pages/d/procurement` |
| `productVersionComparison` | 产品资料版本对照 | 有 | `client/renderer/src/pages/d/productVersionComparison` |
| `purchaseDelivery` | 查看采购到货与催交 | 有 | `client/renderer/src/pages/d/purchaseDelivery` |
| `purchaseJourney` | 采购到货跟进 | 有 | `client/renderer/src/pages/d/purchaseJourney` |
| `purchaseRequest` | 采购申请 | 有 | `client/renderer/src/pages/d/purchaseRequest` |
| `purchaseTableInteraction` | 采购明细表 | 有 | `client/renderer/src/pages/d/purchaseTableInteraction` |
| `qualityScope` | 免检与件质量 | 有 | `client/renderer/src/pages/d/qualityScope` |
| `quoteEntry` | 填写报价明细 | 有 | `client/renderer/src/pages/d/quoteEntry` |
| `reportCapability` | 查看报表与下载状态 | 有 | `client/renderer/src/pages/d/reportCapability` |
| `reviewQualityWalkthrough` | 检验到客诉改进 | 有 | `client/renderer/src/pages/d/reviewQualityWalkthrough` |
| `salesSettlement` | 结算来源与价税确认 | 有 | `client/renderer/src/pages/d/salesSettlement` |
| `sessionExpiry` | 会话过期 · 待办 | 有 | `client/renderer/src/pages/d/sessionExpiry` |
| `settlementSources` | 多来源结算资料核对 | 有 | `client/renderer/src/pages/d/settlementSources` |
| `shipping` | 发货通知与实际出库 | 有 | `client/renderer/src/pages/d/shipping` |
| `subcontractCostHandoff` | 加工费用交接与核对 | 有 | `client/renderer/src/pages/d/subcontractCostHandoff` |
| `toolingCustody` | 真实保管、借还与返修交接 | 有 | `client/renderer/src/pages/d/toolingCustody` |
| `transportDelivery` | 运输交付与客户签收 | 有 | `client/renderer/src/pages/d/transportDelivery` |
| `warehouseMobileReceiving` | 移动来料收货 | 有 | `client/renderer/src/pages/d/warehouseMobileReceiving` |

</details>

<details><summary>W Web协同：17 个</summary>

| 页面 | 中文名 | 测试 | 目录 |
|---|---|---|---|
| `documentJourney` | — | 有 | `client/renderer/src/pages/w/documentJourney` |
| `documentReview` | 文件修订与审阅 | 有 | `client/renderer/src/pages/w/documentReview` |
| `documentTaskRoute` | 文件审阅、岗位知识与受控输出 | 有 | `client/renderer/src/pages/w/documentTaskRoute` |
| `energyReviewWalkthrough` | — | 有 | `client/renderer/src/pages/w/energyReviewWalkthrough` |
| `expensePreview` | 查看费用申请对照 | 有 | `client/renderer/src/pages/w/expensePreview` |
| `expenseReview` | 费用与报销核对 | 有 | `client/renderer/src/pages/w/expenseReview` |
| `knowledgeScope` | 查看车间交班知识 | 有 | `client/renderer/src/pages/w/knowledgeScope` |
| `knowledgeTask` | 来料任务知识参考 | 有 | `client/renderer/src/pages/w/knowledgeTask` |
| `payslipPreview` | 查看本人工资明细 | 有 | `client/renderer/src/pages/w/payslipPreview` |
| `quantityUnitReview` | 填写物料数量 | 有 | `client/renderer/src/pages/w/quantityUnitReview` |
| `quoteReview` | 查看报价与审阅意见 | 有 | `client/renderer/src/pages/w/quoteReview` |
| `reportOutputReview` | 查看受控报表对照 | 有 | `client/renderer/src/pages/w/reportOutputReview` |
| `resourceSelectorReview` | 选择设备或资源池 | 有 | `client/renderer/src/pages/w/resourceSelectorReview` |
| `reviewEquipmentWalkthrough` | 设备维修跟进 | 有 | `client/renderer/src/pages/w/reviewEquipmentWalkthrough` |
| `reviewFinanceWalkthrough` | 结算到费用报销 | 有 | `client/renderer/src/pages/w/reviewFinanceWalkthrough` |
| `reviewRoleBrowse` | 按岗位浏览 | 有 | `client/renderer/src/pages/w/reviewRoleBrowse` |
| `reviewSupportIndex` | — | 有 | `client/renderer/src/pages/w/reviewSupportIndex` |

</details>

<details><summary>M移动任务：6 个</summary>

| 页面 | 中文名 | 测试 | 目录 |
|---|---|---|---|
| `mobileApprovalView` | 查看采购申请 | 有 | `client/renderer/src/pages/m/mobileApprovalView` |
| `mobileDocumentComment` | 填写审阅意见草稿 | 有 | `client/renderer/src/pages/m/mobileDocumentComment` |
| `mobileInspectionDraft` | 填写样品测量草稿 | 有 | `client/renderer/src/pages/m/mobileInspectionDraft` |
| `mobileNoticeTodo` | — | 有 | `client/renderer/src/pages/m/mobileNoticeTodo` |
| `mobileReceiving` | — | 有 | `client/renderer/src/pages/m/mobileReceiving` |
| `mobileTaskHandoffDraft` | 来料待核任务接力 | 有 | `client/renderer/src/pages/m/mobileTaskHandoffDraft` |

</details>

<details><summary>N经营管理：3 个</summary>

| 页面 | 中文名 | 测试 | 目录 |
|---|---|---|---|
| `improvementVerificationDraft` | 填写措施验证草稿 | 有 | `client/renderer/src/pages/n/improvementVerificationDraft` |
| `improvementVerify` | 查看交付改善与验证 | 有 | `client/renderer/src/pages/n/improvementVerify` |
| `managementDeliveryRisk` | 订单交付风险跟进 | 有 | `client/renderer/src/pages/n/managementDeliveryRisk` |

</details>

<details><summary>U设备与同步：3 个</summary>

| 页面 | 中文名 | 测试 | 目录 |
|---|---|---|---|
| `printFallback` | 生产日报 | 有 | `client/renderer/src/pages/u/printFallback` |
| `sharedTerminal` | 当前操作人 · | 有 | `client/renderer/src/pages/u/sharedTerminal` |
| `terminalCapabilityFallback` | — | 有 | `client/renderer/src/pages/u/terminalCapabilityFallback` |

</details>

## 四、待接线页面逐条（含设计来源）

| 端 | 页面 | 设计中文名 | 调用 | 声明 | base-relative | 单测 | 目录 |
|---|---|---|---|---|---|---|---|
| D | `accountAccess` | 账号、角色与权限 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/accountAccess` |
| D | `complaintVerificationWorkspace` | 核对客诉措施效果 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/complaintVerificationWorkspace` |
| D | `costCompleteness` | 成本来源完整性 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/costCompleteness` |
| D | `costMonthly` | 成本月度汇总 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/costMonthly` |
| D | `costing` | 工单 PO-2026-26 · 成本来源 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/costing` |
| D | `customerDemand` | 客户需求 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/customerDemand` |
| D | `delegationReview` | 审批委托查看 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/delegationReview` |
| D | `dispatchRead` | 查看派工安排与现场交接 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/dispatchRead` |
| D | `drawingSpec` | 查看图纸与规格参数 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/drawingSpec` |
| D | `engineeringBom` | 产品 A-01 工程资料 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/engineeringBom` |
| D | `engineeringChange` | 工程变更、替代与适用范围 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/engineeringChange` |
| D | `engineeringChangePreview` | 工程规格变更对照 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/engineeringChangePreview` |
| D | `equipmentMaintenancePlan` | — | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/equipmentMaintenancePlan` |
| D | `equipmentTaskRoute` | 设备维护与现场数据 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/equipmentTaskRoute` |
| D | `financeTaskRoute` | 资金收付与核销跟进 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/financeTaskRoute` |
| D | `foreignCurrencyMatch` | 外币收款核销对照 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/foreignCurrencyMatch` |
| D | `fundPlanCompare` | 查看资金计划调整 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/fundPlanCompare` |
| D | `hedgeClosing` | 套保当日收盘整理 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/hedgeClosing` |
| D | `inspectionRetest` | 查看初测与复测 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/inspectionRetest` |
| D | `inspectionSamples` | 检验样品测量 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/inspectionSamples` |
| D | `inspectionStandards` | — | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/inspectionStandards` |
| D | `invoiceHistory` | 发票记录与后续处理 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/invoiceHistory` |
| D | `maintenanceJourney` | — | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/maintenanceJourney` |
| D | `masterImports` | 主资料变更与批次治理 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/masterImports` |
| D | `materialVariance` | 材料差异分类明细 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/materialVariance` |
| D | `moldUsage` | 模具使用与维护提醒 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/moldUsage` |
| D | `orderLifecycle` | 订单变更与生命周期 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/orderLifecycle` |
| D | `orderPreparation` | 交付准备 · 批次明细 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/orderPreparation` |
| D | `orderSettlement` | 查看订单交付与结算 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/orderSettlement` |
| D | `parameterProfiles` | 工序参数清单 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/parameterProfiles` |
| D | `partitionPolicyConfig` | — | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/partitionPolicyConfig` |
| D | `payments` | 实际收付与承兑票据 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/payments` |
| D | `payrollCalculation` | — | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/payrollCalculation` |
| D | `payrollCorrection` | 查看本人工资更正草稿 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/payrollCorrection` |
| D | `payrollReview` | 查看工资审核与支付 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/payrollReview` |
| D | `payrollSettlement` | 工资发布与清偿 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/payrollSettlement` |
| D | `personnelChange` | 任职变更草稿 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/personnelChange` |
| D | `procurement` | 采购需求与报价 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/procurement` |
| D | `productVersionComparison` | 产品资料版本对照 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/productVersionComparison` |
| D | `purchaseDelivery` | 查看采购到货与催交 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/purchaseDelivery` |
| D | `purchaseJourney` | 采购到货跟进 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/purchaseJourney` |
| D | `purchaseRequest` | 采购申请 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/purchaseRequest` |
| D | `purchaseTableInteraction` | 采购明细表 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/purchaseTableInteraction` |
| D | `qualityScope` | 免检与件质量 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/qualityScope` |
| D | `quoteEntry` | 填写报价明细 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/quoteEntry` |
| D | `reportCapability` | 查看报表与下载状态 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/reportCapability` |
| D | `reviewQualityWalkthrough` | 检验到客诉改进 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/reviewQualityWalkthrough` |
| D | `salesSettlement` | 结算来源与价税确认 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/salesSettlement` |
| D | `sessionExpiry` | 会话过期 · 待办 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/sessionExpiry` |
| D | `settlementSources` | 多来源结算资料核对 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/settlementSources` |
| D | `shipping` | 发货通知与实际出库 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/shipping` |
| D | `subcontractCostHandoff` | 加工费用交接与核对 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/subcontractCostHandoff` |
| D | `toolingCustody` | 真实保管、借还与返修交接 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/toolingCustody` |
| D | `transportDelivery` | 运输交付与客户签收 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/transportDelivery` |
| D | `warehouseMobileReceiving` | 移动来料收货 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/warehouseMobileReceiving` |
| M | `mobileApprovalView` | 查看采购申请 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/m/mobileApprovalView` |
| M | `mobileDocumentComment` | 填写审阅意见草稿 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/m/mobileDocumentComment` |
| M | `mobileInspectionDraft` | 填写样品测量草稿 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/m/mobileInspectionDraft` |
| M | `mobileNoticeTodo` | — | 0 | 0 | 0 | 有 | `client/renderer/src/pages/m/mobileNoticeTodo` |
| M | `mobileReceiving` | — | 0 | 0 | 0 | 有 | `client/renderer/src/pages/m/mobileReceiving` |
| M | `mobileTaskHandoffDraft` | 来料待核任务接力 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/m/mobileTaskHandoffDraft` |
| N | `improvementVerificationDraft` | 填写措施验证草稿 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/n/improvementVerificationDraft` |
| N | `improvementVerify` | 查看交付改善与验证 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/n/improvementVerify` |
| N | `managementDeliveryRisk` | 订单交付风险跟进 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/n/managementDeliveryRisk` |
| U | `printFallback` | 生产日报 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/u/printFallback` |
| U | `sharedTerminal` | 当前操作人 · | 0 | 0 | 0 | 有 | `client/renderer/src/pages/u/sharedTerminal` |
| U | `terminalCapabilityFallback` | — | 0 | 0 | 0 | 有 | `client/renderer/src/pages/u/terminalCapabilityFallback` |
| W | `documentJourney` | — | 0 | 0 | 0 | 有 | `client/renderer/src/pages/w/documentJourney` |
| W | `documentReview` | 文件修订与审阅 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/w/documentReview` |
| W | `documentTaskRoute` | 文件审阅、岗位知识与受控输出 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/w/documentTaskRoute` |
| W | `energyReviewWalkthrough` | — | 0 | 0 | 0 | 有 | `client/renderer/src/pages/w/energyReviewWalkthrough` |
| W | `expensePreview` | 查看费用申请对照 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/w/expensePreview` |
| W | `expenseReview` | 费用与报销核对 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/w/expenseReview` |
| W | `knowledgeScope` | 查看车间交班知识 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/w/knowledgeScope` |
| W | `knowledgeTask` | 来料任务知识参考 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/w/knowledgeTask` |
| W | `payslipPreview` | 查看本人工资明细 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/w/payslipPreview` |
| W | `quantityUnitReview` | 填写物料数量 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/w/quantityUnitReview` |
| W | `quoteReview` | 查看报价与审阅意见 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/w/quoteReview` |
| W | `reportOutputReview` | 查看受控报表对照 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/w/reportOutputReview` |
| W | `resourceSelectorReview` | 选择设备或资源池 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/w/resourceSelectorReview` |
| W | `reviewEquipmentWalkthrough` | 设备维修跟进 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/w/reviewEquipmentWalkthrough` |
| W | `reviewFinanceWalkthrough` | 结算到费用报销 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/w/reviewFinanceWalkthrough` |
| W | `reviewRoleBrowse` | 按岗位浏览 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/w/reviewRoleBrowse` |
| W | `reviewSupportIndex` | — | 0 | 0 | 0 | 有 | `client/renderer/src/pages/w/reviewSupportIndex` |

## 五、保留页（只统计，缺口看端点决策表）

| 分类 | 页面数 | 说明 |
|---|---|---|
| `KEEP-已通契约` | 26 | 至少一个端点对上契约并已打通 |
| `KEEP-待补` | 254 | 缺口端点全部进了 `tasknet/M4-c-域级决策表.md` |

## 六、接线优先级（按依赖排，不按页面数排）

1. **先接有端型表 ★Demo 但业务上属于主链的页**（如客诉、交付、质量改进）：它们的设计意图已被讲稿覆盖，
   接线后能直接在联调里演示完整业务链。
2. **再接"同域已有正式页"的设计变体**：数据链路可复用正式页的 kind 与端点，成本最低。
3. **最后接孤立页**：无同域正式页、无近邻契约，需要先定数据模型（84 个里属少数）。

> 端点侧缺口不因"接不接线"而消失：待接线页面一旦接线，会**新增**端点需求，
> 因此接线顺序 = 端点补给的顺序，两者必须同一批排。

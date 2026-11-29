# M4-c 范围决策清单（页面级：留 / 裁 / 待定）

> 机器生成：`python3 scripts/gen_m4c_scope.py --write`（只读盘点，不改代码）
> 数据源：`tasknet/M4-端点对照表.json`（调用面 + 声明面）、`端型分类表.md`、页面目录

## 一、判据

| 分类 | 判据 | 处理 |
|---|---|---|
| `KEEP-已通契约` | 有 API 面 + 至少一个端点对上契约 → 功能页，本波不动 | 不动 |
| `KEEP-待补` | 有 API 面 + 契约缺 → 功能页，缺口进端点决策表 | 不动 |
| `CUT-演示` | 无 API 面 + ★Demo → 纯设计演示，建议裁（需勾选） | 待你勾选裁撤 |
| `REVIEW-无API` | 无 API 面 + 未标 Demo → 疑似漏接线，必须人定 | 待你判断 |

> 「有 API 面」= 该页面目录下出现过 API 调用**或** API 字符串声明。
> 只看调用会误判：`salesOrders`（URL 在包装函数里）、`stockLedger`（注入的 fetchImpl）、
> `knowledgeWiki`（端点在工厂函数返回值里）三个真接线页面，按调用面都会算成"零 API"。

## 二、总览

| 分类 | 页面数 | 占比 |
|---|---|---|
| `KEEP-待补` | 254 | 69.8% |
| `REVIEW-无API` | 45 | 12.4% |
| `CUT-演示` | 39 | 10.7% |
| `KEEP-已通契约` | 26 | 7.1% |
| **合计** | **364** | 100% |

| 端 | 页面数 | KEEP-已通 | KEEP-待补 | CUT-演示 | REVIEW-无API |
|---|---|---|---|---|---|
| D专业桌面 | 276 | 22 | 199 | 25 | 30 |
| W Web协同 | 47 | 2 | 28 | 5 | 12 |
| H车间触摸 | 7 | 0 | 7 | 0 | 0 |
| M移动任务 | 16 | 1 | 9 | 4 | 2 |
| N经营管理 | 9 | 1 | 5 | 3 | 0 |
| U设备与同步 | 9 | 0 | 6 | 2 | 1 |

## 三、裁撤候选（CUT-演示：无 API 面 + 端型表标 ★Demo）

> 这 39 个页面从不访问任何 API，端型表本身也标注为 Demo。
> 若确认裁撤，对应端点会同时从 M4-c 决策表里消失，补契约 / 补聚合的工作量随之下降。

<details><summary>D专业桌面：25 个</summary>

| 页面 | 中文名 | 测试 | 目录 |
|---|---|---|---|
| `costCompleteness` | 成本来源完整性 | 有 | `client/renderer/src/pages/d/costCompleteness` |
| `delegationReview` | 审批委托查看 | 有 | `client/renderer/src/pages/d/delegationReview` |
| `dispatchRead` | 查看派工安排与现场交接 | 有 | `client/renderer/src/pages/d/dispatchRead` |
| `drawingSpec` | 查看图纸与规格参数 | 有 | `client/renderer/src/pages/d/drawingSpec` |
| `engineeringBom` | 产品 A-01 工程资料 | 有 | `client/renderer/src/pages/d/engineeringBom` |
| `equipmentMaintenancePlan` | — | 有 | `client/renderer/src/pages/d/equipmentMaintenancePlan` |
| `foreignCurrencyMatch` | 外币收款核销对照 | 有 | `client/renderer/src/pages/d/foreignCurrencyMatch` |
| `fundPlanCompare` | 查看资金计划调整 | 有 | `client/renderer/src/pages/d/fundPlanCompare` |
| `inspectionRetest` | 查看初测与复测 | 有 | `client/renderer/src/pages/d/inspectionRetest` |
| `inspectionSamples` | 检验样品测量 | 有 | `client/renderer/src/pages/d/inspectionSamples` |
| `invoiceHistory` | 发票记录与后续处理 | 有 | `client/renderer/src/pages/d/invoiceHistory` |
| `moldUsage` | 模具使用与维护提醒 | 有 | `client/renderer/src/pages/d/moldUsage` |
| `orderSettlement` | 查看订单交付与结算 | 有 | `client/renderer/src/pages/d/orderSettlement` |
| `payrollCorrection` | 查看本人工资更正草稿 | 有 | `client/renderer/src/pages/d/payrollCorrection` |
| `payrollReview` | 查看工资审核与支付 | 有 | `client/renderer/src/pages/d/payrollReview` |
| `personnelChange` | 任职变更草稿 | 有 | `client/renderer/src/pages/d/personnelChange` |
| `purchaseDelivery` | 查看采购到货与催交 | 有 | `client/renderer/src/pages/d/purchaseDelivery` |
| `purchaseRequest` | 采购申请 | 有 | `client/renderer/src/pages/d/purchaseRequest` |
| `purchaseTableInteraction` | 采购明细表 | 有 | `client/renderer/src/pages/d/purchaseTableInteraction` |
| `quoteEntry` | 填写报价明细 | 有 | `client/renderer/src/pages/d/quoteEntry` |
| `reportCapability` | 查看报表与下载状态 | 有 | `client/renderer/src/pages/d/reportCapability` |
| `sessionExpiry` | 会话过期 · 待办 | 有 | `client/renderer/src/pages/d/sessionExpiry` |
| `settlementSources` | 多来源结算资料核对 | 有 | `client/renderer/src/pages/d/settlementSources` |
| `subcontractCostHandoff` | 加工费用交接与核对 | 有 | `client/renderer/src/pages/d/subcontractCostHandoff` |
| `warehouseMobileReceiving` | 移动来料收货 | 有 | `client/renderer/src/pages/d/warehouseMobileReceiving` |

</details>

<details><summary>W Web协同：5 个</summary>

| 页面 | 中文名 | 测试 | 目录 |
|---|---|---|---|
| `expenseReview` | 费用与报销核对 | 有 | `client/renderer/src/pages/w/expenseReview` |
| `knowledgeScope` | 查看车间交班知识 | 有 | `client/renderer/src/pages/w/knowledgeScope` |
| `knowledgeTask` | 来料任务知识参考 | 有 | `client/renderer/src/pages/w/knowledgeTask` |
| `quoteReview` | 查看报价与审阅意见 | 有 | `client/renderer/src/pages/w/quoteReview` |
| `reportOutputReview` | 查看受控报表对照 | 有 | `client/renderer/src/pages/w/reportOutputReview` |

</details>

<details><summary>M移动任务：4 个</summary>

| 页面 | 中文名 | 测试 | 目录 |
|---|---|---|---|
| `mobileApprovalView` | 查看采购申请 | 有 | `client/renderer/src/pages/m/mobileApprovalView` |
| `mobileDocumentComment` | 填写审阅意见草稿 | 有 | `client/renderer/src/pages/m/mobileDocumentComment` |
| `mobileInspectionDraft` | 填写样品测量草稿 | 有 | `client/renderer/src/pages/m/mobileInspectionDraft` |
| `mobileTaskHandoffDraft` | 来料待核任务接力 | 有 | `client/renderer/src/pages/m/mobileTaskHandoffDraft` |

</details>

<details><summary>N经营管理：3 个</summary>

| 页面 | 中文名 | 测试 | 目录 |
|---|---|---|---|
| `improvementVerificationDraft` | 填写措施验证草稿 | 有 | `client/renderer/src/pages/n/improvementVerificationDraft` |
| `improvementVerify` | 查看交付改善与验证 | 有 | `client/renderer/src/pages/n/improvementVerify` |
| `managementDeliveryRisk` | 订单交付风险跟进 | 有 | `client/renderer/src/pages/n/managementDeliveryRisk` |

</details>

<details><summary>U设备与同步：2 个</summary>

| 页面 | 中文名 | 测试 | 目录 |
|---|---|---|---|
| `printFallback` | 生产日报 | 有 | `client/renderer/src/pages/u/printFallback` |
| `sharedTerminal` | 当前操作人 · | 有 | `client/renderer/src/pages/u/sharedTerminal` |

</details>

## 四、必须人定的（REVIEW-无API：零 API 面但端型表未标 Demo）

> 这类页面有中文名、有单测，但从头到尾没有任何 API 调用或 API 字符串。
> 两种可能：① 纯静态展示页（该裁）；② 漏接线（该补）。**我不替你判**，逐条列证据：

| 端 | 页面 | 中文名 | 调用 | 声明 | base-relative | 测试 | 目录 |
|---|---|---|---|---|---|---|---|
| D | `accountAccess` | 账号、角色与权限 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/accountAccess` |
| D | `complaintVerificationWorkspace` | 核对客诉措施效果 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/complaintVerificationWorkspace` |
| D | `costMonthly` | 成本月度汇总 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/costMonthly` |
| D | `costing` | 工单 PO-2026-26 · 成本来源 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/costing` |
| D | `customerDemand` | 客户需求 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/customerDemand` |
| D | `engineeringChange` | 工程变更、替代与适用范围 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/engineeringChange` |
| D | `engineeringChangePreview` | 工程规格变更对照 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/engineeringChangePreview` |
| D | `equipmentTaskRoute` | 设备维护与现场数据 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/equipmentTaskRoute` |
| D | `financeTaskRoute` | 资金收付与核销跟进 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/financeTaskRoute` |
| D | `hedgeClosing` | 套保当日收盘整理 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/hedgeClosing` |
| D | `inspectionStandards` | — | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/inspectionStandards` |
| D | `maintenanceJourney` | — | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/maintenanceJourney` |
| D | `masterImports` | 主资料变更与批次治理 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/masterImports` |
| D | `materialVariance` | 材料差异分类明细 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/materialVariance` |
| D | `orderLifecycle` | 订单变更与生命周期 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/orderLifecycle` |
| D | `orderPreparation` | 交付准备 · 批次明细 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/orderPreparation` |
| D | `parameterProfiles` | 工序参数清单 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/parameterProfiles` |
| D | `partitionPolicyConfig` | — | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/partitionPolicyConfig` |
| D | `payments` | 实际收付与承兑票据 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/payments` |
| D | `payrollCalculation` | — | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/payrollCalculation` |
| D | `payrollSettlement` | 工资发布与清偿 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/payrollSettlement` |
| D | `procurement` | 采购需求与报价 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/procurement` |
| D | `productVersionComparison` | 产品资料版本对照 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/productVersionComparison` |
| D | `purchaseJourney` | 采购到货跟进 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/purchaseJourney` |
| D | `qualityScope` | 免检与件质量 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/qualityScope` |
| D | `reviewQualityWalkthrough` | 检验到客诉改进 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/reviewQualityWalkthrough` |
| D | `salesSettlement` | 结算来源与价税确认 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/salesSettlement` |
| D | `shipping` | 发货通知与实际出库 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/shipping` |
| D | `toolingCustody` | 真实保管、借还与返修交接 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/toolingCustody` |
| D | `transportDelivery` | 运输交付与客户签收 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/d/transportDelivery` |
| M | `mobileNoticeTodo` | — | 0 | 0 | 0 | 有 | `client/renderer/src/pages/m/mobileNoticeTodo` |
| M | `mobileReceiving` | — | 0 | 0 | 0 | 有 | `client/renderer/src/pages/m/mobileReceiving` |
| U | `terminalCapabilityFallback` | — | 0 | 0 | 0 | 有 | `client/renderer/src/pages/u/terminalCapabilityFallback` |
| W | `documentJourney` | — | 0 | 0 | 0 | 有 | `client/renderer/src/pages/w/documentJourney` |
| W | `documentReview` | 文件修订与审阅 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/w/documentReview` |
| W | `documentTaskRoute` | 文件审阅、岗位知识与受控输出 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/w/documentTaskRoute` |
| W | `energyReviewWalkthrough` | — | 0 | 0 | 0 | 有 | `client/renderer/src/pages/w/energyReviewWalkthrough` |
| W | `expensePreview` | 查看费用申请对照 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/w/expensePreview` |
| W | `payslipPreview` | 查看本人工资明细 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/w/payslipPreview` |
| W | `quantityUnitReview` | 填写物料数量 | 0 | 0 | 0 | 有 | `client/renderer/src/pages/w/quantityUnitReview` |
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

## 六、只需要你决定两件事

1. **CUT-演示 39 个页面**：整批裁 / 整批留 / 挑几个留（给名单即可）。
2. **REVIEW-无API 45 个页面**：哪些是漏接线要补、哪些是静态展示要裁。

> 这两件定完，M4-c 的分母才稳定：CUT 掉的页面会带走一批端点，
> REVIEW 里判"漏接线"的会新增缺口，两者都会改写端点决策表的域级分布。

# M4-c 域级决策表（对不上契约的端点）

> 机器生成：`python3 scripts/gen_m4c_plan.py --write`（只读盘点，不改业务代码）
> 消费 R1 AST 盘点产物 `tasknet/M4-端点对照表.json`；契约 594 / handler 139 / 实体 94
> 决策规则固定且互斥，每条端点恰好一个决策；表末附自检结果。

## 一、决策口径

| 决策 | 含义 | 判据 |
|---|---|---|
| `A-page-done` | page 聚合已实现（M4-2），本表仅登记 | page 域 + 该 (method,path) 已在 `src/page/*.page.ts` 注册 |
| `A-page` | page 聚合层实现（不进契约，M4-2 模式） | page 域 + 读 |
| `B-page-w` | page 层不承载写，改调契约命令 | page 域 + 写 |
| `B-alias` | 网关加别名（路径可唯一还原契约 apiId） | 裸前缀 + 路径可唯一还原契约 apiId（已进 matched，本表不计） |
| `B-rename` | 前端改调同域已有同动作契约 | 任意前缀 + 同域/同名动作契约已存在 |
| `A-bind` | 复用同域已有实体的只读聚合（补 query） | 同域有契约 + 读（无同名动作） |
| `A-contract` | 补契约命令 + handler（M2 遗留） | 同域有契约 + 写（无此命令） |
| `S-system` | 系统端点（登录等），由 server 自身提供，不入业务契约 | 域 ∈ {auth, health, metrics}（server 自带，不入契约） |
| `C-define` | 页面要保留但同域零契约 → 须定归属（补契约 / 改前端 / 并入已有域） | 同域零契约 + 页面已保留 |
| `C-cut-first` | 同域零契约，且所在页面去留未定 → 先定页面范围再谈端点 | 同域零契约 + 页面去留未定 |

## 二、总览

| 指标 | 数值 |
|---|---|
| 对不上契约的端点 | 346 |
| 　├ `/api/tnet/*` | 291 |
| 　└ `/api/<domain>/*`（裸前缀） | 55 |
| 涉及域 | 100 |
| 其中 ★Demo 页面的端点 | 155 |

| 决策 | 条数 | 占比 | 含义 |
|---|---|---|---|
| `C-define` | 125 | 36.1% | 页面要保留但同域零契约 → 须定归属（补契约 / 改前端 / 并入已有域） |
| `A-page` | 75 | 21.7% | page 聚合层实现（不进契约，M4-2 模式） |
| `A-bind` | 60 | 17.3% | 复用同域已有实体的只读聚合（补 query） |
| `A-contract` | 43 | 12.4% | 补契约命令 + handler（M2 遗留） |
| `B-page-w` | 33 | 9.5% | page 层不承载写，改调契约命令 |
| `A-page-done` | 6 | 1.7% | page 聚合已实现（M4-2），本表仅登记 |
| `B-rename` | 3 | 0.9% | 前端改调同域已有同动作契约 |
| `S-system` | 1 | 0.3% | 系统端点（登录等），由 server 自身提供，不入业务契约 |

## 三、按域汇总

| 域 | 端点数 | 读 | 写 | 调用次数 | 端型 | Demo | 决策分布 |
|---|---|---|---|---|---|---|---|
| `page` | 114 | 78 | 36 | 114 | D/H/M/N/U/W | ★41 | A-page×75 / B-page-w×33 / A-page-done×6 |
| `purchase` | 16 | 7 | 9 | 16 | D | ★7 | A-contract×9 / A-bind×7 |
| `subcontract` | 12 | 6 | 6 | 12 | D | ★9 | A-bind×6 / A-contract×5 / B-rename×1 |
| `mold` | 9 | 5 | 4 | 9 | D/M | ★7 | A-bind×5 / A-contract×3 / B-rename×1 |
| `delivery` | 7 | 3 | 4 | 7 | D | ★4 | A-contract×4 / A-bind×3 |
| `equipment` | 7 | 5 | 2 | 7 | D | ★4 | A-bind×5 / A-contract×2 |
| `production` | 7 | 4 | 3 | 7 | D/W | ★4 | A-bind×4 / A-contract×3 |
| `quality` | 7 | 5 | 2 | 7 | D | ★5 | A-bind×5 / B-rename×1 / A-contract×1 |
| `inspection` | 5 | 3 | 2 | 5 | D | ★4 | A-bind×3 / A-contract×2 |
| `order` | 4 | 2 | 2 | 4 | D |  | A-bind×2 / A-contract×2 |
| `admin` | 4 | 1 | 3 | 4 | D |  | C-define×4 |
| `mobile` | 4 | 2 | 2 | 4 | M |  | C-define×4 |
| `cost` | 3 | 2 | 1 | 3 | D | ★2 | A-bind×2 / A-contract×1 |
| `inventory` | 3 | 1 | 2 | 3 | D | ★2 | A-contract×2 / A-bind×1 |
| `maintenance` | 3 | 2 | 1 | 3 | D |  | A-bind×2 / A-contract×1 |
| `payroll` | 3 | 2 | 1 | 3 | D/M | ★3 | A-bind×2 / A-contract×1 |
| `conversations` | 3 | 2 | 1 | 3 | W |  | C-define×3 |
| `improvementProgress` | 3 | 1 | 2 | 3 | M | ★3 | C-define×3 |
| `invoiceMatch` | 3 | 0 | 3 | 3 | D | ★3 | C-define×3 |
| `quotation` | 3 | 2 | 1 | 3 | D | ★1 | C-define×3 |
| `review` | 3 | 2 | 1 | 3 | W |  | C-define×3 |
| `schedule` | 3 | 2 | 1 | 3 | D | ★3 | A-bind×2 / A-contract×1 |
| `shopMaterialPickDrafts` | 3 | 1 | 2 | 3 | H | ★3 | C-define×3 |
| `shopObservations` | 3 | 1 | 2 | 3 | H | ★3 | C-define×3 |
| `calendar` | 2 | 1 | 1 | 2 | D |  | C-define×2 |
| `engineering` | 2 | 0 | 2 | 2 | D | ★2 | A-contract×2 |
| `expense` | 2 | 1 | 1 | 2 | D |  | A-contract×1 / A-bind×1 |
| `actualObservation` | 2 | 1 | 1 | 2 | D |  | C-define×2 |
| `bankAccount` | 2 | 1 | 1 | 2 | D | ★2 | A-contract×1 / A-bind×1 |
| `complaintMeasures` | 2 | 1 | 1 | 2 | D | ★2 | C-define×2 |
| `controlledOutputs` | 2 | 1 | 1 | 2 | D |  | C-define×2 |
| `customerCredit` | 2 | 1 | 1 | 2 | D |  | C-define×2 |
| `customerEngineering` | 2 | 1 | 1 | 2 | D |  | C-define×2 |
| `demandConversion` | 2 | 1 | 1 | 2 | D | ★2 | C-define×2 |
| `deviceSync` | 2 | 1 | 1 | 2 | U |  | C-define×2 |
| `dispatchCommitments` | 2 | 1 | 1 | 2 | D |  | C-define×2 |
| `drafts` | 2 | 1 | 1 | 2 | D | ★2 | C-define×2 |
| `endpoints` | 2 | 1 | 1 | 2 | D |  | C-define×2 |
| `energySharing` | 2 | 1 | 1 | 2 | D | ★2 | C-define×2 |
| `factories` | 2 | 1 | 1 | 2 | W |  | C-define×2 |
| `freightHandoff` | 2 | 1 | 1 | 2 | D | ★2 | C-define×2 |
| `incomingHandoff` | 2 | 1 | 1 | 2 | D | ★2 | C-define×2 |
| `jobSystem` | 2 | 1 | 1 | 2 | D |  | C-define×2 |
| `laborEntry` | 2 | 1 | 1 | 2 | D | ★2 | C-define×2 |
| `laborQuota` | 2 | 1 | 1 | 2 | D |  | C-define×2 |
| `mobileCashHandoff` | 2 | 1 | 1 | 2 | M | ★2 | C-define×2 |
| `moldRetirement` | 2 | 1 | 1 | 2 | D | ★2 | C-define×2 |
| `nonconformingDispositionDrafts` | 2 | 1 | 1 | 2 | D | ★2 | C-define×2 |
| `offlineQueue` | 2 | 1 | 1 | 2 | D | ★2 | C-define×2 |
| `openingBalance` | 2 | 1 | 1 | 2 | D |  | C-define×2 |
| `orders` | 2 | 1 | 1 | 2 | D |  | C-define×2 |
| `shiftHandoff` | 2 | 1 | 1 | 2 | H | ★2 | C-define×2 |
| `specEntry` | 2 | 1 | 1 | 2 | D | ★2 | C-define×2 |
| `syncReview` | 2 | 1 | 1 | 2 | U | ★2 | C-define×2 |
| `terminalGovernance` | 2 | 1 | 1 | 2 | U |  | C-define×2 |
| `toolingTaskRoute` | 2 | 1 | 1 | 2 | D |  | C-define×2 |
| `tooling` | 2 | 1 | 1 | 2 | D |  | C-define×2 |
| `transport` | 2 | 2 | 0 | 2 | D/W | ★1 | A-bind×2 |
| `walkthrough` | 2 | 1 | 1 | 2 | W |  | C-define×2 |
| `warehouse` | 2 | 1 | 1 | 2 | W |  | C-define×2 |
| `yieldException` | 2 | 1 | 1 | 2 | D |  | C-define×2 |
| `wiki` | 2 | 0 | 2 | 2 | W | ★2 | A-contract×2 |
| `auth` | 1 | 0 | 1 | 1 | ? |  | S-system×1 |
| `customerConfirmation` | 1 | 1 | 0 | 1 | D | ★1 | A-bind×1 |
| `energy` | 1 | 1 | 0 | 1 | D |  | A-bind×1 |
| `managementMetrics` | 1 | 1 | 0 | 1 | N | ★1 | C-define×1 |
| `managementTaskRoute` | 1 | 1 | 0 | 1 | N |  | C-define×1 |
| `payment` | 1 | 1 | 0 | 1 | D | ★1 | A-bind×1 |
| `aluminiumExposure` | 1 | 1 | 0 | 1 | D | ★1 | C-define×1 |
| `customerQuotes` | 1 | 1 | 0 | 1 | W |  | C-define×1 |
| `cuttingPlans` | 1 | 1 | 0 | 1 | W |  | C-define×1 |
| `exposure` | 1 | 1 | 0 | 1 | D | ★1 | A-bind×1 |
| `finance` | 1 | 1 | 0 | 1 | D |  | C-define×1 |
| `fundPlan` | 1 | 1 | 0 | 1 | W |  | A-bind×1 |
| `materialSelections` | 1 | 0 | 1 | 1 | W |  | C-define×1 |
| `materialStats` | 1 | 1 | 0 | 1 | D |  | C-define×1 |
| `materialSubstitution` | 1 | 1 | 0 | 1 | D | ★1 | C-define×1 |
| `materials` | 1 | 1 | 0 | 1 | W |  | C-define×1 |
| `meterReadings` | 1 | 1 | 0 | 1 | D | ★1 | C-define×1 |
| `moldCustody` | 1 | 1 | 0 | 1 | D | ★1 | C-define×1 |
| `output` | 1 | 1 | 0 | 1 | N |  | A-bind×1 |
| `payable` | 1 | 0 | 1 | 1 | D |  | C-define×1 |
| `payrollChecks` | 1 | 1 | 0 | 1 | W |  | C-define×1 |
| `people` | 1 | 1 | 0 | 1 | W |  | C-define×1 |
| `planning` | 1 | 1 | 0 | 1 | D |  | C-define×1 |
| `productionExecutions` | 1 | 1 | 0 | 1 | W |  | C-define×1 |
| `productionRemainder` | 1 | 1 | 0 | 1 | D |  | C-define×1 |
| `quote` | 1 | 1 | 0 | 1 | D | ★1 | A-bind×1 |
| `reportTemplates` | 1 | 1 | 0 | 1 | D |  | C-define×1 |
| `reviewStage` | 1 | 1 | 0 | 1 | W |  | C-define×1 |
| `shopFloor` | 1 | 1 | 0 | 1 | H |  | C-define×1 |
| `spotBalance` | 1 | 1 | 0 | 1 | D |  | C-define×1 |
| `stockLedger` | 1 | 1 | 0 | 1 | D |  | C-define×1 |
| `stocktakeVariance` | 1 | 1 | 0 | 1 | D | ★1 | C-define×1 |
| `supplierComparison` | 1 | 1 | 0 | 1 | D |  | C-define×1 |
| `supplierReviews` | 1 | 0 | 1 | 1 | W |  | C-define×1 |
| `suppliers` | 1 | 1 | 0 | 1 | W |  | C-define×1 |
| `tasks` | 1 | 1 | 0 | 1 | D |  | C-define×1 |
| `workOrders` | 1 | 1 | 0 | 1 | D | ★1 | C-define×1 |
| `workReports` | 1 | 0 | 1 | 1 | D | ★1 | C-define×1 |

## 四、逐条明细

### `page`（114 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| bare | GET | `/api/d/page/engineeringTaskRoute` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/engineeringTaskRoute/engineeringTaskRoute.tsx:156 |
| bare | GET | `/api/d/page/orderBatchPlanning/orderLines` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/orderBatchPlanning/orderBatchPlanning.tsx:123 |
| bare | GET | `/api/d/page/orderOutcome` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/orderOutcome/orderOutcome.tsx:189 |
| bare | GET | `/api/d/page/ruleReview` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/ruleReview/ruleReview.tsx:182 |
| bare | GET | `/api/n/page/managementOverview` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/n/managementOverview/managementOverview.tsx:225 |
| tnet | GET | `/api/tnet/d/page/receiving/list` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/receiving/receiving.tsx:152 |
| tnet | GET | `/api/tnet/d/page/salesHandoff` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/salesHandoff/salesHandoff.tsx:151 |
| tnet | GET | `/api/tnet/page/aluminiumPrice?{}` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/aluminiumPrice/aluminiumPrice.tsx:99 |
| tnet | GET | `/api/tnet/page/aux-material` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/auxMaterial/auxMaterial.tsx:116 |
| tnet | GET | `/api/tnet/page/collaboration/tasks` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/w/collaboration/collaboration.tsx:115 |
| tnet | GET | `/api/tnet/page/correction-journey` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/correctionJourney/correctionJourney.tsx:139 |
| tnet | GET | `/api/tnet/page/correctionRecovery/list` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/correctionRecovery/correctionRecovery.tsx:134 |
| tnet | GET | `/api/tnet/page/costHistory` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/costHistory/costHistory.tsx:114 |
| tnet | GET | `/api/tnet/page/crossDeviceHandoff{}` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/crossDeviceHandoff/crossDeviceHandoff.tsx:129 |
| tnet | GET | `/api/tnet/page/deliveryReturn/page` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/deliveryReturn/deliveryReturn.tsx:104 |
| tnet | GET | `/api/tnet/page/design-states` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/designStates/designStates.tsx:141 |
| tnet | GET | `/api/tnet/page/designOverview` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/designOverview/designOverview.tsx:104 |
| tnet | GET | `/api/tnet/page/designVersions` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/designVersions/designVersions.tsx:110 |
| tnet | GET | `/api/tnet/page/employeeQualification` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/employeeQualification/employeeQualification.tsx:102 |
| tnet | GET | `/api/tnet/page/energyJourney` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/energyJourney/energyJourney.tsx:147 |
| tnet | GET | `/api/tnet/page/engineeringJourney?journeyId={}` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/engineeringJourney/engineeringJourney.tsx:144 |
| tnet | GET | `/api/tnet/page/equipmentAvailability` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/equipmentAvailability/equipmentAvailability.tsx:179 |
| tnet | GET | `/api/tnet/page/futuresBook/list` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/futuresBook/futuresBook.tsx:182 |
| tnet | GET | `/api/tnet/page/improvement-journey` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/n/improvementJourney/improvementJourney.tsx:131 |
| tnet | GET | `/api/tnet/page/interface-states` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/interfaceStates/interfaceStates.tsx:101 |
| tnet | GET | `/api/tnet/page/inventory` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/inventory/inventory.tsx:126 |
| tnet | GET | `/api/tnet/page/locationMaster/list` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/locationMaster/locationMaster.tsx:165 |
| tnet | GET | `/api/tnet/page/material-consumption` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/materialConsumption/materialConsumption.tsx:119 |
| tnet | GET | `/api/tnet/page/operationLog` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/operationLog/operationLog.tsx:71 |
| tnet | GET | `/api/tnet/page/orderAssistCompare?orderId={}` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/orderAssistCompare/orderAssistCompare.tsx:152 |
| tnet | GET | `/api/tnet/page/orderBatchReview` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/orderBatchReview/orderBatchReview.tsx:145 |
| tnet | GET | `/api/tnet/page/orderChangeScope` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/orderChangeScope/orderChangeScope.tsx:77 |
| tnet | GET | `/api/tnet/page/orderJourney?orderNo={}` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/orderJourney/orderJourney.tsx:110 |
| tnet | GET | `/api/tnet/page/orderReceiptFollowup` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/orderReceiptFollowup/orderReceiptFollowup.tsx:147 |
| tnet | GET | `/api/tnet/page/orderSecondDelivery/list` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/orderSecondDelivery/orderSecondDelivery.tsx:127 |
| tnet | GET | `/api/tnet/page/orderTransfer` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/orderTransfer/orderTransfer.tsx:144 |
| tnet | GET | `/api/tnet/page/outputHistory?{}` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/outputHistory/outputHistory.tsx:102 |
| tnet | GET | `/api/tnet/page/people-task-route?personId={}` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/peopleTaskRoute/peopleTaskRoute.tsx:111 |
| tnet | GET | `/api/tnet/page/peopleJourney` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/peopleJourney/peopleJourney.tsx:101 |
| tnet | GET | `/api/tnet/page/peopleQualifications` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/peopleQualifications/peopleQualifications.tsx:64 |
| tnet | GET | `/api/tnet/page/periodReopen{}` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/periodReopen/periodReopen.tsx:67 |
| tnet | GET | `/api/tnet/page/personnelHistory` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/personnelHistory/personnelHistory.tsx:222 |
| tnet | GET | `/api/tnet/page/planning-readiness` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/planningReadiness/planningReadiness.tsx:119 |
| tnet | GET | `/api/tnet/page/planningJourney` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/planningJourney/planningJourney.tsx:136 |
| tnet | GET | `/api/tnet/page/priceRiskPlan` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/priceRiskPlan/priceRiskPlan.tsx:88 |
| tnet | GET | `/api/tnet/page/product-flow-balance` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/productFlowBalance/productFlowBalance.tsx:137 |
| tnet | GET | `/api/tnet/page/productSpecification/list` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/productSpecification/productSpecification.tsx:86 |
| tnet | GET | `/api/tnet/page/productionJourney` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/productionJourney/productionJourney.tsx:164 |
| tnet | GET | `/api/tnet/page/qualityPolicyMaterials` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/qualityPolicyMaterials/qualityPolicyMaterials.tsx:132 |
| tnet | GET | `/api/tnet/page/quick-stats` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/quickStats/quickStats.tsx:134 |
| tnet | GET | `/api/tnet/page/quote/detail` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/designForms/designForms.tsx:101 |
| tnet | GET | `/api/tnet/page/reportColumnsDraft` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/reportColumnsDraft/reportColumnsDraft.tsx:122 |
| tnet | GET | `/api/tnet/page/reportPreview` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/w/reportPreview/reportPreview.tsx:123 |
| tnet | GET | `/api/tnet/page/resource-load` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/resourceLoad/resourceLoad.tsx:157 |
| tnet | GET | `/api/tnet/page/roleTaskHome` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/roleTaskHome/roleTaskHome.tsx:116 |
| tnet | GET | `/api/tnet/page/roleTodoBrowse/list` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/roleTodoBrowse/roleTodoBrowse.tsx:163 |
| tnet | GET | `/api/tnet/page/ruleComparison` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/ruleComparison/ruleComparison.tsx:87 |
| tnet | GET | `/api/tnet/page/salesFeeSettlement/list` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/salesFeeSettlement/salesFeeSettlement.tsx:47 |
| tnet | GET | `/api/tnet/page/salesRiskOverview` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/salesRiskOverview/salesRiskOverview.tsx:162 |
| tnet | GET | `/api/tnet/page/salesTaskRoute/list` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/salesTaskRoute/salesTaskRoute.tsx:100 |
| tnet | GET | `/api/tnet/page/scheduling-conflicts` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/schedulingConflict/schedulingConflict.tsx:152 |
| tnet | GET | `/api/tnet/page/session-preview` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/w/sessionPreview/sessionPreview.tsx:121 |
| tnet | GET | `/api/tnet/page/settlement-source` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/settlementSource/settlementSource.tsx:121 |
| tnet | GET | `/api/tnet/page/shared/tasks` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/shared/shared.tsx:110 |
| tnet | GET | `/api/tnet/page/shiftTaskProgress` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/h/shiftTaskProgress/shiftTaskProgress.tsx:189 |
| tnet | GET | `/api/tnet/page/shopMaterialUse` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/h/shopMaterialUse/shopMaterialUse.tsx:110 |
| tnet | GET | `/api/tnet/page/subcontractMaterials` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/subcontractMaterials/subcontractMaterials.tsx:121 |
| tnet | GET | `/api/tnet/page/terminal-version{}` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/u/terminalVersion/terminalVersion.tsx:105 |
| tnet | GET | `/api/tnet/page/terminalSyncRecords` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/u/terminalSyncRecords/terminalSyncRecords.tsx:144 |
| tnet | GET | `/api/tnet/page/theoreticalStock` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/theoreticalStock/theoreticalStock.tsx:81 |
| tnet | GET | `/api/tnet/page/unstartedDemand` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/unstartedDemand/unstartedDemand.tsx:103 |
| tnet | GET | `/api/tnet/page/warehouseJourney` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/warehouseJourney/warehouseJourney.tsx:134 |
| tnet | GET | `/api/tnet/page/warehouseTaskRoute` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/warehouseTaskRoute/warehouseTaskRoute.tsx:155 |
| tnet | GET | `/api/tnet/page/wiki-drafts/{}` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/w/wikiDraft/wikiDraft.tsx:166 |
| tnet | GET | `/api/tnet/page/workOrderSummary` | 1 | `A-page` | page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制 | pages/d/workOrderSummary/workOrderSummary.tsx:122 |
| tnet | POST | `/api/tnet/page/customerConfirm/confirm` | 1 | `A-page-done` | page 聚合已在 M4-2 实现（src/page/*.page.ts 有该路由） | pages/d/customerConfirm/customerConfirm.tsx:147 |
| tnet | GET | `/api/tnet/page/customerConfirm/list` | 1 | `A-page-done` | page 聚合已在 M4-2 实现（src/page/*.page.ts 有该路由） | pages/d/customerConfirm/customerConfirm.tsx:127 |
| tnet | GET | `/api/tnet/page/ruleDrafts` | 1 | `A-page-done` | page 聚合已在 M4-2 实现（src/page/*.page.ts 有该路由） | pages/d/ruleDrafts/ruleDrafts.tsx:159 |
| tnet | POST | `/api/tnet/page/ruleDrafts` | 1 | `A-page-done` | page 聚合已在 M4-2 实现（src/page/*.page.ts 有该路由） | pages/d/ruleDrafts/ruleDrafts.tsx:179 |
| tnet | GET | `/api/tnet/page/warehouseReceiving` | 1 | `A-page-done` | page 聚合已在 M4-2 实现（src/page/*.page.ts 有该路由） | pages/d/warehouseReceiving/warehouseReceiving.tsx:85 |
| tnet | POST | `/api/tnet/page/warehouseReceiving/prepareInspection` | 1 | `A-page-done` | page 聚合已在 M4-2 实现（src/page/*.page.ts 有该路由） | pages/d/warehouseReceiving/warehouseReceiving.tsx:94 |
| tnet | POST | `/api/tnet/d/page/receiving/submit` | 1 | `B-page-w` | page 层是只读聚合层，写动作必须走契约命令，不得新增 page 写端点 | pages/d/receiving/receiving.tsx:161 |
| tnet | POST | `/api/tnet/page/aluminiumExchange` | 1 | `B-page-w` | page 层是只读聚合层，写动作必须走契约命令，不得新增 page 写端点 | pages/d/aluminiumExchange/aluminiumExchange.tsx:79 |
| tnet | POST | `/api/tnet/page/aux-material` | 1 | `B-page-w` | page 层是只读聚合层，写动作必须走契约命令，不得新增 page 写端点 | pages/d/auxMaterial/auxMaterial.tsx:125 |
| tnet | POST | `/api/tnet/page/collaboration/tasks` | 1 | `B-page-w` | page 层是只读聚合层，写动作必须走契约命令，不得新增 page 写端点 | pages/w/collaboration/collaboration.tsx:127 |
| tnet | ANY | `/api/tnet/page/configurationGovernance{}` | 1 | `B-page-w` | page 层是只读聚合层，写动作必须走契约命令，不得新增 page 写端点 | pages/d/configurationGovernance/configurationGovernance.tsx:84 |
| tnet | POST | `/api/tnet/page/correction-journey/{}/follow-up` | 1 | `B-page-w` | page 层是只读聚合层，写动作必须走契约命令，不得新增 page 写端点 | pages/d/correctionJourney/correctionJourney.tsx:159 |
| tnet | POST | `/api/tnet/page/correctionRecovery/{}/execute` | 1 | `B-page-w` | page 层是只读聚合层，写动作必须走契约命令，不得新增 page 写端点 | pages/d/correctionRecovery/correctionRecovery.tsx:157 |
| tnet | POST | `/api/tnet/page/crossDeviceHandoff/review` | 1 | `B-page-w` | page 层是只读聚合层，写动作必须走契约命令，不得新增 page 写端点 | pages/d/crossDeviceHandoff/crossDeviceHandoff.tsx:153 |
| tnet | ANY | `/api/tnet/page/customerConfirm/list?page=1&pageSize=20` | 1 | `B-page-w` | page 层是只读聚合层，写动作必须走契约命令，不得新增 page 写端点 | dev/DevEntry.tsx:73 |
| tnet | POST | `/api/tnet/page/deliveryReturn/followUp` | 1 | `B-page-w` | page 层是只读聚合层，写动作必须走契约命令，不得新增 page 写端点 | pages/d/deliveryReturn/deliveryReturn.tsx:133 |
| tnet | POST | `/api/tnet/page/design-states` | 1 | `B-page-w` | page 层是只读聚合层，写动作必须走契约命令，不得新增 page 写端点 | pages/d/designStates/designStates.tsx:152 |
| tnet | POST | `/api/tnet/page/designOverview` | 1 | `B-page-w` | page 层是只读聚合层，写动作必须走契约命令，不得新增 page 写端点 | pages/d/designOverview/designOverview.tsx:117 |
| tnet | POST | `/api/tnet/page/futuresBook/create` | 1 | `B-page-w` | page 层是只读聚合层，写动作必须走契约命令，不得新增 page 写端点 | pages/d/futuresBook/futuresBook.tsx:202 |
| tnet | POST | `/api/tnet/page/importPreview` | 1 | `B-page-w` | page 层是只读聚合层，写动作必须走契约命令，不得新增 page 写端点 | pages/w/importPreview/importPreview.tsx:275 |
| tnet | POST | `/api/tnet/page/improvement-journey/follow-up` | 1 | `B-page-w` | page 层是只读聚合层，写动作必须走契约命令，不得新增 page 写端点 | pages/n/improvementJourney/improvementJourney.tsx:150 |
| tnet | POST | `/api/tnet/page/locationMaster/create` | 1 | `B-page-w` | page 层是只读聚合层，写动作必须走契约命令，不得新增 page 写端点 | pages/d/locationMaster/locationMaster.tsx:182 |
| tnet | POST | `/api/tnet/page/locationMaster/retire` | 1 | `B-page-w` | page 层是只读聚合层，写动作必须走契约命令，不得新增 page 写端点 | pages/d/locationMaster/locationMaster.tsx:195 |
| tnet | POST | `/api/tnet/page/mobileRepairDraft` | 1 | `B-page-w` | page 层是只读聚合层，写动作必须走契约命令，不得新增 page 写端点 | pages/m/mobileRepairDraft/mobileRepairDraft.tsx:128 |
| tnet | POST | `/api/tnet/page/orderAssistCompare/decision` | 1 | `B-page-w` | page 层是只读聚合层，写动作必须走契约命令，不得新增 page 写端点 | pages/d/orderAssistCompare/orderAssistCompare.tsx:189 |
| tnet | POST | `/api/tnet/page/periodReopen{}` | 1 | `B-page-w` | page 层是只读聚合层，写动作必须走契约命令，不得新增 page 写端点 | pages/d/periodReopen/periodReopen.tsx:78 |
| tnet | POST | `/api/tnet/page/priceRiskPlan/plan` | 1 | `B-page-w` | page 层是只读聚合层，写动作必须走契约命令，不得新增 page 写端点 | pages/d/priceRiskPlan/priceRiskPlan.tsx:99 |
| tnet | POST | `/api/tnet/page/productSpecification/create` | 1 | `B-page-w` | page 层是只读聚合层，写动作必须走契约命令，不得新增 page 写端点 | pages/d/productSpecification/productSpecification.tsx:92 |
| tnet | POST | `/api/tnet/page/qualityPolicyMaterials` | 1 | `B-page-w` | page 层是只读聚合层，写动作必须走契约命令，不得新增 page 写端点 | pages/d/qualityPolicyMaterials/qualityPolicyMaterials.tsx:156 |
| tnet | POST | `/api/tnet/page/roleTodoBrowse/markDone` | 1 | `B-page-w` | page 层是只读聚合层，写动作必须走契约命令，不得新增 page 写端点 | pages/d/roleTodoBrowse/roleTodoBrowse.tsx:179 |
| tnet | POST | `/api/tnet/page/salesFeeSettlement/settle` | 1 | `B-page-w` | page 层是只读聚合层，写动作必须走契约命令，不得新增 page 写端点 | pages/d/salesFeeSettlement/salesFeeSettlement.tsx:56 |
| tnet | POST | `/api/tnet/page/salesTaskRoute/convert` | 1 | `B-page-w` | page 层是只读聚合层，写动作必须走契约命令，不得新增 page 写端点 | pages/d/salesTaskRoute/salesTaskRoute.tsx:144 |
| tnet | POST | `/api/tnet/page/salesTaskRoute/create` | 1 | `B-page-w` | page 层是只读聚合层，写动作必须走契约命令，不得新增 page 写端点 | pages/d/salesTaskRoute/salesTaskRoute.tsx:123 |
| tnet | POST | `/api/tnet/page/scheduling-conflicts/{}/retry` | 1 | `B-page-w` | page 层是只读聚合层，写动作必须走契约命令，不得新增 page 写端点 | pages/d/schedulingConflict/schedulingConflict.tsx:181 |
| tnet | POST | `/api/tnet/page/session-preview/advance` | 1 | `B-page-w` | page 层是只读聚合层，写动作必须走契约命令，不得新增 page 写端点 | pages/w/sessionPreview/sessionPreview.tsx:173 |
| tnet | POST | `/api/tnet/page/shared/tasks/{}/restore` | 1 | `B-page-w` | page 层是只读聚合层，写动作必须走契约命令，不得新增 page 写端点 | pages/d/shared/shared.tsx:134 |
| tnet | POST | `/api/tnet/page/shopStartCheck` | 1 | `B-page-w` | page 层是只读聚合层，写动作必须走契约命令，不得新增 page 写端点 | pages/h/shopStartCheck/shopStartCheck.tsx:112 |
| tnet | POST | `/api/tnet/page/terminal-version{}` | 1 | `B-page-w` | page 层是只读聚合层，写动作必须走契约命令，不得新增 page 写端点 | pages/u/terminalVersion/terminalVersion.tsx:118 |
| tnet | PUT | `/api/tnet/page/wiki-drafts/{}` | 1 | `B-page-w` | page 层是只读聚合层，写动作必须走契约命令，不得新增 page 写端点 | pages/w/wikiDraft/wikiDraft.tsx:196 |

### `purchase`（16 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| bare | GET | `/api/purchase/orders` | 1 | `A-bind` | 同域已有 9 条契约；同域无 query 契约 | pages/d/purchaseOrder/purchaseOrder.tsx:181 |
| bare | GET | `/api/purchase/orders?status=adopted` | 1 | `A-bind` | 同域已有 9 条契约；同域无 query 契约 | pages/d/reviewPurchaseSubcontract/reviewPurchaseSubcontract.tsx:106 |
| bare | GET | `/api/purchase/quote-compare` | 1 | `A-bind` | 同域已有 9 条契约；同域无 query 契约 | pages/d/purchaseQuoteCompare/purchaseQuoteCompare.tsx:92 |
| tnet | GET | `/api/tnet/purchase/arrival-difference` | 1 | `A-bind` | 同域已有 9 条契约；同域无 query 契约 | pages/d/purchaseArrivalDifferenceWorkspace/purchaseArrivalDifferenceWorkspace.tsx:166 |
| tnet | GET | `/api/tnet/purchase/delay/list` | 1 | `A-bind` | 同域已有 9 条契约；同域无 query 契约 | pages/d/purchaseDelayHandoff/purchaseDelayHandoff.tsx:150 |
| tnet | GET | `/api/tnet/purchase/demand/pending` | 1 | `A-bind` | 同域已有 9 条契约；同域无 query 契约 | pages/d/purchaseDemandAllocation/purchaseDemandAllocation.tsx:108 |
| tnet | GET | `/api/tnet/purchase/revision` | 1 | `A-bind` | 同域已有 9 条契约；同域无 query 契约 | pages/d/purchaseRevision/purchaseRevision.tsx:140 |
| bare | POST | `/api/purchase/bulkEntry` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/d/purchaseBulkEntry/purchaseBulkEntry.tsx:195 |
| bare | POST | `/api/purchase/orders` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/d/purchaseOrder/purchaseOrder.tsx:191 |
| bare | POST | `/api/purchase/orders/{}/issue` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/d/purchaseOrder/purchaseOrder.tsx:201 |
| bare | POST | `/api/purchase/step-form` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/d/purchaseStepForm/purchaseStepForm.tsx:149 |
| tnet | POST | `/api/tnet/purchase/arrival-difference/resolve` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/d/purchaseArrivalDifferenceWorkspace/purchaseArrivalDifferenceWorkspace.tsx:177 |
| tnet | POST | `/api/tnet/purchase/delay/handoff` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/d/purchaseDelayHandoff/purchaseDelayHandoff.tsx:158 |
| tnet | POST | `/api/tnet/purchase/demand/allocate` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/d/purchaseDemandAllocation/purchaseDemandAllocation.tsx:192 |
| tnet | POST | `/api/tnet/purchase/orders/review` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/d/purchaseOrderReviewDraft/purchaseOrderReviewDraft.tsx:164 |
| tnet | POST | `/api/tnet/purchase/rule/simulate` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/d/purchaseRuleSimulation/purchaseRuleSimulation.tsx:124 |

### `subcontract`（12 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| bare | GET | `/api/subcontract/quality{}` | 1 | `A-bind` | 同域已有 6 条契约；同域无 query 契约 | pages/d/subcontractQuality/subcontractQuality.tsx:109 |
| tnet | GET | `/api/tnet/subcontract/difference` | 1 | `A-bind` | 同域已有 6 条契约；同域无 query 契约 | pages/d/subcontractDifference/subcontractDifference.tsx:140 |
| tnet | GET | `/api/tnet/subcontract/direct/page` | 1 | `A-bind` | 同域已有 6 条契约；同域无 query 契约 | pages/d/subcontractDirect/subcontractDirect.tsx:161 |
| tnet | GET | `/api/tnet/subcontract/dispatch/list` | 1 | `A-bind` | 同域已有 6 条契约；同域无 query 契约 | pages/d/subcontractJourney/subcontractJourney.tsx:216 |
| tnet | GET | `/api/tnet/subcontract/return/list` | 1 | `A-bind` | 同域已有 6 条契约；同域无 query 契约 | pages/d/subcontractReturn/subcontractReturn.tsx:126 |
| tnet | GET | `/api/tnet/subcontract/rework` | 1 | `A-bind` | 同域已有 6 条契约；同域无 query 契约 | pages/d/subcontractRework/subcontractRework.tsx:160 |
| bare | POST | `/api/subcontract/dispatch/{}/recover` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/d/subcontracting/subcontracting.tsx:233 |
| bare | POST | `/api/subcontract/quality{}` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/d/subcontractQuality/subcontractQuality.tsx:117 |
| tnet | POST | `/api/tnet/subcontract/dispatch/{}/advance` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/d/subcontractJourney/subcontractJourney.tsx:222 |
| tnet | POST | `/api/tnet/subcontract/return/create` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/d/subcontractReturn/subcontractReturn.tsx:148 |
| tnet | POST | `/api/tnet/subcontract/rework/{}/follow-up` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/d/subcontractRework/subcontractRework.tsx:176 |
| tnet | POST | `/api/tnet/subcontract/direct/{}/dispatch` | 1 | `B-rename` | 同动作名契约已存在：subcontract.dispatch（需人核业务语义） | pages/d/subcontractDirect/subcontractDirect.tsx:202 |

### `mold`（9 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| bare | GET | `/api/mold/repair/qualifications` | 1 | `A-bind` | 同域已有 19 条契约；同域无 query 契约 | pages/d/moldRepair/moldRepair.tsx:99 |
| tnet | GET | `/api/tnet/mold/handoff/detail` | 1 | `A-bind` | 同域已有 19 条契约；同域无 query 契约 | pages/m/mobileMoldHandoff/mobileMoldHandoff.tsx:171 |
| tnet | GET | `/api/tnet/mold/handoff/list` | 1 | `A-bind` | 同域已有 19 条契约；同域无 query 契约 | pages/m/mobileMoldHandoff/mobileMoldHandoff.tsx:150 |
| tnet | GET | `/api/tnet/mold/life` | 1 | `A-bind` | 同域已有 19 条契约；同域无 query 契约 | pages/d/moldLife/moldLife.tsx:31 |
| tnet | GET | `/api/tnet/mold/trial/page` | 1 | `A-bind` | 同域已有 19 条契约；同域无 query 契约 | pages/d/moldTrial/moldTrial.tsx:76 |
| bare | POST | `/api/mold/repair/orders` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/d/moldRepair/moldRepair.tsx:103 |
| tnet | ANY | `/api/tnet/mold/adaptation?moldNo={}` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/d/tooling/tooling.tsx:143 |
| tnet | ANY | `/api/tnet/mold/identity?moldNo={}` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/d/tooling/tooling.tsx:135 |
| tnet | POST | `/api/tnet/mold/handoff/accept` | 1 | `B-rename` | 同动作名契约已存在：mold.accept（需人核业务语义） | pages/m/mobileMoldHandoff/mobileMoldHandoff.tsx:192 |

### `delivery`（7 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| bare | GET | `/api/delivery/shipping-pick/preview` | 1 | `A-bind` | 同域已有 8 条契约；同域无 query 契约 | pages/d/shippingPick/shippingPick.tsx:66 |
| tnet | GET | `/api/tnet/delivery/risk-drafts` | 1 | `A-bind` | 同域已有 8 条契约；同域无 query 契约 | pages/d/deliveryRiskDraft/deliveryRiskDraft.tsx:125 |
| tnet | GET | `/api/tnet/delivery/supplier-followup` | 1 | `A-bind` | 同域已有 8 条契约；同域无 query 契约 | pages/d/supplierDeliveryFollowupWorkspace/supplierDeliveryFollowupWorkspace.tsx:162 |
| bare | POST | `/api/delivery/postShipment/prepareSecondDelivery` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/d/orderSecondDelivery/orderSecondDelivery.tsx:162 |
| bare | POST | `/api/delivery/shipping-pick/confirm` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/d/shippingPick/shippingPick.tsx:73 |
| tnet | POST | `/api/tnet/delivery/risk-drafts` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/d/deliveryRiskDraft/deliveryRiskDraft.tsx:135 |
| tnet | POST | `/api/tnet/delivery/supplier-followup/{}/followup` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/d/supplierDeliveryFollowupWorkspace/supplierDeliveryFollowupWorkspace.tsx:177 |

### `equipment`（7 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| bare | GET | `/api/equipment/records` | 1 | `A-bind` | 同域已有 3 条契约；同域无 query 契约 | pages/d/equipmentCare/equipmentCare.tsx:198 |
| bare | GET | `/api/equipment/repair` | 1 | `A-bind` | 同域已有 3 条契约；同域无 query 契约 | pages/d/equipmentRepair/equipmentRepair.tsx:140 |
| bare | GET | `/api/equipment/spareParts` | 1 | `A-bind` | 同域已有 3 条契约；同域无 query 契约 | pages/d/equipmentMaintenance/equipmentMaintenance.tsx:144 |
| tnet | GET | `/api/tnet/equipment/fault-draft` | 1 | `A-bind` | 同域已有 3 条契约；同域无 query 契约 | pages/d/equipmentFaultDraft/equipmentFaultDraft.tsx:128 |
| tnet | GET | `/api/tnet/equipment/fault-journey` | 1 | `A-bind` | 同域已有 3 条契约；同域无 query 契约 | pages/d/equipmentFaultJourney/equipmentFaultJourney.tsx:147 |
| bare | POST | `/api/equipment/repair` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/d/equipmentRepair/equipmentRepair.tsx:137 |
| tnet | POST | `/api/tnet/equipment/fault-draft` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/d/equipmentFaultDraft/equipmentFaultDraft.tsx:127 |

### `production`（7 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| bare | GET | `/api/production/sources` | 1 | `A-bind` | 同域已有 12 条契约；同域无 query 契约 | pages/d/productionSources/productionSources.tsx:119 |
| tnet | GET | `/api/tnet/production/demands` | 1 | `A-bind` | 同域已有 12 条契约；同域无 query 契约 | pages/d/productionAllocation/productionAllocation.tsx:73 |
| tnet | GET | `/api/tnet/production/shortage-review` | 1 | `A-bind` | 同域已有 12 条契约；同域无 query 契约 | pages/w/productionShortageReview/productionShortageReview.tsx:261 |
| tnet | GET | `/api/tnet/production/task/page` | 1 | `A-bind` | 同域已有 12 条契约；同域无 query 契约 | pages/d/productionTaskRoute/productionTaskRoute.tsx:109 |
| tnet | POST | `/api/tnet/production/allocations` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/d/productionAllocation/productionAllocation.tsx:82 |
| tnet | POST | `/api/tnet/production/shortage-review/{}/ack` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/w/productionShortageReview/productionShortageReview.tsx:297 |
| tnet | POST | `/api/tnet/production/task/report` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/d/productionTaskRoute/productionTaskRoute.tsx:123 |

### `quality`（7 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| bare | GET | `/api/quality/disposition-split` | 1 | `A-bind` | 同域已有 42 条契约；同域 query：quality.consumerSelection.get | pages/d/qualityDispositionSplit/qualityDispositionSplit.tsx:116 |
| bare | GET | `/api/quality/items` | 1 | `A-bind` | 同域已有 42 条契约；同域 query：quality.consumerSelection.get | pages/d/quality/quality.tsx:221 |
| bare | GET | `/api/quality/task-route/tasks` | 1 | `A-bind` | 同域已有 42 条契约；同域 query：quality.consumerSelection.get | pages/d/qualityTaskRoute/qualityTaskRoute.tsx:298 |
| tnet | GET | `/api/tnet/quality/exception-followup` | 1 | `A-bind` | 同域已有 42 条契约；同域 query：quality.consumerSelection.get | pages/d/qualityExceptionFollowup/qualityExceptionFollowup.tsx:163 |
| tnet | GET | `/api/tnet/quality/exemption/scope` | 1 | `A-bind` | 同域已有 42 条契约；同域 query：quality.consumerSelection.get | pages/d/qualityExemption/qualityExemption.tsx:136 |
| tnet | POST | `/api/tnet/quality/exception-followup/{}/followup` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/d/qualityExceptionFollowup/qualityExceptionFollowup.tsx:171 |
| tnet | POST | `/api/tnet/quality/exception-followup/{}/close` | 1 | `B-rename` | 同动作名契约已存在：qualityCase.close（需人核业务语义） | pages/d/qualityExceptionFollowup/qualityExceptionFollowup.tsx:182 |

### `inspection`（5 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/inspection/measurement-records` | 1 | `A-bind` | 同域已有 1 条契约；同域无 query 契约 | pages/d/inspectionMeasurementReview/inspectionMeasurementReview.tsx:209 |
| tnet | GET | `/api/tnet/inspection/pending` | 1 | `A-bind` | 同域已有 1 条契约；同域无 query 契约 | pages/d/inspection/inspection.tsx:188 |
| tnet | GET | `/api/tnet/inspection/sampling{}` | 1 | `A-bind` | 同域已有 1 条契约；同域无 query 契约 | pages/d/inspectionSamplingArrangement/inspectionSamplingArrangement.tsx:103 |
| tnet | POST | `/api/tnet/inspection/measurement-records/{}/review` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/d/inspectionMeasurementReview/inspectionMeasurementReview.tsx:224 |
| tnet | POST | `/api/tnet/inspection/sampling{}` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/d/inspectionSamplingArrangement/inspectionSamplingArrangement.tsx:116 |

### `order`（4 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| bare | GET | `/api/order/applyApprovedChange/batches` | 1 | `A-bind` | 同域已有 10 条契约；同域无 query 契约 | pages/d/orderChangeHandoff/orderChangeHandoff.tsx:89 |
| bare | GET | `/api/order/salesOrders?{}` | 1 | `A-bind` | 同域已有 10 条契约；同域无 query 契约 | pages/d/salesOrders/salesOrders.tsx:181 |
| bare | POST | `/api/order/applyApprovedChange/handoff` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/d/orderChangeHandoff/orderChangeHandoff.tsx:109 |
| bare | POST | `/api/order/salesOrders/{}/deliveries` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/d/salesOrders/salesOrders.tsx:190 |

### `admin`（4 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/admin/task-routes` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/adminTaskRoute/adminTaskRoute.tsx:143 |
| tnet | POST | `/api/tnet/admin/task-routes` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/adminTaskRoute/adminTaskRoute.tsx:170 |
| tnet | ANY | `/api/tnet/admin/task-routes/{}` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/adminTaskRoute/adminTaskRoute.tsx:208 |
| tnet | PUT | `/api/tnet/admin/task-routes/{}` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/adminTaskRoute/adminTaskRoute.tsx:193 |

### `mobile`（4 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/mobile/approvals` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/m/mobileApprovals/mobileApprovals.tsx:108 |
| tnet | POST | `/api/tnet/mobile/approvals/action` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/m/mobileApprovals/mobileApprovals.tsx:158 |
| tnet | GET | `/api/tnet/mobile/tasks` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/m/mobileTasks/mobileTasks.tsx:39 |
| tnet | POST | `/api/tnet/mobile/tasks/{}/complete` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/m/mobileTasks/mobileTasks.tsx:54 |

### `cost`（3 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| bare | GET | `/api/cost/calculateDraft/sources` | 1 | `A-bind` | 同域已有 2 条契约；同域无 query 契约 | pages/d/costSources/costSources.tsx:138 |
| bare | GET | `/api/cost/referencePlans` | 1 | `A-bind` | 同域已有 2 条契约；同域无 query 契约 | pages/d/costComparison/costComparison.tsx:184 |
| tnet | POST | `/api/tnet/cost/calculateDraft/confirm` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/d/costAllocation/costAllocation.tsx:165 |

### `inventory`（3 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| bare | GET | `/api/inventory/reservations` | 1 | `A-bind` | 同域已有 14 条契约；同域无 query 契约 | pages/d/inventoryReservation/inventoryReservation.tsx:136 |
| bare | POST | `/api/inventory/reservations` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/d/inventoryReservation/inventoryReservation.tsx:148 |
| tnet | POST | `/api/tnet/inventory/movements` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/d/inventory/inventory.tsx:161 |

### `maintenance`（3 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| bare | GET | `/api/maintenance/assignments` | 1 | `A-bind` | 同域已有 16 条契约；同域无 query 契约 | pages/d/equipmentCare/equipmentCare.tsx:199 |
| bare | GET | `/api/maintenance/orders` | 1 | `A-bind` | 同域已有 16 条契约；同域无 query 契约 | pages/d/equipmentMaintenance/equipmentMaintenance.tsx:140 |
| bare | POST | `/api/maintenance/assignments/{}/accept` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/d/equipmentCare/equipmentCare.tsx:216 |

### `payroll`（3 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| bare | GET | `/api/payroll/questions?employeeId={}` | 1 | `A-bind` | 同域已有 4 条契约；同域无 query 契约 | pages/m/mobilePayrollQuestion/mobilePayrollQuestion.tsx:118 |
| tnet | GET | `/api/tnet/payroll/variance` | 1 | `A-bind` | 同域已有 4 条契约；同域无 query 契约 | pages/d/payrollVariance/payrollVariance.tsx:103 |
| bare | POST | `/api/payroll/questions` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/m/mobilePayrollQuestion/mobilePayrollQuestion.tsx:100 |

### `conversations`（3 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/conversations` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/w/collaborationConversationWorkspace/collaborationConversationWorkspace.tsx:102 |
| tnet | GET | `/api/tnet/conversations/{}/messages` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/w/collaborationConversationWorkspace/collaborationConversationWorkspace.tsx:127 |
| tnet | POST | `/api/tnet/conversations/{}/messages` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/w/collaborationConversationWorkspace/collaborationConversationWorkspace.tsx:171 |

### `improvementProgress`（3 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/improvement-progress/{}` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/m/mobileImprovementProgress/mobileImprovementProgress.tsx:130 |
| tnet | PUT | `/api/tnet/improvement-progress/{}` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/m/mobileImprovementProgress/mobileImprovementProgress.tsx:135 |
| tnet | POST | `/api/tnet/improvement-progress/{}/submit` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/m/mobileImprovementProgress/mobileImprovementProgress.tsx:138 |

### `invoiceMatch`（3 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | ANY | `/api/tnet/invoice-match/invoices?period={}` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/invoiceMatch/invoiceMatch.tsx:74 |
| tnet | POST | `/api/tnet/invoice-match/match` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/invoiceMatch/invoiceMatch.tsx:80 |
| tnet | ANY | `/api/tnet/invoice-match/settlements?period={}` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/invoiceMatch/invoiceMatch.tsx:68 |

### `quotation`（3 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/quotation` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/quotation/quotation.tsx:159 |
| tnet | POST | `/api/tnet/quotation/submit` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/quotation/quotation.tsx:182 |
| tnet | GET | `/api/tnet/quotation/tax-comparison` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/taxComparison/taxComparison.tsx:115 |

### `review`（3 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/review/business-browse` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/w/reviewBusinessBrowse/reviewBusinessBrowse.tsx:85 |
| tnet | POST | `/api/tnet/review/decision` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/w/reviewPortal/reviewPortal.tsx:142 |
| tnet | GET | `/api/tnet/review/items` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/w/reviewPortal/reviewPortal.tsx:123 |

### `schedule`（3 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/schedule/candidate-compare` | 1 | `A-bind` | 同域已有 7 条契约；同域无 query 契约 | pages/d/scheduleCandidateCompare/scheduleCandidateCompare.tsx:105 |
| tnet | GET | `/api/tnet/schedule/candidates` | 1 | `A-bind` | 同域已有 7 条契约；同域无 query 契约 | pages/d/scheduleReview/scheduleReview.tsx:135 |
| tnet | POST | `/api/tnet/schedule/candidates/action` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/d/scheduleReview/scheduleReview.tsx:197 |

### `shopMaterialPickDrafts`（3 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | POST | `/api/tnet/shop-material-pick-drafts` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/h/shopMaterialPickDraft/shopMaterialPickDraft.tsx:118 |
| tnet | POST | `/api/tnet/shop-material-pick-drafts/submit` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/h/shopMaterialPickDraft/shopMaterialPickDraft.tsx:121 |
| tnet | GET | `/api/tnet/shop-material-pick-drafts/{}` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/h/shopMaterialPickDraft/shopMaterialPickDraft.tsx:115 |

### `shopObservations`（3 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/shop-observations` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/h/shopObservation/shopObservation.tsx:143 |
| tnet | POST | `/api/tnet/shop-observations` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/h/shopObservation/shopObservation.tsx:158 |
| tnet | PATCH | `/api/tnet/shop-observations/{}` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/h/shopObservation/shopObservation.tsx:161 |

### `calendar`（2 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| bare | POST | `/api/d/calendar/events` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/calendar/calendar.tsx:244 |
| bare | GET | `/api/d/calendar/events?month={}` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/calendar/calendar.tsx:196 |

### `engineering`（2 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| bare | ANY | `/api/engineering/bomRevision/list` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/d/engineeringImpactReview/engineeringImpactReview.tsx:85 |
| bare | ANY | `/api/engineering/bomRevision/{}/impactReview` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/d/engineeringImpactReview/engineeringImpactReview.tsx:87 |

### `expense`（2 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| bare | GET | `/api/expense/list` | 1 | `A-bind` | 同域已有 7 条契约；同域无 query 契约 | pages/d/expenses/expenses.tsx:127 |
| bare | POST | `/api/expense/approve` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/d/expenses/expenses.tsx:155 |

### `actualObservation`（2 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | POST | `/api/tnet/actual-observation/create` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/actualObservation/actualObservation.tsx:152 |
| tnet | GET | `/api/tnet/actual-observation/list` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/actualObservation/actualObservation.tsx:148 |

### `bankAccount`（2 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/bank-account/list` | 1 | `A-bind` | 同域已有 5 条契约；同域无 query 契约 | pages/d/bankAccount/bankAccount.tsx:68 |
| tnet | POST | `/api/tnet/bank-account/create` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/d/bankAccount/bankAccount.tsx:71 |

### `complaintMeasures`（2 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/complaint-measures` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/complaintMeasures/complaintMeasures.tsx:129 |
| tnet | POST | `/api/tnet/complaint-measures` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/complaintMeasures/complaintMeasures.tsx:137 |

### `controlledOutputs`（2 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/controlled-outputs` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/controlledOutput/controlledOutput.tsx:144 |
| tnet | POST | `/api/tnet/controlled-outputs` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/controlledOutput/controlledOutput.tsx:155 |

### `customerCredit`（2 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/customer-credit/list` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/customerCredit/customerCredit.tsx:120 |
| tnet | POST | `/api/tnet/customer-credit/review` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/customerCredit/customerCredit.tsx:124 |

### `customerEngineering`（2 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | POST | `/api/tnet/customer-engineering/confirm` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/customerEngineering/customerEngineering.tsx:175 |
| tnet | GET | `/api/tnet/customer-engineering/list` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/customerEngineering/customerEngineering.tsx:165 |

### `demandConversion`（2 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | POST | `/api/tnet/demand-conversion/convert` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/demandConversion/demandConversion.tsx:179 |
| tnet | GET | `/api/tnet/demand-conversion/list` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/demandConversion/demandConversion.tsx:170 |

### `deviceSync`（2 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/device-sync/queue` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/u/deviceSync/deviceSync.tsx:185 |
| tnet | POST | `/api/tnet/device-sync/submit` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/u/deviceSync/deviceSync.tsx:199 |

### `dispatchCommitments`（2 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/dispatch-commitments` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/dispatchCommitments/dispatchCommitments.tsx:123 |
| tnet | POST | `/api/tnet/dispatch-commitments` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/dispatchCommitments/dispatchCommitments.tsx:135 |

### `drafts`（2 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | POST | `/api/tnet/drafts/handoff` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/sharedDraftHandoff/sharedDraftHandoff.tsx:174 |
| tnet | GET | `/api/tnet/drafts/{}` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/sharedDraftHandoff/sharedDraftHandoff.tsx:171 |

### `endpoints`（2 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/endpoints` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/endpointOverview/endpointOverview.tsx:110 |
| tnet | POST | `/api/tnet/endpoints/refresh` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/endpointOverview/endpointOverview.tsx:133 |

### `energySharing`（2 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/energy-sharing/shares` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/energySharing/energySharing.tsx:88 |
| tnet | POST | `/api/tnet/energy-sharing/shares` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/energySharing/energySharing.tsx:95 |

### `factories`（2 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/factories` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/w/factorySelectorReview/factorySelectorReview.tsx:94 |
| tnet | POST | `/api/tnet/factories/review` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/w/factorySelectorReview/factorySelectorReview.tsx:131 |

### `freightHandoff`（2 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/freight-handoff` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/freightHandoff/freightHandoff.tsx:109 |
| tnet | POST | `/api/tnet/freight-handoff` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/freightHandoff/freightHandoff.tsx:112 |

### `incomingHandoff`（2 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/incoming-handoff` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/incomingHandoffRoute/incomingHandoffRoute.tsx:118 |
| tnet | POST | `/api/tnet/incoming-handoff/{}/{}` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/incomingHandoffRoute/incomingHandoffRoute.tsx:150 |

### `jobSystem`（2 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/job-system` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/jobSystem/jobSystem.tsx:161 |
| tnet | POST | `/api/tnet/job-system` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/jobSystem/jobSystem.tsx:182 |

### `laborEntry`（2 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | POST | `/api/tnet/labor-entry/create` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/laborEntry/laborEntry.tsx:200 |
| tnet | GET | `/api/tnet/labor-entry/list` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/laborEntry/laborEntry.tsx:159 |

### `laborQuota`（2 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/labor-quota/list` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/laborQuota/laborQuota.tsx:205 |
| tnet | POST | `/api/tnet/labor-quota/submit` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/laborQuota/laborQuota.tsx:224 |

### `mobileCashHandoff`（2 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/mobile-cash-handoff` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/m/mobileCashHandoff/mobileCashHandoff.tsx:126 |
| tnet | POST | `/api/tnet/mobile-cash-handoff` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/m/mobileCashHandoff/mobileCashHandoff.tsx:134 |

### `moldRetirement`（2 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/mold-retirement/list` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/moldRetirement/moldRetirement.tsx:139 |
| tnet | POST | `/api/tnet/mold-retirement/re-evaluate` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/moldRetirement/moldRetirement.tsx:157 |

### `nonconformingDispositionDrafts`（2 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/nonconforming-disposition-drafts` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/nonconformingDispositionDraft/nonconformingDispositionDraft.tsx:181 |
| tnet | POST | `/api/tnet/nonconforming-disposition-drafts` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/nonconformingDispositionDraft/nonconformingDispositionDraft.tsx:205 |

### `offlineQueue`（2 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/offline-queue` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/offlineQueue/offlineQueue.tsx:106 |
| tnet | POST | `/api/tnet/offline-queue/{}/retry` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/offlineQueue/offlineQueue.tsx:115 |

### `openingBalance`（2 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/opening-balance` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/openingBalance/openingBalance.tsx:164 |
| tnet | POST | `/api/tnet/opening-balance` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/openingBalance/openingBalance.tsx:184 |

### `orders`（2 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/orders/{}/walkthrough` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/reviewOrderWalkthrough/reviewOrderWalkthrough.tsx:111 |
| tnet | POST | `/api/tnet/orders/{}/walkthrough/steps/{}/visit` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/reviewOrderWalkthrough/reviewOrderWalkthrough.tsx:138 |

### `shiftHandoff`（2 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/shift-handoff` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/h/shiftHandoff/shiftHandoff.tsx:169 |
| tnet | POST | `/api/tnet/shift-handoff` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/h/shiftHandoff/shiftHandoff.tsx:221 |

### `specEntry`（2 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | POST | `/api/tnet/spec-entry` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/specEntry/specEntry.tsx:94 |
| tnet | GET | `/api/tnet/spec-entry?productId={}` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/specEntry/specEntry.tsx:108 |

### `syncReview`（2 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/sync-review/records` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/u/syncReview/syncReview.tsx:165 |
| tnet | POST | `/api/tnet/sync-review/records/retry` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/u/syncReview/syncReview.tsx:198 |

### `terminalGovernance`（2 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/terminal-governance/terminals` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/u/terminalGovernance/terminalGovernance.tsx:139 |
| tnet | POST | `/api/tnet/terminal-governance/terminals/notify` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/u/terminalGovernance/terminalGovernance.tsx:160 |

### `toolingTaskRoute`（2 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/tooling-task-route` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/toolingTaskRoute/toolingTaskRoute.tsx:275 |
| tnet | POST | `/api/tnet/tooling-task-route/tasks` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/toolingTaskRoute/toolingTaskRoute.tsx:257 |

### `tooling`（2 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | POST | `/api/tnet/tooling/handovers` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/toolingJourney/toolingJourney.tsx:230 |
| tnet | GET | `/api/tnet/tooling/journey` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/toolingJourney/toolingJourney.tsx:180 |

### `transport`（2 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/transport/consignments/preview` | 1 | `A-bind` | 同域已有 14 条契约；同域无 query 契约 | pages/w/transportPreview/transportPreview.tsx:114 |
| tnet | GET | `/api/tnet/transport/handoff` | 1 | `A-bind` | 同域已有 14 条契约；同域无 query 契约 | pages/d/transportHandoff/transportHandoff.tsx:80 |

### `walkthrough`（2 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/walkthrough/items` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/w/reviewFactoryWalkthrough/reviewFactoryWalkthrough.tsx:211 |
| tnet | POST | `/api/tnet/walkthrough/review` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/w/reviewFactoryWalkthrough/reviewFactoryWalkthrough.tsx:221 |

### `warehouse`（2 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/warehouse/options` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/w/warehouseSelectorReview/warehouseSelectorReview.tsx:141 |
| tnet | POST | `/api/tnet/warehouse/review` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/w/warehouseSelectorReview/warehouseSelectorReview.tsx:148 |

### `yieldException`（2 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | POST | `/api/tnet/yield-exception` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/yieldException/yieldException.tsx:151 |
| tnet | GET | `/api/tnet/yield-exception/page` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/yieldException/yieldException.tsx:134 |

### `wiki`（2 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| bare | ANY | `/api/wiki/knowledge-article-drafts` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/w/knowledgeArticleDraft/knowledgeArticleDraft.tsx:77 |
| bare | POST | `/api/wiki/knowledge-article-drafts` | 1 | `A-contract` | 同域有契约但无此命令；写动作须新增命令契约（M2 遗留） | pages/w/knowledgeArticleDraft/knowledgeArticleDraft.tsx:79 |

### `auth`（1 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| bare | POST | `/api/auth/login` | 1 | `S-system` | 系统端点由 server 自带实现（如 src/auth/routes.ts），不入业务契约 | dev/DevEntry.tsx:46 |

### `customerConfirmation`（1 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| bare | GET | `/api/customerConfirmation/case` | 1 | `A-bind` | 同域已有 11 条契约；同域 query：customerConfirmation.application.get, customerConfirmation.case.get, customerConfirmation.impact.get | pages/d/salesDemand/salesDemand.tsx:111 |

### `energy`（1 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| bare | GET | `/api/energy/allocation/summary` | 1 | `A-bind` | 同域已有 21 条契约；同域无 query 契约 | pages/d/energyAllocation/energyAllocation.tsx:150 |

### `managementMetrics`（1 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| bare | GET | `/api/n/management-metrics` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/n/managementMetrics/managementMetrics.tsx:133 |

### `managementTaskRoute`（1 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| bare | GET | `/api/n/management-task-route/tasks` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/n/managementTaskRoute/managementTaskRoute.tsx:146 |

### `payment`（1 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| bare | GET | `/api/payment/documents` | 1 | `A-bind` | 同域已有 4 条契约；同域无 query 契约 | pages/d/paymentAllocation/paymentAllocation.tsx:127 |

### `aluminiumExposure`（1 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/aluminium-exposure` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/aluminiumExposure/aluminiumExposure.tsx:165 |

### `customerQuotes`（1 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/customer-quotes` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/w/customerSelectorReview/customerSelectorReview.tsx:96 |

### `cuttingPlans`（1 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/cutting-plans/preview` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/w/cuttingPreview/cuttingPreview.tsx:114 |

### `exposure`（1 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/exposure` | 1 | `A-bind` | 同域已有 1 条契约；同域无 query 契约 | pages/d/exposureReview/exposureReview.tsx:164 |

### `finance`（1 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/finance?{}` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/finance/finance.tsx:130 |

### `fundPlan`（1 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/fundPlan/preview?period={}` | 1 | `A-bind` | 同域已有 14 条契约；同域无 query 契约 | pages/w/fundPlanPreview/fundPlanPreview.tsx:66 |

### `materialSelections`（1 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | POST | `/api/tnet/material-selections` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/w/materialSelectorReview/materialSelectorReview.tsx:137 |

### `materialStats`（1 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/material-stats` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/materialStats/materialStats.tsx:162 |

### `materialSubstitution`（1 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/material-substitution` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/materialSubstitution/materialSubstitution.tsx:114 |

### `materials`（1 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/materials?{}` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/w/materialSelectorReview/materialSelectorReview.tsx:120 |

### `meterReadings`（1 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/meter-readings` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/meterReading/meterReading.tsx:90 |

### `moldCustody`（1 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/mold-custody` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/moldCustody/moldCustody.tsx:193 |

### `output`（1 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/output/jobs` | 1 | `A-bind` | 同域已有 1 条契约；同域无 query 契约 | pages/n/reporting/reporting.tsx:114 |

### `payable`（1 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | POST | `/api/tnet/payable/import` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/payableImport/payableImport.tsx:150 |

### `payrollChecks`（1 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/payroll-checks` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/w/peopleReviewWalkthrough/peopleReviewWalkthrough.tsx:155 |

### `people`（1 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/people` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/w/peopleReviewWalkthrough/peopleReviewWalkthrough.tsx:148 |

### `planning`（1 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/planning/comparison` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/planningComparison/planningComparison.tsx:124 |

### `productionExecutions`（1 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/production-executions` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/w/reviewProductionIndex/reviewProductionIndex.tsx:185 |

### `productionRemainder`（1 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/production-remainder` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/productionRemainder/productionRemainder.tsx:169 |

### `quote`（1 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/quote/adoption` | 1 | `A-bind` | 同域已有 9 条契约；同域无 query 契约 | pages/d/quoteAdoption/quoteAdoption.tsx:85 |

### `reportTemplates`（1 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/report-templates` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/controlledOutput/controlledOutput.tsx:133 |

### `reviewStage`（1 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/review-stage/browse` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/w/reviewStageBrowse/reviewStageBrowse.tsx:113 |

### `shopFloor`（1 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/shop-floor/tasks` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/h/shopFloor/shopFloor.tsx:113 |

### `spotBalance`（1 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/spot-balance` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/spotBalance/spotBalance.tsx:136 |

### `stockLedger`（1 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/stock-ledger?{}` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/stockLedger/stockLedger.tsx:127 |

### `stocktakeVariance`（1 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/stocktake-variance?{}` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/stocktakeVariance/stocktakeVariance.tsx:65 |

### `supplierComparison`（1 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/supplier-comparison` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/supplierComparison/supplierComparison.tsx:169 |

### `supplierReviews`（1 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | POST | `/api/tnet/supplier-reviews` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/w/supplierSelectorReview/supplierSelectorReview.tsx:191 |

### `suppliers`（1 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/suppliers` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/w/supplierSelectorReview/supplierSelectorReview.tsx:179 |

### `tasks`（1 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/tasks` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/taskFilterRecoveryWorkspace/taskFilterRecoveryWorkspace.tsx:147 |

### `workOrders`（1 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | GET | `/api/tnet/work-orders` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/workReport/workReport.tsx:128 |

### `workReports`（1 条）

| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |
|---|---|---|---|---|---|---|
| tnet | POST | `/api/tnet/work-reports` | 1 | `C-define` | 页面已保留（KEEP-待补）但同域零契约零实体；须定补契约/改前端/并入已有域 | pages/d/workReport/workReport.tsx:177 |

## 五、按页面范围折算（裁掉能省多少）

> 端点决策与页面去留是两件事：裁掉一个页面，它的端点就整批不用补。
> 下表把 `tasknet/M4-c-范围决策清单.json` 的分类折算到端点上。

| 页面范围 | 端点数 | 说明 |
|---|---|---|
| `KEEP-待补` | 323 | 功能页，缺口要补（本表主体） |
| `KEEP-已通契约` | 21 | 已有端点打通，剩余缺口仍需补 |
| `未在范围表` | 2 | 调用点不在 pages/ 下（联调载体等） |

| 决策 | 合计 | 其中「待接线」页 | 其余 |
|---|---|---|---|
| `C-define` | 125 | 0 | 125 |
| `A-page` | 75 | 0 | 75 |
| `A-bind` | 60 | 0 | 60 |
| `A-contract` | 43 | 0 | 43 |
| `B-page-w` | 33 | 0 | 33 |
| `A-page-done` | 6 | 0 | 6 |
| `B-rename` | 3 | 0 | 3 |
| `S-system` | 1 | 0 | 1 |

## 六、决策后真正要做的事（按杠杆排序）

### 6.1 页面全保留（2026-11-29 用户定调）

364 个页面一个不裁。"没有 API"的 84 个是**设计已定、前端未接线**，要补链路。
它们当前对应 0 个端点（本来就没接线），接线后会新增端点需求 —— 所以接线顺序
就是端点补给的顺序，两者必须同一批排。

端点缺口全部落在**已有接线的功能页**上：

| 要做的事 | 条数 | 说明 |
|---|---|---|
| 定归属（`C-define`） | 125 | 页面要保留、同域零契约零实体 → 补契约 / 改前端 / 并入已有域，**必须逐域定** |
| 补契约命令（`A-contract`） | 43 | 同域有契约但缺此写命令，属 M2 遗留 |
| 补只读聚合（`A-bind`） | 60 | 同域有契约，缺读端点，复用实体 |
| page 聚合（`A-page`） | 75 | 有 M4-2 现成模式，可批量 |
| page 写端点改前端（`B-page-w`） | 33 | page 层不承载写（M4-2 边界），只能改前端或删按钮 |
| 前端改调（`B-rename`） | 3 | 契约已有同动作，前端路径用词不同 |

### 6.2 三条必须你拍板的

1. **`C-define` 125 条按域定归属**：这是最大一块，且无法自动化 ——
   每个域要么补一条契约（写命令/查询），要么判定「该功能其实由已有域承载、前端调错了」。
   对照表已生成：`tasknet/M4-c-Cdefine域级对照表.md`（79 条可归 page 聚合 / 17 条并入近邻域 / 29 条真新域），
   你逐域点头后我再动代码。
2. **补契约规模（`A-contract` 43 + `A-bind` 60）**：
   新增冻结契约会牵动 M3 已冻结的 594 条版本，需先定「本波补哪些域」，不建议全补。
3. **page 写端点（`B-page-w` 33）**：改前端调契约命令，还是删掉这批按钮，二选一。

> 范围清单（`M4-c-范围决策清单.md`）里的 CUT 39 / REVIEW 45 仍需要你勾选，但它是**独立的前端清理项**，
> 不阻塞 M4-c 的端点收口 —— 两者不要混在一个批次里做。

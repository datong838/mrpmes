# 主干路线图（按台账依赖 + 产物对账模拟排卡）

> 机器生成：`python3 scripts/gen_roadmap.py --write`
> 口径对齐 `swarmharness/sim/sim/caliber.py`：时间片 = `round(human_days/0.5)`，最轻卡 1 片；
> 优先级 = 解锁下游数 → 人日(LPT)；硬约束 = 依赖齐 + 写域互斥；在飞 5 人。
> **差异声明**：M3 演习用的是完整调度器（含关键路径、负载熔断 1.06、失败者回避），
> 本脚本是确定性简化器，只用于出可读施工波次，不做效率寻优。

## 一、总账（以磁盘产物为准，不以台账 status 为准）

| 口径 | 卡数 | 人日 |
|---|---|---|
| 台账总数 | 1175 | 1838.7 |
| 台账标 done/pre-done | 6 | — |
| 产物齐全但台账未记账 | **549** | 718.2 |
| **真待办** | **620** | **1115.5** |

> 「产物齐全」= `accept` 里列的 deliverables 全部存在且非空（空文件不算）。
> 这 544 张卡不该再做一遍 —— 先把它们记账，路线图才有意义。

**工期（5 人并行、5 天/周）**：1116 人日 ÷ 5 ≈ 224 工作日 ≈ **45 周**；时间片合计 2189（按 0.5 人日/片口径）。

## 二、按线看剩余工作量

| 线 | 已完成（含产物齐全） | 待办卡 | 待办人日 |
|---|---|---|---|
| A | 139 | 480 | 692.0 |
| Q | 8 | 24 | 79.0 |
| X | 0 | 33 | 72.5 |
| Z | 0 | 20 | 66.5 |
| I | 1 | 4 | 39.0 |
| G | 2 | 10 | 28.0 |
| D | 299 | 12 | 27.0 |
| E | 0 | 3 | 25.0 |
| R | 0 | 8 | 25.0 |
| V | 0 | 6 | 21.0 |
| P | 0 | 8 | 19.0 |
| L | 1 | 8 | 12.5 |
| O | 0 | 3 | 7.5 |
| S | 12 | 1 | 1.5 |

## 三、波次总览（前 10 波）

| 波 | 卡数 | 人日 | 时间片 | 主要线 |
|---|---|---|---|---|
| W1 | 5 | 12.0 | 24 | D/G/P/Q |
| W2 | 5 | 19.0 | 38 | G/Q/X |
| W3 | 5 | 7.2 | 14 | A |
| W4 | 5 | 7.7 | 15 | A/X |
| W5 | 5 | 7.6 | 15 | A/X |
| W6 | 5 | 7.5 | 15 | A |
| W7 | 5 | 6.7 | 13 | A |
| W8 | 5 | 15.0 | 30 | X |
| W9 | 5 | 8.0 | 16 | A |
| W10 | 5 | 18.0 | 36 | Q |

## 四、前 10 波逐卡

### W1（5 卡 / 12.0 人日 / 24 片）

| 卡 | 线 | 人日 | 解锁 | 产物 |
|---|---|---|---|---|
| `T-P0-anchors` | P | 1.5 | 6 | `design/visual/anchors.md` |
| `T-G3-partition-field-contract` | G | 2.5 | 4 | `cloud/db/partition/FIELD-CONTRACT.md`、`cloud/db/partition/table-partition-decision.csv`、`cloud/contracts/schemas/partition-field.required.schema.json` |
| `T-Q1-member-sync` | Q | 3.0 | 3 | `cloud/im/group/member-sync.ts`、`cloud/im/group/idmap.ts` |
| `T-Q1-send-api` | Q | 3.0 | 3 | `cloud/im/send/api.ts`、`cloud/im/send/templates.ts` |
| `T-D3-iam` | D | 2.0 | 3 | `client/desktop/roles/iam/index.ts` |

### W2（5 卡 / 19.0 人日 / 38 片）

| 卡 | 线 | 人日 | 解锁 | 产物 |
|---|---|---|---|---|
| `T-X0-ddl-gen` | X | 3.0 | 475 | `cloud/db/import/ddl/gen_ddl.py`、`cloud/db/import/ddl/schema.sql`、`cloud/db/import/ddl/schema.sha256` |
| `T-Q1-staff-identity` | Q | 3.0 | 4 | `cloud/im/staff/identity.ts`、`cloud/im/staff/binding.ts` |
| `T-Q1-callback` | Q | 5.0 | 3 | `cloud/im/poll/fetch.ts`、`cloud/im/poll/cursor.ts` |
| `T-G3-partition-ready` | G | 3.0 | 3 | `cloud/db/partition/READY-DESIGN.md`、`cloud/db/partition/route-key-decision.csv`、`cloud/db/partition/identity-fk-plan.md` |
| `T-Q2-electron-sdk` | Q | 5.0 | 2 | `client/desktop/im/main.ts`、`client/desktop/im/bridge.ts` |

### W3（5 卡 / 7.2 人日 / 14 片）

| 卡 | 线 | 人日 | 解锁 | 产物 |
|---|---|---|---|---|
| `T-inspection.submitResult` | A | 1.5 | 23 | `cloud/server/src/inspection/submitResult/inspection.submitResult.handler.ts`、`cloud/server/src/inspection/submitResult/inspection.submitResult.test.ts` |
| `T-order.applyApprovedChange` | A | 1.5 | 23 | `cloud/server/src/order/applyApprovedChange/order.applyApprovedChange.handler.ts`、`cloud/server/src/order/applyApprovedChange/order.applyApprovedChange.test.ts` |
| `T-quote.createDraft` | A | 1.2 | 21 | `cloud/server/src/quote/createDraft/quote.createDraft.handler.ts`、`cloud/server/src/quote/createDraft/quote.createDraft.test.ts` |
| `T-qualityCase.close` | A | 1.5 | 14 | `cloud/server/src/qualityCase/close/qualityCase.close.handler.ts`、`cloud/server/src/qualityCase/close/qualityCase.close.test.ts` |
| `T-inventory.approveCount` | A | 1.5 | 12 | `cloud/server/src/inventory/approveCount/inventory.approveCount.handler.ts`、`cloud/server/src/inventory/approveCount/inventory.approveCount.test.ts` |

### W4（5 卡 / 7.7 人日 / 15 片）

| 卡 | 线 | 人日 | 解锁 | 产物 |
|---|---|---|---|---|
| `T-X0-stage` | X | 1.5 | 20 | `cloud/db/import/staging/gen_stage.sql`、`cloud/db/import/staging/_meta.sql` |
| `T-payroll.adjust` | A | 1.7 | 11 | `cloud/server/src/payroll/adjust/payroll.adjust.handler.ts`、`cloud/server/src/payroll/adjust/payroll.adjust.test.ts` |
| `T-maintenance.acceptAssignment` | A | 1.5 | 11 | `cloud/server/src/maintenance/acceptAssignment/maintenance.acceptAssignment.handler.ts`、`cloud/server/src/maintenance/acceptAssignment/maintenance.acceptAssignment.test.ts` |
| `T-subcontract.dispatch` | A | 1.5 | 11 | `cloud/server/src/subcontract/dispatch/subcontract.dispatch.handler.ts`、`cloud/server/src/subcontract/dispatch/subcontract.dispatch.test.ts` |
| `T-delivery.postShipment` | A | 1.5 | 10 | `cloud/server/src/delivery/postShipment/delivery.postShipment.handler.ts`、`cloud/server/src/delivery/postShipment/delivery.postShipment.test.ts` |

### W5（5 卡 / 7.6 人日 / 15 片）

| 卡 | 线 | 人日 | 解锁 | 产物 |
|---|---|---|---|---|
| `T-X0-key-map` | X | 2.0 | 18 | `cloud/db/import/keymap/key_map.py`、`cloud/db/import/keymap/key_map.sql` |
| `T-X0-mapper` | X | 2.0 | 7 | `cloud/db/import/mapper/gen_map.py`、`cloud/db/import/mapper/字段映射台账.csv` |
| `T-equipment.recordCommissioning` | A | 1.5 | 10 | `cloud/server/src/equipment/recordCommissioning/equipment.recordCommissioning.handler.ts`、`cloud/server/src/equipment/recordCommissioning/equipment.recordCommissioning.test.ts` |
| `T-engineering.bomRevision.get` | A | 0.5 | 9 | `cloud/server/src/engineering/bomRevision/engineering.bomRevision.get.handler.ts`、`cloud/server/src/engineering/bomRevision/engineering.bomRevision.get.test.ts` |
| `T-energy.allocateApproved` | A | 1.6 | 8 | `cloud/server/src/energy/allocateApproved/energy.allocateApproved.handler.ts`、`cloud/server/src/energy/allocateApproved/energy.allocateApproved.test.ts` |

### W6（5 卡 / 7.5 人日 / 15 片）

| 卡 | 线 | 人日 | 解锁 | 产物 |
|---|---|---|---|---|
| `T-cost.calculateDraft` | A | 1.5 | 8 | `cloud/server/src/cost/calculateDraft/cost.calculateDraft.handler.ts`、`cloud/server/src/cost/calculateDraft/cost.calculateDraft.test.ts` |
| `T-production.startExecution` | A | 1.5 | 7 | `cloud/server/src/production/startExecution/production.startExecution.handler.ts`、`cloud/server/src/production/startExecution/production.startExecution.test.ts` |
| `T-settlement.bindAcceptanceProvenance` | A | 1.5 | 7 | `cloud/server/src/settlement/bindAcceptanceProvenance/settlement.bindAcceptanceProvenance.handler.ts`、`cloud/server/src/settlement/bindAcceptanceProvenance/settlement.bindAcceptanceProvenance.test.ts` |
| `T-demand.authorizeDraft` | A | 1.5 | 6 | `cloud/server/src/demand/authorizeDraft/demand.authorizeDraft.handler.ts`、`cloud/server/src/demand/authorizeDraft/demand.authorizeDraft.test.ts` |
| `T-schedule.change` | A | 1.5 | 6 | `cloud/server/src/schedule/change/schedule.change.handler.ts`、`cloud/server/src/schedule/change/schedule.change.test.ts` |

### W7（5 卡 / 6.7 人日 / 13 片）

| 卡 | 线 | 人日 | 解锁 | 产物 |
|---|---|---|---|---|
| `T-customerConfirmation.case.get` | A | 0.5 | 6 | `cloud/server/src/customerConfirmation/case/customerConfirmation.case.get.handler.ts`、`cloud/server/src/customerConfirmation/case/customerConfirmation.case.get.test.ts` |
| `T-fundPlan.approve` | A | 1.5 | 5 | `cloud/server/src/fundPlan/approve/fundPlan.approve.handler.ts`、`cloud/server/src/fundPlan/approve/fundPlan.approve.test.ts` |
| `T-expense.approvePost` | A | 1.7 | 4 | `cloud/server/src/expense/approvePost/expense.approvePost.handler.ts`、`cloud/server/src/expense/approvePost/expense.approvePost.test.ts` |
| `T-wiki.acceptExtractedDraft` | A | 1.5 | 4 | `cloud/server/src/wiki/acceptExtractedDraft/wiki.acceptExtractedDraft.handler.ts`、`cloud/server/src/wiki/acceptExtractedDraft/wiki.acceptExtractedDraft.test.ts` |
| `T-hedge.allocateCloseLegs` | A | 1.5 | 3 | `cloud/server/src/hedge/allocateCloseLegs/hedge.allocateCloseLegs.handler.ts`、`cloud/server/src/hedge/allocateCloseLegs/hedge.allocateCloseLegs.test.ts` |

### W8（5 卡 / 15.0 人日 / 30 片）

| 卡 | 线 | 人日 | 解锁 | 产物 |
|---|---|---|---|---|
| `T-X2-basic` | X | 3.0 | 4 | `cloud/db/import/align/basic/transform.sql`、`cloud/db/import/align/basic/字段映射台账.csv` |
| `T-X2-supply-sales` | X | 3.0 | 4 | `cloud/db/import/align/supply-sales/transform.sql`、`cloud/db/import/align/supply-sales/字段映射台账.csv` |
| `T-X1-md-pub` | X | 3.0 | 0 | `cloud/db/import/md-pub/import.sql`、`cloud/db/import/md-pub/manifest.json`、`cloud/db/import/md-pub/checksum.sha256` |
| `T-X1-produce` | X | 3.0 | 0 | `cloud/db/import/produce/import.sql`、`cloud/db/import/produce/manifest.json`、`cloud/db/import/produce/checksum.sha256` |
| `T-X2-doc-platform` | X | 3.0 | 0 | `cloud/db/import/align/doc-platform/transform.sql`、`cloud/db/import/align/doc-platform/字段映射台账.csv` |

### W9（5 卡 / 8.0 人日 / 16 片）

| 卡 | 线 | 人日 | 解锁 | 产物 |
|---|---|---|---|---|
| `T-transport.consignment.register` | A | 1.5 | 3 | `cloud/server/src/transport/consignment/transport.consignment.register.handler.ts`、`cloud/server/src/transport/consignment/transport.consignment.register.test.ts` |
| `T-payment.allocate` | A | 1.8 | 2 | `cloud/server/src/payment/allocate/payment.allocate.handler.ts`、`cloud/server/src/payment/allocate/payment.allocate.test.ts` |
| `T-invoice.recordVoid` | A | 1.5 | 2 | `cloud/server/src/invoice/recordVoid/invoice.recordVoid.handler.ts`、`cloud/server/src/invoice/recordVoid/invoice.recordVoid.test.ts` |
| `T-masterData.applyRetirement` | A | 1.5 | 2 | `cloud/server/src/masterData/applyRetirement/masterData.applyRetirement.handler.ts`、`cloud/server/src/masterData/applyRetirement/masterData.applyRetirement.test.ts` |
| `T-access.assignment.publishTerms` | A | 1.7 | 1 | `cloud/server/src/access/assignment/access.assignment.publishTerms.handler.ts`、`cloud/server/src/access/assignment/access.assignment.publishTerms.test.ts` |

### W10（5 卡 / 18.0 人日 / 36 片）

| 卡 | 线 | 人日 | 解锁 | 产物 |
|---|---|---|---|---|
| `T-Q4-archive-store` | Q | 3.0 | 2 | `cloud/im/archive/store/schema.sql`、`cloud/im/archive/store/store.ts` |
| `T-Q2-staff-mobile` | Q | 6.0 | 1 | `wxapp/app.ts`、`wxapp/im/login.ts`、`wxapp/pages/chat/index.ts` |
| `T-Q2-notify` | Q | 3.0 | 1 | `client/desktop/im/notify.ts`、`client/desktop/im/dnd.json` |
| `T-Q2-packaging` | Q | 4.0 | 0 | `client/build/im-extraFiles.json`、`client/build/notarize.sh` |
| `T-Q3-lifecycle` | Q | 2.0 | 0 | `cloud/im/staff/lifecycle.ts`、`cloud/im/staff/cases.md` |

## 五、怎么用这张表

1. **先记账**：把「产物齐全但未记账」的卡在台账标 done（附产物路径为证），否则每轮都会重复排它们。
2. **按波施工**：一个波次 = 一批可并行、写域互斥的卡；做完一批再开下一批，不跨波并行。
3. **每卡验收**：按 `accept` 的 G0/G1 逐条验，产物存在且非空只是 G0，G1 的语义必须真跑。
4. **路线图重算**：任何一批完成后重跑本脚本，波次会按新的完成集重排（幂等，不手改表）。

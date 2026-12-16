task: F8

# F8 · 全站扫「空壳 fixture 但消费点未判空」

> 时间：2026-12-12 00:52–00:59｜范围：`client/renderer/src/pages/d/**`（排除 `*.test.ts`）
> 扫描器：`04-执行记录/scan-fixtures.py`（永久留用，可复跑、`--json` 出机器可读；退出码 1 = 仍有崩风险）
> 起因：D1 —— `productionSourcesVisual/executionLifecycleModel.ts:11` 的 fixture 换成 `{events:[]}` 后，
> `initialExecutionLifecycle()` 仍读 `fixture.events.production.reason` → `/page/production` 白屏。

## 0. 结论

- **空壳 fixture 23 处 / 23 文件**（都是 `{actor:{},employee:{},events:[],…}` 这种"只留最小空壳防误用"的写法，
  每份都配一句 `sameOrderFixtureUnavailable = "真库没有本单原件…"`）。
- **消费点需判 47 处 / 16 文件**：修前 **崩风险 2 处**（同代码两份），**语义真空 45 处**。
- 崩风险 2 处**已兜底**；语义真空 45 处判**无需判空**（JS 语义上不抛），后果与归属见 §3。

## 1. 分级口径（按 JS 语义判，不按感觉判）

| 判 | 触发条件 | 会不会崩 | 处置 |
|---|---|---|---|
| 已判空 | 用了 `?.` / 上游有 `if(!x)…return` | 不会 | 不列入 |
| 语义真空 | `{}` / `[]` 上取**一层**属性 → `undefined` | **不抛**（对象在、属性在不算错） | 记明，不改代码 |
| 崩风险 | ①`fixture.K.X.Y`（二层穿透）②`fixture.K.X.map(…)`（空对象上取方法再调）③`fixture.K[0].x` | **抛 TypeError → 白屏** | 必须兜底 |

命中 `?.` 的可选链一律算已判空，不进表。

## 2. 崩风险 2 处（已修）

| 位置 | 表达式 | 为什么崩 | 修法 |
|---|---|---|---|
| `pages/d/reporting/sameOrderReportModel.ts:75` | `fixture.measurement.labor.map((x,i)=>…)` 与 `fixture.measurement.labor.map((_,i)=>…)`（同函数两处） | `measurement` 是 `{}` → `.labor` 为 `undefined` → `.map` 抛 TypeError | 改 `(fixture.measurement.labor\|\|[]).map(…)`（两处都改） |
| `pages/d/reportingVisual/sameOrderReportModel.ts:75` | 同上（两份副本） | 同上 | 同上 |

**为什么以前没炸**：这两行在 COMMIT 分支末尾，前面还有一道 `if(!s.canWrite||!fixture.actor.maySubmit)return fail(…)` ——
`actor` 也是空壳，`maySubmit` 恒 `undefined` → `!undefined === true` → 提前 return，根本走不到 `.labor.map`。
这属于**靠另一处空壳挡住的偶然安全**：一旦有人把 `actor` 补上值，这两行立刻崩。所以按"必须兜底"处理，不按"现在没崩就不用管"处理。

## 3. 语义真空 45 处：逐文件清单（判"无需判空"）

| 文件 | 空壳行 | 空键 | 处数 | 消费表达式 |
|---|---|---|---|---|
| `pages/d/inventory/sameOrderReturnModel.ts` | 4 | actor、employee、events | 2 | fixture.actor.id<br>fixture.actor.mayReturn |
| `pages/d/inventoryVisual/sameOrderReturnModel.ts` | 4 | actor、employee、events | 2 | fixture.actor.id<br>fixture.actor.mayReturn |
| `pages/d/productionSourcesVisual/executionLifecycleModel.ts` | 4 | actor、employee、events | 6 | fixture.employee.resourceId<br>fixture.events<br>fixture.events[a.key] |
| `pages/d/qualityFull/sameOrderInspectionModel.ts` | 6 | actor、outputItemPolicy | 2 | fixture.outputItemPolicy.itemId<br>fixture.outputItemPolicy.specRevisionId |
| `pages/d/qualityFull/sameOrderMeasurementModel.ts` | 6 | actor、outputItemPolicy | 1 | fixture.actor.mayReserve |
| `pages/d/qualityFull/sameOrderMeasurementOutcomeModel.ts` | 6 | actor、outputItemPolicy | 1 | fixture.actor.mayRecord |
| `pages/d/qualityFull/sameOrderMeasurementStartModel.ts` | 6 | actor、outputItemPolicy | 1 | fixture.actor.mayRecord |
| `pages/d/qualityFull/sameOrderSamplingModel.ts` | 6 | actor、outputItemPolicy | 1 | fixture.actor.mayRecord |
| `pages/d/qualityVisual/sameOrderInspectionModel.ts` | 4 | actor、employee、events、measurement、outputItemPolicy | 2 | fixture.outputItemPolicy.itemId<br>fixture.outputItemPolicy.specRevisionId |
| `pages/d/qualityVisual/sameOrderMeasurementModel.ts` | 4 | （同上五键） | 1 | fixture.actor.mayReserve |
| `pages/d/qualityVisual/sameOrderMeasurementOutcomeModel.ts` | 4 | （同上五键） | 1 | fixture.actor.mayRecord |
| `pages/d/qualityVisual/sameOrderMeasurementStartModel.ts` | 4 | （同上五键） | 1 | fixture.actor.mayRecord |
| `pages/d/qualityVisual/sameOrderSamplingModel.ts` | 4 | （同上五键） | 1 | fixture.actor.mayRecord |
| `pages/d/reporting/sameOrderReportModel.ts` | 4 | （同上五键） | 12 | fixture.actor.id<br>fixture.actor.maySubmit<br>fixture.measurement.destinationLocationId<br>fixture.measurement.documentRevisionId<br>fixture.measurement.labor<br>fixture.measurement.occurredAt<br>fixture.measurement.outputLotId<br>fixture.measurement.outputQuantity<br>fixture.measurement.outputUomId<br>fixture.measurement.outputWeightKg<br>fixture.measurement.pieceCount<br>fixture.measurement.usedQuantity |
| `pages/d/reportingVisual/outputPlanModel.ts` | 4 | （同上五键） | 1 | fixture.actor.mayPublish |
| `pages/d/reportingVisual/sameOrderReportModel.ts` | 4 | （同上五键） | 12 | 同 reporting 版（同一份代码的两处副本） |

**这 45 处不抛的理由**：`fixture.actor` 是 `{}` 不是 `undefined`，`({}).mayReturn` 得 `undefined`，不抛。
同理 `fixture.events[a.key]` 在 `[]` 上取键得 `undefined`，下一句就是 `return e ? {...} : fail(...)` —— 已自带判空。

**但它们的实际后果必须写明**（不是"没事"）：
1. **写路径全部被挡在门口**：`!fixture.actor.mayReturn / maySubmit / mayReserve / mayRecord / mayPublish` 恒为 `true`
   → 一律 `return fail('当前无…权限')`。真库无本单原件时**本来就不该写**，结果方向是对的；
   但**提示语把原因说成"无权限"而不是"无本单原件"** —— 这是文案层问题，归 **F2（类自证文案逐条判）** 统一处理，不在本卡改。
2. **字段恒 `undefined`**：若哪天绕过权限判定走进写分支，`recordedBy: fixture.actor.id`、`weightKg: fixture.measurement.outputWeightKg`
   会写成 `undefined`。这正是 §2 要先兜底 `.labor.map` 的原因（它比 `undefined` 更早炸）。

## 3b. 空壳但**没有深读消费点**的 7 个文件（判「无需判空」）

扫描器把它们识别为空壳 fixture，但全站没有任何 `fixture.<键>.<键>` / `fixture.<键>.<方法>()` 形态的深读
（只传整体、或只读 `fixture.occurredAt` 这类一层取值）→ 不会崩，也无需改：

| 文件 | 说明 |
|---|---|
| `pages/d/productionSourcesVisual/planningPhysicalSource.ts` | 空壳导出 `planningPhysicalFixture`，只作入参透传 |
| `pages/d/productionSourcesVisual/productionPlanningInputs.ts` | 同上 |
| `pages/d/productionSourcesVisual/productionScheduleReleaseModel.ts` | 同上 |
| `pages/d/productionSourcesVisual/sameOrderStartModel.ts` | 同上 |
| `pages/d/productionSourcesVisual/stagedIssueModel.ts` | 同上 |
| `pages/d/qualityFull/sameOrderInspectionResultSource.ts` | 同上（qualityFull 版） |
| `pages/d/qualityVisual/sameOrderInspectionResultSource.ts` | 同上（qualityVisual 版） |

## 4. 不在本卡范围的三类（扫到但另有归属，如实列出）

| 现象 | 位置 | 归属 |
|---|---|---|
| **非空壳合成 fixture**（330 行、`scope:"independent_local_synthetic_sources_not_real_signatures"`、`signedDocuments` 真数据） | `pages/d/peopleVisual/renewalSources.ts` | 合成数据类，归 F2/F16 |
| JSON 真 fixture（7,128 字节，`plan.id=PLAN-2026-EXISTING-AE`） | `pages/d/engineeringChangeVisual/approvedPlanFixture.json` | 非空壳，无需判空 |
| `fixture` 是**函数入参**不是模块常量 | `pages/d/configurationGovernanceVisual/referencePresentation.ts:8` | 不是本节对象；且用 `?.` 已判空 |

## 5. 判据与实测（`check-f8.py`）

| 子项 | 判据 | 实测 |
|---|---|---|
| i0 | 本报告在盘，覆盖扫描器的 23 个空壳文件与 47 个需判点 | ✅（表格逐文件、`--json` 可复算） |
| i1 | 2 处 `fixture.measurement.labor.map` 已兜底；全站 `fixture.measurement.labor.map(` 归零 | ✅ |
| i2 | 复跑 `scan-fixtures.py`：空壳 23、需判 47、**崩风险 0**（防回归，长新点即红） | ✅ |
| i3 | 同类页 smoke：`/page/production`、`/page/production-sources`、`/page/inventory`、`/page/quality`、`/page/reporting` 全部渲染通过 + 双端 tsc 0 | ✅ |

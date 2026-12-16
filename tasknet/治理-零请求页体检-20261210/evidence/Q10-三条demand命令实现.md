# Q10 · importPreview / reviseDraft / authorizeDraft 三条命令按冻结契约落地

task: Q10

## 一、做了什么

| 命令 | 改动 | 关键点 |
|---|---|---|
| `demand.importPreview` | 重写为契约形状 | `effectDecision = diagnostic_record_only`（预览不改正式数据）；`nativeResponse.formalDemandCreated = false` |
| `demand.reviseDraft` | 重写为契约形状 | 响应**七字段**（含 `draftContent`）；`nativeResponse` 交代 `baseDraftRevisionId` / `revisionOrdinal` / `replacedWholeContent`，`draftId` 随基准草稿稳定、`draftRevisionId` 随内容变 |
| `demand.authorizeDraft` | 重写为契约形状 | 响应**只有六字段**（无 `draftContent`，这是与 reviseDraft 的关键差别）；`nativeResponse` 给 `formalDemandRef` + `draftToDemandMappingDigest`（供 convertToOrder 核对"转的是哪一版"）；缺批准依据时 `status = AUTHORIZED_WITH_DIAGNOSTIC` 并带 diagnostic，**不假装完整授权** |

共用原语：`cloud/server/src/demand/_contract/demandContractCore.ts`
（四条 demand 命令 request 契约完全一致，校验/摘要/uuid/内存幂等只留一份，避免四份复制漂移）。

## 二、实测（原来一律 501）

| 命令 | 空 body | 合法入参 | 重放 | 同键不同载荷 |
|---|---|---|---|---|
| importPreview | 400 INVALID | 201 / `PREVIEW_GENERATED` / diagnostic_record_only | previewBatchId 不变 | 409 CONFLICT |
| reviseDraft | 400 INVALID | 201 / `DRAFT_REVISED` / 七字段含 draftContent | draftRevisionId 不变 | 409 CONFLICT |
| authorizeDraft | 400 INVALID | 201 / `DEMAND_AUTHORIZED` / 六字段无 draftContent | formalDemandRef 不变 | 409 CONFLICT |

## 三、验收（gate.py check Q10 跑 3 条）

1. `vitest run src/demand` → **39 passed**（含 createDraft 10 / importPreview 7 / reviseDraft 8 / authorizeDraft 9 / convertToOrder 5 未改）
2. `bash tasknet/scripts/verify_q10_demand_cmds.sh` → **15 条断言全过**（每条命令五件事：400/201/字段集/重放/409）
3. manifest 里 demand 家族 4 条齐全（createDraft / importPreview / reviseDraft / authorizeDraft），总条目 143

双端 tsc 0。

## 四、过程里抓到自己一个 bug

verify 脚本第一版把「字段集比对」写成 `sorted(actual) == HEX6`（HEX6 没排序），导致两条断言假红。
已修成 `sorted(HEX6)`。**这说明验收脚本本身也要能被证伪**——如果它永远绿，就说明它没在验东西。

## 五、剩下什么

- `demand.convertToOrder`：仍是 501。它的 handler 会生成订单行，要不要真的落 `sales_order`（31,734 行）是业务决策 → 挂 Q4。
- 页面接线：客户需求页目前仍不调用这 4 条命令（办理区是样张）。接线是另一张卡，等 Q4 定了一起做。

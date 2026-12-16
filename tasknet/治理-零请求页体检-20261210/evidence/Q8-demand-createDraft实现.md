# Q8 · demand.createDraft 从 501 变成真契约实现

task: Q8

> 决策按 **A（以冻结契约为准）** 执行：用户连续三次「按机制继续」，A 是我给出的推荐且**不写任何业务表**，风险最低。

## 一、动手前的事实（为什么必须重写而不是接线）

| 东西 | 形状 |
|---|---|
| 冻结契约 `cloud/contracts/schemas/demand.createDraft.*.json` | 六段入参 `schemaVersion/commandCode/businessIntent/source/guard/nativeRequest`；响应 `draftContent{draftId,draftRevisionId,contentSchemaRevisionId,contentDigest,contentContractCode,lineCodecRegistry}` |
| 原 `src/demand/createDraft/*.handler.ts` | 普通 DTO：`tenantId/requesterId/title/priority/…` → `DemandDraft{id,status:'DRAFT'}`，要 `DemandDraftRepo` 才写库；**无任何引用、不在 manifest** |
| `src/order/createDraft/*.handler.ts`（419 行 + 236 行测试） | **契约形状**，算摘要/派生 uuid/内存幂等，**不写库** ← 用它当模板 |

字段完全不同 → 不能把旧实现接进 manifest（会得到"能打但字段全不对"的命令，比 501 更糟）。

## 二、做了什么（3 个文件）

1. `cloud/server/src/demand/createDraft/demand.createDraft.handler.ts` —— **重写为契约形状**（约 400 行）
   - 六段入参严格校验（未知字段拒绝 / document.ref 必须非空 / 幂等键非空且 ≤200 字符）
   - `canonicalStringify` + sha256 算 `contentDigest` 与 `payloadDigest`
   - 由摘要派生 uuid（draftId / draftRevisionId / contentSchemaRevisionId）
   - 内存幂等表：同键同载荷重放、同键不同载荷冲突
   - **零业务表写入**（`demand_request` 等一概不碰）
2. `cloud/server/src/demand/createDraft/demand.createDraft.test.ts` —— 重写为 10 条契约测试（原测试测的是旧 DTO，已不适用）
3. `cloud/server/src/http/handler-manifest.json` —— **按 apiId 精确补 1 条**（139 → 140），不是整表覆盖

> 为什么不整表重生成：`npx tsx scripts/gen-handler-manifest.ts` 今天会产出 **613 条（新增 474）**，
> 会让 474 个置信度参差的 handler 一次性变成可打命令。只把本次要的这条合并进去。
> 备份在 `/tmp/handler-manifest.bak.json`；原 handler 文件在 git `aa44c25` 里可回溯。

## 三、接口实测（501 → 真契约）

| 场景 | 结果 |
|---|---|
| 空 body | **400** `DEMAND_CREATE_DRAFT_INVALID_REQUEST`（原为 501） |
| 合法入参 | **201**，`response.draftContent` 六字段齐全，`contentDigest` 64 位 hex，`contentContractCode = chain436-draft-content/demand.1` |
| 同键同载荷 | **201**，`draftId` / `contentDigest` 不变（重放） |
| 同键不同载荷 | **409** `DEMAND_CREATE_DRAFT_IDEMPOTENCY_CONFLICT` |
| 换幂等键 | **201**，`draftId` 不同 |

响应是 `{response: {…契约形状…}}` 信封（路由层 result-union 的既有约定，与 `order.createDraft` 同源）。

## 四、验收（gate.py check Q8 实际跑的 3 条）

1. `vitest run src/demand/createDraft` → **10 passed**
2. `bash tasknet/scripts/verify_q8_demand_createdraft.sh` → 10 条断言全过（含 400/201/409/重放/换键）
3. manifest 里有 `demand.createDraft`（140 条）

双端 `tsc` 0 错误。

## 五、剩下什么

- `reviseDraft` / `importPreview` / `authorizeDraft`：同法可做，各自一遍（Q10）
- `convertToOrder`：按 A 方案它也是纯校验+摘要、不写 `sales_order`；但要不要真的落单是业务决策 → 仍挂 Q4
- 页面：客户需求页的办理区仍不会自动变成真——页面现在没有调这些命令，接线属另一张卡（在 Q4/Q10 之后）

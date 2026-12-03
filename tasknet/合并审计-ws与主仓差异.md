# 合并审计：ws 工作区 vs 主仓（2026-11-30 19:50）

> 目的：回答一件事——「把 ws 那 196 个"更大"的文件补进主仓」是否该做。
> 结论：**不该做。方向是反的，照做会让主仓倒退。** 下面是可复查的证据。

## 一、比对口径

- ws 源：`swarmharness/sim/projects/mes/growth/ws/{cloud,client}`
- 主仓：`mrpmes/cloud`、`mrpmes/client`
- 范围：两端所有 `.ts/.tsx`（排除 `*.test.*`），同名且主仓已存在者 = 1107 个
- 三个维度：文件是否逐字节相同、导出符号集合差集、行数与 diff 改动行数

## 二、1107 个同名文件的分布

| 分类 | 数量 | 含义 |
|---|---|---|
| 逐字节完全一致 | **740** | 早已同步，无需任何动作 |
| 小改 ≤20 行 | 8 | 可逐个审 |
| 中改 21–100 行 | 5 | 可逐个审 |
| 大改 101–400 行 | 80 | 两套实现，需业务判断 |
| 重写 >400 行 | **274** | 两套完全不同设计，不能机械合并 |

差异文件合计 **367** 个。

## 三、方向性证据（决定性）

### 1. 修改时间：主仓普遍更新

| 范围 | 主仓更新 | ws 更新 |
|---|---|---|
| 全部 367 个差异 | **247** | 120 |
| 服务端（cloud） | 32 | 118 |
| 客户端（client） | **215** | 2 |

### 2. 导出符号：主仓更全

| 对比 | 数量 |
|---|---|
| 主仓独有导出更多 | **224** |
| ws 独有导出更多 | 86 |
| 持平 | 57 |

### 3. 逐条 diff：4 个小改全是「主仓更好」

| 文件 | 主仓多的东西 | 结论 |
|---|---|---|
| `renderer/.../planningJourney.tsx` | `if (!Number.isFinite(progress)) return '0%'` | 主仓防 NaN，ws 会渲染出 `NaN%` |
| `renderer/.../improvementVerify.tsx` | `verify` 是 `async` + 注释「校验失败必须走 rejected promise」 | ws 是同步函数，会绕过调用方 `.catch()` |
| `server/.../subcontract.confirmReceiptPricing.handler.ts` | `export type ConfirmReceiptPricingRecord = ...` 兼容别名 | 主仓补了测试依赖的别名，ws 缺 |
| `renderer/.../quickStats.tsx` | Invalid Date 拦截 + `INVALID_QUERY` 业务码 | ws 会让 `toISOString()` 抛裸 RangeError |

### 4. 「ws 导出更多」的 86 个，绝大多数是**同一功能两套命名**

以 `server/src/core/outbox.ts` 为例，字段模型都不同：

```
ws : topic / payload{unknown} / dispatchedAt      （3 状态 pending|dispatched|failed）
主仓: aggregateType / aggregateId / eventType /
      idempotencyKey / availableAt{string}        （4 状态 pending|processing|published|dead）
```

`im/agents/guard.ts`、`laborEntry.tsx`、`documentReview.tsx` 同理：
ws 用 `HttpClient / HandlerError` 朴素命名，主仓用 `ApiClient / <域>ErrorCode` 带域前缀。
**功能等价，只是命名体系不同**——机械取并集会产生两套重复定义。

## 四、真正值得补的：12 个「真超集」

筛选条件：`ws 独有导出 > 0 且 主仓独有导出 = 0`（ws 是严格超集，不会丢主仓的 API）。

| # | 文件 | ws / 仓 行数 | 独有导出 |
|---|---|---|---|
| 1 | `renderer/src/framework/todo-search/index.ts` | 655 / 528 | **+11**（CalendarQuery / CalendarResult / CreateTodoRequest 等） |
| 2 | `renderer/src/pages/d/inspectionStandards/inspectionStandards.tsx` | 624 / 308 | +11 |
| 3 | `renderer/src/theme/theme.ts` | 412 / 345 | +3 |
| 4 | `renderer/src/pages/d/laborQuota/laborQuota.tsx` | 390 / 381 | +2 |
| 5 | `renderer/src/pages/d/orderBatchReview/orderBatchReview.tsx` | 423 / 335 | +1 |
| 6 | `renderer/src/pages/d/personnelChange/personnelChange.tsx` | 368 / 317 | +1 |
| 7 | `renderer/src/pages/d/inventory/inventory.tsx` | 414 / 311 | +1 |
| 8 | `renderer/src/pages/d/quoteEntry/quoteEntry.tsx` | 324 / 298 | +1 |
| 9 | `renderer/src/shell/n/shell.tsx` | 342 / 341 | +1 |
| 10 | `renderer/src/pages/d/laborQuota/…` 之外的 `shell/m/shell.tsx` | 339 / 351 | +1 |
| 11 | `desktop/shell/main.ts` | 188 / 258 | +7 |
| 12 | `desktop/shell/preload.ts` | 52 / 105 | +2 |

**注意**：其中 3 个（`shell/m`、`desktop/main`、`desktop/preload`）ws 行数反而更少，
说明主仓做过重构/精简，取 ws 未必是升级——这 3 个必须逐个读 diff 再定。

已确认 1 号 `todo-search/index.ts` 是真超集（主仓无任何独有导出，ws 多 127 行 + 11 个导出）。

## 五、结论与建议

1. **不补 367 个差异文件**：其中 247 个主仓更新、224 个主仓导出更全；机械取 ws 会回退掉
   主仓已修的缺陷（NaN 防护、rejected promise、Invalid Date 业务码、兼容别名）。
2. **只处理 12 个真超集**，且按「取 ws → 跑 `tsc` + 全量测试 → 绿则留、红则回滚」逐批验证，
   不要一次全换。
3. 建议第一批只做 `todo-search/index.ts`（收益最明确、已在本次审计中确认严格超集）。
4. 那 80 个大改 + 274 个重写属于「两套实现并存」，不是合并缺漏；
   要收敛得单独立项（按端定基线），不能靠文件级搬运解决。

## 六、追加实测（20:15）：12 个真超集也不成立

按第五节第 3 条替换了 `renderer/src/framework/todo-search/index.ts`（528 → 654 行）后，
**`tsc` 立刻报 20 个错，全部落在该模块自带的 `index.test.ts`**。已回滚，`tsc` 恢复 0。

原因：**导出名是超集 ≠ 契约兼容**。ws 版改了 API 形状：

| 方法 | 主仓（测试按这个写） | ws 版 |
|---|---|---|
| `createTodo` | 直接返回 `TodoItem`（含 `.status`） | 返回 `CreateTodoResult` 包装对象 |
| `updateTodo` | 返回 `TodoItem` | 返回 `UpdateTodoResult` |
| `listTodos` | 返回数组 | 返回 `ListTodosResult` |
| `search(query)` | 入参 `string` | 入参 `SearchQuery` 对象 |
| `calendar(range)` | 返回数组 | 返回 `CalendarResult.entries` |
| 错误码 | 有 `INVALID_ARGUMENT` | 只有 `INVALID_INPUT` |

更关键的是：**ws 目录里自带的 `index.test.ts` 与主仓逐行相同**（120 行 / 7 用例），
也就是说 ws 那份实现连它自己的测试都对不上——是半成品迁移，不能当"更全的版本"用。

**修正结论**：12 个"真超集"必须补一条前置检查——**函数签名/返回形状也要逐个比对**，
仅凭导出名判定会把"改契约"误判成"加功能"。按此标准，`todo-search` 已出局；
其余 11 个不建议继续批量尝试，除非有明确业务需求驱动（按需补，而不是清单式搬运）。


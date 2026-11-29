# M4-c 盘点修正与别名归一（执行进展）

> 2026-11-29 22:55–23:15 执行。起因：M4-c 决策表要按域给「补/改/裁」建议，但先用三条独立证据核对 R1 盘点，
> 发现盘点本身失真。**先修生成器，再出决策表**——否则决策表建在错的基数上。

## 一、结论

| 指标 | 修前 | 修后 | 说明 |
|---|---|---|---|
| 前端端点（去重，仅生产） | 260 | **350** | 补两种前缀 + `as const` 常量表 |
| ├ `/api/tnet/*` | 260 | **278** | 页面代码 277（+17 原本不可见）+ 载体 1 |
| └ `/api/<domain>/*`（裸前缀） | 0（从未被扫） | **72** | 其中 27 条对得上契约、8 条有 handler |
| 对不上契约 | 254 | **317** | 基数变大，结论不变：缺口真实存在 |
| REST 别名表 | 6 | **25** | 0 冲突、0 跳过 |
| 别名里「可打」（有 handler） | 1 | **6** | 4 个业务动作、6 种路径拼写 |

## 二、修掉的四个真缺陷（全部修在生成器，无个案补丁）

### D1 扫描器只认 `/api/tnet/*`，裸前缀 72 条从未进过任何报告

- 证据：`client/renderer/src/pages/d/subcontracting/subcontracting.tsx:199` 真调 `http.get('/api/subcontract/dispatch', …)`；
  `purchaseOrderDraft.tsx:302` 真调 `'/api/quote/createDraft'`。R1 的 `push()` 里写着 `if (!url.includes('/api/tnet')) return;`。
- 修复：`gen-endpoints.ts` 全前缀抓取并标 `prefix: tnet|bare`；网关早在 M4-1 已支持裸前缀（`router.ts` 的 `API_PREFIX` 分支），
  只差别名表里有键。
- 影响：**裸前缀 27 条对得上契约**（`quote.createDraft`、`subcontract.dispatch`、`quality.prepareConsumerSelection`…），
  此前一条别名都没生成，前端必 404。

### D2 扫描器不认 `const X = { … } as const` 间接引用

- 证据：`pages/d/ruleDrafts/ruleDrafts.tsx:147-150` 定义为 `RULE_DRAFTS_API = { list: '/api/tnet/page/ruleDrafts' } as const`，
  调用处 `client.get(RULE_DRAFTS_API.list)` —— 旧解析器只认「标识符 → 字符串字面量」，遇到属性访问即放弃。
- 修复：解析器补 `PropertyAccessExpression` + `AsExpression / SatisfiesExpression` 解包。
- 影响：tnet 页面端点 260 → **277**（+17），裸前缀 +6。

### D3 别名生成器的 `keyOf` 只剥 `/api/tnet/`

- 证据：`gen-rest-alias.ts` 原 `url.replace(/^.*\/api\/tnet\//, '')`。裸前缀 URL 剥不掉，算出的键带 `/api/`，
  与请求路径永不相等 → 即使端点进了 `matched`，也生成不出有效别名。
- 修复：与扫描器同一正则 `^.*?/api/(tnet/)?`；同键不同 apiId 显性报冲突（本次 0 冲突），同 apiId 合并证据。
- 影响：6 → **25** 条别名。

### D4 契约 kind 判定读了个不存在的字段

- 证据：`INDEX.json` 的 `apis[]` 只有 `api_id`，没有 `kind`；旧代码 `apis.set(a.api_id, a.kind)` 全是 `undefined`，
  于是「方法不一致」判成 `undefined === 'query' ? 'GET' : 'POST'` 恒按 POST 比 —— 报告里还印着 `kind=undefined`。
- 修复：抽 `scripts/lib/contract-kind.ts`，规则与网关 `router.ts:99-104` 逐字对齐（有 kind 用 kind，否则 `.get` → query）。
  更正后：`engineering.bomRevision.get` 是**合法 GET**（旧报告误判「应为 POST」），方法不一致从 3 条变 **6 条**（其中 2 条新增是裸前缀）。
- 影响：误报消除，同时暴露出 4 条裸前缀的 GET-打-command（见下）。

## 三、M4-c 决策表（`tasknet/M4-c-域级决策表.md`，脚本 `scripts/gen_m4c_plan.py`）

口径：每条 unmatched 端点恰好一个决策，规则互斥、可复核；生成后自检（计数对账 / 无空决策 / 无重复 / 有 evidence）不过则退出码非 0、不写盘。

| 决策 | 条数 | 含义 |
|---|---|---|
| `C-review` | 115 | 同域零契约 → ★Demo 优先裁，非 Demo 待人定 |
| `A-page` | 72 | page 聚合层实现（不进契约，M4-2 模式） |
| `A-bind` | 55 | 同域已有契约但无此读端点 → 复用实体补只读聚合 |
| `A-contract` | 34 | 同域有契约但无此写命令 → 补契约 + handler（M2 遗留） |
| `B-page-w` | 30 | page 层不承载写 → 改前端调契约命令，或裁按钮 |
| `A-page-done` | 7 | M4-2 已实现，本表仅登记 |
| `B-rename` | 3 | 同动作名契约已存在，前端路径用词不同 |
| `S-system` | 1 | `/api/auth/login`（server 自带，不入契约） |

规则迭代记录（都是被证据推翻的第一版）：
- 首版按「tail 相同」判 B-rename → 仅 `list` 一个通用动词就命中 20 条端点，全部是误判。
  收紧为「同域/同资源 + 动作名相同 + 排除 list/get」后只剩 3 条真实候选。
- 首版把 `/api/d/…`、`/api/n/…` 的 `d`/`n` 当业务域 → 12 条错进 C-review（"零契约域"）。
  补端型分组剥离后归位到 `calendar` / `page` / `managementMetrics`。

## 四、验证证据（全部真跑）

| 检查 | 命令 | 结果 |
|---|---|---|
| 盘点器基线自检 | `tsx scripts/gen-endpoints.ts` | ✓ 基线 v2 未漂移 277/6/1/271（载体另计 1） |
| 生成器幂等 | 连跑两遍比 sha | ✓ 两个 JSON 哈希一致 |
| 决策表自检 | `python3 scripts/gen_m4c_plan.py` | ✓ 317 = 各决策之和；无空决策/重复 |
| 类型检查 | `tsc --noEmit` | ✓ exit 0 |
| 服务端全量 | `vitest run` | ✓ 176 文件 / **1161 用例全过** |
| 端到端 | `tsx scripts/e2e-m4.ts` | ✓ **18/18**，含新增 E14–E17 别名真打 |

新增的 4 条 e2e 断言（不是单测替代品，是真 HTTP）：
- E14 `POST /api/tnet/document/publication/createDraft` 空 body → **400**（证明命中契约并进 schema，不是 404）
- E15 同路径 `GET` → **405**（方法校验在别名之后仍生效）
- E16 `POST /api/cost/calculateDraft`（裸前缀）→ **501**（证明裸前缀已归一、后端确实无 handler）
- E17 未登记路径 → **404**（别名扩充没把未知路径吞掉）

## 五、顺带查实的前端缺陷（本波只登记，不改前端）

同一批动作在前端有 6 种路径拼写、4 条 GET 打 POST 命令（联调现在会返回 405，此前是 404 看不出来）：

| 前端调用 | 契约应为 | 说明 |
|---|---|---|
| `GET /api/tnet/cost/calculateDraft` | `POST cost.calculateDraft` | 计算草稿是命令，不是查询 |
| `GET /api/tnet/purchase/adoptSupplierQuotation` | `POST purchase.adoptSupplierQuotation` | 采纳报价是命令 |
| `GET /api/subcontract/dispatch` | `POST subcontract.dispatch` | 列表查询被写成命令路径 |
| `GET /api/subcontract/dispatch?purchaseOrderId={}` | 同上 | 同上 |
| `GET /api/materialConversion/adjustFacts` | `POST materialConversion.adjustFacts` | |
| `GET /api/quality/prepareConsumerSelection` | `POST quality.prepareConsumerSelection` | prepareXxx 有写副作用 |

路径拼写分裂（同一动作）：`purchase/adoptSupplierQuotation`、`purchase/adopt-supplier-quotation`；
`quality/prepareConsumerSelection`、`quality/prepare-consumer-selection`；`inspection/submitResult`、`inspection/submit-result`。

## 六、待批（下一步三选一或排序）

1. **裁页面范围**（C-review 115 条 / 67 域，其中 45 条落在 ★Demo 页面）：先定 169 个 ★Demo 域的去留，C 类会直接缩小；
   定完再决定 `端型分类表.md` 里哪些 Demo 升级为正式域。
2. **page 聚合层扩面**（A-page 72 + B-page-w 30）：A 类可照 M4-2 模式批量做（每页 1–2 个端点，读为主）；
   B 类 30 条要先定边界：改前端调契约命令，还是裁掉对应按钮（page 层不承载写是 M4-2 定下的）。
3. **补契约**（A-bind 55 + A-contract 34）：会新增冻结契约 + handler + 测试，牵动 M3 已冻结的 594 条版本，
   必须先定「本波补多少个域」，不建议全补。

> 我的建议顺序：先 1（定范围，成本最低、砍掉 1/3 结论）→ 再 3（补契约决定 A 类分母）→ 最后 2（聚合层实现，工作量可批量估）。

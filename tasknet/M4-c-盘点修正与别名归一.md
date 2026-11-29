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

---

# 第二轮（23:09–23:25）：扫描器 v3 + 页面范围清单 + 决策语义修正

## 七、又发现两个漏扫来源，扫描器升到 v3

第一轮修完（260→350）后做范围判定，发现仍有页面被误判成"零 API"。逐个查实：

| 写法 | 例子 | 旧扫描器为什么漏 |
|---|---|---|
| 包装函数 / 注入的 fetch | `httpJson(\`${API_BASE}/salesOrders\`)`、`fetchImpl(\`${base}/api/tnet/stock-ledger\`)` | 只认被调者名叫 `client` / `fetch`，名字一变就整片丢 |
| base-relative 路径 | `this.http.get('/tnet/blind-stocktake/order')`（基址 `/api` 由调用方注入） | 字面量里没有 `/api/`，既不进调用面也不进声明面 |

修法（都是口径级，不是个案）：
1. **调用面**：改为"第一实参能还原出含 `/api/` 的字符串即算端点调用"，不再看被调者名字；
   方法取 `client.get` 的名字或第二参 `{method}`，都取不到记 `ANY`（不进方法一致性判定）。
2. **声明面**：文件内所有含 `/api/` 的字符串/模板字面量（注释天然不是 AST 节点，不会被误收）。
3. **base-relative**：`/tnet/*`、`/page/*` 单独记账 `relativeCalls`，证明页面在接后端，但**不计入端点缺口**。
4. **动态路径**（`fetch(\`/api/tnet${path}\`)`）显性跳过并计数，不伪造一个 `{}` 域。

v3 结果（页面代码口径，不含 `src/dev` 载体）：

| 指标 | v2 | **v3** |
|---|---|---|
| 前端端点 | 350 | **381** |
| ├ tnet | 278 | **299** |
| └ bare | 72 | **82** |
| 对上契约 | 33 | **35**（tnet 8 / bare 27） |
| 别名表 | 25 | **26**（其中 7 条后端已有 handler）|
| base-relative 调用（未计入） | 未统计 | **65 条 / 34 文件** |

## 八、页面级范围清单（`tasknet/M4-c-范围决策清单.md`）

364 个页面按"有没有 API 面"分类：

| 分类 | 页面数 | 判据 |
|---|---|---|
| `KEEP-已通契约` | 26 | 有 API 面且至少一个端点对上契约 |
| `KEEP-待补` | 254 | 有 API 面但契约缺 |
| `CUT-演示` | 39 | 无 API 面 + 端型表标 ★Demo |
| `REVIEW-无API` | 45 | 无 API 面 + 未标 Demo（有中文名、有单测，却一行网络代码都没有） |

`REVIEW` 里抽查已确认是真·零网络代码（如 `customerDemand` 头注释写着"接真 API（不 mock）"，
实现里却没有任何调用 —— 文档与代码不一致，属漏接线；`accountAccess` 是纯本地 state）。

## 九、一个反直觉结论，推翻了我上一轮的建议顺序

上一轮我建议"① 先裁页面（成本最低）→ ③ 补契约 → ② 聚合"。折算后被打脸：

- **CUT-演示 39 个页面对应 0 个端点** —— "无 API 面"本身就意味着没有端点可省。
- 所以"先裁页面"对 M4-c 的缺口**零杠杆**，它只是独立的前端维护面清理项。
- 346 条缺口全部落在**要保留的功能页**上。

同时 `C-review` 这个名字也站不住：125 条里没有一条属于"该裁的页面"，它们全在功能页上。
拆成：
- `C-define` **125**：页面已保留、同域零契约零实体 → 必须定归属（补契约 / 改前端 / 并入已有域）
- `C-cut-first` **0**：页面去留未定时才会落到这里（当前不存在）

修正后决策分布（346 条 / 100 域）：
`C-define 125 / A-page 75 / A-bind 60 / A-contract 43 / B-page-w 33 / A-page-done 6 / B-rename 3 / S-system 1`

## 十、验证（第二轮同样全部真跑）

| 检查 | 结果 |
|---|---|
| `tsc --noEmit` | ✓ 0 |
| `vitest run` | ✓ 176 文件 / 1161 用例 |
| `e2e-m4.ts` | ✓ 18/18 |
| 四个生成器幂等（endpoints / alias / plan / scope 连跑两遍比 sha） | ✓ 一致 |
| 两个新生成器自检 | ✓ 页面 364 = 26+254+39+45；端点 346 = 8 类之和 |

## 十一、下一步（按杠杆重排）

1. **`C-define` 125 条按域定归属**（最大一块，无法自动化）——建议我先按域出一页对照
   （域 → 页面 → 端点 → 已有近邻契约 → 判定建议），你逐域点头，再批量落。
2. **补契约规模**（`A-contract` 43 + `A-bind` 60）—— 需先定本波补哪些域。
3. **page 聚合**（`A-page` 75 + `B-page-w` 33）—— 有 M4-2 现成模式，可批量估工。
4. 前端清理（CUT 39 / REVIEW 45）**另开批次**，不阻塞端点收口。

---

# 第三轮（23:17–23:30）：C-define 125 条按域出对照

产物：`tasknet/M4-c-Cdefine域级对照表.md`（脚本 `scripts/gen_m4c_cdefine.py`，幂等 + 自检）。

## 十二、为什么不按"相似度"给建议

先试了两版相似度，都被证据否掉：

- **逐条 token Jaccard**：`/api/tnet/actual-observation/create` 与 `resource.recordActualObservation`
  拿到 0.67"同动作"，实际不是一回事（后者是资源登记，前者是页面列表/创建）；且大量端点 `act=None`
  （`recordActualObservation` 拆词后没有动作词），把 `None==None` 当成"同动作"还会假绿。
- **域名级字符串相似度**：`conversations` ~ `materialConversion` = 0.65、`admin` ~ `payment` = 0.5，
  全是噪声，按它归域会把页面挂到不相干的契约上。

改用三条硬证据（都可复核）：

| 证据 | 来源 | 实测 |
|---|---|---|
| 页面自述 | 页面文件头注释 `D.page.xxx` | 41/70 个页面明确写了 `X.page.<name>` |
| 契约近邻 | 域名去复数后前缀/后缀包含（≥4 字符） | `energySharing`⊃`energy`、`moldCustody`⊃`mold`、`drafts`~`draft` |
| 业务含义 | `端型分类表.md` 中文名 | 判断是不是新业务 |

拼写变体（`quotation` vs `quote`）**只提示不判定**：前缀包含判不出 quot**a**tion / quot**e**，
这类交人核，脚本不自动并域。

## 十三、结果

| 建议 | 条数 | 含义 |
|---|---|---|
| `A-page-move` | 79 | 页面自述 `X.page.<name>` → 归 page 聚合层（M4-2 模式），路径规范为 `page/<name>/<action>` |
| `B-merge` | 17 | 契约已有同族域（mold / order / production / supplier / material / engineering / quote / draft / opening）|
| `A-new` | 29 | 无 page 自述、无近邻域 → 真新域，成本最高 |

按端：D77 / W22 / H9 / M9 / N2 / U6。

## 十四、落地前必须知道的两个约束（写进表里了）

1. **page 层只支持 GET/POST**（RouteKind 只有 command/query）。`A-page-move` 里有 3 条是 PUT/PATCH：
   `PUT /api/tnet/admin/task-routes/{}`、`PUT /api/tnet/improvement-progress/{}`、
   `PATCH /api/tnet/shop-observations/{}` —— 归 page 时必须改写成 `POST page/<name>/<action>`。
2. **`ANY` 方法 3 条**：第一实参可还原但取不到方法，归 page 前要先确认真实方法，否则会按 GET 误注册。

## 十五、验证

- 生成器自检：125 = 79+17+29；无重复端点；每条有依据。
- 幂等：连跑两遍 sha 一致。
- 交叉核对：`B-merge` 的 9 个近邻域在契约里确实存在（mold 19 / order 10 / production 12 /
  supplier 6 / material 6 / engineering 20 / quote 9 / draft 5 / opening 1 条 api）。

## 十六、下一步

这 125 条定完归属后，M4-c 的剩余工作就是纯执行：
page 聚合可实现 79 条（批量、模板化），并入 17 条（改前端路径或补动作），新域 29 条（需立契约）。
建议先做 79 条 page 聚合（现成模式、不碰冻结契约），再谈 17 + 29。

---

# 第四轮（23:20–23:35）：page 聚合第一批落地 + 聊天框数据面 + 联调手册

## 十七、范围口径被用户改写：页面全保留

2026-11-29 23:27 用户定调：**页面全部保留**，"没有 API"是**设计未落地/前端未接线**，不是废弃理由。
生成器 `gen_m4c_scope.py` 已改语义：

| 旧分类 | 新分类 | 数量 |
|---|---|---|
| `CUT-演示`（建议裁） | `KEEP-待接线`（按设计意图补链路） | 84 |
| `REVIEW-无API`（待人定裁/补） | 并入 `KEEP-待接线` | — |
| `KEEP-待补` | 不变 | 254 |
| `KEEP-已通契约` | 不变 | 26 |

决策表 §6.1 同步改写：不再有"裁页面"选项；84 个待接线页当前对应 0 端点，
**接线后会新增端点需求**，所以接线顺序 = 端点补给顺序，必须同批排。

## 十八、本批真正实现的东西（7 页 15 端点，平台 page 路由 21 条）

| 页面 | 端点 | 语义 |
|---|---|---|
| 客诉措施 | `complaint-measures` GET/POST | 列表（keyword/status/分页）+ 创建（requestId 幂等） |
| 运输费用交接 | `freight-handoff` GET/POST | 列表 + 交接（业务四元组派生幂等键） |
| 能源共享 | `energy-sharing/shares` GET/POST | 列表 + 创建（status=shared） |
| 需求转订单 | `demand-conversion/list` GET、`/convert` POST | 逐条 CAS 迁移 CONVERTED，任一条冲突 → 409 且不写幂等 |
| 设备同步 | `device-sync/queue` GET、`/submit` POST | `{tasks,receipts}` 形状；duplicated 语义 |
| 现场观察 | `shop-observations` GET/POST | 列表（shopId/status/keyword）+ 创建（派生幂等键） |
| 协作会话 | `conversations` GET、`conversations/{}/messages` GET/POST | **聊天框数据面**：会话列表、消息流、发消息并落库 |

### 两处基础设施补强（不补就做不成）

1. **router 模式键**：page 表原只做 `pages.get(tnet)` 精确匹配，`conversations/{id}/messages`
   注册了也永远命中不到 → 补 `{}` 模式解析（`[^/]+`，最长优先），apiId 用**注册键**以便 handler 索引。
2. **server 传参**：page handlerInput 原只有 `{query, body}` → 补 `path` 与 `params`
   （按注册键与实际路径对位），handler 不再自己截字符串。

## 十九、修掉两个真实缺陷（都是"重跑才暴露"的那种）

| 缺陷 | 现象 | 根因 | 修法 |
|---|---|---|---|
| 测试污染 | e2e 登录 404 `TENANT_NOT_FOUND` | 我的新测试往共享测试库插 2 个 active 租户且不清；`resolveTenant` 无 tenantId 时要求"唯一 active 租户" | 测试 `afterAll` 自清租户；e2e 显式传 `tenantId` |
| e2e 清场不全 | 第二次跑 `duplicated=true`、消息数翻倍 | 新增 kind 没进清场清单（硬编码 5 个） | 抽 `E2E_KINDS` 常量，清场与断言共用 |

> 第二条是有价值的探测器：**e2e 必须能连续跑两次全绿**，不能跑第二次就红。

## 二十、验证

| 检查 | 结果 |
|---|---|
| `tsc --noEmit` | ✓ 0 |
| `vitest run` | ✓ **178 文件 / 1186 用例**（新增 25 条：批次 18 + 会话 7） |
| `e2e-m4.ts` | ✓ **31/31**，连续两次全绿 |
| 两个生成器自检 | ✓ 通过 |

## 二十一、新增交付文档

`tasknet/M4-云端联调手册.md`：环境启动 / 账号与多租户坑 / 三类入口选型 /
**21 条 page 端点全表 + curl 示例** / 请求响应约定 / 错误码 / 8 条排错手册 /
验收清单（四项缺一不算绿）/ **腾讯 IM 现状与三步接线方案** / 已知边界。

## 二十二、腾讯 IM 结论

**没接好，但现在有了数据面。**

| 层 | 现状 |
|---|---|
| 页面 | `W/collaborationConversationWorkspace` 已实现（会话列表 + 消息流 + 输入框） |
| 数据面 | 本次补齐：`conversations` + `conversations/{id}/messages`（真库、可幂等） |
| 桥接 | `im-client.ts` 依赖 `window.imBridge`，但 preload 只暴露 `window.mesDesktop` → 一调即 `BRIDGE_UNAVAILABLE` |
| 腾讯 IM SDK | 无依赖，未接入 |

三步走：① 站内消息先跑通（已完成，浏览器可直连）→ ② preload/主进程实现 `imBridge` →
③ 引入腾讯 IM SDK，做 `tenant/user ↔ IM account`、`conversation ↔ IM group`、
消息回写 `conversationMessage`（保持站内可查）。

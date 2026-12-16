task: N47
# FIN-05 成本核算与用途链 研究报告

- 检查项：N47（菜单11 · 来源：§7.1 菜单11）
- 左侧菜单：第 11 个菜单 · 资金与核销（路由：`costing` → `/page/costing`，组件 `CostingWorkspace`）
- 页段：FIN-05 ｜ 顶部业务链归属：finance/energy/correction
- 前置节点 / 后置节点：前置 FIN-03 资金与债务核销（N46）；后置 FIN-05 费用、报销与用途控制（N48，路由 `expenses`，菜单11 末卡）
- 检查日期：2026-12-15

## 0. 形态判定
- 形态：**办理/表单型 + 台账/明细型混合**（两页签：成本核算与发布 / 材料用途链；主区 5 步路线 + 五源检查 + 冻结版本列表 + 发布记录）
- 判断依据：本节点用途是「工单成本核算与发布」+「同一规范正耗用下的用途重归/撤回」——五源（材料/人工/能源/委外/制造费用）核齐后冻结一版、独立复核后发布，另处理材料用途链调整；不是统计页（另有 `#cost-monthly` 月度汇总只读链接）。

## ① 有没有数据表/数据
- 结论：**成本核算专表全 0（新系统从未算过一版成本），老库无成本核算类单据；历史成本只见「202407/202408 两期材料盘点金额」与人工工时汇总**
- 实查证据：E1、E2、E3（见 `## 证据`）：
  - `cost_calculation` **0**、`cost_calculation_context` **0**、`cost_source_allocation` **0**、`cost_publication_event` **0**、`cost_publication_scope` **0**、`material_use_cost_reallocation` **0**、`allocation_valuation_snapshot` 0、`inventory_valuation_entry` 0、`energy_usage_valuation` 0、`labor_correction_cost_impact` 0、`labor_correction_cost_handling_event` 0、`process_price_piece_surcharge` 0（12 张相关表全 0）
  - 老库 `records_data` 按 `%cost%`/`%cb%`/`%js%` 检索无成本核算类 kind（仅见结算单明细 `xsjsdnr` 16、`mjsyjl` 6,805 为模具使用记录，非成本）
  - 真实可用的**底数**（E3）：`page/cost-allocation-reality` → costCalculations 0 / contexts 0 / sourceAllocations 0 / publications 0 / reallocations 0 / **productionOrders 39,035 / ordersWithItem 9,870**；`page/cost-comparison-reality` → calculations 0 / contexts 0 / publications 0 / allocations 0 / periods 202408 lines 2,121 cents 1,045,866、202407 1,073 / 1,205,514；`page/cost-monthly` → labor records 4,577 / totalMinutes 77,466,129 / activeDays 95,486 / workers 839（source statWorkerMonthly）+ inputUnits 多单位耗用；`page/costHistory` → 2024-08 totalCents 1,045,866（note：材料成本=盘点明细 price×hssl，`clpdbnr` 只有 202407/202408 两期有数据；采购支出=cgsl×cgxj 按制单日期归属）

## ② 页面是否符合该形态
- 页面实际调用的端点：**0 个**（全页无 fetch）。页面是本地模型 `costModel.ts`（注释「Fixed synthetic examples, not a cost algorithm or command transport.」）：
  - `useWorkspaceState('fin05-costing-v2', initial)`；10 个场景 `scenarios`（complete/energy/opening/watermark/denominator/zero/closed/changed/masked）；5 源 `sources`（材料/人工/能源/委外/制造费用）；4 个身份 `cost.calculateDraft` / `cost.publishApproved` / `material.reassignUseCost` / `material.reverseUseCostReallocation`
  - 页面自标「**业务数据 · 无正式写入**」「工单（未取得）· 成本来源」「法人 A · 2026 年 10 月」「发布日 2026-10-26 09:30」；`CALC-2026-001`、`PUB-2026-1`、`USE-2026-1`、`CONTEXT-ROW-2026-1`、`SCOPE-ROW-2026-A-PO26` 等全本地生成；零分母 `undefined_zero_denominator` 写死；「完整总额 未取得」
  - 页面自述覆盖边界：「4准确身份…未覆盖：真实算法/权限/DocRef正文/锁事务、全政策/多币/联副分摊、全部来源修复、旧无桥来源提交、实际耗用冲销、六端运行许可。FIN06期间和FIN07费用另属工作区；本稿不表示全部财务端面完成。」
- **真端点存在未接**：读 `page/cost-allocation-reality`、`page/cost-comparison-reality`、`page/cost-monthly`、`page/costHistory`；写 `cost/calculateDraft`（GET，需 `projectCode`，当前按出库部门 `ckbmdm` 归属，因老库无项目字段）、`cost/calculateDraft/confirm`（POST，写 `costAllocationConfirm`）；均不在本页调用。
- 是否符合：**不符合（有端面错位 + 状态链断）**——办理面设计很细（五源、期初、冻结/发布分离、用途链守恒、缺源预览），但为纯本地模型；真底数只在 4 个只读端点里，成本核算写端点未被页面接。
- 若「无数据」：先回答为什么没数据，链路逐层：
  1. 页面 → 0 请求，本地 costModel；
  2. 服务端 → 成本核算相关写端点仅有 `cost/calculateDraft`（GET）/`confirm`（POST，写 `costAllocationConfirm`）；无五源/冻结/发布/用途重归写端点；
  3. 新库 → 12 张 cost 表全 0，从未算过一版；
  4. 老库 → 无成本核算类 kind；历史只读可看 202407/202408 两期材料盘点金额（104.59 万 / 120.55 万）与人工工时 4,577 条 7,746.6 万分钟；
  5. 结论：新系统成本核算从未跑过，页面为本地演练；老库只有部分底数。

## ③ 前序→本节点状态衔接
- 上一节点：FIN-03 资金与债务核销（N46，`finance`）
- 上一节点结束态（状态字段/关联 id）：N46 已查明页面 0 请求、`credit_offset`/`debt_valuation_*` 0、payment/use_scope 0、无核销写端点，页面为本地合成。
- 本节点能否读到：**不能**——本页五源金额来自 `sources` 常量（`materials` 等值为 null/占位或场景值），不读真实工单/领料/报工/能源/委外/制造费用表；`cost_source_allocation` 0、`production_order` 39,035（可读但本页未读）；页面「工单（未取得）」正是如实标注。上游实际底数存在：工单 39,035、有物料工单 9,870、工时 77,466,129 分钟（839 人）、库存余额 1 占位、能源计量 1 占位（N26）。

## ④ 本节点→后节点结束态
- 下一节点：FIN-05 费用、报销与用途控制（N48，路由 `expenses`）；另有报表/期间（N42 FIN-06）
- 本节点办完应产出的可移交状态：按页面 5 步——① 核工单与政策（法人、期间、成本币、真实分母、WIP 规则）；② 五源与期初（材料/人工/能源/委外/制造费用 + 期初在制）；③ 冻结一版（`CALC` + context + 输入 + 结果，缺源只产生 preview 无计算 ID）；④ 独立复核后**发布**（核独立批准、当前 head（CAS）、经济预算、期间）；⑤ 交报表与期间岗（RPT-017/RPT-020 读同一冻结版）。用途链：`material.reassignUseCost` / `material.reverseUseCostReallocation`，只调报工记录用途、不改物量与金额。
- 现在是否有可读结束态：**无**——`cost_calculation`/`cost_calculation_context`/`cost_publication_event`/`cost_publication_scope`/`material_use_cost_reallocation` 全 0；页面 `CALC-2026-001`/`PUB-2026-1` 只在本地 state。

## ⑤ 定性 + 方案
- 定性：**有端面错位 + 状态链断**（页面 0 请求、纯本地合成；成本 12 表全 0；老库无成本核算源）
- 方案（只写方案，不改代码、不写库）：
  1. **接真实底数口径**（作用：让页面看到真工单与历史成本）：接 `page/cost-allocation-reality`（工单 39,035 / 有物料 9,870，前 N 条样本）、`page/cost-comparison-reality`（202408/202407 盘点金额）、`page/cost-monthly`（人工 4,577 / 77,466,129 分钟 / 839 人）、`page/costHistory`；成本核算页头显示「成本核算 0 版，可核算工单 39,035（有物料 9,870）」。成本 0.5–1 人日；验证：页面数字与 4 端点一致。
  2. **五源取数口径先定**（作用：五源从哪来是核算前提）：材料（领料/库存估值：`inventory_balance` 1 占位、`material_lot` 6,413、领料需求 4,328）、人工（`labor_entry` 455,534 / cost-monthly 工时 4,577 条表）、能源（N26/27 全 0 未建）、委外（N40 老库回收 1,985 / 成本 156 组 9,106,795.3）、制造费用/模具（N22 使用记录等）；五源中至少能源/委外新表为空，需业务给口径与表。成本 1–2 人日（口径）+ 后续建表。
  3. **接已有写端点 + 建成本核算主流程**（作用：让 `calculateDraft`/`publish` 落库）：服务端已有 `cost/calculateDraft`（GET 草稿，按出库部门 `ckbmdm` 归属，因老库无项目字段）/`cost/calculateDraft/confirm`（POST，写 `costAllocationConfirm`——语义是「费用归属草稿确认」不是本页的完整五源成本计算）；需明确是否沿用该口径，或按 12 张 cost 表建五源/冻结/发布/用途重归写端点（`cost_calculation`/`cost_calculation_context`/`cost_source_allocation`/`cost_publication_event`/`cost_publication_scope`/`material_use_cost_reallocation`）。成本 3–5 人日；验证：一版冻结后 `cost_calculation` 有行、发布写 `cost_publication_event` 并带 scope 版本。
  4. **用途链先并入报工模型**：报工 `production_report` 290,635 全 draft（N18），用途链需要真实报工记录；先等 N18 报工落库后再建 `material_use_cost_reallocation`。成本 1 人日；验证：用途重归后原耗用守恒（100 kg 不变）。
  5. **合成案例隔离**（作用：`CALC-2026-*`/`PUB-*`/`USE-*` 本地编号仍是主区）：接入真端点前标注对照；完后清空。成本 0.5 人日；验证：无真数据时只显示空态+「成本核算 0 版」。
- 待用户决策（已登记 Q0，D-54）：
  - 成本核算是否需要五源齐备后才能冻结/发布；五源各自的真实来源表与口径（材料耗用/人工工时/能源估值/委外费用/制造费用）由谁给。
  - 老库 `cost/calculateDraft` 按出库部门 `ckbmdm` 归属（无项目维度）是否可接受为成本对象，还是先补「项目-领料」映射。
  - 分母规则（RULE-D7 有效产出 1,000 kg / 零分母）与 WIP 规则来源。
  - 12 张 cost 表主流程写端点由谁排期；是否与 FIN-06 期间结账联动。
  - 用途链重归/撤回的岗位、时限与审批；四身份之外是否补动作。
  - 202407/202408 两期历史成本（盘点金额）是否要正式进入成本核算版本。

## 6. 协同设计思考（Q1–Q4）
> 原则：老库没有协同，但按新系统设计能力，当前任务在链路里是否应走到不同协同步骤？按新系统设计组织现有业务，不机械搬老库数据。
- Q1 本节点是否必须走协同：**是**。依据：① 真实未完成量——39,035 张工单（有物料 9,870）尚无任何成本版本（12 表全 0），4,577 条工时待归属；② 天然跨岗：页面 5 步路线「成本会计（核工单与政策）→ 五源责任岗（材料/人工/能源/委外/制造费用，缺证交原岗补）→ 成本岗（冻结）→ 独立复核后发布 → 报表现任/期间岗」；另有用途链「原事件/目标持有人份额」「反向不得超原余量」——都需跨岗确认；③ 现有表表达不了：12 张 cost 表全 0，无批准/待办/时限字段，`cost_publication_event` 无发布记录。
- Q2 若需要，协同怎么建模：
  - 发起：成本岗选工单/期间/原因发起「冻结一版计算」（缺源只生成 preview）。
  - 承接：五源责任岗（材料→仓储/成本岗；人工→劳动归属/成本岗；能源→能源岗；委外→委外/成本岗；制造费用→费用/成本岗）、独立复核岗（发布前批准）、报表岗/期间岗（消费冻结版）。
  - 前置：五源与期初齐备、真实分母（有效产出/单位转换）、期间 open、当前 head 已知（CAS）、经济预算。
  - 时限：**无真源不编**，登记 D-54。
  - 证据：冻结版（`CALC` + context + 输入 + 结果 + digest）、独立批准绑定、发布记录（`PUB` + scope 版本 + previous）；用途链事件（`USE` 正/反向，金额待独立估值）。
  - 关闭：发布后成本版本只读；来源变更需新计算不覆盖原版；期间关闭后不得发布/用途调整（scenario closed）。
- Q3 与协同 / 交接 / 消息 / 待办的关系：
  - 待办：成本岗待核算、五源岗待补证、复核岗待批准、报表岗待读。
  - 协同：五源补证（缺材料/人工/能源/委外/制造费用时向原岗要）、独立复核发布、用途重归需当前持有人份额与原事件余量。
  - 交接：五源数据 → 成本冻结版 → 发布版 → 报表/期间岗；成本 → 能源分摊（N27）/委外成本（N40）/人工（N18）/库存估值 → 总账。
  - 消息：缺证催办、冻结/发布通知、来源变更需重算通知。
  - 边界：成本核算不付款、不生成新库存/新报工；用途调整只改成本归属于报工记录，不改物量与金额；产出 good 不自动质量放行。
- Q4 与腾讯 IM 群关系：建议**只推通知**（待补五源、待复核发布、期间关闭不能重算）到成本/财务群，不在群内批准发布；群内可认领补证，**不需要回执**（凭据是冻结版与发布记录）。页面无 IM 代码（仅 `AiWorkspaceReview` 辅助核对，不落库）。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**（办理/明细型——五源来源明细、核算版本列表、发布记录、用途链历史）
- 实际是否有数据列表：**无真列表**——「成本来源明细」表是本地 `sources` 常量（材料/人工/能源/委外/制造费用值为 null 或场景值）；「核算版本与当前发布」来自本地 `s.versions`（初始空）；用途链事件本地；真端点未接
- 列表入口/位置：`cost-review`「成本来源明细」表；`cost-toolbar` 两个页签（成本核算与发布 / 材料用途链）；`cost-detail` 下钻面板；`cost-monthly` 月度汇总只读链接
- 数据来源端点：
  - 页面实际调用：**无（0 fetch）**
  - 已存在未接：`page/cost-allocation-reality`、`page/cost-comparison-reality`、`page/cost-monthly`、`page/costHistory`、`cost/calculateDraft`（GET）、`cost/calculateDraft/confirm`（POST）
  - 无五源/冻结/发布/用途重归写端点
- 真实数据探查（E1–E3）：
  - DB 12 表全 0（cost_calculation / context / source_allocation / publication_event / publication_scope / material_use_cost_reallocation / allocation_valuation_snapshot / inventory_valuation_entry / energy_usage_valuation / labor_correction_cost_* / process_price_piece_surcharge）
  - `cost-allocation-reality`：costCalculations 0 / contexts 0 / sourceAllocations 0 / publications 0 / reallocations 0 / productionOrders 39,035 / ordersWithItem 9,870；orders 样本 2026111001 XD-01-0368 F3内管 389.000000 draft
  - `cost-comparison-reality`：calculations 0 / contexts 0 / publications 0 / allocations 0；periods 202408 lines 2,121 cents 1,045,866；202407 1,073 / 1,205,514
  - `cost-monthly`：labor records 4,577 / totalMinutes 77,466,129 / activeDays 95,486 / workers 839 / source statWorkerMonthly；inputUnits 双 75,747 / kg 7,426,316.73 / 支 69,986 / 只 577,807 …
  - `costHistory`：2024-08 totalCents 1,045,866（材料盘点 2,121 行）；note「材料成本=盘点明细 price×hssl（clpdbnr 只有 202407/202408 两期有数据）；采购支出=cgsl×cgxj 按制单日期年月归属」
  - `cost/calculateDraft` 无 projectCode 报 INVALID_PROJECT_CODE；`cost/calculateDraft/confirm` 写 kind `costAllocationConfirm`
  - 页面 4 身份与 10 场景、`CALC-2026-*` 本地模板
- 是否有行内点选/详情入口：有（五源行、版本行、`cost-detail` 面板的 source/preview/head/approval/frozen/budget/chain/basis/coverage/step），全部本地状态
- 若「应有而无」或「有端面无数据」：属「有端面无数据」——先回答为什么没数据：**页面 0 请求 + 12 张成本表全 0 + 老库无成本核算源 + 无主流程写端点**；缺口方案见 `⑤` 第 1–4 步。

## 证据
```text
$ grep -n "'/page/costing'" -A 3 client/renderer/src/routes/domains.tsx
1044:    path: '/page/costing',
1045:    title: '成本核算与用途链',
1046:    render: () => <CostingWorkspace />,

$ grep -rn "fetch(\|api/tnet" client/renderer/src/pages/d/costingVisual
（无任何 fetch / api 调用）
页面： «FIN-05 · 成本会计协作» «业务数据 · 无正式写入» «工单（未取得）· 成本来源» «法人 A · 2026 年 10 月» «发布日 / 生效时点 2026-10-26 / 09:30（UTC+08）»
costModel.ts 注释：Fixed synthetic examples, not a cost algorithm or command transport.
identities: cost.calculateDraft / cost.publishApproved / material.reassignUseCost / material.reverseUseCostReallocation
覆盖边界：未覆盖 真实算法/权限/DocRef正文/锁事务、全政策/多币/联副分摊…FIN06期间和FIN07费用另属工作区

$ psql ... 12 张表行数（cost_% 等）
allocation_valuation_snapshot|0  cost_calculation|0  cost_calculation_context|0  cost_publication_event|0  cost_publication_scope|0  cost_source_allocation|0
energy_usage_valuation|0  inventory_valuation_entry|0  labor_correction_cost_handling_event|0  labor_correction_cost_impact|0  material_use_cost_reallocation|0  process_price_piece_surcharge|0

$ curl -s "/api/tnet/page/cost-allocation-reality"
summary {"costCalculations":0,"costContexts":0,"sourceAllocations":0,"publications":0,"reallocations":0,"productionOrders":39035,"ordersWithItem":9870}
orders sample {"orderNo":"2026111001","itemCode":"XD-01-0368","itemName":"F3内管","plannedQty":"389.000000","status":"draft"}
$ curl -s "/api/tnet/page/cost-comparison-reality"
summary {"calculations":0,"contexts":0,"publications":0,"allocations":0}；periods 202408 lines 2121 cents 1045866；202407 1073 / 1205514
$ curl -s "/api/tnet/page/cost-monthly"
labor {"records":4577,"totalMinutes":77466129,"activeDays":95486,"workers":839,"source":"statWorkerMonthly"}；inputUnits 双 75747 / kg 7426316.73 …
$ curl -s "/api/tnet/page/costHistory?pageSize=1"
period 2024-08 summary {"totalCents":1045866,"currency":"CNY","itemCount":1}；note 材料成本=盘点明细 price×hssl（clpdbnr 仅 202407/202408 两期有数据）…
$ curl -s "/api/tnet/cost/calculateDraft" → INVALID_PROJECT_CODE 缺少 projectCode（p1-gap.page.ts：按出库部门 ckbmdm 归属，老库无项目字段）
$ cloud/server/src/page/p1-gap.page.ts: cost/calculateDraft(GET) / cost/calculateDraft/confirm(POST, KIND_COST_ALLOC_CONFIRM='costAllocationConfirm')
```

> 纪律：**红线——不准改动代码，只能写文档**（只读探针，不改源码、不写库）；每个数字可复核；没查到的写「未核实 + 核实命令」。

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：成本五源（材料/人工/能源/委外/制造费用）归集到成本对象并发布，用途链并入报工模型。
- **为什么这样设计**：五源须各有真实来源与分母政策，无源不得估（11 §5）。
- **对业务的强化与提升**：真读端点可接；报工 production_report 290,635 为人工源候选（全 draft）。
- **边界与约束**：成本 12 表全 0；老库无成本核算源；合成 CALC-/PUB-/USE- 隔离。
- **旧系统痛点 → 本设计回应**：旧页 0 请求纯合成、成本 12 表全 0、老库无成本核算源；新设计先接真底数（工单 39,035 / 有物料 9,870、历史两期成本对照），五源口径与用途链定了再建主流程写端点。
- **设计依据**：`11-财务资金成本业务费与套保岗位.md` §5；`501-U21` 成本五源契约。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`/page/cost-allocation-reality`；`cost_*` 12 表 0；`production_report` 290,635 全 draft；`inventory_balance` 1。
- **审查结论与补强**：方案成立。补强：五源口径先业务定；成本发布只读已确认报工（draft 不当已确认产能）；合成案例隔离。
- **Q0 建议 ★最佳复核**：D-54 维持 ★A（页头接 4 读端点；五源口径业务定后建 cost 主流程写端点或沿用 calculateDraft/confirm；用途链等 N18）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 28px / 字号 30px / 行高 2；surface 8 块、说明 22 处、无 fetch。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：属「有端面无数据」——先回答为什么没数据：页面 0 请求 + 12 张成本表全 0 + 老库无成本核算源 + 无主流程写端点；缺口方案见 ⑤ 第 1–4 步。（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：有页签/步骤块但无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：前置 FIN-03 资金与债务核销（N46）；后置 FIN-05 费用、报销与用途控制（N48，路由 expenses，菜单11 末卡）；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：补成本 12 表/写端点；顶部「用途链 → 成本归集 → 分摊 → 核算」节点条；本地 costModel 停用，页面改左对象右成本表。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 1 批已出）**：`04-执行记录/线框图-N47-成本核算与用途链-紧凑版-20261216.html`（三页签可切换，样例数据评审用；索引 `04-执行记录/线框图索引-20261216.html`）。

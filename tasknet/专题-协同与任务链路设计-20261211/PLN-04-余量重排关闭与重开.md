task: N16
# PLN-04 余量重排、关闭与重开 研究报告

> 【2026-12-16 01:35 审核维护】本文 §①–§⑦ 与证据块是 2026-12-15 研究时点记录；12-15~16 排程台迭代后的现状、方案修订与只读证据见文末「2026-12-16 审核维护」及 `00-审核维护-技术方案-20261216.md`（本轮只改文档，未改代码/未写库）。

- 检查项：N16（菜单04 · 计划与排程 · 来源：§7.1 菜单04）
- 左侧菜单：第 4 个菜单 · 计划与排程（路由：`production-remainder`）
- 页段：PLN-04 ｜ 顶部业务链归属：planning（main/planning 计划与排程域）
- 前置节点 / 后置节点：PLN-03 派工分解与资源材料承诺（`dispatch-commitments`，N15） / SHOP-01 现场执行与占用（`production`，N17）
- 检查日期：2026-12-15

**开工三段备案（R11）**：形态预判＝办理/表单型（余量处理工作区：捕获当时状态记录 → 重排 / 关闭 / 重开，附页头真实待排余量统计）；只读探针清单＝`production-remainder` 路由与页面组件 → `/api/tnet/production-remainder`、`/api/tnet/page/production-remainder-reality` → `schedule_*`/`schedule_reopen*` 表与 `records_data` kind 真实行数 → 页面是否仍渲染本地合成案例；成本＝1 卡、一次只读探针 + 一份报告。

## 0. 形态判定
- 形态：办理/表单型（主）+ 看板/统计型（页头真实待排余量）
- 判断依据：该节点能力是「对原派工未发生余量做四类办理：登记当时状态记录 / 重排原余量 / 关闭原余量 / 从原关闭恢复新意图」，页头展示老库全库待排余量统计。不是普通台账。

## ① 有没有数据表/数据
- 结论：**有余量处理表结构但全部 0 行**；有老库真实「待排余量」聚合（11,149 组）可作页头基线。
- 实查证据：E1、E2、E3：
  - 真实表名（`information_schema` 确认存在）：`schedule_assignment` / `schedule_change` / `schedule_closure` / `schedule_action_snapshot` / `schedule_candidate_assignment` / `schedule_booking_disposition` / `schedule_remaining_balance` / `schedule_reopen` / `schedule_reopen_line` / `schedule_input_reopen`；无 `production_order_remainder` 表（查询报 relation does not exist，不猜）。
  - 行数：上述 10 张表**全部 0 行**；`records_data` 中 `kind ilike '%remainder%' / '%remain%' / '%reopen%'` **0 行**。
  - 老库可读数据：`records_data` kind=`legacy.full.khddnr`（19,959 行）按 `wfddbh` 聚合 → **11,149 组**待排余量；summary：`orders=11,149`、`plannedQty=6,924,064 kg`、`finishedQty=0`、`remainderQty=6,924,064`、`notStarted=11,097`、`planZero=52`、`done=0`、`partial=0`；样本 `2026111001 / XD-01-0368 / 0102 / 261 kg / 261 / NOT_STARTED`。
  - **关键数据缺陷**（后端 note 明说）：`khddnr.finishsl`（完工数）19,959 行全为空 → 已完量恒为 0、余量恒等于计划量；这是源数据缺列，不是真的没完工，页面不得据此判断生产进度。

## ② 页面是否符合该形态
- 页面实际调用的端点：
  - `GET /api/tnet/production-remainder` → total **11,149**，返回键是 `rows`（不是 items），带全库 `summary` 与 `note` 口径；页面 `useRemainderBacklog` 已在页头展示。
  - `GET /api/tnet/page/production-remainder-reality` → `available=false`，`reason`：「现有数据没有已派工作业：schedule_assignment 0 行、schedule_change 0、schedule_closure 0、schedule_action_snapshot 0、schedule_candidate_assignment 0、schedule_booking_disposition 0 —— 没有原作业就没有可处理余量。」；`note`：「余量处理需要『原派工 → 完成归属 → 原关闭/移出 → 预约与材料』四段原件；现有数据这一段全空，本页不预置任何本地余量案例，也不按写死的计划量推算余量。」
  - 页面还渲染 `RemainderRealNote`（顶部真实余量处理底数说明）与 `realBacklog`（11,149 条 / 全库余量）说明。
- 是否符合：**部分符合**。页头真实底数与口径已接真端点、按实展示；但**主办理工作区仍由 `remainderFixtures.ts` 的合成案例（29 个 `DRILL-*` 任务，含「挤压机一号」「20支」「DRILL-OLD-RELEASE-*」等合成值）驱动**：`remainderModel.initialRemainderState()` 用 `tasks.map(t=>fixture(t))` 生成 cases，`remainderFixtures.ts` 的 `const defs=[...]` 约 29 项仍可读、未被清空或被 reality 拦截。这与页头文案「本页不预置任何本地余量案例」不一致（页面仍渲染合成案例工作区）。另有 `remainderRecords.ts.bak-f16` 已在盘（2,258 处 DRILL 死数据被隔离改名）。
- 页面能力（4 个页签 + 4 类动作）：`task`（余量办理表单：业务日期/原因/数量，重排/关闭/重开）、`resources`（实际占用、未来预约和材料分责）、`intents`（原关闭额度与新意图分别核对）、`history`（本步结果与后继责任）；动作标签 `capture/change/close/reopen`，岗位 `planner/executor/manager/reader`（只留岗位名，不带真人名）。
- 若「无数据」：**为什么没数据**：页面 → `production-remainder-reality` → 服务端查 6 张派工/余量处理表 → 全 0 行（`schedule_assignment` 等从未被上游写入）→ 上游 PLN-02 排程草案 0、PLN-03 派工任务 0（N15 结论）。**不是页面没接，是「没有原派工作业 → 没有可处理余量」**。

## ③ 前序→本节点状态衔接
- 上一节点：PLN-03 派工分解与资源材料承诺（N15）
- 上一节点结束态：已批准排程方案 → 结构化派工任务（`dispatch_order`/`dispatch_item`）+ 任务资源/材料分量 + 资源预约/材料预留 + 现场开工前提核验；当前全部为 0。
- 本节点能否读到：**不能（断点）**。`production-remainder-reality` 的 `available=false`，`schedule_assignment` 0 行；本节点需要的「原派工（`schedule_assignment`）→ 完成归属 → 原关闭/移出 → 预约与材料」四段原件全空，证据 E2、E3。

## ④ 本节点→后节点结束态
- 下一节点：SHOP-01 现场执行与占用（N17，`production`）
- 本节点办完应产出的可移交状态：原作业的余量处理结果——重排 → 新派工（`schedule_change` 关联新 `schedule_assignment`）；关闭 → 原关闭额度（`schedule_closure`）；重开 → 新恢复意图（`schedule_reopen` / `schedule_reopen_line`）；配套 `schedule_action_snapshot`（当时状态记录 + 摘要）与 `schedule_remaining_balance`（可处理余量投影）。下游现场执行读新的可执行派工/余量状态。
- 现在是否有可读结束态：**无**。相关表全 0；页面提交只走本地 reducer（`useWorkspaceReducer('pln04-production-remainder', ...)`），`submit()` 只算 SHA-256 摘要并置本地面板，无服务端写入调用（页面除 reality/backlog 两个 GET 外无写接口）。

## ⑤ 定性 + 方案
- 定性：**状态链断**（有完整余量处理表结构与 4 动作页面能力、有老库 11,149 组待排余量基线，但原派工作业为 0 → 无可处理余量；同时主办理区残留 29 个本地合成 `DRILL-*` 案例，与页头「不预置本地案例」文案不符）。
- 方案（只写文档，不改代码）：
  1. **保留页头真实基线**：`production-remainder` 的 11,149 组 / 全库 summary 已接真端点；必须在页面持续标明「`finishsl` 全空 → 已完量恒 0、余量=计划量，不得据此判断生产进度」。作用：口径不失真。成本 0。验证：`GET /api/tnet/production-remainder?pageSize=1` 实返 summary。
  2. **清理/隔离主办理区本地合成案例（待另立卡）**：像 N15 的 `emptyCase` 那样让 `defs/tasks` 在无真作业时为空集，或把 `remainderFixtures` 29 个 `DRILL-*` 案例隔离；页面只按 `reality.available` 决定是否渲染办理区。作用：消除「文案说不预置、页面仍渲染 DRILL 案例」的矛盾。成本：需改前端（本轮红线不做，登记方案与 Q0）。
  3. **打通上游**（依赖 N12→N14→N15）：先有已发布生产单与排程草案 → approved 派工任务写 `dispatch_order`/`schedule_assignment`；再让本页读真 `schedule_assignment` 做余量重排/关闭/重开。作用：本页有可办对象。成本：cross-card，另立。
  4. **本页办理落库**：`submit()` 从本地 reducer 改为调用服务端余量处理端点，写 `schedule_action_snapshot` / `schedule_change` / `schedule_closure` / `schedule_reopen` / `schedule_remaining_balance`，并做岗位校验与状态机（捕获→重排/关闭/重开；重开指向原关闭额度）。成本：另立卡。验证：上述表行数从 0 变 >0，且 `production-remainder-reality.available` 翻 true。
  5. **数据修复**：`khddnr.finishsl` 全空需补真源（老库完工/报工归属），否则余量恒等于计划量，重排/关闭会把已完工量当余量重复承诺。作用：修余量口径。成本：需业务确认源表（`labor_entry` 455,534 / `legacy.full.produceFinishDetails` 307,199 可作核查源）。
- 待用户决策：写入 `Q0-待用户决策.md`（D-23）：余量四动作的责任岗位/审批/时限（页面只有 4 岗位名，无时限真源）；`khddnr.finishsl` 缺列如何补（用 `labor_entry` 还是 `produceFinishDetails` 归属）；主办理区 29 个本地 `DRILL-*` 案例是否按 N15 方式清空为空集。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是**。依据：余量重排/关闭/重开要计划（planner）、排程执行（executor）、余量责任岗（manager）三岗之间交接与复核，且涉及资源占用/材料分责/原关闭额度对账——页面本身就有「跨岗/后继责任」与「4 岗位切换」；当前未完成单据 0，但链路设计上必须卡在岗位间（「谁批、谁核、谁恢复」现有单据表表达不了）。
- Q2 若需要，协同怎么建模：发起＝余量责任岗（manager）或计划编制岗（planner）按当前作业发起；承接＝排程执行岗（executor）负责重排到新派工、计划岗负责关闭/重开额度；前置＝原派工（`schedule_assignment`）存在 + 完成归属齐备 + 原关闭/移出原件；时限＝无真源，不编，登记 Q0；证据＝`schedule_action_snapshot`（当时状态记录 + SHA-256 摘要）与 `schedule_remaining_balance` 投影；关闭＝重排生成新派工/关闭生成原关闭额度/重开生成新意图，且岗位校验通过。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本节点产生**交接**（后继责任：谁接手新余量/关闭额度）与**待办**（待重排/待批准/待恢复）；不直接产生消息，由待办触发。边界：余量处理记录是业务实体（落库），交接是责任转交记录，待办是给责任岗的可见待办。
- Q4 与腾讯 IM 群关系：**是**。余量重排/关闭/重开结果需推送给对应计划班组群，作为**群内可认领/确认通知**（责任人确认 → 回执落 `schedule_action_snapshot` 或事件表）；是否强制回执待用户定（Q0）。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**（办理/表单型：待排余量明细表 + 4 类动作列表 + 4 个页签；页头真实统计）。
- 实际是否有数据列表：**有（页头真实 11,149 条统计 + 主区本地合成案例表）**。页头 `realBacklog` 展示「现有数据现有 11,149 组待排余量，全库计划 6,924,064 kg、已完 0、余量 6,924,064 kg、未开工 11,097、计划为 0 52」；`RemainderRealNote` 展示「现有数据没有已派工作业（6 张表全 0）—— 没有原作业就没有可处理余量」；主区明细表当前显示的是合成 `DRILL` 案例（计划/已完成/可处理余量多为「未取得」）。
- 列表入口/位置：页头统计 `#remain-review` / `realBacklog`；主区 `remain-review` 明细表（「挤压工序余量」表：生产工序/原计划/已完成/可处理余量/本次数量/状态）；`task`/`resources`/`intents`/`history` 4 个页签。
- 数据来源端点：`GET /api/tnet/production-remainder`（页面调用，11,149）、`GET /api/tnet/page/production-remainder-reality`（页面调用，available=false）。办理动作当前**无写端点调用**（本地 reducer）。
- 真实数据探查：`legacy.full.khddnr` 19,959 行 → 按 `wfddbh` 聚合 11,149 组；`schedule_*` 10 张表全 0；`records_data` 余量相关 kind 0 行；证据 E1–E4。
- 是否有行内点选/详情入口：有设计：明细行「生产工序」按钮 → `setPanel('source')` 打开原记录抽屉；动作 `t` 可切换（关闭/重排/重开等），任务列表 `tasks` 可选；详情抽屉 `Drawer` 支持原始身份字段展开。当前无真行可点。
- 若「应有而无」或「有端面无数据」：**为什么没数据**：`production-remainder-reality` 查 6 张余量处理表全 0 → 上游 PLN-03 派工任务 0（N15）→ 无原派工作业；且 `khddnr.finishsl` 全空导致余量恒等计划量（源数据缺列）。**缺口方案**：按 §⑤ 步骤 3–5 先通上游与补 `finishsl` 真源，再接本页写端点；主区合成案例按步骤 2 隔离。只写文档，不改代码。

## 证据
```text
$ curl -s "http://localhost:8080/api/tnet/production-remainder?pageSize=1"
total 11149
summary: orders=11149, plannedQty=6924064, finishedQty=0, remainderQty=6924064,
  done=0, partial=0, notStarted=11097, planZero=52, unit=kg
dataNote: 现有数据 khddnr.finishsl（完工数）19,959 行全为空 → 已完量恒为 0、余量等于计划量。
  这是源数据缺列，不是真的没完工；页面不得据此判断生产进度。
row0: 2026111001 / XD-01-0368 / 0102 / 261 / 261 / NOT_STARTED

$ curl -s "http://localhost:8080/api/tnet/page/production-remainder-reality"
available=false
summary: assignments=0, changes=0, closures=0, snapshots=0, candidates=0, dispositions=0
reason: 现有数据没有已派工作业：schedule_assignment 0 行、schedule_change 0、schedule_closure 0、
  schedule_action_snapshot 0、schedule_candidate_assignment 0、schedule_booking_disposition 0
  —— 没有原作业就没有可处理余量。

$ psql mes_shard_01 -Atc "select 'schedule_assignment',count(*) ... schedule_input_reopen"
schedule_assignment 0 / schedule_change 0 / schedule_closure 0 / schedule_action_snapshot 0 /
schedule_candidate_assignment 0 / schedule_booking_disposition 0 / schedule_remaining_balance 0 /
schedule_reopen 0 / schedule_reopen_line 0 / schedule_input_reopen 0
（另：production_order_remainder 表不存在；records_data 余量相关 kind 0 行）

$ grep -n "fetch(" client/renderer/src/pages/d/productionRemainderVisual/ProductionRemainderWorkspace.tsx
仅 GET /api/tnet/page/production-remainder-reality 与 useRemainderBacklog 的 GET /api/tnet/production-remainder；
submit() 只做本地 reducer + SHA-256 摘要，无服务端写调用。

$ grep -n "const defs=" client/renderer/src/pages/d/productionRemainderVisual/remainderFixtures.ts
const defs=[['close',...],['capture',...],... 约 29 项 —— 仍生成 DRILL-* 合成案例；
model: initialRemainderState() 用 tasks.map(t=>fixture(t)) 生成 cases。
```


## 2026-12-16 01:35 审核维护修订（对 01:10 状态更新的核实与补正）

- **复核**：`production-remainder` 基线仍 11,149 组 / plannedQty 6,924,064 / finishedQty 0（`khddnr.finishsl` 全空）；`schedule_assignment`/`schedule_change`/`schedule_closure`/`schedule_action_snapshot`/`schedule_candidate_assignment`/`schedule_booking_disposition` 仍全 0；`production-remainder-reality` 仍 available=false。定性「状态链断」与本页「无原派工作业」断点未变。
- **与 N15 的关系**：N15 侧的 `publish` 只写排程快照（`schedulePlanRelease`），不产生 `schedule_assignment`；因此本页 §⑤方案第 1–5 步仍全部待做（先通上游派工再落余量处理表）。审核报告「approved→dispatched+派工任务未接通」缺陷（P0-1）解除前，本页无可办真数据。

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：对已派工作业未完成余量做捕获/重排/关闭/重开，重开引用原关闭额度，防止重复承诺。
- **为什么这样设计**：余量=真实计划量−已确认完工量；关闭处理未交量，重开有界并保留原关闭记录（03 §5）。
- **对业务的强化与提升**：11,149 组余量可见；关闭/重开可追；已发生报告不被删除。
- **边界与约束**：`khddnr.finishsl` 全空不得据此判断进度；老库字段不回写；本地 29 个 DRILL 案例隔离。
- **旧系统痛点 → 本设计回应**：production-remainder 11,149 组、finishedQty 0、余量 6 表 0、29 项本地 DRILL；旧页以 0 完工量/本地样例演示；新设计完工量以 N18 新报工确认为准、labor_entry 只作核对源不回写老库、关闭/重开有界并保留原关闭记录。
- **设计依据**：`06-计划排程生产执行与车间岗位.md` §3；`03-端到端业务链与统一动作契约.md` §5。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`production-remainder` 11,149 组、plannedQty 6,924,064、finishedQty 0；余量 6 表全 0；`remainderFixtures` 29 项仍在。
- **审查结论与补强**：方案成立；补强：完工量以 N18 新报工确认后的数据为准，`labor_entry` 455,534 / `produceFinishDetails` 307,199 只作核对源不回写老库；占位与合成案例隔离不删历史。
- **Q0 建议 ★最佳复核**：D-23 补充：finishsl 不从老库回写，只以新报工确认为源并与老库核对；岗位 manager/planner/executor 校验；主区空集隔离。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 24px / 字号 29px / 行高 1.7；surface 6 块、说明 8 处、fetch 2。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：为什么没数据：production-remainder-reality 查 6 张余量处理表全 0 → 上游 PLN-03 派工任务 0（N15）→ 无原派工作业；且 （详见本报告 §⑤/§⑦）。
  - C 节点定位不清：有页签/步骤块但无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：PLN-03 派工分解与资源材料承诺（dispatch-commitments，N15） / SHOP-01 现场执行与占用（production，N17）；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：清 29 处 DRILL 合成案例；顶部「余量发现 → 重排 → 关闭 → 重开」节点条；余量处理 4 动作接真表/端点；说明收进抽屉。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 2 批已出）**：`04-执行记录/线框图-N16-余量重排关闭与重开-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

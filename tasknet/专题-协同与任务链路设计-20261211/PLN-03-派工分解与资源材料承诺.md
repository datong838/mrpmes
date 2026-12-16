task: N15
# PLN-03 派工分解与资源材料承诺 研究报告

> 【2026-12-16 01:35 审核维护】本文 §①–§⑦ 与证据块是 2026-12-15 研究时点记录；12-15~16 排程台迭代后的现状、方案修订与只读证据见文末「2026-12-16 审核维护」及 `00-审核维护-技术方案-20261216.md`（本轮只改文档，未改代码/未写库）。

- 检查项：N15（菜单04 · 计划与排程 · 来源：§7.1 菜单04）
- 左侧菜单：第 4 个菜单 · 计划与排程（路由：`dispatch-commitments`）
- 页段：PLN-03 ｜ 顶部业务链归属：planning（main/planning 计划与排程域）
- 前置节点 / 后置节点：PLN-02 冻结仿真与排程（`planning`，N14） / PLN-04 余量重排、关闭与重开（`production-remainder`，N16）
- 检查日期：2026-12-15

**开工三段备案（R11）**：形态预判＝办理/表单型 + 看板/统计型混合（派工分解/资源预约/材料预留设计工作区，页头带真实派工分布说明）；只读探针清单＝`dispatch-commitments` 路由与页面组件 → `/api/tnet/dispatch-commitments`、`/api/tnet/page/dispatch-commitment-reality`、`page/schedule-drafts` → `dispatch_*`/`schedule_*`/`order_commitment*` 表与 `records_data` kind 真实行数；成本＝1 卡、一次只读探针 + 一份报告。

## 0. 形态判定
- 形态：办理/表单型（主）+ 看板/统计型（页头真实派工分布）
- 判断依据：该节点是「排程方案通过后 → 分解派工任务 → 预约资源/预留材料 → 开工哪条前提已核 → 跨岗责任交接」的**办理工作区**，页头另展示老库现有派工承诺规模的真实统计。不是普通台账列表页。

## ① 有没有数据表/数据
- 结论：**有表结构但无正式业务数据**（派工/任务分量/预约/预留/资格/观察相关表全部 0 行）；唯一可读的是老库完工明细按工序聚合出的「承诺基线」71 条。
- 实查证据：E1、E2、E3：
  - 真实表名（`information_schema` 确认存在）：`dispatch_order` / `dispatch_item` / `dispatch_event`、`order_commitment` / `order_commitment_closure_movement` / `order_commitment_fulfillment_allocation` / `order_commitment_series`；`schedule_assignment` / `schedule_assignment_resource` / `schedule_assignment_material` / `schedule_candidate_assignment` / `schedule_action_assignment` / `schedule_change` / `schedule_closure` / `inventory_reservation` / `operator_qualification` / `physical_observation`；另无 `dispatch_commitment` 表（查询报 relation does not exist，不猜）。
  - 行数 / 样本：上述派工、任务、承诺、预约、预留、资格、观察表**全部 0 行**；`labor_entry` 455,534；`production_order` 39,035；`equipments` 102；`molds` 10,924；`employees` 4,030。
  - 老库可读数据：`records_data` kind=`legacy.full.produceFinishDetails` 共 **307,199 行**，按工序 `gydm` 聚合得到 **71** 条「派工承诺」，样本 `DC-1 工序1 1,939,642.76 kg 龚晓兵 committed 16012 条`、`DC-25 工序25 18,161,394.43 kg 黄春建 22984 条`、`DC-9 工序9 3,384,967.49 kg 黄翔 13540 条`。

## ② 页面是否符合该形态
- 页面实际调用的端点（全部真实存在并已 curl 实返）：
  - `GET /api/tnet/dispatch-commitments` → total **71**，note：「现有数据没有派工承诺表；按工序聚合完工量作为承诺基线」；
  - `GET /api/tnet/page/dispatch-commitment-reality` → `dispatchAvailable=false`，`reason` 明确列出 10 张表 0 行，只给可核对的真实底数（工单 39,035 全部 draft、设备 102、模具 10,924、员工 4,030）；
  - `GET /api/tnet/page/schedule-drafts` → total **0**（服务端真源，`source=server`）；页面动作 `POST /api/tnet/page/schedule-drafts/{id}/status` 为单步状态机（draft→reviewing→approved→dispatched，派工必须带 tasks 否则拒）。
  - 上游：`useWorkspaceSnapshot('pln01-production-sources-v1')`、`useWorkspaceSnapshot('pln02-release:<order>')` 读本地快照；因 N12/N13 上游未发布，无真释放范围可引用。
- 是否符合：**部分符合**。页面已如实改为：`dispatchFixtures` 的 6 个案例全部 `emptyCase(...)` 空集（原合成生产单号/挤压机/虚构操作人员已删）；页头如实展示 71 条老库承诺基线并注明「两者不混为一单」；「排程方案 → 派工任务」区接真服务端状态机。
- 页面能力（6 个页签）：任务分解 / 资源预约与占用 / 材料预留与领用 / 开工待核条件 / 跨岗责任交接 / 来源完整性——目前均为「空集 + 规则说明」，不是假数据。
- 若「无数据」：**为什么没数据**：页面 → 端点 `dispatch-commitment-reality` → 服务端查 10 张真表 → 这些表在新系统里从未被任何上游写入 → 上游 PLN-01 来源追溯（`production_source_origin` 0）与 PLN-02 发布/排程草案（`schedule-drafts` 0）都未产出，因此没有已发布派工任务。**不是页面没接，是链路前面没产出**。

## ③ 前序→本节点状态衔接
- 上一节点：PLN-02 冻结仿真与排程（N14）
- 上一节点结束态：排程草案 `scheduleDraft`（`page/schedule-drafts`，状态 draft→reviewing→approved→dispatched），当前 total=0；PLN-01 已发布生产单快照（本地）因 N12 状态链断为 missing。
- 本节点能否读到：**不能（断点）**。页面读 `page/schedule-drafts` 为空，读 `pln01-production-sources-v1` / `pln02-release:<order>` 无值；断在「排程草案为空 + 无已发布生产单 + 无释放回执」，证据 E4、E5。

## ④ 本节点→后节点结束态
- 下一节点：PLN-04 余量重排、关闭与重开（N16，`production-remainder`）
- 本节点办完应产出的可移交状态：已批准的排程方案（approved）→ 生成结构化派工任务（`dispatch_order`/`dispatch_item`）→ 任务资源分量/材料分量（`schedule_assignment_resource/material`）→ 实际预约/预留（`inventory_reservation`）→ 现场开工前提核验（`physical_observation`、`operator_qualification`）→ 跨岗交接记录；下游余量重排依据这些任务的实际完工/结案状态。
- 现在是否有可读结束态：**无**。派工/任务/预约/预留/观察表全 0，「生成派工任务」按钮因草案无结构化任务行（工序/产线/班次/数量）而置灰，服务端也要求 tasks 非空，证据 E2、E4。

## ⑤ 定性 + 方案
- 定性：**状态链断**（有表结构与完整页面能力、有老库可核承诺基线 71 条，但没有已发布派工任务与资源/材料承诺数据；断点在 PLN-01/PLN-02 未产出 + 未建派工结构化任务）。
- 方案（只写文档，不改代码）：
  1. **把 71 条老库工序完工基线作为「承诺基线」只读对照**（已实现：本页 `dispatch-commitments` 真端点）；明确它不是派工单，不参与状态流转。作用：口径可查。成本：0。验证：`GET /api/tnet/dispatch-commitments?pageSize=3` 实返 71 条。
  2. **打通上游状态链（依赖 N12/N13/N14）**：先在 PLN-01 落 `production_source_origin`（工单来源追溯）并发布，再在排程台产出结构化排程草案（含工序/产线/班次/数量/结论文本），使 `schedule-drafts` 非空。作用：让本页有可办对象。成本：需另立卡（跨页），本轮只登记。
  3. **排程方案 → 派工任务结构化**：在草案 `approved` 后由服务端按 tasks（op/line/shift/scope）生成 `dispatch_order`/`dispatch_item`；`dispatched` 后写 `schedule_assignment*`、`dispatch_event`。作用：形成下游可读的派工结束态。成本：需另立卡。
  4. **资源预约与材料预留挂真表**：`inventory_reservation`、`schedule_assignment_material` 在派工任务生成后由办理写入；`operator_qualification` / `physical_observation` 由班组长的开工前核验写入。作用：把 6 个页签从空集变可办。成本：需另立卡。
  5. **验证**：`dispatch-commitment-reality` 的 summary 从 0 变为非 0；`page/schedule-drafts` 至少 1 条 approved；`dispatch_order` 行数 > 0 且能被 N16 `production-remainder` 读到。
- 待用户决策：写入 `Q0-待用户决策.md`（D-22）：派工任务结构化字段口径（工序/产线/班次/范围/操作人从哪来，是否必须 approved 草案才能生成）、资源预约与材料预留的确认岗位与时限（无真源不编）、老库 71 条工序完工基线是否作为承诺口径保留。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是**。依据：排程方案由计划员（ROLE-06 计划员）出、评审由生产主管过，派工任务要跨计划/车间/班组/仓储/模具多方承接；未完成单据量当前为 0（表全空），但链路设计上「资源预约、材料预留、跨岗责任交接」天然卡在多个岗位之间，现有派工表表达不了「谁批、谁接、谁核、谁担责」。
- Q2 若需要，协同怎么建模：发起＝计划员在排程方案 approved 后发起派工分解；承接＝车间/班组（resourceId/operator/班次）、仓储（材料预留）、模具/设备管理员（实体模具与设备到位）；前置＝已批准排程方案 + 结构化任务行（工序/产线/班次/数量）+ 人员工序资格；时限＝无真源，不编，登记 Q0；证据＝`dispatch_event` + 资源/材料分量/预约行 + `operator_qualification` + `physical_observation`；关闭＝班组长接单且开工前条件核验通过，退回可回 approved 重排。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本节点产生**交接**（跨岗责任交接页签）与**待办**（待接单的派工任务）；不直接产生消息，消息由待办/交接触发。边界：派工任务是执行依据（落库实体），交接是责任转移记录，待办是给承接岗的可见入口。
- Q4 与腾讯 IM 群关系：**是**。派工任务生成后推送给对应班组/车间群，作为**群内可认领通知**（班组长认领接单 → 回执写 `dispatch_event`），不只是单向通知；是否强制回执待用户定（Q0）。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**（办理/表单型 + 看板统计型：需要待派工任务明细表 + 资源/材料/条件页签列表 + 页头真实统计）。
- 实际是否有数据列表：**有（但为空集说明 + 页头真实基线 71 条）**。页头 `dispatch-real-backlog` 提示「现有数据现有 71 条派工承诺，最大一条 DC-1 · 工序 1 1939642.76 kg（现有数据没有派工承诺表；按工序聚合完工量作为承诺基线）；本页下方为设计工作区案例，两者不混为一单」；主工作区 6 个页签基于 `emptyCase` 空集渲染规则与真底数说明，无合成行。
- 列表入口/位置：页头统计行 `#dispatch-real-backlog`；排程方案→派工任务列表 `dispatch-plan-list`；任务明细表 `sample.assignments.rows`（空集）；资源/材料/条件/交接/来源 5 个页签。
- 数据来源端点：`GET /api/tnet/dispatch-commitments`（页面调用，71 条）、`GET /api/tnet/page/dispatch-commitment-reality`（页面调用，available=false + 10 表 0 行）、`GET /api/tnet/page/schedule-drafts`（页面调用，total=0）、`POST /api/tnet/page/schedule-drafts/{id}/status`（动作真写入，当前无可办草案）。
- 真实数据探查：`legacy.full.produceFinishDetails` **307,199 行** → 按 `gydm` 聚合 71 组；`dispatch_*`/`order_commitment*`/`schedule_assignment*` 全 0；`labor_entry` 455,534、`production_order` 39,035（全 draft）；证据 E1–E5。
- 是否有行内点选/详情入口：有设计（任务列表 `dispatch-task` 可点选切换详情），但因无真任务，当前无行可点；`dispatch-plan-list` 每条草案可提交评审/通过/退回/生成派工任务（有状态按钮）。
- 若「应有而无」或「有端面无数据」：**为什么没数据**：派工相关 10 张表从未被上游写入（上游 PLN-01 来源追溯 0、PLN-02 排程草案 0、PLN-01 发布 missing）；页面已如实改为空集 + 真底数，不展示合成任务。**缺口方案**：先通上游（N12 来源 → N14 草案 → 本页 approved 生成结构化派工），再挂资源/材料/条件真表（见 §⑤ 步骤 2–4）。只写文档，不改代码。

## 证据
```text
$ curl -s "http://localhost:8080/api/tnet/dispatch-commitments?pageSize=3"
total 71
DC-1 工序 1 1939642.76 kg 龚晓兵 committed 16012
DC-25 工序 25 18161394.43 kg 黄春建 committed 22984
DC-9 工序 9 3384967.49 kg 黄翔 committed 13540
note: 现有数据没有派工承诺表；按工序聚合完工量作为承诺基线

$ curl -s "http://localhost:8080/api/tnet/page/dispatch-commitment-reality"
dispatchAvailable=false
summary: productionOrders=39035, equipments=102, molds=10924, employees=4030,
  assignments=0, assignmentResources=0, assignmentMaterials=0, candidates=0,
  actionAssignments=0, changes=0, closures=0, reservations=0, qualifications=0, observations=0
sourceTables: schedule_assignment 0 / schedule_assignment_resource 0 / schedule_assignment_material 0 /
  schedule_candidate_assignment 0 / schedule_action_assignment 0 / schedule_change 0 / schedule_closure 0 /
  inventory_reservation 0 / operator_qualification 0 / physical_observation 0

$ curl -s "http://localhost:8080/api/tnet/page/schedule-drafts"
total=0 source=server
note: 排程草案（本系统新实体）。采纳只写草案，不派工、不改正式工单；生成派工任务要状态到 approved 后另行办理。

$ psql mes_shard_01 -Atc "select 'dispatch_order',count(*) ... 'labor_entry',count(*) ..."
dispatch_order 0 / dispatch_item 0 / dispatch_event 0 / order_commitment 0 /
order_commitment_closure_movement 0 / order_commitment_fulfillment_allocation 0 /
order_commitment_series 0 / schedule_assignment 0 / labor_entry 455534
（另：dispatch_commitment 表不存在，未猜表名）

$ psql mes_shard_01 -Atc "select count(*) from records_data where kind='legacy.full.produceFinishDetails'"
307199

$ grep -rn "dispatch-commitments|fetch(" cloud/server/src/page/quote-supplier.page.ts
routes.set('GET dispatch-commitments', ... 查 records_data kind='legacy.full.produceFinishDetails'
  group by doc->>'gydm' 聚合 sum(weight) / count(*) / max(workers) / max(finishDate)
```

## 2026-12-16 01:10 状态更新（按当日最新修改复核）

- 排程侧：`schedule-drafts` 现 1 条（`SC-DRAFT-20261215-01`，`status=approved` 且 `published` 已发布正式排期 3 天）；`schedulePlanRelease` 3 行（11-27~29，1981/1445/1376 条）。
- 派工侧仍未通：`dispatch_order` 0 / `dispatch_item` 0 / `dispatch_event` 0 / `schedule_assignment` 0 / `schedule_assignment_resource` 0 / `schedule_assignment_material` 0；`publish` 只写 `records_data kind=schedulePlanRelease` 快照，未走 `approved→dispatched`、未生成结构化派工任务（审核报告 `审核-草案发布正式排期-20261216.md` P0-1）。定性仍为「状态链断」，★最佳修复待拍板。


## 2026-12-16 01:35 审核维护修订（对 01:10 状态更新的核实与补正）

- **复核**：`dispatch_order`/`dispatch_item`/`dispatch_event`/`schedule_assignment`/`schedule_assignment_resource`/`schedule_assignment_material`/`schedule_candidate_assignment`/`schedule_action_assignment`/`schedule_change`/`schedule_closure`/`inventory_reservation`/`operator_qualification`/`physical_observation` 实测仍全 0；`dispatch-commitments` 71 条基线（`legacy.full.produceFinishDetails` 307,199 行按工序聚合）不变。本文定性「状态链断」对 N15 仍成立。
- **与 01:10 更新的关系**：`publish` 写 `schedulePlanRelease` 3 行（11-27~29，内容来自草案 `mergedPlans`），但未走专题设计的 `approved → 按 tasks 生成 dispatch_order/dispatch_item → dispatched 写 schedule_assignment*`；**§⑤步骤 3「approved 后生成结构化派工任务」尚未完成**，不能写成已通。
- **待拍板修复摘要（详见 01:00 审核报告）**：① P0-1 下游不可消费——先止血（publish 幂等/已发布禁退回删除/操作人取真实登录人/未覆盖日读 release）再接通 dispatched+dispatch_order/item+schedule_assignment；② P0-2 已发布草案 POST `/status {status:'draft'}` 实测 200 且 release 仍生效（`ALLOWED.approved=['dispatched','draft']`）；③ P0-3 操作人 fallback「计划员」byCode 空，服务端 publish 只校验 by 非空；④ 重复发布无幂等/无版本锁；⑤ 独立评审可同一登录人连点。D-22 的 ★建议不变（必须 approved 排程草案才可生成结构化派工任务，时限留空）。

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：approved 排程草案转成结构化派工任务，并登记资源预约/材料预留承诺，供现场执行与余量处理。
- **为什么这样设计**：只有 approved 草案才可生成 dispatch_order/dispatch_item/dispatch_event，dispatched 后写 schedule_assignment*；资源/材料预留与派工同事务可对账（03 §4、06 §3）。
- **对业务的强化与提升**：派工有工序/产线/班次/范围/操作人约束；预约≠领料；71 条老库工序完工基线可只读对照。
- **边界与约束**：71 条基线不是派工单；操作人/班组不能硬取草案候选，须按有效资格与班次复核。
- **旧系统痛点 → 本设计回应**：dispatch-commitments 71 条基线、dispatch_order/item/event/schedule_assignment* 全 0、scheduleDraft 1 approved+published；旧页派工只停在基线概念未落表；新设计 approved→dispatched 与派工生成同事务、操作人资格复核、资源预约/材料预留依赖 N29 真实库存账。
- **设计依据**：`06-计划排程生产执行与车间岗位.md` §3；`03-端到端业务链与统一动作契约.md` §4。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`dispatch-commitments` 71 条基线仍在；`dispatch_order`/`dispatch_item`/`dispatch_event`/`schedule_assignment*` 仍全 0；`scheduleDraft` 1 条 approved+published。
- **审查结论与补强**：方案成立但未打通；补强：approved→dispatched 与派工生成同事务；资源预约/材料预留依赖 N29 真实库存账；派工操作人须资格复核。
- **Q0 建议 ★最佳复核**：D-22 保持 ★A 并补强：草案 tasks 的班组/操作人仅是候选，实际派工按资格/班次复核；派工与资源材料承诺须与状态迁移同事务/可对账。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 25px / 字号 28px / 行高 1.7；surface 9 块、说明 8 处、fetch 2。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：为什么没数据：派工相关 10 张表从未被上游写入（上游 PLN-01 来源追溯 0、PLN-02 排程草案 0、PLN-01 发布 missing）；页面已如实改为空集 +（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：有页签/步骤块但无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：PLN-02 冻结仿真与排程（planning，N14） / PLN-04 余量重排、关闭与重开（production-remainder，N16）；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：顶部「排程接收 → 派工分解 → 资源/材料承诺 → 现场执行」节点条；派工/资源承诺 10 表与写端点补齐；删多余说明，左任务右承诺两栏紧凑。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 2 批已出）**：`04-执行记录/线框图-N15-派工分解与资源材料承诺-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

task: N27
# ENE-02 能源分摊与估值 研究报告

- 检查项：N27（菜单07 · 设备与资源 · 来源：§7.1 菜单07）
- 左侧菜单：第 7 个菜单 · 设备与资源（路由：`energy-allocation`）
- 页段：ENE-02 ｜ 顶部业务链归属：energy
- 前置节点 / 后置节点：ENE-01 表计与读数（`energy-metering`，N26） / WH-01 暂收实收与计价（`warehouse`，N28，菜单08 物料与仓储）
- 检查日期：2026-12-15

**开工三段备案（R11）**：形态预判＝办理/表单型（用量与费用分摊、用量来源与可分摊量、费用与估值、分摊调整与计价、分摊记录与结果）+ 口径对照型（真底数 + 参考情形）；只读探针清单＝`/page/energy-allocation` 路由渲染 → `EnergyAllocationWorkspace.tsx` / `allocationModel.ts` → `/api/tnet/page/energy-qualification-reality`、`/api/tnet/page/energy-summary`、`/api/tnet/energy/usage-drafts`、`/api/tnet/energy-sharing/shares` → `energy_boundary_revision` / `energy_allocation_*` / `energy_charge_*` / `energy_usage_valuation` 表真实行数；成本＝1 卡、一次只读探针 + 一份报告。

## 0. 形态判定
- 形态：办理/表单型（主）+ 口径对照型（真底数 + 参考情形）
- 判断依据：该节点能力是「能源分摊异常与成本交接：原物理量、分量、份额、未分摊及净估值各自有账；先定互斥源/可分摊量，再核费用与估值，再正式分摊与纠正」；不是单纯台账。

## ① 有没有数据表/数据
- 结论：**能源边界/分摊/费用/估值相关表全部 0 行**；仅 `energy_meter` 1 条 LEGACY 锚点、`energy_meter_revision` 1 条 draft 占位（同 N26）。
- 实查证据：E1、E2、E5：
  - 真实表名（`information_schema` 确认）：`energy_boundary_revision`、`energy_allocation_run`、`energy_allocation_line`、`energy_allocation_line_source`、`energy_allocation_basis`、`energy_allocation_reversal`、`energy_allocation_source_use`、`energy_allocation_valuation_adjustment`、`energy_charge_event`、`energy_charge_source`、`energy_usage_valuation`。
  - 行数：以上 **11 张表全部 0 行**；`energy_meter` 1（LEGACY 占位）、`energy_meter_revision` 1（draft 占位）；`energy_reading` 0、`energy_usage_interval` 0、`energy_usage_revision` 0。
  - 端点实测：`/api/tnet/page/energy-qualification-reality` → `allocationAvailable=false`，`allocationReason`：「现有数据没有能源边界与分摊运行：energy_boundary_revision 0 条、energy_allocation_run 0 条、分摊行 0 条、能源计费事件 0 条；真电表 0 个（energy_meter 仅 1 条 LEGACY 锚点）。本页的三种情形只作口径对照，不产生边界、用量或费用记录。」；summary 能源侧 `metersReal 0 / metersTotal 1 / boundaries 0 / runs 0 / lines 0 / charges 0`。
  - 相关真端点：`/api/tnet/page/energy-summary` → meters 1 / legacyMeters 1 / bindings 0 / activeMeters 0，meters []；`/api/tnet/energy/usage-drafts` total 0；`/api/tnet/energy-sharing/shares` total 0。

## ② 页面是否符合该形态
- 页面实际调用的端点：`/page/energy-allocation` → `EnergyAllocationWorkspace`，通过 `useEnergyQualificationReality` 调 `GET /api/tnet/page/energy-qualification-reality`（唯一真请求）；页面 `ealloc-reality` 行如实显示 `allocationReason`（「本页的三种情形只作口径对照，不产生边界、用量或费用记录」）。
- 主办理区：**仍渲染本地 `allocationModel.ts` 的合成参考情形**（`tasks` 约 15 个：`normal / quantity / boundary / charge / zero / firstPrice / reprice / overPhysical / overComponent / overBoundary / zeroBasis / lineage / closed / missing / unknown`，编号 `分摊任务（未编号）`、`分摊情形-1102`；`allocTodoMeta` 含合成责任人「能源分摊 郑昊 / 资金计划 周敏」与「源60 保留10 余50 按 1:2 基数」「原分摊运行（未编号）」「PARENT-DIRECT-STABLE」等合成值）；`initialAllocationState()` 用 `tasks.map(make)` 生成 cases；动作 `allocate / boundary / charge / valuation / restrictCharge / reversal` 等只改本地 reducer，无写端点调用。
- 5 个页签：`allocation`（用量与费用分摊）/ `boundary`（用量来源与可分摊量）/ `economic`（费用与估值）/ `correction`（分摊调整与计价）/ `history`（分摊记录与结果）；4 个岗位（边界与能源配置岗 / 费用与估值岗 / 独立分摊与纠正岗责任 / A部门·有权份额只读展示）；模式枚举 `parent_direct / children_direct / disjoint_components`。
- 是否符合：**部分符合**。页头真底数与「仅口径对照」说明已接；但主区仍以本地合成参考情形渲染（带合成人名与未编号单据），无真任务列表；真表全 0，无写端点。
- 若「无数据」：**为什么没数据**：`energy_boundary_revision` / `energy_allocation_run` / `energy_allocation_line` / `energy_charge_event` / `energy_usage_valuation` 全 0 → 上游 ENE-01 无表计/读数/标准用量（`energy_meter` 仅占位、`energy_reading` 0、`energy_usage_interval` 0，N26）→ 无可分摊的能源量与费用。不是页面没接，是没有分摊事实可办。

## ③ 前序→本节点状态衔接
- 上一节点：ENE-01 表计与读数（N26）
- 上一节点结束态：表计/通道/段/读数/初值/标准用量（`energy_meter*` / `energy_reading*` / `energy_usage_interval`）；当前除 2 条占位外全 0（N26 结论）。
- 本节点能否读到：**不能（断点）**。本页要核的同窗父子 interval/单位/拓扑与已确认标准用量不存在（`energy_boundary_revision` 0、`energy_usage_interval` 0、`energy_allocation_run` 0）；`energy-qualification-reality` 的 `allocationAvailable=false`、`boundaries 0 / runs 0 / lines 0 / charges 0`，证据 E1、E2。

## ④ 本节点→后节点结束态
- 下一节点：WH-01 暂收实收与计价（N28，`warehouse`，菜单08 物料与仓储）
- 本节点办完应产出的可移交状态：边界版（`energy_boundary_revision`：父子 interval/单位/拓扑/component + 三模式互斥）+ 分摊运行与行（`energy_allocation_run` / `energy_allocation_line` / `energy_allocation_line_source` / `energy_allocation_basis`）+ 费用与估值（`energy_charge_event` / `energy_charge_source` / `energy_usage_valuation` / `energy_allocation_valuation_adjustment`）+ 纠正/反向（`energy_allocation_reversal`）+ 能源分摊/成本交接给财务与仓储成本。
- 现在是否有可读结束态：**无**。11 张分摊/边界/费用/估值表全 0；`energy-sharing/shares` 0、`energy/usage-drafts` 0，证据 E1、E2。

## ⑤ 定性 + 方案
- 定性：**状态链断**（页头真底数已接并写明「仅口径对照」，但主区仍渲染本地合成参考情形；能源边界/分摊/费用/估值表全 0；上游 ENE-01 无表计/读数/用量）。
- 方案（只写文档，不改代码）：
  1. **保留真底数 + 口径对照标注**（已实现）：`energy-qualification-reality` 的 `allocationReason` 已展示；需保持与 N26 一致的提示，避免把合成情形当真实分摊任务。作用：口径不失真。成本 0。验证：curl 端点实返。
  2. **清理/隔离参考合成任务（待另立卡）**：像 ENE-01（`tasks=[]`）那样在 `allocationAvailable=false` 时隐藏或明确标注同 N25 参考队列的处理方式，消除合成「郑昊/周敏」人名与未编号单据的误读风险。作用：空态一致。成本：前端另立卡。
  3. **分摊/边界/费用写端点落库**：`energy_boundary_revision` / `energy_allocation_run` / `energy_allocation_line` / `energy_charge_event` / `energy_usage_valuation` 等全 0，需建写端点与状态机：互斥物理源（parent_direct/children_direct/disjoint_components）→ 费用唯一经济根（expense/费用与估值）→ 分摊（量/金额双尾差、未分摊）→ 纠正/反向（保留原份额历史）；部门只读视图遮蔽非本部门（masked ≠ 0/NULL）。作用：分摊闭环。成本：另立卡。
  4. **上游打通**：需 ENE-01 先产生标准用量与边界（`energy_usage_interval` / `energy_boundary_revision`），否则无可分摊源；ENE-01 又依赖表计/读数台账建立（N26）。作用：链条打通。成本：随 N26 修复。
  5. **验证**：`energy_boundary_revision` / `energy_allocation_run` / `energy_allocation_line` 行数从 0 变 >0；`energy-qualification-reality.allocationAvailable` 翻 true；财务/仓储能读到已分摊用量与金额。
- 待用户决策：写入 `Q0-待用户决策.md`（D-34）：边界与能源配置/费用估值/独立分摊纠正岗位与时限（页面 4 岗）；分摊三模式（父表/子表/互斥残差）与尾差规则是否按页面口径；未分摊量与费用归属口径（无真源）；参考合成情形是否清空。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是**。依据：能源分摊由边界与能源配置岗（定互斥源/可分摊量）、费用与估值岗（真实费用根/估值）、独立分摊与纠正岗（分摊/纠正审批）分工，且涉及财务成本与部门只读份额展示；页面规则「原物理量、分量、份额、未分摊及净估值各自有账」「一个费用只有一个真实经济根」；现有 `energy_allocation_*` 全 0，表达不了「谁定边界、谁定费用、谁批准分摊、谁纠正」。
- Q2 若需要，协同怎么建模：发起＝边界与能源配置岗（manager）核互斥物理来源与可分摊量；承接＝费用与估值岗（finance）确认唯一真实费用根与估值、独立分摊与纠正岗责任（approver）批准分摊/纠正；前置＝同窗父子 interval/单位/拓扑 + 已确认标准用量 + 真实费用/版/原币 + 独立批准；时限＝无真源，不编，登记 Q0；证据＝`energy_boundary_revision` + `energy_allocation_run/line` + `energy_charge_event` + `energy_usage_valuation` + 纠正/反向记录；关闭＝正式分摊承接到经济成本，财务接手。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本节点产生**交接**（能源分摊/成本交割财务与成本核算）与**待办**（待定边界/待确认费用/待批准分摊/待纠正）；不直接产生消息。边界：分摊/费用/估值是业务事实（落库），交接是责任转移，待办是给承接岗的入口。
- Q4 与腾讯 IM 群关系：**是**。费用待确认、分摊待批准、异常（未分摊/超物理量/超边界）可推送到能源群/财务群，作为**群内可认领/确认通知**（责任岗确认 → 回执落 `energy_allocation_run` 或事件）；是否强制回执待用户定（Q0）。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**（办理/表单型：分摊任务列表 + 可分摊量/边界列表 + 费用与估值列表 + 纠正记录）。
- 实际是否有数据列表：**无真列表**（主区「分摊任务」为本地 `allocationModel` 约 15 个合成参考情形：`分摊任务（未编号）`、`分摊情形-1102` 等；页头真底数只给 `allocationReason` 文本，无列表）。
- 列表入口/位置：页头 `ealloc-reality` + `ealloc-summary`；主区任务队列 + 5 页签（allocation/boundary/economic/correction/history）+ 抽屉 `ealloc-detail`。
- 数据来源端点：页面唯一调用 `GET /api/tnet/page/energy-qualification-reality`（真底数 + 原因）；无真任务列表/写端点。相关真端点：`/api/tnet/page/energy-summary`（meters 1 / bindings 0）、`/api/tnet/energy/usage-drafts`（0）、`/api/tnet/energy-sharing/shares`（0）。
- 真实数据探查：`energy_boundary_revision` 0、`energy_allocation_run` 0、`energy_allocation_line` 0、`energy_allocation_line_source` 0、`energy_allocation_basis` 0、`energy_allocation_reversal` 0、`energy_allocation_source_use` 0、`energy_allocation_valuation_adjustment` 0、`energy_charge_event` 0、`energy_charge_source` 0、`energy_usage_valuation` 0；`energy_meter` 1（占位）、`energy_meter_revision` 1（占位）；证据 E1–E5。
- 是否有行内点选/详情入口：有设计（任务队列可选、5 页签、抽屉 `ealloc-detail`、`AI 辅助核对 · 能源分摊`），无真行可点。
- 若「应有而无」或「有端面无数据」：**为什么没数据**：11 张边界/分摊/费用/估值表全 0 + 上游 ENE-01 无表计/读数/标准用量；页面参考队列为合成口径对照。**缺口方案**：按 §⑤ 步骤 2–4：隔离参考合成 → 建分摊/边界/费用写端点 → 通 ENE-01 上游。只写文档，不改代码。

## 证据
```text
$ curl -s "http://localhost:8080/api/tnet/page/energy-qualification-reality"
allocationAvailable=false
allocationReason: 现有数据没有能源边界与分摊运行：energy_boundary_revision 0 条、
  energy_allocation_run 0 条、分摊行 0 条、能源计费事件 0 条；真电表 0 个（energy_meter 仅 1 条 LEGACY 锚点）。
  本页的三种情形只作口径对照，不产生边界、用量或费用记录。
summary: metersReal=0, metersTotal=1, boundaries=0, runs=0, lines=0, charges=0

$ psql mes_shard_01 -Atc "select 'energy_boundary_revision',count(*) ... "
energy_boundary_revision 0 / energy_allocation_run 0 / energy_allocation_line 0 /
energy_allocation_line_source 0 / energy_allocation_basis 0 / energy_allocation_reversal 0 /
energy_allocation_source_use 0 / energy_allocation_valuation_adjustment 0 /
energy_charge_event 0 / energy_charge_source 0 / energy_usage_valuation 0

$ curl -s "http://localhost:8080/api/tnet/energy/usage-drafts?pageSize=2"  → total 0
$ curl -s "http://localhost:8080/api/tnet/energy-sharing/shares?pageSize=2" → total 0

$ grep -n "export const tasks" -A 4 client/renderer/src/pages/d/energyAllocationVisual/allocationModel.ts
tasks 约 15 个合成情形：normal / quantity / boundary / charge / zero / firstPrice / reprice /
  overPhysical / overComponent / overBoundary / zeroBasis / lineage / closed / missing / unknown；
allocTodoMeta 含合成责任人「能源分摊 郑昊 / 资金计划 周敏」；
roles：边界与能源配置岗 / 费用与估值岗 / 独立分摊与纠正岗责任 / A部门·有权份额只读展示。

$ grep -rn "fetch|api/tnet" client/renderer/src/pages/d/energyAllocationVisual/
仅 useEnergyQualificationReality（energy-qualification-reality）；主区 allocationModel 本地 reducer。
```

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：把能源费用按可核边界与标准用量分摊到受益对象，异常与估值可追。
- **为什么这样设计**：费用唯一经济根、分摊三模式加双尾差口径、独立分摊纠偏岗（13）。
- **对业务的强化与提升**：分摊结果可追到表计读数；缺读/尖峰/跨期有独立异常链，不用本地参考冒充真实分摊。
- **边界与约束**：合成参考情形不得当真实分摊；无用量/边界时 allocationAvailable=false 阻断保持。
- **旧系统痛点 → 本设计回应**：能源边界/分摊/费用/估值表全 0，旧页合成情形含假人名；新设计保留真底数并标「仅口径对照」，合成任务隔离，分摊三模式与双尾差口径落库、独立分摊纠正岗。
- **设计依据**：`13-设备维修能源与岗位.md` §4；`03-端到端业务链与统一动作契约.md` §5。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`energy_allocation_run`/`energy_allocation_line`/`energy_charge_event`/`energy_boundary_revision` 全 0；`energy-qualification-reality` allocationReason 已展示且 allocationAvailable=false。
- **审查结论与补强**：方案成立。补强：参考合成任务按 N26 方式隔离为空态；分摊写端点校验「标准用量>0 且边界已发布」，否则拒单、不回退本地估算。
- **Q0 建议 ★最佳复核**：D-34 维持 ★A（三模式+双尾差，费用唯一经济根+独立纠偏岗，参考合成隔离，时限留空）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 24px / 字号 29px / 行高 1.7；surface 6 块、说明 12 处、无 fetch。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：为什么没数据：11 张边界/分摊/费用/估值表全 0 + 上游 ENE-01 无表计/读数/标准用量；页面参考队列为合成口径对照。缺口方案：按 §⑤ 步骤 2–4：隔（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：有页签/步骤块但无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：ENE-01 表计与读数（energy-metering，N26） / WH-01 暂收实收与计价（warehouse，N28，菜单08 物料与仓储）；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：清本地合成参考情形；补能源边界/分摊/费用/估值 11 表与写端点；顶部「用量 → 边界分摊 → 异常 → 成本交接」节点条；页头真口径保留。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 2 批已出）**：`04-执行记录/线框图-N27-能源分摊异常与成本交接-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

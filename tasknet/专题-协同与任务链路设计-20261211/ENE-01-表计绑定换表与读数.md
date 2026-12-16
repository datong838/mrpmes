task: N26
# ENE-01 表计与读数 研究报告

- 检查项：N26（菜单07 · 设备与资源 · 来源：§7.1 菜单07）
- 左侧菜单：第 7 个菜单 · 设备与资源（路由：`energy-metering`）
- 页段：ENE-01 ｜ 顶部业务链归属：energy
- 前置节点 / 后置节点：EQ-03 独立复验与有限恢复（`equipment-qualification`，N25） / ENE-02 能源分摊与估值（`energy-allocation`，N27）
- 检查日期：2026-12-15

**开工三段备案（R11）**：形态预判＝办理/表单型（原观察与独立确认、边界与完整配置、计数初值与实际换表、分段标准用量、原结果与后继）+ 空态（真实计量台账未建立）；只读探针清单＝`/page/energy-metering` 路由渲染 → `EnergyMeteringWorkspace.tsx` / `meteringModel.ts` → `/api/tnet/page/energy-summary`、`/api/tnet/energy/usage-drafts`、`/api/tnet/energy-sharing/shares`、`/api/tnet/page/energy-qualification-reality` → `energy_meter` / `energy_meter_revision` / `energy_measurement_channel` / `energy_reading` / `energy_usage_interval` 等表真实行数；成本＝1 卡、一次只读探针 + 一份报告。

## 0. 形态判定
- 形态：办理/表单型（主；当前为空态骨架）
- 判断依据：该节点能力是「表计绑定换表与读数：原观察、当前确认、标准用量及金额成本分轴」——按物理表/边界 → 原观察/实际变换 → 独立确认 → 分段标准用量 → 交 ENE-02 分摊；不是台账。

## ① 有没有数据表/数据
- 结论：**能源计量侧 30 张表里只有 `energy_meter` 1 行 LEGACY 占位 + `energy_meter_revision` 1 行 draft 占位，其余（绑定/通道/段/读数/初值/用量）全 0**；无真实表计、无读数、无用量。
- 实查证据：E1、E2、E3：
  - 真实表名（`information_schema` 确认，`energy_*` 共 30 张）：`energy_meter`、`energy_meter_revision`、`energy_meter_event`、`energy_meter_binding`、`energy_measurement_channel`、`energy_channel_segment`、`energy_reading`、`energy_reading_revision`、`energy_reading_control`、`energy_reading_data`、`energy_counter_epoch`、`energy_usage_interval`、`energy_usage_revision`、`energy_boundary_revision` 等。
  - 行数：`energy_meter` **1**（`LEGACY_DEFAULT_energy_meter`，`energy_type=electricity`，`status=active`——占位）、`energy_meter_revision` **1**（`draft`，`multiplier=1.00000000`，占位）；`energy_meter_event` 0、`energy_meter_binding` 0、`energy_measurement_channel` 0、`energy_channel_segment` 0、`energy_reading` 0、`energy_reading_revision` 0、`energy_counter_epoch` 0、`energy_usage_interval` 0、`energy_usage_revision` 0、`energy_boundary_revision` 0。
  - 端点实测：`page/energy-summary` → summary `meters 1 / legacyMeters 1 / bindings 0 / activeMeters 0`，`meters: []`；note：「能源计量台账还没有建立：energy_meter 只有 1 条 LEGACY_DEFAULT 占位（不是真实表计）、energy_meter_binding 为 0 条，现有数据 energyMeterCata/Depart/Device/Recorder 也都只有 schema 探针。所以没有任何真实计量点、读数或分摊可展示，页面不预置表号与用量。」；`/api/tnet/energy/usage-drafts` total 0；`/api/tnet/energy-sharing/shares` total 0；`page/energy-qualification-reality` 能源侧 `metersReal 0 / metersTotal 1 / boundaries 0 / runs 0 / lines 0 / charges 0`。

## ② 页面是否符合该形态
- 页面实际调用的端点：`/page/energy-metering` → `EnergyMeteringWorkspace`，**全页 0 次请求**（`grep fetch|api` 无命中，连 `energy-summary` 都没接）。
- 页面状态：`meteringModel.ts` 的 `tasks = []`（已无合成任务），`initialMeteringState()` 无 cases → `current(state)` 为 null → 走 `if (!c)` 空态分支，页面只显示：「现有数据没有计量任务：energy_meter 仅有迁移占位、energy_reading / energy_usage_interval 等 0 行（现有数据计数口径）。本页保留办理骨架，不预置演练案例与计量编号。有真实读数与用量来源后，本页按原表计、观察与确认流程办理。」
- 骨架能力（空态下不渲染）：5 个页签 `reading`（原观察与独立确认）/ `configuration`（边界与完整配置）/ `transition`（计数初值与实际换表）/ `usage`（分段标准用量）/ `history`（原结果与后继）；3 个岗位（原值采集岗 / 读数与用量复核岗 / 计量配置与变换岗）；动作标签（observe / configure / restrictChannel / retire / epoch / usage 等）；`explanations` 规则文案（如「换表不改旧读数：旧表 BC-2026-A 终值 110 与新表 BC-2026-B 初值 5 各自保留」——这些是口径文案，非真实数据）。
- 是否符合：**符合形态（空态如实）**。与 EQ-01/EQ-02 一致：不预置合成案例、任务为空、页头空态口径如实；但页头未接 `energy-summary` 真口径 API（文字写死「energy_meter 仅有迁移占位…」），属文案与 API 未联动。
- 若「无数据」：**为什么没数据**：`energy_meter` 仅 1 条 LEGACY 占位、`energy_meter_revision` 1 条 draft 占位；`energy_meter_binding` / `energy_measurement_channel` / `energy_reading` / `energy_usage_interval` 等全 0；老库 `energyMeterCata / Depart / Device / Recorder` 只有 schema 探针 → 能源计量台账从未建立；上游 EQ-03 无验收/恢复（`equipment_acceptance` 0），无投用设备与计量边界来源。不是页面没接，是计量台账未建（表计/绑定/通道/读数/用量全空）。

## ③ 前序→本节点状态衔接
- 上一节点：EQ-03 独立复验与有限恢复（N25）
- 上一节点结束态：设备验收/资格/恢复（`equipment_acceptance` / `equipment_qualification_control` / `equipment_restoration`）；当前全 0（N25 结论）。
- 本节点能否读到：**不能（断点）**。本页要核的物理表/边界/通道/初值/读数全 0（`energy_meter` 仅占位、`energy_measurement_channel` 0、`energy_reading` 0）；`energy-summary` 的 `meters: []`、`activeMeters 0`；`energy-qualification-reality` 能源侧 `metersReal 0`，证据 E1–E3。

## ④ 本节点→后节点结束态
- 下一节点：ENE-02 能源分摊与估值（N27，`energy-allocation`）
- 本节点办完应产出的可移交状态：表计（`energy_meter` 真实行 + `energy_meter_revision`）+ 表计绑定（`energy_meter_binding`）+ 计量通道与段（`energy_measurement_channel` / `energy_channel_segment`）+ 边界（`energy_boundary_revision`）+ 读数与修订（`energy_reading` / `energy_reading_revision`）+ 计数初值/换表（`energy_counter_epoch`）+ 标准用量（`energy_usage_interval` / `energy_usage_revision`）；下游 ENE-02 据此分摊与估值。
- 现在是否有可读结束态：**无**。上述表除 2 条占位外全 0；`energy-summary.meters: []`，`energy/usage-drafts` 0，`energy-sharing/shares` 0，证据 E1–E3。

## ⑤ 定性 + 方案
- 定性：**状态链断**（页面已空态如实、无合成任务；但能源计量台账从未建立：仅 `energy_meter` 1 条 LEGACY 占位 + `energy_meter_revision` 1 条 draft 占位，读数/用量/通道/边界全 0；页头空态文案未接 `energy-summary` 真 API）。
- 方案（只写文档，不改代码）：
  1. **把页头空态接真口径 API**：`EnergyMeteringWorkspace` 当前 0 请求，空态文字写死；应接 `GET /api/tnet/page/energy-summary`（meters 1 / legacyMeters 1 / bindings 0 / activeMeters 0）与 `energy-qualification-reality` 能源侧（metersReal 0 / boundaries 0 / runs 0 / lines 0 / charges 0），由服务端数字驱动而非静态文案。作用：口径实时、与 EQ 页一致。成本：另立卡（前端接线）。
  2. **建立计量台账主数据**：`energy_meter` 真实表计（非占位）、`energy_meter_binding`、`energy_measurement_channel`、`energy_channel_segment`、`energy_boundary_revision` 全 0，需由能源/计量岗按现场真实表计建立（表号/精度/倍率/回路/受益设备/边界）；老库 `energyMeterCata/Depart/Device/Recorder` 仅 schema 探针，需业务确认是否有真源可导。作用：有真实计量点。成本：业务+另立卡。
  3. **读数/换表/用量写端点落库**：`energy_reading` / `energy_reading_revision` / `energy_counter_epoch` / `energy_usage_interval` / `energy_usage_revision` 全 0，需建与 5 页签对应的写端点与状态机（原观察→独立确认→配置冻结→计数初值/换表→分段标准用量；换表不改旧读数、缺读不插值、估算需批准方法）。作用：计量闭环。成本：另立卡。
  4. **与 ENE-02 衔接**：`energy_allocation_run` / `energy_allocation_line` / `energy_charge_event` 全 0（N27 范围），本节点产出的标准用量是分摊唯一来源；需先通本节点再谈分摊。作用：链路口径清楚。成本：随 N27。
  5. **验证**：`energy_meter` 出现非 LEGACY 真实行；`energy_reading` / `energy_usage_interval` 行数 >0；`energy-summary.meters` 非空；ENE-02 能按区间读到已确认标准用量。
- 待用户决策：写入 `Q0-待用户决策.md`（D-33）：表计/绑定/通道/边界的建立岗位与责任岗（页面 3 岗：原值采集/复核/计量配置变换）；老库 `energyMeterCata/Depart/Device/Recorder` 只有 schema 探针，是否有其他真源（电表台账）可导；表计建账与读数录入时限；第 1 步是否先接 `energy-summary` 真口径。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是**。依据：表计读数与用量由原值采集岗（collector）采/录、复核岗（reviewer）独立确认、计量配置与变换岗（manager）配倍率/换表/初值，三岗之间「原观察不可变、当前确认另层、撤回 NULL 不等 0」「换表不改旧读数」；现有 `energy_meter` 仅 1 条占位、其余全 0，表达不了「谁采集、谁复核、谁配置」。
- Q2 若需要，协同怎么建模：发起＝原值采集岗（collector）登记原观察（actual/estimated）；承接＝读数与用量复核岗（reviewer）独立确认（measured/estimated）、计量配置与变换岗（manager）配边界/倍率/换表/计数初值；前置＝既有 meter/revision、epoch、channel 完整配置 segment/目标/倍率窗；时限＝无真源，不编，登记 Q0；证据＝`energy_reading`（原观察不可变）+ `energy_reading_revision`（确认）+ `energy_usage_interval`/`energy_usage_revision`（标准用量）+ `energy_counter_epoch`（初值/换表）；关闭＝标准用量确认并交 ENE-02 分摊。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本节点产生**交接**（确认后的标准用量与边界交 ENE-02 分摊）与**待办**（待抄表/待复核/待配置/待换表）；不直接产生消息。边界：原观察/确认/用量是业务事实（落库），交接是责任转移，待办是给承接岗的入口。
- Q4 与腾讯 IM 群关系：**是**。抄表到期、复核待办、换表/初值异常、用量异常可推送到能源群/车间群，作为**群内可认领/确认通知**（复核岗确认 → 回执落 `energy_reading_revision`）；是否强制回执待用户定（Q0）。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**（办理/表单型：表计列表 + 计量任务/读数列表 + 用量列表）。
- 实际是否有数据列表：**无真列表（空态）**。`tasks=[]` → `current` 为 null → 只渲染空态说明；不预置表号与用量、无合成案例；真相关端点 `energy-summary`（meters []）、`energy/usage-drafts`（0）、`energy-sharing/shares`（0）未接。
- 列表入口/位置：空态仅显示「具体计量任务」区块与说明；骨架 5 页签（reading/configuration/transition/usage/history）在有空态数据时可用。
- 数据来源端点：页面 **0 请求**；真实相关端点 `GET /api/tnet/page/energy-summary`（meters 1 / legacyMeters 1 / bindings 0 / activeMeters 0）、`GET /api/tnet/energy/usage-drafts`（total 0）、`GET /api/tnet/energy-sharing/shares`（total 0）。
- 真实数据探查：`energy_meter` 1（LEGACY_DEFAULT_energy_meter 占位）、`energy_meter_revision` 1（draft / multiplier 1.0 占位）、`energy_meter_event` 0、`energy_meter_binding` 0、`energy_measurement_channel` 0、`energy_channel_segment` 0、`energy_reading` 0、`energy_reading_revision` 0、`energy_counter_epoch` 0、`energy_usage_interval` 0、`energy_usage_revision` 0、`energy_boundary_revision` 0；`energy-summary` note 明确「无任何真实计量点、读数或分摊」；证据 E1–E3。
- 是否有行内点选/详情入口：空态下无任务可选；骨架设计有搜索与抽屉 `emeter-detail`。
- 若「应有而无」或「有端面无数据」：**为什么没数据**：能源计量台账未建立（仅 2 条占位），老库 energyMeter* 仅 schema 探针；上游 EQ-03 无验收/恢复。**缺口方案**：按 §⑤ 步骤 1–3：接真口径 → 建表计台账 → 建读数/用量写端点。只写文档，不改代码。

## 证据
```text
$ psql mes_shard_01 -Atc "select 'energy_meter',count(*) ... "
energy_meter 1（LEGACY_DEFAULT_energy_meter / electricity / active）/
energy_meter_revision 1（draft / multiplier 1.00000000）/
energy_meter_event 0 / energy_meter_binding 0 / energy_measurement_channel 0 /
energy_channel_segment 0 / energy_reading 0 / energy_reading_revision 0 /
energy_counter_epoch 0 / energy_usage_interval 0 / energy_usage_revision 0 /
energy_boundary_revision 0

$ curl -s "http://localhost:8080/api/tnet/page/energy-summary"
summary: meters=1, legacyMeters=1, bindings=0, activeMeters=0; meters=[]
note: 能源计量台账还没有建立：energy_meter 只有 1 条 LEGACY_DEFAULT 占位（不是真实表计）、
  energy_meter_binding 为 0 条，现有数据 energyMeterCata/Depart/Device/Recorder 也都只有 schema 探针。
  所以没有任何真实计量点、读数或分摊可展示，页面不预置表号与用量。

$ curl -s "http://localhost:8080/api/tnet/energy/usage-drafts?pageSize=2"
{"items":[],"total":0,...}
$ curl -s "http://localhost:8080/api/tnet/energy-sharing/shares?pageSize=2"
{"items":[],"total":0}
$ curl -s "http://localhost:8080/api/tnet/page/energy-qualification-reality"
能源侧: metersReal=0, metersTotal=1, boundaries=0, runs=0, lines=0, charges=0

$ grep -rn "fetch|api/tnet" client/renderer/src/pages/d/energyMeteringVisual/
无命中；meteringModel.ts: tasks = []；EnergyMeteringWorkspace.tsx 空态分支文字：
  “现有数据没有计量任务：energy_meter 仅有迁移占位、energy_reading / energy_usage_interval 等 0 行
  （现有数据计数口径）。本页保留办理骨架，不预置演练案例与计量编号。”
```

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：建立能源计量真实台账（表计/绑定/通道/边界/读数/用量），让能耗从估算变成可核的计量事实。
- **为什么这样设计**：能源要分摊必须先有可追的计量点与读数；换表不改旧读数、缺读不插值、估算须批准方法（13-设备维修能源与岗位 §4）。
- **对业务的强化与提升**：表计/绑定/读数/用量/边界五页签同源；空态由 energy-summary 服务端数字驱动而非写死；标准用量向下游 ENE-02 分摊供唯一来源。
- **边界与约束**：老库 energyMeterCata/Depart/Device/Recorder 仅 schema 探针不作真源；不得用本地合成表计或读数。
- **旧系统痛点 → 本设计回应**：energy_meter 1 LEGACY、energy_reading/binding 0、EnergyMeteringWorkspace 0 请求；旧页纯合成；新设计先接 energy-summary 真口径（meters 1）再建台账与写端点。
- **设计依据**：`13-设备维修能源与岗位.md` §4；`03-端到端业务链与统一动作契约.md` §5。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`energy_meter` 1（LEGACY 占位）+ `energy_meter_revision` 1（draft 占位）；`energy_reading`/`energy_usage_interval`/`energy_meter_binding` 0；`/page/energy-summary` meters=1 legacyMeters=1 bindings=0；页面 `EnergyMeteringWorkspace` 0 请求。
- **审查结论与补强**：方案成立（先接真口径→建台账→建写端点→衔接 N27）。补强：页头空态接 `energy-summary` 由服务端驱动；换表/缺读/估算规则落服务端状态机校验。
- **Q0 建议 ★最佳复核**：D-33 维持 ★A（先接 energy-summary；台账由能源岗现场实录、采集/复核/配置三岗分责，老库探针不作真源）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 26px / 字号 29px / 行高 2；surface 6 块、说明 9 处、无 fetch。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：为什么没数据：能源计量台账未建立（仅 2 条占位），老库 energyMeter* 仅 schema 探针；上游 EQ-03 无验收/恢复。缺口方案：按 §⑤ 步骤（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：有页签/步骤块但无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：EQ-03 独立复验与有限恢复（equipment-qualification，N25） / ENE-02 能源分摊与估值（energy-allocation，N27）；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：空态接真端点（energy-meter 记录）；补台账表与读写端点；顶部「设备投用 → 表计绑定 → 读数 → 用量」节点条；删写死文字面板。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 2 批已出）**：`04-执行记录/线框图-N26-表计绑定换表与读数-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

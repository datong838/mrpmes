task: N22
# MOLD-03 使用、维修与受控复用 研究报告

- 检查项：N22（菜单06 · 模具与工装 · 来源：§7.1 菜单06）
- 左侧菜单：第 6 个菜单 · 模具与工装（路由：`tooling-lifecycle`）
- 页段：MOLD-03 ｜ 顶部业务链归属：mold
- 前置节点 / 后置节点：MOLD-02 借还、位置与实际交接（`tooling-custody`，N21） / EQ-01 设备定义、能力与投用（`equipment`，N23，菜单07 设备与资源）
- 检查日期：2026-12-15

**开工三段备案（R11）**：形态预判＝办理/表单型（维修申请→实际作业→独立复验→恢复资格；实际使用与寿命分量；退役与受控再评估；费用依据；原记录历史）+ 看板/统计型（页头真实模具口径 + 设计寿命录入面板）；只读探针清单＝`/page/tooling-lifecycle` 路由渲染 → `ToolingLifecycleWorkspace.tsx` / `lifecycleModel.ts` / `DesignLifePanel.tsx` → `/api/tnet/page/tooling-lifecycle-summary`、`/api/tnet/page/tooling-design-life`（GET/POST）、`/api/tnet/tooling/lifecycle`、`/api/tnet/mold/life` → `mold_use` / `mold_maintenance*` / `mold_life_event` 与 `records_data kind=moldDesignLife` 真实行数；成本＝1 卡、一次只读探针 + 一份报告。

## 0. 形态判定
- 形态：办理/表单型（主）+ 看板/统计型（页头真实口径与设计寿命录入）
- 判断依据：该节点能力是「模具使用与寿命、维修申请与真实作业、独立复验与恢复资格、退役与再评估、费用依据」分别记录；维修结束不等恢复生产；设计寿命需人工录入。不是普通台账。

## ① 有没有数据表/数据
- 结论：**模具使用/维修/寿命事件表全部 0 行**；设计寿命录入台账 `moldDesignLife` 也是 0；可读真数据是老库使用记录 6,805 条与 6,329 个在用模具（均无设计寿命）。
- 实查证据：E1、E2、E3、E5：
  - 真实表名（`information_schema` 确认）：`mold_use`、`mold_maintenance`、`mold_maintenance_request`、`mold_maintenance_event`、`mold_life_event`、`mold`；无 `moldLifePolicy` 独立表（`tooling/lifecycle` 的 `designLife` 来自 `moldLifePolicy` 逻辑，未配则 `UNLIMITED`）。
  - 行数：`mold_use` **0**、`mold_maintenance` **0**、`mold_maintenance_request` **0**、`mold_maintenance_event` **0**、`mold_life_event` **0**、`mold` 10,924（全 `pending_qualification`）；`records_data kind=moldDesignLife` **0 行**。
  - 端点实测：`page/tooling-lifecycle-summary` → molds 10,924 / acceptances 0 / custodyControls 0 / legacyUsage 6,805 / legacyMoldInfo 1,692；`page/tooling-design-life?page=1&pageSize=2` → total **6,329**（在用模具清单，来自 `legacy.full.modelInOut` ∪ `legacy.full.mjsyjl` 真实外发维修/试模记录；样本 `012003-3`、`130844-1` 的 `designLifeCounts` 均为 **null**，`recordedBy`/`recordedAt` 空）；note 明说「现有数据 1,692 套模具全部没有设计寿命字段——未录入显示 null，剩余寿命 = 设计寿命 − 已用模次（未录入则该页显示 —）」。
  - `/api/tnet/tooling/lifecycle?pageSize=1` → total **6,212**（样本 `140064-1 usedCount 9 / designLife 0 / remainingLife null / status UNLIMITED`）；`/api/tnet/mold/life?pageSize=1` → total **6,212**（样本 `140064-1 usageCount 9 / maxUsageCount 0 / status NO_LIMIT_SET / statusRaw 03 / totalShots 213.3 / totalOutputTon 5913`）。

## ② 页面是否符合该形态
- 页面实际调用的端点（本页比 MOLD-01/02 好，**有两个真调用**）：
  - `TlRealSummary` 调 `useToolingLifecycleSummary` → `/api/tnet/page/tooling-lifecycle-summary`：如实展示「模具 10,924 副、模具信息 1,692 条、使用记录 6,805 条；验收 0、保管控制 0」+ 文案「模具在册但没有验收与保管记录；本页的寿命评估、验收与保管在现有数据均无记录，本页不展示此类条目」。
  - `DesignLifePanel`（P16 §31 补的端面）真实调 `GET /api/tnet/page/tooling-design-life?page=&pageSize=10`（total 6,329）与 `POST /api/tnet/page/tooling-design-life`（写 `moldCode / maxUsageCount / by`，幂等/校验正整数模次；写 `records_data kind=moldDesignLife`）；这是模具域目前**唯一接上写端点的办理面**（当前 0 条录入）。
  - 主办理区仍是本地 `lifecycleModel.ts`：6 个合成任务（`maintenance/use/restore/retired/missing/unknown`，编号 M-2026-601..606）、5 个合成岗位（林工·维修申请编制、周工·获权计划批准、陈工·实际维修/使用记录、王工·独立恢复/退役评估…）、5 步 workflow；5 个页签 `maintenance`（维修申请与真实作业）/ `use`（使用与寿命）/ `qualification`（恢复、退役与再评估）/ `expense`（费用依据）/ `history`（原记录与后继）；`create/start/complete/use/retire/reinstate` 等命令只改本地 reducer。
- 是否符合：**部分符合**。页头真口径与设计寿命录入（GET/POST）已接真端点；维修/使用/恢复/退役/费用的主办理区仍为本地合成案例；真端点 `/api/tnet/tooling/lifecycle`（6,212）、`/api/tnet/mold/life`（6,212）未在本页接入。
- 若「无数据」：**为什么没数据**：`mold_use` / `mold_maintenance*` / `mold_life_event` 全 0，`moldDesignLife` 0 条 → 上游 MOLD-01 无验收资格（`mold_acceptance` 0，`mold` 全 `pending_qualification`）、MOLD-02 无保管交接（`mold_custody_*` 0）；老库 6,805 条使用记录可作为历史参考但无「设计寿命」字段（6,329 个在用模具全 `designLifeCounts null`）。不是页面没接，是维修/使用/寿命承接表无数据 + 设计寿命未录入 + 主办理区未接真端点。

## ③ 前序→本节点状态衔接
- 上一节点：MOLD-02 借还、位置与实际交接（N21）
- 上一节点结束态：交接任务 + 两条实际腿 + 当前位置（`mold_custody_control/event/transfer`）+ 纠正/核对记录；当前全 0，`tooling/handovers` 0、`mold/handoff/list` 0。
- 本节点能否读到：**不能（断点）**。本页要核的原位置/control/资格/占用/寿命期初不存在（`mold_custody_control` 0、`mold_acceptance` 0、`mold_use` 0、`mold_life_event` 0）；`tooling-design-life` 能读到 6,329 个在用模具编号但设计寿命全 null，`tooling/lifecycle` 6,212 条里 `designLife 0 / remainingLife null`，证据 E1–E3。

## ④ 本节点→后节点结束态
- 下一节点：EQ-01 设备定义、能力与投用（N23，`equipment`，菜单07 设备与资源）
- 本节点办完应产出的可移交状态：实际使用记录（`mold_use`：使用人/时点/原量/逐 metric 寿命腿）+ 设计寿命（`moldDesignLife` 台账，已建 GET/POST）+ 维修申请/实际作业/复验记录（`mold_maintenance_request` / `mold_maintenance` / `mold_maintenance_event`）+ 恢复资格/退役/再评估（`mold_life_event`）+ 费用依据；下游设备与现场据此核能力与投用。
- 现在是否有可读结束态：**无**（业务办理结果）。`mold_use` 0、`mold_maintenance*` 0、`mold_life_event` 0、`moldDesignLife` 0；仅 `tooling-design-life` 6,329 行待录入清单（可读）与 `tooling/lifecycle` 6,212 行统计（可读但 `remainingLife null`），证据 E1–E3。

## ⑤ 定性 + 方案
- 定性：**状态链断**（有 6,329 个在用模具待录设计寿命与 6,805 条老库使用记录可查，且设计寿命录入端面已接真 GET/POST；但使用/维修/寿命事件表全 0，主办理区文档自述为本地对照案例；断点在 MOLD-01/MOLD-02 未产出 + 设计寿命未录入）。
- 方案（只写文档，不改代码）：
  1. **保留页头真实口径 + 设计寿命录入**（已实现）：`tooling-lifecycle-summary`（10,924 / 0 / 0 / 6,805 / 1,692）与 `DesignLifePanel`（GET 6,329、POST 写 `moldDesignLife`）已在盘；需业务/模具岗实际录入 6,329 个在用模具的设计寿命（当前全 null，剩余寿命 = 设计寿命 − 已用模次）。作用：寿命口径可算。成本：业务录入（不属本板）。
  2. **主办理区接真端点**：把 `/api/tnet/tooling/lifecycle`（6,212）与 `/api/tnet/mold/life`（6,212）接成使用/寿命列表，替代本地 `lifecycleModel` 6 个合成任务（M-2026-601..606）。作用：有真对象可办。成本：另立卡（前端接线）。
  3. **使用/维修/寿命事件落库**：`mold_use` / `mold_maintenance_request` / `mold_maintenance` / `mold_maintenance_event` / `mold_life_event` 全 0，需建写端点与状态机（维修申请→计划批准→实际开工→完工→独立复验→恢复资格；`recordUse` 只记事实不发开机指令；退役/再评估只能回待资格不能直接 ready）。作用：维修与受控复用闭环。成本：另立卡。
  4. **口径边界**：`tooling/lifecycle` 的 `designLife` 未配为 `UNLIMITED`、`mold/life` 未配为 `NO_LIMIT_SET`（`maxUsageCount 0`、`mjzt` 值域无字典）；`total 6,212` 与 `tooling-design-life` 6,329 口径不同（前者全 mold 过滤，后者在用模具〔有外发维修/试模记录〕）。页面与报告须标注，不能混用。作用：口径不混。成本 0。
  5. **验证**：`moldDesignLife` 行数从 0 变 >0 且 `tooling-design-life` 返回非 null；`mold_use` / `mold_maintenance*` / `mold_life_event` 行数 > 0；`tooling/lifecycle` 的 `remainingLife` 可算。
- 待用户决策：写入 `Q0-待用户决策.md`（D-29）：维修申请/计划批准/实际作业/独立复验/恢复资格/退役/再评估岗位与时限（页面 5 个合成岗位）；6,329 个在用模具设计寿命由谁录（当前全 null）；`moldDesignLife` 是否与 `moldLifePolicy` 合并口径；维修结束不自动恢复资格的规则是否作为硬约束。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是**。依据：模具维修申请（编制岗）→ 计划批准（批准岗）→ 实际维修/使用记录（作业岗）→ 独立复验与恢复资格（技术岗）→ 退役/再评估（技术岗）跨 5 个岗位；页面规则「维修结束不等恢复生产、恢复资格不解除占用」；现有 `mold_maintenance*`、`mold_life_event` 全 0，表达不了「谁申请、谁批准、谁复验、谁授资格」。
- Q2 若需要，协同怎么建模：发起＝维修申请编制岗（planner）按原位置与维护计划发起；承接＝获权计划批准岗（approver）批准、实际维修岗（worker）开工/完工并记使用、独立复验/退役评估岗（technical）决定恢复资格或退役；前置＝原 mold/version + 当前位置/control/head + 占用 + 寿命期初 + 维护历史；时限＝无真源，不编，登记 Q0；证据＝`mold_maintenance_request`（申请/批准）+ `mold_maintenance_event`（实际作业）+ `mold_use` / `moldDesignLife`（使用与寿命）+ `mold_life_event`（资格/退役）+ 复验记录；关闭＝复验通过且独立恢复资格，或退役/再评估回到待资格。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本节点产生**交接**（维修完工交独立复验、复验后交资格恢复）与**待办**（待批准/待开工/待复验/待恢复资格/待录设计寿命）；不直接产生消息。边界：维修/使用/寿命事件是业务事实（落库），交接是责任转移，待办是给承接岗的入口。
- Q4 与腾讯 IM 群关系：**是**。维修申请待批准、完工待复验、资格待恢复、设计寿命未录入等可推送到模具群/设备群，作为**群内可认领/确认通知**（责任岗确认 → 回执落对应事件表）；是否强制回执待用户定（Q0）。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**（办理/表单型：生命周期任务列表 + 使用/寿命列表 + 维修申请/作业列表 + 设计寿命录入表；页头统计）。
- 实际是否有数据列表：**部分有**。`DesignLifePanel` 有真列表（6,329 个在用模具，分页 10/页，设计寿命全 null 可录入）；页头 `TlRealSummary` 有真实统计文本；主办理区「生命周期任务」为本地 `lifecycleModel` 6 个合成案例（M-2026-601..606）。
- 列表入口/位置：页头 `TlRealSummary`（现有数据模具与保养口径）；`DesignLifePanel`（设计寿命录入面板）；主区 `mold-review`（当前模具维护）+ `lifecycle-queue`（生命周期任务 6 个独立任务）+ 5 页签（maintenance/use/qualification/expense/history）。
- 数据来源端点：页面调用 `GET /api/tnet/page/tooling-lifecycle-summary`、`GET /api/tnet/page/tooling-design-life`、`POST /api/tnet/page/tooling-design-life`；真实相关未接：`/api/tnet/tooling/lifecycle`（total 6,212）、`/api/tnet/mold/life`（total 6,212）。
- 真实数据探查：`mold_use` 0、`mold_maintenance` 0、`mold_maintenance_request` 0、`mold_maintenance_event` 0、`mold_life_event` 0；`records_data kind=moldDesignLife` 0；`tooling-design-life` total 6,329（`designLifeCounts` 全 null）；`tooling/lifecycle` 6,212（designLife 0 / remainingLife null / status UNLIMITED）；`mold/life` 6,212（maxUsageCount 0 / NO_LIMIT_SET / statusRaw 03）；证据 E1–E5。
- 是否有行内点选/详情入口：有（任务列表可切、DesignLifePanel 行内输入+保存；抽屉 `lifecycle-detail` 展示来源/路线/步骤/对象/历史），但主办理区无真行可点；DesignLifePanel 有真行可录入。
- 若「应有而无」或「有端面无数据」：**为什么没数据**：`mold_use` / `mold_maintenance*` / `mold_life_event` 全 0 + `moldDesignLife` 0 → MOLD-01 无验收资格、MOLD-02 无保管交接；6,329 个在用模具设计寿命未录入（全 null）；主办理区未接 `tooling/lifecycle` / `mold/life`。**缺口方案**：按 §⑤ 步骤 2–4：录设计寿命 → 接真使用/寿命列表 → 落维修/使用/寿命事件表。只写文档，不改代码。

## 证据
```text
$ curl -s "http://localhost:8080/api/tnet/page/tooling-lifecycle-summary"
summary: molds=10924, acceptances=0, custodyControls=0, legacyUsage=6805, legacyMoldInfo=1692

$ curl -s "http://localhost:8080/api/tnet/page/tooling-design-life?page=1&pageSize=2"
total 6329
items: (012003-3 designLifeCounts null recordedBy "" recordedAt ""), (130844-1 null)
note: 在用模具清单（有外发维修或试模记录的模具）；现有数据 1,692 套模具全部没有设计寿命字段——
  未录入显示 null，剩余寿命 = 设计寿命 − 已用模次（未录入显示 —）。

$ curl -s "http://localhost:8080/api/tnet/tooling/lifecycle?pageSize=1"
total 6212, item 140064-1: usedCount 9, designLife 0, remainingLife null, status UNLIMITED
note: designLife 来自 moldLifePolicy；未配则 UNLIMITED（不假装有设计寿命）

$ curl -s "http://localhost:8080/api/tnet/mold/life?pageSize=1"
total 6212, item 140064-1: usageCount 9, maxUsageCount 0, status NO_LIMIT_SET, statusRaw 03, totalShots 213.3
note: maxUsageCount 来自 moldLifePolicy；mjzt 值域无字典，原值在 statusRaw

$ psql mes_shard_01 -Atc "select 'mold_use',count(*) ... ; records_data kind=moldDesignLife"
mold_use 0 / mold_maintenance 0 / mold_maintenance_request 0 / mold_maintenance_event 0 /
mold_life_event 0 / mold 10924；records_data kind=moldDesignLife 0 行

$ grep -rn "fetch|api/tnet" client/renderer/src/pages/d/toolingLifecycleVisual/
DesignLifePanel.tsx: GET/POST /api/tnet/page/tooling-design-life（真读写）
ToolingLifecycleWorkspace.tsx: 仅 useToolingLifecycleSummary；主区 lifecycleModel.ts 6 个合成任务 M-2026-601..606
```

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：模具设计寿命、使用/维修/寿命事件与受控复用；维修完工不自动恢复资格，退役再评估只能回待资格。
- **为什么这样设计**：寿命事实与资格分列；维修后需独立复验；退役/再评估不直接回到 ready（08、03 §5）。
- **对业务的强化与提升**：6,329 个在用模具设计寿命实录入口已接（GET/POST）；6,805 条使用记录可查；维修/寿命可追。
- **边界与约束**：6,212（全 mold 过滤）与 6,329（在用待录设计寿命）口径不混；`moldDesignLife` 全 null 不补默认。
- **旧系统痛点 → 本设计回应**：mold_use/mold_maintenance*/mold_life_event 0、tooling-design-life 6,329 全 null；旧页寿命靠本地；新设计寿命事件落表、维修结束不自动恢复资格为硬约束。
- **设计依据**：`08-模具工装与模具岗位.md` §3；`03-端到端业务链与统一动作契约.md` §5。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`moldDesignLife` 0；`mold_use`/`mold_maintenance*`/`mold_life_event` 0；`tooling-design-life` 6,329 全 null 一致。
- **审查结论与补强**：方案成立；补强：维修结束不自动恢复资格为硬约束；设计寿命由模具岗实录；`tooling/lifecycle` 与 `mold/life` 两口径标注。
- **Q0 建议 ★最佳复核**：D-29 保持 ★A（口径已核清：`tooling-design-life` 6,329 = 老库 `modelInOut` ∪ `mjsyjl` 按 `mjbh` 去重，`tooling/lifecycle` 6,212 仅 `mjsyjl`；设计寿命由模具岗按 6,329 在用清单实录；维修/使用/寿命事件落表；维修结束不自动恢复资格为硬约束）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 22px / 字号 29px / 行高 2；surface 5 块、说明 10 处、无 fetch。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：为什么没数据：mold_use / mold_maintenance* / mold_life_event 全 0 + moldDesignLife 0 →（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：有页签/步骤块但无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：MOLD-02 借还、位置与实际交接（tooling-custody，N21） / EQ-01 设备定义、能力与投用（equipment，N23，菜单07 设备与资源）；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：保留设计寿命真录入；补使用/维修/寿命事件表与端点；顶部「寿命录入 → 使用累计 → 维修 → 受控复用」节点条；说明收进抽屉。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 2 批已出）**：`04-执行记录/线框图-N22-使用寿命维护与受控复用-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

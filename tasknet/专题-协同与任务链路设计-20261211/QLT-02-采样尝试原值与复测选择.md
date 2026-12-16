task: N34
# QLT-02 采样、原值与检验结果 研究报告

- 检查项：N34（菜单09 · 质量与处置 · 来源：§7.1 菜单09）
- 左侧菜单：第 9 个菜单 · 质量与处置（路由：`inspection`）
- 页段：QLT-02 ｜ 顶部业务链归属：production/quality
- 前置节点 / 后置节点：QLT-01 标准与检验准备（`inspection-standards`，N33） / QLT-03 隔离品用途与处置（`quality`，N35）
- 检查日期：2026-12-15

**开工三段备案（R11）**：形态预判＝办理/表单型（样件与保管 / 实际尝试 / 原观察与选择 / 结果与历史；另有物理测量工作面）+ 看板统计型（页头真数底）；只读探针清单＝`/page/inspection` 路由渲染 → `InspectionRoot.tsx` / `InspectionWorkspace.tsx` / `PhysicalMeasurementWorkspace.tsx` / `useInspectionReality.ts` → `/api/tnet/page/inspection-samples-reality` → `quality_sampling_*` / `quality_measurement_attempt*` / `quality_observation*` / `quality_result_*` / `inspection` / `inspection_result` 表真实行数；成本＝1 卡、一次只读探针 + 一份报告。

## 0. 形态判定
- 形态：办理/表单型（主）+ 看板/统计型（页头真数底）
- 判断依据：该节点能力是「先认清真实样件，再看实际发生了什么，最后明确本结果集采用哪条观察」——4 页签（样件与保管 / 实际尝试 / 原观察与选择 / 结果与历史）+ 物理测量工作面（登记实际采样、准备本组测量、开始、取消、逐件物理效果、核对补记）。不是台账。

## ① 有没有数据表/数据
- 结论：**采样集合、测量尝试、原值观察、结果集、结果决策、放行表全部 0 行**；`inspection` 与 `quality_characteristic` 各 1 行 LEGACY 占位；可对照的真数据是收货单 4,610 张 / 物料批 6,413 批。
- 实查证据：E1、E2、E3：
  - 真实表名（`information_schema` 确认）：`inspection`、`inspection_result`、`quality_sampling_collection`、`quality_sampling_collection_amendment`、`quality_sample_group`、`quality_sample_piece`、`quality_sample_piece_control`、`quality_sample_piece_event`、`quality_sample_result_choice`、`quality_sample_storage_location`、`quality_sample_use`、`quality_sample_handling_policy_revision`、`quality_measurement_attempt`、`quality_measurement_attempt_control`、`quality_measurement_attempt_coverage`、`quality_measurement_attempt_piece`、`quality_measurement_attempt_piece_outcome`、`quality_measurement_attempt_resolution`、`quality_observation`、`quality_observation_evidence`、`quality_result_set_revision`、`quality_result_decision`、`quality_release*` 等。
  - 行数：上述采样/尝试/观察/结果/放行表**全部 0**；`inspection` **1**（`LEGACY_DEFAULT_inspection`，draft 占位）、`inspection_result` 0、`quality_characteristic` 1（LEGACY 占位）、`goods_receipt` 4,610、`material_lot` 6,413。
  - 端点实测：`/api/tnet/page/inspection-samples-reality` → `summary {collections 0, requirements 0, observations 0, attempts 0, characteristics 1, inspections 1, inspectionResults 0, inspectionsReal 0, receipts 4,610, lots 6,413}`；页面 `describeInspectionReality` 输出：「现有数据：检验单 0 张（另有 1 行迁移锚点）、检验结果 0、原值观察 0、测量尝试 0；可对照收货单 4,610 张 / 物料批 6,413 批」。

## ② 页面是否符合该形态
- 页面实际调用的端点：`InspectionRoot` → `InspectionWorkspace` / `PhysicalMeasurementWorkspace`，通过 `useInspectionReality` 调 `GET /api/tnet/page/inspection-samples-reality`（真底数；加载不冒充 0、失败保留 error 不兜底造数）；页面页头/说明显示 `describeInspectionReality(rz)` 真文本。
- 主办理区：**合成模型**：
  - `InspectionWorkspace`（检验原值、结果选择与实样保管）：4 页签 `sample`（样件与保管）/ `attempt`（实际尝试）/ `values`（原观察与选择）/ `history`（结果与历史）；`inspectionModel.ts` 本地 reducer（`taskDefinitions`、`initialInspectionState`、`currentCase`；`commit(type)` 只改本地；含 `reconcile / dispose` 等）；`inspectionModel` 注释 H5（2026-12-12）已把三视图里「林工/陈工/周工」虚构人名去掉，只留岗位名。
  - `PhysicalMeasurementWorkspace`（采样与实际测量）：`physicalSession` 本地 reducer，合成 9 个场景（`normal / retest / native / mixedUnknown / failedDamaged / shared / independent / unknownCustody / actualReconciliation` 等），合成 `physicalSources` 含 `S.actors`、样件与集合编号、状态机（record→reserve→start→cancel→outcome→reconcile）；页面提示「返回采样与实际测量」；全部本地状态，无服务端写端点调用。
  - `InspectionRoot` 的「生产批次待检任务 / 本单来料待检资料」读本地快照 `pln01-production-sources-v1`、`purchase-order.session.v1`、`receiving.purchase-arrival-preparation.v1`、`pln09-inspection-task:<order>`；另有 `PublishedStandardInspection` / `InspectionIndicator` 等组件。
- 是否符合：**部分符合**。页头真数底与 `describeInspectionReality` 已接（检验单 0/结果 0/观察 0/尝试 0；可对照收货 4,610 / 批次 6,413）；主区为本地合成案例（场景/样件/人员为合成），无真采样/尝试/观察可办，无写端点。
- 若「无数据」：**为什么没数据**：`quality_sampling_collection` / `quality_measurement_attempt` / `quality_observation` / `quality_result_set_revision` 等全 0；`inspection` 仅 1 条 LEGACY 锚点 draft（`inspectionsReal 0`）；上游 QLT-01 标准/检验准备全 0（N33）→ 无开立的待检任务可采样。不是页面没接，是采样/观察承接表全空 + 主区未接真写端点。

## ③ 前序→本节点状态衔接
- 上一节点：QLT-01 标准与检验准备（N33）
- 上一节点结束态：工序标准集正式版 / 特性定义 / 采样方法 / 检验准备与开立待检任务（`quality_plan_*` / `quality_characteristic_revision` / `inspection`）；当前标准/计划/特性修订全 0、`inspection` 仅 1 条占位（N33 结论）。
- 本节点能否读到：**不能（断点）**。本页要核的固定正式标准版/开立任务/样件/观察不存在（`inspection` 仅 `LEGACY_DEFAULT_inspection`，`inspectionsReal 0`；`quality_sampling_collection` 0、`quality_measurement_attempt` 0、`quality_observation` 0）；可对照的只有收货 4,610 / 批次 6,413，证据 E1–E3。

## ④ 本节点→后节点结束态
- 下一节点：QLT-03 隔离品用途与处置（N35，`quality`）
- 本节点办完应产出的可移交状态：采样集合与修订（`quality_sampling_collection` / `quality_sampling_collection_amendment`）+ 样件组/片与保管（`quality_sample_group` / `quality_sample_piece` / `quality_sample_piece_control` / `quality_sample_piece_event` / `quality_sample_storage_location` / `quality_sample_use`）+ 测量尝试（`quality_measurement_attempt*`）+ 原观察与证据（`quality_observation` / `quality_observation_evidence`）+ 结果集与每项选择（`quality_result_set_revision` / `quality_result_decision` / `quality_sample_result_choice`）+ 放行/隔离（`quality_release*`）；下游 QLT-03 按检验结果处置隔离品。
- 现在是否有可读结束态：**无**。`inspection_result` 0、`quality_result_set_revision` 0、`quality_observation` 0、`quality_measurement_attempt` 0；`inspection` 仅 1 条占位，证据 E1、E2。

## ⑤ 定性 + 方案
- 定性：**状态链断**（真数底端点已接：检验单 0 / 结果 0 / 观察 0 / 尝试 0，可对照收货 4,610 / 批次 6,413；但采样/尝试/观察/结果/放行表全 0，`inspection` 仅 1 条 LEGACY 锚点，主区为合成场景模型、无写端点）。
- 方案（只写文档，不改代码）：
  1. **保留真数底 + 不冒充 0**（已实现）：`inspection-samples-reality` 的 `describeInspectionReality` 在页头如实展示「检验单 0 张（另有 1 行迁移锚点）、检验结果 0、原值观察 0、测量尝试 0；可对照收货单 4,610 / 物料批 6,413」；`loading` 不冒充 0、失败保留 error。作用：口径不失真。成本 0。验证：curl 端点实返。
  2. **采样/尝试/观察/结果写端点落库**：`quality_sampling_collection`、`quality_sample_group/piece*`、`quality_measurement_attempt*`、`quality_observation*`、`quality_result_set_revision`、`quality_result_decision`、`quality_release*` 全 0，需建服务端写端点与状态机：采样集合/实样保管 → 准备/开始/取消/逐件效果/补记核对 → 原观察与独立选择（每项只选一条、未选保留）→ 结果集版本 → 判定/放行另办。作用：检验闭环。成本：另立卡。
  3. **合成场景隔离/标注**：`PhysicalMeasurementWorkspace` 9 个合成场景与 `S.actors`、`InspectionWorkspace` 的本地案例应明确标为对照或按真底阻断（与 EQ-01/02、ENE-01 方式一致），避免被误读为真采样/真测量。作用：不误读。成本：前端另立卡。
  4. **上游打通**：需 QLT-01 产出正式标准版并开立待检任务（`inspection` 非占位），以及 WH-01 收货/WH-02 批次数据作为待检来源；当前 `receipts 4,610 / lots 6,413` 可作对照（非检验事实）。作用：链条打通。成本：随 N33。
  5. **验证**：`quality_sampling_collection` / `quality_measurement_attempt` / `quality_observation` 行数从 0 变 >0；`inspection` 出现非 `LEGACY_DEFAULT` 正式行；`inspection-samples-reality.inspectionsReal` 翻 >0；QLT-03 能按检验结果读到隔离/放行依据。
- 待用户决策：写入 `Q0-待用户决策.md`（D-41）：采样/测量/观察/结果选择岗位与时限（页面 4 页签与物理测量 6 动作）；`inspection`/`quality_characteristic` 占位是否清；复测/独立批准与「同一原包已确认」规则口径；合成场景与人员是否清空；检验单编号/结果集版本规则（无真源）。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是**。依据：采样由采样/测量人员登记实际实样与逐件物理效果、独立测量尝试由不同人员执行（复测需独立批准与原尝试）、原观察与结果选择由检验责任岗独立选择；页面规则「操作者与报告人可追」「每项采样用途在本次结果中只选一条；未选原观察保留」「判定和放行另办」「录入权与放行权分岗」；现有 `quality_sampling_collection` / `quality_measurement_attempt` / `quality_observation` 全 0，表达不了「谁采样、谁测、谁核、谁选结果」。
- Q2 若需要，协同怎么建模：发起＝检验责任岗按开立待检任务发起采样；承接＝采样人/测量人登记实样与逐件物理效果、独立复测执行人做复测（独立批准、保原尝试）、结果选择岗按每项用途选唯一观察；前置＝固定正式标准版 + 开立待检任务 + 真实样件/保管来源 + 方法可用性；时限＝无真源，不编，登记 Q0；证据＝`quality_sampling_collection` + `quality_measurement_attempt` + `quality_observation`（原观察不可变）+ `quality_result_set_revision` + 逐件物理效果/保管记录；关闭＝结果集版本确认并交 QLT-03 判定/放行/隔离处置。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本节点产生**交接**（采样实样交保管/测量、结果集交判定/质量处置）与**待办**（待采样/待测量/待复测/待选结果/待判定）；不直接产生消息。边界：采样/观察/结果是业务事实（落库），交接是责任转移，待办是给承接岗的入口。
- Q4 与腾讯 IM 群关系：**是**。待采样/待复测/测量异常（损坏/未知/离线）可推送到质量群/车间群，作为**群内可认领/确认通知**（检验/测量岗确认 → 回执落对应观察/尝试记录）；是否强制回执待用户定（Q0）。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**（办理/表单型：样件与保管列表 + 实际尝试列表 + 原观察与选择列表 + 结果与历史）。
- 实际是否有数据列表：**无真列表**。页头 `describeInspectionReality` 给真计数（检验单 0 / 结果 0 / 观察 0 / 尝试 0；收货 4,610 / 批次 6,413）；主区 4 页签为本地合成案例（`inspectionModel` / `physicalSession` 9 个场景），无真行可点。
- 列表入口/位置：`InspectionWorkspace` 4 页签（sample/attempt/values/history）+ `PhysicalMeasurementWorkspace` 场景/样件列表；`InspectionRoot` 模式切换与「本单来料待检资料」（本地快照）。
- 数据来源端点：页面调用 `GET /api/tnet/page/inspection-samples-reality`（唯一真请求）；无写端点调用（`ResultDraftPreview` 等仅本地预览辅助组件，无实际业务写）。
- 真实数据探查：`quality_sampling_collection` 0、`quality_sampling_collection_amendment` 0、`quality_sample_group` 0、`quality_sample_piece` 0、`quality_sample_piece_control` 0、`quality_sample_piece_event` 0、`quality_sample_result_choice` 0、`quality_sample_storage_location` 0、`quality_sample_use` 0、`quality_measurement_attempt` 0（及 control/coverage/piece/outcome/resolution 全 0）、`quality_observation` 0、`quality_observation_evidence` 0、`quality_result_set_revision` 0、`quality_result_decision` 0、`quality_release*` 0；`inspection` 1（LEGACY 占位 draft）、`inspection_result` 0、`quality_characteristic` 1（LEGACY 占位）、`goods_receipt` 4,610、`material_lot` 6,413；证据 E1–E4。
- 是否有行内点选/详情入口：有设计（页签切换、样件/场景列表、抽屉面板、历史/未知/后继），但为合成数据无真行可点。
- 若「应有而无」或「有端面无数据」：**为什么没数据**：采样/尝试/观察/结果/放行表全 0 + `inspection` 仅 1 条占位 + 上游 QLT-01 无正式标准/待检任务。**缺口方案**：按 §⑤ 步骤 2–4：建采样/观察/结果写端点 → 隔离合成场景 → 通 QLT-01 与收货批次。只写文档，不改代码。

## 证据
```text
$ curl -s "http://localhost:8080/api/tnet/page/inspection-samples-reality"
summary: collections=0, requirements=0, observations=0, attempts=0,
  characteristics=1, inspections=1, inspectionResults=0, inspectionsReal=0,
  receipts=4610, lots=6413

$ psql mes_shard_01 -Atc "select ... from inspection/quality_sample*/quality_measurement*/quality_observation* ..."
inspection 1（LEGACY_DEFAULT_inspection / draft）/ inspection_result 0 /
quality_characteristic 1（LEGACY 占位）/
quality_sampling_collection 0 / quality_sampling_collection_amendment 0 /
quality_sample_group 0 / quality_sample_piece 0 / quality_sample_piece_control 0 /
quality_sample_piece_event 0 / quality_sample_result_choice 0 / quality_sample_storage_location 0 /
quality_sample_use 0 / quality_measurement_attempt 0（+control/coverage/piece/outcome/resolution 0）/
quality_observation 0 / quality_observation_evidence 0 / quality_result_set_revision 0 /
quality_result_decision 0 / quality_release* 0；goods_receipt 4610 / material_lot 6413

$ grep -rn "fetch|api/tnet" client/renderer/src/pages/d/inspectionVisual/
useInspectionReality（inspection-samples-reality）；页面说明：
  现有数据：检验单 0 张（另有 1 行迁移锚点）、检验结果 0、原值观察 0、测量尝试 0；可对照收货单 4,610 张 / 物料批 6,413 批。
主区 InspectionWorkspace / PhysicalMeasurementWorkspace 本地 reducer（9 个合成场景；H5 已去虚构人名只留岗位名）。
```

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：采样→物理尝试→测量观察→检验结果逐环节留原值，每项只选一条观察。
- **为什么这样设计**：原值不可覆盖、未选保留、操作者与报告人可追、判定放行另办（07 §2）。
- **对业务的强化与提升**：收货 4,610/批次 6,413 可作对照；采样与原值链从 0 起建。
- **边界与约束**：检验单/结果/观察/尝试表全 0；`inspection` 1 LEGACY；9 个合成场景须隔离。
- **旧系统痛点 → 本设计回应**：检验单仅 1 条 LEGACY 锚点、采样/尝试/观察/结果表全 0，旧页主区为合成场景；新设计保留真数底（可对照收货 4,610 / 批次 6,413）且不把缺数冒充 0，采样→尝试→观察→结果→放行分步落库、原值观察不被覆盖。
- **设计依据**：`07-质量化验追溯与客诉岗位.md` §2；`266–272-U21` 采样与结果契约。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`inspection-samples-reality` 全 0；`quality_sampling_collection`/`quality_measurement_attempt`/`quality_observation`/`quality_result` 0；`inspection` 1。
- **审查结论与补强**：方案成立。补强：原值写入 append-only（观察/尝试只增不改），检验人与报工人分离；上游依赖 N33 正式标准。
- **Q0 建议 ★最佳复核**：D-41 维持 ★A（采样/尝试/观察/结果写端点，每项只选一条观察、未选保留、判定放行另办，合成场景隔离）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 35px / 字号 29px / 行高 2；surface 1 块、说明 0 处、无 fetch。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：为什么没数据：采样/尝试/观察/结果/放行表全 0 + inspection 仅 1 条占位 + 上游 QLT-01 无正式标准/待检任务。缺口方案：按 §⑤ 步（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：QLT-01 标准与检验准备（inspection-standards，N33） / QLT-03 隔离品用途与处置（quality，N35）；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：保留真底数空态；补采样/尝试/观察/结果/放行表与端点；顶部「待检 → 采样 → 测量 → 判定/放行」节点条；紧凑左队列右检验单。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 2 批已出）**：`04-执行记录/线框图-N34-采样尝试原值与复测选择-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

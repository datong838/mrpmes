task: N33
# QLT-01 标准与检验准备 研究报告

- 检查项：N33（菜单09 · 质量与处置 · 来源：§7.1 菜单09）
- 左侧菜单：第 9 个菜单 · 质量与处置（路由：`inspection-standards`）
- 页段：QLT-01 ｜ 顶部业务链归属：quality
- 前置节点 / 后置节点：WH-05 运输、签收、退回与费用（`transport-delivery`，N32） / QLT-02 采样、原值与检验结果（`inspection`，N34）
- 检查日期：2026-12-15

**开工三段备案（R11）**：形态预判＝办理/表单型（工序标准集 / 检验准备 / 采样方法 / 方法可用性 / 特性定义）+ 配置/规则型（标准与方法版本）+ 列表（标准清单）；只读探针清单＝`/page/inspection-standards` 路由渲染 → `InspectionStandardsRoot.tsx` / `InspectionStandardsWorkspace.tsx` / `useInspectionStandard.ts` / `standardsModel.ts` → `/api/tnet/page/inspectionStandards`、`/api/tnet/page/qualityStandards` → `quality_plan_*` / `quality_characteristic*` / `inspection` / `inspection_result` 表与 `records_data` kind 真实行数；成本＝1 卡、一次只读探针 + 一份报告。

## 0. 形态判定
- 形态：办理/表单型（主）+ 配置/规则型（标准版本/方法/特性定义）+ 列表
- 判断依据：该节点能力是「明确依据哪版标准，为哪个批次、用途和时间准备检验」——工序标准集（来源/判据/样本/方法）→ 检验准备（批次/用途/正式版）→ 采样方法与可用性 → 特性定义；另有独立标准与检验准备 / 生产批次待检任务两个入口切换。

## ① 有没有数据表/数据
- 结论：**只有老库 7 个检验项类型字典是真的（`legacy.full.qaItemType` 7 行）；标准清单 0 条、`quality_plan_*` / `quality_characteristic_revision` 全 0，`inspection` / `quality_characteristic` / `quality_plan_revision` 各 1 行 LEGACY 占位**。
- 实查证据：E1、E2、E3：
  - 真实表名（`information_schema` 确认）：`inspection`、`inspection_result`、`quality_characteristic`、`quality_characteristic_revision`、`quality_plan_revision`、`quality_plan_item`、`quality_plan_item_criterion_source`、`quality_plan_set_revision`、`quality_plan_set_member`、`quality_sample_group`、`quality_sampling_collection` 等 50+ 张 `quality_*`。
  - 行数：`inspection` **1**（`inspection_no=LEGACY_DEFAULT_inspection`，`status=draft`，占位）；`inspection_result` 0；`quality_characteristic` **1**（`LEGACY_DEFAULT_quality_characteristic`，value_kind numeric，status active，占位）；`quality_characteristic_revision` 0；`quality_plan_revision` **1**（`revision_no=1 / status=draft / operation_type_id NULL`，占位）；`quality_plan_item` 0、`quality_plan_item_criterion_source` 0、`quality_plan_set_revision` 0、`quality_plan_set_member` 0；其余 `quality_*` 表全 0（如 `quality_case`、`quality_measurement_attempt`、`quality_sample_group` 等）。
  - `records_data` kind：`legacy.full.qaItemType` **7**、`legacy.schema.qaItem` 1（schema 探针）、`legacy.schema.qaItemRecorder` 1（schema 探针）。
  - 端点实测：`page/inspectionStandards` → `itemTypes` 7 条（化学成分 / 外观质量 / 机械性能/力学 / 产品尺寸 / 模具质检 / 好灵通机械/力学 / 上海航益机械/力学）、`totalItemTypes 7`、`standards []`、`totalStandards 0`、`sourceCounts {qaItem 1, qaItemRecorder 1}`；note：「现有数据只有 7 个检验项类型；检验项与检验记录表只有表结构记录、没有任何数据，所以标准清单为空。这里不生成示意标准，编制标准请在前端工作区按固定方法流程办理。」；`page/qualityStandards` → `items []`、`total 0`；note：「来料检验标准台账（决策 C3：标准全列——国标/客户特殊要求/不免检由质量部录）。现有数据只有 7 行检验项目类型字典，无抽样方案与 AQL。」

## ② 页面是否符合该形态
- 页面实际调用的端点：`InspectionStandardsRoot` / `InspectionStandardsWorkspace` → `useInspectionStandardSummary` → `GET /api/tnet/page/inspectionStandards`（唯一真请求；`stdSum` 用于页头真实计数）；`InspectionStandardsRoot` 另有 3 个模式切换按钮（独立标准与检验准备 / 生产批次待检任务 / 方法标准对照 `methodVisualHandoff`），生产批次读本地快照 `pln01-production-sources-v1` / `pln07-actual-report:<order>`。
- 主办理区：**本地 `standardsModel.ts` reducer**：4 个合成案例（`normal / missing / changed / unknown`，标题如「编制一版标准，固定到检验任务」）；5 个资源（`plan` 工序标准集 / `inspection` 检验准备 / `method` 采样方法 / `availability` 方法可用性 / `characteristic` 特性定义·受权子任务）；3 个岗位（编制 / 检验准备岗、获权发布 / 开立岗、字典专责岗（另授））；`resourceDefinitions` 命令编码 `quality.plan.createDraft / reviseDraft / publishDraftPlan`、`quality.inspection.createDraft / reviseDraft / openInspection`、`quality.samplingMethod.*`、`dictionary.qualityCharacteristic.*`；页面标「标准与检验准备 · 本地办理」；`evidenceText` 为合成值（`PLAN-2026-VALIDATION-08`、`SCOPE-v4`、`INSPECTION-2026-VALIDATION-08`）；发布只在本地生成 `LOCAL-PLAN-v4` / `LOCAL-INSPECTION-NEW-01`，无写端点调用。
- 是否符合：**部分符合**。页头真计数（7 个检验项类型 / 标准 0 条 / qaItem 1 schema 探针）已接；但**未把 `standards:[]` / `totalStandards:0` 做成标准空列表**（`stdSum` 只取了 itemTypes/standards/qaItem），主区是「本地办理」合成案例（normal/missing/changed/unknown 与 SPEC-v5/ROUTE-v2/METHOD-v3 等），无真标准可办。
- 若「无数据」：**为什么没数据**：`quality_plan_revision` 仅 1 行占位（operation_type_id NULL）、`quality_plan_item` / `quality_characteristic_revision` / `quality_plan_set_*` 全 0；`inspection` 1 行 LEGACY_DEFAULT 占位；老库 `qaItem` / `qaItemRecorder` 仅 schema 探针，只有 `qaItemType` 7 行字典 → 标准、判据、样本、方法、特性定义都从未建立；上游 WH-05 运输/退回全 0（N32）。不是页面没接，是标准/计划承接表全空 + 主区本地合成。

## ③ 前序→本节点状态衔接
- 上一节点：WH-05 运输、签收、退回与费用（N32）
- 上一节点结束态：运输责任/路线/事件/退回许可/运费费用（`transport_*` / `return_authorization` / `transport_freight_*`）；当前全 0（N32 结论）。
- 本节点能否读到：**部分能**。可读到 7 个检验项类型字典（`page/inspectionStandards.itemTypes`）与 7 行 `legacy.full.qaItemType`；但标准/判据/样本/方法/特性定义与检验准备全 0（占位各 1），新流程无前置原件可固定采用；`qualityStandards` 0 条，`inspection` 占位 1，证据 E1–E3。

## ④ 本节点→后节点结束态
- 下一节点：QLT-02 采样、原值与检验结果（N34，`inspection`）
- 本节点办完应产出的可移交状态：工序标准集正式版与修订（`quality_plan_revision` / `quality_plan_item` / `quality_plan_item_criterion_source` / `quality_plan_set_revision` / `quality_plan_set_member`）+ 特性定义与修订（`quality_characteristic` / `quality_characteristic_revision`）+ 采样方法与可用性（`quality_sample_group` / `quality_sampling_collection` 等）+ 检验准备/开立待检任务（`inspection` 正式行）；下游 QLT-02 按固定正式标准版采样、测原值、出检验结果。
- 现在是否有可读结束态：**无**。`quality_plan_revision` 仅 1 行占位（draft/operation_type NULL）、`quality_plan_item` / `quality_characteristic_revision` 0；`inspection` 仅 `LEGACY_DEFAULT_inspection` 占位 draft，证据 E1、E3。

## ⑤ 定性 + 方案
- 定性：**状态链断**（有 7 个真实检验项类型字典可列、页头真计数已接；但标准清单 0 条、`quality_plan_*` / `quality_characteristic_revision` 全 0、`inspection` / `quality_characteristic` / `quality_plan_revision` 仅占位 1 行；主区为「本地办理」合成案例、无写端点）。
- 方案（只写文档，不改代码）：
  1. **保留真计数 + 补标准空列表**：`page/inspectionStandards` 返回 `itemTypes 7 / standards [] / totalStandards 0`，页头应显性写明「7 个检验项类型、标准 0 条；不生成示意标准」；`page/qualityStandards`（total 0，决策 C3 标准全列）可作为标准清单来源。作用：口径不失真、标准空态可见。成本 0/小改（另立卡）。
  2. **标准/方法/特性写端点落库**：`quality_plan_revision`（正式版）、`quality_plan_item`、`quality_plan_item_criterion_source`、`quality_plan_set_revision/member`、`quality_characteristic_revision`、`quality_sample_group` 等全 0，需建与 5 资源（plan/inspection/method/availability/characteristic）对应的服务端写端点与状态机：编制草稿 → 校验/批准 → 发布新版（不改历史固定采用）→ 检验准备（批次/用途/正式标准版）→ 开立待检任务。作用：标准与检验准备闭环。成本：另立卡。
  3. **主区合成案例隔离/标注**：`standardsModel` 4 个合成案例（含 SPEC-v5/ROUTE-v2/METHOD-v3 等）应明确标为「本地对照」或按真底空态阻断（与 EQ-01/02、ENE-01 方式一致）。作用：不误读合成标准为真标准。成本：前端另立卡。
  4. **老库 7 类字典与真实标准**：`legacy.full.qaItemType` 7 行是字典，可作为标准编制时的检验项类型选项；`qaItem`/`qaItemRecorder` 仅 schema 探针（各 1），不是真实检验项/记录，不得当数据展示；抽样方案与 AQL 无真源（`qualityStandards` note 明说）。用途：明确哪些真哪些空。成本 0。
  5. **验证**：`quality_plan_revision` 出现非占位行且 `quality_plan_item` >0；`inspection` 出现非 `LEGACY_DEFAULT` 正式行；`page/qualityStandards` 非空；QLT-02 能按开立任务读到固定标准版。
- 待用户决策：写入 `Q0-待用户决策.md`（D-40）：标准/方法/特性/检验准备的岗位与时限（页面 3 岗：编制·检验准备岗、获权发布·开立岗、字典专责岗）；抽样方案与 AQL 从哪来（现有数据无）；老库 7 类检验项类型是否作为标准编制字典；`quality_characteristic`/`quality_plan_revision`/`inspection` 占位是否清；「标准全列——国标/客户特殊要求/不免检由质量部录」的录入范围。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是**。依据：标准编制（编制/检验准备岗）→ 获权发布/开立岗发布（工序标准集发布影响多道工序、发布新版不改历史固定采用）→ 检验准备与开立待检；特性定义是字典专责岗（另授）的受权子任务，页面明写「不能因为位于质量页面就让检验员修改指标定义」；现有 `quality_plan_revision` 仅占位、`quality_plan_item` 0，表达不了「谁编制、谁批准发布、谁定义特性、谁开立检验」。
- Q2 若需要，协同怎么建模：发起＝编制/检验准备岗（compiler）按客户/工序/用途/适用窗/规格与路线版本编制标准集/方法/检验准备；承接＝获权发布/开立岗（reviewer）校验批准发布并开立待检、字典专责岗（dictionary）定义特性与修订；前置＝规格与路线正式版、客户标准原证据、适用政策、样品/方法可用性；时限＝无真源，不编，登记 Q0；证据＝`quality_plan_revision`（正式版）+ `quality_plan_item` + `quality_plan_item_criterion_source` + `quality_characteristic_revision` + `inspection`（开立任务）；关闭＝标准发布 + 检验准备完成并开立待检任务，交 QLT-02 采样检验。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本节点产生**交接**（标准发布交 QLT-02 采样检验、特性定义交检验）与**待办**（待编制/待校验批准/待发布/待开立检验）；不直接产生消息。边界：标准/判据/方法/特性是业务事实（落库），交接是责任转移，待办是给承接岗的入口。
- Q4 与腾讯 IM 群关系：**是**。新标准待校验、方法即将停用/失效、待检任务已开立可推送到质量群/工艺群/车间群，作为**群内可认领/确认通知**（责任岗确认 → 回执落发布/开立记录）；是否强制回执待用户定（Q0）。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**（标准清单 + 检验项类型字典 + 样本/方法/特性列表 + 待检任务列表）。
- 实际是否有数据列表：**部分有**。`page/inspectionStandards.itemTypes` 有 7 条真实检验项类型字典可列；`standards []` / `totalStandards 0` 标准清单为空（如实空）；`page/qualityStandards` 0 条；主办理区为「本地办理」合成案例（4 个案例 + 5 资源），无真标准/任务列表。
- 列表入口/位置：`InspectionStandardsRoot` 顶部模式切换（独立标准与检验准备 / 生产批次待检任务 / 方法标准对照）；主区 `standard-center`（对象/资源 5 个）+ 抽屉 `standard-detail`；`page/inspectionStandards` 供页头计数。
- 数据来源端点：页面调用 `GET /api/tnet/page/inspectionStandards`（itemTypes 7 / standards [] / totalStandards 0 / qaItem 1）；真实相关未接：`GET /api/tnet/page/qualityStandards`（total 0，来料检验标准台账）。服务端另有 `page/qualityStandards`（POST）、`quality/exemption/scope`、`inspection/submitResult`、`inspection/pending`（p2-gap 声明，GET `/api/tnet/inspection/pending` 非 page 前缀）。
- 真实数据探查：`inspection` 1（LEGACY_DEFAULT_inspection draft）、`inspection_result` 0、`quality_characteristic` 1（LEGACY_DEFAULT_quality_characteristic）、`quality_characteristic_revision` 0、`quality_plan_revision` 1（revision_no 1 / draft / operation_type NULL）、`quality_plan_item` 0、`quality_plan_item_criterion_source` 0、`quality_plan_set_revision` 0、`quality_plan_set_member` 0；`records_data` kind `legacy.full.qaItemType` 7 / `legacy.schema.qaItem` 1 / `legacy.schema.qaItemRecorder` 1；证据 E1–E4。
- 是否有行内点选/详情入口：有设计（5 个资源切换、抽屉 `standard-detail`、步骤面板、校验/批准面板），但为合成案例无真行可点。
- 若「应有而无」或「有端面无数据」：**为什么没数据**：标准/计划/特性修订表全 0 + 占位 1 行；老库 qaItem 仅 schema 探针；上游 WH-05 未产出。**缺口方案**：按 §⑤ 步骤 1–3：显性标准空态 → 建标准/方法/特性写端点 → 隔离合成案例。只写文档，不改代码。

## 证据
```text
$ curl -s "http://localhost:8080/api/tnet/page/inspectionStandards"
itemTypes: 7（化学成分 / 外观质量 / 机械性能/力学 / 产品尺寸 / 模具质检 / 好灵通机械/力学 / 上海航益机械/力学）
totalItemTypes=7, standards=[], totalStandards=0, sourceCounts={qaItem:1, qaItemRecorder:1}
note: 现有数据只有 7 个检验项类型；检验项与检验记录表只有表结构记录、没有任何数据，
  所以标准清单为空。这里不生成示意标准，编制标准请在前端工作区按固定方法流程办理。

$ curl -s "http://localhost:8080/api/tnet/page/qualityStandards"
{"items":[],"total":0,...}
note: 来料检验标准台账（决策 C3：标准全列——国标/客户特殊要求/不免检由质量部录）。
  现有数据只有 7 行检验项目类型字典，无抽样方案与 AQL。

$ psql mes_shard_01 -Atc "select ... from quality_* / inspection ..."
inspection 1（LEGACY_DEFAULT_inspection / draft）/ inspection_result 0 /
quality_characteristic 1（LEGACY_DEFAULT_quality_characteristic）/ quality_characteristic_revision 0 /
quality_plan_revision 1（revision_no 1 / draft / operation_type_id NULL）/
quality_plan_item 0 / quality_plan_item_criterion_source 0 / quality_plan_set_revision 0 /
quality_plan_set_member 0；其余 quality_* 表全 0
records_data: legacy.full.qaItemType 7 / legacy.schema.qaItem 1 / legacy.schema.qaItemRecorder 1

$ grep -rn "fetch|api/tnet" client/renderer/src/pages/d/inspectionStandards/
仅 useInspectionStandard（page/inspectionStandards）；主区 standardsModel.ts 本地 reducer：
  cases normal/missing/changed/unknown；resources plan/inspection/method/availability/characteristic；
  evidenceText 合成 PLAN-2026-VALIDATION-08 / SCOPE-v4 / METHOD-v3；发布 LOCAL-PLAN-v4 / LOCAL-INSPECTION-NEW-01。
```

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：质量标准/方法/特性版本化编制，并形成待检队列。
- **为什么这样设计**：标准发布新版不改历史固定采用；特性定义仅字典专责岗可改；抽样/AQL 由业务给（07-质量化验追溯与客诉岗位）。
- **对业务的强化与提升**：老库 7 类检验项类型可作编制字典；标准/方法/特性/检验准备同源；待检队列可下钻。
- **边界与约束**：`quality_plan_revision` 1 占位、`inspection` 1（LEGACY）、`quality_characteristic` 1；4 个合成案例须隔离。
- **旧系统痛点 → 本设计回应**：inspection 仅 1 条 LEGACY、quality_plan_item 0、7 类字典只是选项；旧页拿 7 类当标准；新设计标准/抽样参数业务给后落表、发布不改历史采用。
- **设计依据**：`07-质量化验追溯与客诉岗位.md` §1–§2；`248–265-U21` 采样方法契约群。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`/page/inspectionStandards` itemTypes 7；`quality_plan_revision` 1、`quality_plan_item` 0、`inspection` 1；`quality_characteristic` 1。
- **审查结论与补强**：方案成立。补强：先隔离合成案例；7 类字典只作选项不作标准行；抽样/AQL 业务给后落表。
- **Q0 建议 ★最佳复核**：D-40 维持 ★A（7 类字典作编制选项、5 资源落写端点、发布不改历史采用、抽样/AQL 业务给、占位清）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 24px / 字号 29px / 行高 2；surface 0 块、说明 0 处、无 fetch。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：为什么没数据：标准/计划/特性修订表全 0 + 占位 1 行；老库 qaItem 仅 schema 探针；上游 WH-05 未产出。缺口方案：按 §⑤ 步骤 1–3：（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：WH-05 运输、签收、退回与费用（transport-delivery，N32） / QLT-02 采样、原值与检验结果（inspection，N34）；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：接质量真实计数；补质量标准/计划/特性表与写端点（标准列表为空要有新增入口）；顶部「标准 → 计划 → 待检队列 → 检验」节点条。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 2 批已出）**：`04-执行记录/线框图-N33-质量标准方法与待检队列-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

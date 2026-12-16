task: N35
# QLT-03 隔离品用途与处置 研究报告

- 检查项：N35（菜单09 · 质量与处置 · 来源：§7.1 菜单09）
- 左侧菜单：第 9 个菜单 · 质量与处置（路由：`quality`）
- 页段：QLT-03 ｜ 顶部业务链归属：main/production/quality/procurement/correction
- 前置节点 / 后置节点：QLT-02 采样、原值与检验结果（`inspection`，N34） / QLT-03 免检与件质量（`quality-scope`，N36）
- 检查日期：2026-12-15

**开工三段备案（R11）**：形态预判＝办理/表单型（登记不合格来源 → 整理处置意见 → 独立审阅 → 有界用途放行）+ 看板统计型（页头真口径）；只读探针清单＝`/page/quality` 路由渲染 → `QualityEntry.tsx` / `QualityWorkspace.tsx` / `qualityModel.ts` / `useQualityDispositionSummary.ts` / `useQualityCaseFacts.ts` → `/api/tnet/page/quality-case-summary`、`/api/tnet/page/quality-disposition-reality`、`/api/tnet/page/quality-reality-summary` → `quality_disposition_*` / `quality_release*` / `quality_case` / `material_lot` 表真实行数；成本＝1 卡、一次只读探针 + 一份报告。

## 0. 形态判定
- 形态：办理/表单型（主）+ 看板/统计型（页头真口径）
- 判断依据：该节点能力是「从原检验事实开始，分清处置决定、实际放行和剩余隔离责任」——四步：登记不合格来源 → 整理处置意见 → 独立审阅 → 有界用途放行（处置决定、用途放行与实际使用各有责任，不合格不等于整批可用）；不是台账。

## ① 有没有数据表/数据
- 结论：**不合格单、处置决定/范围/证据、放行、隔离范围等全部 0 行**；`material_lot` 6,413 批**全部 `pending`（待检）**、无隔离批次；仅有老库完工明细 307,199 行的 `qaState` 原值计数（0/1/2 无字典）。
- 实查证据：E1、E2、E3：
  - 真实表名（`information_schema` 确认）：`quality_disposition_decision`、`quality_disposition_scope`、`quality_disposition_evidence`、`quality_release`、`quality_release_gate`、`quality_release_gate_event`、`quality_release_restriction`、`quality_release_reversal`、`quality_release_dimension_allocation`、`quality_case`、`quality_case_measure`、`quality_case_response_fact`、`quality_result_decision`、`nonconformance`（查询中 `nonconformances 0`）、`material_lot`。
  - 行数：`quality_disposition_decision` **0**、`quality_disposition_scope` **0**、`quality_disposition_evidence` **0**、`quality_release` **0**、`quality_release_gate` 0、`quality_release_restriction` 0、`quality_case` **0**、`quality_case_measure` **0**；`material_lot` **6,413**（`quality_status` 全 `pending`）。
  - 端点实测：`page/quality-disposition-reality` → summary `dispositions 0 / dispositionScopes 0 / dispositionEvidence 0 / observations 0 / measurementAttempts 0 / resultDecisions 0 / nonconformances 0 / releases 0 / inspectionResults 0 / inspectionsReal 0 / inspectionsTotal 1 / lotsTotal 6,413 / lotsPending 6,413 / lotsRejected 0 / finishTotal 307,199`；`caseAvailable=false`；`reason`：「现有数据没有不合格单、没有隔离范围、也没有真检验单（不合格 0 条、处置范围 0 条、真检验单 0 张；检验表仅 1 条迁移锚点）；物料批次 6,413 批全部为『待检』。因此本页没有可处置的隔离批次，四步办理（处置决定 → 独立审阅 → 用途放行 → 交接）不具备前置原件，不能登记。」；`qaState`：`total 307,199`，bucket `0: 277,620 行 / 122,859.770 吨 / 231,460,484.5 支`、`1: 3,509 行 / 283.388 吨 / 611,257 支`、`2: 26,070 行`。
  - `page/quality-case-summary` → `dispositions 0 / dispositionScopes 0 / dispositionEvidence 0 / observations 0 / measurementAttempts 0 / nonconformances 0 / inspectionResults 0 / inspections 1（LEGACY 锚点）/ characteristics 1 / legacyInspectionProbe 1 / legacyFinishRows 307,199 / legacyQaPass1 3,509 / legacyQaState2 26,070 / legacyQaZero 277,620`；`page/quality-reality-summary` note：「库里没有独立检验单数据：inspection 仅 1 行探针、inspection_result 0 行。现有系统的检验是报工完工明细上的状态字段 qaState —— produceFinishDetails 共 307,199 行，qaState=0 有 277,620、=1 有 3,509、=2 有 26,070。」

## ② 页面是否符合该形态
- 页面实际调用的端点：
  - `QualityWorkspace` → `useQualityDispositionSummary`（`GET /api/tnet/page/quality-case-summary`）+ `useQualityCaseFacts`（`GET /api/tnet/page/quality-disposition-reality`）→ 页头 `QltRealSummary` 如实展示：处置决定 0 / 处置范围 0 / 处置证据 0 / 质量观察 0 / 测量尝试 0 / 不合格 0 / 检验结果 0；质量特性 1、检验单 1 张（LEGACY 锚点、真单 0 张）；以及 `caseFacts.reason`（没有不合格单、没有隔离范围、无真检验单；物料批次 6,413 批全部待检；四步办理不能登记）。
  - 主办理区：**`caseFacts.available=false` → `caseAvailable=false`，四步全部阻断**（Q72：`qualityModel.ts` 已删除合成批次 GL-2026-203 / 原检验 JY-2026-203 / 不合格 NG-2026-203 / 结果集 JGB-2026-203-v2 / 600 kg / 客户上限 300 kg / 样件 S-01 / 订单 DRILL-SO-218；`createScenario` 与 reducer 在 `!caseAvailable` 返回 NO_CASE，页面上不出现任何合成批次号与数量）；页面写明「隔离批次 无（处置范围 0 行）」「无隔离记录 · material_lot 6,413 批全部待检」「本地交互，无真实业务提交」。
  - 页面能力：四步（登记不合格来源 → 整理处置意见 → 独立审阅 → 有界用途放行）、2 个办理区（不合格来源 / 处置决定与用途放行）、`NonconformanceWorkspace`；场景/岗位下拉（`scenarios` / `personas`）只是界面核对，不授真实权限；`QualityEntry` 有三个来源模式（本会话本批不通过结果 / 生产单余料退库·质量接收 / 独立隔离品与不合格处置案例）。
- 是否符合：**符合形态（空态如实 + 阻断）**。页头真口径与原因已接，`caseAvailable=false` 阻断四步、不显示合成批次；`qaState` 只有 0/1/2 原值计数且无字典（页面明写不编「合格/返工/报废」状态名）。
- 若「无数据」：**为什么没数据**：`quality_disposition_*` / `quality_release*` / `quality_case*` 全 0、`nonconformances 0`、`inspection_result 0`；`material_lot` 6,413 批全部 `pending`（无隔离/拒收批次）；上游 QLT-02 无原观察/检验结果（`quality_observation` 0、`inspection_result` 0，N34 结论）→ 无原检验失败批次可处置。不是页面没接，是不合格与隔离范围从未建立。

## ③ 前序→本节点状态衔接
- 上一节点：QLT-02 采样、原值与检验结果（N34）
- 上一节点结束态：采样集合/测量尝试/原观察/结果集（`quality_sampling_collection` / `quality_measurement_attempt` / `quality_observation` / `quality_result_set_revision`）；当前全 0（N34 结论）。
- 本节点能否读到：**不能（断点）**。本页要核的原检验结果/不合格单/隔离范围不存在（`inspection_result` 0、`quality_observation` 0、`quality_disposition_scope` 0、`nonconformances 0`）；`quality-disposition-reality.caseAvailable=false`，`lotsRejected 0`，证据 E1–E3。

## ④ 本节点→后节点结束态
- 下一节点：QLT-03 免检与件质量（N36，`quality-scope`）
- 本节点办完应产出的可移交状态：不合格来源/范围（`quality_disposition_scope` / `quality_disposition_evidence`）+ 处置决定（`quality_disposition_decision`）+ 有界用途放行（`quality_release` / `quality_release_gate` / `quality_release_restriction` / `quality_release_dimension_allocation`）+ 剩余隔离责任与交库存；下游免检/件质量与库存按此办理。
- 现在是否有可读结束态：**无**。`quality_disposition_decision` / `scope` / `evidence` / `quality_release*` 全 0；`quality-reality-summary` 显示 `inspection_results 0`、`cases 0`、`exemptions` 全 0，证据 E1、E2。

## ⑤ 定性 + 方案
- 定性：**状态链断**（页面已接真口径、真原因与 `caseAvailable=false` 阻断、已清合成批次；但不合格单、处置决定/范围/证据、放行全 0，`material_lot` 6,413 全 pending，无隔离批次可处置；老库只有 `qaState` 0/1/2 原值计数且无字典）。
- 方案（只写文档，不改代码）：
  1. **保留真口径 + 阻断 + 不编状态名**（已实现）：`quality-case-summary` / `quality-disposition-reality` / `quality-reality-summary` 在页头如实展示；`caseAvailable=false` 阻断四步；`qaState` 只给原值计数不编「合格/返工/报废」。作用：口径不失真。成本 0。验证：curl 三端点实返。
  2. **不合格来源与隔离范围落库**：`quality_disposition_scope` / `quality_disposition_evidence` / `nonconformance`（0）需在 QLT-02 产出检验结果（`inspection_result` / `quality_result_set_revision`）后由不合格来源办理写入；当前 `material_lot` 全部 pending，无隔离/拒收批次。作用：有可处置对象。成本：随 N34 + 另立卡。
  3. **处置决定 → 独立审阅 → 放行写端点**：`quality_disposition_decision` / `quality_release` / `quality_release_gate` / `quality_release_restriction` / `quality_release_dimension_allocation` 全 0，需建服务端写端点与状态机：处置意见 → 独立质量岗审阅（不自审自放）→ 有界用途放行（仅登记客户/订单/用途、不超过原范围；放行有原生库存/质量转移效力；未放行余量继续隔离）；让步不改判原值。作用：处置闭环。成本：另立卡。
  4. **qaState 字典口径**：老库 `produceFinishDetails` 307,199 行 `qaState` 0（277,620）/1（3,509）/2（26,070）**无值域字典**（页面明说不编状态名）；需业务给字典映射后才能与「待检/合格/不合格」关联。作用：不误读原值。成本：业务确认（Q0）。
  5. **验证**：`quality_disposition_decision` / `quality_disposition_scope` >0；`quality_release` >0 且剩余隔离量正确；`quality-disposition-reality.caseAvailable` 翻 true、`lotsRejected >0`；库存领退可读放行量。
- 待用户决策：写入 `Q0-待用户决策.md`（D-42）：不合格来源/处置意见/独立审阅/有界用途放行岗位与时限（页面四步与非合格来源区）；`qaState` 0/1/2 的字典映射（现无字典）；`material_lot` 全 pending 是否调整；`quality_characteristic`/`inspection` 占位是否清；让步/放行/剩余隔离规则（客户/订单限定、不超原范围）是否保持。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是**。依据：处置意见由编制岗整理、独立质量岗审阅（页面规则「独立审阅，不自审自放」）、有界用途放行与剩余隔离责任交库存/销售；页面四步明确「处置决定、用途放行与实际使用各有责任，任何一步都不能代替下一步」；现有 `quality_disposition_*` / `quality_release*` 全 0，表达不了「谁提处置、谁独立审阅、谁放行、谁保剩余隔离」。
- Q2 若需要，协同怎么建模：发起＝不合格来源登记/处置意见编制岗（compiler）按原检验事实整理处置方式与数量；承接＝独立质量责任岗（独立审阅）审批处置决定、放行岗按原决定办理有界用途放行、库存/销售接剩余隔离责任；前置＝原检验结果集/不合格单/隔离范围 + 原值不改 + 当前资料完整 + 客户/订单适用条件；时限＝无真源，不编，登记 Q0；证据＝`quality_disposition_decision` + `quality_disposition_scope`/`_evidence` + `quality_release`（放行量/用途/回执）；关闭＝处置决定通过且放行登记，剩余隔离量结转库存。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本节点产生**交接**（放行交库存转移、剩余隔离交库存/销售、不合格交后续整改）与**待办**（待整理意见/待独立审阅/待放行/待核隔离位）；不直接产生消息。边界：处置决定/放行是业务事实（落库），交接是责任转移，待办是给承接岗的入口。
- Q4 与腾讯 IM 群关系：**是**。不合格待处置、处置意见待独立审阅、放行待核/隔离异常可推送到质量群/车间群/库存群，作为**群内可认领/确认通知**（审阅岗/库存岗确认 → 回执落决定/放行记录）；是否强制回执待用户定（Q0）。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**（办理/表单型：隔离批次列表 + 处置决定/放行记录 + 剩余隔离量）。
- 实际是否有数据列表：**无真列表（空态如实）**。页头 `QltRealSummary` 给真计数（处置决定 0 / 处置范围 0 / 不合格 0 / 检验结果 0；物料批 6,413 全待检）；「隔离批次处置明细」表为空状态（「隔离批次 无（处置范围 0 行）」「无隔离记录 · material_lot 6,413 批全部待检」），无合成批次行。
- 列表入口/位置：`qlt-review`（隔离批次处置明细，空）；2 个办理区（不合格来源 / 处置决定与用途放行）；`qlt-route` 四步路线；抽屉 `QDialog`（原事实/全程/步骤/审阅/放行/结果/未知/分层/边界/设计）。
- 数据来源端点：页面调用 `GET /api/tnet/page/quality-case-summary`、`GET /api/tnet/page/quality-disposition-reality`；无写端点调用（本地交互）。
- 真实数据探查：`quality_disposition_decision` 0、`quality_disposition_scope` 0、`quality_disposition_evidence` 0、`quality_release` 0、`quality_release_gate` 0、`quality_release_restriction` 0、`quality_case` 0、`quality_case_measure` 0；`material_lot` 6,413（`quality_status` 全 `pending`）；`quality-disposition-reality` summary 如 E1（lotsPending 6,413 / lotsRejected 0 / finishTotal 307,199 / inspectionsReal 0）；`quality-reality-summary` note（qaState 0/1/2 原值计数）；证据 E1–E4。
- 是否有行内点选/详情入口：有设计（处置明细行按钮「无原检验」→ 打开原事实面板、四步路线、抽屉），但无真行可点。
- 若「应有而无」或「有端面无数据」：**为什么没数据**：不合格/处置/放行表全 0 + `material_lot` 全待检 + 上游 QLT-02 无检验结果。**缺口方案**：按 §⑤ 步骤 2–4：通 QLT-02 检验结果 → 建不合格/处置/放行写端点 → 业务确认 qaState 字典。只写文档，不改代码。

## 证据
```text
$ curl -s "http://localhost:8080/api/tnet/page/quality-disposition-reality"
summary: dispositions=0, dispositionScopes=0, dispositionEvidence=0, observations=0,
  measurementAttempts=0, resultDecisions=0, nonconformances=0, releases=0,
  inspectionResults=0, inspectionsReal=0, inspectionsTotal=1, lotsTotal=6413,
  lotsPending=6413, lotsRejected=0, finishTotal=307199
caseAvailable=false
reason: 现有数据没有不合格单、没有隔离范围、也没有真检验单（不合格 0 条、处置范围 0 条、
  真检验单 0 张；检验表仅 1 条迁移锚点）；物料批次 6,413 批全部为「待检」。
  因此本页没有可处置的隔离批次，四步办理（处置决定 → 独立审阅 → 用途放行 → 交接）不具备前置原件，不能登记。
qaState: total 307,199（state 0: 277,620 行 / 122,859.770 吨 / 231,460,484.5 支；
  state 1: 3,509 行 / 283.388 吨 / 611,257 支；state 2: 26,070 行）

$ psql mes_shard_01 -Atc "select ... "
quality_disposition_decision 0 / quality_disposition_scope 0 / quality_disposition_evidence 0 /
quality_release 0 / quality_release_gate 0 / quality_release_restriction 0 /
quality_case 0 / quality_case_measure 0 / material_lot 6413（quality_status 全 pending）

$ curl -s "http://localhost:8080/api/tnet/page/quality-case-summary"
dispositions 0 / dispositionScopes 0 / dispositionEvidence 0 / observations 0 /
measurementAttempts 0 / nonconformances 0 / inspectionResults 0 / inspections 1 /
characteristics 1 / legacyInspectionProbe 1 / legacyFinishRows 307199

$ grep -n "caseAvailable" client/renderer/src/pages/d/qualityFull/qualityModel.ts
caseAvailable=false 由 quality-disposition-reality 决定；!caseAvailable → NO_CASE；
Q72 已删合成批次 GL-2026-203 / NG-2026-203 / JGB-2026-203-v2 / DRILL-SO-218 等；
页面写「隔离批次 无（处置范围 0 行）」「无隔离记录 · material_lot 6,413 批全部待检」。
```

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：不合格品隔离→处置决定→独立审阅→有界放行。
- **为什么这样设计**：独立审阅不自审自放、放行限定用途不超原范围、未放行余量继续隔离（07 §3）。
- **对业务的强化与提升**：隔离/处置链从 0 起建；qaState 不编状态名。
- **边界与约束**：`quality_disposition_*` 0、`material_lot` 6,413 全 pending；caseAvailable=false 阻断保持。
- **旧系统痛点 → 本设计回应**：不合格单/处置决定/范围/证据/放行全 0，`material_lot` 6,413 全 pending，旧页无隔离批次可办；新设计不编状态名（qaState 只列原值计数）、`caseAvailable=false` 阻断，处置四步落库后按权限放行。
- **设计依据**：`07-质量化验追溯与客诉岗位.md` §3；`33-产品模型补全` 质量处置模型。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`quality-case-summary`/`quality-scope-reality`；`quality_disposition_decision`/`quality_disposition_scope`/`quality_release` 0；`material_lot` 6,413。
- **审查结论与补强**：方案成立。补强：放行须带范围+用途+额度且不超原隔离量（服务端拒超范围）；处置决定人与审阅人不得同一人。
- **Q0 建议 ★最佳复核**：D-42 维持 ★A（通 QLT-02 后按四步落写端点，独立审阅不自审自放、放行限定用途不超原范围，未放行继续隔离）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 23px / 字号 29px / 行高 44；surface 0 块、说明 0 处、无 fetch。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：为什么没数据：不合格/处置/放行表全 0 + material_lot 全待检 + 上游 QLT-02 无检验结果。缺口方案：按 §⑤ 步骤 2–4：通 QLT-（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：QLT-02 采样、原值与检验结果（inspection，N34） / QLT-03 免检与件质量（quality-scope，N36）；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：保留阻断口径；补不合格/处置/放行表与端点；顶部「检验判定 → 隔离 → 处置 → 放行/报废」节点条；说明收抽屉。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 2 批已出）**：`04-执行记录/线框图-N35-隔离品用途与处置-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

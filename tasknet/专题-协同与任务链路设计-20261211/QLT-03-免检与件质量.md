task: N36
# QLT-03 免检与件质量 研究报告

- 检查项：N36（菜单09 · 质量与处置 · 来源：§7.1 菜单09）
- 左侧菜单：第 9 个菜单 · 质量与处置（路由：`quality-scope`）
- 页段：QLT-03 ｜ 顶部业务链归属：main/production/quality/procurement/correction
- 前置节点 / 后置节点：QLT-03 隔离品用途与处置（`quality`，N35） / QLT-04 客诉与整改验证（`quality-case`，N37）
- 检查日期：2026-12-15

**开工三段备案（R11）**：形态预判＝办理/表单型（免检范围草稿）+ 列表/配置型（免检范围 / 件质量记录两类资料 + 真实供应商/物料选择 + 真实质量状态计数）；只读探针清单＝`/page/quality-scope` 路由渲染 → `QualityScopeWorkspace.tsx` / `ScopeDraft.tsx` → `/api/tnet/page/quality-scope-reality` → `quality_exemption_basis_*` / `quality_piece_*` / `quality_observation` / `quality_measurement_attempt` / `material_lot` 表真实行数（另核 qaState 命名口径与 N35 是否一致）；成本＝1 卡、一次只读探针 + 一份报告。

## 0. 形态判定
- 形态：办理/表单型（免检范围草稿）+ 列表/配置型（两类资料列表与真实供应商/物料选项）
- 判断依据：该节点能力是「免检范围与件质量记录」两类资料：免检依据/使用、单件质量观察与门控授权，页面提供免检范围草稿（选真实供应商/物料）、两类列表与真实质量状态计数。不是纯台账。

## ① 有没有数据表/数据
- 结论：**免检依据/使用/件质量/观察/尝试表全部 0 行**；可用供应商 187 家、物料 6,496 个是真的；库内真实质量状态在老库完工明细 307,199 行的 qaState 分布（0=277,620 / 1=3,509 / 2=26,070）。
- 实查证据：E1、E2、E3：
  - 真实表名（`information_schema` 确认）：`quality_exemption_basis_revision`、`quality_exemption_basis_member`、`quality_exemption_basis_control`、`quality_exemption_basis_use`、`quality_exemption_basis_resolution`、`quality_exemption_basis_use_reversal`、`quality_piece_control`、`quality_piece_gate_event`、`quality_piece_grant`、`quality_piece_use`、`quality_observation`、`quality_measurement_attempt`；另 `business_partner`（supplier_enabled 187）、`item`（6,496）。
  - 行数：`quality_exemption_basis_revision` 0、`_member` 0、`_control` 0、`_use` 0、`_resolution` 0；`quality_piece_control` 0、`quality_piece_gate_event` 0、`quality_piece_grant` 0、`quality_piece_use` 0；`quality_observation` 0、`quality_measurement_attempt` 0。
  - 端点实测：`page/quality-scope-reality` → `summary {exemptionRevisions 0, exemptionUses 0, observations 0, attempts 0, dispositions 0, suppliers 187, items 6,496, finishTotal 307,199, qaNormal 277,620, qaRework 3,509, qaScrap 26,070}`；`suppliers` 示例「上海信诚丰物资有限公司（34）/ 张家港市大金模具有限公司（XD033）」等。

## ② 页面是否符合该形态
- 页面实际调用的端点：
  - `QualityScopeWorkspace` / `ScopeDraft` → `GET /api/tnet/page/quality-scope-reality`（真请求）；页头两 tab：`免检范围` / `件质量记录`；空态文案如实读取 summary：
    - 免检范围：「免检范围还没有一条真实记录：免检基础版本 0 条、使用 0 条（quality_exemption_basis_revision / _use 全 0）。可用供应商 187 家、物料 6,496 个是真的，先填草稿再由质量岗核准。」
    - 件质量记录：「件质量记录还没有一条真实记录：检验观察 0 条、测量尝试 0 条（quality_observation / quality_measurement_attempt 全 0）。库内真实质量状态在完工明细 307,199 行：正常 277,620 / 返工 3,509 / 报废 26,070。」
  - `ScopeDraft`：**免检范围草稿**用真实 `suppliers`（187 家）与 `materials`（6,496 个）选项填写；保存用 `useWorkspaceState('quality-scope-visual-draft', ...)` **只存本地**，无提交/核准写端点（Q68 已删原 3 家编造供应商 SUP-2026-01 与 3 个编造物料 MAT-2026-01）。
  - 主列表：`const records=[]`（两类资料均为空，不造记录），`visible=records`，列表与详情通常空态（`active` 为空时右侧详情不渲染）。
- 是否符合：**部分符合**。页头真计数与空态原因已接、草稿用真供应商/物料、不造记录；但**草稿只存本地、无核准写端点**；且 **qaState 命名口径与 N35 不一致**：本页 `quality-scope-reality` 把 qaState 0/1/2 直接映射为 `qaNormal / qaRework / qaScrap` 并显示「正常 / 返工 / 报废」，而 N35 `quality-disposition-reality` 明确说「qaState 只有 0/1/2 三个值且现有数据没有字典，本页只给原值计数，不编『合格/返工/报废』这类状态名」，两页口径冲突（证据 E5）。
- 若「无数据」：**为什么没数据**：`quality_exemption_basis_*` 全 0、`quality_piece_*` 全 0、`quality_observation` / `quality_measurement_attempt` 0 → 免检依据从未建立、件质量从未记录；上游 QLT-02/QLT-03 无观察/检验结果/处置（N34/N35 结论）。不是页面没接，是免检/件质量承接表全空。

## ③ 前序→本节点状态衔接
- 上一节点：QLT-03 隔离品用途与处置（N35）
- 上一节点结束态：不合格/处置决定/范围/证据/放行（`quality_disposition_*` / `quality_release*`）；当前全 0（N35 结论）；物料批 6,413 全 pending。
- 本节点能否读到：**不能（断点）**。本页要核的免检依据/使用、件质量观察/尝试不存在（`quality_exemption_basis_revision` 0、`quality_exemption_basis_use` 0、`quality_observation` 0、`quality_measurement_attempt` 0）；仅可读供应商 187 / 物料 6,496 与完工明细 qaState 计数，证据 E1–E3。

## ④ 本节点→后节点结束态
- 下一节点：QLT-04 客诉与整改验证（N37，`quality-case`）
- 本节点办完应产出的可移交状态：免检依据版本/成员/控制/使用（`quality_exemption_basis_revision` / `_member` / `_control` / `_use`）+ 件质量控制与门控授权（`quality_piece_control` / `quality_piece_gate_event` / `quality_piece_grant` / `quality_piece_use`）+ 相关观察/尝试；下游客诉与整改、检验与放行据此核免检资格与单件质量。
- 现在是否有可读结束态：**无**。上述表全 0；`quality-scope-reality` exemptionRevisions 0 / exemptionUses 0 / observations 0 / attempts 0，证据 E1、E2。

## ⑤ 定性 + 方案
- 定性：**状态链断**（页面已接真底数、空态原因、真供应商/物料草稿，Q68 已清编造记录；但免检依据/使用、件质量/观察/尝试全 0，草稿只存本地无写端点；且 qaState 命名两页口径不一致）。
- 方案（只写文档，不改代码）：
  1. **统一 qaState 口径（需业务确认）**：`quality-scope-reality` 把 qaState 0/1/2 映射为 正常/返工/报废（qaNormal 277,620 / qaRework 3,509 / qaScrap 26,070），而 N35 明确「无字典、不编状态名」。需业务给 qaState 值域字典后在两页统一（未确认前不得把 0/1/2 的名称当已证实事实）。作用：口径一致、不误导。成本：业务确认（Q0）。
  2. **免检依据写端点落库**：`quality_exemption_basis_revision` / `_member` / `_control` / `_use` / `_resolution` 全 0，需建免检范围草稿 → 质量岗核准 → 生效的写端点与状态机（范围限供应商/物料/时间段，使用需引用版本）；当前 `ScopeDraft` 仅 `useWorkspaceState` 本地存草稿。作用：免检可办。成本：另立卡。
  3. **件质量写端点落库**：`quality_piece_control` / `quality_piece_gate_event` / `quality_piece_grant` / `quality_piece_use` 全 0，需建件质量记录、逐件门控/授权与使用；当前依赖 `quality_observation` / `quality_measurement_attempt`（也为 0）。作用：件质量可查可办。成本：另立卡。
  4. **保留真底数与空态**（已实现）：187 供应商 / 6,496 物料 / 307,199 完工明细 qaState 计数为真实底数；两类资料 0 条如实空态，不造记录。作用：口径不失真。成本 0。验证：curl 端点实返。
  5. **验证**：`quality_exemption_basis_revision` / `_use` 行数从 0 变 >0；`quality_piece_grant` / `quality_observation` >0；页面两类列表有真行；qaState 字典口径两页一致。
- 待用户决策：写入 `Q0-待用户决策.md`（D-43）：**qaState 0/1/2 字典映射**（N35 说无字典不命名，N36 已映射正常/返工/报废，需业务确认并以哪个为准）；免检范围草稿核准岗位与时限、免检适用条件（供应商/物料/时间窗）；件质量门控/授权规则；`ScopeDraft` 草稿是否需落库（当前仅本地）。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是**。依据：免检范围由编制人填草稿、质量岗核准（页面空态明写「先填草稿再由质量岗核准」）；件质量涉及生产/检验/质量授权岗位对单件门控与授权；现有 `quality_exemption_basis_*` / `quality_piece_*` 全 0，表达不了「谁提免检、谁核准、谁授件质量门控」。
- Q2 若需要，协同怎么建模：发起＝质量/工艺编制岗填免检范围草稿（选真实供应商/物料/时间窗）；承接＝质量岗核准（版本化，使用须引用版本）；件质量由检验/质量岗登记观察与门控、授权岗授予单件使用；前置＝供应商/物料主数据 + 原检验/观察来源 + 适用范围；时限＝无真源，不编，登记 Q0；证据＝`quality_exemption_basis_revision`/`_member`/`_use` + `quality_piece_control`/`_gate_event`/`_grant`/`_use` + `quality_observation`；关闭＝免检范围核准生效（或驳回），件质量门控授权登记并交检验/放行。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本节点产生**交接**（免检资格交检验/放行、件质量授权交生产/检验）与**待办**（待填草稿/待核准/待登记件质量/待授权）；不直接产生消息。边界：免检版本/件质量授权是业务事实（落库），交接是责任转移，待办是给承接岗的入口。
- Q4 与腾讯 IM 群关系：**是**。免检范围待核准、件质量异常/授权到期可推送到质量群/车间群/采购群，作为**群内可认领/确认通知**（质量岗确认 → 回执落核准/授权记录）；是否强制回执待用户定（Q0）。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**（免检范围列表 + 件质量记录列表）。
- 实际是否有数据列表：**无真列表（空态如实）**。`records=[]`，两类 tab 列表为空；空态文案给出真实底数（免检版本 0 / 使用 0；观察 0 / 尝试 0；可用供应商 187 / 物料 6,496；完工明细 307,199 正常 277,620 / 返工 3,509 / 报废 26,070）。
- 列表入口/位置：`quality-scope-tabs`（免检范围 / 件质量记录）；`collab-columns` 列表 + 详情；`quality-scope-create`（填写免检范围草稿）。
- 数据来源端点：页面调用 `GET /api/tnet/page/quality-scope-reality`（含 summary / suppliers / materials）；草稿无写端点（本地 `useWorkspaceState`）。
- 真实数据探查：`quality_exemption_basis_revision` 0、`_member` 0、`_control` 0、`_use` 0、`_resolution` 0；`quality_piece_control` 0、`quality_piece_gate_event` 0、`quality_piece_grant` 0、`quality_piece_use` 0；`quality_observation` 0、`quality_measurement_attempt` 0；suppliers 187、items 6,496、finishTotal 307,199、qaNormal 277,620 / qaRework 3,509 / qaScrap 26,070；证据 E1–E4。
- 是否有行内点选/详情入口：有设计（列表项选择→右侧详情、草稿折叠面板），但无真记录可点。
- 若「应有而无」或「有端面无数据」：**为什么没数据**：免检依据/件质量表全 0 + 上游 QLT-02/03 无观察/结果/处置。**缺口方案**：按 §⑤ 步骤 1–3：统一 qaState 口径 → 建免检/件质量写端点 → 草稿落库。只写文档，不改代码。

## 证据
```text
$ curl -s "http://localhost:8080/api/tnet/page/quality-scope-reality"
summary: exemptionRevisions=0, exemptionUses=0, observations=0, attempts=0, dispositions=0,
  suppliers=187, items=6496, finishTotal=307199, qaNormal=277620, qaRework=3509, qaScrap=26070
suppliers sample: 34 上海信诚丰物资有限公司 / XD033 张家港市大金模具有限公司 / …

$ psql mes_shard_01 -Atc "select ... "
quality_exemption_basis_revision 0 / _member 0 / _control 0 / _use 0 / _resolution 0 /
quality_piece_control 0 / quality_piece_gate_event 0 / quality_piece_grant 0 / quality_piece_use 0 /
quality_observation 0 / quality_measurement_attempt 0

$ grep -rn "fetch|api/tnet" client/renderer/src/pages/d/qualityScopeVisual/
QualityScopeWorkspace / ScopeDraft → GET /api/tnet/page/quality-scope-reality；
ScopeDraft 草稿用 useWorkspaceState('quality-scope-visual-draft', …) 只存本地，无写端点；
Q68 已删编造 4 条记录（QF-001/QF-002/QP-001/QP-002）与 3 家编造供应商 / 3 个编造物料。

$ 口径冲突（E5）：
N35 页面 useQualityDispositionSummary / quality-disposition-reality：
  「qaState 只有 0/1/2 三个值且现有数据没有字典，本页只给原值计数，不编『合格 / 返工 / 报废』这类状态名。」
N36 服务端 quality-scope-reality.page.ts：qaNormal=qaMap['0'], qaRework=qaMap['1'], qaScrap=qaMap['2']；
  页面显示「正常 277,620 / 返工 3,509 / 报废 26,070」。
```

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：免检依据（许可额度/范围）与件质量门控受控使用，防止免检泛化。
- **为什么这样设计**：免检基于依据版本+额度与适用范围（供应商/物料/时间窗），件质量门控须授权（07 §4）。
- **对业务的强化与提升**：187 供应商/6,496 物料/307,199 完工明细 qaState 真底数可见；免检从 0 起建。
- **边界与约束**：`quality_exemption_basis_revision` 0；qaState 两页命名口径不一致须先统一；草稿只存本地无写端点。
- **旧系统痛点 → 本设计回应**：quality-exemption-reality 与 quality-piece-control 0、前置材料全 0、qaState 三处口径不一；旧页三页状态口径互相冲突；新设计 qaState 先业务确认、确认前统一只列原值计数不命名、免检扣额度同事务。
- **设计依据**：`07-质量化验追溯与客诉岗位.md` §4；`273–287-U21` 免检契约群。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`quality-exemption-reality`/`quality-piece-control` 0；`quality-policy-materials-reality` 前置全 0；qaState 0/1/2 三处口径不一。
- **审查结论与补强**：方案成立。补强：qaState 字典先业务确认、确认前两页统一「只列原值计数不命名」；免检使用扣额度须同事务。
- **Q0 建议 ★最佳复核**：D-43 维持 ★A（qaState 字典确认后两页统一；免检核准/件质量门控落表，适用范围限定供应商/物料/时间窗）。 口径注解：端点 `items 6,496` = `item` 表 6,497 行按 `code not like 'LEGACY%'` 排除 1 条 `LEGACY_DEFAULT_item` 锚点后的口径，非丢数。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 较轻、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 18px / 字号 18px / 行高 1.5；surface 0 块、说明 0 处、fetch 2。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：为什么没数据：免检依据/件质量表全 0 + 上游 QLT-02/03 无观察/结果/处置。缺口方案：按 §⑤ 步骤 1–3：统一 qaState 口径 → 建免检/件（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：有页签/步骤块但无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：QLT-03 隔离品用途与处置（quality，N35） / QLT-04 客诉与整改验证（quality-case，N37）；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：统一 qaState 口径并接真底数；免检/件质量表与草稿写端点补齐；顶部「免检依据 → 件质量 → 抽查」节点条；紧凑两栏。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 3 批已出）**：`04-执行记录/线框图-N36-免检与件质量-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

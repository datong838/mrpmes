task: N37
# QLT-04 客诉与整改验证 研究报告

- 检查项：N37（菜单09 · 质量与处置 · 来源：§7.1 菜单09）
- 左侧菜单：第 9 个菜单 · 质量与处置（路由：`quality-case`）
- 页段：QLT-04 ｜ 顶部业务链归属：quality
- 前置节点 / 后置节点：QLT-03 免检与件质量（`quality-scope`，N36） / BUY-01 需求与报价核准（`procurement`，N38，菜单10 采购与供应）
- 检查日期：2026-12-15

**开工三段备案（R11）**：形态预判＝办理/表单型（客诉草稿→正式登记→调查与措施→执行证据→独立效果复验→关案确认）+ 看板统计型（页头真口径）；只读探针清单＝`/page/quality-case` 路由渲染 → `QualityCaseWorkspace.tsx` / `caseModel.ts` / `fixtures.json` / `useQualityCaseSummary.ts` → `/api/tnet/page/quality-case-summary` → `quality_case` / `quality_case_measure` / `quality_case_response_fact` / `quality_effectiveness_check` / `quality_disposition_*` 表真实行数；成本＝1 卡、一次只读探针 + 一份报告。

## 0. 形态判定
- 形态：办理/表单型（主）+ 看板/统计型（页头真口径）
- 判断依据：该节点能力是「客户原反馈、真实执行、独立复验与关案分别核责；不把关案当退款或质量放行」——6 个动作：create（草稿）/ revise（修订）/ register（正式登记）/ measure（措施与执行证据）/ verify（独立效果复验）/ close（关案确认）；另有 `CaseLifecycleWorkspace` 生命周期视图。不是台账。

## ① 有没有数据表/数据
- 结论：**客诉/质量案件、措施、处置决定、效果验证、不合格、检验结果全部 0 行**；`inspection` 1 行 LEGACY 锚点；老库只有 7 类检验项目字典 + 完工明细 qaState 计数。
- 实查证据：E1、E2、E3：
  - 真实表名（`information_schema` 确认）：`quality_case`、`quality_case_measure`、`quality_case_response_fact`、`quality_effectiveness_check`、`quality_disposition_decision`、`quality_disposition_scope`、`quality_observation`、`quality_measurement_attempt`、`inspection`、`inspection_result`。
  - 行数：`quality_case` **0**、`quality_case_measure` **0**、`quality_case_response_fact` **0**、`quality_effectiveness_check` **0**、`quality_disposition_decision` **0**、`quality_disposition_scope` **0**、`quality_observation` **0**、`quality_measurement_attempt` **0**；`inspection` 1（`LEGACY_DEFAULT_inspection` 锚点）、`inspection_result` 0。
  - 端点实测：`page/quality-case-summary` → `cases 0 / measures 0 / dispositions 0 / effectiveness 0 / nonconformances 0 / inspections 1 / inspectionResults 0 / physicalCases 0 / dispositionScopes 0 / dispositionEvidence 0 / observations 0 / characteristics 1 / measurementAttempts 0 / legacyItemTypes 7 / legacyInspectionProbe 1 / legacyFinishRows 307,199 / legacyQaPass1 3,509 / legacyQaState2 26,070 / legacyQaZero 277,620`；note：「客诉与质量案件的库全是空的：quality_case、quality_case_measure、quality_disposition_decision、quality_effectiveness_check、nonconformance、inspection_result 全部 0 行；检验单头只有 1 张、没有检验结果行。现有数据只有 7 类检验项目字典（qaItemType）可用；独立检验台账（jcyzl / qaItem / qaItemRecorder）源表本身就是 0 行，但检验结论没有丢：现有系统把它记在完工明细的状态…」。

## ② 页面是否符合该形态
- 页面实际调用的端点：`QualityCaseWorkspace` → `useQualityCaseSummary` → `GET /api/tnet/page/quality-case-summary`（唯一真请求）；页头 `QcRealSummary` 如实展示 `describeQualityCase(real)`（客诉 0 / 措施 0 / 处置 0 / 效果验证 0 / 不合格 0 / 检验单 1 / 检验结果 0；字典 7 类；完工明细 qaState 计数），并写「案件、措施、处置决定、效果验证与不合格记录全部是 无记录；本页的客诉案件、措施执行与效果验证在现有数据均无记录，本页不展示此类条目」。
- 主办理区：**仍由本地 `caseModel.ts` + `fixtures.json`（803 行、含 514 处 `DRILL-*` 编号）驱动**：合成 2 个客诉「客诉A：包装划伤调查」「客诉B：包装问题处理」、措施 `DRILL-CASE-A-MEASURE-PLAN-1`（纠正措施：修正包装隔离垫）、`DRILL-CASE-A-MEASURE-CONTAIN-0`（遏制措施：隔离相关件）、`DRILL-CASE-B-MEASURE-1/2`、合成人员 `DRILL-EMPLOYEE-INDEPENDENT-VERIFIER / CONTAINMENT / MEASURE-OWNER1/2`；6 个动作（`operations`）+ 状态机（draft/planned/completed/effective/ineffective/inconclusive/passed/closed 等）只在本地 reducer；`submit` 调 `validate` 后本地保存（无写端点）；页面 `qcase-demo` 标「业务工作区 · 独立客诉业务资料」；另有 `CaseLifecycleWorkspace` 本地生命周期模型。
- 是否符合：**部分符合**。页头真口径已接；但主区仍渲染 `fixtures.json` 合成客诉与措施（与页头「本页不展示此类条目」文案矛盾），无真案件可办，无写端点；`fixtures` 的 `DRILL-*` 编号未清。
- 若「无数据」：**为什么没数据**：`quality_case` / `quality_case_measure` / `quality_case_response_fact` / `quality_effectiveness_check` / `quality_disposition_decision` / `quality_observation` / `inspection_result` 全 0；`inspection` 仅 1 条 LEGACY 锚点；上游 QLT-02/QLT-03 无观察/检验结果/不合格（N34/N35/N36）。不是页面没接，是客诉/措施/验证承接表全空 + 主区仍为 DRILL 合成 fixtures。

## ③ 前序→本节点状态衔接
- 上一节点：QLT-03 免检与件质量（N36）
- 上一节点结束态：免检依据/使用、件质量记录/门控（`quality_exemption_basis_*` / `quality_piece_*`）；当前全 0（N36 结论）。
- 本节点能否读到：**不能（断点）**。本页要核的原客诉、原检验/观察、措施/验证原件不存在（`quality_case` 0、`quality_observation` 0、`inspection_result` 0）；仅可读 7 类检验项目字典与完工明细 qaState 计数，证据 E1–E3。

## ④ 本节点→后节点结束态
- 下一节点：BUY-01 需求与报价核准（N38，`procurement`，菜单10 采购与供应）
- 本节点办完应产出的可移交状态：客诉案件（`quality_case`）+ 措施与执行（`quality_case_measure`）+ 客户回应事实（`quality_case_response_fact`）+ 独立效果验证（`quality_effectiveness_check`）+ 处置决定/范围（`quality_disposition_decision` / `quality_disposition_scope`）+ 关案独立批准；下游采购/供应商与整改据此跟进（供应商措施、索赔/退款另办）。
- 现在是否有可读结束态：**无**。`quality_case` / `quality_case_measure` / `quality_effectiveness_check` 全 0；`quality-case-summary.cases 0 / measures 0 / effectiveness 0`，证据 E1、E2。

## ⑤ 定性 + 方案
- 定性：**状态链断**（页头真口径已接并如实写「全部无记录」；但主区仍由 `fixtures.json` 合成客诉 A/B 与 514 处 DRILL 编号驱动、无写端点；真实表全 0；且 qaState 命名口径与 N35/N36 三方不一致）。
- 方案（只写文档，不改代码）：
  1. **清理/隔离合成 fixtures**：`fixtures.json` 803 行、514 处 `DRILL-*`（客诉A/B、措施 DRILL-CASE-*、人员 DRILL-EMPLOYEE-*）应在 `cases===0` 时隔离或明确标「对照样例、不可办理」（与 EQ-01/02、ENE-01 方式一致），消除页头说「不展示此类条目」而主区仍展示的矛盾。作用：口径一致、不误读。成本：前端另立卡。
  2. **客诉/措施/验证写端点落库**：`quality_case` / `quality_case_measure` / `quality_case_response_fact` / `quality_effectiveness_check` / `quality_disposition_decision` 全 0，需建与 6 动作对应的服务端写端点与状态机：原客户反馈草稿 → 完整修订 → 正式登记（须对应检查报告与独立批准）→ 调查与措施（计划≠完成）→ 实际执行证据（责任人/实际完成时间）→ 独立效果复验（独立人、窗口、复发范围，有效/无效/暂不能确定）→ 关案前核齐全部措施/验证/客户回应/商业条件与独立批准（关案不代办退款或质量放行）。作用：客诉整改闭环。成本：另立卡。
  3. **统一 qaState 口径（需业务确认）**：三处说法不一致——N35「无字典不编状态名」；N36「0 正常 / 1 返工 / 2 报废」；N37 `describeQualityCase` 写「qaState=1 有 3,509 行、=2 有 26,070 行、=0（未检）277,620 行」。需业务给出正式字典后统一，未确认前按原值计数。作用：不误导。成本：业务确认（Q0）。
  4. **上游打通**：需 QLT-02/03 产出检验结果与不合格/隔离（`inspection_result` / `quality_observation` / `quality_disposition_*`），客诉才能关联原检验事实与批次。作用：链条打通。成本：随 N34/N35。
  5. **验证**：`quality_case` / `quality_case_measure` 行数从 0 变 >0；`quality_effectiveness_check` >0；页面主区可按真实案号办理；DRILL fixtures 不再冒充真案。
- 待用户决策：写入 `Q0-待用户决策.md`（D-44）：客诉登记/调查/措施执行/独立复验/关案岗位与时限（页面 6 动作与合成 4 角色）；qaState 字典三方口径（N35 无字典 / N36 正常·返工·报废 / N37 未检）以哪个为准；`fixtures.json` 514 处 DRILL 是否清空/隔离；关案须核齐全部措施与独立批准、关案不代办退款/放行的规则是否保持。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是**。依据：客诉由受理/调查岗登记与修订、措施责任人执行、独立效果验证员核验（不能由措施执行人自验）、关案须独立审阅批准；页面路线明确「独立效果复验：独立人、明确窗口及复发范围」「关案核齐全部条件后确认」「独立批准」；现有 `quality_case_*` 全 0，表达不了「谁登记、谁执行措施、谁独立验证、谁批准关案」。
- Q2 若需要，协同怎么建模：发起＝客诉受理/质量岗（create/revise 草稿，登记前可改）→ 正式登记（register 须对应检查报告与独立批准）；承接＝调查/措施责任岗（measure 计划与执行证据）、独立效果验证员（verify 独立人/窗口/复发范围）、独立审阅/批准岗（close 关案）；前置＝原客户反馈与照片、真实数量/未知批次、原检验/观察、措施完成证据；时限＝无真源，不编，登记 Q0；证据＝`quality_case` + `quality_case_measure`（计划/完成）+ `quality_case_response_fact` + `quality_effectiveness_check`（独立验证）+ 独立批准绑定；关闭＝关案核齐全部必需措施、有效验证、客户回应、商业处理条件与独立批准，退款/质量放行另办。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本节点产生**交接**（客诉措施交责任部门/供应商整改、效果验证交独立人、关案交客户回应与商业处理）与**待办**（待登记/待调查/待措施完成/待独立验证/待关案）；不直接产生消息。边界：客诉/措施/验证是业务事实（落库），交接是责任转移，待办是给承接岗的入口。
- Q4 与腾讯 IM 群关系：**是**。客诉待调查、措施逾期、效果验证待办、关案待批可推送到质量群/责任部门群/供应商协调群，作为**群内可认领/确认通知**（责任人确认 → 回执落措施/验证记录）；是否强制回执待用户定（Q0）。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**（办理/表单型：客诉列表 + 措施与验证历史 + 关案条件清单）。
- 实际是否有数据列表：**无真列表**。页头 `QcRealSummary` 真计数（客诉 0 / 措施 0 / 处置 0 / 效果验证 0 / 不合格 0；检验单 1 锚点 / 检验结果 0）；主区「客诉单明细」与措施表来自本地 `fixtures.json` 合成（客诉A/B、DRILL 编号），不是真实案件。
- 列表入口/位置：`qcase-review`（客诉单明细）；`qcase-matrix`（本案已登记措施与验证历史）；6 动作表单 + 路线 `qcase-route`；抽屉 Panel（路线/步骤/原件/结果/历史/范围/证据）。
- 数据来源端点：页面调用 `GET /api/tnet/page/quality-case-summary`（唯一真请求）；无写端点调用（本地 reducer）。
- 真实数据探查：`quality_case` 0、`quality_case_measure` 0、`quality_case_response_fact` 0、`quality_effectiveness_check` 0、`quality_disposition_decision` 0、`quality_disposition_scope` 0、`quality_observation` 0、`quality_measurement_attempt` 0；`inspection` 1（LEGACY 锚点）、`inspection_result` 0；`quality-case-summary` 如上；`fixtures.json` 803 行含 514 处 `DRILL-*`；证据 E1–E4。
- 是否有行内点选/详情入口：有设计（案例/措施选择、面板、历史、原件查看），但为合成数据无真行可点。
- 若「应有而无」或「有端面无数据」：**为什么没数据**：客诉/措施/验证/处置/观察/检验结果全 0；`inspection` 仅锚点；上游 QLT-02/03 无结果/不合格。**缺口方案**：按 §⑤ 步骤 1–4：隔离 fixtures → 建客诉写端点 → 统一 qaState 口径 → 通上游。只写文档，不改代码。

## 证据
```text
$ curl -s "http://localhost:8080/api/tnet/page/quality-case-summary"
summary: cases=0, measures=0, dispositions=0, effectiveness=0, nonconformances=0,
  inspections=1, inspectionResults=0, physicalCases=0, dispositionScopes=0, dispositionEvidence=0,
  observations=0, characteristics=1, measurementAttempts=0, legacyItemTypes=7,
  legacyInspectionProbe=1, legacyFinishRows=307199, legacyQaPass1=3509, legacyQaState2=26070, legacyQaZero=277620
note: 客诉与质量案件的库全是空的：quality_case、quality_case_measure、quality_disposition_decision、
  quality_effectiveness_check、nonconformance、inspection_result 全部 0 行；检验单头只有 1 张、没有检验结果行。
  现有数据只有 7 类检验项目字典（qaItemType）可用；独立检验台账（jcyzl / qaItem / qaItemRecorder）源表本身就是 0 行，
  但检验结论没有丢：现有系统把它记在完工明细的状态…

$ psql mes_shard_01 -Atc "select ... "
quality_case 0 / quality_case_measure 0 / quality_case_response_fact 0 /
quality_effectiveness_check 0 / quality_disposition_decision 0 / quality_disposition_scope 0 /
quality_observation 0 / quality_measurement_attempt 0 / inspection 1（LEGACY_DEFAULT_inspection）/ inspection_result 0

$ grep -rn "fetch|api/tnet" client/renderer/src/pages/d/qualityCaseVisual/
仅 useQualityCaseSummary（quality-case-summary）；主区 caseModel.ts / fixtures.json（803 行，514 处 DRILL-*）本地 reducer；
  合成案例：客诉A：包装划伤调查 / 客诉B：包装问题处理；措施 DRILL-CASE-A-MEASURE-PLAN-1 等；
  操作 create/revise/register/measure/verify/close；页面标注「业务工作区 · 独立客诉业务资料」。

$ qaState 三方口径（E5）：
N35：quality-disposition 页面「qaState 只有 0/1/2 三个值且现有数据没有字典，本页只给原值计数，不编状态名」；
N36：quality-scope-reality → qaNormal=277,620 / qaRework=3,509 / qaScrap=26,070（正常/返工/报废）；
N37：describeQualityCase → 「qaState=1 有 3,509 行、=2 有 26,070 行、=0（未检）277,620 行」。
```

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：客诉登记→调查→措施→独立复验→关案的整改闭环，关案须齐全部措施。
- **为什么这样设计**：独立验证≠负责人、关案核齐全部措施/客户回应/独立批准、退款与放行另办（07 §5）。
- **对业务的强化与提升**：从 0 起建客诉链；清合成 fixtures 后不再误导。
- **边界与约束**：`quality_case` 等全 0；fixtures.json 803 行 514 处 DRILL 须隔离；qaState 三页口径统一。
- **旧系统痛点 → 本设计回应**：客诉/调查/措施/验证表全 0、fixtures 含 514 处 DRILL，旧页只有合成案；新设计从 0 起建客诉闭环（登记→调查→措施→独立复验→关案），验证记录 append-only、关案核齐全部措施。
- **设计依据**：`07-质量化验追溯与客诉岗位.md` §5；`29-各岗任务旅程与协同设计.md` 客诉段。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`quality_case`/`quality_case_measure`/`quality_verification` 0；`quality-supplier-quality-reality` 0；fixtures 514 处 DRILL。
- **审查结论与补强**：方案成立。补强：客诉与 N35 不合格来源互相引用（同批不重复立案）；验证记录 append-only。
- **Q0 建议 ★最佳复核**：D-44 维持 ★A（隔离 DRILL 为空态对照，按 6 动作落写端点，独立验证、关案核齐全部措施，退款与放行另办）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 30px / 字号 28px / 行高 1.9；surface 2 块、说明 5 处、无 fetch。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：为什么没数据：客诉/措施/验证/处置/观察/检验结果全 0；inspection 仅锚点；上游 QLT-02/03 无结果/不合格。缺口方案：按 §⑤ 步骤 1–（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：QLT-03 免检与件质量（quality-scope，N36） / BUY-01 需求与报价核准（procurement，N38，菜单10 采购与供应）；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：清 `fixtures.json` 客诉 A/B 与 514 处 DRILL；补客诉/措施/验证表与写端点；顶部「客诉登记 → 调查 → 措施 → 效果验证」节点条。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 1 批已出）**：`04-执行记录/线框图-N37-客诉调查与效果验证-紧凑版-20261216.html`（三页签可切换，样例数据评审用；索引 `04-执行记录/线框图索引-20261216.html`）。

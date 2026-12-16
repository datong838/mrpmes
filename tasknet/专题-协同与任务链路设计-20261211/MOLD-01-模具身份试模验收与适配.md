task: N20
# MOLD-01 模具定义与技术验收 研究报告

- 检查项：N20（菜单06 · 模具与工装 · 来源：§7.1 菜单06）
- 左侧菜单：第 6 个菜单 · 模具与工装（路由：`tooling`）
- 页段：MOLD-01 ｜ 顶部业务链归属：mold
- 前置节点 / 后置节点：SHOP-03 现场观察与交接（`actual-observation`，N19） / MOLD-02 借还、位置与实际交接（`tooling-custody`，N21）
- 检查日期：2026-12-15

**开工三段备案（R11）**：形态预判＝办理/表单型（模具身份定义发布、试模验收、适配确认、位置交接、版本历史）+ 看板/统计型（页头真实模具口径）；只读探针清单＝`/page/tooling` 路由渲染 → `ToolingWorkspace.tsx` / `toolingModel.ts` / `useTodaySummaries.ts` → `/api/tnet/page/tooling-lifecycle-summary`、`/api/tnet/tooling`、`/api/tnet/mold/identity`、`/api/tnet/mold/trial/page`、`/api/tnet/tooling/records` → `mold` / `mold_acceptance` / `mold_item_compatibility` / `mold_guarantee_revision` / `mold_use` / `mold_life_event` 表与 `records_data` kind 真实行数；成本＝1 卡、一次只读探针 + 一份报告。

## 0. 形态判定
- 形态：办理/表单型（主）+ 看板/统计型（页头真实口径）
- 判断依据：该节点能力是「确认模具身份与正式定义 → 试模验收并授予技术资格 → 适配确认 → 位置与后继交接 → 版本与历史」，页头展示真实模具在册/验收/保管口径；不是单纯台账。

## ① 有没有数据表/数据
- 结论：**模具主数据真实在册（10,924 副，全待资格），但技术验收/适配/保管/寿命记录全部 0**；老库有 6,805 条模具使用记录、1,692 条模具信息、试模页有数据。
- 实查证据：E1、E2、E3：
  - 真实表名（`information_schema` 确认）：`mold`、`mold_acceptance`、`mold_custody_control`、`mold_custody_event`、`mold_custody_transfer`、`mold_guarantee_revision`、`mold_item_compatibility`、`mold_life_event`、`mold_maintenance`、`mold_maintenance_event`、`mold_maintenance_expense_allocation`、`mold_maintenance_request`、`mold_use`。
  - 行数：`mold` **10,924**（status 全 `pending_qualification`；code 去重 10,924）；`mold_acceptance` **0**、`mold_use` **0**、`mold_maintenance` **0**、`mold_custody_event` **0**、`mold_life_event` **0**、`mold_item_compatibility` **0**、`mold_guarantee_revision` **0**；`mold_custody_control` **0**。
  - 老库可读数据：`legacy.full.mjsyjl` **6,805**（模具使用/处置记录）、`legacy.full.tempMjxx` **1,692**、`legacy.full.tempMjxx2` **1,693**、`legacy.full.mjOtherWlxhs` 5,261 等；`records_data` 中无 `kind ilike '%mold%'` 的新流程 kind。
  - 端点实测：`page/tooling-lifecycle-summary` → `molds=10,924 / acceptances=0 / custodyControls=0 / legacyUsage=6,805 / legacyMoldInfo=1,692`；`/api/tnet/tooling?pageSize=1` → total **6,212**（stats totalMolds 6,212 / pendingHandover 0 / overdueMaintenance 0 / acceptedToday 0 / repairRecords 0）；`/api/tnet/tooling/records?pageSize=2` → total **6,805**（样本 `CS-221-2:2026-10-31:变形 商务处置 typeCode 08`）；`/api/tnet/mold/trial/page?pageSize=2` → 试模样本 `CS-221-2#1 CS-221-2 / trialNo CS-221-2 / 2026-10-31 / result UNKNOWN / statusRaw 08 / remark 变形`。

## ② 页面是否符合该形态
- 页面实际调用的端点：
  - `/page/tooling` → `ToolingWorkspace`：页头 `TwRealSummary` 调 `useToolingLifecycleSummary` → `/api/tnet/page/tooling-lifecycle-summary`（如实展示：模具 10,924 副、模具信息 1,692 条、使用记录 6,805 条；验收 0、保管控制 0；文案「本页台账与寿命记录为本地对照」「本页的寿命评估、验收与保管均为办理流程演练」）。
  - 主办理区：**全本地 reducer**（`useWorkspaceReducer("mold.tooling.workspace.v1", toolingReducer, initialToolingState)`），`toolingModel.ts` 合成 4 个案例（`new/missing/maintenance/unknown`，编号 M-2026-401..404）与 3 个合成岗位（林工/周工/王工）；按钮只 `dispatch({type})` 改本地状态，无写接口调用（页面仅 summary 一个 fetch）。
  - 4 个页签：`identity`（身份与正式定义）/ `acceptance`（试模、验收与适配）/ `handoff`（位置与后继交接）/ `history`（版本与原历史）；状态枚举含 `pending_qualification / ready / in_use / repair / retired`、决策 `accepted / rejected / restricted`、效果 `granted_initial / granted_reactivation / awaiting_maintenance_restore / restricted / not_granted`、发布 `created_pending_qualification / definition_only`。
  - 另：`pages/d/tooling/tooling.tsx`（`ToolingPage` / `createHttpToolingApi`）是真 HTTP 页面（`GET /api/tnet/mold/identity?moldNo=`、`GET /mold/accept?moldNo=`、`GET /mold/adaptation?moldNo=`、`POST /mold/accept` 幂等键），在 `router.tsx` 的另一条路由使用（非 `/page/tooling`）；`mold/accept` 与 `mold/adaptation` 的 GET 请求返回 `METHOD_NOT_ALLOWED`（只支持 POST），`mold/identity?moldNo=` 实返 `items` 列表（样本 `140064-1 / 140064 / 2016-04-16 起 / usageCount 9 / statusRaw 03`）。
- 是否符合：**部分符合**。页头真口径已接（10,924 副全待资格、验收/保管 0）；主办理区仍是本地合成案例；真端点（`/api/tnet/tooling` 6,212、`mold/identity`、`mold/trial/page`、`tooling/records` 6,805）未在 `/page/tooling` 接入。
- 若「无数据」：**为什么没数据**：`mold_acceptance` / `mold_item_compatibility` / `mold_guarantee_revision` / `mold_use` / `mold_life_event` / `mold_custody_control` 全 0 → 模具主数据已灌（`mold` 10,924 全 `pending_qualification`）但没有技术验收、适配、寿命与保管记录；上游 SHOP-01/02/03 未产出实际使用，也无模具使用事实。不是页面没接，是验收/适配/保管链没有承接数据 + 主办理区未接真端点。

## ③ 前序→本节点状态衔接
- 上一节点：SHOP-03 现场观察与交接（N19）
- 上一节点结束态：现场观察/占用解除/班次交接记录交现场执行准备开工；当前 `physical_observation` 0、`resource_live_hold*` 0、`schedule_assignment` 0（N19 结论）。
- 本节点能否读到：**不能（断点）**。本页应读的原派工/模具使用事实不存在（`mold_use` 0、`schedule_assignment` 0）；模具主数据有 10,924 条但全 `pending_qualification`，无技术资格，无法进入领用/适配；`mold/identity` 返回老库模具列表而非当前作业关联，证据 E1–E3。

## ④ 本节点→后节点结束态
- 下一节点：MOLD-02 借还、位置与实际交接（N21，`tooling-custody`）
- 本节点办完应产出的可移交状态：模具正式定义（`mold` 记录 + `mold_guarantee_revision` 版本）+ 试模/验收结论（`mold_acceptance`：accepted/rejected/restricted + 技术资格 `granted_initial`）+ 适配关系（`mold_item_compatibility`：可压产品/机台吨位）+ 位置（`mold` position/device）与后继交接入口；下游 MOLD-02 借还与保管交接据此办理。
- 现在是否有可读结束态：**无**。`mold_acceptance` 0、`mold_item_compatibility` 0、`mold_guarantee_revision` 0、`mold_life_event` 0；`mold` 10,924 全 `pending_qualification`，证据 E1、E2。

## ⑤ 定性 + 方案
- 定性：**状态链断**（模具主数据 10,924 副真在册、老库使用记录 6,805 条可真查；但技术验收、适配、保证版本、寿命事件、保管控制全 0；主办理区文档自述「本页的寿命评估、验收与保管均为办理流程演练」，为本地合成案例）。
- 方案（只写文档，不改代码）：
  1. **保留页头真实口径**（已实现）：`tooling-lifecycle-summary` 展示模具 10,924 / 模具信息 1,692 / 使用记录 6,805 / 验收 0 / 保管控制 0。作用：口径不失真。成本 0。验证：curl 端点实返。
  2. **本页主列表接真模具与试模端点**：`/api/tnet/tooling`（total 6,212，含 molds 列表）、`/api/tnet/mold/identity`（模具身份）、`/api/tnet/mold/trial/page`（试模记录）、`/api/tnet/tooling/records`（6,805 老库使用/处置记录）；替代本地 `toolingModel` 4 个合成案例（M-2026-401..404）。作用：有真对象可办。成本：需另立卡（前端接线）。
  3. **验收/适配/版本落库**：`mold_acceptance`、`mold_item_compatibility`、`mold_guarantee_revision`、`mold_life_event` 全 0，需建服务端写端点与状态机（定义发布 `created_pending_qualification` → 试模验收 `accepted/rejected/restricted` → 授技术资格 `granted_initial/granted_reactivation/restricted` → 适配 → 位置交接）。作用：让验收结论可落库。成本：另立卡。
  4. **两套入口归一**：`pages/d/tooling/tooling.tsx`（ToolingPage 真 HTTP）已调 `mold/identity / accept / adaptation`，与 `/page/tooling` 的 `ToolingWorkspace`（本地模型）并存；建议确认哪套为主入口，避免两套口径。作用：消除重复入口。成本：需业务/产品确认（Q0）。
  5. **验证**：`mold_acceptance` 行数从 0 变 >0；`mold` 里不再全 `pending_qualification`；`mold_item_compatibility` 有适配行；MOLD-02 能按模具 code 查到位置与技术资格。
- 待用户决策：写入 `Q0-待用户决策.md`（D-27）：模具定义发布/技术验收/适配确认的岗位与时限（页面 3 个合成岗位：模具主数据/定义发布/技术验收）；`mold` 10,924 全 `pending_qualification` 是否保留为待验收初始态；`/api/tnet/tooling` 6,212 与 `mold` 10,924 两个口径差异（6,212 vs 10,924）以哪个为准；`/page/tooling` 与 `ToolingPage` 两套入口是否合并。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是**。依据：模具身份定义、技术验收、适配确认、位置交接分属模具主数据岗（林工类）、定义发布岗（周工类）、技术验收岗（王工类）与保管交接岗，三岗之间「发布只到待资格、技术验收独立授资格」是页面规则；现有 `mold`（仅 status=pending_qualification）与 `mold_acceptance`（0）表达不了「谁定义、谁发布、谁验收、谁授资格」。
- Q2 若需要，协同怎么建模：发起＝模具主数据岗登记模具资料并发起定义；承接＝定义发布岗发布（`created_pending_qualification`）、技术验收岗试模验收并授技术资格（`accepted/rejected/restricted` + `granted_initial/granted_reactivation`）、适配确认岗确认可压产品/机台；前置＝模具资料齐备 + 试模/保证资料齐备 + 同对象同 basis；时限＝无真源，不编，登记 Q0；证据＝`mold` 定义 + `mold_acceptance` 验收记录 + `mold_item_compatibility` 适配 + `mold_guarantee_revision` 版本；关闭＝定义发布且验收结论确认、技术资格授予，移交 MOLD-02 保管交接后关闭。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本节点产生**交接**（位置与后继交接、定义发布交技术验收）与**待办**（待试模/待验收/待适配确认/待资格恢复）；不直接产生消息。边界：定义/验收是业务事实（落库），交接是责任转移，待办是给承接岗的入口。
- Q4 与腾讯 IM 群关系：**是**。试模验收结果、资格受限/待恢复可推送到模具群/班组群，作为**群内可认领/确认通知**（技术验收岗确认 → 回执落 `mold_acceptance` 或事件）；是否强制回执待用户定（Q0）。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**（办理/表单型：模具列表 + 试模/验收记录列表 + 适配列表 + 版本历史；页头统计）。
- 实际是否有数据列表：**无真列表**（主区「模具任务明细」为 4 个本地合成案例；页头 `TwRealSummary` 只给真实统计文本）。真列表在端点 `/api/tnet/tooling`（total 6,212）、`/api/tnet/mold/identity`（items 列表）、`/api/tnet/mold/trial/page`、`/api/tnet/tooling/records`（6,805）但 `/page/tooling` 未接。
- 列表入口/位置：页头 `tooling-heading` + `TwRealSummary`；主区 `tooling-review`（「模具任务明细」表：编号/任务/状态/操作，合成 4 行）；4 页签（identity/acceptance/handoff/history）；抽屉 `tooling-detail`。
- 数据来源端点：页面唯一真请求 `GET /api/tnet/page/tooling-lifecycle-summary`（molds 10,924 / acceptances 0 / custodyControls 0 / legacyUsage 6,805 / legacyMoldInfo 1,692）；真实相关端点：`/api/tnet/tooling`（6,212）、`/api/tnet/mold/identity`、`/api/tnet/mold/trial/page`、`/api/tnet/tooling/records`（6,805）、`POST /api/tnet/mold/accept`、`POST /api/tnet/mold/adaptation`（未在本路由用）。
- 真实数据探查：`mold` 10,924（全 pending_qualification，code 去重 10,924，1 条 code 为 `LEGACY_DEFAULT_mold`）；`mold_acceptance` 0 / `mold_use` 0 / `mold_maintenance` 0 / `mold_custody_event` 0 / `mold_life_event` 0 / `mold_item_compatibility` 0 / `mold_guarantee_revision` 0；`legacy.full.mjsyjl` 6,805；证据 E1–E4。
- 是否有行内点选/详情入口：有设计（任务表行可选中切换 `currentCase`、抽屉 `tooling-detail` 展示来源/路线/步骤/发布资料/验收资料/交接两条腿），但无真行可点。
- 若「应有而无」或「有端面无数据」：**为什么没数据**：`mold_acceptance` 等验收/适配/保管表全 0 → 主数据灌了 10,924 副模具（全待资格）但无验收与适配事实；上游 SHOP 执行未产出使用；页面主区未接真端点。**缺口方案**：按 §⑤ 步骤 2–4：接真模具/试模列表 → 建验收/适配/版本落库 → 归一入口。只写文档，不改代码。

## 证据
```text
$ curl -s "http://localhost:8080/api/tnet/page/tooling-lifecycle-summary"
summary: molds=10924, acceptances=0, custodyControls=0, legacyUsage=6805, legacyMoldInfo=1692
note: 模具主数据是真的：新库 mold 10,924 副、现有数据模具信息 1,692 条、模具使用记录 mjsyjl 6,805 条。
  但模具验收与保管控制在库里是 0 —— 模具在册，验收与领用保管这条链没有记录。

$ psql mes_shard_01 -Atc "select 'mold',count(*) ... "
mold 10924（status 全 pending_qualification；code 去重 10924）/
mold_acceptance 0 / mold_use 0 / mold_maintenance 0 / mold_custody_event 0 / mold_life_event 0 /
mold_item_compatibility 0 / mold_guarantee_revision 0
records_data kinds: legacy.full.mjsyjl 6805 / tempMjxx 1692 / tempMjxx2 1693 / mjOtherWlxhs 5261

$ curl -s "http://localhost:8080/api/tnet/tooling?pageSize=1"
total 6212, stats: totalMolds 6212, pendingHandover 0, overdueMaintenance 0, acceptedToday 0, repairRecords 0
note: overdueMaintenance 恒 0：现有数据没有保养计划表（mold 模块只记返修）

$ curl -s "http://localhost:8080/api/tnet/mold/trial/page?pageSize=2"
items: CS-221-2#1（moldCode CS-221-2 / moldName XD-01-0404 / 2026-10-31 / result UNKNOWN / statusRaw 08 / remark 变形）

$ grep -n "fetch|api/tnet" client/renderer/src/pages/d/toolingVisual/ToolingWorkspace.tsx
仅 useToolingLifecycleSummary（tooling-lifecycle-summary）；主办理区 toolingModel.ts 本地 reducer
（4 个合成案例 M-2026-401..404；3 个合成岗位 林工/周工/王工）。
另 pages/d/tooling/tooling.tsx（ToolingPage）调 /api/tnet/mold/identity、/mold/accept、/mold/adaptation（router.tsx 另一路由）。
```

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：模具主档、定义发布、试模技术验收与适配确认，验收授资格后才可领用。
- **为什么这样设计**：定义发布→试模验收→技术资格→适配→位置交接分步，未经资格不进入使用（08、03 §3）。
- **对业务的强化与提升**：10,924 副模具真在册；验收/适配/保证版本可追；防止未验收模具被排程使用。
- **边界与约束**：`mold` 全 `pending_qualification` 是迁移初始待验态，不是已验收；本地 4 个合成案例不作数据。
- **旧系统痛点 → 本设计回应**：mold 10,924 全 pending_qualification、验收/适配/保证版本/寿命事件 0；旧页把待验态当已验；新设计保留待验初始态、试模验收→资格→适配分步、未验收不进排程。
- **设计依据**：`08-模具工装与模具岗位.md` §2–§3；`03-端到端业务链与统一动作契约.md` §3。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`mold` 10,924 全 pending_qualification；`mold_acceptance`/`mold_item_compatibility`/`mold_guarantee_revision`/`mold_life_event` 0；`/tooling` total=6,212 口径待核对。
- **审查结论与补强**：方案成立；补强：保留 pending_qualification 作待验初始态、核对 tooling 6,212 过滤口径并标注、两套入口合并。
- **Q0 建议 ★最佳复核**：D-27 保持 ★A（口径已核清：`/api/tnet/tooling` 6,212 = 老库 `mjsyjl` 6,805 行按 `mjbh` 去重 6,212 付〔有使用记录〕，不是 `mold` 过滤；以 `mold` 10,924 台账为准、tooling 视图标注「有使用记录 6,212」；验收/适配按三岗落表、两入口合并；时限留空）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 22px / 字号 29px / 行高 2；surface 5 块、说明 16 处、无 fetch。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：为什么没数据：mold_acceptance 等验收/适配/保管表全 0 → 主数据灌了 10,924 副模具（全待资格）但无验收与适配事实；上游 SHOP 执行未产出使（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：有页签/步骤块但无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：SHOP-03 现场观察与交接（actual-observation，N19） / MOLD-02 借还、位置与实际交接（tooling-custody，N21）；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：顶部「模具台账 → 试模验收 → 适配 → 准入」节点条；验收/适配/保证版本表与端点补齐；文档自述移入抽屉，左模具表右验收表单。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 2 批已出）**：`04-执行记录/线框图-N20-模具身份试模验收与适配-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

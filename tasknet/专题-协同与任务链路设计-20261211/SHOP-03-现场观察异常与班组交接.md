task: N19
# SHOP-03 现场观察与交接 研究报告

- 检查项：N19（菜单05 · 生产执行 · 来源：§7.1 菜单05）
- 左侧菜单：第 5 个菜单 · 生产执行（路由：`actual-observation`）
- 页段：SHOP-03 ｜ 顶部业务链归属：production
- 前置节点 / 后置节点：SHOP-02 人工自动报工与纠正（`reporting`，N18） / MOLD-01 模具定义与技术验收（`tooling`，N20）
- 检查日期：2026-12-15

**开工三段备案（R11）**：形态预判＝办理/表单型（现场观察、解除占用、能否开工分别办理；班次交接事项明细）+ 看板/统计型（页头真实口径）；只读探针清单＝`/page/actual-observation` 路由渲染 → `ActualObservationWorkspace.tsx` / `observationModel.ts` / `useTodaySummaries.ts` → `/api/tnet/actual-observation`、`/api/tnet/actual-observation/list`、`/api/tnet/actual-observation/create`、`/api/tnet/page/quality-case-summary` → `physical_observation` / `resource_actual_observation` / `resource_live_hold*` / `resource_observation_hold_detail` 表行数（另查 H 页 `actualObservation.tsx`）；成本＝1 卡、一次只读探针 + 一份报告。

## 0. 形态判定
- 形态：办理/表单型（主）+ 看板/统计型（页头真实口径）
- 判断依据：该节点能力是「核当前现场版本 → 登记现场实际观察 / 解除原占用 → 重新完整观察 → 交现场执行」（班次交接事项另行列明）；不是台账，是现场事实登记与交接办理。

## ① 有没有数据表/数据
- 结论：**观察/占用/交接相关表全部 0 行**；有 643 组来自报工汇总的「产出观察」（产品×工序实际产出）但不是巡场观察记录。
- 实查证据：E1、E2、E3：
  - 真实表名（`information_schema` 确认）：`physical_observation`、`resource_actual_observation`、`resource_observation_hold_detail`、`resource_live_hold`、`resource_live_hold_booking`、`resource_live_hold_resolution`、`resource_hold_phase_booking`、`resource_hold_phase_fact`、`subcontract_direct_handover`；无 `shift_handoff` 表（查询报不存在，不猜）。
  - 行数：`physical_observation` **0**、`resource_actual_observation` **0**、`resource_observation_hold_detail` **0**、`resource_live_hold` **0**、`resource_live_hold_booking` **0**、`resource_live_hold_resolution` **0**、`resource_hold_phase_booking` **0**、`resource_hold_phase_fact` **0**、`subcontract_direct_handover` **0**、`schedule_assignment` **0**；`records_data` kind=`actualObservation`（现场观察与班次交接真存储）**0 行**。
  - 可读真数据：`GET /api/tnet/actual-observation` total **643**，`source=legacy.full.produceFinishDetails`（按 `pmno`×`gydm` 聚合的产出观察），样本 `0101:25 observedKg 453,826.84 / observedPcs 2,026,263 / recordCount 765 / observedAt 2026-11-26`；`GET /api/tnet/actual-observation/list` 返回 `{code:0,data:[]}`。

## ② 页面是否符合该形态
- 页面实际调用的端点：
  - `/page/actual-observation` → `ActualObservationWorkspace`：页头 `AoRealSummary` 调 `useObservationSummary` → **`/api/tnet/page/quality-case-summary`**（不是 observation-summary，后者 404）：summary `observations=0 / characteristics=1 / inspections=1 / nonconformances=0 / cases=0 / measures=0 / dispositions=0 …`；页面文案如实说「现场观察记录在现有数据为 0 条」。
  - 主办理区：**全本地 state**（`useWorkspaceState('shop03-observation-v1', initialObservation)`），`observationModel.ts` 为合成模型（`identities`: observe=`resource.recordActualObservation` / clear=`resource.clearActualHold`，资源「（设备未取得）」、占用「（占用未取得）」、版本 4/7、时点固定 `2026-10-26T09:00:00+08:00`）；`submit()` 只改本地 state，**无写接口调用**（`grep fetch|api` 仅见 summary hook）。
  - H 页 `/production/actual-observation`（`router.tsx` → `ActualObservationPage`）是另一条路由：真的调 `GET /api/tnet/actual-observation`（产出观察 643 行，表格 `outputs-table`）、`GET /api/tnet/actual-observation/list`（观察记录，当前空）、`POST /api/tnet/actual-observation/create`（新增观察记录，幂等键 requestId，写 `records_data kind=actualObservation`）；但它不在菜单路由 `/page/actual-observation` 上。
- 是否符合：**部分符合**。页头真实口径已接（观察 0 条）；主办理区仍是本地合成案例（固定 2026-10-26、合成占用与设备）；真存储端点（`actualObservation` kind / `list` / `create`）未被菜单页使用，且当前 0 条。
- 若「无数据」：**为什么没数据**：`physical_observation`、`resource_actual_observation`、`resource_live_hold*` 全 0、`actualObservation` kind 0 → 无原派工（`schedule_assignment` 0）也没有现场占用可观察/解除；上游 SHOP-01 执行段落与 SHOP-02 正式报工均未产出。不是页面没接，是链路前面没产出 + 主办理区未接真端点。

## ③ 前序→本节点状态衔接
- 上一节点：SHOP-02 人工自动报工与纠正（N18）
- 上一节点结束态：正式报工记录（`production_report` 正式态）+ 产出批次（`output/jobs`）+ 更正记录（`correction_application`）；当前 `production_report` 290,635 全 `draft`、`reporting-summary` 6 表全 0、`correction_application` 0。
- 本节点能否读到：**不能（断点）**。本页要核对的原派工/当前占用/现场证据不存在（`schedule_assignment` 0、`resource_live_hold` 0、`physical_observation` 0）；`actual-observation/list` 返回 `data:[]`，证据 E1、E2、E3。

## ④ 本节点→后节点结束态
- 下一节点：MOLD-01 模具定义与技术验收（N20，`tooling`，菜单06 模具与工装）
- 本节点办完应产出的可移交状态：现场观察记录（`physical_observation` / `actualObservation` kind，含观察人、观察时刻、观察状态、证据）+ 解除占用记录（`resource_live_hold_resolution` / `resource_observation_hold_detail`）+ 重新完整观察后的「空闲/占用」当前认知 + 班次交接事项（交接设备、现场认知、原占用、交现场执行）；现场执行凭此另核资格、材料、班次与开工条件。
- 现在是否有可读结束态：**无**。上述表全 0；`actualObservation` kind 0 条；`/production/actual-observation` 的观察记录表为空，证据 E1、E3。

## ⑤ 定性 + 方案
- 定性：**状态链断**（有 643 组产出观察真数据与真实 `actualObservation` 存储/`create` 写端点；但巡场观察、占用解除、交接记录全 0；菜单页主办理区为本地合成案例，真端点只在 H 页）。
- 方案（只写文档，不改代码）：
  1. **保留页头真实口径**（已实现）：`quality-case-summary` 如实展示 observarions 0、characteristics 1、inspections 1（页头文案「现场观察没有记录」）。作用：口径不失真。成本 0。验证：curl 端点实返。
  2. **口径拆分清楚**：`/api/tnet/actual-observation`（643 行）是报工汇总的「产品×工序实际产出」，不是巡场观察记录；页面必须分开标注，不能拿产出观察冒充现场观察（H 页注释也明确「不是一回事」）。成本 0（文档/文案）。验证：端点 `source=legacy.full.produceFinishDetails`。
  3. **菜单页接真观察存储**：`/page/actual-observation` 主区改用 `GET /api/tnet/actual-observation/list`（`{code:0,data:[]}`）与 `POST /api/tnet/actual-observation/create`（幂等 requestId、SHIFT A/B/C、area/observer/observedAt/content/riskLevel/handoverNote 字段校验），替代本地合成 `observationModel`。作用：观察记录可落 `records_data kind=actualObservation`。成本：需另立卡（前端接线）。
  4. **占用解除与班次交接真表**：`resource_live_hold` / `resource_live_hold_resolution` / `resource_observation_hold_detail` / `resource_hold_phase_fact` 全 0，需在 SHOP-01 派工执行产出占用后，本页按「最后一笔解除后重新完整观察」写解除记录与交接；作用：现场占用闭环。成本：另立卡。
  5. **验证**：`actualObservation` kind 行数从 0 变 >0；`/api/tnet/actual-observation/list` 返回非空；`resource_live_hold` 与解除记录配对；页头 `quality-case-summary`（或观察口径端点）从 0 变非 0。
- 待用户决策：写入 `Q0-待用户决策.md`（D-26）：现场观察的三个动作（观察登记/解除占用/重新观察）职责岗位与时限；`actualObservation` 记录字段是否够（当前只 shift/area/observer/observedAt/content/riskLevel/handoverNote，缺资源/占用 id 关联）；菜单页与 H 页两套入口是否合并为一。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是**。依据：现场观察到交接天然跨班组长（观察/登记）、现场记录岗（执行）、设备/模具管理员（占用解除确认）、下一班次班组（交接接收）；现有 `physical_observation` 等表全 0，且新存储 `actualObservation` 只有观察人/班次/内容，表达不了「谁解除占用、谁接班、责任是否已交」。
- Q2 若需要，协同怎么建模：发起＝班组长/有权现场记录岗按设备现场事实发起；承接＝现场执行岗（交现场执行）、下一班次班组（交接接收）、设备/模具管理员（占用解除事实确认）；前置＝当前现场版本核对（stateVersion/epoch）+ 现场证据（EVID）+ 有权岗位；时限＝无真源，不编，登记 Q0；证据＝观察记录（`physical_observation` / `actualObservation`）+ 解除记录（`resource_live_hold_resolution`）+ 班次交接事项（交接设备/现场认知/原占用/交现场执行）；关闭＝重新完整观察确认空闲/占用并交现场执行，接收方确认后关闭。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本节点直接产生**交接**（班次交接：交接设备、现场认知、原占用、交现场执行）与**待办**（待重新观察/待解除占用/待接收）；不直接产生消息，消息由交接/待办触发。边界：观察记录是事实（落库），交接是责任转移，待办是给下一班次/现场执行的入口。
- Q4 与腾讯 IM 群关系：**是**。现场观察异常（有占用未清、未知状态、交接事项）可推送到班组群，作为**群内可认领/确认通知**（下一班次确认接收 → 回执落交接记录）；是否强制回执待用户定（Q0）。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**（办理/表单型：观察记录流水 + 当前占用/解除记录 + 班次交接事项列表 + 设备现场状态）。
- 实际是否有数据列表：**无真列表**（菜单页主区为本地合成案例，观察记录 0 条；H 页 `/production/actual-observation` 有真「产出观察」表 643 行但那是报工汇总、不是巡场观察；观察记录表为空）。
- 列表入口/位置：菜单页 `observation-workbench`（当前现场）→ `observation-form`（观察/解除表单）→ `observation-route`（交班事项明细：交接设备/现场认知/原占用）；H 页 `/production/actual-observation` 的 `outputs-table`（产出观察 643）与「观察记录」表（空）。
- 数据来源端点：菜单页调用 `GET /api/tnet/page/quality-case-summary`（经 useObservationSummary）；真相关端点：`GET /api/tnet/actual-observation`（total 643，产出观察）、`GET /api/tnet/actual-observation/list`（data []）、`POST /api/tnet/actual-observation/create`（actualObservation）。
- 真实数据探查：`physical_observation` 0、`resource_actual_observation` 0、`resource_observation_hold_detail` 0、`resource_live_hold` 0、`resource_live_hold_booking` 0、`resource_live_hold_resolution` 0、`resource_hold_phase_booking` 0、`resource_hold_phase_fact` 0、`subcontract_direct_handover` 0、`schedule_assignment` 0；`records_data kind=actualObservation` 0 行；`/api/tnet/actual-observation` 643 行来自 `legacy.full.produceFinishDetails`；证据 E1–E4。
- 是否有行内点选/详情入口：菜单页有步骤条 `ExecutionStepper`、详情视图 `detailView`、`WorkbenchActionBar`，但只有本地合成数据；H 页有观察记录表格与新增观察表单。
- 若「应有而无」或「有端面无数据」：**为什么没数据**：观察/占用/交接表全 0 + `actualObservation` kind 0；上游 SHOP-01 执行段落（`schedule_assignment` 0）未产出 → 无现场占用可观察；菜单页未接真 `list/create` 端点。**缺口方案**：按 §⑤ 步骤 3–4：接真观察存储 + 落占用解除与交接表。只写文档，不改代码。

## 证据
```text
$ psql mes_shard_01 -Atc "select 'physical_observation',count(*) ... "
physical_observation 0 / resource_actual_observation 0 / resource_observation_hold_detail 0 /
resource_live_hold 0 / resource_live_hold_booking 0 / resource_live_hold_resolution 0 /
resource_hold_phase_booking 0 / resource_hold_phase_fact 0 / subcontract_direct_handover 0 /
schedule_assignment 0
（另：shift_handoff 表不存在；records_data kind=actualObservation 0 行）

$ curl -s "http://localhost:8080/api/tnet/actual-observation?pageSize=2"
total 643, source=legacy.full.produceFinishDetails
items: (0101:25: observedKg 453826.84, pcs 2026263, recordCount 765), (0102:1: observedKg 70499.84, pcs 177679, recordCount 899)

$ curl -s "http://localhost:8080/api/tnet/actual-observation/list"
{"code":0,"message":"ok","data":[]}

$ curl -s "http://localhost:8080/api/tnet/page/quality-case-summary"
summary: observations=0, characteristics=1, inspections=1, nonconformances=0 …（现场观察记录 0 条）

$ grep -rn "fetch(|api/tnet" client/renderer/src/pages/d/actualObservationVisual/
菜单页 ActualObservationWorkspace 无 fetch（本地 observationModel；identities observe=resource.recordActualObservation / clear=resource.clearActualHold；固定时点 2026-10-26T09:00:00+08:00）。
H 页 actualObservation.tsx: API_BASE='/api/tnet/actual-observation'，调 GET ?pageSize、GET /list、POST /create。
```

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：巡场观察登记/解除占用/重新观察与班次交接，形成现场占用与交接记录。
- **为什么这样设计**：占用解除以最后一笔真实解除为准，重新观察须完整；班次交接记录来源与下一班接收；与报工产出汇总分开（06）。
- **对业务的强化与提升**：巡场异常与交接可落库可追；643 行产出观察不算巡场观察，口径清晰。
- **边界与约束**：菜单页与 H 页两套入口合并；`actualObservation` 现 0，不拿 643 行报工汇总冒充巡场观察。
- **旧系统痛点 → 本设计回应**：actualObservation kind 0、观察数据 643 行来自 legacy.full.produceFinishDetails、resource_live_hold* 0；旧页双入口+本地态；新设计合并入口接 actual-observation 的 list/create，解除占用依赖 N17 真实占用。
- **设计依据**：`06-计划排程生产执行与车间岗位.md` §2–§3；`03-端到端业务链与统一动作契约.md` U3。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`actualObservation` kind 0；`/api/tnet/actual-observation` 643 行来源为 `legacy.full.produceFinishDetails`；`resource_live_hold*` 0。
- **审查结论与补强**：方案成立；补强：先合并入口并接 H 页 `/actual-observation/list|create`，补齐资源/占用 id 关联；解除占用依赖 N17 真实占用产生。
- **Q0 建议 ★最佳复核**：D-26 保持 ★A（合并一条菜单入口并接实际观察端点，岗位为班组长/现场记录岗/下一班次接收，时限留空）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 24px / 字号 28px / 行高 1.8；surface 0 块、说明 2 处、无 fetch。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：为什么没数据：观察/占用/交接表全 0 + actualObservation kind 0；上游 SHOP-01 执行段落（schedule_assignment（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：有页签/步骤块但无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：SHOP-02 人工自动报工与纠正（reporting，N18） / MOLD-01 模具定义与技术验收（tooling，N20）；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：保留真观察 643/写端点；补占用解除/交接表与端点；顶部「现场执行 → 观察异常 → 占用解除 → 班组交接」节点条；面板合为待办表 + 详情抽屉。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 2 批已出）**：`04-执行记录/线框图-N19-现场观察异常与班组交接-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

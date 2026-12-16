task: N18
# SHOP-02 人工自动报工与纠正 研究报告

- 检查项：N18（菜单05 · 生产执行 · 来源：§7.1 菜单05）
- 左侧菜单：第 5 个菜单 · 生产执行（路由：`reporting`）
- 页段：SHOP-02 ｜ 顶部业务链归属：main/production/correction
- 前置节点 / 后置节点：SHOP-01 现场执行与占用（`production`，N17） / SHOP-03 现场观察与交接（`actual-observation`，N19）
- 检查日期：2026-12-15

**开工三段备案（R11）**：形态预判＝办理/表单型（报工三办理区：编制报工草稿 / 实际报工登记 / 原报告更正）+ 看板/统计型（页头真实报工口径）；只读探针清单＝`/page/reporting` 路由渲染 → `ReportingWorkspace.tsx` / `reportModel.ts` / `useTodaySummaries.ts` → `/api/tnet/page/reporting`、`/api/tnet/page/reporting-summary`、`/api/tnet/page/outputHistory`、`/api/tnet/output/jobs`、`createJob` → `production_report*` / `report_*` / `correction_*` 表行数（另查 `n/reporting` 真表格页）；成本＝1 卡、一次只读探针 + 一份报告。

## 0. 形态判定
- 形态：办理/表单型（主）+ 看板/统计型（页头真实口径）
- 判断依据：该节点能力是「按实际发生登记产出/耗用与人员工时（人工/自动两种输入），并对既有原报告做更正」；报工≠入库，完成量≠质量放行，分别交仓储与质量岗位，是办理页。

## ① 有没有数据表/数据
- 结论：**有大量老库报工真数据（307,199 行完工明细，1,462 张日报，801 个产出批次），但新流程正式报工/更正/报表承接表全 0**；`production_report` 290,635 条全 `draft`。
- 实查证据：E1、E2、E3：
  - 真实表名（`information_schema` 确认）：`production_report`、`production_report_line`、`production_report_line_data`、`production_report_exception`、`report_completion_component`、`report_control_state`、`draft_validation_report`、`correction_application`、`correction_scope`；无 `output_job`、无 `report_correction` 表（查询报不存在，不猜）。
  - 行数：`production_report` **290,635**（status 全 `draft`）；`production_report_line` **290,531**；`production_report_line_data` **290,531**；`production_report_exception` 0；`report_completion_component` 0；`report_control_state` 0；`draft_validation_report` 0；`correction_application` 0；`correction_scope` 0；`schedule_assignment` 0。
  - 老库真数据：`legacy.full.produceFinishDetails` **307,199 行**（按日报号归并为 1,462 张日报）；`legacy.full.produceFinishCata` 37,480；`legacy.full.wlxhFinishedQuan` 718。
  - 端点实测：`page/reporting` totalRows **307,199**、totalWeightKg **123,811,083.33**、totalPieces **234,028,553.5**（样本 `processCode 20 过检具 rows 9,762 lastReportedOn 2026-11-25`）；`page/outputHistory` total **307,199**；`/api/tnet/output/jobs` total **801**（样本 `2026-11-26 产出批次 generated outputKg 4192.77 outputPcs 10496 recordCount 12 workerCount 5`）。

## ② 页面是否符合该形态
- 页面实际调用的端点：
  - `/page/reporting` → `RealDataNote`（调 `/api/tnet/page/reporting?pageSize=1`，显示「报工 307,199 行 / 重量 123,811 吨」）+ `ReportingWorkspace`。
  - `ReportingWorkspace`：三个办理区 `draft`（编制报工草稿）/ `report`（实际报工登记）/ `correction`（原报告更正）；5 步办理路线；**数据来自本地 `reportModel.ts` 合成任务**（3 条材料来源路由 `staged_use/direct_issue/direct_remainder`，`identities`: manual=`production.submitReport` / automated=`production.submitAutomatedReport`），提交只走本地 reducer（`grep fetch|api/tnet` 无命中）；`RpRealSummary` 调 `useReportingSummary` → `/api/tnet/page/reporting-summary`（summary：definitions 0 / datasets 0 / snapshots 0 / controlStates 0 / executions 0 / payrollStatements 0）与 `useWorkbenchFacts`（`productionReports` 307,199）。
  - 另有 H 页 `pages/n/reporting/reporting.tsx`（`generatedClient.tsx` 的 `ReportingPage`）真的调 `/api/tnet/output/jobs`（801 条）与 `POST /api/tnet/output/createJob` 建产出批次——但**它不在 `/page/reporting` 路由上**，`/page/reporting` 用的是 `ReportingWorkspace`。
- 是否符合：**部分符合**。页头真实报工口径与 307,199 行数据已接；主办理三区仍为本地合成案例；真端点（`page/reporting`、`outputHistory`、`output/jobs`、`createJob`）未在 `/page/reporting` 主流程接入。
- 若「无数据」：**为什么没数据**：`reporting-summary` 查 6 张报表/工资表全 0 → 新系统报表编制/更正/发布无承接表；`production_report` 290,635 全 `draft`（迁移快照、非正式报工确认）；上游 SHOP-01 执行段落（`schedule_assignment` 0、`operation_completion_projection` 0）未产出 → 本页无派工任务可报工（页面自述「待报工清单 0 条——库里没有派工任务表」）。不是页面没接，是链路前面没产出 + 主办理区未接真表。

## ③ 前序→本节点状态衔接
- 上一节点：SHOP-01 现场执行与占用（N17）
- 上一节点结束态：实际开始/阶段/结束执行段落 + 资源占用保留/清除 + 交接「剩余占用与报工责任」；当前 `schedule_assignment` 0 / `schedule_assignment_resource` 0 / `production_resource` 0 / `operation_completion_projection` 0。
- 本节点能否读到：**不能（断点）**。本页应读的原执行记录与待报工任务不存在（`schedule_assignment` 0）；`reporting-summary` 全 0、`production_report` 全 draft，证据 E1、E3。

## ④ 本节点→后节点结束态
- 下一节点：SHOP-03 现场观察与交接（N19，`actual-observation`）
- 本节点办完应产出的可移交状态：正式报工记录（`production_report` 经确认 + `production_report_line` 实际产出/耗用 + 人员/工时分开）+ 产出批次（`output/jobs`，801 个已有批次为历史口径）+ 原报告更正记录（`correction_application` / `correction_scope`）；下游质量检验、仓储入库、工资按此办理。
- 现在是否有可读结束态：**无**（正式态）。`production_report` 290,635 全 `draft`；`correction_application` / `correction_scope` / `report_control_state` / `report_completion_component` / `draft_validation_report` 全 0；已有 `output/jobs` 801 个为 `generated` 批次（老库产出历史），不能代替原报告更正链路，证据 E1、E2。

## ⑤ 定性 + 方案
- 定性：**状态链断**（老库 307,199 行报工/完工明细 + 801 产出批次是真的；新流程正式报工确认、更正、报表承接表全 0；主办理区仍是本地合成案例，真端点未接到 `/page/reporting`）。
- 方案（只写文档，不改代码）：
  1. **保留页头真实口径**（已实现）：`page/reporting`（307,199 行 / 123,811,083 kg / 234,028,553 支，注明「全工序相加会重复计量」）+ `reporting-summary`（6 表全 0）如实在页头显示。作用：口径不失真。成本 0。验证：curl 两端点实返。
  2. **把 `/page/reporting` 接到真报工数据**：用 `page/outputHistory`（307,199）或 `page/reporting`（按工序汇总 307,199）作为报工记录列表；`output/jobs`（801 批次）作为产出批次列表；`output/createJob` 已有 POST 契约可建批。作用：办理区有真对象。成本：需另立卡（前端接线）。
  3. **正式报工确认落库**：`production_report` 290,635 条全 draft 是迁移快照，需在 SHOP-02 由报工岗按真实执行段落（SHOP-01）确认/登记，写正式状态；人工/自动两种输入保留原人员与工时（页面 `identities` 已有 `production.submitReport` / `production.submitAutomatedReport` 两个动作编码）。作用：让报工成为正式事实。成本：另立卡。
  4. **更正链路落表**：`correction_application` / `correction_scope` / `report_control_state` / `report_completion_component` 全 0，需建更正申请/影响范围/独立批准/重算逻辑，接 `correction` 办理区。作用：更正可追溯。成本：另立卡。
  5. **边界与验证**：报工≠入库、完成量≠质量放行；验证口径＝`production_report` 非 draft 行数 > 0、`correction_application` > 0、`output/jobs` 可按单号查到、`reporting-summary` 从 0 变非 0。
- 待用户决策：写入 `Q0-待用户决策.md`（D-25）：报工人工/自动两种输入的职责岗位与时限；`production_report` 290,635 全 `draft` 是否作为迁移快照一次性确认；更正链路是否需要独立批准岗/影响工资与质量；全工序汇总重复计量口径（产量用材质统计页按批首日口径）是否作为默认口径。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是**。依据：报工跨报工岗、实际作业人（与登记者分开）、质量岗（完成量≠质量放行）、仓储（入出库）、设备岗（自动报工读数）与工资核算；现有 `production_report` 全 draft 表达不了「谁确认、谁更正、谁放行」；页面本身就有 5 步接力与「原报告更正」独立区。
- Q2 若需要，协同怎么建模：发起＝报工岗按实际发生发起（人工录入或自动读数）；承接＝实际作业人确认（与登记者分开）、质量岗检验、仓储入出库、工资核算；前置＝SHOP-01 执行段落 + 真实材料位置/耗用 + 人员工时；时限＝无真源，不编，登记 Q0；证据＝`production_report` + `production_report_line` + 产出批次 `output/jobs` + 原报告更正记录（`correction_application`）；关闭＝报工确认且更正完成，下游质量/仓储接手后关闭。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本节点产生**待办**（待报工/待确认/待更正）与**交接**（报工→质量检验、报工→仓储入库、报工→工资）；不直接产生消息。边界：报工记录是业务事实（`production_report`），交接是责任传递，待办是给承接岗的入口。
- Q4 与腾讯 IM 群关系：**是**。待报工与异常报工（超报/漏报/更正）可推送到班组群，作为**群内可认领/确认通知**（报工岗确认 → 回执落 `production_report` 或事件）；是否强制回执待用户定（Q0）。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**（办理/表单型：待报工任务列表 + 已报工记录列表 + 产出批次列表 + 更正记录列表）。
- 实际是否有数据列表：**无真列表（主区为本地合成案例）**。页头 `RealDataNote` 给「报工 307,199 行 / 重量 123,811 吨」统计；`ReportingWorkspace` 的三区（draft/report/correction）用本地 `reportModel` 合成任务（工单 WO-2026-026 · 工序 OP-2026-02 等）；无真表格。真列表在另一端点 `page/outputHistory`（307,199）与 H 页 `ReportingPage`（`output/jobs` 801），但 `/page/reporting` 未渲染它们。
- 列表入口/位置：页头 `RpRealSummary`（`现有报表与输出口径` 区块）；主区三办理区 `business-work-areas`（draft/report/correction）；右侧「办理全程与岗位职责」5 步；`report-task-review`（本页不指定生产单）。
- 数据来源端点：页面实际调用 `GET /api/tnet/page/reporting`（RealDataNote）、`GET /api/tnet/page/reporting-summary`（RpRealSummary）、`useWorkbenchFacts`（productionReports 307,199）；主办理区无写接口。真实相关端点：`GET /api/tnet/page/outputHistory`（total 307,199）、`GET /api/tnet/output/jobs`（total 801）、`POST /api/tnet/output/createJob`（未在本路由使用）。
- 真实数据探查：`production_report` 290,635（全 draft）、`production_report_line` 290,531、`production_report_line_data` 290,531；`reporting-summary` 6 表全 0；`legacy.full.produceFinishDetails` 307,199；`output/jobs` 801（样本 2026-11-26 批次 outputKg 4192.77 recordCount 12 workerCount 5）；证据 E1–E4。
- 是否有行内点选/详情入口：有设计（三办理区切换、`detail` 详情抽屉、`same-order output plan`、`report-detail`），无真行可点。
- 若「应有而无」或「有端面无数据」：**为什么没数据**：`production_report` 全 draft（迁移快照）、`reporting-summary` 6 表全 0（报表/更正无承接表）、上游 SHOP-01 执行段落 0 → 待报工任务 0；真报工明细 307,199 行存在但主办理区未接。**缺口方案**：按 §⑤ 步骤 2–4：接真报工列表/产出批次 → 正式报工确认落库 → 更正链路落表。只写文档，不改代码。

## 证据
```text
$ curl -s "http://localhost:8080/api/tnet/page/reporting?pageSize=2"
totalRows 307199, totalWeightKg 123811083.3281, totalPieces 234028553.5
items: (20, 过检具, 9762, 2026-11-25), (32, 切角, 934, 2026-11-25)
note: 报工行数/重量/支数按工序汇总；同一批料在多道工序各报一次，全工序相加会重复计量。

$ curl -s "http://localhost:8080/api/tnet/page/reporting-summary"
summary: definitions=0, datasets=0, snapshots=0, controlStates=0, executions=0, payrollStatements=0
note: 报表域一条都没有（report_definition_revision 等 6 表全 0）；真实只有 produceFinishDetails 307,199 行（1,462 张日报）。

$ curl -s "http://localhost:8080/api/tnet/output/jobs?pageSize=2"
total 801
sample: 2026-11-26 产出批次 / generated / outputKg 4192.77 / outputPcs 10496 / recordCount 12 / workerCount 5

$ psql mes_shard_01 -Atc "select 'production_report',count(*) ... "
production_report 290635（status 全 draft）/ production_report_line 290531 /
production_report_line_data 290531 / production_report_exception 0 /
report_completion_component 0 / report_control_state 0 / draft_validation_report 0 /
correction_application 0 / correction_scope 0 / schedule_assignment 0
（另：output_job、report_correction 表不存在）

$ grep -rn "fetch(|api/tnet" client/renderer/src/pages/d/reportingVisual/
无命中（本地 reportModel.ts：Synthetic task facts；routes=staged_use/direct_issue/direct_remainder；
identities manual=production.submitReport / automated=production.submitAutomatedReport）
```

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：人工与自动两种报工输入，保留原人员/工时/实际员工，报工确认形成正式生产事实，更正按冲销/替代处理。
- **为什么这样设计**：保存与确认分离；多员工分摊保存来源；更正评估计划、库存、质量、工资影响，不覆盖原报告（06 §3、03 §5）。
- **对业务的强化与提升**：307,199 条老库报工/完工明细可对照；报工差异 1,621 项目可见；代录与实际上岗分开，工资单价另授权。
- **边界与约束**：`production_report` 290,635 全 draft 是迁移快照，不是已确认完成量；全工序汇总会重复计量，产量按材质/批首日口径需标注。
- **旧系统痛点 → 本设计回应**：production_report 290,635 全 draft、更正表 0；旧页把迁移 draft 当已确认；新设计确认走服务端写端点、更正冲销/替代 append-only 不覆盖原报告、人工/自动通道保留原操作者与时间。
- **设计依据**：`06-计划排程生产执行与车间岗位.md` §3；`03-端到端业务链与统一动作契约.md` §4–§5。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`production_report` 290,635 全 draft、`production_report_line` 290,531、`output/jobs` 801、`page/reporting` 307,199 一致；更正表全 0。
- **审查结论与补强**：方案成立；补强：确认后 draft→正式事实走服务端写端点；更正不直接改原行而走冲销/替代并联动质量/工资评估；输入通道（人工/自动）保留原操作者与时间。
- **Q0 建议 ★最佳复核**：D-25 修订（★A 补强）：更正按冲销/替代追加保留原报告（append-only 禁覆盖）；draft 迁移快照不得当已确认产能；产量口径按材质统计页按批首日并标注。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：路由由根组件/子组件拼装（代码指标未单文件解析）；报告已证页面 0 请求或主区本地 state。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：为什么没数据：production_report 全 draft（迁移快照）、reporting-summary 6 表全 0（报表/更正无承接表）、上游 SHOP-（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：SHOP-01 现场执行与占用（production，N17） / SHOP-03 现场观察与交接（actual-observation，N19）；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：顶部「派工 → 报工录入 → 确认 → 更正」节点条；正式报工确认/更正表与写端点补齐；清本地案例，紧凑工单列表 + 报工行内联表。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 2 批已出）**：`04-执行记录/线框图-N18-人工自动报工与纠正-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

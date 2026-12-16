task: N17
# SHOP-01 现场执行与占用 研究报告

- 检查项：N17（菜单05 · 生产执行 · 来源：§7.1 菜单05）
- 左侧菜单：第 5 个菜单 · 生产执行（路由：`production`）
- 页段：SHOP-01 ｜ 顶部业务链归属：main/planning/production
- 前置节点 / 后置节点：PLN-04 余量重排、关闭与重开（`production-remainder`，N16） / SHOP-02 人工自动报工与纠正（`reporting`，N18）
- 检查日期：2026-12-15

**开工三段备案（R11）**：形态预判＝办理/表单型（现场作业：核原派工与现场 → 登记实际开始 → 逐阶段保占用 → 登记实际结束 → 交接剩余占用与报工责任）；只读探针清单＝`/page/production` → `ExecutionEntry.tsx` / `ExecutionWorkspace.tsx` / `executionModel.ts` → `/api/tnet/page/execution-summary`、`/api/tnet/page/shop-floor`、`/api/tnet/shop-floor/tasks` → `work_operation` / `production_report*` / `schedule_assignment*` / `production_resource` / `operation_completion_projection` 真实行数；成本＝1 卡、一次只读探针 + 一份报告。

## 0. 形态判定
- 形态：办理/表单型（主）+ 看板/统计型（页头真实口径）
- 判断依据：该节点能力是「对已派工作业登记实际开工、阶段变更、实际结束，并逐项保留/清除资源占用、交接待报工责任」，是现场执行办理，不是台账列表页；页头另展示真实现场执行口径。

## ① 有没有数据表/数据
- 结论：**有工单与报工真数据，但现场执行落地记录全为空**；另有 69,322 条现场作业（`work_operation`）在库里但本页未接。
- 实查证据：E1、E2、E3：
  - 真实表名（`information_schema` 确认）：`work_operation`、`production_report`、`production_report_line`、`production_report_exception`、`operation_completion_projection`、`equipment_operation`、`schedule_assignment`、`schedule_assignment_resource`、`production_resource`、`labor_entry`；无 `work_order_operation` 表（查询报不存在，不猜）。
  - 行数：`work_operation` **69,322**（status 全 `ready`）；`production_report` **290,635**（status 全 `draft`）；`production_report_line` **290,531**；`production_report_exception` 0；`operation_completion_projection` **0**；`production_resource` **0**；`schedule_assignment` **0**；`schedule_assignment_resource` **0**；`equipment_operation` **0**；`labor_entry` 455,534。
  - 页面端点 `execution-summary` 的 `summary`：`orders=39,035 / reports=290,635 / reportLines=290,531 / assignments=0 / assignmentResources=0 / resources=0 / completions=0`。

## ② 页面是否符合该形态
- 页面实际调用的端点：`/page/production` → `ExecutionEntry`，**全页只有 1 个真请求** `GET /api/tnet/page/execution-summary`（`useExecutionSummary`）；页头 `ExRealSummary` 已如实展示「工单/报工是真的，排产占用/资源/阶段完成投影全 0」。
- 主办理区 `ExecutionWorkspace`：来自本地 `executionModel.ts` 的合成案例（`scenes`：normal/missing/blocked/unknown/late，`DRILL-*` 编号与「挤压机 E01 / 模具 M08 / 换模辅助台车」合成资源），动作 `production.startExecution / changeExecutionPhase / finishExecution` 均未调用任何真实接口；五步旅程「核原派工与现场 → 登记实际开始 → 逐阶段保占用 → 登记实际结束 → 交接剩余占用与报工责任」只在本地 reducer。
- 返工分支 `Rework*`（Preparation / Schedule / MaterialIssue / OutputRelease / Execution / Reinspection / Report / ReportAudit / Lifecycle 等）：`grep fetch|api/tnet` 无命中，全部是本地模型。
- 是否符合：**部分符合**。页头真口径已接；主办理区仍是本地合成案例，且**没有接入真作业列表**（`work_operation` 69,322 条只出现在另一条路由 `/page/shop-floor` 的端点里）。
- 若「无数据」：**为什么没数据**：`execution-summary` 查 4 张现场执行表（`schedule_assignment` / `schedule_assignment_resource` / `production_resource` / `operation_completion_projection`）全 0 → 上游 PLN-03 派工任务 0（N15）、PLN-04 余量处理 0（N16）→ 没有原派工作业可执行。不是页面没接，是链路前面没有已发布派工。另 `production_report` 290,635 条全 `draft`（迁移快照，非正式报工确认）。

## ③ 前序→本节点状态衔接
- 上一节点：PLN-04 余量重排、关闭与重开（N16）
- 上一节点结束态：可执行的新派工（`schedule_change` 关联 `schedule_assignment`）、关闭额度（`schedule_closure`）、重开意图（`schedule_reopen` + `schedule_remaining_balance`）—— 当前全 0。
- 本节点能否读到：**不能（断点）**。本页要「核原派工与现场」需读 `schedule_assignment`（0 行）、`schedule_assignment_resource`（0）、`production_resource`（0）；`executionModel` 用本地 `DRILL-EXEC-*` 合成执行，不读真表，证据 E1、E4。

## ④ 本节点→后节点结束态
- 下一节点：SHOP-02 人工自动报工与纠正（N18，`reporting`）
- 本节点办完应产出的可移交状态：实际开始/阶段/结束的执行段落（`schedule_assignment` 状态推进 + `operation_completion_projection` 阶段投影）+ 资源占用保留/清除（`schedule_assignment_resource`、`production_resource`）+ 交接「剩余占用与报工责任」给报工岗；报工岗据此按真实产出、耗料与劳动办理 `production_report` / `production_report_line`。
- 现在是否有可读结束态：**无**。`schedule_assignment` 0、`schedule_assignment_resource` 0、`production_resource` 0、`operation_completion_projection` 0；`production_report` 290,635 条全 `draft` 且无执行段落可归因，证据 E1、E3。

## ⑤ 定性 + 方案
- 定性：**状态链断**（有 69,322 条作业真数据与 290,635 条报工迁移数据，但现场执行四层表全空、主办理区为本地合成案例；断点在 PLN-03/PLN-04 未产出 + 本页未接真作业列表）。
- 方案（只写文档，不改代码）：
  1. **保留页头真实口径**（已实现）：`execution-summary` 展示工单 39,035 / 报工 290,635（明细 290,531）/ 执行四层 0，并标注 `production_report` 全 draft。作用：口径不失真。成本 0。验证：`GET /api/tnet/page/execution-summary` 实返。
  2. **本页接真作业列表**：`/api/tnet/page/shop-floor` 已有 69,322 条 `work_operation`（status 全 `ready`）、`/api/tnet/shop-floor/tasks` 已有 643 个聚合任务（doneQty / stationCode / recordCount）；应把本页「当前作业」入口接到这两端点，而不是本地 `executionModel` 合成案例。作用：现场有真对象可核。成本：需另立卡（前端接线）。
  3. **执行落地表建模与写端点**：`schedule_assignment`（已存在 0 行，由 N15 派工生成）→ 本页办理写开始/阶段/结束，配套 `schedule_assignment_resource`、`operation_completion_projection`；岗位校验（现场记录岗/班组/报工岗）。作用：补齐执行段落。成本：另立卡。
  4. **报工归因**：`production_report` 全 draft 需在 SHOP-02 按真实执行段落确认/纠正，本页只交接待报工责任，不代报工。作用：执行与报工边界不混。成本：随 N18。
  5. **验证**：`execution-summary.assignments` 从 0 变 >0；`work_operation` 69,322 条可在本页列表点选；`operation_completion_projection` 行数 >0 且 N18 能读到。
- 待用户决策：写入 `Q0-待用户决策.md`（D-24）：本页是否以 `/page/shop-floor` 的 69,322 条作业为主列表（避免两套入口）；执行三动作（start/phase/finish）的岗位与时限；`production_report` 全 draft 的确认口径（是否迁移快照）。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是**。依据：现场执行天然跨岗位——现场记录岗登记实际开始/阶段/结束，班组/设备/模具管理员承担占用，报工岗接手续报工，质量岗处理返工；现有的 `work_operation`（仅 status=ready）与 `production_report`（全 draft）表表达不了「谁登记、谁保留占用、谁接报工责任」的跨岗交接。
- Q2 若需要，协同怎么建模：发起＝现场记录岗（或班组长）对已派工作业发起；承接＝班组实际作业人、设备/模具管理员（占用确认）、报工岗（结束交接）；前置＝原派工（`schedule_assignment`）存在 + 实际作业人与登录记录人分离 + 原证据齐备 + 三项独占资源状态已核；时限＝无真源，不编，登记 Q0；证据＝开始/阶段/结束三段记录 + `operation_completion_projection` + 占用保留/清除记录 + 交接单；关闭＝作业结束并交接剩余占用与报工责任，报工岗接手后关闭。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本节点产生**交接**（「交接剩余占用与报工责任」）与**待办**（待核原派工/待登记/待报工）；不直接产生消息，消息由待办触发。边界：执行段落是业务事实（落库），交接是责任转移，待办是给承接岗的入口。
- Q4 与腾讯 IM 群关系：**是**。现场作业开始/结束与占用异常可推送到班组群，作为**群内可认领/确认通知**（班组确认 → 回执落执行记录或交接单）；是否强制回执待用户定（Q0）。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**（办理/表单型：当前作业列表 + 资源占用列表 + 阶段/结束记录 + 交接区）。
- 实际是否有数据列表：**有（但为本地合成案例）**。`ExecutionWorkspace` 的「当前作业与资源占用」卡片用 `executionModel` 的 5 个合成场景（`normal/missing/blocked/unknown/late`，`DRILL-EXEC-*` / `DRILL-HOLD-*`）；页头只给真实统计行，无真作业列表。
- 列表入口/位置：页头 `execution-current-step`（真实口径文本）；主区 `execution-layout` 的「当前作业与资源占用」+「登记现场作业」表单 + 右侧「下一步交接」+ 抽屉（路线/原派工与现场依据/结果/历史/交接）。
- 数据来源端点：`GET /api/tnet/page/execution-summary`（页面唯一调用）；相关真端点已存在但本页未调：`GET /api/tnet/page/shop-floor`（total 69,322）、`GET /api/tnet/shop-floor/tasks`（total 643）。
- 真实数据探查：`work_operation` 69,322（全 `ready`，样本 `orderNo 2024080696 / JA011边条 / sequenceNo 1 / opName 铝挤`）；`shop-floor/tasks` 643 条（样本 `taskId 0102B:10 / opCardNo 0102B-10 / doneQty 997.33 / stationCode 冲压3 / recordCount 8`）；`production_report` 290,635 全 `draft`；`production_report_line` 290,531；执行四层表全 0；证据 E1–E5。
- 是否有行内点选/详情入口：有设计（`当前作业` 可点、抽屉 `execution-detail` 展示路线/来源/结果/历史/交接），但当前无真行可点。
- 若「应有而无」或「有端面无数据」：**为什么没数据**：`execution-summary` 查 `schedule_assignment` / `schedule_assignment_resource` / `production_resource` / `operation_completion_projection` 全 0 ← 上游 PLN-03 派工 0、PLN-04 余量 0；真作业 69,322 条在 `/page/shop-floor` 端点存在，本页未接。**缺口方案**：按 §⑤ 步骤 2–4：接真作业列表 → 建执行写端点 → 交接报工。只写文档，不改代码。

## 证据
```text
$ curl -s "http://localhost:8080/api/tnet/page/execution-summary"
summary: orders=39035, reports=290635, reportLines=290531,
  assignments=0, assignmentResources=0, resources=0, completions=0
note: 报工与工单是真的：生产工单 39,035、报工 290,635 条（明细行 290,531）。
  但现场执行的落地记录是 0：schedule_assignment、schedule_assignment_resource、
  production_resource、operation_completion_projection 全部 0 行 —— 活儿干过也报过工，
  但没有「开始—阶段—结束」的执行段落与占用记录。

$ psql mes_shard_01 -Atc "select 'work_operation',count(*) ... "
work_operation 69322 / production_report 290635 / production_report_line 290531 /
production_report_exception 0 / operation_completion_projection 0 / production_resource 0 /
schedule_assignment 0 / schedule_assignment_resource 0 / equipment_operation 0 / labor_entry 455534
work_operation.status: ready 69322（单一状态）
production_report.status: draft 290635（单一状态）

$ curl -s "http://localhost:8080/api/tnet/page/shop-floor?pageSize=2"
total 69322 items 2（样本 orderNo=2024080696 itemName=JA011边条 sequenceNo=1 plannedQty=4014 opName=铝挤）

$ curl -s "http://localhost:8080/api/tnet/shop-floor/tasks?pageSize=2"
total 643（样本 taskId=0102B:10 opCardNo=0102B-10 doneQty=997.33 stationCode=冲压3 recordCount=8）

$ grep -rn "api/tnet|fetch(" client/renderer/src/pages/d/executionVisual/
仅 useExecutionSummary.ts: fetch('/api/tnet/page/execution-summary')；
ExecutionWorkspace/Rework* 无 fetch —— executionModel.ts: Synthetic UI state（DRILL-* 合成场景）
```

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：现场按派工任务开工/阶段/完工，登记实际资源占用；扫码识别对象不代替员工身份。
- **为什么这样设计**：派工→现场执行→报工三段分离；共享终端操作员/代录员/实际员工分开记录；执行只写执行事实不直接改完工累计（02 §3、06 §3）。
- **对业务的强化与提升**：69,322 条作业真数据可核；执行四层表落地后占用与历史可追；现场少字段、单位明确。
- **边界与约束**：执行四层表仍 0，不得把本地合成案例当现场任务；报工另办不代报。
- **旧系统痛点 → 本设计回应**：work_operation 69,322 ready、shop-floor/tasks 643、执行四层表 0、page/production 只调 execution-summary 双入口；旧页扫码不落执行事实、无占用；新设计唯一接 page/shop-floor 与 tasks、start/phase/finish 以真实 schedule_assignment 为前提、只写执行事实不改完工累计。
- **设计依据**：`06-计划排程生产执行与车间岗位.md` §2–§3；`02-业务域岗位与工作台设计.md` §3。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`work_operation` 69,322（ready）、`shop-floor/tasks` 643、`production_report` 290,635 全 draft；执行四层表 0；`page/production` 只调 `execution-summary`。
- **审查结论与补强**：方案成立；补强：主列表唯一接 `/api/tnet/page/shop-floor` 与 `shop-floor/tasks`，消除双入口；start/phase/finish 写端点须以真实 `schedule_assignment` 为前提。
- **Q0 建议 ★最佳复核**：D-24 保持 ★A（主列表接 shop-floor 69,322 条，避免另建新作业列表；三动作岗位现场记录岗/班组，时限留空）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 28px / 字号 30px / 行高 1.9；surface 0 块、说明 0 处、无 fetch。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：为什么没数据：execution-summary 查 schedule_assignment / schedule_assignment_resource / （详见本报告 §⑤/§⑦）。
  - C 节点定位不清：无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：PLN-04 余量重排、关闭与重开（production-remainder，N16） / SHOP-02 人工自动报工与纠正（reporting，N18）；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：顶部「派工任务 → 扫码开工 → 实际执行 → 报工」节点条；执行四层表与写端点补齐；清本地合成案例，主区单列执行列表 + 右侧扫码/报工表单。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 2 批已出）**：`04-执行记录/线框图-N17-现场任务扫码与实际执行-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

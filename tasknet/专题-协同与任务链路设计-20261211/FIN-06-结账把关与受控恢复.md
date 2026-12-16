task: N42
# FIN-06 期间结账与受控更正 研究报告

- 检查项：N42（菜单11 · 来源：§7.1 菜单11）
- 左侧菜单：第 11 个菜单 · 资金与核销（路由：`period-close` → `/page/period-close`，组件 `PeriodCloseWorkspace`）
- 页段：FIN-06 ｜ 顶部业务链归属：main/finance/correction
- 前置节点 / 后置节点：前置 BUY-03 废铝换棒与转换（N41，依赖链）；后置 FIN-01 销售结算与来源（N43，路由 `sales-settlement`）
- 检查日期：2026-12-15

## 0. 形态判定
- 形态：**办理/表单型 + 说明/口径型混合**（页头真实口径条 + 3 个动作办理区：关闭指定范围 / 有限重开 / 执行原批准更正；含 5 步路线说明、6 个业务范围矩阵）
- 判断依据：本节点用途是会计期间结账与受控更正——先核期间、范围、未结事项与独立批准，再关闭指定范围；确需更正时走有限重开（限定操作/对象/时间/次数）并执行原批准计划；不是统计列表页。

## ① 有没有数据表/数据
- 结论：**有表但几乎全空**——新库期间关账契约表齐备、老库有 84 个期间主数据，但**一关账记录都没有**；真实有量的只有期初/占位
- 实查证据：E1、E2、E3（见 `## 证据`）：
  - 新库 22 张期间相关表：`accounting_period` **1**（fiscal_year 0 / period_no 0 / 2026-12-05 / open 占位），其余 **21 张全 0**（`period_close_run`、`period_close_scope_binding`、`period_scope_state`、`period_precheck_run/subject/blocker`、`period_reopen_grant/command/use/resolution/subject`、`period_write_fence_use`、`correction_application/scope/payload_revision/domain_execution_binding`、`business_correction_plan`、`read_context_close_receipt`、`period_command_scope_requirement`、`period_reopen_report_definition`、`receivable_interest_run_period`）
  - 老库 `legacy.full.kjqj` **84** 行（`qj` 202101–202712），`doc->>'jz'` 分布 **0 = 84**（一个月都没结过账）
  - 配套真实口径：`journal_entry` **1**、`journal_line` **0**、`ledger_account` **1**、`inventory_balance` **1**（均为占位/期初）
  - 应收期初 `arOpening`：90 户、¥9,330,880.44、未结余额非零 0 行

## ② 页面是否符合该形态
- 页面实际调用的端点：**仅 1 个真请求**——`GET /api/tnet/page/period-close-summary`（`usePeriodCloseSummary` 的 1 个 fetch）。页头渲染真实口径：
  - `describePeriodClose`：「现有数据：现有系统会计期间 84 个（202101–202712），已结账 0 个；新库会计期间 1 条（open 1），关账记录 0、范围状态 0、预检 0、有限重开 0；当前业务月 202612（2026-12-01 至 2026-12-31）。」
  - `PeriodRealSummary`：「现有系统应收期初余额 90 户合计 ¥9,330,880.44（未结余额字段非零 0 行，不能当作结账依据）；新库日记账 1 行、总账科目 1 个。**本页的期间、范围保护版本、预检清单、有限重开与更正计划在现有数据均为 0 条，本页不展示此类条目。**」
  - 服务端 note 原文：「新库期间关账契约表齐备…但关账记录、范围状态、预检、重开许可、期间更正全部为 0 —— 从来没有执行过一次关账动作；现有系统 84 个会计期间（202101–202712）的结账标志 jz 全部为 0，也没有一个月结过账。本页的期间、范围版本、预检清单与更正计划均为办理流程演练，不是任何真实结账结果。」
- 是否符合：**部分符合**——页头真实口径已接且如实标明「0 条、不展示此类条目」；**主办理区仍是本地 fixture**：`fixtures.json`（741 行，`description` 自注「独立具名合成来源及既存批准，非真实UUID、注册Schema或服务许可…」）含 **111 处 `DRILL-*`**，scopes 6 / periods 3 / close 3 / reopen 3 / correction 4；`actions.json` 3 个动作（`period.close`、`period.reopenApproved`、`correction.executeApproved`）；提交走本地 `artifact({localOnly:true})` + `prepareArtifacts`，无写端点（服务端仅 `page/period-close-summary` 与 `page/periodReopen` 两个只读端点，无期间关闭/重开/更正写端点）。
- 若「无数据」：先回答为什么没数据，链路逐层：
  1. 页面 → 只调 `period-close-summary`；
  2. 服务端 → 期间关账 0 写端点（无 close/reopen/correct 接口）；
  3. 新库 → 22 张契约表中 21 张为 0、`accounting_period` 1 行占位；
  4. 老库 → `kjqj` 84 个期间 `jz` 全 0（老系统本身从未结过账，无历史结账记录可迁）；
  5. 配套账务：`journal_entry` 1、`journal_line` 0、`ledger_account` 1（占位）；应收期初 90 户 933 万但未结余额字段非零 0 行（服务端注「不能当作结账依据」）。
  6. 结论：**「从未做过一次结账」是源事实，不是页面漏接**；页面只能演练。

## ③ 前序→本节点状态衔接
- 上一节点：BUY-03 废铝换棒与转换（N41，依赖链上一卡；业务上前序为 FIN 各结算/成本/付款节点）
- 上一节点结束态（状态字段/关联 id）：N41 已查明 `material_conversion_*` 7 张全 0、无转换端点；N42 的实质前序 FIN 节点（N43–N48）尚未研究。
- 本节点能否读到：**不能**——`check` 需读前序各范围的未结事项，但 `period_scope_state` 0、`period_precheck_subject` 0、`period_precheck_blocker` 0；`period_close_scope_binding` 0；即使有业务发生，无范围水位与预检记录可读；页面「本次要关闭的业务范围」6 项（库存/应收/应付/工资/成本/总账）来自本地 `fixtures.scopes`，不是从真实范围状态读的。

## ④ 本节点→后节点结束态
- 下一节点：FIN-01 销售结算与来源（N43，路由 `sales-settlement`）；同菜单其余 FIN-01～FIN-05（N43–N48）
- 本节点办完应产出的可移交状态：按页面 5 步——① 选对主体/期间/6 个业务范围；② 核全资料、明确未结责任；③ 独立审核后关闭指定范围（`period_close_run`、范围 `closed`、期间保护版本/水位）；④ 确需更正时有限重开（`period_reopen_grant`：限定操作/对象/时间/次数）；⑤ 执行原批准更正（`correction_application` / `business_correction_plan`），不改原记录、保留两层凭据。
- 现在是否有可读结束态：**无**——上述表全 0；页面「当前期间更正办理情况」计数只在本地 history 里（`当前期间尚无已执行更正记录`），并无真实记录可被后续 FIN 节点或对账读取。

## ⑤ 定性 + 方案
- 定性：**状态链断**（表齐备、端点只读、流程从未发生过；页面已如实标口径）+ 页面主办理区为**合成演练**（111 处 DRILL）
- 方案（只写方案，不改代码、不写库）：
  1. **保留页头真口径**（作用：84 期间/已结 0/关账 0/应收期初 90 户 933 万已如实，并明说「0 条不展示此类条目」）：继续展示，不删、不补写数字。成本 0；验证：数字与 `period-close-summary` 一致。
  2. **补期间关账写端点与状态机**（作用：让结账真正可办）：在已有 22 张契约表上建 `close`（`period_close_run` + `period_scope_state` + `period_close_scope_binding` + 预检 `period_precheck_*` + 期间保护 `period_write_fence_use`）、`reopen`（`period_reopen_grant`/`command`/`use`/`resolution`）、`correct`（`business_correction_plan` + `correction_application`/`scope`/`payload_revision`/`domain_execution_binding`）写端点；页面 3 个动作改调它们。成本 4–6 人日（表多、状态机重）；验证：关闭一个范围后 `period_close_run`/`period_scope_state` 有行，写入被期间保护拦住（`period_write_fence_use` 记录），重开受 grant 限定次数与时间窗。
  3. **明确 6 个范围的数据来源与未结事项判定**（作用：把「核全资料」做实）：库存（`inventory_balance` 1 占位）、应收（90 户 933 万期初）、应付、工资（`labor_entry` 455,534 等）、成本（`cost_*` 待 N47 核）、总账（`journal_entry` 1 / `ledger_account` 1）；需业务给各范围「什么算未结/可结转」口径。成本 2–3 人日；验证：预检失败项能从真实表算出。
  4. **合成 fixture 隔离**（作用：111 处 DRILL 与 3 个期间仍是演练）：接入真端点前，按 EQ-01/02 方式把 `fixtures.json` 视作对照模式并显式标注；接入后清空。成本 0.5 人日；验证：无真数据时只显示空态。
  5. **附属路由收敛**：`/page/period-reopen`（`usePeriodReopen` 调 `page/periodReopen` total 84，老库 kjqj 只读）、`/page/period-review` 不在菜单；建议并入本页或标样张。成本 0.5 人日；验证：菜单内一条入口。
- 待用户决策（已登记 Q0，D-49）：
  - 新系统是否要从某个期间开始正式结账（现有 84 个期间 jz 全 0，老系统从未结账）？起始期间与历史是否补做？
  - 6 个范围的未结判定与结转口径、独立审核岗（结账岗/复核岗）、有限重开审批岗与时限、更正计划批准岗。
  - `accounting_period` 仅 1 条占位（fiscal_year 0/period_no 0）是否按 84 个期间批量建期。
  - 期间保护版本/水位（fenceVersion / sourceWatermark）取值规则。
  - 附属路由 `period-reopen` / `period-review` 是否合并。

## 6. 协同设计思考（Q1–Q4）
> 原则：老库没有协同，但按新系统设计能力，当前任务在链路里是否应走到不同协同步骤？按新系统设计组织现有业务，不机械搬老库数据。
- Q1 本节点是否必须走协同：**是**。依据：① 真实未完成量——老库 84 个期间全部未结账（jz 全 0），当前业务月 202612 处于 open，应收期初 90 户 933 万；虽新库关账记录 0，但业务上每月都需要结账；② 天然跨岗：页面路线写明 5 步至少 3 个岗位——结账岗（选范围、核资料）、独立审核岗（本次检查不会自动形成批准，「实际结账时还须核对最新资料和正在提交的业务」）、更正执行与批准岗（「业务权限、期间许可及原计划批准分别核对」）；有限重开要「引用原关闭记录，只允许批准的操作、对象、时间和次数」——这正是跨岗授权与回执；③ 现有表表达不了：哪怕建表，`period_reopen_grant`/`period_precheck_blocker` 等都需要责任人、时限、状态（现在全空），`accounting_period` 只有一个 status。
- Q2 若需要，协同怎么建模：
  - 发起：会计/结账岗选主体+期间+范围，发起预检与关闭；或业务岗发起更正请求。
  - 承接：独立审核岗（关闭批准）、期间管理员（有限重开许可 grant）、更正批准岗、各领域执行岗。
  - 前置：范围资料完整（库存/应收/应付/工资/成本/总账）、未结事项处理后保留合法结转余额、原关闭记录与 fenceVersion。
  - 时限：**无真源不编**（页面只写「起止时间」「次数」，取值由业务给）；登记 D-49。
  - 证据：预检报告 + 独立批准；关闭结果 `period_close_run` + 范围 `closed`；有限重开 grant（操作/对象/起止/次数）+ 使用记录；更正计划批准 + 执行回执（两层凭据）。
  - 关闭：范围关闭即闭环；重开后处理完须重新核对并结账（页面「许可到期或次数用尽不会自动重新结账」）；原计划已执行只查询原应用链，不重复办理。
- Q3 与协同 / 交接 / 消息 / 待办的关系：
  - 待办：结账岗的待关范围、审核岗的待批关闭、业务岗的待处理未结事项、待执行的更正计划。
  - 协同：预检→独立批准→关闭；重开 grant 的申请与使用；跨岗更正批准与执行分离。
  - 交接：关闭后的期间状态/保护版本传给全系统写入口（期间保护/写栅栏）；更正计划交领域执行岗。
  - 消息：向各范围责任岗推「未结事项清单」与「关账通知」。
  - 边界：本节点不直接改业务单据（更正由原领域执行，保留原记录）；不替代收付。
- Q4 与腾讯 IM 群关系：建议**只推通知**到财务/结账群（「本月 202612 待关账」「某范围有 N 条未结」），不在群内批准关闭或更正；群内可认领未结事项，**不需要回执**（完成凭据是预检报告与关闭/批准记录）。页面无 IM 代码（仅 `<AiWorkspaceReview ws="periodClose" group="finance" role="结算会计"/>` AI 辅助核对入口，同样不落库）。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**（办理/口径型——需期间列表、6 范围状态表、预检清单、更正计划列表；页面已有 6 范围矩阵与计划下拉，但全为合成）
- 实际是否有数据列表：**无真列表**——页头真实汇总数字在（84 期间 / 已结 0 / 关账 0 / 应收期初 90 户 933 万 / 日记账 1 行 / 总账科目 1 个）；6 范围矩阵 `period-matrix` 读的是本地 `fixtures.scopes`（`范围记录缺失`/合成态），期间下拉 3 个合成期间（2026-10-26 基准），更正计划 4 条合成
- 列表入口/位置：`period-matrix` 范围矩阵；期间 `<select>`（`s.periods` 来自 fixtures）；更正计划 `<select>`（`s.plans`）；历史面板 `panel==='history'`
- 数据来源端点：
  - 页面实际调用：`GET /api/tnet/page/period-close-summary`
  - 已存在未接：`GET /api/tnet/page/periodReopen`（total **84**，来自老库 `kjqj`，`closed:false` / `closedRaw:"0"`）
  - 不存在：期间 close / reopen / correct 写端点
- 真实数据探查（E1–E3）：
  - `period-close-summary`：legalEntity 张家港旭德铝制品有限公司；contractPeriods 1 / open 1 / latestEnd 2026-12-05；closeRuns 0 / scopeStates 0 / precheckRuns 0 / reopenGrants 0 / fenceUses 0 / closeReceipts 0；ledgerAccounts 1 / journalEntries 1 / journalLines 0；legacyPeriods 84（202101–202712）/ legacyClosed 0；currentPeriod 202612（2026-12-01~12-31）；arOpening 90 户 / 9,330,880.44 / unsettledNonZero 0
  - DB：`accounting_period` 1（fiscal_year 0, period_no 0, 2026-12-05, open）；其余 21 张 period/correction 表全 0；`journal_entry` 1 / `journal_line` 0 / `ledger_account` 1 / `inventory_balance` 1
  - 老库 `kjqj` 84 行 `jz` 全 '0'；样本 `{jz:"0", qj:"202412", ksrq:"2024-12-01", jsrq:"2024-12-31"}`
  - `actions.json` 3 条：`period.close`、`period.reopenApproved`、`correction.executeApproved`；fixtures.json 741 行、111 处 `DRILL-*`
- 是否有行内点选/详情入口：有（范围复选框、期间/计划下拉、面板 `Panel` 的 route/step/check/source/result/history/permission/scope），均为本地状态
- 若「应有而无」或「有端面无数据」：属「有端面无数据」——先回答为什么没数据：**新库 21/22 表为 0 + 老库 84 期间 jz 全 0（从未结账）+ 无写端点**；缺口方案见 `⑤` 第 2–3 步（只写文档，不改代码）。

## 证据
```text
$ grep -n "'/page/period-close'" -A 3 client/renderer/src/routes/domains.tsx
1019:    path: '/page/period-close',
1020:    title: '期间结账与受控更正',
1021:    render: () => <PeriodCloseWorkspace />,

$ grep -rn "api/tnet\|fetch(" client/renderer/src/pages/d/periodCloseVisual
usePeriodCloseSummary.ts:79: fetch('/api/tnet/page/period-close-summary', ...)
页头文案（PeriodRealSummary）：「本页的期间、范围保护版本、预检清单、有限重开与更正计划在现有数据均为 0 条，本页不展示此类条目。」
fixtures.json description：「独立具名合成来源及既存批准，非真实UUID、注册Schema或服务许可，不继承其他工作区会话」；111 处 DRILL-*；scopes 6 / periods 3 / close 3 / reopen 3 / correction 4
actions.json 3 条：period.close / period.reopenApproved / correction.executeApproved；提交走 prepareArtifacts + artifact({localOnly:true})

$ curl -s "http://localhost:8080/api/tnet/page/period-close-summary"
summary: legalEntity 张家港旭德铝制品有限公司, contractPeriods 1, contractOpenPeriods 1, contractLatestEnd 2026-12-05, closeRuns 0, scopeStates 0, closeBindings 0, precheckRuns 0, precheckBlockers 0, reopenGrants 0, reopenUses 0, fenceUses 0, closeReceipts 0, ledgerAccounts 1, journalEntries 1, journalLines 0, inventoryBalances 1, legacyPeriods 84, legacyMonths 84, legacyFirstMonth 202101, legacyLastMonth 202712, legacyClosed 0, currentPeriod {202612, 2026-12-01, 2026-12-31}, arOpening {customers 90, amount 9330880.44, unsettledNonZero 0}
note: 新库期间关账契约表齐备（会计期间 / 关账记录 / 范围状态 / 预检 / 有限重开 / 期间保护），但关账记录、范围状态、预检、重开许可、期间更正全部为 0 —— 从来没有执行过一次关账动作；现有系统 84 个会计期间（202101–202712）的结账标志 jz 全部为 0，也没有一个月结过账。本页的期间、范围版本、预检清单与更正计划均为办理流程演练，不是任何真实结账结果。

$ psql ... 22 张 period/correction 表行数
accounting_period|1 （fiscal_year 0, period_no 0, 2026-12-05, open）
business_correction_plan|0  correction_application|0  correction_domain_execution_binding|0  correction_payload_revision|0  correction_scope|0
period_close_run|0  period_close_scope_binding|0  period_command_scope_requirement|0  period_precheck_blocker|0  period_precheck_run|0  period_precheck_subject|0
period_reopen_command|0  period_reopen_grant|0  period_reopen_report_definition|0  period_reopen_resolution|0  period_reopen_subject|0  period_reopen_use|0
period_scope_state|0  period_write_fence_use|0  read_context_close_receipt|0  receivable_interest_run_period|0

$ psql ... "select doc->>'jz',count(*) from records_data where kind='legacy.full.kjqj' group by 1"
0|84

$ curl -s "http://localhost:8080/api/tnet/page/periodReopen?pageSize=2"
total 84  sample {"id":"202712","period":"202712","periodLabel":"2027-12","startDate":"2027-12-01","endDate":"2027-12-31","closed":false,"closedRaw":"0"}

$ grep -rn "period" cloud/server/src/page/*.ts | grep "path: '"
finance.page.ts:61 page/invoicing/periods(GET)  page/invoicing/periods/{}/audit(POST)
period-close-summary.page.ts:28 page/period-close-summary(GET)
review-shop.page.ts:80 page/periodReopen(GET)
（无期间 close/reopen/correct 写端点）
```

> 纪律：**红线——不准改动代码，只能写文档**（只读探针，不改源码、不写库）；每个数字可复核；没查到的写「未核实 + 核实命令」。

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：期间结账（关账→受控重开→更正计划）的独立把关，账面不被随意改。
- **为什么这样设计**：关账后仅受控重开（独立审核+有限 grant），更正须有计划并可追（11-财务资金成本业务费与套保岗位）。
- **对业务的强化与提升**：84 期间/已结 0 真口径；22 张契约表已存在可承接。
- **边界与约束**：合成 111 处 DRILL 主区须隔离；关账 0 条不展示编造。
- **旧系统痛点 → 本设计回应**：旧库 84 个期间从未关过账（legacyClosed=0），关账无流程、页面 111 处 DRILL；新设计把期间关账做成受控动作（预检→范围冻结→独立审核→关账→受限重开），且不补历史期间，让期末数有责任时点。
- **设计依据**：`11-财务资金成本业务费与套保岗位.md` §1；§5 期间与更正。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`GET page/period-close-summary`（页面路由 `/page/period-close`）84 期间、已结 0、关账 0、应收期初 90 户 933 万；`period_close_*` 0；111 处 DRILL。
- **审查结论与补强**：方案成立。补强：close/reopen/correct 状态机在服务端；起始期间业务定；六范围未结事项判定口径须落表。
- **Q0 建议 ★最佳复核**：D-49 维持 ★A（按 22 契约表建 close/reopen/correct 写端点与状态机，独立审核+有限 grant+更正计划，6 范围业务给）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 30px / 字号 28px / 行高 1.9；surface 1 块、说明 0 处、无 fetch。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：属「有端面无数据」——先回答为什么没数据：新库 21/22 表为 0 + 老库 84 期间 jz 全 0（从未结账）+ 无写端点；缺口方案见 ⑤ 第 2–3 步（只写文档（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：前置 BUY-03 废铝换棒与转换（N41，依赖链）；后置 FIN-01 销售结算与来源（N43，路由 sales-settlement）；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：清 111 处 DRILL 合成；接结账只读端点 + 补结账写端点（21/22 表现状 0）；顶部「凭证 → 期间关账 → 结账 → 受控恢复」节点条；紧凑列表+抽屉。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 3 批已出）**：`04-执行记录/线框图-N42-结账把关与受控恢复-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

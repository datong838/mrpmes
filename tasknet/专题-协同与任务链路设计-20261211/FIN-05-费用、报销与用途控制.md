task: N48
# FIN-05 费用、报销与用途控制 研究报告

- 检查项：N48（菜单11 · 来源：§7.1 菜单11）
- 左侧菜单：第 11 个菜单 · 资金与核销（路由：`expenses` → `/page/expenses`，组件 `ExpensesWorkspace`）
- 页段：FIN-05 ｜ 顶部业务链归属：finance/energy/correction
- 前置节点 / 后置节点：前置 FIN-05 成本核算与用途链（N47）；后置 HR-01 任职与资格（N49，路由 `people`，菜单12 人事与资格）
- 检查日期：2026-12-15

## 0. 形态判定
- 形态：**办理/表单型 + 台账/明细型混合**（3 个任务页签：费用编制与控制 / 模具费用归属 / 客户逐日利息；费用主任务 7 动作 + 模具 3 分支 + 日息子任务；含费用草稿、正式费用与使用资格表）
- 判断依据：本节点用途是「费用正式出生 → 平台独立审核 → 正式费用与使用资格 → 六用途占用 → 限制/恢复/反向/替代」以及模具维护费用归属、客户逐日利息；核心是办理与状态控制，不是统计。

## ① 有没有数据表/数据
- 结论：**费用域 6 张表全 0；老库其他销售费用目录/明细只有 1 行 schema 探针（没导数据）；在册员工 4,030 是唯一真实基数**
- 实查证据：E1、E2（见 `## 证据`）：
  - `expense_document` **0**、`expense_lifecycle_control` **0**、`expense_lifecycle_event` **0**、`transport_freight_expense_application` **0**、`commission_expense_allocation` **0**、`mold_maintenance_expense_allocation` **0**
  - `page/expenses-summary` 真返：expenseDocuments 0 / lifecycleControls 0 / lifecycleEvents 0 / freightApplications 0 / commissionAllocations 0 / moldMaintenanceAllocations 0 / **legacyFeeCatalog 1（schema 探针）/ legacyFeeDetails 1（schema 探针）/ employees 4,030**；note：「费用域一条数据都没有…现有的其他销售费用目录/明细也只有 1 行 schema 探针，没有真实费用数据被导入。本页的费用出生、使用资格、已发生成本与付款均为办理流程演练。」
  - 老库按 `%expense%`/`%bx%`/`%fy%`/`%reimb%` 检索无费用类 kind（仅 pubsbcx 100 / temp_sbxx 82 等设备相关，非费用域）

## ② 页面是否符合该形态
- 页面实际调用的端点：**仅 1 个真请求**——`GET /api/tnet/page/expenses-summary`（`useExpensesSummary`）。页头 `<ExpRealSummary>` 渲染：「现有数据：费用单据 0 张、生命周期控制 0 条、生命周期事件 0 条、运输运费申请 0 条、提成分摊 0 条、模具维修分摊 0 条 —— 合计 0 条费用记录；现有数据其他销售费用目录 1 行、明细 1 行（都是 schema 探针，没导数据）；在册员工 4,030 人。」并写「费用域一条数据都没有…本页的费用出生、未来使用资格、已发生成本与真实付款在现有数据均无记录，本页不展示此类条目。」
- **主办理区全为本地 state**：`useWorkspaceState('fin07-expenses-v1', initial)`；`expenseModel.ts`（60 行）+ `identities.ts` 9 个身份（`expense.createDraft` / `reviseDraft` / `approvePost` / `restrict` / `restoreApproved` / `reverseApproved` / `replaceApproved` / `mold.recordMaintenanceExpense` / `interest.calculateDaily`）；本地模板 `EX-CHARGE` / `EX-MOLD` / `MAINT-2026-1` / `CUSTOMER-2026-1` / `CUSTOMER-2026-2` / `EXPENSE-P3` / `ACCRUAL-P3` / `EXP-ORIGINAL-*`；页面自标「FIN-07 · 费用与员工报销」「FIN07无固定ROLE-ID，不从领导、组织或页面可见推定全部财务权限」；提交走本地 `execute(s, op)` 无网络请求。
- **服务端只有读端点**：`page/expenses-summary`（GET）；无费用写端点（无 createDraft/approvePost/restrict 等接口）。
- 是否符合：**不符合（有端面错位 + 状态链断）**——办理面设计详尽（三性质互斥：external_payable/employee_reimbursement/internal_accrual；草稿→批准→正式分离；六用途各归原 producer；模具费用基准/分配/反向；客户逐日利息），但全为本地演练；真口径条已如实。
- 若「无数据」：先回答为什么没数据，链路逐层：
  1. 页面 → 只调 `expenses-summary`，不调任何写接口；
  2. 服务端 → 无费用域写端点；
  3. 新库 → 6 张 expense 表全 0（一次费用都没发生过）；
  4. 老库 → 其他销售费用目录/明细各 1 行 schema 探针（无真实数据可迁），无费用 kind；
  5. 结论：**老系统与新系统都没有费用业务数据**，页面只能演练。

## ③ 前序→本节点状态衔接
- 上一节点：FIN-05 成本核算与用途链（N47，`costing`）
- 上一节点结束态（状态字段/关联 id）：N47 已查明页面 0 请求、12 张 cost 表全 0、可用底数工单 39,035（有物料 9,870）、工时 4,577 条 77,466,129 分钟、历史成本 202408/202407 两期盘点金额。
- 本节点能否读到：**不能**——本页费用单、草稿、控制事件都是本地 `expenseModel` 初始状态；`expense_document` 0；「六用途（direct_cost/energy_derived/…）」依赖成本版本（N47 0）、能耗估值（N27 0）、委外费用（N40 0）等，均无真实记录；员工 4,030 仅作为基数在 summary 里，本页字段「报销受益员工」写死 `EMP-2026-01`。

## ④ 本节点→后节点结束态
- 下一节点：HR-01 任职与资格（N49，路由 `people`）；同菜单 FIN 其他节点状态另见 N42–N47
- 本节点办完应产出的可移交状态：按页面 5 步——① 核来源与当事方（费用性质/方向/法人币种/员工或合作方/原票据）；② 草稿与固定修订（`expense.createDraft`/`reviseDraft`）；③ 平台独立审核（准确修订，查阅勾选不代批准）；④ 正式费用与用途（`expense.approvePost` 正式 expense + 实际财务行；六用途各自 producer 读取）；⑤ 后继及更正（`restrict`/`restoreApproved`/`reverseApproved`/`replaceApproved`；交债务/资金/成本岗）。另：`mold.recordMaintenanceExpense`（费用基准/归属/反向）、`interest.calculateDaily`（客户逐日利息）。
- 现在是否有可读结束态：**无**——6 张 expense 表全 0；页面 `EX-*`/`MAINT-*`/`CUSTOMER-*` 等结果只存本地 state；下游债务/付款/成本/利息读不到任何费用或资格控制记录。

## ⑤ 定性 + 方案
- 定性：**有端面错位 + 状态链断**（真口径条已接且如实；主办理区为本地演练；新库 6 表全 0、无写端点；老库无费用数据）
- 方案（只写方案，不改代码、不写库）：
  1. **保留页头真口径**（作用：6 表 0 / 老库探针 1+1 / 员工 4,030 已如实）：继续展示。成本 0；验证：数字与 `expenses-summary` 一致。
  2. **明确费用域是否要建真实业务**（作用：决定是否建写端点）：当前老库也无费用数据（其他销售费用目录/明细仅 schema 探针 1+1），业务上「费用/报销」是否真的在新系统落库需要用户定；若建，按页面 7 主身份（`expense.createDraft`/`reviseDraft`/`approvePost`/`restrict`/`restoreApproved`/`reverseApproved`/`replaceApproved`）+ 模具 3 分支 + 日息 1 子身份在 6 张表上建写端点与状态机。成本 3–4 人日；验证：一笔费用草稿→批准→正式后 `expense_document`/`expense_lifecycle_event` 有行。
  3. **六用途依赖先落真数据**（作用：费用归属与占用可算）：`direct_cost`（N47 cost 0）、`energy_derived`（N27 0）、`transport`（N32 0）、`commission`（commission_expense_allocation 0）、`mold_maintenance`（mold_maintenance_expense_allocation 0）等各自 producer 需先有真实记录；本页只能读不能造。成本 1 人日（口径）+ 依赖其它节点。
  4. **岗位与审批链**（作用：页面明写 FIN07 无固定 ROLE-ID）：需业务给费用经办/本人或代办/部门审核/财务独立复核的岗位绑定（或按 N27 的「岗位字段仅当前登记范围」方式先给代表岗）。成本 0.5 人日。
  5. **合成案例隔离**（作用：`EX-*`/`MAINT-2026-1`/`CUSTOMER-2026-*` 本地编号仍为主区）：接入前标对照；完后清空。成本 0.5 人日；验证：无真数据时只显示空态。
  6. **附属路由**：`/page/expense-preview`、`/page/mobile-expense-draft`、`/page/expense-review` 不在菜单；建议并入本页或标样张。成本 0.3 人日。
- 待用户决策（已登记 Q0，D-55）：
  - 费用/报销业务在新系统是否真实开展（老库无费用数据、6 表全 0）；若开展，起始范围（哪类费用先做：员工报销 / 外部应付 / 内部预提）。
  - 费用审批流（经办→部门审核→财务独立复核）岗位绑定与时限；页面自述「FIN07 无固定 ROLE-ID」。
  - 六用途（直接成本/能源派生/运输/提成/模具维修/…）各自 producer 与口径由谁给；是否必须齐全才能限制/反向/替代。
  - 模具维护费用与 N22 模具维修（`mold_maintenance*` 0）如何联动——本页不创建/完成维修、不代复验。
  - 客户逐日利息（`interest.calculateDaily`）规则 `INTEREST-P365/P360`、利率 3.65% 由谁定；负余额不钳 0 口径是否确认。
  - 附属路由 `expense-preview` / `mobile-expense-draft` / `expense-review` 是否合并。

## 6. 协同设计思考（Q1–Q4）
> 原则：老库没有协同，但按新系统设计能力，当前任务在链路里是否应走到不同协同步骤？按新系统设计组织现有业务，不机械搬老库数据。
- Q1 本节点是否必须走协同：**是（按新系统设计能力，即使当前零数据）**。依据：① 真实未完成量 0（6 表全 0、老库费用数据无），但在册员工 4,030 人、差旅/办公/模具维修等费用在业务中必然发生，只是未入新系统；② 天然跨岗：页面 5 步路线「费用经办 → 本人或获授权代办 → 部门审核 → 财务独立复核（平台独立审核）→ 正式费用与用途 → 交债务/资金/成本岗」，还有「限制/恢复/反向/替代分别核准」「已转换稿不能再生成另一费用」；③ 现有表全空，无审批/待办/时限字段与六占用记录（`expense_lifecycle_control` 0）。
- Q2 若需要，协同怎么建模：
  - 发起：费用经办提交费用草稿（三性质之一：外部应付/员工报销/内部预提）。
  - 承接：平台独立审核（准确修订）、财务独立复核、部门审核；模具费用由维护记录关联岗；日息由成本/财务岗。
  - 前置：真实当事方（员工/合作方）、原票据证据修订、原币/业务日/法人、完整草稿修订版本；限制/反向/替代需依赖占用与金融处置。
  - 时限：**无真源不编**，登记 D-55。
  - 证据：草稿修订版本、平台审核结果、正式 `expense_document` 与实际财务行映射、`expense_lifecycle_event`（restrict/restore/reverse/replace）、模具分摊与日息 run 记录。
  - 关闭：正式 post 即费用出生；限制阻新用途；恢复仅限 restricted；反向/替代需核占用与下游处置，结果交资金/成本/期间负责人。
- Q3 与协同 / 交接 / 消息 / 待办的关系：
  - 待办：经办草稿待审核、部门/财务待复核、缺票据证据待补、待处理的限制/反向。
  - 协同：平台独立审核 + 财务独立复核 + 部门审核（三步分离）；限制/恢复/反向/替代各自核准。
  - 交接：费用正式出生 → 债务（FIN-01）/付款（FIN-04）/成本（FIN-05）/能源（N27）/模具（N22）；日息 → 应收。
  - 消息：费用审核通知、缺证据催办、限制/恢复通知。
  - 边界：费用登记与实际付款分别成立（页面「费用登记与实际付款分别成立」）；本页不创建/完成维修、不代复验；日息不直接收款。
- Q4 与腾讯 IM 群关系：建议**只推通知**（待审核费用、缺票据、待复核）到财务/部门群，不在群内审批或确认费用；群内可认领待办，**不需要回执**（凭据是审核记录与正式费用行）。页面无 IM 代码。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**（办理/台账型——需费用草稿表、正式费用与资格表、用途占用表）
- 实际是否有数据列表：**无真列表**——「费用单明细」「费用草稿与批准」「正式费用与使用资格」均读本地 `s.drafts` / `s.expenses`（初始合成 `EX-*`/`EX-MOLD`），无真行；页头真口径条有真数字
- 列表入口/位置：`expense-toolbar` 3 个页签（费用编制与控制 / 模具费用归属 / 客户逐日利息）；`InPageTabs` 3 段（填写费用 / 草稿与批准 / 正式费用与控制）；`expense-review`「费用单明细」；`expense-table-wrap` 开票表格；`expense-detail` 下钻
- 数据来源端点：
  - 页面实际调用：`GET /api/tnet/page/expenses-summary`
  - 已存在未接：无其它费用端点（服务端仅 `page/expenses-summary` GET）
  - 不存在：费用写端点
- 真实数据探查（E1–E2）：
  - `expenses-summary`：expenseDocuments 0 / lifecycleControls 0 / lifecycleEvents 0 / freightApplications 0 / commissionAllocations 0 / moldMaintenanceAllocations 0 / legacyFeeCatalog 1 / legacyFeeDetails 1 / employees 4,030
  - DB：`expense_document` 0、`expense_lifecycle_control` 0、`expense_lifecycle_event` 0、`transport_freight_expense_application` 0、`commission_expense_allocation` 0、`mold_maintenance_expense_allocation` 0；`cash_opening_source_claim` 0、`draft_materialization_claim` 0
  - 老库：按 `%expense%`/`%bx%`/`%fy%`/`%reimb%` 无费用类 kind
  - 页面：9 身份（expense.createDraft/reviseDraft/approvePost/restrict/restoreApproved/reverseApproved/replaceApproved + mold.recordMaintenanceExpense + interest.calculateDaily）；本地模板 `EX-CHARGE`/`EX-MOLD`/`MAINT-2026-1`/`CUSTOMER-2026-1`/`CUSTOMER-2026-2`；政策 `EXPENSE-P3`/`ACCRUAL-P3`；`EXP-ORIGINAL-*`
- 是否有行内点选/详情入口：有（费用选择 `selectExpense`、表单、3 段页签、`expense-detail` 的 formal/claim/basis/draft/mold/interest/coverage/step），均本地
- 若「应有而无」或「有端面无数据」：属「有端面无数据」——先回答为什么没数据：**新库 6 表全 0 + 老库仅 schema 探针 1+1 + 无写端点**；缺口方案见 `⑤` 第 2–4 步。

## 证据
```text
$ grep -n "'/page/expenses'" -A 3 client/renderer/src/routes/domains.tsx
1049:    path: '/page/expenses',
1050:    title: '费用、报销与用途控制',
1051:    render: () => <ExpensesWorkspace />,

$ grep -rn "fetch(\|api/tnet" client/renderer/src/pages/d/expensesVisual
useExpensesSummary.ts:47 fetch('/api/tnet/page/expenses-summary', ...)
页头： «现有数据：费用单据 0 张、生命周期控制 0 条、生命周期事件 0 条、运输运费申请 0 条、提成分摊 0 条、模具维修分摊 0 条 —— 合计 0 条费用记录；现有数据其他销售费用目录 1 行、明细 1 行（都是 schema 探针，没导数据）；在册员工 4,030 人。»
主区： useWorkspaceState('fin07-expenses-v1', initial)；expenseModel.ts 注释本地对照；identities.ts 9 身份；EX-CHARGE / EX-MOLD / MAINT-2026-1 / CUSTOMER-2026-1 / CUSTOMER-2026-2 / EXPENSE-P3 / ACCRUAL-P3 / EXP-ORIGINAL-*
页面： «FIN-07 · 费用与员工报销» «FIN07无固定ROLE-ID，不从领导、组织或页面可见推定全部财务权限。»

$ curl -s "http://localhost:8080/api/tnet/page/expenses-summary"
summary {"expenseDocuments":0,"lifecycleControls":0,"lifecycleEvents":0,"freightApplications":0,"commissionAllocations":0,"moldMaintenanceAllocations":0,"legacyFeeCatalog":1,"legacyFeeDetails":1,"employees":4030}
note 费用域一条数据都没有：expense_document、expense_lifecycle_control、expense_lifecycle_event、transport_freight_expense_application、commission_expense_allocation、mold_maintenance_expense_allocation 全部 0 行；现有的其他销售费用目录/明细也只有 1 行 schema 探针，没有真实费用数据被导入。本页的费用出生、使用资格、已发生成本与付款均为办理流程演练。

$ psql ... 6 张表行数
expense_document|0  expense_lifecycle_control|0  expense_lifecycle_event|0  transport_freight_expense_application|0  commission_expense_allocation|0  mold_maintenance_expense_allocation|0
$ psql ... 老库 kind 检索（%expense%/%bx%/%fy%/%reimb%）无费用类；仅 pubsbcx|100 temp_sbxx|82（设备类）

$ grep -rn "expense" cloud/server/src/page/*.ts | grep "path: '"
expenses-summary.page.ts:28 { path: 'page/expenses-summary', method: 'GET' }（唯一费用端点，无写端点）
附属路由：/page/expense-preview、/page/mobile-expense-draft、/page/expense-review（不在菜单）
```

> 纪律：**红线——不准改动代码，只能写文档**（只读探针，不改源码、不写库）；每个数字可复核；没查到的写「未核实 + 核实命令」。

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：费用申请/报销与六类用途控制，费用归属可核。
- **为什么这样设计**：费用须有归属对象与用途、超预算须拒；老库无费用数据须业务确认是否开展（11 §6）。
- **对业务的强化与提升**：6 费用表结构已建；员工 4,030 可作申请人底数。
- **边界与约束**：老库无费用数据、6 表全 0、无写端点；合成 EX-/MAINT- 案例隔离。
- **旧系统痛点 → 本设计回应**：老库无费用/报销数据、新库 6 表全 0，旧页只能本地演练；新设计先由业务确认费用域是否真实开展，成立后按 7 主身份（草稿/修订/审批过账/限制/恢复/冲销/替代）+ 用途前控落库，费用不再「先花后补、缺预算控制」。
- **设计依据**：`11-财务资金成本业务费与套保岗位.md` §6；`432-U22` 费用约束契约。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：费用 6 表 0；老库探针 1+1；员工 4,030；合成 `EX-`/`MAINT-2026-1`。
- **审查结论与补强**：方案成立。补强：先业务确认费用业务是否真实开展；六用途依赖 N47/N27/N32 真数据。
- **Q0 建议 ★最佳复核**：D-55 维持 ★A（业务确认费用真实开展后按 6 表+7 主身份建写端点与审批链，六用途等 N47/N27/N32 真数据）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 28px / 字号 30px / 行高 2；surface 10 块、说明 13 处、无 fetch。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：属「有端面无数据」——先回答为什么没数据：新库 6 表全 0 + 老库仅 schema 探针 1+1 + 无写端点；缺口方案见 ⑤ 第 2–4 步。（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：有页签/步骤块但无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：前置 FIN-05 成本核算与用途链（N47）；后置 HR-01 任职与资格（N49，路由 people，菜单12 人事与资格）；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：保留真口径；补 6 张费用表与写端点；顶部「费用申请 → 报销 → 用途控制 → 支付」节点条；本地演练面板清掉，紧凑两栏。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 3 批已出）**：`04-执行记录/线框图-N48-费用、报销与用途控制-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

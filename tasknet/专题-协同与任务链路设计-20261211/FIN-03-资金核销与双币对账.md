task: N46
# FIN-03 资金与债务核销 研究报告

- 检查项：N46（菜单11 · 来源：§7.1 菜单11）
- 左侧菜单：第 11 个菜单 · 资金与核销（路由：`finance` → `/page/finance`，组件 `FinanceWorkspace`）
- 页段：FIN-03 ｜ 顶部业务链归属：main/procurement/finance
- 前置节点 / 后置节点：前置 FIN-04 实际收付、票据与计划（N45）；后置 FIN-05 成本核算与用途链（N47，路由 `costing`）
- 检查日期：2026-12-15

## 0. 形态判定
- 形态：**办理/表单型**（5 个核销业务类别页签：员工款项核销 / 供应商款项核销 / 供应商跨币核销 / 原款另有用途待补关联单据 / 另一个）；主区 5 步办理路线 + 原款与可核范围 + 债务选择表 + 核销分量表单 + 双币估值
- 判断依据：本节点用途是「核真实资金 → 选真实债务 → 对双币金额与估值 → 核准后有界核销 → 看结果并交接（含反核销）」——典型办理型，不是统计页；2 个准确身份 `payment.allocate` / `payment.cancelAllocation`。

## ① 有没有数据表/数据
- 结论：**无核销/资金业务数据**——新库 26 张 payment/fund_plan/bank_account 表（N45 已查）全 0，核销/核销估值相关表亦全 0；老库无核销类 kind
- 实查证据：E1、E2、E3（见 `## 证据`）：
  - `credit_offset` **0**、`debt_valuation_evidence` **0**、`debt_valuation_snapshot` **0**、`tax_debt_allocation` **0**
  - `finance-reality-summary`（真口径端点）：fundPlans 0 / fundPlanLines 0 / cashMovements 0 / payments 0 / quotes 0 / taxDocs 0 / creditPolicies 0 / receivableRuns 0 / payrollRuns 1（迁移占位）/ payrollLines 1 / customers 35 / requisitions 4,328 / requisitionLines 9,408 / demandRequests 0；note：「资金计划、资金流水、付款、报价、税票、信用政策、应收计息、工资单在本库都没有业务记录…这些页面不得展示编好的计划号与金额，只能如实显示空态并说明缺少哪张表。」
  - 老库 `records_data` 按 `%writeoff%`/`%hx%`/`%reconcil%` 检索无核销类 kind（仅命中无关 kind）；老库收付底数为 `hkhl` 1,601 / `orderPayDet` 8,531 等（N45 已查）

## ② 页面是否符合该形态
- 页面实际调用的端点：**0 个**（全页无 fetch；`FinanceWorkspace` 未使用 `useFinanceReality`——该 hook 被 payrollReview / payslipAppeal / cashForecastReview / mobileApprovalView / receivablePreview 等页使用）。页面自己的数据全来自本地：
  - `FinanceWorkspace` 的代表任务：`PAY-2026-025`（支出 10,000.0000 USD · 2026-10-23 · 供应商甲）、`DEBT-2026-031`（原债务 8,000，已核销 3,000）/ `DEBT-2026-038`（原债务 1,200，未核销）、`LINE-2026-01`、`ALLOC-2026-01`、`ALLOC-2026-UNKNOWN-01`；金额默认 2000.0000，可用额写死 5000/1000；结果文案「合成核销已形成，未发银行指令」「合成反核销已记录，未退款」；读取截至 2026-10-25 10:20；办理主体「制造企业 / 一厂」
  - `AllocationCasePanel` + `allocationCase.ts`（259 行本地模型：`createCase`/`executeLocal`/`lookupOriginal` 等）按 3 个 branch（employee/business_partner/supplierFx）与 purposeCase 维护多套本地案例，仍走 `useWorkspaceState` 会话 state
  - 页面自述：「MEM-0518准确516/517。代表工作区FIN-03只含payment.allocate与payment.cancelAllocation两个人工主身份」「未覆盖：实际支付登记、退款、资金计划…」
- 是否符合：**不符合（有端面错位 + 状态链断）**——办理面设计齐全（双币估值、两层预算、反核销、安全显示遮蔽、未知原尝试），但全为本地合成；真库无任何资金/债务/核销记录，也无核销写端点（服务端 finance.page.ts 只有 invoicing/fundPlanCompare/foreignCurrencyMatch 等，无 payment.allocate）。
- 若「无数据」：先回答为什么没数据，链路逐层：
  1. 页面 → 0 请求，本地 state；
  2. 服务端 → 无 payment.allocate / cancelAllocation 写端点；
  3. 新库 → `payment` 0（N45）、`payment_use_scope` 0、`payment_use_event` 0、`credit_offset` 0、`debt_valuation_snapshot` 0、`debt_valuation_evidence` 0、`tax_debt_allocation` 0；
  4. 老库 → 无核销 kind（老库只是回款/付款单据，无「哪笔款核了哪笔债」的记录）；
  5. 结论：**新系统从未登记过收付款、也无债务行与核销记录**，核销页没有真实对象可核。

## ③ 前序→本节点状态衔接
- 上一节点：FIN-04 实际收付、票据与计划（N45，`payments`）
- 上一节点结束态（状态字段/关联 id）：N45 已查明页面 0 请求（「合成端面 · 未连接真实业务」）、26 张 payment/fund_plan/bank_account 表全 0、无写端点；老库回款 1,601 / 承兑明细 457 / 订单付款 8,531 / 预付款 844 存在未接。
- 本节点能否读到：**不能**——本页需要「已登记的实际支付（原款 + 稳定成功行）」与「真实债务行（结算/应付/应收）」，但 `payment` 0、`payment_counterparty_line` 0、`payment_use_scope` 0；FIN-01 的 `trade_settlement` 0（N43）、FIN-02 的 `invoice` 0（N44）。本页显示的 `PAY-2026-025`、`DEBT-2026-031` 只是本地模板。

## ④ 本节点→后节点结束态
- 下一节点：FIN-05 成本核算与用途链（N47，路由 `costing`）；同菜单 FIN-05 费用、报销与用途控制（N48，路由 `expenses`）
- 本节点办完应产出的可移交状态：按页面 5 步——① 核真实资金（原款 + 稳定成功行 + 当前有权余额）；② 选真实债务（同主体同往来同方向，债务来源与余额）；③ 对金额与估值（支付币/债务币/本位币 + 两份原估值，不按今日汇率覆盖）；④ 核准后有界核销（`payment.allocate` 形成分配；`payment.cancelAllocation` 有界反核销）；⑤ 看结果并交接（逐笔分配、用途变更、未核余额 → 对账岗）。
- 现在是否有可读结束态：**无**——`payment_use_scope`/`payment_use_event`/`credit_offset`/`debt_valuation_snapshot` 全 0；页面「合成核销」只在本地 history；下游成本（N47）/对账读不到任何核销分配。

## ⑤ 定性 + 方案
- 定性：**有端面错位 + 状态链断**（页面 0 请求、纯本地合成；新库无任何资金/债务/核销数据与写端点）
- 方案（只写方案，不改代码、不写库）：
  1. **接真口径条**（作用：至少把「资金/付款/流水全 0」的真实边界摆到页头）：接 `page/finance-reality-summary`（`useFinanceReality` 已有，现本页未用），显示 fundPlans 0 / cashMovements 0 / payments 0 / customers 35；并可加老库回款 1,601 作对照提示。成本 0.3 人日；验证：页头数字与端点一致。
  2. **先建原款与债务两类真实对象**（作用：核销的前置）：依赖 N45 的 `payment` 登记写端点（`payment` + `payment_counterparty_line` + `payment_valuation_snapshot` + `payment_use_scope`）与 N43 的结算债务行（`trade_settlement`）；否则本页永远只能演练。成本 2–3 人日（与 N45/N43 共用）；验证：能读到至少一笔真实 payment 与一笔真实债务。
  3. **建核销写端点与主表**（作用：`payment.allocate`/`cancelAllocation` 落库）：在 `payment_use_event`/`payment_use_scope`/`credit_offset`/`debt_valuation_snapshot`/`debt_valuation_evidence` 上建分配（金额/双币估值/用途）与有界反核销（不退款、不自动释放用途）接口，并接期间保护（N42）。成本 2–3 人日；验证：一次核销后 `payment_use_scope` 有占用、可查原分配与反核销链。
  4. **合成案例隔离**（作用：`PAY-2026-025` 等本地编号仍为主区）：接入真端点前把代表任务标为对照样例；完后清空。成本 0.5 人日；验证：无真数据时只显示空态+缺表说明。
  5. **跨页一致性**：本页「原款另有用途待补关联单据」「供应商跨币核销」「员工款项核销」三支与 N45 的票据（承兑）是否有关联口径需一并确定；页面「未覆盖：实际支付登记、退款、资金计划」应与 N45 分工写清。成本 0.3 人日。
- 待用户决策（已登记 Q0，D-53）：
  - 核销是否以「真实债务行（结算/应付/应收/员工应付款）」为前提，债务主数据从哪来（老库账单 vs 新结算）？
  - 老库回款 `hkhl` 1,601 / 付款 `orderPayDet` 8,531 是否只作历史只读，还是需要迁成新 `payment` 以支持核销？
  - 双币估值（支付币/债务币/本位币/两份原估值）与汇兑差额的取数规则、由谁给。
  - 反核销（`payment.cancelAllocation`）的批准岗、时限、是否需期间许可（页面：反核销不等退款、不自动释放用途）。
  - 员工款项核销、供应商跨币核销的适用场景与规则来源。
  - 页面两身份 `payment.allocate` / `payment.cancelAllocation` 之外的核销相关动作是否还要补。

## 6. 协同设计思考（Q1–Q4）
> 原则：老库没有协同，但按新系统设计能力，当前任务在链路里是否应走到不同协同步骤？按新系统设计组织现有业务，不机械搬老库数据。
- Q1 本节点是否必须走协同：**是**。依据：① 真实未完成量——老库回款 1,601、订单付款 8,531 在库但新 `payment` 0、核销表全 0，实际「哪笔款核哪笔债」老库没有；② 天然跨岗：页面 5 步路线「出纳 / 资金核验岗 → 结算会计 → 结算会计 → 获权核销岗 / 必要复核岗位 → 结算会计 → 对账岗位」，还有「核准后有界核销」「原分配反核销须另走有界反核销」；③ 现有表表达不了：`payment_use_scope` 0 无占用、无批准记录；`credit_offset` 0 无核销记录。
- Q2 若需要，协同怎么建模：
  - 发起：结算会计选真实款项与真实债务、填核销分量（支付币使用量）并发起核销。
  - 承接：资金核验岗（原款/稳定成功行确认）、获权核销岗（核准）、必要复核岗（复核）、对账岗位（结果交接）。
  - 前置：真实 payment + 稳定成功行 + 当前有权余额、真实债务来源与当前未核、同主体同往来同方向、双币原估值与汇率、期间 open。
  - 时限：**无真源不编**，登记 D-53。
  - 证据：核销分配结果（`ALLOC` 行 + 稳定行绑定 + 用途变化 + 未核余额）、反核销记录（保原款/债务/原估值）、安全显示来源；
  - 关闭：核销形成分配即闭环（用途变更另记）；反核销走有界流程，不退款、不当然释放全额占用。
- Q3 与协同 / 交接 / 消息 / 待办的关系：
  - 待办：结算会计的待核原款/债务、获权核销岗待批准、对账岗待核对、缺原用途关联单据的补证。
  - 协同：核销批准/复核、反核销有界许可（可沿用 N42 的 grant 机制）。
  - 交接：N45 登记的实际收付 → 本页核销 → 应收/应付清零 → 成本（N47）；本页结果 → 对账/报表。
  - 消息：到款到账待核销提醒、核销完成通知、缺源补证通知。
  - 边界：核销不是银行转账（页面「未发银行指令」）；反核销不等退款；不从页面小计推全企业总量。
- Q4 与腾讯 IM 群关系：建议**只推通知**（到款待核销、核销完成、缺源补证）到财务/结算群，不在群内批准核销；群内可认领待办，**不需要回执**（凭据是核销分配记录）。页面无 IM 代码。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**（办理/台账型——需原款列表、债务选择表、分配结果表；页面有「选择需要核对的债务」表与核销分量区）
- 实际是否有数据列表：**无真列表**——债务表 `DEBT-2026-031`/`038` 写死在本地；原款 `PAY-2026-025`、分配 `ALLOC-2026-01` 均本地合成；`AllocationCasePanel` 的 3 分支案例亦本地
- 列表入口/位置：5 个 `fin-local-tabs` 页签（员工款项核销 / 供应商款项核销 / 供应商跨币核销 / 原款另有用途待补关联单据 …）；代表任务主区 `fin-payment` / `fin-table`（债务表）/ `fin-detail` 抽屉；`AllocationCasePanel` 的 current/prepared/history 面板
- 数据来源端点：
  - 页面实际调用：**无（0 fetch）**
  - 已存在未接：`page/finance-reality-summary`（可由 `useFinanceReality` 读，但本页未用）
  - 不存在：payment.allocate / cancelAllocation 写端点
- 真实数据探查（E1–E3）：
  - DB：`credit_offset` 0、`debt_valuation_evidence` 0、`debt_valuation_snapshot` 0、`tax_debt_allocation` 0；`payment` 0、`payment_use_scope` 0、`payment_use_event` 0（N45）
  - `finance-reality-summary`：fundPlans 0 / fundPlanLines 0 / cashMovements 0 / payments 0 / quotes 0 / taxpayers…taxDocs 0 / creditPolicies 0 / receivableRuns 0 / payrollRuns 1 / payrollLines 1 / customers 35 / requisitions 4,328 / requisitionLines 9,408 / demandRequests 0
  - 老库：无核销 kind；收付底数 hkhl 1,601 / orderPayDet 8,531 / hkhlHonourDet 457
  - 页面合成：PAY-2026-025（10,000 USD / 2026-10-23）、DEBT-2026-031（8,000 / 已核 3,000）、DEBT-2026-038（1,200）、LINE-2026-01、ALLOC-2026-01、ALLOC-2026-UNKNOWN-01；2 身份 payment.allocate（AV458-63433c9e155a12dc1973）、payment.cancelAllocation（AV458-428b6b1170d98dba2de6）
- 是否有行内点选/详情入口：有（债务表选择、金额表单、`fin-detail` 抽屉 9 种详情、`AllocationCasePanel` 的面板），均本地
- 若「应有而无」或「有端面无数据」：属「有端面无数据」——先回答为什么没数据：**页面 0 请求 + 新库核销/资金全 0 + 无写端点 + 老库无核销记录**；缺口方案见 `⑤` 第 1–4 步。

## 证据
```text
$ grep -n "'/page/finance'" -A 3 client/renderer/src/routes/domains.tsx
1039:    path: '/page/finance',
1040:    title: '资金与债务核销',
1041:    render: () => <FinanceWorkspace />,

$ grep -rn "fetch(\|api/tnet" client/renderer/src/pages/d/financeVisual
（无任何 fetch / api 调用；FinanceWorkspace 未用 useFinanceReality）
页面： «资金与结算 / FIN-03» «资金流水与债务核对» «读取截至 2026-10-25 10:20» «办理主体 制造企业 / 一厂» «办理岗位 结算会计»
fin-local-tabs：员工款项核销 / 供应商款项核销 / 供应商跨币核销 / 原款另有用途，待补关联单据 / …
代表任务：PAY-2026-025（支出 10,000.0000 USD · 2026-10-23 · 供应商甲）、DEBT-2026-031（原债务 8,000，已核销 3,000）、DEBT-2026-038（原债务 1,200）、LINE-2026-01、ALLOC-2026-01、ALLOC-2026-UNKNOWN-01
结果文案：«合成核销已形成，未发银行指令» «合成反核销已记录，未退款»
basis：「MEM-0518准确516/517。代表工作区FIN-03只含payment.allocate与payment.cancelAllocation两个人工主身份。」
AllocationCasePanel.tsx：useWorkspaceState(`${stateKey}...`)、createCase/executeLocal/lookupOriginal 本地模型

$ psql ... -Atc "select 'credit_offset',count(*) ...'"
credit_offset|0  debt_valuation_evidence|0  debt_valuation_snapshot|0  tax_debt_allocation|0

$ curl -s "http://localhost:8080/api/tnet/page/finance-reality-summary"
summary {"fundPlans":0,"fundPlanLines":0,"cashMovements":0,"payments":0,"quotes":0,"quoteLines":0,"quoteRevisions":0,"taxDocs":0,"creditPolicies":0,"receivableRuns":0,"payrollRuns":1,"payrollLines":1,"payrollAdjustments":0,"payrollStatements":0,"payrollAllocations":0,"cashVaults":0,"cashCustody":0,"cashOpenings":0,"expenseDocs":0,"expenseEvents":0,"freightApps":0,"customers":35,"costCalcs":0,"costAllocs":0,"requisitions":4328,"requisitionLines":9408,"demandRequests":0}
note: 资金计划、资金流水、付款、报价、税票、信用政策、应收计息、工资单在本库都没有业务记录…这些页面不得展示编好的计划号与金额，只能如实显示空态并说明缺少哪张表。

$ grep -rn "useFinanceReality" client/renderer/src --include=*.tsx
payrollReviewVisual/PayrollReview.tsx、payslipAppealVisual、cashForecastReviewVisual、mobileApprovalViewVisual、receivablePreviewVisual 等（FinanceWorkspace 不在其中）

$ psql ... 老库 kind 检索（%writeoff%/%hx%/%reconcil%）无核销类；收付底数 hkhl|1601 orderPayDet|8531 hkhlHonourDet|457
```

> 纪律：**红线——不准改动代码，只能写文档**（只读探针，不改源码、不写库）；每个数字可复核；没查到的写「未核实 + 核实命令」。

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：收付款与债务（应收/应付/员工应付款）的核销与有界反核销，支持双币对账。
- **为什么这样设计**：核销必须有债务行与用途、超额度须拒；反核销有界并留痕（11 §4）。
- **对业务的强化与提升**：核销链从 0 起建；与 N45 收付、N43 结算债务衔接。
- **边界与约束**：无资金/债务源表，`payment_use_event`/`credit_offset` 0；本地合成案例隔离。
- **旧系统痛点 → 本设计回应**：旧页 0 请求纯合成、资金/付款/流水/核销全 0；新设计先接真口径（payments 0 / cashMovements 0 / customers 35）让边界可见，再建 payment 与债务行，核销/反核销有界并接期间保护。
- **设计依据**：`11-财务资金成本业务费与套保岗位.md` §4；`433-U22` 员工收付与债务核销契约。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：页面 `/page/finance`（`FinanceWorkspace`）0 请求；`payment_use_event`/`credit_offset`/`debt_valuation_*` 0；页面纯本地合成（PAY-2026-025）。
- **审查结论与补强**：方案成立。补强：核销前置为 payment + 债务行（依赖 N45/N43）；核销不超可用余额、反核销不超已核销量均为服务端校验。
- **Q0 建议 ★最佳复核**：D-53 维持 ★A（先建 payment 与债务行，再在 payment_use_event/scope + credit_offset + debt_valuation_* 建核销与有界反核销，接期间保护）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 24px / 字号 27px / 行高 1.9；surface 6 块、说明 17 处、无 fetch。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：属「有端面无数据」——先回答为什么没数据：页面 0 请求 + 新库核销/资金全 0 + 无写端点 + 老库无核销记录；缺口方案见 ⑤ 第 1–4 步。（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：有页签/步骤块但无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：前置 FIN-04 实际收付、票据与计划（N45）；后置 FIN-05 成本核算与用途链（N47，路由 costing）；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：补核销/双币表与写端点；顶部「收付 → 核销分摊 → 双币对账 → 关单」节点条；清本地 state，紧凑左往来右核销。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 1 批已出）**：`04-执行记录/线框图-N46-资金核销与双币对账-紧凑版-20261216.html`（三页签可切换，样例数据评审用；索引 `04-执行记录/线框图索引-20261216.html`）。

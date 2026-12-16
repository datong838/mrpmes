task: N45
# FIN-04 实际收付、票据与计划 研究报告

- 检查项：N45（菜单11 · 来源：§7.1 菜单11）
- 左侧菜单：第 11 个菜单 · 资金与核销（路由：`payments` → `/page/payments`，组件 `PaymentsWorkspace`）
- 页段：FIN-04 ｜ 顶部业务链归属：finance
- 前置节点 / 后置节点：前置 FIN-02 税票登记与期间审核（N44）；后置 FIN-03 资金与债务核销（N46，路由 `finance`）
- 检查日期：2026-12-15

## 0. 形态判定
- 形态：**办理/表单型 + 台账/清单型混合**（4 大分组：实际收付与更正 / 承兑票据 / 资金计划 / 账户与现金保管；收付款明细表 + 登记/纠正表单；31 个准确身份）
- 判断依据：本节点用途是「登记已发生的真实资金、从原款保真纠正、承兑票据责任核对、资金计划与账户保管」——每类都是出纳/资金岗的办理动作，列表（收付款明细表）是核对的输入面。

## ① 有没有数据表/数据
- 结论：**新资金/收付表全 0；老库有真实收付款底数（回款 1,601 / 回款承兑 457 / 订单付款明细 8,531 / 预付款 844 / 预付余额 90 / 银行账户 10），但资金计划/银行流水无新表数据**
- 实查证据：E1、E2、E3（见 `## 证据`）：
  - 新表 26 张全 0：`payment`、`payment_bank_event`、`payment_counterparty_line`、`payment_counterparty_line_revision`、`payment_use_event`、`payment_use_scope`、`payment_valuation_evidence`、`payment_valuation_snapshot`、`fund_plan`、`fund_plan_allocation`、`fund_plan_control`、`fund_plan_line`、`fund_plan_line_availability_control`、`fund_plan_line_close_event`、`fund_plan_line_identity`、`fund_plan_line_lineage`、`fund_plan_line_reopen_event`、`fund_plan_publication_event`、`fund_plan_revision`、`fund_plan_source`、`bank_account`、`bank_account_closure_assessment`、`bank_account_closure_assessment_evidence`、`bank_account_evidence_binding`、`bank_account_ledger_binding`、`bank_journal_allocation`
  - 老库 `records_data` kind：`legacy.full.hkhl` **1,601**（回款）、`legacy.full.hkhlHonourDet` **457**（回款承兑明细）、`legacy.full.orderPayDet` **8,531**（订单付款明细）、`legacy.full.temp_yfkqc` **844**、`legacy.full.yfkqcye` **90**、`legacy.full.pubBankAccount` **10**
  - 现实口径端点（E3）：`page/payment-allocation-reality` → payments 0 / uses 0 / bankEvents 0 / settleHeaders **2** / settleLines **16**（另附 2 张老结算单）；`page/fund-plan-preview-reality` → plans 0 / allocations 0 / payments 0 / ledgerRows **844** / ledgerCustomers **136** / ledgerTotal **63,731,776**

## ② 页面是否符合该形态
- 页面实际调用的端点：**0 个**（全页无 fetch）。页面自标「**合成端面 · 未连接真实业务**」「办理主体 制造企业 / 一厂」「获权读取截至 2026-10-26 10:20」；初始 state `useWorkspaceState('fin04-payments-v1')` 本地会话；4 个子面板 `BillsPanel` / `PlansPanel` / `AccountsPanel` 与本页全部为本地合成：`ATTEMPT-2026-026`、`PVAL-2026-010`（支付币 USD10,000 / 本位 CNY70,000「合成冻结摘要」）、`F405-016` 等。`actions.ts` 31 条身份（money 2 / bills 8 / plans 14 / accounts 7）。
- **真端点存在但页面未接**（E3、E4）：
  - `GET page/fundPlanCompare`：真返客户余额对比（样本 `01#34` openingBalance 2017.05 / paidInPeriod 5332.5；`01#XD001` openingBalance 259,976.98…）
  - `GET fundPlan/preview`：`{"period":"2026-12","openingPayable":9330880.44,"plannedIn":0,"plannedOut":0,"netCash":0,"inCount":0,"outCount":0,"closingPayableEstimate":9330880.44,"source":["资金流水","应付余额账本"]}`
  - `GET page/payment-allocation-reality`、`GET page/fund-plan-preview-reality`（真底汇总）
  - 服务端没有收付款/资金计划的写端点（`page/*.ts` 中无 payment.registerActual / fundPlan 写路由）
- 是否符合：**不符合（有端面错位 + 状态链断）**——页面是纯合成端面，真数据源（老库 6 类收付/预付款 kind + 2 个真实口径端点）未接；新表全 0 也无写端点。
- 若「无数据」：先回答为什么没数据，链路逐层：
  1. 页面 → **0 请求**，全部本地 state；
  2. 服务端 → 无收付/资金计划写端点，只有 `page/fundPlanCompare`、`fundPlan/preview`、两个 reality 端点（读）；
  3. 新库 → 26 张 payment/fund_plan/bank_account 表全 0（新系统从未登记过一笔收付款或资金计划）；
  4. 老库 → 回款 `hkhl` 1,601、回款承兑明细 `hkhlHonourDet` 457、订单付款明细 `orderPayDet` 8,531、预付款 `temp_yfkqc` 844、余额 `yfkqcye` 90、银行账户 `pubBankAccount` 10——真实底数在，但页面不读；
  5. 结论：**页面未接真数据**（不是源无数据），而且「实际收付登记」在新库从 0 开始需要建写端点。

## ③ 前序→本节点状态衔接
- 上一节点：FIN-02 税票登记与期间审核（N44，`invoicing`）
- 上一节点结束态（状态字段/关联 id）：N44 已查明 `ai_invoice_*` 5 表 0、`invoice`/`invoiceVoid`/`invoicePeriodAudit` 0、`billLines` 102,699、`invoicing/invoices` 派生 10,174；税票未登记、期间未审核。
- 本节点能否读到：**不能**——本页不读结算/税票/账单，全为本地模板（「查看供应商付款摘要」等为静态事实块）；`payment` 表 0、`payment_counterparty_line` 0 → 无法与前序结算/发票关联；`fundPlan/preview` 的 `openingPayable 9,330,880.44` 与 N42 的应收期初 90 户 9,330,880.44 是同一数（应付口径？命名不同）——页面未读它。

## ④ 本节点→后节点结束态
- 下一节点：FIN-03 资金与债务核销（N46，路由 `finance`）；同菜单 FIN-05 成本核算（N47）、费用报销（N48）
- 本节点办完应产出的可移交状态：按页面 6 步——① 核原始事实（真实资金已发生、账户主体、方向币种、稳定外部源与证据；未知银行结果不当成功）；② 准备登记（bank/cash + 往来类型 + 证据/政策/金额/时点）；③ 核必要批准；④ 登记实际资金（形成 `payment` 与受准成功行摘要，只是记录已发生，不发起银行转账）；⑤ 核对并交接（出纳 → 结算会计）；⑥ 必要时纠正（原款分项修改/退款/银行撤回各自独立事实）。另 3 组：承兑票据（收票/背书/换开/到期/独立准入）、资金计划（预测/批准/发布/匹配/净余关开）、账户与现金保管（安全登记/资格控制/现金期初/双方交接）。
- 现在是否有可读结束态：**无**——`payment*` 8 表 0、`fund_plan*` 12 表 0、`bank_account*` 6 表 0；页面所有登记/纠正结果只在本地 `useWorkspaceState` history，下游核销（N46）无任何真实收付款可核。

## ⑤ 定性 + 方案
- 定性：**有端面错位 + 状态链断**（纯合成端面；真数据源与真口径端点存在未接；新表全 0、无写端点）
- 方案（只写方案，不改代码、不写库）：
  1. **接真口径/真底数**（作用：让页面有真实边界）：页头接 `payment-allocation-reality`（payments 0/uses 0/bankEvents 0/settleHeaders 2/settleLines 16）与 `fund-plan-preview-reality`（plans 0/ledgerRows 844/136 户/63,731,776）以及 `fundPlan/preview`（2026-12 期初应付 9,330,880.44）、`page/fundPlanCompare`（客户余额对比）；并在「资金计划」组显示真汇总。成本 0.5–1 人日；验证：页面数字与端点一致。
  2. **补收付款登记写端点与主表**（作用：让 `payment.registerActual` / `recordCorrection` 落库）：在已有 26 张表上建登记（`payment` + `payment_counterparty_line` + `payment_valuation_snapshot` + `payment_use_scope`）与纠正写到 `payment_bank_event`；停止用本地合成结果替代。成本 2–3 人日；验证：登记一笔后 `payment` 有行、`payment-allocation-reality.payments` > 0、N46 核销能读到。
  3. **接老库收付底数作只读对照**（作用：让 1,601 回款 / 457 承兑 / 8,531 订单付款 / 844 预付款 / 10 银行账户 可查）：这些老库 kind 是真实历史，可作为「原款事实」只读列表接入，或标为迁移底数；不动老库。成本 1 人日；验证：收付款明细表能列出真行（至少前 20）。
  4. **补票据/资金计划/账户三组**（作用：页面另 3 组共 29 个身份（bills 8/plans 14/accounts 7）同样本地）：每组需对应表与写端点（承兑票据 `bill.*`、`fundPlan.*`、账户 `account.*`）；当前 `bank_account` 0、`fund_plan*` 0 无主数据，需业务先给账户与计划规则。成本 3–4 人日；验证：每组至少能列出/登记一条真实记录。
  5. **合成端面隔离**（作用：页面自标「合成端面 · 未连接真实业务」但仍是主办理区）：接入真端点前把本地案例（USD10,000 等）标为对照样例；完后清空。成本 0.5 人日；验证：无真数据时显示空态+阻断说明。
- 待用户决策（已登记 Q0，D-52）：
  - 新系统收付款登记从哪里开始（老库 `hkhl` 1,601 / `orderPayDet` 8,531 是否只作历史只读底数、新登记从当前月起？）。
  - 「实际收付登记」与银行流水的关系：只登记已发生（页面自述）对吗，是否需要银行对账/导入？
  - 票据（承兑）管理范围：老库 `hkhlHonourDet` 457 是否要迁成票据台账，背书/换开/到期等规则谁给。
  - 资金计划：`fund_plan*` 12 表全 0、无主数据；预测/批准/发布/匹配/净余关开 由谁给规则。
  - 账户/现金：`bank_account` 0，老库 `pubBankAccount` 10 是否作账户主数据来源。
  - 出纳/资金核验岗/结算会计/获权纠正岗 岗位与时限；31 身份覆盖边界（页面自称「31项准确身份…完整矩阵未齐」）。

## 6. 协同设计思考（Q1–Q4）
> 原则：老库没有协同，但按新系统设计能力，当前任务在链路里是否应走到不同协同步骤？按新系统设计组织现有业务，不机械搬老库数据。
- Q1 本节点是否必须走协同：**是**。依据：① 真实未完成量——老库回款 1,601 / 承兑明细 457 / 订单付款 8,531 / 预付款 844 在库而新 `payment` 0；资金计划 0、账户 0；② 天然跨岗：页面 6 步路线「出纳 / 资金核验岗 → 出纳 → 受准核验 / 必要复核岗 → 获权出纳 → 出纳 → 结算会计 → 获权纠正岗」，每步换人，还有「必要复核岗」「受准核验」；资金计划组 14 个身份天然是编制→审批→发布→匹配→关闭链；③ 现有表表达不了：`payment`/`fund_plan`/`bank_account` 全 0，无待办/审批/时限字段，`payment_use_scope` 0 没有核销占用。
- Q2 若需要，协同怎么建模：
  - 发起：出纳登记实际收付（核真实外部源与证据）；计划岗编制资金计划草案。
  - 承接：资金核验岗（核原始事实）、必要复核岗（受准核验）、获权出纳（登记）、结算会计（核对并交接 / 核销）、获权纠正岗（原款纠正）、账户管理岗（开户/资格/现金保管交接）。
  - 前置：真实银行/现金/票据外部证据（外部键 + 命名域）、账户主体、方向币种、受准证据与政策、原款记录（原金额/原估值/已用分量）、原款不因纠正改。
  - 时限：**无真源不编**，登记 D-52。
  - 证据：`payment` 登记结果 + 受准成功行摘要；资金计划发布记录与匹配；票据收票/背书/到期核对；账户安全登记与交接双签。
  - 关闭：登记后 → 待核销交接；纠正只改登记分项、不新增资金；真实退款/银行撤回另记独立资金事实。
- Q3 与协同 / 交接 / 消息 / 待办的关系：
  - 待办：出纳待登记、复核岗待核验、结算会计待核销交接、计划岗待编制/审批、账户岗待交接。
  - 协同：受准核验、必要复核、计划审批、原款纠正（独立岗位）；现金保管交接（双方）。
  - 交接：出纳 → 结算会计（N46 核销）；实际资金 → 核销 → 应付/应收清零；资金计划 → 采购/销售计划。
  - 消息：到款/付款/票据到期提醒；未知银行结果不推成成功。
  - 边界：登记不是转账指令（页面明写「只是记录已发生，不发起银行转账」）；票据 ≠ 现金；计划 ≠ 实际收付。
- Q4 与腾讯 IM 群关系：建议**只推通知**（大额到账、票据到期、资金计划待审批、现金交接待确认）到财务/出纳群，不在群内登记或审批（资金类不可群内确认），群内可认领，**需要回执仅用于「提醒已读」不是资金凭据**；资金凭据为 `payment` 登记与原证据。页面无 IM 代码。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**（办理/台账型——页面有「收付款资料」明细表与供应商付款摘要）
- 实际是否有数据列表：**无真列表**——「收付款资料」表读本地 `state`（空/本地登记），「查看供应商付款摘要」「原款事实」为静态合成块（PVAL-2026-010 等）；真口径端点未接
- 列表入口/位置：`pay-review` 收付款明细表；`pay-groups` 4 个分组按钮（money/bills/plans/accounts）；`BillsPanel` / `PlansPanel` / `AccountsPanel`；`pay-detail` 抽屉
- 数据来源端点：
  - 页面实际调用：**无（0 fetch）**
  - 已存在未接：`page/payment-allocation-reality`、`page/fund-plan-preview-reality`、`page/fundPlanCompare`、`fundPlan/preview`
  - 无写端点（无 payment / fundPlan / bill / account 写路由）
- 真实数据探查（E1–E4）：
  - DB 26 表全 0（payment* 8、fund_plan* 12、bank_account* 6）
  - 老库：hkhl 1,601、hkhlHonourDet 457、orderPayDet 8,531、temp_yfkqc 844、yfkqcye 90、pubBankAccount 10
  - `page/fundPlanCompare`：真行（01#34 opening 2017.05 / paidInPeriod 5332.5…；01#XD001 259,976.98）
  - `fundPlan/preview`：period 2026-12 / openingPayable 9,330,880.44 / plannedIn 0 / plannedOut 0 / netCash 0 / closingPayableEstimate 9,330,880.44
  - `page/payment-allocation-reality`：payments 0 / uses 0 / bankEvents 0 / settleHeaders 2 / settleLines 16
  - `page/fund-plan-preview-reality`：plans 0 / allocations 0 / payments 0 / ledgerRows 844 / ledgerCustomers 136 / ledgerTotal 63,731,776
  - `actions.ts` 31 条（money 2 / bills 8 / plans 14 / accounts 7）
- 是否有行内点选/详情入口：有（收付款行、表单字段、`pay-detail` 抽屉的 route/original/safe/unknown/result/coverage/step），全部本地状态
- 若「应有而无」或「有端面无数据」：属「有端面无数据」——先回答为什么没数据：**页面 0 请求（合成端面）+ 新库 26 表全 0 + 无写端点**；老库收付底数存在但未接。方案见 `⑤` 第 1–4 步。

## 证据
```text
$ grep -n "'/page/payments'" -A 3 client/renderer/src/routes/domains.tsx
1034:    path: '/page/payments',
1035:    title: '实际收付、票据与计划',
1036:    render: () => <PaymentsWorkspace />,

$ grep -rn "fetch(\|api/tnet" client/renderer/src/pages/d/paymentsVisual
（无任何 fetch / api 调用）
页面： «出纳与票据 / FIN-04» «实际收付与承兑票据» «合成端面 · 未连接真实业务» «办理主体 制造企业 / 一厂» «获权读取截至 2026-10-26 10:20»
actions.ts：31 条（money 2 / bills 8 / plans 14 / accounts 7），如 payment.registerActual / payment.recordCorrection / bill.endorse / fundPlan.createDraft…
PVAL-2026-010 «支付币USD10,000 / 主体本位CNY70,000（合成冻结摘要）»；ATTEMPT-2026-026；F405-016

$ psql ... 26 张表行数
bank_account|0  bank_account_closure_assessment|0  bank_account_closure_assessment_evidence|0  bank_account_evidence_binding|0  bank_account_ledger_binding|0  bank_journal_allocation|0
fund_plan|0  fund_plan_allocation|0  fund_plan_control|0  fund_plan_line|0  fund_plan_line_availability_control|0  fund_plan_line_close_event|0  fund_plan_line_identity|0  fund_plan_line_lineage|0  fund_plan_line_reopen_event|0  fund_plan_publication_event|0  fund_plan_revision|0  fund_plan_source|0
payment|0  payment_bank_event|0  payment_counterparty_line|0  payment_counterparty_line_revision|0  payment_use_event|0  payment_use_scope|0  payment_valuation_evidence|0  payment_valuation_snapshot|0

$ psql ... 老库 kind 行数
legacy.full.hkhl|1601  legacy.full.hkhlHonourDet|457  legacy.full.orderPayDet|8531  legacy.full.temp_yfkqc|844  legacy.full.yfkqcye|90  legacy.full.pubBankAccount|10

$ curl -s "/api/tnet/page/payment-allocation-reality"
summary {"payments":0,"uses":0,"bankEvents":0,"settleHeaders":2,"settleLines":16}；settles 样本 2026020002 武汉林骏 45376.2 / 2026020001 赛联压铸 270817.75
$ curl -s "/api/tnet/page/fund-plan-preview-reality"
summary {"plans":0,"allocations":0,"payments":0,"ledgerRows":844,"ledgerCustomers":136,"ledgerTotal":"63731776"}
$ curl -s "/api/tnet/fundPlan/preview"
{"period":"2026-12","openingPayable":9330880.44,"plannedIn":0,"plannedOut":0,"netCash":0,"inCount":0,"outCount":0,"closingPayableEstimate":9330880.44,"source":["资金流水","应付余额账本"]}
$ curl -s "/api/tnet/page/fundPlanCompare"
items: 01#34 openingBalance 2017.05 unsettledBalance 0 invoicedAmount 0 paidInPeriod 5332.5 adjustment 3315.45；01#XD001 openingBalance 259976.98…
服务端只有 GET 读端点，无 payment/fundPlan/bill/bankAccount 写端点（finance.page.ts 路由列表）
```

> 纪律：**红线——不准改动代码，只能写文档**（只读探针，不改源码、不写库）；每个数字可复核；没查到的写「未核实 + 核实命令」。

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：实际收付款登记、更正与承兑票据管理，资金流以银行/现金事实为准。
- **为什么这样设计**：收款/付款须有凭证与对手方，票据到期托管可追（11 §3）。
- **对业务的强化与提升**：老库真底数（1,601 回款/457 承兑/8,531 订单付款）可只读对照。
- **边界与约束**：新表 0 无写端点；合成端面须隔离。
- **旧系统痛点 → 本设计回应**：旧系统 `hkhl` 1,601 笔回款与 `orderPayDet` 8,531 条付款只有流水、无可核销对象，页面端 0 请求纯合成；新设计以 `payment_*` + 核销/反核销为事实链、票据到期托管可追，资金计划与实际资金分账对账，使「钱在哪、核到哪张单」可追。
- **设计依据**：`11-财务资金成本业务费与套保岗位.md` §3；`90-U21` 资金计划与实际资金契约。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`payment-allocation-reality`；`payment`/`payment_allocation` 0；老库 hkhl 1,601、orderPayment 8,531；页面 0 请求纯合成。
- **审查结论与补强**：方案成立。补强：先接 4 个读端点+老库只读对照，再建 payment 登记/纠正写端点；票据/账户另建。
- **Q0 建议 ★最佳复核**：D-52 维持 ★A（先接 4 读端点+老库收付底数只读对照，再按 26 表建 payment 登记/纠正写端点与 fund_plan 主数据）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 24px / 字号 27px / 行高 1.9；surface 6 块、说明 16 处、无 fetch。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：属「有端面无数据」——先回答为什么没数据：页面 0 请求（合成端面）+ 新库 26 表全 0 + 无写端点；老库收付底数存在但未接。方案见 ⑤ 第 1–4 步。（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：前置 FIN-02 税票登记与期间审核（N44）；后置 FIN-03 资金与债务核销（N46，路由 finance）；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：接老库收付底数与真口径端点；补 26 表/写端点；顶部「收付申请 → 实际收付 → 票据 → 核销」节点条；纯合成面板清掉。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 1 批已出）**：`04-执行记录/线框图-N45-实际收付与承兑票据-紧凑版-20261216.html`（三页签可切换，样例数据评审用；索引 `04-执行记录/线框图索引-20261216.html`）。

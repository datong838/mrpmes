task: N44
# FIN-02 税票登记与期间审核 研究报告

- 检查项：N44（菜单11 · 来源：§7.1 菜单11）
- 左侧菜单：第 11 个菜单 · 资金与核销（路由：`invoicing` → `/page/invoicing`，组件 `InvoicingWorkspace`）
- 页段：FIN-02 ｜ 顶部业务链归属：finance
- 前置节点 / 后置节点：前置 FIN-01 销售结算与来源（N43）；后置 FIN-04 实际收付、票据与计划（N45，路由 `payments`）
- 检查日期：2026-12-15

## 0. 形态判定
- 形态：**办理/表单型 + 台账/清单型混合**（页头真实口径；3 个办理页签：外部正票/冲红登记、原票作废证据、期间范围审核；附「发票登记明细」列表与「原账款与收款参考」独立口径区）
- 判断依据：本节点用途是「登记已开具的外部税票并核债务分量」+「期间范围审核/有限重开」——登记税票、作废证据、期间审核是三类不同岗位办理；列表用于核对已登记票与可开票依据。

## ① 有没有数据表/数据
- 结论：**税票表全 0（一张税票都没落库），但可开票依据（销售账单明细）真实海量；老库没有发票类单据 kind**
- 实查证据：E1、E2、E3（见 `## 证据`）：
  - 新表 5 张 `ai_invoice_*` 全 0：`ai_invoice_line` 0、`ai_invoice_official_line` 0、`ai_invoice_coverage_control` 0、`ai_invoice_coverage_member` 0、`ai_invoice_coverage_revision` 0
  - `records_data` 新实体 `invoice` / `invoiceVoid` / `invoicePeriodAudit` **0 行**
  - 老库 `legacy.full.sailBillDet` **102,699** 行（销售账单明细，可开票依据）；老库按 `%fp%`/`%invoice%`/`%tax%` 检索**无发票类 kind**（没有开票单头）
  - 从账单明细派生的聚合（真端点）：`page/invoicing/invoices` total **10,174**、`page/invoiceHistory` total **10,174**、`page/invoicing/periods` total **24**（period = billId 前 6 位 YYYYMM，note 明示「现有数据没有开票单头，无法按开票日期分期间」）
  - 期间侧：`periods` 1（会计期间占位）、`closeRuns` 0、`reopenGrants` 0

## ② 页面是否符合该形态
- 页面实际调用的端点：**仅 1 个真请求**——`GET /api/tnet/page/invoicing-summary`（`useInvoicingSummary`）。页头渲染：「现有数据：税票明细 0 行、正式发票行 0 行、覆盖控制 0 条、覆盖修订 0 条 —— 合计 0 条税票记录；期间 1 条、关账 0 次、重开许可 0 条；可开票依据（销售账单明细）102,699 行。」并写「税票一张都没有落库，期间也没有关过账；本页的税票登记、期间审核与有限重开在现有数据均无记录，本页不展示此类条目。」
- **主办理区全为本地 state**：`useWorkspaceState('fin02-invoicing-v1')` + `useWorkspaceState('fin02-period-v1')`；`templates` 写死 6 套票号模板（`TAX-2026-NQ-026` / `NA-026` / `CQ-026` 等 32 处本地编号），`InvoicePeriodPanel` 无任何 fetch；4 个身份 `invoice.registerIssued` / `invoice.recordVoid` / `period.close` / `period.reopenApproved` 全本地；页面自标「本地界面 · 无税务/银行请求」「准确4身份…没有独立税务开票或红冲命令」。
- **服务端真端点存在但页面未接**（E4）：`page/invoicing/invoices`（GET，10,174，派生自 sailBillDet）、`page/invoiceHistory`（GET，10,174）、`page/invoicing/periods`（GET，24）、`page/invoicing/register`（POST 写 `invoice`）、`page/invoicing/periods/{}/audit`（POST 写 `invoicePeriodAudit`）、`page/invoiceHistory/{}/void`（POST 写 `invoiceVoid`）。这些是「按账单明细派生发票 + 新实体登记/审核/作废」，与页面本地模型（税票行净税额度/冲红等）是两套。
- 是否符合：**部分符合 → 有端面错位 + 状态链断**：真口径条已接且如实（0 票、102,699 账单明细）；真列表/真写端点在网；页面主办理区是本地演练（32 处合成编号）。
- 若「无数据」：先回答为什么没数据，链路逐层：
  1. 页面 → 只调 `invoicing-summary`，不调 `invoicing/invoices` / `invoicing/register`；
  2. 服务端 → `ai_invoice_*` 5 表 0、`invoice`/`invoiceVoid`/`invoicePeriodAudit` 0；真列表 `invoicing/invoices` 10,174 是**从 sailBillDet 聚合派生**，不是登记税票；
  3. 老库 → 无发票类 kind、无开票单头（所以 period 只能取 billId 前 6 位，不能按开票日期）；
  4. 期间 → `period_close_run` 0（N42 已证 22 表 21 张 0，未结过账）；
  5. 结论：**税票在源系统与老库里都不存在**（发票靠账单明细识别），新系统只有派生口径，没有真正登记过一张税票。

## ③ 前序→本节点状态衔接
- 上一节点：FIN-01 销售结算与来源（N43，`sales-settlement`）
- 上一节点结束态（状态字段/关联 id）：N43 已查明 `trade_settlement` 0、`settlement_allocation` 0、`historyComplete=false`；5 类真来源行 9,804/55,007/1,985/2,062/4；3 类 blocked；确认来源未落库，无债务行。
- 本节点能否读到：**不能按结算行读债务**——本页「原账款与收款参考」「当前账款行可开票净额 400.0000 CNY」是本地模板数字（`sourceNet=4000000n` 写死在组件里），不是从结算/账单读的。可开票依据的**底数**（账单明细 102,699）在服务端能被 `page/invoicing/invoices` 聚合出来（10,174），但本页未调用；且 N43 的债务/贷项行不存在，本页「核真实债务分量」无源可核。

## ④ 本节点→后节点结束态
- 下一节点：FIN-04 实际收付、票据与计划（N45，路由 `payments`）；同菜单 FIN-03 资金与债务核销（N46）、FIN-05 成本/费用（N47/N48）
- 本节点办完应产出的可移交状态：按页面 5 步——① 核已存在外部税票（issuer/完整票号/原证据/来源稳定键，不调税务平台开票）；② 核真实债务分量（原金融行/币/数量或金额计价/净税/全部已占）；③ 区分正票与冲红（引用真实原票/原行，不能抹原票）；④ 登记与后继（保存 taxDocument/line 与债务关联；作废另走 `recordVoid`，不减债不退款）；⑤ 期间检查与有界重开（逐 scope/fence/水位受控白名单）。
- 现在是否有可读结束态：**无**——`ai_invoice_*` 5 表 0、`invoice`/`invoiceVoid`/`invoicePeriodAudit` 0、`period_close_run` 0；页面登记/作废/关闭结果全在本地 `useWorkspaceState` history；下游 FIN-04 收付 / FIN-03 核销 读不到任何已登记税票或期间审核结果。

## ⑤ 定性 + 方案
- 定性：**有端面错位 + 状态链断**（真口径条已接；真列表/真写端点存在未接；主办理区合成；税票源系统无表）
- 方案（只写方案，不改代码、不写库）：
  1. **保留页头真口径**（0 票 / 102,699 账单明细 / 期间 1 / 关账 0 / 重开 0 已如实）：继续展示。成本 0；验证：与 `invoicing-summary` 一致。
  2. **明确「票从哪来」口径**（作用：决定页面接哪个真端点）：服务端已有两套——A) `page/invoicing/invoices` 10,174（从 `sailBillDet` 102,699 行按 billId 聚合派生「发票」）与 `invoiceHistory` 10,174；B) `page/invoicing/register` POST 新实体 `invoice`（现在 0）。需业务确认：税票是「派生自账单」还是「登记真票」；若是后者，票号/开票日期/税额/购方销方等字段需从税务平台导入或人工登记。成本 0.5 人日（口径）+ 1–2 人日接列表/登记。
  3. **办理区接真写端点**（作用：把登记/审核/作废从本地 state 落库）：`register` 调 `page/invoicing/register`、期间审核调 `page/invoicing/periods/{}/audit`（写 `invoicePeriodAudit`，已有）、作废调 `page/invoiceHistory/{}/void`（写 `invoiceVoid`）；并在 `ai_invoice_*` 5 表（现在 0）补税票行/覆盖控制记录或明确用 `records_data` 新 kind。成本 2–3 人日；验证：登记一张后 `invoice` kind 有行、`invoicing/invoices` 可读回。
  4. **期间审核并轨 FIN-06**（作用：避免两套期间状态）：本页「期间范围审核」与 N42 的 FIN-06（`period_close_run` 22 表）是两套（页面自称「FIN02准确关闭/重开身份，不与 FIN06 按 code 合并」）；需明确期间审核是本页的 `invoicePeriodAudit`（按开票期间审）还是并入 FIN-06 结账。成本 0.5 人日；验证：一个期间审核后两页读同一状态。
  5. **合成模板隔离**（作用：6 套 `TAX-2026-*` 模板 + 本地额度写死 400/52/160 仍为主办理面）：接入真端点前标注为对照；完后清空。成本 0.5 人日；验证：无真数据时显示空态。
  6. **附属路由**：`/page/invoice-history`（`invoiceHistoryVisual`）、`/finance/invoice-match`（`invoiceMatch`）不在菜单；建议并入本页或标样张。成本 0.3 人日。
- 待用户决策（已登记 Q0，D-51）：
  - 税票是「从账单明细（102,699 行）派生的 10,174 条」还是「登记真票」？开票日期/票号/税额等字段来自哪（老库无开票单头）？
  - `ai_invoice_*` 5 表与 `records_data` kind `invoice`/`invoiceVoid`/`invoicePeriodAudit` 两套载体以哪套为准？
  - 本页「期间范围审核」与 FIN-06 `period_close_run` 是合并还是独立（页面自己说「不与 FIN06 按 code 合并」）。
  - 税票登记/复核/作废/期间审核岗位与时限；冲红与作废规则（页面：「作废不减债、红冲不删原票」是否硬约束）。
  - 附属路由 `invoice-history` / `finance/invoice-match` 是否合并。

## 6. 协同设计思考（Q1–Q4）
> 原则：老库没有协同，但按新系统设计能力，当前任务在链路里是否应走到不同协同步骤？按新系统设计组织现有业务，不机械搬老库数据。
- Q1 本节点是否必须走协同：**是**。依据：① 真实未完成量——102,699 行账单明细/10,174 条派生发票待核，而登记票 0、期间审核 0、关账 0；每月 24 个期间（202406 等）都需要审核；② 天然跨岗：页面路线 5 步写明「发票登记岗 → 结算与发票岗 → 发票岗/必要复核岗 → 获权发票岗 → 期间负责人/独立审核批准岗」，4 个身份动作分属不同角色，且存在独立复核（冲红）与独立批准（关账）；③ 现有表表达不了：`ai_invoice_*` 5 表 0、`invoice`/`invoicePeriodAudit` 0，无审批/待办/期间锁字段。
- Q2 若需要，协同怎么建模：
  - 发起：发票登记岗（登记外部已开具税票）；期间负责人发起期间审核/重开。
  - 承接：结算与发票岗（核债务分量）、必要复核岗（冲红审核）、获权发票岗（登记与后继）、独立审核批准岗（关账/重开批准）。
  - 前置：原税票 issuer/完整票号/原证据/来源稳定键 + 原债务行（结算/账单明细）+ 币/税/数量或金额口径 + 期间 open（`period_scope_state`、`period_close_run`）。
  - 时限：**无真源不编**（页面未给时效），登记 D-51。
  - 证据：登记回执（taxDocument/line + 债务关联）、作废证据（追加不覆原）、期间审核记录（`invoicePeriodAudit`）、冲红关联原票/原行。
  - 关闭：登记后直接交易名/债务不进收付/核销；作废只追加证据不退款；期间审核通过后该 scope 受保护，重开需 grant。
- Q3 与协同 / 交接 / 消息 / 待办的关系：
  - 待办：发票登记岗的待登记、复核岗的待冲红复核、期间负责人的待审期间、结算会计的缺价/缺债务行通知。
  - 协同：冲红复核、期间审核/重开批准、跨岗「登记 vs 复核 vs 关账」分离。
  - 交接：登记结果 → FIN-04 收付 / FIN-03 核销；期间审核 → 期间保护（FIN-06）；债务分量 ← FIN-01 结算来源。
  - 消息：缺票/红冲/关账通知；不向税务平台推送（页面「不向税务平台开票」）。
  - 边界：登记不是开票指令；作废不减债；收付/核销另办。
- Q4 与腾讯 IM 群关系：建议**只推通知**（待登记税票数、某期间待审核、出现冲红），不在群内确认/登记；群内可认领，**不需要回执**（完成凭据是登记/审核记录）。页面无 IM 代码；外部税务平台不在本期对接范围。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**（办理/台账型——页面有「发票登记明细」表与筛选 全部发票/正票/冲红票）
- 实际是否有数据列表：**无真列表**——页头真口径在；「发票登记明细」读的是本地 `s.records`（初始空 + 本地登记 `TAX-2026-NEW-*`），`voidRows` 写死 `TAX-2026-VOID-BASE`；真列表 `page/invoicing/invoices`（10,174）、`page/invoiceHistory`（10,174）、`page/invoicing/periods`（24）未接
- 列表入口/位置：`inv-review`「发票登记明细」表 + 筛选 `invoice-record-filter`；3 个页签 `invoice-tabs`（外部正票/冲红登记、原票作废证据、期间范围审核）；参考区 `invoice-reference`
- 数据来源端点：
  - 页面实际调用：`GET /api/tnet/page/invoicing-summary`
  - 已存在未接：`GET page/invoicing/invoices`、`GET page/invoiceHistory`、`GET page/invoicing/periods`、`POST page/invoicing/register`、`POST page/invoicing/periods/{}/audit`、`POST page/invoiceHistory/{}/void`
- 真实数据探查（E1–E4）：
  - `invoicing-summary`：invoiceLines 0 / officialLines 0 / coverageControls 0 / coverageRevisions 0 / periods 1 / closeRuns 0 / reopenGrants 0 / billLines 102,699
  - DB：`ai_invoice_line` 0、`ai_invoice_official_line` 0、`ai_invoice_coverage_control` 0、`ai_invoice_coverage_member` 0、`ai_invoice_coverage_revision` 0；`records_data` kind invoice/invoiceVoid/invoicePeriodAudit 0
  - 老库：`legacy.full.sailBillDet` 102,699；无 `%fp%`/`%invoice%`/`%tax%` kind
  - 真端点：`page/invoicing/invoices` total 10,174（样本 `2024060029` amount 13,789.44 status issued，派生自 billId）；`page/invoiceHistory` total 10,174；`page/invoicing/periods` total 24（202406 amount 3,715,429.84 invoiceCount 29；note 取 billId 前 6 位，无开票单头）
  - 页面：32 处 `TAX-2026-*` 合成模板编号；4 身份 `invoice.registerIssued` / `invoice.recordVoid` / `period.close` / `period.reopenApproved`；无 fetch 于 `InvoicePeriodPanel`
- 是否有行内点选/详情入口：有（明细表行点击、筛选/搜索 `invoiceSearch`、页签切换、详情 `invoice-detail`、`InvoicePeriodPanel`），均为本地状态
- 若「应有而无」或「有端面无数据」：属「有端面无数据」——先回答为什么没数据：**税票在源系统与老库都不存在（无开票单头），新系统 5 张 `ai_invoice_*` 全 0、未登记过一张**；缺口方案见 `⑤` 第 2–4 步（只写文档，不改代码）。

## 证据
```text
$ grep -n "'/page/invoicing'" -A 3 client/renderer/src/routes/domains.tsx
1029:    path: '/page/invoicing',
1030:    title: '税票登记与期间审核',
1031:    render: () => <InvoicingWorkspace />,

$ grep -rn "fetch(\|api/tnet" client/renderer/src/pages/d/invoicingVisual
useInvoicingSummary.ts:43 fetch('/api/tnet/page/invoicing-summary', ...)
InvoicePeriodPanel.tsx：无 fetch
页头： «税票一张都没有落库，期间也没有关过账；本页的税票登记、期间审核与有限重开在现有数据均无记录，本页不展示此类条目。»
页面： «本地界面 · 无税务/银行请求»；templates: TAX-2026-NQ-026/NA-026/CQ-026…（32 处 TAX-2026-* / DRILL-*）；identities: invoice.registerIssued / invoice.recordVoid / period.close / period.reopenApproved

$ curl -s "http://localhost:8080/api/tnet/page/invoicing-summary"
summary {"invoiceLines":0,"officialLines":0,"coverageControls":0,"coverageRevisions":0,"periods":1,"closeRuns":0,"reopenGrants":0,"billLines":102699}
note 税票一张都没有落库：ai_invoice_line、ai_invoice_official_line、ai_invoice_coverage_control、ai_invoice_coverage_revision 全部 0 行；期间侧也没有关账（period_close_run 0）与重开许可（0）。可开票的依据是真的：销售账单明细 102,699 行、会计期间 1 条（LEGACY 兜底）。本页的税票登记、期间审核与有限重开均为办理流程演练。

$ psql ...（ai_invoice% 与 kinds）
ai_invoice_coverage_control|0  ai_invoice_coverage_member|0  ai_invoice_coverage_revision|0  ai_invoice_line|0  ai_invoice_official_line|0
records_data kind in (invoice, invoiceVoid, invoicePeriodAudit) → 0 行
legacy.full.sailBillDet|102699；无 %fp%/%invoice%/%tax% kind

$ curl -s "http://localhost:8080/api/tnet/page/invoicing/invoices?pageSize=2"
total 10174  sample {"id":"2024060029","invoiceNo":"2024060029","amount":13789.44,"lineCount":1,"sourceBillCount":1,"status":"issued"}
$ curl -s "http://localhost:8080/api/tnet/page/invoiceHistory?pageSize=1" → total 10174
$ curl -s "http://localhost:8080/api/tnet/page/invoicing/periods?pageSize=2"
total 24  sample {"period":"202406","amount":3715429.84,"invoiceCount":29,"audit":null}
note period 取 billId 前 6 位（YYYYMM）；现有数据没有开票单头，无法按开票日期分期间

$ 服务端 finance.page.ts 路由
page/invoicing/invoices(GET)  page/invoicing/register(POST)  page/invoicing/periods(GET)  page/invoicing/periods/{}/audit(POST)  page/invoiceHistory(GET)  page/invoiceHistory/{}/void(POST)
KIND_INVOICE='invoice'  KIND_INVOICE_VOID='invoiceVoid'  KIND_INVOICE_PERIOD_AUDIT='invoicePeriodAudit'（均 0 行）
```

> 纪律：**红线——不准改动代码，只能写文档**（只读探针，不改源码、不写库）；每个数字可复核；没查到的写「未核实 + 核实命令」。

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：税票登记/审核/作废与期间审核，发票只以登记真票为准。
- **为什么这样设计**：票须有税号/金额/税额并可验，派生数只作对账（11 §2）。
- **对业务的强化与提升**：真口径 0 票/102,699 账单明细可见；派生 10,174 与登记口径差异明确。
- **边界与约束**：老系统无税票源表；两套端点（invoicing/…）须先定口径。
- **旧系统痛点 → 本设计回应**：旧系统发票只能从账单明细 102,699 行派生 10,174 条（缺票号/税额/开票日期）；新设计把「派生对账」与「登记真票」分为两套口径，真票落 `invoice` + 期间审核/作废，派生仅作参考，做到票账可对、期间可审。
- **设计依据**：`11-财务资金成本业务费与套保岗位.md` §3；`106-U21` 票据流转契约。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`records_data kind=invoice`/`invoiceVoid`/`invoicePeriodAudit` 0、`ai_invoice_*` 5 表 0；`invoice-reality` 0 票/102,699 账单明细；`/page/invoicing/...` 写端点存在未接。
- **审查结论与补强**：方案成立。补强：明确登记真票口径，10,174 条派生只作对账；期间审核并入 N42 避免两套期间状态。
- **Q0 建议 ★最佳复核**：D-51 维持 ★A（登记真票落 invoice/ai_invoice_*，register/audit/void 接入，派生 10,174 只作对账，期间审核并轨 FIN-06）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 22px / 字号 27px / 行高 1.9；surface 7 块、说明 13 处、无 fetch。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：属「有端面无数据」——先回答为什么没数据：税票在源系统与老库都不存在（无开票单头），新系统 5 张 ai_invoice_* 全 0、未登记过一张；缺口方案见 ⑤ 第（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：有页签/步骤块但无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：前置 FIN-01 销售结算与来源（N43）；后置 FIN-04 实际收付、票据与计划（N45，路由 payments）；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：接已存在的 invoices/register 真端点；补税票台账表；顶部「结算 → 开票登记 → 期间审核 → 账款」节点条；合成办理区拆除，紧凑两栏。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 3 批已出）**：`04-执行记录/线框图-N44-发票账款与期间审核-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

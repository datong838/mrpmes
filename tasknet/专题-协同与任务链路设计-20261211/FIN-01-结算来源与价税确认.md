task: N43
# FIN-01 销售结算与来源 研究报告

- 检查项：N43（菜单11 · 来源：§7.1 菜单11）
- 左侧菜单：第 11 个菜单 · 资金与核销（路由：`sales-settlement` → `/page/sales-settlement`，组件 `SalesSettlementWorkspace`）
- 页段：FIN-01 ｜ 顶部业务链归属：main/procurement/subcontract/finance
- 前置节点 / 后置节点：前置 FIN-06 期间结账与受控更正（N42）；后置 FIN-02 税票登记与期间审核（N44，路由 `invoicing`）
- 检查日期：2026-12-15

## 0. 形态判定
- 形态：**办理/表单型 + 台账/清单型混合**（页头真实口径 + 6 个任务包页签：已有销售与接受来源任务 / 采购委外运输多来源核对 / 同来源分批与原包恢复 / 固定总额订单分批结算 / 多接受绑定与原分配释放 / 服务…；内部 4 个子页签：来源与确认 / 接受价税容量绑定 / 原分配有界释放 / 折让批准子任务）
- 判断依据：本节点用途是「结算来源与价税确认」——把真实履约/商业源、计价方式与原价税容量核对成债务/贷项，然后交给开票/收款/核销各自岗位；核心是办理与来源核对，列表（来源行）是它办理的输入面。

## ① 有没有数据表/数据
- 结论：**有**——来源底数海量真实（交付行 55,007、实收 9,804 等），但新结算表与老结算单几乎为 0（现有系统靠销售账单明细直接开票）
- 实查证据：E1、E2、E3（见 `## 证据`）：
  - `page/sales-settlement-summary` 真返：`settlements` **0**、`allocations` **0**、`orders` **31,734**（明细 `orderLines` 29,701）、`legacySettlements` **2**（`legacySettlementLines` 16）、`billLines` **102,699**、`paymentRows` **8,531**、`receipts` **1,601**、`receiptHonours` **457**、legalEntityName 张家港旭德铝制品有限公司
  - `page/settlement-sources` 8 类来源（E2）：有真行的 5 类——`receipt` 采购实收 9,804 行（老库 clrkdnr，扣掉 4 张实退）、`delivery` 销售交付 **55,007** 行（新库 delivery_line）、`subcontract` 委外回收 1,985 行（老库 outDoRkdCata，`missing: unitPrice, uom`）、`sales_return` 销售退货 **2,062** 行（`missing: taxRate`）、`purchase_return` 采购实退 4 行；无承载 3 类——`transport`（运输结算：`yfwlztz 77 行是金额调整，无运单/承运方/里程`）、`allowance`（折让：无审批表）、`financial_adjustment`（财务差异：`czrz 19,124 行是操作日志，不是财务行`）
  - `evidence`：goodsReceipts 4,610 / goodsReceiptLines 9,808 / goodsReceiptLinesPriced **0**、subcontractReceipts 1、deliveries 21,063 / deliveryLines 55,007 / deliveryLinesPriced **45,308**、settlements 0 / allocations 0
  - `historyComplete` **一律 false**：「老库没有『某来源行已结算多少』的回指表、新库 trade_settlement/settlement_allocation 全 0 行，所以可结余量算不出来，页面按『历史全集未采齐』显式阻断，不补 0」
  - DB：`trade_settlement` **0**、`settlement_allocation` **0**、`delivery` 21,063、`delivery_line` 55,007；老库 kind `legacy.full.xsjsdml` **2** / `legacy.full.xsjsdnr` **16**

## ② 页面是否符合该形态
- 页面实际调用的端点：**3 个真请求**：
  - `GET /api/tnet/page/sales-settlement-summary`（`useSalesSettlementSummary`；页头 `<SstRealSummary>` 显示：新结算单 0 张、分摊 0 条、老结算单 2 张（明细 16 行）、订单 31,734（明细 29,701）、账单明细 102,699、付款明细 8,531、回款 1,601、回款承兑 457，并写「本页的结算案例、价税来源与允许决定在现有数据均无记录，本页不展示此类条目」）
  - `GET /api/tnet/page/settlement-sources`（`useSettlementSources` 的 `useSettlementSourceKinds` + `useSettlementSourceRows(kind, 20)`，被 `SourcePreparationPanel`、`SettlementCasePanel` 使用）
  - 页面渲染：`SourcePreparationPanel` 对 5 类真来源渲染真行表（单据号/日期/往来方/物料/数量单位/原单价/税率/金额税额/行版本），对 3 类无承载只显示「现有数据没有承载单据」+ blockedReason + 缺项，不渲染量价表、不补 0（E4）——**这部分是真数据 + 显式阻断，符合要求**
  - 其余办理区（`LegacySalesSettlementWorkspace` 的来源确认、价税容量、接受绑定、释放、折让等 4 个 CasePanel）走 `useWorkspaceState('fin01-sales-settlement-v1')` 本地 state + 本地 `sourceRows`（`delivery_qty`/`delivery_fixed`/`sales_return`/`allowance` 四类代表源、`LOCAL-SOURCE-ROW-01`、`LOCAL-ALLOW-DECISION-026` 等本地合成编号），所有确认/绑定/释放结果只是本地 history，未落库；页面自写「本页只做来源与价税核对，不落结算单、不产生债务」「当前4准确身份，没有独立业务createDraft/publish」
  - 注：页面注释「页面 0 次请求」已过时——实际现已接 3 个端点（F14 2026-12-12 改造）
- 是否符合：**部分符合**——来源 8 类的**读取面真实、阻断面如实**；**办理面仍是本地合成**，且「可结余量」因历史全集缺回指表而显式阻断。
- 若「无数据」：先回答为什么没数据，链路逐层：
  1. 页面 → 已调 settlement-sources，拿到 5 类真行；3 类无承载被如实阻断；
  2. 服务端 → `trade_settlement` / `settlement_allocation` 全 0；无结算确认/绑定/释放写端点（仅读端点 + summary）；
  3. 老库 → 结算单只有 `xsjsdml` 2 张 / `xsjsdnr` 16 行；「现有系统基本不用结算单，靠销售账单明细直接开票」（summary note 原文）；
  4. 关节点 → 老库没有「某来源行已结算多少」的回指表（`historyComplete=false`），可结余量不能算，页面按规则不布 0；
  5. 结论：不是漏接，是**结算单本身在源系统里几乎不存在**（2/31,734 订单）。

## ③ 前序→本节点状态衔接
- 上一节点：FIN-06 期间结账与受控更正（N42，`period-close`）
- 上一节点结束态（状态字段/关联 id）：N42 已查明 22 张期间表 21 张为 0、`accounting_period` 1 占位（2026-12-05 open）、老库 `kjqj` 84 期 jz 全 0、无 close/reopen/correct 写端点；当前业务月 202612 open。期间保护（`period_write_fence_use` 0）尚未运行。
- 本节点能否读到：**部分**——本页读的 `settlement-sources` 不读期间表也不校验期间状态（页面无期间参数）；`settlement-sources` 的 5 类来源行是真实存在的（如交付 55,007 行），说明「有来源可核」；但期间是否 open/closed、期间保护版本对结算动作的约束没有接入本页（页头只显示「读取截至 new Date()」）。前序 FIN 业务单据（销售交付/退货/实收）为真实数据。

## ④ 本节点→后节点结束态
- 下一节点：FIN-02 税票登记与期间审核（N44，路由 `invoicing`）；同菜单 FIN-04 实际收付（N45）、FIN-03 资金与债务核销（N46）、FIN-05 成本核算（N47）、FIN-05 费用报销（N48）
- 本节点办完应产出的可移交状态：按页面 5 步路线——① 核真实履约/商业源（交付/接收/退货/商业差异）；② 对计量与计价（真实数量/金额，固定总额不伪造单价）；③ 核原价税与容量（`source_policy`/`order_terms`/`accepted_quote` 互斥）；④ **确认结算来源**（`confirmSources` 形成真实债务/贷项及逐来源映射）；⑤ 分责交接（开票/收款/核销各自办理）。
- 现在是否有可读结束态：**无**——`trade_settlement` 0、`settlement_allocation` 0；页面所有确认/绑定/释放结果都在本地 `useWorkspaceState` history；下游 FIN-02 开票读不到本页确认的结算/债务行（现有靠账单明细直接开票）。

## ⑤ 定性 + 方案
- 定性：**状态链断**（真源读取面已接且阻断如实；结算单/分摊表 0、确认动作未落库、可结余量因缺回指表显式阻断）
- 方案（只写方案，不改代码、不写库）：
  1. **保留来源真读与阻断**（作用：5 类真行 + 3 类无承载阻断已符合真实口径纪律）：继续用 `settlement-sources`，`historyComplete=false` 的阻断不要绕过。成本 0；验证：8 类来源与端点一致（收 9,804 / 交付 55,007 / 委外 1,985 / 销退 2,062 / 购退 4 / 运输·折让·差异 blocked）。
  2. **补「来源行已结算回指」**（作用：解开可结余量阻断）：现有 `trade_settlement`/`settlement_allocation` 为 0，需要有结算确认写端点（`confirmSources` 落债务/贷项行 + 逐来源映射），且要从老库账单明细（102,699 行）建立已开票/已结算回指或明确「结算单≠开票」的账务口径；否则 `available()` 永远抛「历史全集未采齐」。成本 2–3 人日（含口径）；验证：某来源行确认后 `trade_settlement`/`settlement_allocation` 有行，二次进入该行可结余量减少。
  3. **补 3 类无承载来源的业务表**（作用：运输/折让/财务差异从 blocked 变可办）：`transport` 需运单/承运方/里程/运费金额（现 `yfwlztz` 77 行只是金额调整）；`allowance` 需折让审批表（批准回执/原财务行/原价税快照）；`financial_adjustment` 需财务差异行（现 `czrz` 19,124 行是操作日志）；需业务先定表结构。成本 1–2 人日（+业务口径）；验证：三类从 blocked 变 ready 且能列出真行。
  4. **办理区接写端点**（作用：`confirmSources`/绑定/释放/折让从本地 state 转为落库）：接已有 22 张契约表（`trade_settlement` 等）与期间保护（N42 的 fence）；页面 6 个任务包页签对应动作改调写端点。成本 2–3 人日；验证：确认后生成结算行，开票/核销能读到。
  5. **6 任务包与本地案例隔离**（作用：6 个页签的本地 CasePanel 编号 `LOCAL-*` 仍为主办理面）：接入真端点前标注为对照；完成后清空。成本 0.5 人日；验证：无真数据时只显示来源真行与阻断说明。
- 待用户决策（已登记 Q0，D-50）：
  - 现有系统「基本不用结算单、靠销售账单明细直接开票」——新系统是否仍要建结算单/分摊（`trade_settlement`/`settlement_allocation`），还是沿用账单明细直接开票口径？
  - 老库 2 张结算单（16 行）如何处置（保留/迁移/忽略）。
  - 3 类无承载来源（运输结算、折让、财务差异）用什么表承载，由谁给字段与审批口径。
  - 「已结算回指」以什么为准（结算单/开票/回款）——决定 `historyComplete` 何时可为 true。
  - 确认/复核/绑定/释放岗位与时限；6 个任务包页签是否需要收敛。

## 6. 协同设计思考（Q1–Q4）
> 原则：老库没有协同，但按新系统设计能力，当前任务在链路里是否应走到不同协同步骤？按新系统设计组织现有业务，不机械搬老库数据。
- Q1 本节点是否必须走协同：**是**。依据：① 真实未完成量——31,734 订单 / 102,699 账单明细 / 55,007 交付行 / 5 类真实来源行待核，新结算单 0（源系统仅 2 张）说明大量结算/价税核对目前靠线下；② 天然跨岗：页面 5 步路线写明「业务确认岗 → 结算会计」「核原价税与容量：结算与商业责任岗」「获权结算会计 / 必要复核岗」「开票、收款、核销各自分责办理」，还专设「折让批准子任务」「接受价税容量绑定」「原分配有界释放」——每步换人与独立批准；③ 现有表表达不了：`trade_settlement`/`settlement_allocation` 0 行、无审批/待办字段、`historyComplete=false` 没有「已结多少」的回指。
- Q2 若需要，协同怎么建模：
  - 发起：业务确认岗（交付/退货/实收/商业差异）→ 结算会计；
  - 承接：结算会计（核来源与价税）、商业责任岗（价税与容量核对）、必要复核岗（确认来源复核）、折让批准岗（额度批准）；
  - 前置：真实履约/商业源行版本（5 类真行或 3 类 blocked 解除后）、原价税快照（`source_policy`/`order_terms`/`accepted_quote` 互斥）、有效期间（N42 fence）；
  - 时限：**无真源不编**（页面未给任何时效），登记 D-50；
  - 证据：确认来源记录（`confirmSources` 结果 + 来源映射）、复核记录、折让批准回执（`approvedReceiptId`/`originalLine`/`originalPriceSnapshot`/`approvalPolicy`）；
  - 关闭：一次确认形成债务/贷项即闭环；缺价/来源变更/期间关闭则不能确认，保留原输入待处理。
- Q3 与协同 / 交接 / 消息 / 待办的关系：
  - 待办：结算会计的待核来源行、复核岗的待复核确认、商业责任岗的缺价/容量核实、折让批准岗的待批；
  - 协同：确认来源的「复核-批准」、折让独立批准、价税容量绑定与释放的授权；
  - 交接：确认后 → 开票（FIN-02）/收款（FIN-04）/核销（FIN-03）/成本（FIN-05）；
  - 消息：来源缺价/缺税/来源变更通知业务岗；期间关闭阻止确认的通知；
  - 边界：本页只做来源与价税核对，**不落结算单、不产生债务按现页自述**（若业务决定改口径则另说）；不替代开票/收付款/核销；客户原有资金是独立参考，不自动匹配。
- Q4 与腾讯 IM 群关系：建议**仅推通知**到财务结算群/业务确认岗群（如「本月有 N 条来源缺价」「期间已关、不能确认」），不在群内确认/批准；群内可认领来源行，**不需要回执**（完成凭据是确认/复核记录）。页面无 IM 代码（仅 `AiWorkspaceReview` 辅助核对，不落库）。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**（办理/台账型——必须列出 8 类来源行供选择与核对；`SourcePreparationPanel` 已有真行表）
- 实际是否有数据列表：**部分有（真）**——`settlement-sources` 的 5 类来源渲染真行（每类取前 20 行，附 total、单位/往来方来源说明、「已结算历史无回指表→不给可结余量」提示）；3 类无承载只显示阻断卡；`SettlementCasePanel` 与其余任务包使用本地合成行（`LOCAL-SOURCE-ROW-01` 等）作对照
- 列表入口/位置：`SalesSettlementWorkspace` 顶部 6 个 `settlement-package-tabs` 任务包页签 → 内部 4 个 `settlement-tabs`（来源与确认 / 接受价税容量绑定 / 原分配有界释放 / 折让批准子任务）→ `SourcePreparationPanel` 的 `KindCard` 逐类列表（`source-kind-<kind>` / `source-blocked-<kind>`）
- 数据来源端点：
  - 页面实际调用：`GET /api/tnet/page/sales-settlement-summary`、`GET /api/tnet/page/settlement-sources`、`GET /api/tnet/page/settlement-sources?kind=<k>&limit=20`（行）
  - 无结算确认/绑定/释放/折让写端点（服务端仅上述读端点）
- 真实数据探查（E1–E4）：
  - `sales-settlement-summary`：settlements 0 / allocations 0 / orders 31,734 / orderLines 29,701 / legacySettlements 2 / legacySettlementLines 16 / billLines 102,699 / paymentRows 8,531 / receipts 1,601 / receiptHonours 457
  - `settlement-sources` kinds：receipt 9,804 ready；subcontract 1,985 ready（缺 unitPrice/uom）；delivery 55,007 ready；sales_return 2,062 ready（缺 taxRate）；purchase_return 4 ready；transport blocked（yfwlztz 77 行是金额调整）；allowance blocked（无审批表）；financial_adjustment blocked（czrz 19,124 行是操作日志）；`historyComplete: false`
  - evidence：goodsReceiptLines 9,808 / priced 0；deliveryLines 55,007 / priced 45,308；deliveries 21,063；settlements 0
  - DB：trade_settlement 0、settlement_allocation 0、delivery 21,063、delivery_line 55,007；老库 xsjsdml 2 / xsjsdnr 16
- 是否有行内点选/详情入口：有（`sourceRows` 代表源选择/搜索 `settlement-source-search`、来源行点击、详情面板 `settlement-detail`、`CasePanel`）；真行表按类显示（前 20 行）
- 若「应有而无」或「有端面无数据」：本页不是无数据——5 类真来源在；缺的是**结算确认写端点 + 已结算回指 + 3 类承载表**，方案见 `⑤` 第 2–4 步。3 类 blocked 已按规则显示「无承载单据」不补 0。

## 证据
```text
$ grep -n "'/page/sales-settlement'" -A 3 client/renderer/src/routes/domains.tsx
1024:    path: '/page/sales-settlement',
1025:    title: '销售结算与来源',
1026:    render: () => <SalesSettlementWorkspace />,

$ grep -rn "fetch(\|api/tnet" client/renderer/src/pages/d/salesSettlementVisual
useSettlementSources.ts:82 const BASE='/api/tnet/page/settlement-sources'；useSalesSettlementSummary.ts:47 fetch('/api/tnet/page/sales-settlement-summary')
页头： «新结算单与老结算单都几乎没有，现有系统靠销售账单明细直接开票；本页的结算案例、价税来源与允许决定在现有数据均无记录，本页不展示此类条目。»
SourcePreparationPanel：KindCard 对 ready 渲染真行表（前 20 行），对 blocked 显示 blockedReason + 缺项 + «不渲染量价表，不补 0，不造样例行。»

$ curl -s "http://localhost:8080/api/tnet/page/sales-settlement-summary"
summary {"settlements":0,"allocations":0,"orders":31734,"orderLines":29701,"legacySettlements":2,"legacySettlementLines":16,"billLines":102699,"paymentRows":8531,"receipts":1601,"receiptHonours":457,"legalEntityName":"张家港旭德铝制品有限公司"}
note 新结算表 trade_settlement / settlement_allocation 都是 0 行；现有系统的销售结算单也只有 2 张（明细 16 行）——现有系统基本不用结算单，靠销售账单明细直接开票…

$ curl -s "http://localhost:8080/api/tnet/page/settlement-sources"
kinds(8): receipt 采购实收 payable legacy ready total 9804 | subcontract 委外回收 payable legacy ready 1985 missing [unitPrice,uom] | transport blocked total 0（yfwlztz 77 行是金额调整，xsfhdml 无运费金额）| delivery 销售交付 receivable new ready 55007 | sales_return 销售退货 receivable legacy ready 2062 missing [taxRate] | purchase_return 采购实退 payable legacy ready 4 | allowance blocked（yfwlztz 77 行无审批回执）| financial_adjustment blocked（czrz 19,124 行是操作日志）
evidence {"goodsReceipts":4610,"goodsReceiptLines":9808,"goodsReceiptLinesPriced":0,"subcontractReceipts":1,"deliveries":21063,"deliveryLines":55007,"deliveryLinesPriced":45308,"settlements":0,"allocations":0}
historyComplete false
note 8 类来源逐类对现有数据：5 类有真行、3 类无承载表。已结算历史…没有回指表、新库 trade_settlement/settlement_allocation 全 0 行，所以 historyComplete 一律 false —— 可结余量算不出来，页面按"历史全集未采齐"显式阻断，不补 0。

$ psql ... -Atc "select 'trade_settlement',count(*) ...'"
trade_settlement|0  settlement_allocation|0  delivery|21063  delivery_line|55007
$ psql ... -Atc "select kind,count(*) from records_data where kind ilike '%settle%' or kind ilike '%jsd%'"
legacy.full.xsjsdnr|16  legacy.full.xsjsdml|2
```

> 纪律：**红线——不准改动代码，只能写文档**（只读探针，不改源码、不写库）；每个数字可复核；没查到的写「未核实 + 核实命令」。

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：结算只以可核来源（销售/服务/运输/折让/财务差异）确认，价税可对账。
- **为什么这样设计**：来源唯一、逐来源映射、无承载来源显式阻断不伪造（11 §2）。
- **对业务的强化与提升**：5 类真行可读；可结余量阻断原因明确（缺回指表）。
- **边界与约束**：`trade_settlement`/`settlement_allocation` 0；无承载的运输/折让/财务差异保持 blocked。
- **旧系统痛点 → 本设计回应**：老库有 5 类真来源行（收货 9,804 / 交付 55,007 / 委外 1,985 / 销退 2,062 / 购退 4）却靠线下核对，新表 `trade_settlement`/`settlement_allocation` 0；新设计把「来源确认→债务行→分摊」与开票分离，缺回指表显式阻断而非绕过。
- **设计依据**：`11-财务资金成本业务费与套保岗位.md` §2；`115-U21` 结算价税契约。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`GET page/settlementSources` 5 类真行（`page/sales-settlement-summary` settlements 0/orders 31,734/legacySettlements 2(16)/billLines 102,699/receipts 1,601）；`trade_settlement` 0、`settlement_allocation` 0；3 类无承载阻断。
- **审查结论与补强**：方案成立。补强：先补来源行已结算回指解除可结余量阻断；3 类无承载来源业务确认后建表，不得估算补齐。
- **Q0 建议 ★最佳复核**：D-50 维持 ★A（按真实来源建 confirmSources 写端点与逐来源映射，3 类来源业务给表，本地 CasePanel 隔离）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 22px / 字号 27px / 行高 1.9；surface 10 块、说明 19 处、无 fetch。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：本页不是无数据——5 类真来源在；缺的是结算确认写端点 + 已结算回指 + 3 类承载表，方案见 ⑤ 第 2–4 步。3 类 blocked 已按规则显示「无承载单据」不（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：有页签/步骤块但无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：前置 FIN-06 期间结账与受控更正（N42）；后置 FIN-02 税票登记与期间审核（N44，路由 invoicing）；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：保留 5 类真源；补结算确认写端点/已结算回指/3 类承载表；顶部「发货/对账 → 结算确认 → 价税 → 开票」节点条；10 surface 合为左来源右确认两栏。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 3 批已出）**：`04-执行记录/线框图-N43-结算来源与价税确认-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

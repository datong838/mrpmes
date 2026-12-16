task: N64
# MGT-03 价格敞口套保与资金计划 研究报告

- 检查项：N64（菜单17 / 来源：§7.1 菜单17·报表与经营）
- 左侧菜单：菜单17 · 报表与经营（路由：`price-risk-plan`）
- 页段：MGT-03 ｜ 顶部业务链归属：improvement（链顺序 MGT-01 → MGT-03 → MGT-02，本节点居中）
- 前置节点 / 后置节点：链上前序 MGT-01 经营指标与风险解释（N62 `management-overview`，其 risk 指标为 `unknown` 待核）；菜单前序 N63 MGT-02 跨部门决策与改进闭环；后置菜单卡 N65
- 检查日期：2026-12-15
- 形态预判（开工备案）：偏「协同/待办型（经营风险五步办理工作区：价格观察核准 → 敞口分析发布 → 已发生成交登记 → 独立成交核准 → 多腿匹配，资金计划段只读接力）」；只读探针清单：① `/page/price-risk-plan` 路由渲染组件与 `/finance/price-risk` 旧 H 页；② 前端请求清单（是否只有 `price-master-summary`）；③ `market_price_*` / `commodity_trade` / `trade_settlement` / `settlement_allocation` / `exposure_*` 7 表 / `fund_plan*` 8 表 / `price_rule_revision` / `position` 行数；④ `records_data` 老库 kind（`cjAlPrice` 等）；⑤ 相关端点实返：`priceRiskPlan`、`priceRiskPlan/plan`、`futures-book-reality`、`exposure`/`aluminium-exposure`、`hedgeClosing`、`aluminiumPrice`、`fundPlanCompare`、`fundPlan/preview`、`fund-plan-preview-reality`、`finance-reality-summary`、`management-overview-reality`；⑥ 服务层 5 个风险命令 + 14 个资金计划命令 handler 是否注册到 HTTP。成本：1 张卡、一次只读探查、1 份报告（约 10 分钟只读，不改码不写库）。

## 0. 形态判定
- 形态：协同/待办型（兼看板/统计型：风险工作区顶部「当前待办」5 项 + 5 个页签办理）
- 判断依据：本页按 5 个动作（`price.approveObservation` 核准市场观察 / `exposure.publishSnapshot` 发布敞口分析 / `hedge.recordTrade` 登记已发生成交 / `hedge.approveTrade` 独立成交核准 / `hedge.allocateCloseLegs` 多腿匹配）分工到 4 个岗位（获权成交记录岗 / 价格·风险独立复核岗 / 获权敞口·逐腿核对岗 / 经营摘要阅读岗），资金计划段只读接力到 `#payments`；页面明确「登记与核准只是风险台账动作，不等于下单、成交或付款」「措施完成≠独立验证」「缺项不补零」「不相容组不抵消」，是典型跨岗协同工作区。

## ① 有没有数据表/数据
- 结论：**新流程 21 张相关业务表几乎全 0**：`commodity_trade` 仅 1 行 `LEGACY_DEFAULT_commodity_trade`（lots=0、trade_price=0、status=draft）；`price_rule_revision` 1 行（piece/CNY，字段基本空，迁移占位）；其余全部 0；`position` 81 行是**人事岗位主档**（code/revision_no/department_id/base_salary），不是期货持仓。老库只有铝价与价格主数据，**没有任何持仓/套保/资金计划台账**。
- 实查证据：E1、E2、E3、E4（见 `## 证据`）：
  - 新表行数（`information_schema` 确认真实表名，逐表 count）：`market_price_observation` 0、`market_price_series` 0、`commodity_trade` 1（LEGACY 占位）、`trade_settlement` 0、`settlement_allocation` 0、`exposure_snapshot`/`exposure_snapshot_context`/`exposure_snapshot_root`/`exposure_source`/`exposure_economic_source`/`exposure_coverage_view`/`exposure_match_allocation` 7 表全 0、`fund_plan`/`fund_plan_line`/`fund_plan_allocation`/`fund_plan_source`/`fund_plan_revision`/`fund_plan_publication_event`/`fund_plan_control` 及另 1 张 fund_plan_line_* 全 0、`price_rule_revision` 1、`position` 81（HR 岗位）。
  - 老库 `records_data`：`legacy.full.cjAlPrice` **2,931 行**（2016-01-04 ~ 2026-08-07；平台 0 有 2,057、平台 1 有 241、平台 2 有 633；最新 2026-08-07 top 23,990 / down 23,970）；`legacy.full.sailprice` 74；`legacy.full.temp_pmPrice` 3,036、`temp_pmPricePass` 15,933（与 `price-master-summary` 一致）。`records_data` 中无 `%hedge%` / `%futures%` / `%fundPlan%` / `%riskPlan%` 业务 kind（仅 `legacy.schema.futureSpotBalance` 等 3 个 schema 探针各 1 行；`futureDetails` / `futureReport` 为 schema 探针，0 业务行）。
  - 端点自述（E3）：`futures-book-reality` summary `trades 1 / validTrades 0 / settlements 0 / allocations 0`、`available=false`；`exposure` total 2,931、summary `totalExposure 0 / highCount 2 / mediumCount 18 / maxAbsExposure 40 / positionMissing true`，note「futureDetails/futureReport 均 0 行，无持仓数据；exposure 按 top-down 价差体现，positionTons 恒 0」；`fund-plan-preview-reality` `plans 0 / allocations 0 / payments 0 / ledgerRows 844 / ledgerCustomers 136 / ledgerTotal 63731776`；`finance-reality-summary` `fundPlans 0 / fundPlanLines 0 / cashMovements 0 / payments 0`。

## ② 页面是否符合该形态
- 页面实际调用的端点：`routes/domains.tsx` `/page/price-risk-plan` → `PriceRiskPlanWorkspace`（视觉稿移植）；组件**唯一真请求**是 `usePriceMasterSummary()` → `GET /api/tnet/page/price-master-summary`（实返 productPrice 3,036 / approvedPrice 15,933 / salePrice 74），`PrRealSummary` 显示这句真口径并注「价格风险与套保方案为本地对照，不是真实价格承诺」。主区（待办 5 项、价格观察 OBS-20261023 区间 20,400–20,600、三笔成交 OPEN-A/OPEN-B/CLOSE-A、7 只·5 手、资金计划 FUND-PLAN-EXISTING 第 6 版 4,040 元、敞口三案例 100/0/120 吨、匹配 2+1 手）全部来自本地 `riskFixtures.ts` + `riskModel.ts` reducer，`identities.ts` 5 个命令号为本地 `UNIT515-*`/`AV458-*`；`SalesPurchaseCompare.tsx` 顶部 `ROWS=[]` 整块空态（注释：F19 已撤原 C1–C5 编造报价，无真源不造样例行，且组件 0 fetch）。
- 是否符合：**部分符合（有端面错位）**：页面形态（五段协同 + 资金只读接力 + 例外 6 条 + 空态不补零）符合设计；但页面**只接了通用的价格主数据汇总**，没有接本页真正的价格风险/敞口/套保/资金计划端点——而这些端点服务端**已经存在**：
  - `GET /api/tnet/page/priceRiskPlan`（读 `cjAlPrice` 2,931 行算出 30 天 `avgPrice/marketPrice/exposure`，quantity 恒 0；note 自述无持仓、exposure 用 top-down 价差表达）；
  - `GET /api/tnet/page/priceRiskPlan/plan`（返回 3 档 `PLAN-30/60/90` plannedAmount 32,874,135.9 = stockTons 1,371.47 × 23,970，basis `priceDate 2026-08-07`；无 POST，实测 POST 返回 405）；
  - `GET /api/tnet/page/hedgeClosing`（铝价 + `closings[]` 空，note 无期货持仓与套保台账）+ `POST /api/tnet/page/hedgeClosing/submit`（**真写端点**：校验 priceDate 必须在 `cjAlPrice` 存在、price>0、qtyTon>0，幂等按 closingNo 查重，落 `records_data kind=hedgeClosing`；当前 0 行，页面未接）；
  - `GET /api/tnet/exposure`（= `aluminium-exposure`，路由别名，见 N62 同款口径）；
  - `GET /api/tnet/page/aluminiumPrice`（2,931 天、3 平台汇总、latestTwo 2026-08-07）；
  - `GET /api/tnet/page/fundPlanCompare`（老库 `yfkqcye` 90 行但 `wjsye` 全 0/`ykpje` 全空，`dataCaveat` 指真余额在 `temp_yfkqc` 844 行/136 户/63,731,775.92，与 `fund-plan-preview-reality` 的 ledgerTotal 63,731,776 吻合）；
  - `GET /api/tnet/fundPlan/preview?period=2026-12`（openingPayable 9,330,880.44，plannedIn/Out 0，source 资金流水+应付余额账本）；
  - `GET /api/tnet/page/finance-reality-summary`（fund_plan 等 0）；
  - 旧 H 页 `PriceRiskPlanPage`（`/finance/price-risk`，domains.tsx L623）调 `GET /api/tnet/page/priceRiskPlan` 与 `/plan`、`POST /api/tnet/page/priceRiskPlan/plan`（**服务端只有 GET，POST 405**）；视觉稿页 `/page/price-risk-plan` 因 `DOMAIN_ROUTES` 命中，取代旧 H 页。
  - 服务层还有 5 个风险命令 handler（`price.approveObservation`、`exposure.publishSnapshot`、`hedge.recordTrade`、`hedge.approveTrade`、`hedge.allocateCloseLegs`）与 14 个资金计划命令 handler（createDraft / reviseDraft / submit / withdrawSubmission / approve / returnForRevision / forkRevision / revokeUnpublishedApproval / publish / cancelDraft / close / reopenRemaining / matchActual / reverseMatch），均自带单测，但 **`index.ts` 未 import/注册任何一个**（只有 `price-master-summary` 与 `fund-plan-preview-reality` 被挂）。
- 若「无数据」：为什么没数据（链路）：页面 → 唯一真请求 `price-master-summary`（产品价/审价价/销售价三张老表）→ 与价格风险/套保/资金计划无关；真正承载本页的五类表（`market_price_observation/series`、`exposure_*`、`commodity_trade/trade_settlement/settlement_allocation`、`fund_plan*`、`price_rule_revision` 有效行）**全 0**（commodity_trade 仅 LEGACY 占位）；老库也无持仓/套保/资金计划表（`futureDetails/futureReport/futureSpotBalance` 仅 schema 探针）；写命令未注册 HTTP，页面用本地 reducer 代替，所以无真实办结态。**注意资金计划段本身文案标注为「本地对照业务数据」（FUND-PLAN-EXISTING 第 6 版 4,040 元、PRK-2026-EX-02），与库内 fund_plan 0 行不一致，属仍需下架的写死样例文案。**

## ③ 前序→本节点状态衔接
- 上一节点：链上前序 MGT-01 经营指标与风险解释（N62 `management-overview`，唯一真请求 `page/management-overview-reality`）；其风险指标 `risk` 为 `unknown 待核`（「库内没有风险台账（risk 相关表 0 行），风险规模无来源」），与本草查到的 `exposure_*` 全 0 / `commodity_trade` 0 有效行一致。
- 上一节点结束态（状态字段/关联 id）：MGT-01 9 项指标 facts（known 3 / zero 5 / unknown 1），无写动作；上游菜单16 N60 规则 0、N61 更正 14 表 0、菜单15 N59 终端 6 表 0。本页在链上应在 MGT-01 之后、MGT-02 之前（MGT-01 报表 → MGT-03 风险工作区 → MGT-02 改进闭环）。
- 本节点能否读到：**能读到**真实铝价 2,931 天（`cjAlPrice`，最新 2026-08-07）、价格主数据 3 类（3,036/15,933/74）、老库资金流水/余额（844 行/136 户/6,373.18 万）口径与空态摘要；**读不到**任何持仓、风险台账、敞口快照、套保成交、资金计划记录（全部 0）；证据 E1/E3/E4/E5。

## ④ 本节点→后节点结束态
- 下一节点：菜单下一卡 N65（菜单17 末卡）；链上后序 MGT-02 跨部门决策与改进闭环（N63，已先于本卡完成调研）。
- 本节点办完应产出的可移交状态：核准的价格观察（`market_price_observation`/`market_price_series` 修订）、敞口分析快照（`exposure_snapshot` + `snapshot_context`/`snapshot_root`/`source`/`economic_source`/`coverage_view`/`match_allocation`）、已发生成交登记与独立核准（`commodity_trade` 有效行 + 批准原件）、逐腿匹配与已实现损益（`exposure_match_allocation`）、资金计划版本/发布/实际匹配（`fund_plan*` 14 表 + 已批准预测行与真实收付）。唯一已存在的真写端点是 `POST page/hedgeClosing/submit`（kind `hedgeClosing`，校验行情日期存在）。
- 现在是否有可读结束态：**无**——21 表里只有 1 行 LEGACY 占位与 1 行 price_rule_revision 占位；`hedgeClosing` kind 0 行；资金计划 0；页面 5 个动作全部在本地 reducer 内生成「记录」并回显，不落库；证据 E1/E3/E5。

## ⑤ 定性 + 方案
- 定性：**状态链断**（亦有「有端面错位」：页面只接通用价格主数据，真端点 `priceRiskPlan`/`plan`/`hedgeClosing`/`exposure`/`fundPlanCompare`/`fundPlan/preview` 均在但未接；服务层 19 个命令 handler 未注册 HTTP；核心 21 表全 0）
- 方案：
  1. **页头改接真口径**：把 `PrRealSummary` 从通用 `price-master-summary` 扩为本页真源摘要（铝价 2,931 天/最新 2026-08-07 23,990·23,970；有效期货成交 0；敞口快照 0；资金计划 0），可复用已存在端点 `aluminiumPrice` + `futures-book-reality` + `exposure` + `fund-plan-preview-reality`（均为 GET、零成本）。
  2. **下架写死的合成文案/案例**：`riskFixtures.ts` 中 OBS-20261023（20,400/20,500/20,600）、OPEN-A/OPEN-B/CLOSE-A 成交、FUND-PLAN-EXISTING 第 6 版 4,040 元、PRK-2026-EX-02 对照、三案例 100/0/120 吨都是本地样本；按纪律 4/B 类改为「无真源时只显示空态/诊断预览、不上屏样例数值」，保留办理骨架与例外 6 条。
  3. **接/建端点**：先把已有 GET（`priceRiskPlan`、`priceRiskPlan/plan`、`hedgeClosing`、`exposure`、`fundPlanCompare`、`fundPlan/preview`）接为只读真底；写动作按五步各建/注册命令路由（`price.approveObservation` / `exposure.publishSnapshot` / `hedge.recordTrade` / `hedge.approveTrade` / `hedge.allocateCloseLegs` + fundPlan 14 命令）——服务层 handler 与单测已就绪，缺的是 `index.ts` 路由挂载与入参/幂等/版本 CAS 对接；`hedgeClosing/submit` 已有真写可直接接（注意它是老库口径的「自建平仓记录」，与 `hedge.allocateCloseLegs` 新链去重二选一）。
  4. **先补真源再放行分析**：`market_price_observation` 0 行 → 价格观察须由 `cjAlPrice`（或获准行情来源）派生/录入并带版本；`commodity_trade` 须有真实经纪原件才能登记；基金 `fund_plan` 0 行前资金计划段保持只读接力 `#payments`（不新增写动作）；`priceRiskPlan/plan` 的 30/60/90 档金额为「库存量×最新价」，需先确认口径再暴露给页面。
  5. **修正 plan 口径风险（只写文档，不改码）**：`priceRiskPlan/plan` 用 `sum(wlGyStore.quantity)/1000 = 1,371.47` 当「在制结存（吨）」——`wlGyStore` 7867 行 quantity 合计 1,371,474 是件/支计量（样本 102 支、`:XD-01-0444`），除以 1000 当吨无字段依据；且 `priceDate 2026-08-07` 距今 4 个月、`plannedDate` 用当前日期 `new Date()` 加 30/60/90 天（2027-01-14/02-13/03-15）与价格日期不一致；建议由业务确认库存吨口径与「计划起算日」来源后再接。
  6. **验证**：任一条风险命令经 HTTP 落库 1 行（如 `commodity_trade` 由 1 LEGACY 变 2、有效行 1）→ `futures-book-reality.available` 由 false 变 true、`exposure`/`priceRiskPlan` 能读到真实对象；研究阶段只写文档。成本：页头接已有 GET + 下架样例 ≈ 0.5 人日；注册 5 风险命令 + 14 资金命令 HTTP 路由并接幂等/CAS ≈ 3–4 人日；补行情/成交/计划真源由业务另行排期。
- 待用户决策：D-71（已同步登记 `Q0-待用户决策.md`）：铝价/行情观察是直接读老库 `cjAlPrice` 2,931 天还是另建 `market_price_observation`/`market_price_series`（现 0 行）并由价格核准岗发布；期货成交原件从哪来（`commodity_trade` 只有 LEGACY 占位，`hedgeClosing/submit` 是自建平仓记录）；`priceRiskPlan/plan` 的 `stockTons = wlGyStore.quantity/1000` 口径是否成立（件/支→吨无依据）以及 30/60/90 档计划起算日与价格日期（2026-08-07 已 4 个月未更新）如何处理；资金计划段 `FUND-PLAN-EXISTING`/`PRK-2026-EX-02` 写死样例与 `fund_plan` 0 行如何处置；5 风险命令 + 14 资金命令 handler 是否注册 HTTP、与 `hedgeClosing` 旧 kind 的先后；`/finance/price-risk`（旧 H 页）与 `/page/price-risk-plan`（视觉稿）是否收敛。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是**。依据：五项任务分属 4 个岗位且效力互不替代（页面原文：「市场观察、风险分析、真实成交、逐腿损益、资金预测分别保留原依据与办理结果」「登记与核准只是风险台账动作，不等于已下单、已成交或已付款」「措施完成≠独立验证」「缺项不补零」「不相容组不抵消」「预测≠到账」）；单表无法承载「原观察核准 → 完整来源双截止敞口发布 → 原始经纪成交登记 → 独立复核人核准 → 双边余量匹配 → 资金计划只读接力」的多岗独立批准链。
- Q2 若需要，协同怎么建模：发起＝价格核准岗核准原观察（来源/交易日历/区间/币种单位，只供分析不改成交结算价）；敞口分析岗按发生截止+知识截止发布完整分析（缺源只预览、不补零）；承接＝成交记录岗按受控经纪原件登记已发生成交（同源同号防重、同号异义拒绝），再由**独立**风险复核岗核准（须与原登记人不同自然人，只对应原成交/合约/归属/风险报告/保证金证据）；逐腿核对岗按开仓腿与平仓腿双边余量匹配（旧匹配与反向占用原腿预算，收益保留符号、费用按原政策分摊）；后置＝资金岗原计划生命周期、来源匹配与真实收付；前置＝真实行情原件、经纪原件、冻结合约修订、已批准资金计划原件；时限＝固定截点 2026-10-26 9 时（工厂时区）、独立批准窗口另核，**无真源不编期限**；证据＝原命令 `UNIT515-*`/`AV458-*` 本地对照号不可作真回执，真回执须由已注册命令签发；关闭＝本页无「付款/充值/下单」按钮，资金交 `#payments`，采购/生产/结算各自按原来源办理。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本页即协同待办工作区（`RiskTodo` 当前 5 项：市场观察/敞口分析/成交登记/独立核准/多腿匹配 + 资金计划核对）；交接＝经营风险岗→资金岗（`#payments` 只读入口，不自动转交）、→采购/生产/结算各自来源、→经营总览 `#management-overview`（风险指标手动选）；消息只作通知，不得替代独立批准/原件核对；`SALES` 采销对比块无真源保持空态、只读不改价。
- Q4 与腾讯 IM 群关系：**可推经营风险/财务群**（价格观察待核准、敞口分析发布、成交待独立核准、逐腿匹配差异、资金计划预测待匹配）；独立核准、缺源阻断、双截止与不相容组边界须留系统回执，群里一句话不代批准；当前页面/服务端未接 IM 路由，如需推送单独立项。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**——协同/待办型：应有「当前待办」列表（5 项：对象/依据、数量读数金额、责任岗、状态）、价格观察列表（日期/区间/均价/核准状态）、敞口快照列表（双截止/风险组/吨数）、成交与核准列表（合约/方向/手数/价/状态）、逐腿匹配列表（原腿余量/本次匹配/已实现损益）、资金计划预测行列表（并列来源/金额/比较额度）及历史办理记录。
- 实际是否有数据列表：**无真实列表**——上述业务表全部 0（`commodity_trade` 仅 1 行 LEGACY；`position` 81 行是 HR 岗位非持仓）；页面「当前待办」5 行来自本地 `riskTodoMeta`（编号空、数量金额写「待核/未取得」）、价格观察/成交/匹配/资金计划数值来自 `riskFixtures.ts` 本地常量；`SalesPurchaseCompare` 表体 `ROWS=[]` 空态；`PrRealSummary` 仅一行真口径文本（产品价/审价价/销售价）。
- 列表入口/位置：`PrRealSummary`（真口径条）；`RiskTodo`（当前待办 5 项）；5 页签（价格/敞口/成交登记/独立核准/多腿匹配/资金接力）；`RiskExceptions` 例外 6 条；`RiskHistory` 本地办理历史；`SalesPurchaseCompare`（采销对比空态，无 fetch）。
- 数据来源端点：页面实际调用 `GET /api/tnet/page/price-master-summary`（唯一真请求）；**已有未接**：`GET /api/tnet/page/priceRiskPlan`、`GET /api/tnet/page/priceRiskPlan/plan`、`GET /api/tnet/page/hedgeClosing`、`POST /api/tnet/page/hedgeClosing/submit`、`GET /api/tnet/exposure`（`aluminium-exposure`）、`GET /api/tnet/page/aluminiumPrice`、`GET /api/tnet/page/futures-book-reality`、`GET /api/tnet/page/fundPlanCompare`、`GET /api/tnet/fundPlan/preview`、`GET /api/tnet/page/fund-plan-preview-reality`、`GET /api/tnet/page/finance-reality-summary`；**服务层有 handler 但 HTTP 未注册**：`price.approveObservation`、`exposure.publishSnapshot`、`hedge.recordTrade`、`hedge.approveTrade`、`hedge.allocateCloseLegs`（5 个）与 `fundPlan.*` 14 个（createDraft/reviseDraft/submit/withdrawSubmission/approve/returnForRevision/forkRevision/revokeUnpublishedApproval/publish/cancelDraft/close/reopenRemaining/matchActual/reverseMatch）。
- 真实数据探查（E1/E2/E3/E4）：上述 21 表行数（1/1/81 其余全 0）；`cjAlPrice` 2,931 行 2016-01-04~2026-08-07 最新 23,990/23,970；`wlGyStore` 7,867 行 quantity 合计 1,371,474（÷1000 = 1,371.47 被当库存吨）；`sailprice` 74、`temp_pmPrice` 3,036、`temp_pmPricePass` 15,933；`hedgeClosing` kind 0；`temp_yfkqc` 余额 63,731,775.92 / 136 户。
- 是否有行内点选/详情入口：**仅本地详情弹层**（「依据与责任详情」/「展开技术核对记录」按钮可点，但对象是 `riskFixtures` 本地原件与 `riskModel` 本地回执；无真实对象可点选，真实列表为空）。
- 若「应有而无」或「有端面无数据」：为什么没数据——① 本页真业务表 21 张全 0（商品交易仅 LEGACY 占位）；② 老库只有铝价，无持仓/套保/资金计划台账；③ 页面只接通用价格主数据，真端点未接；④ 19 个服务层命令 handler 未注册 HTTP，页面用本地 reducer；⑤ 资金计划段写死样例（FUND-PLAN-EXISTING 第 6 版 4,040 元、PRK-2026-EX-02）与库内 0 行冲突。缺口方案（只写文档）：① 页头接已有真口径端点；② 下架本地样例数值与写死计划文案；③ 注册 5+14 个命令路由并接幂等/CAS；④ 先由业务补行情观察/经纪成交/资金计划真源；⑤ 修正 `priceRiskPlan/plan` 吨数口径与计划起算日；⑥ 旧 H 页 `/finance/price-risk` 与视觉稿收敛。

## 证据
```text
$ sed -n '955,962p' client/renderer/src/routes/domains.tsx
  {
    path: '/page/price-risk-plan',
    title: '价格敞口套保与资金计划',
    render: () => <PriceRiskPlanWorkspace />,
  },
$ grep -rn "api/tnet" client/renderer/src/pages/d/priceRiskPlanVisual/ | cut -c1-160
(空 —— 目录内无直接 fetch；唯一真请求在 PriceRiskPlanWorkspace.tsx L4-5 usePriceMasterSummary() → shared/useTodaySummaries → GET /api/tnet/page/price-master-summary)
$ grep -n "api/tnet" client/renderer/src/pages/d/priceRiskPlan/priceRiskPlan.tsx
100: this.http.get<unknown>('/api/tnet/page/priceRiskPlan'
104: this.http.get<unknown>('/api/tnet/page/priceRiskPlan/plan')
119: return await this.http.post<FundingPlanRow>('/api/tnet/page/priceRiskPlan/plan', input);
$ curl -s -m 8 "http://localhost:8080/api/tnet/page/price-master-summary?pageSize=1"
{"summary":{"productPrice":3036,"approvedPrice":15933,"salePrice":74},"note":"库里只有价格主数据（产品价 / 审核通过价 / 销售价），没有「客户报价单」表..."}
$ curl -s -m 8 "http://localhost:8080/api/tnet/page/futures-book-reality"
{"summary":{"trades":1,"validTrades":0,"settlements":0,"allocations":0},"trades":[],"available":false,"reason":"现有数据没有有效期货成交：commodity_trade 共 1 行，其中只有 LEGACY_DEFAULT 占位（0 手 0 价 draft），有效成交 0 笔；trade_settlement 0 行、settlement_allocation 0 行..."}
$ curl -s -m 8 "http://localhost:8080/api/tnet/exposure"
{"items":[...20 行...],"total":2931,"page":1,"pageSize":20,"summary":{"totalExposure":0,"highCount":2,"mediumCount":18,"lowCount":0,"maxAbsExposure":40,"positionMissing":true},"note":"现有数据 futureDetails/futureReport 均 0 行，无持仓数据；exposure 按 top-down 价差体现，positionTons 恒 0"}
$ curl -s -m 8 "http://localhost:8080/api/tnet/page/priceRiskPlan/plan"
{"items":[{"id":"PLAN-30","commodity":"AL","plannedAmount":32874135.9,"plannedDate":"2027-01-14","horizonDays":30,"status":"planned"},...],"total":3,"basis":{"price":23970,"stockTons":1371.47,"priceDate":"2026-08-07"},"note":"金额 = 当前在制结存(吨) × 最新铝价；三档期限是固定 30/60/90 天，可按需改"}
$ curl -s -m 8 -X POST "http://localhost:8080/api/tnet/page/priceRiskPlan/plan" -H 'content-type: application/json' -d '{}'
{"code":"METHOD_NOT_ALLOWED","message":"page:GET page/priceRiskPlan/plan expects GET"}
$ curl -s -m 8 "http://localhost:8080/api/tnet/page/hedgeClosing" | head -c 300
{"prices":[{"date":"2026-08-07","topPrice":23990,"downPrice":23970},...],"closings":[],"_noLegacyPosition":true,"note":"现有数据 futureDetails=0 / futureReport=0，无期货持仓与套保台账；本页只提供铝价与自建平仓记录"}
$ curl -s -m 8 "http://localhost:8080/api/tnet/page/fund-plan-preview-reality"
{"summary":{"plans":0,"allocations":0,"payments":0,"ledgerRows":844,"ledgerCustomers":136,"ledgerTotal":"63731776"}}
$ curl -s -m 8 "http://localhost:8080/api/tnet/page/finance-reality-summary"
{"summary":{"fundPlans":0,"fundPlanLines":0,"cashMovements":0,"payments":0,...,"customers":35,"costCalcs":0,"requisitions":4328,"requisitionLines":9408,...},"note":"资金计划、资金流水、付款、报价、税票、信用政策、应收计息、工资单在本库都没有业务记录（fund_plan / cash_account_movement / payment ... 全 0 行..."}
$ curl -s -m 8 "http://localhost:8080/api/tnet/fundPlan/preview?period=2026-12"
{"period":"2026-12","openingPayable":9330880.44,"plannedIn":0,"plannedOut":0,"netCash":0,"inCount":0,"outCount":0,"closingPayableEstimate":9330880.44,"source":["资金流水","应付余额账本"]}
$ curl -s -m 8 "http://localhost:8080/api/tnet/page/management-overview-reality"
{"risk":{"state":"unknown","value":"待核","unit":"风险吨","note":"库内没有风险台账（risk 相关表 0 行），风险规模无来源。"},...}
$ psql "postgres://mrpmes@127.0.0.1:5432/mes_shard_01" -Atc "select table_name, (xpath('/row/c/text()', query_to_xml(format('select count(*) c from %I', table_name), false, true, '')))[1]::text from information_schema.tables where table_schema='public' and table_name in ('market_price_observation','market_price_series','commodity_trade','trade_settlement','settlement_allocation','exposure_snapshot','exposure_snapshot_context','exposure_snapshot_root','exposure_source','exposure_economic_source','exposure_coverage_view','exposure_match_allocation','fund_plan','fund_plan_line','fund_plan_allocation','fund_plan_source','fund_plan_revision','fund_plan_publication_event','fund_plan_control','price_rule_revision','position') order by 1"
commodity_trade|1
exposure_coverage_view|0
exposure_economic_source|0
exposure_match_allocation|0
exposure_snapshot|0
exposure_snapshot_context|0
exposure_snapshot_root|0
exposure_source|0
fund_plan|0
fund_plan_allocation|0
fund_plan_control|0
fund_plan_line|0
fund_plan_publication_event|0
fund_plan_revision|0
fund_plan_source|0
market_price_observation|0
market_price_series|0
position|81
price_rule_revision|1
settlement_allocation|0
trade_settlement|0
$ psql ... -Atc "select * from commodity_trade"
d319a202-...|11111111-...|1|LEGACY_DEFAULT_commodity_trade|LEGACY_DEFAULT_commodity_trade|2026-12-05|buy|open|0|0.000000|...|0.0000|CNY|0.0000|draft|...
$ psql ... -Atc "select column_name from information_schema.columns where table_name='position' order by ordinal_position" | head -12
id|uuid / tenant_id|uuid / code|varchar / revision_no|integer / name|varchar / department_id|uuid / base_salary|numeric / standard_minutes|integer / status|varchar（岗位主档，非期货持仓）
$ psql ... -Atc "select count(*), min(doc->>'iDate'), max(doc->>'iDate') from records_data where kind='legacy.full.cjAlPrice'"
2931|2016-01-04|2026-08-07
$ psql ... -Atc "select doc->>'iDate' d, doc->>'topPrice' top, doc->>'downPrice' down from records_data where kind='legacy.full.cjAlPrice' order by 1 desc limit 2"
2026-08-07|23990|23970
2026-08-06|23810|23790
$ psql ... -Atc "select count(*), sum(nullif(doc->>'quantity','')::numeric) from records_data where tenant_id='11111111-1111-4111-8111-111111111111' and kind='legacy.full.wlGyStore'"
7867|1371474
$ psql ... -Atc "select doc from records_data where kind='legacy.full.wlGyStore' limit 1"
{"bmdm": "020101", "gydm": "00", "pmno": null, "wlxh": ":XD-01-0444", "_source": "wlGyStore#wlGyStore.csv#1", "quantity": 102}
$ psql ... -Atc "select kind, count(*) from records_data where kind ilike any(array['%price%','%hedge%','%expos%','%fund%','%trade%','%futures%','%position%','%settle%','%risk%','%zj%','%qj%']) group by 1 order by 1"
legacy.full.cjAlPrice|2931
legacy.full.pubStorePosition|43
legacy.full.sailprice|74
legacy.full.temp_pmPrice|3036
legacy.full.temp_pmPricePass|15933
legacy.schema.clzj|1
legacy.schema.futureSpotBalance|1
legacy.schema.outDoCapacityPrice|1
legacy.schema.produceRpCostPrice|1
legacy.schema.pubzjd|1
legacy.schema.sbyzjl|1
legacy.schema.zjlcd|1
$ ls cloud/server/src/exposure cloud/server/src/hedge cloud/server/src/price cloud/server/src/fundPlan
exposure: publishSnapshot
hedge: allocateCloseLegs approveTrade recordTrade
price: approveObservation
fundPlan: approve cancelDraft close createDraft forkRevision matchActual publish reopenRemaining returnForRevision reverseMatch reviseDraft revokeUnpublishedApproval submit withdrawSubmission
$ grep -n "exposure\|hedge\|fundPlan\|approveObservation\|publishSnapshot" cloud/server/src/index.ts
105:import { FUND_PLAN_PREVIEW_PAGES, createFundPlanPreviewHandlers } from './page/fund-plan-preview-reality.page.js';
530: { defs: FUND_PLAN_PREVIEW_PAGES, make: createFundPlanPreviewHandlers },
（仅页面只读端点被注册；5 个风险命令 + 14 个 fundPlan 命令 handler 未被 index.ts 引用）
$ grep -n "const ROWS" client/renderer/src/pages/d/priceRiskPlanVisual/SalesPurchaseCompare.tsx
18: const ROWS: Array<...> = [];（无 fetch，采销对比空态，不造 C1–C5 样例行）
```

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：铝价行情→敞口→套保→资金计划，风险量按真实口径计算。
- **为什么这样设计**：敞口须有行情与订单/库存量支撑，套保腿与交割可追（11 §7 / 套保逐腿契约）。
- **对业务的强化与提升**：铝价 2,931 天等真端点可接；风险计划命令 14 个待接线。
- **边界与约束**：`market_price_observation` 0；`commodity_trade` 1（LEGACY）、`price_rule_revision` 1；合成 OBS-20261023 隔离。
- **旧系统痛点 → 本设计回应**：commodity_trade 1 / price_rule_revision 1 占位、本地 fixture；旧页风险数字合成；新设计先接 4 个真读端点下架 fixture，再注册 5 风险命令 HTTP，修正 plan 吨数/金额口径。
- **设计依据**：`11-财务资金成本业务费与套保岗位.md` §4–§5（成本业务费与套保、数据与风险控制）；`106-U21` 套保逐腿契约；`370–375-U24` 敞口模型。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`aluminiumPrice` 2,931 天；`futures-book-reality`/`exposure`/`fund-plan-preview-reality` 路由存在；`commodity_trade` 1；`priceRiskPlan/plan` 口径风险。
- **审查结论与补强**：方案成立。补强：先接 4 个真读端点下架本地 fixture；再注册 5 风险命令 HTTP；`priceRiskPlan/plan` 吨数/金额口径修正。
- **Q0 建议 ★最佳复核**：D-71 维持 ★A（页头接 aluminiumPrice+futures-book-reality+exposure+fund-plan-preview-reality，接 hedgeClosing/submit 并注册 5 风险命令 HTTP，再补 14 fundPlan 命令）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 24px / 字号 27px / 行高 1.8；surface 13 块、说明 4 处、无 fetch。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：为什么没数据——① 本页真业务表 21 张全 0（商品交易仅 LEGACY 占位）；② 老库只有铝价，无持仓/套保/资金计划台账；③ 页面只接通用价格主数据，真端点未接；④ 19 个（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：有页签/步骤块但无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：链上前序 MGT-01 经营指标与风险解释（N62 management-overview，其 risk 指标为 unknown 待核）；菜单前序 N63 MGT-02 跨部门决策与改进闭环；后置菜单卡 N65；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：页头改接 `priceRiskPlan` 真源（铝价 2,931 天等）；接 4 个真端点；补 21 表业务数据；顶部「价格敞口 → 套保 → 资金计划 → 平仓」节点条；13 surface 合并。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 3 批已出）**：`04-执行记录/线框图-N64-价格敞口套保与资金计划-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

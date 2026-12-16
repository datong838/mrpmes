task: N03
# SAL-02 报价编制与审价 研究报告

- 检查项：N03（菜单02·客户与需求 第2步；来源：§7.1，★已标最大缺口）
- 左侧菜单：2. 客户与需求（路由：`quotation`；菜单页 `/page/quotation` → `QuotationWorkspace`）
- 页段：SAL-02 ｜ 顶部业务链归属：main/sales（SAL-02）
- 前置节点 / 后置节点：前置 SAL-01 客户与需求；后置 SAL-05 客户工程确认 / SAL-03 订单与批次交付
- 检查日期：2026-12-15
- 开工前预判备案：办理/表单型（编制/审价）+ 台账/清单型（报价单列表入口）；重点查页面是否真接报价端点、老库 sailprice 74 行与新表 customer_quote 0 的差异、审价协同链

## 0. 形态判定
- 形态：办理/表单型（主：报价草稿编制 + 同稿独立审价），兼台账/清单型（报价单列表作选对象入口）
- 判断依据：报价是逐单编制、送审、独立批准、发布/采纳的流程型办理；列表只用于选报价单，不是主数据台账。

## ① 有没有数据表/数据
- 结论：**有老库真数据与真查询端点；正式报价表全空**。
- 实查证据（E1–E4）：
  - 老库 `records_data`：`legacy.full.sailprice` 74 行（= 74 条报价明细）、`legacy.full.temp_pmPricePass` 15,933、`legacy.full.temp_pmPrice` 3,036。
  - 正式表：`customer_quote` 0、`customer_quote_line` 0、`customer_quote_revision` 0、`quote_price_component` 0、`quote_acceptance_price_snapshot` 0。
  - 真端点 `GET /api/tnet/quotation?pageSize=200` 实返：total=13（13 张报价单）、items=13、lines=74、customers=11、feeTotal=553.76、auditedLines=72、linesWithRoute=27、linesWithRemark=51、dateRange=2026-01-17 ~ 2026-02-24；`GET /api/tnet/quotation/lines?orderNo=2026020003` 实返 items=1（1 行明细）。
  - 价主数据端点 `GET /api/tnet/page/price-master-summary` 实返 `productPrice=3036 / approvedPrice=15933 / salePrice=74`，note 写明「库里只有价格主数据（产品价/审核通过价/销售价），没有『客户报价单』表；报价单据与其版本链无法复原」。

## ② 页面是否符合该形态
- 菜单路由 `/page/quotation`（domains.tsx:993）渲染 `QuotationWorkspace`：源码实测它只调用 `usePriceMasterBacklog()` → `GET /api/tnet/page/price-master-summary`（usePriceMasterBacklog.ts:22）；`QuotationWorkspace.tsx` 内含本地 `useState` 示例（`rev:7 / 销售 张伟 / 11 月 20 日 09:12`，l.155）与本地批量调价 reducer（l.261），没有调用真报价端点；子工作区 `QuoteDraftWorkspace` / `QuoteReviewWorkspace` 也仅 `useWorkspaceState`（浏览器本地 session，无 fetch）。
- 真正接真端点的报价台账页是另一条路由 `QuotationPage`：`/quotation/ledger`（router.tsx:610），调用 `ENDPOINT='/api/tnet/quotation'`（quotation.tsx:107/202）和 `LINES_ENDPOINT='/api/tnet/quotation/lines'`（:108/233）。
- 是否符合：**不符合（端面错位）**——菜单页不接真报价端点，只展示价主数据摘要与本地样张；真台账在 `/quotation/ledger`，可实出 13 单/74 行（E2）。老库数据可读但没有正式报价单/版本/审价链路（正式表全 0）。

## ③ 前序→本节点状态衔接
- 上一节点：SAL-01 客户与需求。
- 应读到的前序结束态：正式需求号与版本（`formalDemandRef`）/草稿版本/客户与产品、可转量。
- 实际：`demand_request` / `demand_request_revision` / `demand_conversion` 均 0 行（N02 已查实）；本页无来自 SAL-01 的正式需求可读；替代读取的是老库客户订单行聚合同样在 N02（780 组），但报价页没接。
- 断点：无正式需求单 → 报价来源链断；页面只能靠本地样张/价主数据，不能从真实客户需求发起报价。

## ④ 本节点→后节点结束态
- 下一节点：SAL-05 客户工程确认协同 / SAL-03 订单与批次交付（报价发布/客户采纳后才进入订单承诺）。
- 应产出的可移交结束态：报价单号 `quoteId`、版本 `quoteRevisionId`、报价行映射、独立审价批准与发布结果（`QuoteReviewWorkspace` 文案列了 7 项门：同稿版本/全部行与来源、获准原稿内容依据、领域校验、同稿冻结依赖、独立审价申请、同稿独立批准与范围、当前权限政策价格依据）。
- 现在是否有可读结束态：**无**——`customer_quote` / `customer_quote_line` / `customer_quote_revision` 全 0，`QuoteReviewWorkspace` 的「送独立审价/发布获准报价」按钮为禁用且本地状态；后节点读不到报价版本。
- 正常可读的部分：`/api/tnet/quotation` 仅只读老库 sailprice 聚合（13 单/74 行，状态 01 草稿 / 03 已审核），不是新流程的可移交状态。

## ⑤ 定性 + 方案
- 定性：**有端面错位**（真数据与真查询端点在；但菜单页 `/page/quotation` 是本地样张+价主数据摘要，不接真报价端点；真台账藏在 `/quotation/ledger`；正式报价实体与审价流程表全 0、状态链断）。
- 方案：
  1. 先把菜单页接到现有真端点：`/page/quotation` 接 `/api/tnet/quotation`（13 单列表+筛选+分页）与 `/api/tnet/quotation/lines`（单张 74 行明细，含工艺路线 27 行、议价备注 51 行），并保留老库口径说明「sailprice 一行=一条明细，单头字段重复」（成本：前端接线 0.5 人日，不改口径；验证：页面请求命中两端点、列表 13 单/明细 74 行）。
  2. 正式报价链（新表 `customer_quote`/`customer_quote_line`/`customer_quote_revision`）按「编制草稿 → 同稿固定 → 独立审价 → 发布 → 客户采纳/转订单」落库；补齐独立审价与发布门 7 项材料；产出 `quoteId/quoteRevisionId`（成本：另立卡，后端实体+契约+前端联调；验证：三表行数 >0、版本链可读、审价记录可查）。
  3. 本地样张 `QuotationWorkspace` 的 `rev:7 / 销售 张伟 / 11 月 20 日` 等示例不得冒充真报价：接真数据后移除或移出菜单主路径（本阶段只写方案不改代码）。
  4. 审价交接与独立批准纳入协同实体（见 §6），不再只放浏览器本地。
- 待用户决策（汇总至 `Q0-待用户决策.md`）：老库 sailprice 13 单/74 行是否要作为正式报价单补建（版本链无法复原，重建口径需业务定）；报价审价 SLA/时限无真源不编。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是（强协同）**。页面自身写明「编制人不能当批准人」「同稿独立审价」「发布须独立批准」，是 SAL-02 的核心跨岗约束；当前只在本地样张/本地 session 里表达，没有服务端协同/待办表（`customer_quote*` 0、`collaboration%` 0 张）。
- Q2 若需要，协同怎么建模：发起=报价编制岗（保存草稿/修订）；承接=独立审价岗（同稿审价）、发布责任岗、客户采纳/转订单岗；前置=同一固定稿 + 完整来源与政策 + 7 项审价门材料（同稿版本/全部行、内容依据、领域校验、冻结依赖、审价申请、独立批准、当前权限价格依据）；时限=**无真源不编**（待 Q0）；证据=草稿版本/同稿摘要、审价批准记录、发布回执、客户采纳记录；关闭=发布获准报价/客户采纳/转订单完成后关闭（流程状态表 0 行，规则待建）。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本页应产生「交接」（编制→独立审价→发布→订单）与「待办」（待审价/待补齐/待发布）；目前交接只存在本地 `useWorkspaceState`，服务端无协同待办、无消息；真台账端点只读。边界：待办=待审价单、协同=同稿审价与独立批准过程、交接=版本移交、消息=提醒不替代批准。
- Q4 与腾讯 IM 群关系：本页无 IM 群调用；报价送审/审价超时是否推销售/财务/管理群、通知还是群内认领、是否回执，待 Q4 统一设计并写 Q0，不在本页硬编码。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**——应有报价单台账列表（选对象入口：13 张报价单、客户 11 个、状态草稿/已审核）和单张报价明细表（74 行）；另外应有编制草稿/待审价待办列表（新系统应有）。
- 实际是否有数据列表：**菜单页 `/page/quotation` 无真报价列表**（只有本地样张表格 + 价主数据摘要 productPrice=3036/approvedPrice=15933/salePrice=74）；**真列表在 `/quotation/ledger`**，调 `/api/tnet/quotation` 返回 13 单、`/lines` 返回单张明细（样本 2026020003 1 行）。
- 列表入口/位置：菜单「报价与审价」→ `/page/quotation`（`QuotationWorkspace` 本地样张）；真台账 `/quotation/ledger` → `QuotationPage`（`ProtoPage` 列表+详情）；另有 `/quotation/tax-comparison`。
- 数据来源端点：`GET /api/tnet/quotation`（列表，返回 items/total/summary/customers）、`GET /api/tnet/quotation/lines?orderNo=...`（明细）、`GET /api/tnet/page/price-master-summary`（价主数据摘要）、`POST /api/tnet/quotation/submit`（存在未调用）、`GET /api/tnet/quotation/tax-comparison`。
- 真实数据探查：`quotation?pageSize=200` → total 13 / lines 74 / customers 11 / feeTotal 553.76 / auditedLines 72 / route 27 / remark 51 / 日期 2026-01-17~2026-02-24；首单 2026020003 客户 36 赛普利 草稿 1 行 fee 5；2026020002 客户 45 瀚氏 已审核 2 行 fee 10.69；lines?orderNo=2026020003 → 1 行 `XD-36-0010 fee 5 taxFlag 0`；`price-master-summary` → 3036/15933/74 且 note 明说没有客户报价单表。
- 是否有行内点选/详情入口：真台账 `QuotationPage` 有列表筛选 + 点选行查看明细（route `/quotation/ledger`）；菜单页样张只有本地表格/按钮（无真数据点选）。
- 若「应有而无」或「有端面无数据」：**菜单页有端面但无真列表数据（未接真端点）**；断点=菜单 `/page/quotation` 未调用 `/api/tnet/quotation`，只调 `price-master-summary`；正式 `customer_quote*` 全 0；老库 sailprice 74 行可经真端点读。方案：把菜单页接真端点或改指向 `/quotation/ledger`；正式报价版本/审价链补建后再交下游（只写文档，不改代码）。

## 证据
```text
$ sed -n '991,996p' client/renderer/src/routes/domains.tsx
  // ── 九十三节：销售域 5 页签（视觉稿 quotation / sales-orders / ...）──
  {
    path: '/page/quotation',
    title: '报价与审价',
    render: () => <QuotationWorkspace />,
  },

$ grep -n "usePriceMasterBacklog\|useState(\[{rev\|张伟" client/renderer/src/pages/d/quotationVisual/QuotationWorkspace.tsx
3:import { usePriceMasterBacklog } from './usePriceMasterBacklog';
142:function QuoteTable(){ const realPrice = usePriceMasterBacklog();
155:  const [hist,setHist]=React.useState([{rev:7, at:'11 月 20 日 09:12', by:'销售 张伟', note:'初始草稿（客户待核）'}]);
261: setHist([{rev:rev+1, ... by:'销售 张伟', ...},...hist]);

$ grep -n "fetch(" client/renderer/src/pages/d/quotationVisual/usePriceMasterBacklog.ts
22: fetch('/api/tnet/page/price-master-summary', { headers: { Accept: 'application/json' } })

$ grep -n "ENDPOINT\|LINES_ENDPOINT\|http.get" client/renderer/src/pages/d/quotation/quotation.tsx
107:export const ENDPOINT = '/api/tnet/quotation';
108:export const LINES_ENDPOINT = '/api/tnet/quotation/lines';
202: const res = await http.get<QuotationListResponse>(ENDPOINT, { ... });
233: const res = await http.get<QuotationDetailResponse>(LINES_ENDPOINT, { orderNo });

$ grep -n "/quotation/ledger" client/renderer/src/router.tsx
610:    path: '/quotation/ledger',

$ curl -s "http://localhost:8080/api/tnet/quotation?pageSize=200" | python3 -c ...
total 13 items 13
summary {'orders': 13, 'lines': 74, 'customers': 11, 'feeTotal': 553.76, 'auditedLines': 72, 'linesWithRoute': 27, 'linesWithRemark': 51, 'dateRange': '2026-01-17 ~ 2026-02-24'}
customers 11

$ curl -s "http://localhost:8080/api/tnet/quotation/lines?orderNo=2026020003" | python3 -c ...
orderNo 2026020003 items 1 total 1
line0 {'lineNo': '1', 'materialCode': 'XD-36-0010', 'moldNo': '', 'fee': 5, 'taxFlag': '0'}

$ curl -s "http://localhost:8080/api/tnet/page/price-master-summary"
{"summary":{"productPrice":3036,"approvedPrice":15933,"salePrice":74},"note":"库里只有价格主数据（产品价 / 审核通过价 / 销售价），没有「客户报价单」表；报价单据与其版本链无法复原，页面的报价单只能作编制演练，不得当作已发出的报价。"}

$ /Users/ddt/pgenv18/bin/psql "postgres://mrpmes@127.0.0.1:5432/mes_shard_01" -Atc "select kind,count(*) from records_data where kind in ('legacy.full.sailprice','legacy.full.temp_pmPrice','legacy.full.temp_pmPricePass') group by 1 order by 2 desc"
legacy.full.temp_pmPricePass|15933
legacy.full.temp_pmPrice|3036
legacy.full.sailprice|74

$ /Users/ddt/pgenv18/bin/psql "postgres://mrpmes@127.0.0.1:5432/mes_shard_01" -Atc "select 'customer_quote',count(*) from customer_quote union all select 'customer_quote_line',count(*) from customer_quote_line union all select 'customer_quote_revision',count(*) from customer_quote_revision union all select 'quote_price_component',count(*) from quote_price_component union all select 'quote_acceptance_price_snapshot',count(*) from quote_acceptance_price_snapshot"
customer_quote|0
customer_quote_line|0
customer_quote_revision|0
quote_price_component|0
quote_acceptance_price_snapshot|0
```

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：把报价从一张价表变成带版本、含税条件、单位、金属价来源日的受控报价版本，独立审价后再发布、客户采纳。
- **为什么这样设计**：保存草稿、送审、同稿独立审价、发布、客户采纳分开（编制人不能当批准人）；批准后改价生成新版本，原订单按原版本执行（04 §3、U21 112–115 契约）。
- **对业务的强化与提升**：价格构成可解释；审价独立留痕；客户采纳可反向核销与尾差守恒；老库 13 单/74 行可只读对照。
- **边界与约束**：旧 `sailprice` 只读台账不伪造版本链；页面本地「rev:7 / 销售张伟」样张不得当真实报价。
- **旧系统痛点 → 本设计回应**：customer_quote* 5 表 0、quotation 13 单/74 行仅旧库台账、price-master 3,036/15,933/74；旧页报价只能看老库无流转；新设计接真台账只读、新报价从零建、审价规则以 U21 112–115 契约为源、样张隔离。
- **设计依据**：`04-销售客户报价订单与交付承诺.md` §3；`112–115` 报价/采纳/结算价税详细契约。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`/api/tnet/quotation?pageSize=200` total=13/lines=74/customers=11；`price-master-summary` 3,036/15,933/74；`customer_quote` 等 5 表仍 0。
- **审查结论与补强**：步骤 1 接真台账成立；步骤 2 落表规则应以 U21 112–115 契约为准，而不是照页面 7 项文案造表；步骤 3 隔离本地样张成立。
- **Q0 建议 ★最佳复核**：D-04 保持 ★A（sailprice 不迁正式报价，新报价从零建）；D-05 补充：7 项审价门以 U21 契约为规则源，时限留空。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 24px / 字号 29px / 行高 1.75；surface 0 块、说明 1 处、无 fetch。
  - B 子模块缺失/办理断点：断点：无正式需求单 → 报价来源链断；页面只能靠本地样张/价主数据，不能从真实客户需求发起报价。（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：前置 SAL-01 客户与需求；后置 SAL-05 客户工程确认 / SAL-03 订单与批次交付；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：菜单页接 `/api/tnet/quotation` 真列表/详情（13 单/74 行）；页面改「需求来源(缺) → 报价编制 → 独立审价 → 客户采纳」节点条；删本地样张面板。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 1 批已出）**：`04-执行记录/线框图-N03-报价编制与审价-紧凑版-20261216.html`（三页签可切换，样例数据评审用；索引 `04-执行记录/线框图索引-20261216.html`）。

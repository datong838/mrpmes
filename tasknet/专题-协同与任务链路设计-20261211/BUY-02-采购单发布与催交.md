task: N39
# BUY-02 采购单编制与签发 研究报告

- 检查项：N39（菜单10 · 来源：§7.1 菜单10）
- 左侧菜单：第 10 个菜单 · 采购与供应（路由：`purchase-order` → `/page/purchase-order`，组件 `PurchaseOrderWorkspace`）
- 页段：BUY-02 ｜ 顶部业务链归属：procurement
- 前置节点 / 后置节点：前置 BUY-01 需求与报价核准（N38）；后置 BUY-03 委外协议与交接（N40，路由 `subcontracting`）及仓储 WH-01、质量、财务各自接力
- 检查日期：2026-12-15

## 0. 形态判定
- 形态：**办理/表单型**（草稿→完整修订→完整校验与批准→一次完整签发→跟进交接 5 步；带列表载入最近一张真实采购单并只读展示）
- 判断依据：本节点用途是「逐份需求不丢，完整意图再签发」——把 BUY-01 核准的需求行与报价许可编成一张完整采购单，一次签发后交给仓储/质量/财务；重点在单据编制与状态推进，不是统计看板。

## ① 有没有数据表/数据
- 结论：**有**（真实采购单已迁移落表，但新流程草稿/修订/签发实体大多为空）
- 实查证据：E1、E2、E3、E4（见 `## 证据`）：
  - 新表真行数：`purchase_order` **4,070**（`approved` 4,069 + `draft` 1 = `LEGACY_DEFAULT_purchase_order` 占位）、`purchase_order_line` **9,209**、`purchase_commercial_revision` **9,209**（`price_state` confirmed 5,244 / pending 3,965）、`purchase_order_line_quantity_revision` **0**、`purchase_order_line_resolution` **0**、`purchase_demand_allocation` **0**、`purchase_request` 1 占位 / `purchase_request_line` 0、`purchase_inquiry*` / `supplier_quote*` / `supplier_agreement_revision`(1) 中的业务行 0
  - 老库 `records_data`：`legacy.full.cljhcgdml` 4,069 单（`cgzt` 全 '01'）、`legacy.full.cljhcgdnr` 9,209 行
  - 全量扫描真实端点：total **4,069**，status 全部 `approved`，`pricedLines` 合计 **5,244**、`pendingLines` 合计 **3,965**，有供应商 3,539 单（87.0%，其余标「无收货记录，供应商不可得」）
  - 供应商来源：源系统采购单**没有供应商字段**，按 `cljhcgdml.cgdh ← clrkdnr.cgdh（<单号#数量=件数>）→ rkdh → clrkdml.gysdm → business_partner.name` 复合键派生；`priceType` 决定金额尺度（'3' 要 ÷1000，实测 37 单）

## ② 页面是否符合该形态
- 页面实际调用的端点：**已接真数据（只读）**：
  - `GET /api/tnet/page/purchase-orders?page=1&pageSize=20`（列表，total 4,069）
  - `GET /api/tnet/page/purchase-orders/{orderNo}`（详情，取列表中第一张有供应商且有已定价行的单）
  - 页面注释：「只读载入最近一张真实采购单：UI 结构不变，仅把演示 form 换成真库数据并置为只读。存量单据本就不应在页面改，故 immutable 由 s.real 驱动」
  - 取不到真数据时**整页只留提示**：「真实数据未取到（xxx）；本页不展示任何本地占位单据。请确认服务可用后重试。」——这条已落实（E5），不再把本地占位当采购单
  - 其余 5 步办理（保存完整草稿 / 完整修订与价格复核 / 一次完整签发 / 跟进 / 交接）全部走本地 reducer `useWorkspaceReducer('purchase-order.session.v1', reducer, initial)`（内存 state，刷新即丢），面板文案自写「本例完整意图校验/获准设定，不是真实审批。读报告与勾选不产生真实授权」；待办/路线/交接预览为本地 `orderModel`/`purchaseHandoffModel`/`orderIntentModel` 与 `PurchaseTaskGuide`（13 个合成 guideCases）
- 是否符合：**部分符合（列表/详情真实、办理与签发未落库）→ 定性状态链断**
  - 真数据这面：列表/详情接的是 `purchase-orders` 端点（4069 单/9209 行/5244 有价行），状态字段来自迁移值（`purchase_order.status='approved'` 4,069 行；老库 `cgzt` 原值全是 '01'，两套状态口径不一致，见 ⑤）
  - 缺的面：保存草稿 / 完整修订 / 批准 / 签发 4 个动作没有调用任何写端点（本页无 POST/PATCH）；`purchase_order_line_quantity_revision`、`purchase_order_line_resolution`、`purchase_demand_allocation` 全 0；「审批意见」「草稿」「复核」等附属路由见 ⑦
- 若「无数据」：不适用——本页有真列表真详情；缺的是**新流程动作的落库与状态机**（页面自己标注了「修订与签发请走真实流程」但没有给出可走入口）。

## ③ 前序→本节点状态衔接
- 上一节点：BUY-01 需求与报价核准（N38，`procurement`）
- 上一节点结束态（状态字段/关联 id）：N38 已查明——真端点 `procurement/requests` 4,069 单、`procurement/lines` 9,209 行、`procurement/requirements` 100（quoted 88 / open 12）存在，但页面只调 `workbench-facts`；新流程实体 `purchaseRequest`/`quoteReview`/`purchaseLineQuotation`/`rfqAdoption` **0 行**；核准数量（A 行 60 kg / B 行待补证）与报价审核许可均无落库记录。
- 本节点能否读到：**不能读到 BUY-01 的核准/许可结果**。本页读的是 `purchase-orders` 端点（=迁移来的老采购单），不是 BUY-01 产出；`purchase_demand_allocation`（需求↔采购分配）0 行 → 页面「本行采购量分配到哪些需求」里的 `allocations` 是前端用同一单数量硬造（`source:'采购单 '+d.orderNo, version:'1', quantity:l.quantity`），不是真实需求分配（E3 代码 + 数据 0 行）。

## ④ 本节点→后节点结束态
- 下一节点：BUY-03 委外协议与交接（N40，路由 `subcontracting`）；同层承接方 WH-01 暂收实收（N28）、质量（QLT-*）、财务
- 本节点办完应产出的可移交状态：按页面 5 步路线输出——① 逐份需求承接（原核准行、用途、当前版本、承接余额）；② 完整草稿（草稿 ID/版/摘要，尚无正式采购）；③ 完整修订 + 价格选择（每稳定行键恰一报价/其它批准价/待定价）；④ **一次完整签发**（采购头行、数量修订、商业修订与需求分配映射，未入库、未发送供应商消息）；⑤ 跟进阅读不下事实。
- 现在是否有可读结束态：**部分有（迁移真实单）但新签发无落库**——`purchase_order` 4,070 / `purchase_order_line` 9,209 / `purchase_commercial_revision` 9,209（confirmed 5,244）真实在册，可作为只读底数；但 `purchase_order_line_quantity_revision` 0、`purchase_order_line_resolution` 0、`purchase_demand_allocation` 0，说明「数量修订 / 价格裁决 / 需求分配」三类签发产物为空（E4）。服务端写端点已存在但本页未调：`procurement/requests/draft`、`procurement/requests/{}/submit`、`procurement/lines/{}/adopt-quotation`、`procurement/quotes/{}/review`、`purchases/orders/{}/header`(PATCH)、`purchases/orders/{}/lines`(POST/PATCH/DELETE)、`page/purchaseDelivery/{}/urge`(POST)（E6）。

## ⑤ 定性 + 方案
- 定性：**状态链断**（有真列表真详情、存量迁移底数真实；但 BUY-01→BUY-02 的核准/许可、BUY-02 的草稿/修订/批准/签发、需求分配均无落库，页面办理区是本地 reducer）
- 方案（只写方案，不改代码、不写库）：
  1. **保留现有真展示**（作用：页面已有 4,069 单真列表与只读详情，不破坏）：`purchase-orders` 列表/详情继续作存量只读底数；把「无供应商 530 单（13.0%）」「行无价 3,965 行」的提示口径在页头固定标注。成本 0.2 人日；验证：页面数字与端点一致。
  2. **接上写端点完成 5 步办理**（作用：让草稿→修订→批准→签发真正落库并交给下游）：本页 `save` / `preflight` / `submit` / `dispatched` 改调已有 `procurement/requests/draft`、`requests/{}/submit`（或 `purchase-edit` 的 `purchases/orders/{}/header` PATCH、`lines` POST/PATCH/DELETE），并补 `purchase_demand_allocation`（需求↔采购行分配，当前 0）与 `purchase_order_line_quantity_revision`（数量修订，0）的写入。成本 2–3 人日；验证：一次签发后 `purchase_order` 新增 1 单/若干行，`purchase_commercial_revision` 有价格选择，`purchase_demand_allocation` 有分配行，BUY-03/WH-01 能按采购行号读到。
  3. **状态口径统一**（作用：消除「老库 cgzt 全 01 / 新表 status 全 approved」双轨）：明确 `purchase_order.status` 迁移为何全置 `approved`（默认值是 `draft`），是否按 cgzt/收货进度重派生；页面不要同时展示两个互相矛盾的状态。成本 0.5 人日；验证：状态分布与业务口径对照表一致。
  4. **附属路由收敛**（作用：避免多入口样张混用）：`/page/purchase-order-draft`（本地默认 华源材料 / 6063 铝棒 / 1000 / 18.50，无 fetch）、`/page/purchase-order-review-draft`（只读 `purchase-orders?pageSize=1` 与详情，审核意见仅本地 state 无 POST）目前不在左侧菜单，建议并入本页办理区或标为样张不对外。成本 0.5 人日；验证：菜单内只有一条采购单办理入口。
  5. **跟进/催交**：真端点 `page/purchaseDelivery`（9,209 条采购行）与 `page/purchaseDelivery/{}/urge`（POST）已有；页面「跟进」面板是合成的（「仅合成跟进阅读，不产生催交消息」），后续可把跟进阅读接 `purchaseDelivery`，催交走 urge。成本 0.5–1 人日；验证：跟进列表与 9,209 行一致，催交有落库记录。
- 待用户决策（已登记 Q0，D-46）：
  - `purchase_order.status` 4069 行全 `approved` 是迁移默认还是业务确认？老库 `cgzt` 全 '01' 以哪个为准？
  - BUY-01 核准行/报价许可如何关联到本单（需要 `purchase_demand_allocation` 或来源字段），由谁给口径？
  - 需求分配（`allocations`）是每采购行对应哪些原需求行，规则与粒度谁定？
  - 独立批准岗 / 有权签发岗 / 采购编制岗 与时效（页面设定值，无真源）。
  - 附属路由（草稿页、复核页）是否合并进本页。

## 6. 协同设计思考（Q1–Q4）
> 原则：老库没有协同，但按新系统设计能力，当前任务在链路里是否应走到不同协同步骤？按新系统设计组织现有业务，不机械搬老库数据。
- Q1 本节点是否必须走协同：**是**。依据：① 真实未完成量——4,069 单虽全 approved，但其中有 3,965 行 `pending` 无价、530 单（13.0%）供应商不可得，属于「卡在采购员/商业审核/供应商之间」的待处置量；② 页面路线写明 4 个不同岗位接力：「采购员→采购编制岗→商业责任岗→有权签发岗→仓储/质量/财务」，每一步都换人，页面还有独立的「复核/独立批准」概念（`完整校验与批准`、`旧批准不覆盖新选择`）；③ 现有表表达不了跨岗等待：`purchase_order` 只有 status 一个字段（且全 approved），**没有**审批节点/待办/超时/驳回记录；`purchase_order_line_resolution` 0 行。
- Q2 若需要，协同怎么建模：
  - 发起：采购编制岗保存完整草稿后发起「完整复核」；或采购员对缺价/无供应商行发起补证/询价。
  - 承接：商业责任岗（价格选择复核）、独立批准岗（完整意图批准）、有权签发岗（一次完整签发）。
  - 前置：完整草稿 + 有效校验报告 + 逐行价格选择（报价/其它批准价/待定价）+ 原需求分配 + 原来源版本。
  - 时限：**无真源不编**，登记 D-46。
  - 证据：复核报告签名（与当前草稿一致）、批准记录、签发结果（采购头/行/商业修订/数量修订/分配映射）。
  - 关闭：签发成功即本条协同闭环；草稿有修改则原批准失效重新挂号（页面已写「旧批准不覆盖新修改」）；驳回可重开修订。
- Q3 与协同 / 交接 / 消息 / 待办的关系：
  - 待办：采购编制岗的草稿待复核、复核岗的待批准清单（页面「复核」「批准」面板）。
  - 协同：跨岗的复核-批准-签发挂号（本条）；已有独立「交接」面板 `PurchaseHandoffWorkspace` 列 4 个下一岗位（BUY-01 的 handoff 已写）。
  - 交接：签发结果 → 仓储暂收（WH-01）/质量（QLT）/财务应付，交接物是采购头行 + 商业/数量修订 + 分配映射。
  - 消息：签发不发送供应商消息（页面明写「未发送供应商消息」），供应商通知是独立动作。
  - 边界：本节点不出「入库/收货/付款」事实（页面明写「签采购，不代表货已到」）。
- Q4 与腾讯 IM 群关系：本节点是专业桌面办理（列表/行编辑/校验），建议**仅把「待复核/待批准」推通知到采购与商业审核岗的角色群**，不在群内签发；群内可认领但不作为完成凭据（凭据是签发结果与复核报告）；**不需要回执**。页面无任何 IM 代码。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**（办理/表单型——需待办/草稿/真实采购单列表用于选取与核对，页面顶部有「真实单据 xxx」并载入第一张真单）
- 实际是否有数据列表：**部分有（真列表：采购单 20 条/页，total 4,069；详情真实；但页内「本次采购草稿」「跟进」「交接」为本地合成）**
- 列表入口/位置：`PurchaseOrderWorkspace` 顶部 `useEffect` 读取 `purchase-orders?page=1&pageSize=20` 选第一张有供应商且有价的行单载入；`po-case` 切换核查场景为本地 reducer；下方 `详情` 面板（`source`/`quote`/`history`/`follow`）与本页 `Sheet` 抽屉
- 数据来源端点：
  - 页面实际调用：`GET /api/tnet/page/purchase-orders`、`GET /api/tnet/page/purchase-orders/{orderNo}`
  - 已存在未被本页调用：`procurement/requests/draft`、`procurement/requests/{}/submit`、`procurement/lines/{}/adopt-quotation`、`procurement/quotes/{}/review`、`purchases/orders/{}/header`、`purchases/orders/{}/lines`、`page/purchaseDelivery`、`page/purchaseDelivery/{}/urge`
- 真实数据探查（E1–E4）：
  - `purchase-orders` 列表：total **4,069**，全量扫描 status 全 **approved**、pricedLines 合计 **5,244**、pendingLines 合计 **3,965**、有供应商 **3,539**；样本 `2026110182`（2026-11-25，CNY，supplier null→「无收货记录，供应商不可得」，1 行，pricedLines 0，pendingLines 1，amount 0）
  - `purchase-orders/2026110182`：priceType '1'；行 1 XD-52-0011 C06卷管 1 件 unitPrice null priceState pending dueOn 2026-11-30 purpose production priceNote「待定价（源无价）」
  - DB：`purchase_order` 4,070（approved 4,069 / draft 1 占位，status 默认 draft）、`purchase_order_line` 9,209、`purchase_commercial_revision` 9,209（confirmed 5,244 / pending 3,965）、`purchase_order_line_quantity_revision` 0、`purchase_order_line_resolution` 0、`purchase_demand_allocation` 0
  - 附属路由：`/page/purchase-order-draft`（本地默认 华源材料 / 6063 铝棒 / 1000 / 18.50，无 fetch）、`/page/purchase-order-review-draft`（`GET purchase-orders?pageSize=1` + 详情，审核意见本地 state）；`routes/domains.tsx` 另有 `/page/purchase-approval`、`/page/purchase-quote-compare`、`/page/supplier-delivery-followup-workspace` 等不在左侧菜单的附属页
- 是否有行内点选/详情入口：有（`po-case` 切换场景、行编辑器、Sheet 抽屉）；真数据侧 `purchase-orders/{orderNo}` 可点选任一单
- 若「应有而无」或「有端面无数据」：不属「无数据」；缺的是**写端点接线**（草稿/修订/批准/签发/分配）与**状态口径**，方案见 `⑤` 第 2–3 步。

## 证据
```text
$ grep -n "'/page/purchase-order'" -A 3 client/renderer/src/routes/domains.tsx
764:    path: '/page/purchase-order',
765:    title: '采购单编制与签发',
766:    render: () => <PurchaseOrderWorkspace />,

$ grep -n "fetch(" client/renderer/src/pages/d/purchaseOrderVisual/PurchaseOrderWorkspace.tsx
40:  const listRes=await fetch('/api/tnet/page/purchase-orders?page=1&pageSize=20',{headers:{Accept:'application/json'}});
47:  const dRes=await fetch('/api/tnet/page/purchase-orders/'+encodeURIComponent(first.orderNo),{headers:{Accept:'application/json'}});
（其余办理走 useWorkspaceReducer('purchase-order.session.v1', reducer, initial) 内存 state；取不到真数据时整页只留提示，不渲染占位单据）

$ curl -s "http://localhost:8080/api/tnet/page/purchase-orders?page=1&pageSize=3"
total 4069 items 3
sample {"orderNo":"2026110182","orderedOn":"2026-11-25","status":"approved","currency":"CNY","supplier":null,"supplierNote":"无收货记录，供应商不可得","lineCount":1,"amount":0,"pricedLines":0,"pendingLines":1,"amountNote":"1 行待定价，金额仅含有价行"}

$ curl -s "http://localhost:8080/api/tnet/page/purchase-orders/2026110182"
{"orderNo":"2026110182","orderedOn":"2026-11-25","status":"approved","currency":"CNY","supplier":null,"supplierNote":"无收货记录，供应商不可得","priceType":"1","lines":[{"lineNo":1,"itemCode":"XD-52-0011","itemName":"C06卷管","quantity":1,"uom":"件","unitPrice":null,"taxRate":null,"priceBasis":null,"taxBasis":null,"priceState":"pending","amount":null,"dueOn":"2026-11-30","purpose":"production","specMatch":"item_only","priceNote":"待定价（源无价）"}]}

$ 全量扫描 page/purchase-orders?pageSize=200（4,069 单）
scanned 4069 status {'approved': 4069} pricedLines sum 5244 pendingLines sum 3965 with supplier 3539

$ psql ... -Atc "select status,count(*) from purchase_order group by 1"
approved|4069
draft|1
$ psql ... -Atc "select 'purchase_order',count(*) ...'"
purchase_order|4070  purchase_order_line|9209  purchase_commercial_revision|9209（price_state confirmed 5244 / pending 3965）
purchase_order_line_quantity_revision|0  purchase_order_line_resolution|0  purchase_demand_allocation|0
$ psql ... -Atc "select column_name,column_default from information_schema.columns where table_name='purchase_order' and column_name='status'"
status|'draft'::character varying

$ cloud/server/src/page/purchase-orders.page.ts 头部说明
单头 purchase_order 4,070 行（其中 1 行 LEGACY_DEFAULT 锚点）；行 9,209；价格 purchase_commercial_revision confirmed 5,244；供应商源系统采购单没有供应商字段，复合键派生覆盖 3,539/4,069=87.0%；priceType='3' 需 ÷1000

$ 附属路由与写端点
/page/purchase-order-draft • /page/purchase-order-review-draft（后者 GET purchase-orders?pageSize=1 + 详情；审核意见本地 state）
服务端：procurement/requests/draft、procurement/requests/{}/submit、procurement/lines/{}/adopt-quotation、procurement/quotes/{}/review、purchases/orders/{}/header(PATCH)、purchases/orders/{}/lines(POST/PATCH/DELETE)、page/purchaseDelivery、page/purchaseDelivery/{}/urge(POST)
```

> 纪律：**红线——不准改动代码，只能写文档**（只读探针，不改源码、不写库）；每个数字可复核；没查到的写「未核实 + 核实命令」。

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：采购单草稿→修订→批准→签发→催交的受控流转，采购单不再停在已批准无下游。
- **为什么这样设计**：签发才产生对外承诺；需求分配与数量修订须留痕；催交读交期实际（09 §3）。
- **对业务的强化与提升**：4,069 单真列表与详情；签发后可驱动收货/委外。
- **边界与约束**：`purchase_order.status` 4,069 全 approved 系迁移值；`cgzt` 全 01 是旧口径，须派生并标迁移值。
- **旧系统痛点 → 本设计回应**：4,069 张采购单真列表真详情，但草稿/修订/批准/签发与需求分配不落库、办理区是本地 reducer；新设计真表作只读底数，5 步办理改调既有写端点，状态按收货进度派生并保留原值对照。
- **设计依据**：`09-采购供应委外与岗位.md` §3；`03-端到端业务链与统一动作契约.md` §3。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`purchase_order` 4,070（4,069 approved+1 draft）、`purchase_order_line` 9,209；`/page/purchaseDelivery` 9,209；`purchase_demand_allocation` 0。
- **审查结论与补强**：方案成立。补强：状态口径统一（cgzt 派生+status 标迁移值）；办理区接已有写端点；附属路由并入。
- **Q0 建议 ★最佳复核**：D-46 维持 ★A（补强：状态按 cgzt/收货进度重派生属数据更正——须备份+事务+原值证据，`purchase_order.status` 4,069 approved 与 `cgzt` 全 01 原值保留对照，派生只作视图不改写原值；补 demand_allocation 与修订落库；保存/复核/批准/签发调既有写端点）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 30px / 字号 27px / 行高 1.9；surface 7 块、说明 5 处、fetch 4。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：不属「无数据」；缺的是写端点接线（草稿/修订/批准/签发/分配）与状态口径，方案见 ⑤ 第 2–3 步。（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：前置 BUY-01 需求与报价核准（N38）；后置 BUY-03 委外协议与交接（N40，路由 subcontracting）及仓储 WH-01、质量、财务各自接力；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：保留 4,069 单真列表/详情；接草稿/修订/批准/签发/分配写端点与状态口径；顶部「采购需求 → 采购单编制 → 批准签发 → 催交」节点条。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 3 批已出）**：`04-执行记录/线框图-N39-采购单发布与催交-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

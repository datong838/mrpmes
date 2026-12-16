task: N04
# SAL-03 订单与分批交付 研究报告

- 检查项：N04（菜单02·客户与需求 第3步；来源：§7.1）
- 左侧菜单：2. 客户与需求（路由：`sales-orders`；菜单页 `/page/sales-orders` → `SalesOrdersWorkspace`）
- 页段：SAL-03 ｜ 顶部业务链归属：main/sales（SAL-03）
- 前置节点 / 后置节点：前置 SAL-02 报价编制与审价 / SAL-01 客户与需求；后置 SAL-04 订单变更与余量、PLN-01/PLN-02 需求齐套与排程
- 检查日期：2026-12-15
- 开工前预判备案：台账/清单型（在制订单清单）+ 办理/表单型（订单草稿/确认/分批）；重点查未交订单真数、sales_order 状态、分批确认是否有落库

## 0. 形态判定
- 形态：台账/清单型（在制订单清单为主）+ 办理/表单型（订单草稿/确认与分批办理入口）
- 判断依据：页面以「在制订单清单」列表 + 订单真实底数汇总为主，另有草稿/物化/确认准备的办理入口；是选单与流程办理混合页。

## ① 有没有数据表/数据
- 结论：**有真表与真数据，但订单全是迁移草稿、无确认与交付批次状态**。
- 实查证据（E1–E4）：
  - `sales_order` 31,734 行，**全部 status=draft**；`sales_order_line` 29,701 行，全部 open；`sales_order_action` 0、`sales_order_action_line` 0；`approval_instance` 2 行（页面自述：迁移占位，业务审批 0 条）。
  - 真端点 `GET /api/tnet/page/orderSecondDelivery/list` 实返：total=5,369 单未交，summary `pendingOrders=5,369 / orderedQty=3,186,700 / shippedQty=2,925,711.44 / pendingQty=260,988.56`；第1页样本 2026110065 / Macauto Mexico, S.A. de C.V. / 已发2,604.38 / 未交36,396.62 / 未交状态。
  - 真端点 `GET /api/tnet/page/order-lifecycle-summary` 实返：orders=31,734 / lines=29,701 / customers=35 / 日期 2019-12-23~2026-12-05；orderStatus 仅 `draft:31734`，lineStatus 仅 `open:29701`；发货侧 notices=24,801 / execLines=31,661 / noticeHeaders=20,823 / legacyOrderHeads=11,149；dataNote 明确「订单全部是迁移快照，未走变更/确认流程；页面不得用 draft 冒充已确认订单」。
  - 库中存在发货侧表（`delivery_notice*` / `delivery_line*` 等），但订单主档没有已确认/批次确认状态可读。

## ② 页面是否符合该形态
- 页面实际调用（源码 E5）：`usePendingOrders` → `GET /api/tnet/page/orderSecondDelivery/list`（分页/关键字/排序）；`useOrderBookSummary` → `GET /api/tnet/page/order-lifecycle-summary`；其余四个办理子工作区（`OrderDraftWorkspace` / `OrderMaterializationWorkspace` / `OrderConfirmationPreparationWorkspace` / `LocalOrderLifecycleWorkspace`）均为 `useWorkspaceState` 浏览器本地工作区，无后端 fetch（grep 全目录仅两处 fetch：usePendingOrders.ts:38 与 orderJourneyVisual/useOrderBookSummary.ts:21）。
- 是否符合：**列表与底数符合台账型**——在制订单清单 5,369 单真数据（分页/搜索/排序/状态「未交/已备二发」），底数汇总 31,734 张 draft 订单、29,701 行 open、35 客户、发货通知 24,801 等全部真值，页面明确提示 draft 不得冒充已确认订单。
- 不符合/缺口：办理型部分只有本地工作区——「订单与分批办理」「核对订单资料」「进入订单草稿」三个入口都在浏览器本地状态，未落库；页面自述「形成订单 / 确认批次 / 发布条款三个需要批准的动作在本系统都办不了，只能保存草稿」。

## ③ 前序→本节点状态衔接
- 上一节点：SAL-02 报价编制与审价 / SAL-01 客户与需求。
- 应读到的前序结束态：客户正式需求（`demand_request`）、已发布报价（`customer_quote`）/客户采纳结果。
- 实际：`demand_request` 0、`customer_quote` 0（N02/N03 已查实），本页读不到正式需求与报价；列表改用老库客户订单行聚合（`khddnr`）出来的未交订单 5,369 单（与 N02 production/demands 同源不同口径：未交=订货−已发）。
- 断点：正式需求/报价发布→订单确认的链路没有落库记录；`sales_order` 全 draft 是迁移快照，前序新单据不可见。

## ④ 本节点→后节点结束态
- 下一节点：SAL-04 订单变更与余量；PLN-01 需求齐套与生产来源 / PLN-02 排程；仓储 WH-04 发货。
- 应产出的可移交结束态：已确认订单状态、交付批次/分批确认记录、订单行可排产量与交期。
- 现在是否有可读结束态：**无**——`sales_order.status` 全 draft；`sales_order_action` / `sales_order_action_line` 0 行；页面本地工作区只存在浏览器 localStorage；后节点（N04/SAL-04、排程）读不到本页确认态。
- 可用的履约事实：发货侧 true 数据（发货通知 24,801 / 实发 31,661 行 / 发货单 20,823 张）只读汇总在底数块，未形成订单确认/批次记录。

## ⑤ 定性 + 方案
- 定性：**状态链断**（有真列表与真底数；但订单全 draft、无确认/批次状态可移交；办理子工作区只在本地、不落库）。
- 方案：
  1. 保持在制订单清单接 `page/orderSecondDelivery/list`（5,369 单，分页/排序已下推）与真实底数 `page/order-lifecycle-summary`；不把 draft 订单当已确认订单展示（验证：E1/E2 输出；页面 dataNote 已写明）。
  2. 订单确认/分批：先把 `OrderConfirmationPreparationWorkspace` / `LocalOrderLifecycleWorkspace` 的本地状态落真表（订单确认记录、交付批次/分批承诺、审批记录），落库后才允许流转到 SAL-04/排程；需业务确认分批规则与字段（另立卡；验证：确认状态不再全 draft、批次表有记录）。
  3. 前置需求/报价链打通后再让订单来源可追溯（SAL-01/02 的正式需求/报价版本）；当前先以老库订单行聚合作为真实底数，不冒充正式单据。
  4. 本阶段只写方案，不改代码不写库。
- 待用户决策（汇总至 `Q0-待用户决策.md`）：老库 31,734 张 draft 订单是否要做一次性确认迁移；分批交付的批次定义（按交期/数量/客户）与时限无真源需业务定。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是**。订单确认与分批涉及销售/订单岗、审批责任岗、计划/排程、仓储发货多岗；页面自身列出「形成订单 / 确认批次 / 发布条款」都需批准；当前没有服务端协同实体（`sales_order_action` 0 行、本地状态）。
- Q2 若需要，协同怎么建模：发起=订单岗/销售（草稿→提交确认）；承接=独立审核/批准岗（形成订单、确认批次、发布条款）、计划排程岗、仓储交付岗；前置=订单草稿完整 + 前序需求/报价/工程/信用/客户条件齐全；时限=**无真源不编**；证据=订单确认记录、批次确认记录、审批回执、发货通知/实发记录；关闭=交付完成/订单关闭（状态机待建）。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本页应产生待办（待确认订单、待分批承诺）与交接（销售→订单岗→排程→仓储）；当前交接与草稿只在本地 `useWorkspaceState`，无服务端待办/消息；边界：待办=待确认/待分批，协同=确认与批准过程，交接=订单/批次版本移交，消息=提醒。
- Q4 与腾讯 IM 群关系：本页无 IM 群调用；订单确认超时/分批延期是否推销售/计划/仓储群、通知还是群内认领待 Q4 统一设计并写 Q0。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**——在制订单清单（未交订单）、订单底数汇总、订单确认/分批办理清单；台账型应有行列表/筛选/分页/点选。
- 实际是否有数据列表：**有真列表**——在制订单清单 total=5,369 单（`orderSecondDelivery/list`，服务端分页/搜索/排序）；真实底数汇总卡片（`order-lifecycle-summary`）。
- 列表入口/位置：`SalesOrdersWorkspace` 「在制订单清单」`sorder-table-wrap` 表格（列：订单号/客户/订货量已发/批次/最近交期/未交量/状态）+ Pager；底数块 `RealBoundary`「订单与交付的真实底数」；其他入口 `sorder-other` 折叠区「订单与分批」「核对订单资料」「订单草稿」。
- 数据来源端点：`GET /api/tnet/page/orderSecondDelivery/list`（在制清单）、`GET /api/tnet/page/order-lifecycle-summary`（底数）；本地办理子工作区无 API。
- 真实数据探查：`orderSecondDelivery/list` row sample 2026110065 / Macauto Mexico / 已发 2,604.38 / 未交 36,396.62 / 状态未交；summary pendingOrders 5,369 / orderedQty 3,186,700 / shippedQty 2,925,711.44 / pendingQty 260,988.56；`order-lifecycle-summary` orders 31,734 / lines 29,701 / customers 35 / draft 31,734 / open 29,701 / notices 24,801 / execLines 31,661 / noticeHeaders 20,823；DB `sales_order` 31,734 全 draft、`sales_order_line` 29,701、`sales_order_action` 0。
- 是否有行内点选/详情入口：列表可排序（订单号/最近交期/未交量）、搜索/筛选、分页；行内当前未接订单详情弹层（`Detail` 组件存在但主表未接真实详情接口）；本地办理入口可打开本地工作区（非真数据）。
- 若「应有而无」或「有端面无数据」：**确认/分批状态应有而无**；断点=sales_order 全 draft（迁移快照）、sales_order_action 0 行、无确认/批次记录，页面本地工作区不落库；方案=按 §⑤ 第 2 步补确认/批次表与流转（只写文档，不改代码）。

## 证据
```text
$ curl -s "http://localhost:8080/api/tnet/page/orderSecondDelivery/list?pageSize=3" | python3 -c ...
total 5369
summary {'pendingOrders': 5369, 'orderedQty': 3186700, 'shippedQty': 2925711.44, 'pendingQty': 260988.56}
row 2026110065 Macauto Mexico, S.A. de C.V. firstDeliveredQty 2604.38 pendingQty 36396.62 updatedAt 2026-12-14 0:00:00 shipmentReady False

$ curl -s "http://localhost:8080/api/tnet/page/order-lifecycle-summary" | python3 -c ...
summary: orders 31734, lines 29701, customers 35, orderStatus [{'status':'draft','count':31734}], lineStatus [{'status':'open','count':29701}], dispatch {'notices':24801,'execLines':31661,'noticeHeaders':20823,'legacyOrderHeads':11149}
dataNote: 本系统记录 sales_order 的 31,734 行全部是 status=draft（迁移快照，未走变更/确认流程）；sales_order_line 全部 open。…页面不得用 draft 冒充已确认订单。

$ /Users/ddt/pgenv18/bin/psql "postgres://mrpmes@127.0.0.1:5432/mes_shard_01" -Atc "select 'sales_order',count(*) from sales_order union all select 'sales_order_line',count(*) from sales_order_line union all select 'sales_order_action',count(*) from sales_order_action union all select 'sales_order_action_line',count(*) from sales_order_action_line"
sales_order|31734
sales_order_line|29701
sales_order_action|0
sales_order_action_line|0

$ /Users/ddt/pgenv18/bin/psql "postgres://mrpmes@127.0.0.1:5432/mes_shard_01" -Atc "select status,count(*) from sales_order group by 1"
draft|31734

$ grep -rn "api/tnet\|fetch(" client/renderer/src/pages/d/salesOrdersVisual
.../usePendingOrders.ts:10: const API = '/api/tnet/page/orderSecondDelivery/list';
.../usePendingOrders.ts:38: fetch(`${API}?${qs}`, ...)
（其余文件无 fetch；SalesOrdersWorkspace.tsx 导入 useOrderBookSummary 调 order-lifecycle-summary）

$ grep -n "useOrderBookSummary\|api/tnet" client/renderer/src/pages/d/orderJourneyVisual/useOrderBookSummary.ts
2: // 数据源：GET /api/tnet/page/order-lifecycle-summary
21: fetch('/api/tnet/page/order-lifecycle-summary', {headers: {Accept: 'application/json'}})

$ grep -n "没有批次表\|只能保存草稿\|本系统订单全部是 draft" client/renderer/src/pages/d/salesOrdersVisual/SalesOrdersWorkspace.tsx
153: <p className="ui-hint">本系统订单全部是 draft（迁移快照）、明细全部 open —— 库里没有「已确认订单」「已交付批次」这种口径。分批交付这件事在新库还没有承接：没有批次表、没有确认记录、没有交付序列。</p>
154: <p className="ui-hint">批准也没有：审批实例 2 行全是迁移占位，业务审批 0 条。所以「形成订单 / 确认批次 / 发布条款」三个需要批准的动作在本系统都办不了，只能保存草稿。</p>
```

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：订单从草稿到确认逐行冻结规格/工艺/数量/交付批次/价格版本并核信用；分批交付成为可执行承诺。
- **为什么这样设计**：确认订单与信用判断、技术审批分离；批次作为独立承诺；状态与事实分开（03 §3）；迁移 draft 不是已确认订单（D-06）。
- **对业务的强化与提升**：确认与批次有版本与审批留痕；未交 5,369 单、31,734 张订单底数可见；避免把迁移态当履约事实。
- **边界与约束**：不批量把 draft 改「已确认」；分批规则不编；确认/批次必须落新表新状态机。
- **旧系统痛点 → 本设计回应**：31,734 张订单全 draft、sales_order_action 0，旧页无法确认与分批；新设计保留迁移真值只读，新建确认/批次动作，确认人≠编制人、确认后冻结版本。
- **设计依据**：`04-销售客户报价订单与交付承诺.md` §2–§3；`03-端到端业务链与统一动作契约.md` §3。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`sales_order` 31,734 / `sales_order_line` 29,701 未变；`approval_instance` 2 行为迁移占位；`delivery` 21,063/`delivery_line` 55,007 未变；`sales_order_action` 0。
- **审查结论与补强**：三条方案成立；补强：确认/批次落库时必须审批人与编制人分离、确认后冻结版本，且后续 SAL-04/排程按新状态机读取。
- **Q0 建议 ★最佳复核**：D-06 保持 ★A（draft 保留迁移真值，新流程走新状态机）；D-07 **原为 ★A「批次定义由业务给，不编规则」→ 2026-12-16 09:20 五轮深挖后修订为「先承接老库真实运行的 `fhdml`/`fhdnr` 计划单与 `xsfhdml`/`xsfhdnr` 实发单两层，再由业务确认批次口径固化；不照 0 行的 `khddnrPrjDeliveryDets` 建表」**（见下节）。

## ⑦ 五轮深挖对齐：分批交付 / 交付计划（2026-12-16 09:20，只读只写文档）

> 对应 `00-单据生命周期与事件状态机检查-20261216.md` §二十一与 Q0 D-07 修订；回应本页证据块中 UI 文案「没有批次表、没有确认记录、没有交付序列」。

- **旧库专用结构存在但线上 0 行**：`khddnrPrjDeliveryDets`（7 列：`wfddbh,ddhc,deliveryCx,deliveryDate,iQuantity,iWeight,iNote`）+ 窗体 `TfrmSetOrderDeliveryDets`「订单批次交付计划」+ 2 条内嵌 SQL + `edit_khddnr` 级联重排；线上拉取 `rows=0`、CSV 64B、schema 探针 `empty=true`、`records_data` 无业务行（911 对账尝试 1 行 = 探针记录）。
- **真实分批三级**：① 订单行交期 `khddnr.jhsj`（19,959/19,959 全有值；1,052/11,149 单多行交期不同）；② 计划发货单 `fhdml`/`fhdnr`（20,823 单 / 24,801 行，挂 17,705 订单行，2,204 行 12.45% 拆 ≥2 张最多 76 张，`fhdzt=1` 93.6%，`fhrq` 2024-08-17~2026-12-28）；③ 配车实发 `xsfhdml`/`xsfhdnr`（7,359 / 31,661，`jhfhdh` 28,209 回指计划行，17,452 订单行中 4,069 行 23.3% 跨多张最多 72 张）+ `xsfhdFlow`（44,176 行，批号 2,535 个、库位 40,159 行）。
- **新库承接现状（本页 §①「库中存在发货侧表但无订单确认/批次状态」的精确口径）**：`delivery` 21,063 全 `shipment_kind=notice` / `status=draft`（fhdml 独有 13,704 + xsfhdml 独有 240 + 同号合并 7,119），计划层与实发层被压平；`delivery_line` 55,007 全 `source_kind=order`（fhdnr 23,349 + xsfhdnr 31,658，缺 1,452 + 3），无计划行引用/关闭态/批号库位；新库 16 张交付计划/约束/备货/凭证表全 0。
- **对 UI 文案与方案的定性**：UI 文案「没有批次表」应限定理解为**新库无交付计划层数据**（旧库有表无数据），不能表述为「旧系统没有分批交付」；`delivery` / `delivery_line` 并非无数据，而是被压平。按页面纪律**不改 UI、不挂提示条**，用承接数据补齐；本节点方案 2「确认/批次落真表」的批次载体改为承接 `fhdml`/`fhdnr` 计划单，不新建空表等业务录。
- **自洽**：本页 §⑤ 方案 2、§7「若有行内点选/详情」与 Q0 D-07 修订一致；D-06 保持 ★A 不变；页面结构/UI 不动。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 24px / 字号 29px / 行高 1.75；surface 4 块、说明 6 处、无 fetch。
  - B 子模块缺失/办理断点：断点：正式需求/报价发布→订单确认的链路没有落库记录；sales_order 全 draft 是迁移快照，前序新单据不可见。（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：前置 SAL-02 报价编制与审价 / SAL-01 客户与需求；后置 SAL-04 订单变更与余量、PLN-01/PLN-02 需求齐套与排程；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：保留在制清单/底数；办理子工作区（确认/分批）接真表与接口，分批承接 `fhdml`/`fhdnr` 见 D-07；顶部补「需求→报价→订单确认→分批→发货」节点条；说明收进抽屉。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 2 批已出）**：`04-执行记录/线框图-N04-订单与批次交付-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

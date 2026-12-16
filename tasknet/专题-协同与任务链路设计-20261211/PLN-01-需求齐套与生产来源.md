task: N12
# PLN-01 需求齐套与生产来源 研究报告

> 【2026-12-16 01:35 审核维护】本文 §①–§⑦ 与证据块是 2026-12-15 研究时点记录；12-15~16 排程台迭代后的现状、方案修订与只读证据见文末「2026-12-16 审核维护」及 `00-审核维护-技术方案-20261216.md`（本轮只改文档，未改代码/未写库）。

- 检查项：N12（菜单04·计划与排程 第1步；来源：§7.1）
- 左侧菜单：4. 计划与排程（路由：`production-sources`；页面 `/page/production-sources` → `ProductionSourcesWorkspace`）
- 页段：PLN-01 ｜ 顶部业务链归属：main/planning（PLN-01「需求齐套与生产来源」）
- 前置节点 / 后置节点：前置 SAL-03 订单与批次交付 / ENG-02 工程包；后置 PLN-02 冻结仿真与排程发布
- 检查日期：2026-12-15
- 开工前预判备案：台账/清单型（生产工单明细列表）+ 办理/表单型（生产来源草稿编制/发布）+ 说明/口径型（齐套与责任）；重点查工单来源追溯、用料版本、齐套数据

## 0. 形态判定
- 形态：台账/清单型（生产工单明细列表）+ 办理/表单型（生产来源草稿编制/修订/发布）
- 判断依据：页面以「生产工单明细」表选工单、绘制「需求来源行」草稿并发布为主，右栏是齐套与后继责任口径；不是纯报表。

## ① 有没有数据表/数据
- 结论：**生产工单与订单/规格/路线底数真实；来源追溯与排程处置全 0、BOM 全空，编制默认阻断**。
- 实查证据（E1–E3）：
  - `GET /api/tnet/page/production-sources-summary` 实返：productionOrders **39,035**、sourceOrigins **0**、bookingDispositions **0**、salesOrders 31,734、salesOrderLines 29,701、specs 10,473、routeRevisions 1,460；note 明说「需求与工单是真的…但『来源追溯』与『排程占用处置』是 0：production_source_origin、schedule_booking_disposition 全 0 行 —— 工单存在，却查不到它从哪张订单、哪个工程版来的」。
  - `GET /api/tnet/page/production-source-reality` 实返 summary：productionOrders 39,035、draftOrders **39,035**、qtyGt0 39,006、qtyZero 29、bomMissing **39,035**、specMissing 0、routeMissing 0、sourceOrigins 0、ordersWithOrigin **0**；orders 样本 2026112545 status draft / plannedQty 223 / itemCode `LEGACY_DEFAULT_item` / specRevisionNo 292199 / routeRevisionNo 1 / hasBom false / sourceOriginCount 0。
  - DB：`production_order` **39,035**；`production_source_origin` **0**；`order_allocation` **0**；`purchase_demand_allocation` **0**；`material_requisition` 4,328；`material_requirement` 668。

## ② 页面是否符合该形态
- 页面真实调用（源码 E4）：`useProductionSourcesSummary()` → `/api/tnet/page/production-sources-summary`；`useProductionSourceReality()` → `/api/tnet/page/production-source-reality`；工作区草稿编辑 `useWorkspaceReducer('pln01-production-sources-v1')` 本地状态（无保存/发布 POST）。
- 是否符合：**列表与口径符合，办理草稿靠本地**——「生产工单明细」表（工单/产品/计划量/交期/状态，点选右侧详情）来自真端点；页面明确「来源追溯 0 条、用料版本全空，编制与发布默认阻断」「用料版本 bom_revision_id 39,035 张全空」「不给齐套数量，也不做缺口推演」。
- 页面自述「本页生产工单来自现有数据；来源追溯 0 条、用料版本全空，编制与发布默认阻断」「本页的齐套来源、备库与独立批准均为办理流程演练」。

## ③ 前序→本节点状态衔接
- 上一节点：SAL-03 订单与批次交付（N04：订单 31,734 全 draft）、ENG-02 整包（N09：整包 revision/member 0、BOM 表 1/1）。
- 应读到的前序结束态：已确认订单/已发布工程包/BOM。
- 实际：生产工单 39,035 张存在但全部 draft，`production_source_origin` 0 → 查不到来自哪张订单/哪个工程版；`bomMissing` 39,035 → 全部无用料版本；前序订单全 draft、整包/参数表 0。
- 断点：订单确认→生产工单来源→工程包/BOM 的链路在数据上断开（sourceOrigins 0 / ordersWithOrigin 0 / bomMissing 39,035）。

## ④ 本节点→后节点结束态
- 下一节点：PLN-02 冻结仿真与排程发布（`/page/production-plan-intake` / `/page/planning`）；后置 PLN-03 派工、PLN-04 余量。
- 应产出的可移交结束态：生产来源草稿/正式版本（每行来源：客户订单行/备库目的、数量与用途）、独立批准、整单发布回执、可用于排程的工单来源与用料齐套。
- 现在是否有可读结束态：**无**——`production_source_origin` 0、`order_allocation` 0、`purchase_demand_allocation` 0；页面本地 `revisions/history` 为空；页面注明「本页没有资源预约、现场占用、派工接受或开工事实」。
- 可读现状：生产工单 39,035（全 draft）列表与摘要，无来源/无 BOM。

## ⑤ 定性 + 方案
- 定性：**状态链断**（工单底数真实、列表可读；但来源追溯 0、BOM 39,035 全空、草稿发布本地不落库，前序订单/整包也无确认态）。
- 方案：
  1. 保留 `production-sources-summary` / `production-source-reality` 真数据展示（39,035 工单 / 31,734 订单 / 10,473 规格 / 1,460 路线），来源 0 与 BOM 全空如实告警（验证：E1/E2）。
  2. 补来源追溯：建立 `production_source_origin`（工单←订单行/工程版/备库目的，关联 order_allocation），把 39,035 工单与 31,734 订单行/1,460 路线的真实关系落库；否则排程拿不到齐套来源（另立卡；验证：sourceOrigins>0、ordersWithOrigin>0）。
  3. 补用料版本/BOM：`bomMissing=39,035` 全空需由工程路线/BOM 编制补齐（依赖 N09/N10 参数+路线+BOM 落库）；齐套量、缺口才能真算（验证：bomMissing 下降、material_requirement 可与工单对齐）。
  4. 生产来源草稿/独立批准/整单发布落库（页面本地 reducer）并交 PLN-02；本阶段只写方案，不改代码不写库。
- 待用户决策（汇总至 `Q0-待用户决策.md`）：来源追溯口径（按订单行还是按工程版/备库）；BOM 补齐优先级与责任岗；齐套是否要按库存实时计算。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是**。页面写「来源补齐：销售责任岗 · 用料与齐套：物料计划岗」「工程版本交工程发布岗」「独立批准后整单发布」「后继排程岗须重新收集当前完整依据」；但服务端无来源/审批记录（sourceOrigins 0、approvalBusiness 0）。
- Q2 若需要，协同怎么建模：发起=计划编制岗（生产来源草稿）；承接=销售责任岗（补订单来源）、工程发布岗（工程版/BOM）、物料计划岗（用料齐套）、独立批准岗、排程岗（后继）；前置=订单行 + 工程版 + 用料版本 + 备库目的；时限=**无真源不编**；证据=来源行草稿/版本、独立批准、整单发布回执、来源追溯记录；关闭=整单发布并交 PLN-02。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本页产生待办（待补来源/待补 BOM/待审批/待发布）与交接（销售/工程/物料计划→计划→排程）；当前草稿本地 reducer，无服务端待办/消息；边界：待办=补齐项，协同=来源补齐与审批，交接=整单发布版本，消息=提醒。
- Q4 与腾讯 IM 群关系：本页无 IM 群调用；来源缺失/齐套告警是否推销售/工程/计划群待 Q4 统一设计并写 Q0。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**——应有生产工单明细列表（工单/产品/计划量/交期/状态，可选行）、需求来源行清单（来源/本行原量/用途/分配）、齐套缺料清单（当前因 BOM 全空无法算）。
- 实际是否有数据列表：**有生产工单真列表**（`production-source-reality` 返回 orders 列表，示例 2026112545 等；summary 39,035）；来源行表当前空（本地草稿 body 无来源行，页面提示「尚未编制来源行 —— 现有数据没有来源追溯原件，不能发布」）；齐套/缺料不展示试算数（BOM 全空）。
- 列表入口/位置：`ProductionSourcesWorkspace` 顶部「现有数据需求与生产来源口径」摘要、「生产工单明细」表（主区，点选右侧详情）、「编制生产来源草稿」区来源行表（来源/本行原量/用途与分配）、右栏「齐套与后继责任」「原稿与办理历史」。
- 数据来源端点：`GET /api/tnet/page/production-sources-summary`（口径汇总）、`GET /api/tnet/page/production-source-reality`（工单列表与真实缺口 summary）；无写端点被调用。
- 真实数据探查：summary productionOrders 39,035 / sourceOrigins 0 / bookingDispositions 0 / salesOrders 31,734 / specs 10,473 / routeRevisions 1,460；reality draftOrders 39,035 / qtyGt0 39,006 / qtyZero 29 / bomMissing 39,035 / specMissing 0 / routeMissing 0 / sourceOrigins 0 / ordersWithOrigin 0；DB production_order 39,035、production_source_origin 0、order_allocation 0、purchase_demand_allocation 0、material_requisition 4,328、material_requirement 668。
- 是否有行内点选/详情入口：**有**——工单行按钮点选切换右侧「所选工单」详情（状态/计划量/产品/工厂/规格路线版本/交期/来源追溯/用料版本/责任岗）；来源行「查看本行」展开行详情；全部只读/本地状态。
- 若「应有而无」或「有端面无数据」：**来源追溯、BOM/齐套、发布状态应有而无**；断点=`production_source_origin` 0、`bomMissing` 39,035、`production_order` 全 draft、页面草稿本地不落库；方案见 §⑤ 第 2/3/4 步（只写文档，不改代码）。

## 证据
```text
$ grep -n "/page/production-sources" -A 3 client/renderer/src/routes/domains.tsx | head -5
733:    path: '/page/production-sources',
734-    title: '需求齐套与生产来源',
735-    render: () => <ProductionSourcesWorkspace />,

$ curl -s "http://localhost:8080/api/tnet/page/production-sources-summary"
{"summary":{"productionOrders":39035,"sourceOrigins":0,"bookingDispositions":0,"salesOrders":31734,"salesOrderLines":29701,"specs":10473,"routeRevisions":1460},"note":"需求与工单是真的：销售订单 31,734（明细 29,701）、生产工单 39,035、产品规格 10,473、工艺路线版本 1,460。但「来源追溯」与「排程占用处置」是 0：production_source_origin、schedule_booking_disposition 全 0 行 —— 工单存在，却查不到它从哪张订单、哪个工程版来的。本页的齐套来源、备库与独立批准均为办理流程演练。"}

$ curl -s "http://localhost:8080/api/tnet/page/production-source-reality"
{"summary":{"productionOrders":39035,"draftOrders":39035,"qtyGt0":39006,"qtyZero":29,"bomMissing":39035,"specMissing":0,"routeMissing":0,"sourceOrigins":0,"ordersWithOrigin":0,"salesOrders":31734,"specs":10473,"specRevisions":329493,"routeRevisions":1460},"orders":[{"orderNo":"2026112545","status":"draft","plannedQty":"223.000000","uomCode":"LEGACY_DEFAULT_uom","itemCode":"LEGACY_DEFAULT_item","specRevisionNo":"292199","routeRevisionNo":"1","hasBom":false,"sourceOriginCount":0}, ...]}

$ /Users/ddt/pgenv18/bin/psql "postgres://mrpmes@127.0.0.1:5432/mes_shard_01" -Atc "select 'production_order',count(*) from production_order union all select 'production_source_origin',count(*) from production_source_origin union all select 'order_allocation',count(*) from order_allocation union all select 'purchase_demand_allocation',count(*) from purchase_demand_allocation union all select 'material_requisition',count(*) from material_requisition union all select 'material_requirement',count(*) from material_requirement"
production_order|39035
production_source_origin|0
order_allocation|0
purchase_demand_allocation|0
material_requisition|4328
material_requirement|668

$ grep -rn "api/tnet\|fetch(" client/renderer/src/pages/d/productionSourcesVisual
useProductionSourceReality.ts:55: fetch('/api/tnet/page/production-source-reality', ...)
useProductionSourcesSummary.ts:42: fetch('/api/tnet/page/production-sources-summary', ...)
（工作区草稿 useWorkspaceReducer('pln01-production-sources-v1') 本地状态，无 POST 落库）
```


## 2026-12-16 01:35 审核维护（只读复核 + 方案修订）

- **复核**：N12 定性「状态链断」仍成立（只读实测）：`production_order` 39,035 全 draft；`production_source_origin` 0、`order_allocation` 0、`purchase_demand_allocation` 0；`production-source-reality` 仍报 `bomMissing=39,035`、`sourceOrigins=0`。本文 §⑤步骤 2/3（补来源与 BOM）仍成立。
- **方案修订（与 N13 读取链路对齐）**：N13 实测 `readProductionPlanIntake` 读的是 `useWorkspaceSnapshot('pln01-production-sources-v1')`（`client/renderer/src` 10 处引用该 key、`cloud/server/src` 0 处；`WorkspaceSession.ts` 的 `sessionMap` 为前端会话内存），无服务端读写端点。因此 §⑤步骤 4「来源草稿/独立批准/整单发布落库并交 PLN-02」必须同时产出：**服务端读取端点（或服务端正式快照）+ N13 页面改从服务端取数（替换本地 reducer 唯一真相）**；只落 `production_source_origin` 不会让下游 `readProductionPlanIntake=confirmed`。
- **待拍板不变**：D-18（来源口径按订单行先建 `order_allocation` 再补 BOM，★建议）；复核未改变。完整核对见 `00-审核维护-技术方案-20261216.md`。

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：生产来源追溯（订单行/备库目的/工程版）与 BOM/齐套核对，整单发布后交排程消费。
- **为什么这样设计**：来源补齐、用料齐套、独立批准、整单发布分离；草稿不生效；后继排程须重新收集当前完整依据（06、03 U3）。
- **对业务的强化与提升**：39,035 工单与 31,734 订单行可追来源；BOM 缺 39,035 显性告警而非静默。
- **边界与约束**：来源 0 不造映射；BOM 空不补假值；发布必须服务端可读（不能只落库）。
- **旧系统痛点 → 本设计回应**：production_order 39,035 全 draft、production_source_origin/order_allocation 0、bomMissing 39,035；旧页齐套全红且无来源；新设计先建订单分配/来源追溯再补 BOM、发布须提供后继可读链路。
- **设计依据**：`06-计划排程生产执行与车间岗位.md` §3；`03-端到端业务链与统一动作契约.md` U3/U4。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`production_order` 39,035 全 draft；`production_source_origin` 0、`order_allocation` 0；`production-source-reality` bomMissing 39,035 一致。
- **审查结论与补强**：方案成立；补强：先建订单分配/来源追溯再补 BOM；发布落库同时必须提供后继可读链路（见 N13 修订 2a/2b）。
- **Q0 建议 ★最佳复核**：D-18 保持 ★A（先按订单行建来源追溯再补 BOM，齐套口径业务定）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 25px / 字号 28px / 行高 1.6；surface 4 块、说明 5 处、无 fetch。
  - B 子模块缺失/办理断点：断点：订单确认→生产工单来源→工程包/BOM 的链路在数据上断开（sourceOrigins 0 / ordersWithOrigin 0 / bomMissing 39,035）。（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：前置 SAL-03 订单与批次交付 / ENG-02 工程包；后置 PLN-02 冻结仿真与排程发布；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：顶部「订单确认 → 需求齐套 → 生产来源 → 发布接收」节点条；来源追溯/BOM/草稿发布表与端点补齐（B）；主区左工单右齐套明细两栏。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 2 批已出）**：`04-执行记录/线框图-N12-需求齐套与生产来源-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

task: N38
# BUY-01 需求与报价核准 研究报告

- 检查项：N38（菜单10 · 来源：§7.1 菜单10）
- 左侧菜单：第 10 个菜单 · 采购与供应（路由：`procurement` → `/page/procurement`，组件 `ProcurementWorkspace`）
- 页段：BUY-01 ｜ 顶部业务链归属：planning/procurement（计划→采购衔接）
- 前置节点 / 后置节点：前置 PLN-01 需求齐套与生产来源（N12）；后置 BUY-02 采购单编制与签发（N39，路由 `purchase-order`）
- 检查日期：2026-12-15

## 0. 形态判定
- 形态：**办理/表单型 + 待办/看板型混合**（页面 4 视图页签：核准待办 / 申请编制 / 来价资料 / 未完跟进；主区是「数量核准」「指定来价审核」两类可办理任务 + 办理路线 5 步）
- 判断依据：本节点用途是「先核需求，再辨报价许可」——把采购申请的数量核准、供应商来价的商业审核作为两个岗位的办理任务，办理完把「可承接需求」交给 BUY-02 采购编制；不是单纯台账页，但待办与资料列表是它的基础面。

## ① 有没有数据表/数据
- 结论：**有（老库大量承接数据 + 新库两套真端点 + 新流程表几乎全空）**
- 实查证据：E1、E2、E3、E4（见 `## 证据`）：
  - 老库 `records_data` 真 kind（先核名，非猜）：`legacy.full.materialNeedCata` **4,328**、`legacy.full.materialNeedDetails` **9,408**、`legacy.full.cljhcgdml` **4,069**、`legacy.full.cljhcgdnr` **9,209**、`legacy.full.sailprice` **74**、`legacy.full.materialNeedBindScsb` 1,312、`legacy.full.materialNeedBindKhdd` 1
  - 新流程表：`purchase_request` **1**（`LEGACY_DEFAULT_purchase_request` 占位，draft）、`purchase_request_line` **0**、`purchase_inquiry` / `purchase_inquiry_line` / `purchase_inquiry_invitation` / `purchase_inquiry_revision` / `purchase_quote_adoption` **0**、`supplier_quote` / `supplier_quote_revision` / `supplier_quote_decision` **0**、`supplier_agreement_revision` 1、`purchase_order` 4,070 / `purchase_order_line` 9,209、`purchase_demand_allocation` 0
  - 新实体 `records_data` kind：`purchaseRequest` / `purchaseLineQuotation` / `quoteReview` / `rfqAdoption` 均 **0 行**（服务端代码注释写明是三张「新增能力」新实体）
  - 老库采购单状态：`cljhcgdml.cgzt` 4,069 单**全部 '01'**（从未流转）；`sailprice.zt` 72 行 '03' + 2 行 '01'（产品报价，非供应商报价单）

## ② 页面是否符合该形态
- 页面实际调用的端点：**只有 1 个真请求**——`useWorkbenchFacts` → `GET /api/tnet/page/workbench-facts`（只取 `purchaseArrivals`=4,069 一个数字）。子工作区全部用 `useWorkspaceState`（会话内存 state，刷新即丢）+ 本地合成模型：
  - `requestDraftModel.ts`：`Q4-SYN-SITE-01` / `Q4-SYN-ITEM-11` 6063 铝棒 / `Q4-SYN-SUP-41` 合成铝材供应商 / `Q4-SYN-DRAFT-POL-51` 本地申请编制教学政策
  - `quotationModel.ts`：`Q4-SYN-QUOTE-ORIGINAL-01.txt`、`SYN-20261027-01`、18.5000/18.2000 价档，注释写明「Independent Q4 teaching material…不是供应商真实承诺」
  - `purchaseTaskGuideModel.ts`：13 个 `guideCases` 合成案例（partialApproval / shortReceipt / returned / quoteConcurrent …）
  - 主组件文案直写：**「（申请单未取得）」「（报价单未取得）」「本页按本地业务资料办理，不连接正式 MES。政策、原件与岗位许可均为设定值，勾选不产生真实授权」**
- 是否符合：**不符合（有端面错位 + 状态链断）**。页面形态/交互结构是齐的（路线、岗位、决定记录、缺来源/未知提交路径），但业务数据几乎全部是合成的；页面也自己标注了「未取得」。
- 若「无数据」：先回答为什么没数据，链路逐层：
  1. 页面 → 只调 `workbench-facts`，**没有调用**任何采购端点；
  2. 服务端 → 已有两套真端点且能返回真数据（E3、E4、E5）：
     - `procurement-flow.page.ts`：`GET procurement/requests`（4,069 单，`source: legacy.full.cljhcgdml`）、`GET procurement/lines`（9,209 行）、`GET procurement/journeys`（4,069 单，前 200 样本 status ordered 22 / delivered 157 / partial 21）、`GET procurement/quotes/{}`、`POST procurement/quotes/{}/review`、`POST procurement/requests/draft`、`POST procurement/requests/{}/submit`、`POST procurement/lines/{}/adopt-quotation`
     - `procurement-rfq.page.ts`：`GET procurement/requirements`（total 100，quoted 88 / open 12）、`GET procurement/requirements/{}`、`GET procurement/requirements/{}/quotations`（按 `cldm→wldm` 桥接）、`POST procurement/quotations/{}/adopt`
  3. 老库/新实体 → 老库 4,328 需求目录 + 4,069 采购单 + 74 条产品报价都在；新流程表（请购单、询价、报价、采纳、评审）全 0，因为新系统**从未在此链路上产生过一笔业务**（`purchase_request` 唯一 1 行是 LEGACY 占位）；
  4. 其他页面其实已经在调真端点：`purchaseDelivery`（`page/purchaseDelivery` 9,209 行）、`purchaseJourney`（`procurement/journeys`）、`purchaseDemandAllocation`（`procurement/quotes/{id}`）——**只有菜单页 `/page/procurement` 没接**；`pages/d/procurement/procurement.tsx` 声明的 `ProcurementApi`（requirements/quotations/adopt）在客户端无任何调用方。
  5. 报价桥接断点：`requirements/{}/quotations` 靠 `materialNeedDetails.cldm = sailprice.wldm` 桥接，全库只有 **9** 个 cldm 能命中，实测前 30 单 0 命中——因为 `materialNeedCldm`（如 `010010002`）与产品编码 `wldm`（如 `XD-03-0013`）是两套编码体系；`sailprice` 是「产品报价（材料价+挤压费+总费）」不是供应商报价单，无供应商/交期字段（代码里 `supplierName` 回落 `khdm`、`leadTimeDays` 写 0）。

## ③ 前序→本节点状态衔接
- 上一节点：PLN-01 需求齐套与生产来源（N12，`production-sources`）
- 上一节点结束态（状态字段/关联 id）：N12 已经查明 `production_source_origin` **0**、`order_allocation` 0、`purchase_demand_allocation` 0、`bomMissing` 39,035（全缺 BOM）、`material_requirement` 668 / `material_requisition` 4,328（实为老库 materialNeedCata 同类），统一「工单→采购需求」的来源追溯断链。
- 本节点能否读到：**不能**。本页只读 workbench-facts 的 `purchaseArrivals`，不读 `purchase_demand_allocation`（0 行）也不读 requirements 端点（E3）；采购需求目录 4,328 单与生产工单/订单之间无分配记录（`purchase_demand_allocation` 0），需求来源不可追溯。

## ④ 本节点→后节点结束态
- 下一节点：BUY-02 采购单编制与签发（N39，路由 `purchase-order`）
- 本节点办完应产出的可移交状态：按页面 5 步路线，本节点只应产出「逐行核准数量（A 行 60 kg、B 行待补证，交期必填）+ 指定报价修订的许可决定（v1/v2）」，**不创建采购单、不收货、不付款**；对应新实体应为 `purchaseRequest`（提交/核准态）+ `quoteReview`（审批结论）+ `purchaseLineQuotation`（采纳）。
- 现在是否有可读结束态：**无**——`purchaseRequest`/`quoteReview`/`purchaseLineQuotation` 在 `records_data` 均 0 行（E4）；`purchase_order` 4,070 是迁移来的老库采购单，`cgzt` 全 '01'，与 BUY-01 的决定无关联；B 行「待补生产用途依据」缺可补证据字段；`supplier_agreement_revision` 只有 1 行占位。

## ⑤ 定性 + 方案
- 定性：**有端面错位**（主因），叠加 **状态链断**（新流程实体全空、需求无来源追溯、报价桥接编码错配）
- 方案（只写方案，不改代码、不写库）：
  1. **接真列表**（作用：把菜单页从合成样张变回真实采购任务面）：把 `GET procurement/requests`（4,069）/`lines`（9,209）/`journeys`（4,069）接入本页 4 个视图中的「核准待办 / 未完跟进」，列表口径照服务端 note 标注（到货日期不提供、状态按收货进度派生）。成本约 0.5 人日；验证：页面 total 与端点一致、点选行可看真实明细。
  2. **需求与报价桥接修正**（作用：让「询价/比价」有真来源）：`requirements` 只返回前 100（老库 4,328）需补分页；`cldm→wldm` 桥接 9/4,328 命中，需先定编码映射表（物料 6,317 / 产品规格 10,473 那套），或改为按物料主档桥接；`sailprice` 是产品报价不是供应商报价，需明确 BUY-01 的「来价」到底对应 `sailprice` 还是新表 `supplier_quote`。成本 1–2 人日（含映射核定）；验证：某需求单详情返回 >0 条报价。
  3. **落新流程实体与写端点**（作用：让核准/审核/采纳有真状态）：服务端已有 `requests/draft`、`submit`、`lines/{}/adopt-quotation`、`quotes/{}/review` 与 kind `purchaseRequest`/`purchaseLineQuotation`/`quoteReview`/`rfqAdoption`，需把前端 4 个动作改成调这些端点，并把 `purchase_request` 的 LEGACY 占位清掉（或标注保留）。成本 1.5 人日；验证：一次核准后 `records_data` 出现对应 kind 且可被 BUY-02 读到。
  4. **合成样张隔离**（作用：不留假数据误导）：把 `requestDraftModel` / `quotationModel` / `purchaseTaskGuideModel` 的 `Q4-SYN-*` 与 13 个 guideCases 从主办理区剥离为空态对照或测试夹具。成本 0.5 人日；验证：页面无真数据时显示空态而不是合成案例。
  5. **口径统一**：页面「申请单未取得/报价单未取得」等占位文案在接入真端点后可下线；采购单 `cgzt` 全 '01' 的迁移口径需在页面标注（不要把「未流转」当「全部草稿」）。
- 待用户决策（已登记 Q0，D-45）：
  - BUY-01 的「供应商来价」数据源是 `sailprice`（产品报价，74 条，无供应商/交期）还是另建 `supplier_quote`（现 0）？
  - 数量核准岗 / 商业审核岗 / 采购员 / 申请人 的岗位与时限（页面写死设定值，无真源）。
  - 需求编码 `cldm`→物料/产品编码的映射口径由谁给？
  - 老库 4,069 采购单 `cgzt` 全 '01' 一律保留原值，还是按收货进度派生展示？

## 6. 协同设计思考（Q1–Q4）
> 原则：老库没有协同，但按新系统设计能力，当前任务在链路里是否应走到不同协同步骤？按新系统设计组织现有业务，不机械搬老库数据。
- Q1 本节点是否必须走协同：**是**。依据：① 有真实未完成量——4,069 张采购单 `cgzt` 全 '01'（从未流转）、需求目录 4,328 单（接口 100 单里 quoted 88 / open 12）；② 任务天然卡在两个人之间：「有权数量核准岗」（核准 A 行 60 kg、退回 B 行补证）与「有权商业审核岗」（审 v2 来价）是两个岗位，页面自己把「B 行待补依据」「并发新来价」列为必须挂号的情形；③ 现有单据表表达不了跨岗委托：`purchase_request` 无审批节点/待办/超时字段，`quoteReview` 新实体 0 行，`cljhcgdml.cgzt` 只有 '01' 一个值。
- Q2 若需要，协同怎么建模：
  - 发起：申请人（`cljhcgdml` 上有 `applicant` 工号，如 210320018）或采购员触发「数量核准」/「来价审核」；业务上由申请编制提交后自动挂号给核准岗。
  - 承接：数量核准岗 = 部门主管/有权数量核准岗；商业审核 = 有权商业审核岗；采购员为发起人。
  - 前置：原需求行版本、申请数量/单位/需要日、用途依据（B 行缺则挂「补证」）；报价侧需原件、币种、税、计价单位、价档、有效窗、指定修订号。
  - 时限：**无真源不编**（页面政策 `POL-2026-QTY-V3`、有效期 2026-10-25~10-31 是设定值），登记 D-45。
  - 证据：核准决定记录（数量 60 kg、交期、决定人/决定时点、采用政策）；报价审核许可决定（v2 通过/驳回 + 原因 + 修订号）。
  - 关闭：由承接岗给出决定即关闭本条待办；B 行补证后可重新挂号（重开）；未核准的行保留待核，申请单仍为「已提交」（页面 stage 2 原文）。
- Q3 与协同 / 交接 / 消息 / 待办的关系：
  - 本节点产生三类东西：**待办**（采购任务队列：数量核准 2 条、报价审核 1 条，页面「本次待办 2」）、**交接**（核准/审核结论 → BUY-02 采购编制岗「携原核准行、版本及可承接范围」；→ WH-01 暂收；→ 质量；→ 财务，页面 handoff 面板已列 4 个下一岗）、**消息**（发给 B 行申请人的补证通知）。
  - 边界：协同 = 跨岗挂号与闭环（本条数量核准/报价审核）；交接 = 结论凭证的移交（给 BUY-02/WH-01）；消息 = 通知触达；待办 = 承接岗的待处理清单（本页「核准待办」视图）。四者不重名、不重复建模。
- Q4 与腾讯 IM 群关系：本节点属于**专业桌面**高频办理（`purchaseTaskGuideModel.guideChannels` 列了 desktop/web/touch/mobile/management/device），建议**只推通知到角色群（数量核准岗/商业审核岗）**，不在群内完成审批动作；群内可认领（建议）但仍回到本页办理；**不需要 IM 回执**作为完成依据（完成凭据是核准决定记录本身，不是群消息）。页面无任何 IM 相关代码（E6）。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**（办理/待办型——待办队列 + 申请明细 + 报价对照 + 未完跟进四个列表，缺一个都办不了）
- 实际是否有数据列表：**无（真数据列表）；页面有列表 UI 但是合成数据**——列表区「本次待办 2」（申请单未取得 / 报价单未取得）、申请明细（100 kg / 可核 A 行 60 kg / B 行 40 kg 待补）、报价对照（v1 / v2 价档 18.5000/18.2000）
- 列表入口/位置：`ProcurementWorkspace` 的 `fieldset.buy-view-switch` 四个页签——核准待办（`buy-pane-review`）、申请编制（`RequestDraftWorkspace`，`useWorkspaceState('Q4.P12.01.author.v1')`）、来价资料（`QuotationMaterialsWorkspace`，`useWorkspaceState('Q4.P12.02.materials.v1')`）、未完跟进（`PurchaseTaskGuide`）
- 数据来源端点：
  - 页面实际调用：仅 `GET /api/tnet/page/workbench-facts`（`purchaseArrivals` 4,069）
  - 未被页面调用但已存在的真端点：`GET /api/tnet/procurement/requests`（4,069）、`GET /api/tnet/procurement/lines`（9,209）、`GET /api/tnet/procurement/journeys`（4,069）、`GET /api/tnet/procurement/requirements`（100）、`GET /api/tnet/procurement/requirements/{}/quotations`、`GET /api/tnet/procurement/quotes/{}`
  - 页面未调用的其它页面端点：`page/purchaseDelivery`（9,209 行）由 `purchaseDeliveryVisual` 调用；`procurement/journeys` 由 `purchaseJourney` 调用；`procurement/quotes/{id}` 由 `purchaseDemandAllocation` 调用
- 真实数据探查（E1–E5）：
  - `procurement/requests`：total 4,069（`legacy.full.cljhcgdml`），`cgzt` 全部 '01' → `statusRaw: "01"`、`status: "DRAFT"`；样本 `2026110182` 申请人工号 210320018、1 行 XD-52-0011 φ150*100 1 件 单价 0 备注 2026110184
  - `procurement/lines`：total 9,209（`legacy.full.cljhcgdnr`），样本 `2026110182-1` 供应商 XD033、需求日 2026-11-30
  - `procurement/journeys`：total 4,069，前 200 样本 status ordered 22 / delivered 157 / partial 21；note 明示「到货日期不提供——入库单 clrkdml 无采购单号字段，原显示的到货日期其实是采购单制单日期」
  - `procurement/requirements`：total 100（老库 `materialNeedCata` 4,328 单 / `materialNeedDetails` 9,408 行），页面只给 100 条：quoted 88 / open 12；样本 `2026110164`「020101 物料需求（3 行）」33.6 PCS quoted
  - `requirements/2026110164/quotations`：0 条；全库仅 9 个 cldm 能桥接 `sailprice.wldm`；`sailprice` 74 行（zt 03:72 / 01:2），样本 `2026010001#1` bjdh 2026010001 wldm XD-03-0013 mz 0.189
  - `procurement/quotes/2026110184` → 404 NOT_FOUND（该号是 journey 的 quoteId 字段，非 sailprice 的 bjdh/key）；`quotes/{}` 按 `doc->>'bjdh'` 或 key 查
  - 新流程表：`purchase_request` 1（LEGACY_DEFAULT_purchase_request，draft）、其余询价/报价/采纳/评审表 0；新 kind 0 行
  - workbench-facts：`purchaseArrivals`=4,069
- 是否有行内点选/详情入口：有（待办行点击开右侧 `Panel` 抽屉：办理表单 / 决定记录 / 缺来源 / 未知提交 / 路线 / 交接预览），但数据是合成的；真端点 `requests` 带 `lines[]` 也可做点选
- 若「应有而无」或「有端面无数据」：这不是无数据，是**页面不接已有真端点**；缺口方案见 `⑤` 第 1–4 步（接 4 个真列表端点 → 修桥接/分页 → 接写端点并落新 kind → 隔离合成样张）。

## 证据
```text
$ grep -n "'/page/procurement'" -A 3 client/renderer/src/routes/domains.tsx
759:  path: '/page/procurement',
760:  title: '需求与报价核准',
761:  render: () => <ProcurementWorkspace />,

$ grep -rn "api/tnet\|fetch(\|http\." client/renderer/src/pages/d/procurementVisual
（无任何 fetch / api 调用；主组件仅 useWorkbenchFacts 与 useWorkspaceState）
主组件文案： «（申请单未取得）» «（报价单未取得）» «本页按本地业务资料办理，不连接正式 MES。政策、原件与岗位许可均为设定值，勾选不产生真实授权»
requestDraftModel.ts: Q4-SYN-SITE-01 / Q4-SYN-ITEM-11 6063 铝棒 / Q4-SYN-SUP-41 合成铝材供应商 / Q4-SYN-DRAFT-POL-51
quotationModel.ts: Q4-SYN-QUOTE-ORIGINAL-01.txt / SYN-20261027-01 / 18.5000, 18.2000
purchaseTaskGuideModel.ts: guideCases = partialApproval, shortReceipt, refused, returned, sourceChanged, quoteConcurrent, missingPrice, approvalExpired, unknown, offline, denied, alreadyBought, suggestionAdopted

$ curl -s "http://localhost:8080/api/tnet/procurement/requests?page=1&pageSize=1"
total 4069 source legacy.full.cljhcgdml
sample {"id":"2026110182","requestNo":"2026110182","title":"2026110182（1 行）","applicant":"210320018","statusRaw":"01","status":"DRAFT","createdAt":"2026-11-25 0:00:00","amount":0,"lines":[{"id":"2026110182-1","materialCode":"XD-52-0011","materialName":"φ150*100","quantity":1,"receivedQty":0,"unit":"件","unitPrice":0,"remark":"2026110184"}]}

$ curl -s "http://localhost:8080/api/tnet/procurement/lines?pageSize=2"
total 9209  sample {"id":"2026110182-1","sku":"XD-52-0011","name":"φ150*100","quantity":1,"receivedQty":0,"unitPrice":0,"supplier":"XD033","status":"draft","orderNo":"2026110182","lineNo":1,"unit":"件","needOn":"2026-11-30 0:00:00"}

$ curl -s "http://localhost:8080/api/tnet/procurement/journeys?pageSize=200&page=1"
total 4069 items 200 status {'ordered': 22, 'delivered': 157, 'partial': 21}
note: 供应商名按供应商档案补齐…到货日期不提供：入库单 clrkdml 无采购单号字段，无法回指到具体采购单，原来显示的"到货日期"其实是采购单制单日期。

$ curl -s "http://localhost:8080/api/tnet/procurement/requirements"
total 100 statuses {'quoted': 88, 'open': 12}
sample {"id":"2026110164","title":"020101 物料需求（3 行）","quantity":33.6,"unit":"PCS","status":"quoted","createdAt":"2026-11-21"}
$ curl -s "http://localhost:8080/api/tnet/procurement/requirements/2026110164/quotations"
n 0
$ curl -s "http://localhost:8080/api/tnet/procurement/quotes/2026110184"
{"code": "NOT_FOUND", "message": "报价单 2026110184 不存在"}

$ psql ... -Atc "select kind,count(*) from records_data where kind ilike '%cljhcg%' or kind ilike '%sailprice%' or kind ilike '%materialNeed%' ..."
legacy.full.materialNeedDetails|9408
legacy.full.cljhcgdnr|9209
legacy.full.materialNeedCata|4328
legacy.full.cljhcgdml|4069
legacy.full.materialNeedBindScsb|1312
legacy.full.sailprice|74
legacy.full.materialNeedBindKhdd|1

$ psql ... -Atc "select doc->>'cgzt',count(*) from records_data where kind='legacy.full.cljhcgdml' group by 1"
01|4069
$ psql ... -Atc "select doc->>'zt',count(*) from records_data where kind='legacy.full.sailprice' group by 1"
03|72  01|2
$ psql ... -Atc "select count(distinct d.doc->>'cldm') from records_data d where d.kind='legacy.full.materialNeedDetails' and exists (select 1 from records_data s where s.kind='legacy.full.sailprice' and s.doc->>'wldm'=d.doc->>'cldm')"
9

$ psql ... -Atc "select 'purchase_request',count(*) ... union all ..."
purchase_request|1   (LEGACY_DEFAULT_purchase_request, draft)
purchase_request_line|0
purchase_inquiry|0
supplier_quote|0
purchase_order|4070
purchase_order_line|9209
$ psql ... -Atc "select kind,count(*) from records_data where kind in ('purchaseRequest','purchaseLineQuotation','quoteReview','rfqAdoption') group by 1"
（0 行）

$ curl -s "http://localhost:8080/api/tnet/page/workbench-facts" → facts.purchaseArrivals = 4069

$ grep -rn "procurement/" client/renderer/src --include=*.tsx --include=*.ts
purchaseJourney.tsx:365  GET /api/tnet/procurement/journeys   （另有 purchaseDelivery 与 purchaseDemandAllocation 调真端点；菜单页 ProcurementWorkspace 不在其中）
```

> 纪律：**红线——不准改动代码，只能写文档**（只读探针，不改源码、不写库）；每个数字可复核；没查到的写「未核实 + 核实命令」。

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：采购需求申请→询价→比价→采纳的受控采购入口，需求须有来源。
- **为什么这样设计**：需求须有来源（生产/备库/订单），报价可比、采纳须独立批准（09-采购供应委外与岗位）。
- **对业务的强化与提升**：4,069 单老采购单可读作真列表；报价桥接修正后有真来源。
- **边界与约束**：`requirements/quotations` 源 `legacy.full.sailprice` 是产品报价非供应商报价；`requirements` 只返前 100 须分页下推。
- **旧系统痛点 → 本设计回应**：page/procurement requests 4,069 / lines 9,209、requirements 100（老库 4,328）、quotations 0、purchase_inquiry*/quote_adoption 0；旧页比价链空、来价源含糊；新设计需求/询价/报价从 0 起建，sailprice 仅参考价，supplier_quote 另建成链。
- **设计依据**：`09-采购供应委外与岗位.md` §1–§2；`408-QS404` 询报价与采购采用契约。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`page/procurement/requests` total 4,069/lines 9,209/journeys 4,069；`requirements` 100；`requirements/2026110164/quotations` 0；`purchase_inquiry*`/`purchase_quote_adoption` 0。
- **审查结论与补强**：方案成立。补强：来价源须明确（sailprice 作参考价要标注），供应商报价另建 supplier_quote 才成链；主区合成样张下沉隔离。
- **Q0 建议 ★最佳复核（01:58 三轮修订）**：**D-45 修订 → ★B′**——sailprice 74 行按 `khdm`（客户）/`wldm`（物料）记客户产品价、无 supplier_id，不能加供应商/交期字段冒充供应商来价；建 `supplier_quote` 供应商报价链（supplier_id + inquiry_revision_id，库内 0 行现成表），sailprice 仅作客户产品报价对照；映射桥接/`requirements` 分页/岗位时效由业务给不变。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 32px / 字号 28px / 行高 1.9；surface 3 块、说明 1 处、无 fetch。
  - B 子模块缺失/办理断点：5. 报价桥接断点：requirements/{}/quotations 靠 materialNeedDetails.cldm = sailprice.wldm 桥接，全库只有 9 个 cldm 能命中，（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：有页签/步骤块但无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：前置 PLN-01 需求齐套与生产来源（N12）；后置 BUY-02 采购单编制与签发（N39，路由 purchase-order）；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：页面接采购真端点（不只 workbench-facts）；修 cldm/wldm 桥接（9 命中）；顶部「需求申请 → 询价比选 → 核准 → 采购单」节点条；本地面板拆除。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 3 批已出）**：`04-执行记录/线框图-N38-需求申请与询价比选-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

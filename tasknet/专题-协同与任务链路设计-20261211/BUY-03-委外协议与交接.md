task: N40
# BUY-03 委外协议与交接 研究报告

- 检查项：N40（菜单10 · 来源：§7.1 菜单10）
- 左侧菜单：第 10 个菜单 · 采购与供应（路由：`subcontracting` → `/page/subcontracting`，组件 `SubcontractingWorkspace`）
- 页段：BUY-03 ｜ 顶部业务链归属：subcontract
- 前置节点 / 后置节点：前置 BUY-02 采购单编制与签发（N39）；后置 BUY-03 废铝换棒与转换（N41，路由 `material-conversion`，同菜单末卡）
- 检查日期：2026-12-15

## 0. 形态判定
- 形态：**办理/表单型 + 台账/清单型混合**（左栏 4 组任务：原件与协议 / 新委外承诺 / 原物料交给加工方 / 分次回收与商业；主区是 16 个动作的办理表单；页头是全库委外台账真实口径）
- 判断依据：本节点用途是「委外协议 → 委外单 → 发出 → 直交 → 分次回收 → 辅料供耗返 → 商业与价款」，每一步是特定岗位的办理动作；页头指标条和列表用于核对规模。

## ① 有没有数据表/数据
- 结论：**有（老库委外单据量大且真实；新表仅委外单有迁移量，协议/派工/回收等流程表几乎全 0）**
- 实查证据：E1、E2、E3、E4（见 `## 证据`）：
  - 老库 `records_data` 真 kind：`legacy.full.outDoBillCata` **1,296**、`outDoBillDet` **6,134**、`outDoRkdCata` **1,985**、`outDoRkDetails` **9,063**、`outDoCkdCata` **1,697**、`outDoCkDetails` **6,961**、`outDokhDetails` 10
  - 新表：`subcontract_order` **2,030**（全 `draft`；端点排除 1 行占位后 2,029）、`subcontract_dispatch` **0**、`subcontract_dispatch_line` **0**、`subcontract_receipt` **1**（占位）、`subcontract_receipt_pricing_revision` **0**、`subcontract_direct_handover` **0**、`subcontract_commercial_revision` **0**、`subcontract_aux_material` **0**、`subcontract_source_allocation` **0**
  - `page/subcontract-reality-summary` note 原文：「委外单是真的（subcontract_order 2,030 张，现有数据已迁移），但商务版本（协议版本）0 条、派工 0 条、派工明细 0 条、收货仅 1 条、直接交接 0 条 —— 所以『加工协议』在本库没有记录，页面不得展示编造的协议号、加工方、数量与加工费。」

## ② 页面是否符合该形态
- 页面实际调用的端点：**页头真实口径（1 个 hook，5 个 GET）**——`useSubcontractBacklog` 调：
  - `GET /api/tnet/page/subcontract-bill?pageSize=1`（加工单 1,296）
  - `GET ...?stage=receipt&pageSize=1`（委托方来料收货 1,985）
  - `GET ...?stage=issue&pageSize=1`（我方料发出 1,697；`amount` 返回 null，说明写「出库侧未做金额对账，故 amount 返回 null，只给数量与重量，不编金额」）
  - `GET ...?view=cost&pageSize=1`（成本口径 156 组、feeTotal 9,106,795.3、productCount 115）
  - `GET /api/tnet/page/subcontract-journey?pageSize=1`（本系统委外单 2,029）
  - 页头渲染原文：「全库委外台账：加工单 1,296 张 / 委托方来料收货 1,985 张 / 我方料发出 1,697 张 / 成本口径 156 组（费用合计 9,106,795 元，涉 115 个产品）/ 本系统委外单 2,029 张。……本页下方收发案例为独立对照，不是其中某一张真实单据。」
  - **主办理区 12 个工作区 + 16 个动作全为本地 fixture**：`subcontractModel` 的 `originalCases`、`WW-2026-100`、`DRILL-DISPATCH-*`、`DRILL-PROCESSOR-B`（选项写「（示例已移除）」）、300 kg；提交走 `artifact({localOnly:true,...})` 本地摘要，不调任何写端点（hook 注释亦自述「12 个工作区全是 fixture…页面 0 次 fetch」——实为除页头 5 个汇总请求外无办理请求）
  - 另有真实只读列表/写端点已存在：`subcontract/dispatch/list`（1,697）、`subcontract/return/list`（165，说明「现有数据没有独立退货单，退货写在 outDoRkDetails.bz」）、`subcontract/direct/page`（4,686）、`subcontract/direct/{}/dispatch`(POST)、`subcontract/dispatch/{}/advance`(POST)、`subcontract/return/create`(POST)、`subcontract/rework/{}/follow-up`(POST)；页面均未接
- 是否符合：**部分符合**——真实口径条已如实（E3），但办理区仍是合成对照、不走真数据/写端点；本页属 **有端面错位 + 状态链断**。
- 若「无数据」：不适用——数据真实存在（老库 7 类委外单据 + 新表 2,030 委外单）；缺的是把办理动作接到这些真数据上。

## ③ 前序→本节点状态衔接
- 上一节点：BUY-02 采购单编制与签发（N39，`purchase-order`）
- 上一节点结束态（状态字段/关联 id）：N39 已查明 `purchase_order` 4,070（4,069 approved + 1 draft 占位）/ `purchase_order_line` 9,209 / `purchase_commercial_revision` 9,209（confirmed 5,244 / pending 3,965），但数量修订、价格裁决、需求分配表 0 行，签发未落库。
- 本节点能否读到：**不能按 id 读，只能读规模**。本页 `useSubcontractBacklog` 只取总量（加工单/收货/发出/成本/委外单），不读 `purchase_order` 也不读采购行；`subcontract_source_allocation` 0、`subcontract_commercial_revision` 0、`subcontract_dispatch*` 0 → 采购/协议/委外单之间没有来源分配记录；`subcontract_order.order_no` 样本为 `2026110080`，与老库 `outDoRkdCata` 的 billNo `2026110080` 同号段，属迁移映射而非新签发。

## ④ 本节点→后节点结束态
- 下一节点：BUY-03 废铝换棒与转换（N41，路由 `material-conversion`）
- 本节点办完应产出的可移交状态：按页面 4 组路线——① 协议 `published`（发布后按当前资格与适用范围可选供）；② 委外单一次完整签发（固定工序/数量/商业条件，不扣库存不付款）；③ 物料交给加工方（本地发出 `dispatch` 或 供应商直交 `direct`，核 sourceBalance/货权/保管/位置）；④ 分次回收 `receive`（本次分量回收，加工与回收分别记录）+ 辅料供耗返 + 商业价款 `future/pricing`。
- 现在是否有可读结束态：**几乎没有**——新表 `subcontract_dispatch` 0、`subcontract_dispatch_line` 0、`subcontract_direct_handover` 0、`subcontract_receipt` 1（占位）、`subcontract_receipt_pricing_revision` 0、`subcontract_commercial_revision` 0、`subcontract_aux_material` 0、`subcontract_source_allocation` 0；只有 `subcontract_order` 2,030 张（全 `draft`）是迁移底数。真实现有过程数据在只读端点 `subcontract/dispatch/list`（1,697）、`subcontract/return/list`（165）、`subcontract/direct/page`（4,686）里，但本页办理区不读它们，凭据也无落库（E5）。

## ⑤ 定性 + 方案
- 定性：**有端面错位**（页头真实、办理区合成，真端点已有未接）+ **状态链断**（协议/派工/回收/商业表层为 0）
- 方案（只写方案，不改代码、不写库）：
  1. **保留页头真口径**（作用：`useSubcontractBacklog` 已把 1,296/1,985/1,697/156 组/9,106,795 元/2,029 如实摆出，不删）：继续展示并保持「本页下方收发案例为独立对照，不是其中某一张真实单据」的提示。成本 0（已有）；验证：页面数字与 5 个端点一致。
  2. **办理区接真列表/真动作**（作用：让发出与回收真正可办）：把「发出/直交/回收/退货」对应到已存在的 `subcontract/dispatch/list`（1,697）、`subcontract/direct/page`（4,686）、`subcontract/return/list`（165），动作接 `subcontract/direct/{}/dispatch`、`dispatch/{}/advance`、`return/create`、`rework/{}/follow-up` 写端点；无真实协议/委外单时显示空态而不是合成案例。成本 2–3 人日；验证：一次发出后 `subcontract_dispatch`/`dispatch_line` 有新增行，明细能按单号读回。
  3. **补协议与商务层**（作用：补上库内完全没有的协议/商业版本）：`subcontract_commercial_revision` 0、`subcontract_aux_material` 0、`subcontract_source_allocation` 0、`subcontract_receipt_pricing_revision` 0——需要业务给加工协议、辅料供耗返、商业定价规则后落表；`subcontract-reality-summary` 已明说「加工协议在本库没有记录，页面不得展示编造的协议号、加工方、数量与加工费」。成本 1.5 人日建表+接口（若业务给规则）+ 业务规则待定；验证：协议发布后 `subcontract_order` 能引用协议 id。
  4. **委外单状态口径**（作用：2,030 张全 `draft` 说明迁移只落了草稿态）：需确认老库 1,296 加工单 + 1,985 回收 + 1,697 发出与 `subcontract_order` 2,030 的映射关系与状态（全 draft 是否合理，已收/已返如何派生）。成本 0.5 人日；验证：状态分布与业务确认一致。
  5. **清理合成选项/说明**（作用：页面已自写「委外跟单 · 收发跟进」，但主办理区仍是 DRILL 数据）：在真端点接入前按 EQ-01/02 方式把合成案例隔离为空态对照。成本 0.5 人日；验证：无真数据时只显示空态与说明。
- 待用户决策（已登记 Q0，D-47）：
  - 委外「加工协议」业务上用什么载体（老库无独立协议表，`subcontract_order` 2,030 全 draft）？
  - 老库 7 类 outDo* 单据与 `subcontract_order` / `dispatch/list` / `return/list` / `direct/page` 的口径归并（发出 1,697 vs 直接交接聚合 4,686 行）？
  - 辅料供耗返、回收计价、商业版本由谁给规则、时限？
  - 本页 4 个路由（`/page/subcontracting`、`/page/subcontract-bill`、`/page/subcontract-journey`、`/page/subcontract-cost-handoff`、`/page/subcontract-quality`、`/page/subcontract-agreement`）是否收敛为一条入口？
  - 委外单 2,030 全 draft 是否照实保留为迁移态？

## 6. 协同设计思考（Q1–Q4）
> 原则：老库没有协同，但按新系统设计能力，当前任务在链路里是否应走到不同协同步骤？按新系统设计组织现有业务，不机械搬老库数据。
- Q1 本节点是否必须走协同：**是**。依据：① 真实未完成量——发出 1,697 单 / 回收 1,985 单 / 退货 165 条 / 外协加工单 1,296 张在库，且 `subcontract_order` 2,030 张全部 `draft`（未签发）、派工 0 条、协议 0 条；② 环节天然跨岗：「协议作者/独立批准岗 → 委外协调与独立商业批准岗 → 仓储交接与委外跟单岗 → 商业核价岗/成本财务 → 质量」至少 4 个岗位，页面路线明确写「独立复核并发布」「一次完整签发」「独立批准不自动覆盖新修改」；③ 现有单据表表达不了跨岗等待：`subcontract_order` 只有一个 `status`（全 draft），没有审批/待办/超时/驳回字段；`subcontract_commercial_revision`、`subcontract_direct_handover` 均 0 行。
- Q2 若需要，协同怎么建模：
  - 发起：委外协调/委外跟单岗在协议发布后发起「委外单编制」或「物料发出」；仓库发起「回收登记」。
  - 承接：协议作者 + 独立批准岗（发布协议）、委外协调 + 独立商业批准岗（签发委外单）、仓储交接岗（发出/直交/回收）、商业核价岗 + 成本财务（回收计价/价款）。
  - 前置：协议 `published` 且当前资格可选供；固定工序/规格/数量/原商业条件齐全；发出需 sourceBalance / 货权 / 保管商 / 位置齐备。
  - 时限：**无真源不编**（页面写死「一个正常交期」，最短交期与加急条件未记录）；登记 D-47。
  - 证据：协议发布凭据（原转换链）、委外单签发结果（整单不 subset）、发出/直交/回收分量记录、辅料实物核对、价款确认。
  - 关闭：回收分量核销原派出即该次闭环；未回收余额继续在外责任；协议/订单撤销需另办。
- Q3 与协同 / 交接 / 消息 / 待办的关系：
  - 待办：待发布的协议、待签发的委外单（2,030 draft 待办）、待回收的派出行、待核的辅料供耗返、待确认价款。
  - 协同：跨岗的复核-批准-签发挂号（本条）；独立批准与正文绑定（「旧批准不会自动覆盖新正文」）。
  - 交接：发出 → 加工方（本地发出 / 供应商直交两种，管理货权与保管位置）、回收 → 仓储/质量、成本 → 财务。
  - 消息：通知加工方/委外跟单/质量；企业微信或 IM 通知不等同业务完成（页面「未发出消息」写明）。
  - 边界：本节点是委外物理与合同事实，不自动入库、不自动付款，也不生成加工终点；质量另走 QUAL 链。
- Q4 与腾讯 IM 群关系：建议仅向「委外跟单群 / 加工方对接群」推**发出/回收/异常通知**，群内可认领跟进（如催回收）但仍回本页办理；**不要求回执**（完成凭据是回收分量记录与价款确认）。页面无任何 IM 代码。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**（办理/台账型——需要发出单、回收单、直交列表、委外单列表才能办理与核对）
- 实际是否有数据列表：**部分有**——页头真实口径条有 5 个规模数字；主办理区列表（`subcontract-task-list`、既有委外单 WW-2026-100、分次回收）是合成案例；真列表在 `dispatch/list`（1,697）/`return/list`（165）/`direct/page`（4,686）/`subcontract-journey`（2,029）但本页办理区未接
- 列表入口/位置：左栏 `subcontract-task-list`（4 组任务，`journey` 路由）；`subcontract-case-ledgers`（既有委外单、辅料与价款台账，独立案例）；主区 `<form className="subcontract-form">` 按 `action` 切换表单
- 数据来源端点：
  - 页面实际调用（仅页头）：`page/subcontract-bill`（含 stage=receipt/issue、view=cost）、`page/subcontract-journey`
  - 已存在未接：`subcontract/dispatch/list`、`subcontract/return/list`、`subcontract/direct/page`、`subcontract/direct/{}/dispatch`、`subcontract/dispatch/{}/advance`、`subcontract/return/create`、`subcontract/rework/{}/follow-up`、`page/subcontract-reality-summary`、`page/subcontractMaterials`
- 真实数据探查（E1–E4）：
  - `subcontract-bill`：加工单 **1,296**（`outDoBillCata` + `outDoBillDet` 6,134 行），样本 `2026020031` 张家港市稳石新材料 2,522,533.22 6 行 税 13%；note「金额取表头 totalAmount，逐单差额 0；billNo 是系统单号，externalBillNo 外部单据号 1,288/1,296 有值」
  - `stage=receipt`：**1,985**（`outDoRkdCata`），样本 `2026110080` 宏涂金属 1,393 / 724.72 kg；note「金额已全量对账 数量×结算单价=表头，逐单差 0」
  - `stage=issue`：**1,697**（`outDoCkdCata`），样本 `2026110060` 苏州大用智能制造 1,145 / 805.82 kg，`amount: null`；note「出库侧未对账，amount 返回 null，不编金额」
  - `view=cost`：**156** 组，`feeTotal 9,106,795.3`、`productCount 115`，样本 `XD-01-0133` 工序 5，377 行/265 单/299,487 件/978,817.4 元/均价 2.5655；note「全量对账，不含材料成本，发出侧不参与避免重复计」
  - `subcontract-journey`：total **2,029**（表 2,030 减 1 占位），样本 `2026110080` status draft、quantity 0、uom null、supplierName null、dueOn 2026-12-05
  - 写动作列表：`actions.json` 16 条身份（`subcontract.order.createDraft`/`reviseDraft`/`releaseOrder`/`dispatch`/`registerDirectHandover`/`receivePartial`/`agreement.materializeDraft`/`agreement.publish` …）；提交走本地 `artifact({localOnly:true})`
- 是否有行内点选/详情入口：有（左栏任务分组 click 切换 action、表单按动作切换、面板 `Panel` 展示 route/step/source/result/history/scope）
- 若「应有而无」或「有端面无数据」：不属「无数据」；真数据在库、真端点在网，页面只接了页头汇总；缺口方案见 `⑤` 第 2–4 步。

## 证据
```text
$ grep -n "'/page/subcontracting'" -A 3 client/renderer/src/routes/domains.tsx
769:    path: '/page/subcontracting',
770:    title: '委外协议与交接',
771:    render: () => <SubcontractingWorkspace />,

$ grep -rn "api/tnet\|fetch(" client/renderer/src/pages/d/subcontractingVisual | head
useSubcontractBacklog.ts:30: fetch(url,...)  base='/api/tnet/page/subcontract-bill'  + get('/api/tnet/page/subcontract-journey?pageSize=1')
页面页头：「全库委外台账：加工单 1,296 张 / 委托方来料收货 1,985 张 / 我方料发出 1,697 张 / 成本口径 156 组（费用合计 9,106,795 元，涉 115 个产品）/ 本系统委外单 2,029 张。……本页下方收发案例为独立对照，不是其中某一张真实单据。」
hook 注释：「subcontractingVisual 的 12 个工作区全是 fixture（订单号 WW-2026-100、DRILL-DISPATCH-*、数量 300 kg…）」
主表单：<option value="DRILL-PROCESSOR-B">（示例已移除） / 当前委外资格有效</option>；提交 artifact({localOnly:true,purpose:'Ex…})

$ curl -s "/api/tnet/page/subcontract-bill?pageSize=1"
total 1296  sample {"billNo":"2026020031","externalBillNo":"26322000001503478561","billDate":"2026-02-27","customerName":"张家港市稳石新材料有限公司","amount":2522533.22,"lineCount":6,"taxRate":13}
$ curl -s "/api/tnet/page/subcontract-bill?stage=receipt&pageSize=1" → total 1985  sample {"billNo":"2026110080","supplierName":"宏涂金属科技（苏州）有限公司","quantity":1393,"weight":724.72,"amount":0}
$ curl -s "/api/tnet/page/subcontract-bill?stage=issue&pageSize=1" → total 1697  sample {"billNo":"2026110060","supplierName":"苏州大用智能制造有限公司","quantity":1145,"weight":805.82,"amount":null}
$ curl -s "/api/tnet/page/subcontract-bill?view=cost&pageSize=1" → total 156 feeTotal 9106795.3 productCount 115  sample {"productCode":"XD-01-0133","processCode":"5","lineCount":377,"billCount":265,"quantity":299487,"fee":978817.4,"avgUnitPrice":2.5655}
$ curl -s "/api/tnet/page/subcontract-journey?pageSize=1" → total 2029  sample {"orderNo":"2026110080","status":"draft","quantity":0,"uom":null,"dueOn":"2026-12-05","supplierName":null}

$ psql ... -Atc "select kind,count(*) from records_data where kind ilike '%outDo%' group by 1"
legacy.full.outDoRkDetails|9063  legacy.full.outDoCkDetails|6961  legacy.full.outDoBillDet|6134  legacy.full.outDoRkdCata|1985  legacy.full.outDoCkdCata|1697  legacy.full.outDoBillCata|1296  legacy.full.outDokhDetails|10

$ psql ... -Atc "select 'subcontract_order',count(*) ... union all ..."
subcontract_order|2030（全 draft）  subcontract_dispatch|0  subcontract_dispatch_line|0  subcontract_receipt|1  subcontract_receipt_pricing_revision|0  subcontract_direct_handover|0  subcontract_commercial_revision|0  subcontract_aux_material|0  subcontract_source_allocation|0

$ curl -s "/api/tnet/subcontract/dispatch/list?pageSize=1"  → total 1697（note：发出单与回厂单用 djbh 对账 1670/1697 可对上）
$ curl -s "/api/tnet/subcontract/return/list?pageSize=1"  → total 165（note：无独立退货单，退货写在 outDoRkDetails.bz）
$ curl -s "/api/tnet/subcontract/direct/page?pageSize=1"  → total 4686（outDoCkDetails 按单号/工序/型材聚合）
$ curl -s "/api/tnet/page/subcontract-reality-summary"  → note：委外单 2,030 真、协议版本 0、派工 0、收货 1、直交 0，「加工协议在本库没有记录，页面不得展示编造的协议号、加工方、数量与加工费」
```

> 纪律：**红线——不准改动代码，只能写文档**（只读探针，不改源码、不写库）；每个数字可复核；没查到的写「未核实 + 核实命令」。

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：委外加工协议→发出→直交→回收→退货的受控交接，差异可结算。
- **为什么这样设计**：发出与回收是两条真实腿，回收数量须与委外单对账（09 §4）。
- **对业务的强化与提升**：`useSubcontractBacklog` 真底数（1,296/1,985/1,697）可见；`dispatch/list`/`direct/page`/`return/list` 真端点可接。
- **边界与约束**：协议/商务版本表全 0；2,030 张委外单全 draft 说明只落草稿态；合成 DRILL 隔离。
- **旧系统痛点 → 本设计回应**：subcontract_order 2,030 全 draft、subcontract_commercial_revision 0；旧页无交接办理；新设计接 dispatch/list 与 return/list 按委外单行对账，防多发多收。
- **设计依据**：`09-采购供应委外与岗位.md` §4；`409-QS404` 委外契约。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`subcontract_order` 2,030、`subcontract_receipt` 1；`subcontract_commercial_revision` 0；dispatch/list 真端点存在；2,030 全 draft。
- **审查结论与补强**：方案成立。补强：发出/回收按委外单行对账（防多发/多收）；协议商务层另补。
- **Q0 建议 ★最佳复核**：D-47 维持 ★A（办理区接 dispatch/list+direct/page+return/list 与已有 4 写端点，协议/辅料/商业层业务给后落表）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 30px / 字号 28px / 行高 1.9；surface 1 块、说明 6 处、无 fetch。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：不属「无数据」；真数据在库、真端点在网，页面只接了页头汇总；缺口方案见 ⑤ 第 2–4 步。（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：前置 BUY-02 采购单编制与签发（N39）；后置 BUY-03 废铝换棒与转换（N41，路由 material-conversion，同菜单末卡）；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：页头保留；办理区接真端点（原合成），补协议/派工/回收/商业版本表与写端点；顶部「委外需求 → 协议 → 派工 → 回收交接」节点条。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 3 批已出）**：`04-执行记录/线框图-N40-委外协议与交接-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

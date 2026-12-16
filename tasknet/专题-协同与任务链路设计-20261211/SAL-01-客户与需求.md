task: N02
# SAL-01 客户与需求 研究报告

- 检查项：N02（菜单02·客户与需求 第1步；来源：§7.1）
- 左侧菜单：2. 客户与需求（路由：`customer-demand`；页面 `/page/customer-demand` → `CustomerDemandWorkspace`）
- 页段：SAL-01 ｜ 顶部业务链归属：main/sales（SAL-01）
- 前置节点 / 后置节点：无（SAL-01 为链首）；后置 SAL-02 报价编制与审价（页面「订单未派工」详情有「查看报价工作区 →」`#quotation`）
- 检查日期：2026-12-15
- 开工前预判备案：办理/表单型 + 台账/清单型混合（既有订单未派工列表，也有草稿/授权/转单办理区）；重点查真实列表、正式需求表、办理命令与交接留痕

## 0. 形态判定
- 形态：办理/表单型（兼台账/清单型列表作为选对象入口）
- 判断依据：页面以「选一条订单未派工 → 办理草稿/授权/转单/伙伴主档」为主，列表只是选对象入口；不是纯台账页。

## ① 有没有数据表/数据
- 结论：**有真实老库数据可读，但正式需求实体表全空**。
- 实查证据（E1–E4）：
  - 正式需求/转单表：`demand_request` 0、`demand_request_revision` 0、`demand_conversion` 0、`demand_closure_movement` 0；`customer_quote` / `customer_quote_line` 均 0（与 SAL-02 空壳一致）。
  - 主数据：`business_partner` 648 行，其中 `customer_enabled=true` 34 户、false 614。
  - 老库 `records_data`：`legacy.full.khddnr` 19,959、`legacy.full.khddml` 11,149、`legacy.full.khddcpzpgxb` 67,379（页面列表来源是 `production/demands` 对 khddnr 的聚合，不是 demand_request）。
  - 客户确认单端点 `page/customerConfirm/list` 实返 total=22（核对资料 tab 用；不是客户需求单据）。

## ② 页面是否符合该形态
- 页面真实调用（源码 E5）：`/api/tnet/production/demands`（订单未派工列表）、`/api/tnet/demand-conversion/list`（本岗具体任务待办）、`/api/tnet/page/customerConfirm/list`（客户确认单）、`/api/tnet/page/partner-list`（客户主档选择）、`/api/cmd/<commandCode>`（5 条 demand 命令：`demand.createDraft` / `reviseDraft` / `importPreview` / `authorizeDraft` / `convertToOrder`）。
- 是否符合：**部分错位**——页面三个分段（本岗具体任务 / 订单未派工 / 核对资料与办理全程）与办理表单都在，能力符合办理型；但：
  1. 「订单未派工」列表实返 780 组、6,924,064 kg、未派工 780、已派工 0、逾期 703 组（E1），数据源是**老库客户订单行聚合**，页面自己写明「不是正式客户需求单据——合同口径的 demand_request 表当前 0 行」；
  2. 「本岗具体任务」读 `/api/tnet/demand-conversion/list` 实返 total=0（E2），`demand_conversion` 0 行；
  3. 办理动作已接真命令 `/api/cmd/<code>`（注释：契约实现且不写业务表），但需求草稿/授权/转单正式实体表全 0，页面无正式需求可办。

## ③ 前序→本节点状态衔接
- 上一节点：无（main/sales 链首 SAL-01；可由「我的工作」/菜单进入）。
- 本节点可读到的来源：老库客户订单行 `khddnr`（19,959）经 `production/demands` 聚合为 780 组（E1）；客户主档 `business_partner` 648/可用 34（E3）。
- 断点：上一环节没有正式需求草稿/批准记录（`demand_request` / `demand_request_revision` 0 行），页面只能从老库订单行选对象，来源键/原件版本链/政策记录取不到（页面文案也说明「现有订单行快照，无原件版本链、无草稿政策记录」）。

## ④ 本节点→后节点结束态
- 下一节点：SAL-02 报价编制与审价（列表详情链接 `#quotation`）；转单成功后的接手方为订单岗/销售订单与批次（SAL-03）。
- 应产出的可移交结束态：正式需求号与版本（`demand.authorizeDraft` → `formalDemandRef`）、草稿 `draftId`/`draftRevisionId`、转单 `orderRef`（页面命令结果区展示这些字段）、交接对象（编制→需求授权办理→销售编制/转单→订单岗）。
- 现在是否有可读结束态：**无**——`demand_request` / `demand_request_revision` / `demand_conversion` 全 0 行；`demand-conversion/list` total=0；没有正式需求单可交给 SAL-02/订单岗。页面「记下已交接给…」目前只写 `localStorage`（`saveChoice`），不是服务端状态，后节点读不到。

## ⑤ 定性 + 方案
- 定性：**有端面错位**（页面能力与办理表单符合办理型；但列表口径是「客户订单未派工」而不是正式客户需求单，正式需求/转单表 0 行，状态链也无正式单据可传）。
- 方案：
  1. 保留现有 780 组老库聚合列表（口径已在页面写明），继续作为选对象入口；不把它冒充 `demand_request`（成本 0；验证：E1 total=780 / E3 demand_request 0）。
  2. 正式需求链：走页面已接的 `demand.createDraft → authorizeDraft → convertToOrder` 契约命令（或补真实落库链路），产出 `draftId / draftRevisionId / formalDemandRef / orderRef`，并写 `demand_request`/`demand_request_revision`/`demand_conversion` 真记录后再交 SAL-02/SAL-03（成本：后端契约落库+前端联调，另立卡；验证：三表行数 >0 且 `/api/tnet/demand-conversion/list` total>0）。
  3. 交接记录目前只在前端 `localStorage`：需落服务端协同/待办实体（见 §6 Q2），否则跨岗不可见（验证：新表有记录、下一岗可读；本阶段只写方案不改码）。
  4. 时限/SLA 无真源，不设默认值，列 Q0 待用户决策。
- 待用户决策（汇总至 `Q0-待用户决策.md`）：正式需求是否要从老库 khddnr 补建来源链；需求授权/转单交接是否纳入统一协同待办；时限口径。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是**。页面内置跨岗链路：草稿编制 → 需求授权办理（独立批准，编制人不能当批准人）→ 销售编制/转单 → 订单岗；`handoffByCommand` 明确列出交给谁、带什么、边界在哪。依据：页面真实存在 3 类交接对象与「独立批准」约束；但当前协同只在前端留档（`localStorage`），无服务端协同表（大纲实测 `collaboration%` 0 张）。
- Q2 若需要，协同怎么建模：发起=需求编制岗（`demand.createDraft`/`reviseDraft`）；承接=需求授权办理岗（独立批准）、销售编制/转单岗、订单岗；前置=草稿版本 + 完整报告 + 独立批准；时限=**无真源不编**；证据=草稿 `draftId`/`draftRevisionId`、授权 `formalDemandRef`、转单 `orderRef`；关闭=转单完成/需求关闭（`demand_closure_movement` 当前 0 行，规则待建）。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本页产生「交接」动作（记下已交接给谁）与「待办」展示（`demand-conversion/list`，当前 0）；交接现在只本地存；「消息」未接（页面仅转发 `mes-chat-task` 前端事件，未写消息/IM 表）；四词边界：交接是协同的移转留痕，待办是带承接人的工作项，消息只是提醒，不替代批准/转单。
- Q4 与腾讯 IM 群关系：页面没有直接调 IM 群接口；AI 核对「交责任岗核对」派发 `mes-chat-task` 自定义事件（文案称销售协作群），是否真落群/回执需再核 IM 归档表（`im_archive_message` 大纲实测仅 5 行）；建议销售群通知/认领方案在 Q4 统一设计，不在本页硬编码。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**——应有「订单未派工」选对象列表（已有，780 组）、「本岗具体任务」待办列表（应有，当前 0）、「核对资料」5 项清单与客户确认单表（22 条）。
- 实际是否有数据列表：**有**。订单未派工列表实有 780 组（服务端分页、筛选项：全部/未派工/已派工/逾期、客户订单号、关键字）；本岗具体任务 0 条空态；客户确认单 22 条；客户主档可选 34 户。
- 列表入口/位置：页面分段 tab「本岗具体任务 / 订单未派工 / 核对资料与办理全程」；订单未派工表 `cdemand-demand-table` + 右侧「需求详情」；办理区二级 tab「本次办理 / 来源与净额度 / 原结果与后继」。
- 数据来源端点：`/api/tnet/production/demands`（列表，回 `total/summary/items`）、`/api/tnet/demand-conversion/list`（待办）、`/api/tnet/page/customerConfirm/list`（客户确认单）、`/api/tnet/page/partner-list?role=customer`（客户选择）、`/api/cmd/<code>`（办理命令）。
- 真实数据探查：`production/demands` total=780、summary groups 780 / pendingGroups 780 / allocatedGroups 0 / overdueGroups 703 / totalQty 6,924,064 / overdueQty 5,241,414；样本 `|XD-03-0029` / `KYC-CGDD2207088` / 1159 / PENDING / 逾期1594天；`demand-conversion/list` total=0；`customerConfirm/list` total=22；`business_partner` 648（customer_enabled 34）。
- 是否有行内点选/详情入口：**有**——列表行点选切换右侧需求详情，详情含客户订单号/产品/需求量/交期/派工状态/订单行数/涉及订单数，并链接 `#quotation`；办理区有筛选按钮/搜索/分页（Pager）。
- 若「应有而无」或「有端面无数据」：**本岗具体任务/正式需求链无数据**；断点=老库只有订单行聚合（khddnr 19,959 → 780 组），`demand_request`/`demand_conversion` 0 行，`demand-conversion/list` 0；方案=按 §⑤ 第 2 步补正式需求链落库后再接转单，不在本页造假数据。

## 证据
```text
$ sed -n '722,725p' client/renderer/src/routes/domains.tsx
  {
    path: '/page/customer-demand',
    title: '客户与需求',
    render: () => <CustomerDemandWorkspace />,
  },

$ curl -s "http://localhost:8080/api/tnet/production/demands?page=1&pageSize=2&view=all" | python3 -c ...
total 780 summary {'groups': 780, 'totalQty': 6924064, 'allocatedGroups': 0, 'pendingGroups': 780, 'overdueGroups': 703, 'overdueQty': 5241414, 'allocatedQty': 0, 'unallocatedQty': 6924064}
sample [('|XD-03-0029', 'KYC-CGDD2207088', 'XD-03-0029', 1159, 'PENDING', 1594), ('|XD-03-0031', 'KYC-CGDD2209303', 'XD-03-0031', 573, 'PENDING', 1526)]

$ curl -s "http://localhost:8080/api/tnet/demand-conversion/list?pageSize=5" | python3 -c ...
total 0 items 0

$ curl -s "http://localhost:8080/api/tnet/page/customerConfirm/list?pageSize=5" | python3 -c ...
total 22 items 5 sampleKeys ['id', 'customerCode', 'customerName', 'customerMissing', 'projectCode', 'projectName', 'docType', 'docNo', 'version', 'status', 'confirmedBy', 'confirmedAt']

$ /Users/ddt/pgenv18/bin/psql "postgres://mrpmes@127.0.0.1:5432/mes_shard_01" -Atc "select 'demand_request',count(*) from demand_request union all select 'demand_request_revision',count(*) from demand_request_revision union all select 'demand_conversion',count(*) from demand_conversion union all select 'demand_closure_movement',count(*) from demand_closure_movement union all select 'customer_quote',count(*) from customer_quote union all select 'customer_quote_line',count(*) from customer_quote_line union all select 'business_partner',count(*) from business_partner"
demand_request|0
demand_request_revision|0
demand_conversion|0
demand_closure_movement|0
customer_quote|0
customer_quote_line|0
business_partner|648

$ /Users/ddt/pgenv18/bin/psql "postgres://mrpmes@127.0.0.1:5432/mes_shard_01" -Atc "select customer_enabled,count(*) from business_partner group by 1 order by 1"
f|614
t|34

$ /Users/ddt/pgenv18/bin/psql "postgres://mrpmes@127.0.0.1:5432/mes_shard_01" -Atc "select kind,count(*) from records_data where kind in ('legacy.full.khddnr','legacy.full.khddml','legacy.full.khddcpzpgxb') group by 1 order by 2 desc"
legacy.full.khddcpzpgxb|67379
legacy.full.khddnr|19959
legacy.full.khddml|11149

$ grep -n "fetch(" client/renderer/src/pages/d/customerDemand/CustomerDemandWorkspace.tsx
191: fetch(`${DEMAND_API}?${qs}`, ...
257: fetch('/api/tnet/demand-conversion/list?pageSize=50', ...)
267: fetch('/api/tnet/page/customerConfirm/list?pageSize=100', ...)
291: fetch(`/api/tnet/page/partner-list?${qs}`, ...)
301: fetch(`/api/tnet/production/demands?page=1&pageSize=1&id=...`, ...)
373: fetch(`/api/cmd/${commandCode}`, ...)

$ grep -n "saveChoice\|aiReviewHandoff" client/renderer/src/pages/d/customerDemand/CustomerDemandWorkspace.tsx
130: saveChoice(key, record);
133: aiReviewHandoff({ ... });
419: saveChoice(aiHandoffKey, record);
421: aiReviewHandoff({group: 'sales', ...});
```

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：把客户需求从口头/单表订单变成可授权、可转单的正式需求链，区分需求、预测与正式订单。
- **为什么这样设计**：需求按「草稿→授权（独立批准）→转单」分步，独立批准人不能是编制人；转单保留来源并冲减可转额度，避免同量重复承诺（04 §3）。
- **对业务的强化与提升**：需求来源、授权与转单可追溯；客户/料号版本化；未派工 780 组可见但不冒充正式需求。
- **边界与约束**：不把老库 `khddnr` 客户订单聚合当作 `demand_request`；交接记录不能停留在浏览器 `localStorage`。
- **旧系统痛点 → 本设计回应**：demand_request* 0、页面仅客户订单未派工聚合 780 组、交接只在前端 localStorage；新设计聚合只读、正式需求走契约命令、交接落服务端协同记录（跨岗可见）。
- **设计依据**：`04-销售客户报价订单与交付承诺.md` §1–§3；`岗位与域详细设计/04-销售订单岗位流程页面字段细化.md`。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`demand_request`/`demand_request_revision`/`demand_conversion` 仍 0；页面聚合 total=780；`im_archive_message` 5 行未变。
- **审查结论与补强**：保留聚合列表、正式需求走契约命令、交接落服务端三点成立；补强：第 3 步「交接只在前端 localStorage」必须改服务端协同/交接记录，否则跨岗不可见。
- **Q0 建议 ★最佳复核**：D-03 修订：老库 `khddnr` 只作历史未派工订单底数只读，不补建为 `demand_request`（订单≠需求，避免伪造需求→订单链路，与 D-04/D-06/D-08 同口径）；正式需求链由新流程建。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 24px / 字号 29px / 行高 1.75；surface 8 块、说明 10 处、fetch 12。
  - B 子模块缺失/办理断点：断点：上一环节没有正式需求草稿/批准记录（demand_request / demand_request_revision 0 行），页面只能从老库订单行选对象，来源键/原件版本链/政策记录取不到（页面文案也（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：有页签/步骤块但无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：无（SAL-01 为链首）；后置 SAL-02 报价编制与审价（页面「订单未派工」详情有「查看报价工作区 →」#quotation）；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：顶部加「需求登记 → 转订单 → 派工」节点条；正式需求/转单表缺失列为待建（B），现存列表保留并标「老库订单聚合」；说明与筛选折叠，表格区紧凑。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 2 批已出）**：`04-执行记录/线框图-N02-客户与需求-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

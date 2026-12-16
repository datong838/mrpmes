task: N07
# SAL-06 履约风险与岗位交接 研究报告

- 检查项：N07（菜单02·客户与需求 第6步；来源：§7.1）
- 左侧菜单：2. 客户与需求（路由：`sales-handoff`；页面 `/page/sales-handoff` → `SalesHandoffWorkspace`）
- 页段：SAL-06 ｜ 顶部业务链归属：sales（SAL-06「履约风险与岗位交接」）
- 前置节点 / 后置节点：前置 SAL-04 订单变更与余量 / SAL-05 客户工程确认；后置 跨岗协同 PLN-03、仓储 WH-04/WH-05
- 检查日期：2026-12-15
- 开工前预判备案：看板/协同待办型（按订单看履约风险与岗位责任接力）+ 说明/规则型（四段阅读）；重点查是否接真实交接/风险数据、是否仍是本地合成快照

## 0. 形态判定
- 形态：看板/统计型 + 协同/待办型（履约风险与岗位交接视图）
- 判断依据：页面围绕一笔订单看「订单与承诺 / 责任跟进 / 责任关系 / 原件与历史」四段：批次分量指标、责任来源清单、责任关系图、原件字段；不是业务台账主数据页，也不在本页办理。

## ① 有没有数据表/数据
- 结论：**有真端点与真数据可读，但页面当前完全没有调用它们；页面展示的是本地合成快照**。
- 实查证据（E1–E4）：
  - 真端点 `GET /api/tnet/d/page/salesHandoff` 实返 total=11,149、items=20（取样：2026110966 昆山皇田汽车配件工业有限公司 owner=231204059 amount=0 status=PENDING createdAt=2026-11-26）；handler 从 `legacy.full.khddml` 按 `wfddbh` 分组、`zdrdm` 作 owner，并合并 `records_data` kind `salesHandoff`（当前 0 行 → 全部 PENDING）。
  - 真端点 `GET /api/tnet/page/salesRiskOverview` 实返 3 项：`UNDELIVERED 未交付量(kg)=1,333,819.36`、`RETURN-RATE 退货单占比(%)=11.01`、`ORDER-COUNT 订单数=11,149`；source=`legacy.full.khddnr` + `legacy.full.xsfhdml`。
  - 页面实现 `handoffModel.ts` 自述「Independent read-only synthetic snapshots. No write payloads, mutable business facts or network.」；`CASES` 9 个案例（normal/zero/quality/occurred/custody/legacy/incomplete/unknown/restricted），`makeSnapshot` 写死 `company:'主体（未接入）'`、`customer:'客户（未取得）'`、`order:'销售单（未取得）'`、批次甲 100/乙 80、实发 45/10、事件日期 2026-10-24~26。
  - `grep "fetch(|api/tnet|liveClient" salesHandoffVisual` 结果为空；`records_data` kind 含 handoff 的 0 行。

## ② 页面是否符合该形态
- 页面结构真实存在（源码 E5）：四段 tab（订单与承诺/责任跟进/责任关系/原件与历史）、承诺批次表与四项指标（当前承诺/净履约/净关闭/待履约余量）、责任跟进清单表（环节与责任/情况/截点/查看）、责任关系图、原件字段表。
- 是否符合：**结构符合看板/协同型，但数据源错位**——页面全部读取本地 `handoffModel.ts` 的 9 个合成快照（无网络请求），标题下还写「独立案例 · 不执行业务」「合成读取快照」；真端点 `d/page/salesHandoff`（11,149 单）与 `page/salesRiskOverview`（3 指标）都没接。
- 页面还写「本页阅读不登记接收或完成」，即无写操作；但展示的订单号是「销售单（未取得）」、客户「客户（未取得）」、责任人是 方琳/陈博/周敏/刘洁/王芸/李峰/赵强/孙萍/吴杰/郑浩/林涛 等本地静态人名，与真库 11,149 张交接单/4,030 员工无对应。

## ③ 前序→本节点状态衔接
- 上一节点：SAL-04 订单变更与余量 / SAL-05 客户工程确认。
- 应读到的前序结束态：变更单影响范围（`order_change_*` 0 行）、客户工程确认结果（`customer_engineering_*` 0 行、wlmz 905 初始 stepsDone=0）、订单/批次状态（`sales_order` 31,734 全 draft）。
- 实际：本页不读任何前序表，读的是合成快照；前序也没有已确认/已变更状态可承接（N04–N06 已查实）。
- 断点：SAL-06 与前序完全断开——既无真实数据输入，也无『上一节点→本节点』状态字段。

## ④ 本节点→后节点结束态
- 下一节点：PLN-03 跨岗协同（N66）、WH-04 发货通知与实际出库（N31）、WH-05 运输签收退回与费用（N32）。
- 应产出的可移交结束态：交接单状态（PENDING→已接收→已完成，带责任岗、差异范围、完成凭据）、风险指标与责任清单。
- 现在是否有可读结束态：**无**——真端点 `d/page/salesHandoff` 全是 `PENDING`（`records_data` kind salesHandoff 0 行），无接收/完成接口；页面文案明确「不登记接收或完成」。
- 断点：无服务端交接单流转记录，后节点（跨岗协同/发货）读不到本页交接状态。

## ⑤ 定性 + 方案
- 定性：**有端面错位**（四段阅读/看板结构在，但数据源是本地合成快照、无网络调用；真端点 11,149 交接单 + 3 项风险指标未接，且无接收/完成落库）。
- 方案：
  1. 接真端点：页面订单与承诺/风险指标改读 `GET /api/tnet/page/salesRiskOverview`（未交付量 1,333,819.36 kg、退货单占比 11.01%、订单数 11,149）；交接清单改读 `GET /api/tnet/d/page/salesHandoff`（total=11,149，owner=zdrdm、status=PENDING），替换本地 9 个合成案例与静态真人名（成本：前端接线约 0.5–1 人日；验证：页面请求命中两端点、清单显示真实订单/客户/owner）。
  2. 交接流转落库：`records_data` kind `salesHandoff` 当前 0 行；按「跟单发起交接→责任岗接收→完成凭据→关闭」落记录/接口，产出可读状态供 PLN-03/WH-04 消费（另立卡；验证：交接单状态不再全 PENDING、接收/完成有回执）。
  3. 责任关系图/责任跟进清单按真订单各域状态聚合（客户工程/工程包/质量隔离/计划/发运/结算），不再用写死快照与假人名。
  4. 本阶段只写方案，不改代码不写库。
- 待用户决策（汇总至 `Q0-待用户决策.md`）：交接单状态机（谁可接收/退回/完成）、责任岗口径（zdrdm 作 owner 是否可接受）、交接时限/SLA 无真源。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是（本页本身就是岗位交接协同视图）**。页面设计 12 个责任节点（客户工程/工程发布/质量限制/结算/订单承诺/计划材料/现场执行/实际发运/材料/设备/岗位责任接收/运输客户认可）与 15 条接力边；但当前仅本地合成快照，真交接单全 PENDING，无协同实体。
- Q2 若需要，协同怎么建模：发起=跟单发现差异/未完义务并发起交接；承接=下一责任岗（质量/仓储/计划/工程/财务等，对应真 employee/position 表与责任岗）；前置=真实订单批次、差异来源、原承诺；时限=**无真源不编**（待 Q0）；证据=交接单状态迁移记录 + 完成凭据（`records_data` kind salesHandoff 当前 0 行）；关闭=责任岗接收并提交完成凭据后关闭，普通退回不自动恢复承诺。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本页直接对应「交接」（岗位责任接收节点）+「协同」（跨域责任接力）；页面自述「消息已读不等完成」「本页阅读不登记接收或完成」；当前无服务端待办/消息；四词边界：交接=责任移交与接收凭据，协同=跨岗处理过程，待办=待接收/待完成项，消息=提醒。
- Q4 与腾讯 IM 群关系：本页无 IM 群调用；交接超时/风险升级是否推销售/生产/仓储群、通知还是群内认领待 Q4 统一设计并写 Q0。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**——应有责任跟进清单（按环节/责任人/状态）、承诺批次分量表、交接单列表/风险指标；可按订单筛选。
- 实际是否有数据列表：**有表结构，但无真实业务数据**——页面表格/图全部来自 `handoffModel.ts` 9 个本地合成案例（CASES normal/zero/quality/occurred/custody/legacy/incomplete/unknown/restricted）；无 fetch 请求；真列表端点 `d/page/salesHandoff` 与风险端点未接。
- 列表入口/位置：四段 tab「订单与承诺」（承诺批次表+四项指标）、「责任跟进」（责任跟进清单表+筛选/搜索）、「责任关系」（关系图节点）、「原件与历史」（原件字段表+历史事件）；顶部案例下拉「查看案例」切换 9 个合成场景。
- 数据来源端点：**页面无数据源端点**；真实可用端点：`GET /api/tnet/d/page/salesHandoff`（11,149 单交接，owner/状态）、`GET /api/tnet/page/salesRiskOverview`（3 项风险指标，源 legacy.full.khddnr + xsfhdml）。
- 真实数据探查：salesHandoff total=11,149、items=20 取样 2026110966 昆山皇田 owner 231204059 PENDING；salesRiskOverview 未交付量 1,333,819.36 kg、退货率 11.01%、订单数 11,149；records_data kind salesHandoff 0 行；handoffModel 快照 company「主体（未接入）」等。
- 是否有行内点选/详情入口：**有**——责任清单「查看责任」滚动到选中来源详情；批次按钮弹出批次核对；关系图节点可点；原件下拉选择记录；但全部只读本地快照，不更新业务状态。
- 若「应有而无」或「有端面无数据」：**真实交接数据应有而无**（页面有端面，数据源是本地合成）；断点=SalesHandoffWorkspace 无任何 fetch、handoffModel 写死合成快照；真端点已存在（11,149 + 3 指标）只是未接；交接单状态表 0 行；方案见 §⑤ 第 1/2 步（只写文档，不改代码）。

## 证据
```text
$ sed -n '1013,1016p' client/renderer/src/routes/domains.tsx
    path: '/page/sales-handoff',
    title: '履约风险与岗位交接',
    render: () => <SalesHandoffWorkspace />,

$ sed -n '1,26p' client/renderer/src/pages/d/salesHandoffVisual/handoffModel.ts
// Independent read-only synthetic snapshots. No write payloads, mutable business facts or network.
export const CASES = [
 ['normal','分批交付与余量关闭',...], ... 共 9 个
]
...
customer:'客户（未取得）', order:'销售单（未取得）', ...
batches:[batch('甲',100,45,0,0,20,5),batch('乙',80,10,0,0,0,0)]

$ grep -rn "fetch(\|api/tnet\|liveClient" client/renderer/src/pages/d/salesHandoffVisual
(no fetch calls)

$ curl -s "http://localhost:8080/api/tnet/d/page/salesHandoff" | python3 -c ...
keys ['items', 'total', 'page', 'pageSize']
total 11149 items 20
first {'id': '2026110966', 'customerName': '昆山皇田汽车配件工业有限公司', 'owner': '231204059', 'amount': 0, 'status': 'PENDING', 'createdAt': '2026-11-26 0:00:00'}

$ curl -s "http://localhost:8080/api/tnet/page/salesRiskOverview" | python3 -c ...
{"items":[{"id":"UNDELIVERED","metric":"未交付量(kg)","value":1333819.36,"level":"normal"},{"id":"RETURN-RATE","metric":"退货单占比(%)","value":11.01,"level":"normal"},{"id":"ORDER-COUNT","metric":"订单数","value":11149,"level":"normal"}],"total":3,"page":1,"pageSize":20,"source":["legacy.full.khddnr","legacy.full.xsfhdml"]}

$ grep -n "d/page/salesHandoff" cloud/server/src/page/order-production.page.ts
61: { path: 'd/page/salesHandoff', method: 'GET', kind: 'query' },
969: // ── 11) 销售交接（d/page/salesHandoff）────────────────────
970: routes.set('GET d/page/salesHandoff', async (input) => {
... （handler 从 records_data kind='legacy.full.khddml' 按 wfddbh 分组，zdrdm 当 owner；合并 kind salesHandoff 当前 0 行 → 全 PENDING）

$ /Users/ddt/pgenv18/bin/psql "postgres://mrpmes@127.0.0.1:5432/mes_shard_01" -Atc "select kind,count(*) from records_data where kind ilike '%handoff%' group by 1"
（0 行）
```

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：把履约风险做成「责任岗接力」清单：风险指标 + 12 责任节点/15 接力边的交接视图。
- **为什么这样设计**：交接=责任移交+接收凭据；页面阅读不登记接收或完成（页面自述）；交接状态机发起→接收→完成/退回须服务端落库（03 U4）。
- **对业务的强化与提升**：未交付量 1,333,819.36 kg、退货占比 11.01% 等真指标可见；责任交接可追；不再用假人名/本地快照。
- **边界与约束**：`zdrdm` 只是原制单人，不等于当前承接责任岗；本地 9 个合成案例清除。
- **旧系统痛点 → 本设计回应**：d/page/salesHandoff 11,149 全 PENDING、salesHandoff kind 0、owner 取 khddml.zdrdm；旧页把原制单人当责任岗；新设计 owner 只标「原制单人（参考）」、真实承接岗业务定岗或指派、未定前显式待指派、交接落服务端状态机。
- **设计依据**：`02-业务域岗位与工作台设计.md` §1/§4；`03-端到端业务链与统一动作契约.md` U4。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`d/page/salesHandoff` total=11,149 全 PENDING；`salesRiskOverview` items=3；`salesHandoff` kind 0；左列 owner 取 khddml.zdrdm。
- **审查结论与补强**：接真端点 + 交接落库成立；补强：owner 字段只能展示为「原制单人（参考）」，真实承接责任岗按业务定岗规则或指派产生，未定前显式待指派。
- **Q0 建议 ★最佳复核**：D-12 修订：不用 zdrdm 当责任岗；交接状态机落服务端，owner 标注为原制单人参考，责任岗口径业务定；时限留空。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 24px / 字号 28px / 行高 1.7；surface 10 块、说明 5 处、无 fetch。
  - B 子模块缺失/办理断点：断点：SAL-06 与前序完全断开——既无真实数据输入，也无『上一节点→本节点』状态字段。（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：有页签/步骤块但无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：前置 SAL-04 订单变更与余量 / SAL-05 客户工程确认；后置 跨岗协同 PLN-03、仓储 WH-04/WH-05；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：接 `page/salesRiskOverview` 真指标 + 11,149 交接单；顶部「履约风险 → 交接发起 → 承接 → 完成」节点条；合成快照面板拆除，交接办理落服务端表。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 1 批已出）**：`04-执行记录/线框图-N07-履约风险与岗位交接-紧凑版-20261216.html`（三页签可切换，样例数据评审用；索引 `04-执行记录/线框图索引-20261216.html`）。

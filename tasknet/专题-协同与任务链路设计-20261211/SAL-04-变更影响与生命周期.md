task: N05
# SAL-04 订单变更与余量 研究报告

- 检查项：N05（菜单02·客户与需求 第4步；来源：§7.1）
- 左侧菜单：2. 客户与需求（路由：`order-lifecycle`；页面 `/page/order-lifecycle` → `OrderLifecycleWorkspace`）
- 页段：SAL-04 ｜ 顶部业务链归属：sales（SAL-04「变更影响与生命周期」）
- 前置节点 / 后置节点：前置 SAL-03 订单与批次交付；后置 SAL-06 履约风险与岗位交接（及计划/生产余量调整）
- 检查日期：2026-12-15
- 开工前预判备案：台账/清单型（变更记录表 + 订单明细对照）+ 说明/口径型（5 动作边界、5 步路线、26 条边界规则）；重点查变更记录来源、订单变更表、明细对照与影响链

## 0. 形态判定
- 形态：台账/清单型（变更记录列表 + 订单明细对照表）+ 说明/口径型（边界与规则）
- 判断依据：页面核心是「变更 / 关闭 / 重开记录」表和「订单明细与变更对照」表，其余是边界规则说明；不是独立办理表单页（没有提交审批动作）。

## ① 有没有数据表/数据
- 结论：**有 4 条老库变更痕迹 + 真实订单明细；没有变更单/申请/证据表记录**。
- 实查证据（E1–E4）：
  - 真端点 `GET /api/tnet/page/orderChangeScope` 实返 total=4、items=4；note 明说「现有数据没有变更单表；本页按 khddml 的 lastEditKhddbhDate / relationAdvanceWfddbh 两个真实痕迹列出变更范围」。
  - 4 条记录：2025071968 昆山皇田（原 2025-07-24→2025-07-28，客户单号变更，RECORDED，王亚楠 231204059）；2025060361 武汉林骏（06-05→06-24，杨淼 230210014）；2025052027 武汉林骏（05-24→06-05，杨淼）；2025052587 赛联压铸（05-29→06-07，杨淼）。
  - 订单行端点 `GET /api/tnet/page/orderBatchPlanning/orderLines?orderNo=2025071968` 实返 1 行：SKU `XD-99-5800`、订货 342、计划发 342、实发 341.52、未发 0.48、交期 2025-07-28。
  - 变更实体表：`order_change_application` 0、`order_change_application_line` 0、`order_change_evidence` 0、`order_change_line` 0、`order_change_request` 0（表都在，均空）。
  - 底数端点 `order-lifecycle-summary`：31,734 订单（全 draft）/29,701 行（全 open）/35 客户；说明本页没有已确认订单状态可承接。

## ② 页面是否符合该形态
- 页面真实调用（源码 E5）：`useOrderLifecycleSummary`（`order-lifecycle-summary`）、`useOrderChangeRecords`（`page/orderChangeScope`）、`useOrderLines`（`page/orderBatchPlanning/orderLines?orderNo=`）；无写接口、无本地假数据。
- 是否符合：**符合台账+口径型**——变更记录表 4 条真数据、点行切换订单明细对照（默认取第一条 2025071968）、底下 5 动作边界 / 5 步办理路线 / 26 条边界规则都是口径说明；页面注明「关闭与重开流水现有数据仍为空」。
- 缺口：只有「看记录」，没有变更单办理表单/写接口；4 条记录是 khddml 字段痕迹推导（请求人取 `zdrdm` 经 `pubygxx.ygdm` 姓名），不是正式变更申请单。

## ③ 前序→本节点状态衔接
- 上一节点：SAL-03 订单与批次交付。
- 应读到的前序结束态：已确认订单/批次承诺（`sales_order.status` 非 draft、批次记录）。
- 实际：`sales_order` 31,734 全 draft（N04 已查实）；本页从老库 `khddml`（11,149 条订单主表）里筛出 4 条 `lastEditKhddbhDate` / `relationAdvanceWfddbh` 非空的变更痕迹；订单明细来自 `orderBatchPlanning/orderLines`（老库订单行/发货聚合）。
- 断点：新表 `order_change_*` 全 0，无正式变更申请/批准/证据链；前序没有已确认订单态，本页变更只能是对老库痕迹的只读回放。

## ④ 本节点→后节点结束态
- 下一节点：SAL-06 履约风险与岗位交接（及 PLN-04 余量重排/计划调整）。
- 应产出的可移交结束态：变更单号/版本、影响范围（交期/数量/批次/客户单号）、影响评估结论与责任岗位、后继执行状态。
- 现在是否有可读结束态：**无**——`order_change_application/request/line/evidence` 全 0；页面无提交/批准入口；4 条记录 status 固定 `RECORDED`，无影响评估与责任岗位字段（`batchNo` 为空，原因仅「客户单号变更/关联前置单」）。
- 可读的现状事实：订单明细对照（订货/计划发/实发/未发/交期）可以读，但只是老库原值，不含变更后承诺的正式结果。

## ⑤ 定性 + 方案
- 定性：**状态链断**（记录表与明细对照符合台账型、数据真实；但无变更单表记录、无影响评估/批准/执行状态，无法传给 SAL-06/计划余量）。
- 方案：
  1. 保留现有 `page/orderChangeScope` 4 条老库痕迹与 `orderLines` 对照（页面已注明口径），作为历史证据只读展示；不把它冒充正式变更单（验证：E1/E2 输出）。
  2. 新建/启用变更流程实体落库：`order_change_request`/`application`/`line`/`evidence` 按「申请→影响评估（交期/量/批次/余量）→独立批准→执行→关闭/重开」写入，产出变更单号与可读状态供 SAL-06 与 PLN-04 消费（另立卡；验证：五张表行数 >0、状态可查、后节点能按单号读取）。
  3. 影响评估列清受影响对象：订单行/批次、已排产工单、已领材料、已发货余量；把「余量重排/关闭/重开」与 PLN-04 用同一变更单号关联。
  4. 本阶段只写方案，不改代码不写库。
- 待用户决策（汇总至 `Q0-待用户决策.md`）：老库 4 条变更痕迹是否补建为正式变更单；「批次」口径（炉号或排模号 pmno，页面已说明不擅自用 pmno 顶替）；变更影响范围/审批岗规则。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是**。订单变更/暂停/关闭/重开必然牵动销售申请、订单/计划/生产/仓储/财务影响评估与责任岗位；页面有 5 动作边界与 5 步办理路线，但当前记录仅老库单人字段（`zdrdm` 制单人）痕迹，`order_change_*` 0 行，无协同/待办实体。
- Q2 若需要，协同怎么建模：发起=销售/客户申请（交期/客户单号/数量变更）；承接=订单变更责任岗、计划排程岗、生产/仓储/财务影响评估岗；前置=原承诺（原交期/原量）+ 变更内容 + 影响评估材料；时限=**无真源不编**（待 Q0）；证据=变更申请单、影响评估、独立批准、执行回执；关闭=变更执行完成并由后继确认，或关闭/重开按有界规则流转。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本页应产生「待办」（待评估/待批准/待执行）与「交接」（销售申请→影响评估各岗→订单/计划执行）；当前只有记录表，无待办/消息/交接落库；边界：待办=待办的变更单，协同=影响评估与批准过程，交接=变更单版本移交，消息=提醒。
- Q4 与腾讯 IM 群关系：本页无 IM 群调用；交期变更导致停线/逾期风险是否推计划/生产/销售群（通知还是群内认领）待 Q4 统一设计并写 Q0。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**——变更/关闭/重开记录表（应有行列表），订单明细与变更对照表（选中单号的订单行）；另有边界规则表（说明型，不要求业务数据）。
- 实际是否有数据列表：**有**——变更记录表 4 条真数据；订单明细对照默认展示 2025071968 的 1 行（订货 342/计划发 342/实发 341.52/未发 0.48/交期 2025-07-28）；5 动作边界表 5 行、26 条规则表 26 行（口径说明）。
- 列表入口/位置：`OrderLifecycleWorkspace`「变更 / 关闭 / 重开记录」表（点单号切换明细）→「订单明细与变更对照（单号）」表；下方「五个动作各自的边界」「整件事怎样从头办到尾」「26 条边界规则」。
- 数据来源端点：`GET /api/tnet/page/orderChangeScope`（变更记录，支持分页/关键字）、`GET /api/tnet/page/orderBatchPlanning/orderLines?orderNo=...`（订单明细对照）、`GET /api/tnet/page/order-lifecycle-summary`（全库订单/发货底数）。
- 真实数据探查：`orderChangeScope` total=4/items=4，note=「现有数据没有变更单表，按 khddml lastEditKhddbhDate / relationAdvanceWfddbh 痕迹列出」；`orderLines?orderNo=2025071968` 1 行，SKU XD-99-5800，quantity=342，plannedShipped=342，actualShipped=341.52，unshipped=0.48，dueDate 2025-07-28；`order_change_*` 5 表全 0。
- 是否有行内点选/详情入口：**有**——变更记录行单号按钮点选切换下方订单明细（activeNo 状态）；无行内编辑/提交（只读）。
- 若「应有而无」或「有端面无数据」：**变更办理/关闭重开流水/影响评估应有无数据**；断点=`order_change_*` 五表全 0、只有 khddml 痕迹 4 条、无写接口；方案=按 §⑤ 第 2/3 步补变更单与影响评估落库（只写文档，不改代码）。

## 证据
```text
$ curl -s "http://localhost:8080/api/tnet/page/orderChangeScope" | python3 -c ...
total 4 items 4
note 现有数据没有变更单表；本页按 khddml 的 lastEditKhddbhDate / relationAdvanceWfddbh 两个真实痕迹列出变更范围
2025071968 昆山皇田汽车配件工业有限公司 2025-07-24 -> 2025-07-28 客户单号变更 RECORDED 王亚楠 231204059
2025060361 武汉林骏汽车饰件有限公司 2025-06-05 -> 2025-06-24 客户单号变更 RECORDED 杨淼 230210014
2025052027 武汉林骏汽车饰件有限公司 2025-05-24 -> 2025-06-05 客户单号变更 RECORDED 杨淼 230210014
2025052587 赛联压铸（昆山）有限公司 2025-05-29 -> 2025-06-07 客户单号变更 RECORDED 杨淼 230210014

$ curl -s "http://localhost:8080/api/tnet/page/orderBatchPlanning/orderLines?orderNo=2025071968"
{"items":[{"orderId":"2025071968#1","orderNo":"2025071968","customerOrderNo":"22206-2507290003","sku":"XD-99-5800","quantity":342,"plannedShipped":342,"actualShipped":341.52,"unshipped":0.48,"dueDate":"2025-07-28","priority":0}],"excludedNoDueDate":0,"total":1,"note":"priority 现有数据没有概念统一 0；无交期行已排除并在 excludedNoDueDate 计数"}

$ /Users/ddt/pgenv18/bin/psql "postgres://mrpmes@127.0.0.1:5432/mes_shard_01" -Atc "select 'order_change_application',count(*) from order_change_application union all select 'order_change_application_line',count(*) from order_change_application_line union all select 'order_change_evidence',count(*) from order_change_evidence union all select 'order_change_line',count(*) from order_change_line union all select 'order_change_request',count(*) from order_change_request"
order_change_application|0
order_change_application_line|0
order_change_evidence|0
order_change_line|0
order_change_request|0

$ grep -n "orderChangeScope" cloud/server/src/page/order-production.page.ts
48: { path: 'page/orderChangeScope', method: 'GET', kind: 'query' },
263: routes.set('GET page/orderChangeScope', async (input) => {
... （源码 E：records_data kind='legacy.full.khddml' + lastEditKhddbhDate/relationAdvanceWfddbh 过滤；batchNo 保持空不拿 pmno 顶替）

$ grep -rn "fetch(" client/renderer/src/pages/d/orderLifecycleVisual
.../useOrderChangeRecords.ts:53: fetch('/api/tnet/page/orderChangeScope', ...)
.../useOrderLines.ts:44: fetch(`/api/tnet/page/orderBatchPlanning/orderLines?${qs.toString()}`, ...)
.../useOrderLifecycleSummary.ts:39: fetch(API, ...)  // API='/api/tnet/page/order-lifecycle-summary'
```

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：改单/暂停/关闭/重开走「申请→影响评估→独立批准→执行」；余量处理与 PLN-04 用同一变更单号关联。
- **为什么这样设计**：执行中改单先预览生产、预留、采购、委外、发货、结算影响；已发生事实走专门纠正单不覆盖原单（04 §3、03 §5）。
- **对业务的强化与提升**：变更影响可提前看到；已排产/已领料/已发货余量不被静默改写；关闭/重开有授权记录。
- **边界与约束**：老库 4 条变更痕迹只作历史证据；批次口径未确认前不拿排模号 `pmno` 顶替。
- **旧系统痛点 → 本设计回应**：order_change_* 5 表 0、老库仅 4 条变更痕迹，旧页无影响评估；新设计变更单从新流程建，影响评估逐项列受影响对象并与 PLN-04 共用变更关联单号。
- **设计依据**：`04-销售客户报价订单与交付承诺.md` §3；`03-端到端业务链与统一动作契约.md` §5。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`order_change_*` 5 表仍 0；`page/orderChangeScope` 老库 4 条痕迹与页面一致；`sales_order` 31,734 未变。
- **审查结论与补强**：方案成立；补强：影响评估必须逐项列出受影响对象（订单行/批次/已排工单/已领材料/已发货余量），并与 PLN-04 余量重排共用变更关联单号。
- **Q0 建议 ★最佳复核**：D-08 保持 ★A（4 条痕迹只作历史证据，新变更单从新流程建）；D-09 保持 ★A（影响评估范围/岗位/时限待业务给）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 24px / 字号 29px / 行高 1.7；surface 5 块、说明 1 处、无 fetch。
  - B 子模块缺失/办理断点：断点：新表 order_change_* 全 0，无正式变更申请/批准/证据链；前序没有已确认订单态，本页变更只能是对老库痕迹的只读回放。（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：前置 SAL-03 订单与批次交付；后置 SAL-06 履约风险与岗位交接（及计划/生产余量调整）；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：保留变更痕迹只读；建变更申请/影响评估/批准/执行表与写端点；顶部「订单→变更申请→影响评估→批准→执行」流程条；两块面板合并为左选单右办理。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 2 批已出）**：`04-执行记录/线框图-N05-变更影响与生命周期-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

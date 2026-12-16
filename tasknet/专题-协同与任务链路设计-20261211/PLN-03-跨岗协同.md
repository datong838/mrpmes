task: N66
# PLN-03 跨岗协同 研究报告

- 检查项：N66（菜单18 · 来源：§7.1 菜单18·跨岗协同）
- 左侧菜单：菜单18 · 跨岗协同（路由：`collaboration` → `/page/collaboration`，组件 `CollaborationWorkspace`）
- 页段：PLN-03 ｜ 顶部业务链归属：planning（大纲口径：无域内步骤、按业务链节点 PLN-03 检查）
- 前置节点 / 后置节点：看板依赖前序 N65（菜单17 末卡）；planning 链 PLM 口径为 PLN-01 → BUY-01 → PLN-02 → **PLN-03** → SHOP-01 → PLN-04（N15 `dispatch-commitments` 同为 PLN-03 派工分解段）；菜单后置 N67 任务消息（`messages`）
- 检查日期：2026-12-15
- 形态预判（开工备案）：偏「协同/待办型」（交接事项待办 + 列表/详情 + 下一步去向）；只读探针清单：① `/page/collaboration` 路由渲染与侧栏映射；② 前端请求清单（`/api/tnet/page/collaboration`、`collaboration-handoff-reality`、旧 W 页 tasks 端点）；③ 库表（`information_schema` 查 collab/handoff/task 类表、`records_data` kind `collaborationTask`）；④ 端点实返：`page/collaboration`、`page/collaboration/tasks`、`page/collaboration-handoff-reality`、`orderSecondDelivery/list`；⑤ 相邻页 `taskSearchVisual` 的 `handoffFacts.buildHandoffs` 是否已用真单底。成本：1 张卡、一次只读探查、1 份报告（约 10 分钟只读，不改码不写库）。

## 0. 形态判定
- 形态：协同/待办型
- 判断依据：本页就是「交接事项列表 + 详情 + 现在等谁办/办完去哪」的跨岗待办页：大纲定位「看清前岗已完成什么、本岗接什么、下一步交给谁」；页面有交接事项列表（筛选「全部事项/待核对/处理中」+ 查找）、选中详情（关联单据/交出岗位/接收岗位/交接内容/下一步）、交出方/接收方双视角、待核说明（仅本地会话）、「进入工作区后请重新选择对应单据」的交接边界；复用了 `PlatformTodo` 同族骨架（`task-search` 页以同源交接事实作为「交接中的单据」）。

## ① 有没有数据表/数据
- 结论：**没有协作任务/交接事项表** —— `information_schema` 查 `collab|handoff|coord|task|todo|assign|transfer` 只命中各业务域的 `assignment/task/transfer` 单据表（`schedule_assignment`、`improvement_task`、`mold_custody_transfer`、`file_transfer` 等），**无 collaboration / handoff 主表**；`records_data kind='collaborationTask'` **0 行**，无 `%collab%`/`%handoff%`/`%coordination%` 业务 kind（仅 `collaborationTask` 计数 0）。真实可读的是 **backlog 三张单据计数**与 **handoff-reality 五类业务真单底**。
- 实查证据：E1、E2、E3（见 `## 证据`）：
  - `GET /api/tnet/page/collaboration` 实返：`total 0`、`byStatus {pending:0,in_progress:0,blocked:0,done:0}`、`backlog {moldsInUse:6212, openPurchaseLines:688, pendingDocs:18}`、`asOf 2026-12-15`、note「现有数据没有协作任务表；backlog 来自真实未完成单据，供“该协作多少事”参照」。
  - backlog 三数 SQL 复核（E2）：`legacy.full.mjsyjl` distinct `mjbh` = **6,212**；`legacy.full.cljhcgdnr` 中 `shsl < cgsl`（未收货采购行）= **688**；`legacy.full.docFileDetails` 中 `fileState='待审'` = **18**。
  - 无协作任务数据：`records_data` `kind='collaborationTask'` **0**（`GET page/collaboration/tasks?pageSize=5` → `items:[], total:0`）。
  - `GET /api/tnet/page/collaboration-handoff-reality` 实返（E3）：`summary {productionOrders:39035, specs:10473, receipts:4610, receiptLines:9808, quotes:0, requisitions:4328, purchaseOrders:4070}`；`production` 最近真单 `2026111001`（status draft、plannedQty 389、dueAt 2026-11-30、XD-01-0368 F3内管）；`spec` `XD-99-6000`（active、40*40*2*6000型材）；`receipt` `2026110187`（2026-11-26、draft、6 行）；`quote null`；note「现有数据没有交接事项表（0 行）：五条交接按各自业务域的最近一张真单取数，状态只写单据字段原值，不编「处理中/待核对」这类进度」。
  - 相邻真底：`GET /api/tnet/page/orderSecondDelivery/list?pageSize=1` → total **5,369**、样本 2024080113（丹阳市国美汽配、已发 2432.55、未交 5609.45）。

## ② 页面是否符合该形态
- 页面实际调用的端点：**1 个 fetch** —— `CollaborationWorkspace`（`collaborationHome/collaborationHome.tsx` L19 `API='/api/tnet/page/collaboration'`，L40 `fetch(API)`）唯一请求，渲染真口径：`现有数据没有协作任务表（交接事项 ${board.total} 条）；下方数字是真实未完成单据：在用模具 6,212 副、未结采购行 688 条、待处理单据 18 张`。
- 是否符合：**部分符合（有端面错位）**：
  - 页面顶部统计三格是真的（全部交接 0 / 在用模具 6,212 / 未结采购行 688），交接列表按空态展示（原文「现有数据没有协作任务表，交接事项为空（待处理单据 18 张，可在各自工作区查看）」），不编造 5 条旧假单。
  - **列表恒空**：`const [handoffs, setHandoffs] = useState<Handoff[]>([])`（L33）且无任何赋值，`visible` 恒空、详情的「交出方/接收方双视角、待核说明」永不出现；页面内写死的「待核说明」只存本地 `notes`（不发送、不改状态、不落库）。
  - **真交接事实已存在却只在别页用**：`collaborationVisual/handoffFacts.ts` 的 `useHandoffFacts()` 调 `page/collaboration-handoff-reality` + `page/orderSecondDelivery/list`，`buildHandoffs()` 生成 5 条按真单取数的交接（CO-101 生产单 / CO-102 产品规格 / CO-103 收货单 / CO-104 报价单 0 张 / CO-105 未交订单，状态只写单据原值、交期按真实 `due_at` 用 `dueBucket` 分档），**仅被 `taskSearchVisual/TaskSearch.tsx` 使用**（另 `collaborationVisual/CollaborationWorkspace.tsx` 也调用了它，但该组件未被 `domains.tsx` 挂载，`/page/collaboration` 仍挂旧 `collaborationHome`）；`/page/collaboration` 页未接它 —— 同一套交接数据在「查找任务」页有、在「跨岗协同」页没有。
  - **旧 W 页已接写端点但不可达**：`pages/w/collaboration/collaboration.tsx` 调 `GET /api/tnet/page/collaboration/tasks`、`POST /api/tnet/page/collaboration/tasks`（带 `idempotencyKey`、校验 `fromRole≠toRole`、同键重放返回已存在），服务端另有 `PATCH /api/tnet/page/collaboration/tasks/{}`（状态机 `pending→in_progress→blocked→done`，done 不可再改，带 version 与 history 最多 30 条） —— 三段真写端点都在（写 `records_data kind=collaborationTask`、幂等键 `idem:*`），但 `domains.tsx` 未 import 旧 W 页，`/page/collaboration` 被 `collaborationHome` 视觉稿先命中，旧页不可达，写端点未被页面调用。
  - 头部按钮「工作对话」`window.dispatchEvent(new Event('mes-chat-open'))` 在业务页无接收组件（文件注释自述差异）；`.collab-header-links` 链接用 `#/page/...` 哈希形态（与 `#collaboration` 风格并存）。
- 若「无数据」：为什么没数据（链路）：
  1. 页面 → 只读 `GET /api/tnet/page/collaboration`，`handoffs` 初始 `[]` 且无赋值；
  2. 服务端 → `page/collaboration` 读 `records_data kind=collaborationTask`（0 行）→ `total 0`；backlog 用三张 legacy 真实计数（6,212 / 688 / 18）；
  3. 新库 → 没有协作任务/交接待办表；`collaborationTask` kind 0 行；
  4. 老库 → 无协作任务表；只有业务单据可作 backlog 与 handoff-reality 真单底；
  5. 结论：**协作任务一次都没建过**；页面如实空态；真交接事实通过 `collaboration-handoff-reality` 取到了，但只接进了 `task-search`，没接进本页。

## ③ 前序→本节点状态衔接
- 上一节点：看板依赖 N65 DOC-03 模板与受控输出（菜单17 末卡，已关闭）；大纲定位本卡属 `planning → PLN-03` 段（规划链 PLN-01 需求齐套 → BUY-01 → PLN-02 冻结仿真 → **PLN-03** → SHOP-01 → PLN-04），同段 N15 `dispatch-commitments` 派工分解与资源材料承诺已查明其派工表全 0（基线 `dispatch_*` 0）。
- 上一节点结束态（状态字段/关联 id）：N65 `report_*` 20 表全 0、`reportTemplate`/`controlledOutput` kind 0；N15 派工承诺表 0。上游「前岗已完成什么」在本页无字段可读——`page/collaboration` 只返回 `total/byStatus/backlog/asOf`，无来自前序节点的交接任务 id、来源单据 id、版本或批准引用。
- 本节点能否读到：**能读到**真实 backlog（moldsInUse 6,212 / openPurchaseLines 688 / pendingDocs 18）、`collaboration-handoff-reality` 五类真单（生产单 39,035 / 规格 10,473 / 收货单 4,610 / 报价 0 / 未交订单 5,369，各取最近一张）；**读不到**任何交接事项、协作任务、责任岗位、状态进度（`collaborationTask` 0 行、无协作表）。

## ④ 本节点→后节点结束态
- 下一节点：菜单后置 N67 任务消息（`messages`，同属大纲「planning → PLN-03 段」，无域内步骤定义）；链上后序 SHOP-01 生产执行。
- 本节点办完应产出的可移交状态：协作任务（`collaborationTask` kind：id/title/fromRole/toRole/status/note/createdAt/updatedAt/createdBy/version/history）或正式协作交接表（来源单据 id、交出/接收岗位/人、交接内容/下一步、状态 pending→in_progress→blocked→done、原请求号/幂等键、回执）；任务消息页 N67 应能读取同一批待办做通知。
- 现在是否有可读结束态：**无**——`page/collaboration` total 0、`page/collaboration/tasks` total 0、`collaborationTask` kind 0；写端点 POST/PATCH 存在但未接任何页面，从未写入过一行；证据 E1/E4/E5。

## ⑤ 定性 + 方案
- 定性：**状态链断**（兼有端面错位：真交接事实 `handoffFacts` 已接进 `task-search` 却未接本页；旧 W 页写端点存在但不可达）
- 方案：
  1. **本页接真交接事实**（作用：把空列表变成按真单核对的交接事项）：复用 `collaborationVisual/handoffFacts.ts` 的 `useHandoffFacts()` + `buildHandoffs()`（已调 `page/collaboration-handoff-reality` + `orderSecondDelivery/list`），把 5 条 CO-101..CO-105 作为「待核对交接」上屏；状态只写单据原值（draft/active/0 张）不编「处理中」；成本 0.3 人日；验证：本页列表条数与 `task-search` 一致、单据号与 handoff-reality 实返一致。
  2. **接最小写闭环**：服务端已有 `GET/POST /api/tnet/page/collaboration/tasks`、`PATCH /api/tnet/page/collaboration/tasks/{}`（幂等 `idempotencyKey`、`fromRole≠toRole`、状态机 done 不可改、version+history），写 `records_data kind=collaborationTask`；把旧 W 页表单逻辑迁进视觉稿或给本页加「新建交接/改状态」入口，验证：POST 一次 → `page/collaboration.total` 0→1、`byStatus.pending` 1；同幂等键重放 `replayed:true` 不新增；PATCH pending→in_progress→done；成本 0.5–1 人日。
  3. **明确协同任务与业务单据的关系**（作用：让交接有真实对象）：当前 `collaborationTask` 只有 title/fromRole/toRole/note，无 `documentId/sourceKind/业务单据外键`；建议补来源单据类型+单号+版本+所属工作区 href（对齐 `handoffFacts` 的 `document/href/action`），由业务域单据触发（如生产单 39,035 全 draft、未交订单 5,369、待审文件 18、未结采购行 688），不靠人工编交接单。成本 0.5 人日（设计）+ 端点扩充 1 人日。
  4. **口径核对**：`backlog.moldsInUse` 语义是 `mjsyjl` 的 distinct `mjbh` = 6,212，**不是「在用模具」**（模具域 N19/N20 已查 `mold` 10,924 全 `pending_qualification`、`tooling` 6,212），页面标签「在用模具 6,212 副 / 未退模」与 SQL 语义不符，建议改口径或改文案；`openPurchaseLines` 用 `shsl<cgsl` 688、`pendingDocs` 18 均真，保留。成本 0.2 人日。
  5. **旧 W 页收敛**：`pages/w/collaboration/collaboration.tsx` 未挂路由（`domains.tsx` 未 import）；以视觉稿为唯一入口，把其校验/幂等逻辑作为端点复用；`collaboration-conversation-workspace`（`#collaboration-conversation-workspace`）为另一路由，协作对话不替代本页交接状态。成本 0.2 人日。
  6. **验证**：接 `handoffFacts` 后本页不再恒空；写端点闭环后 `records_data kind=collaborationTask` 有行且 `page/collaboration` `byStatus` 同步；研究阶段只写文档。成本：页头+接真事实 ≈ 0.3 人日；最小写闭环 ≈ 0.5–1 人日；业务单据外键扩充 ≈ 1–1.5 人日。
- 待用户决策：**D-73**（已同步登记 `Q0-待用户决策.md`）：协作任务/交接事项的正式载体是 `records_data kind=collaborationTask`（本页 POST/PATCH 已实现、0 行）还是另建协作表；`handoffFacts` 的 5 条真单底（CO-101..CO-105）是否就是本页正式交接事项、还是临时「最近一张真单」示例（须确认业务域 5 类单据的交接规则与责任岗位）；`collaborationTask` 是否补来源单据 id/类型/版本/工作区链接（当前只有 title/fromRole/toRole/note）；`backlog.moldsInUse = mjsyjl distinct mjbh = 6,212` 标签写作「在用模具/未退模」是否改口径（实为模具使用记录去重，非在库/在用状态）；「工作对话」按钮派发 `mes-chat-open` 无接收组件，是否接 `collaboration-conversation-workspace`。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是**。依据：本页即为跨岗交接的协同待办页（大纲原文「看清前岗已完成什么、本岗接什么、下一步交给谁」）；页面双视角（交出方说明/接收方办理）明确「切换只是换一种查看角度，不改变责任岗位和事项状态」「办完后回到对应工作区继续」；真实未完成底数客观存在（在用模具记录 6,212 / 未结采购行 688 / 待审文件 18 / 生产单 39,035 draft / 未交订单 5,369），协同对象天然跨岗；单表无法表达「交出→接收→已办→下一步去向」的责任转移与状态机（`pending→in_progress→blocked→done`、done 不可改）。
- Q2 若需要，协同怎么建模：发起＝交出岗位（`fromRole`，建立协作任务 `POST page/collaboration/tasks`，必填 title/fromRole/toRole，幂等键 `idempotencyKey`，禁止同岗自转）；承接＝接收岗位（`toRole`）在「跨岗协同」查看并 PATCH 状态（pending→in_progress→blocked→done，version+history 留痕，done 终态不可再改）；前置＝来源业务单据真实存在（`handoffFacts` 的 production_order/goods_receipt/product_spec/orderSecondDelivery；报价单 0 张时明确「无报价单可核」不造单）；时限＝**无真源不编**（`handoffFacts.dueBucket` 仅对带 `due_at` 的生产单按真实时间分档，其余写「未登记交期」）；证据＝原请求号/幂等键回执、fromRole/toRole、状态流水与版本（version/history 30 条）、来源单据号；关闭＝done 后回到对应工作区办理（本页不代业务域办结），不改变原单据状态。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本页即协同待办主入口（列表+详情+双视角+待核说明仅本地不乱发）；交接＝交出岗位→接收岗位、办完→对应工作区（生产/规格/质量/报价/订单交付）；消息＝N67 任务消息应消费同一 `collaborationTask`/交接事实推送通知，但通知不代表已办；`task-search` 的「交接中的单据」与本页用同一 `handoffFacts` 真单底，应口径一致（CO-101..105）；边界：待核说明不发送、不改状态；缺项不造单（报价 0 张如实写无）。
- Q4 与腾讯 IM 群关系：**可推部门/跨岗协同群通知**（新交接待接收、被退回/受阻、超期按真实 due_at 提醒、已办结知会）；群消息只作提醒，交接状态变更必须以 `PATCH collaborationTask` 回执为凭，不得以群内回复替代；当前页面「工作对话」按钮只派发无接收方的 `mes-chat-open` 事件，尚未接 IM 端点，如需推送单独立项。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**——协同/待办型应有：交接事项列表（编号/标题/关联单据/交出岗位/接收岗位/状态/交期）、按状态筛选（全部事项/待核对/处理中）、选中项详情（交接内容/下一步/双视角）、待核说明记录、以及待办/超期排序。
- 实际是否有数据列表：**无真实列表**——页面 `CollaborationWorkspace` 的 `handoffs` 恒为 `[]`（`useState<Handoff[]>([])` 无赋值），列表区显示空态「现有数据没有协作任务表，交接事项为空（待处理单据 18 张，可在各自工作区查看）」；顶部三格真数（全部交接 **0** / 在用模具 **6,212** / 未结采购行 **688**）来自 `page/collaboration`；`page/collaboration/tasks` `items:[] total:0`。相邻页 `task-search` 用 `handoffFacts` 能列出 5 条真单底交接（CO-101..CO-105），但那是另一页的列表，本页未接。
- 列表入口/位置：`collaborationHome/collaborationHome.tsx` 的 `.collab-summary` 三格 + `.collab-filters`（全部事项/待核对/处理中）+ `.collab-items`（空态）+ `.collab-detail`（无对象显示「选择左侧事项后查看详情」）；下方「按交接事项跟进」4 个入口链接（订单变更 `/page/order-change-scope`、采购延期 `/purchase/delay-handoff`、质量异常 `/page/complaint-journey`、设备故障 `/page/maintenance-journey`）。
- 数据来源端点：页面实际调用 `GET /api/tnet/page/collaboration`（唯一 fetch）；服务端已有未接：`GET /api/tnet/page/collaboration/tasks`、`POST /api/tnet/page/collaboration/tasks`（幂等 `idempotencyKey`，写 `records_data kind=collaborationTask`）、`PATCH /api/tnet/page/collaboration/tasks/{}`（状态机+version+history）；真交接事实端点（本页未接、`task-search` 已接）：`GET /api/tnet/page/collaboration-handoff-reality`、`GET /api/tnet/page/orderSecondDelivery/list`；相邻路由：`/page/collaboration-conversation-workspace`（协作对话，另页）。
- 真实数据探查（E1–E4）：`page/collaboration` total 0、byStatus 全 0、backlog 6,212/688/18；SQL 复核 mjsyjl distinct mjbh 6,212、cljhcgdnr shsl<cgsl 688、docFileDetails 待审 18；`records_data` kind `collaborationTask` 0；`page/collaboration-handoff-reality` summary 39,035/10,473/4,610/9,808/0/4,328/4,070 + production 2026111001 + spec XD-99-6000 + receipt 2026110187 + quote null；`orderSecondDelivery/list` total 5,369；public 无 collaboration/handoff 表。
- 是否有行内点选/详情入口：**有骨架但无真对象**——列表/筛选/查找/详情/双视角/待核说明的代码都在（`selected/active/perspective/notes`），但 `handoffs=[]` 导致无可点选项，详情显示空提示；`notes` 仅浏览器内存（刷新即丢，不落库）。
- 若「应有而无」或「有端面无数据」：为什么没数据——① 新库无协作任务表、`collaborationTask` kind 0；② `page/collaboration` total 0，三格真数是 backlog 不是交接事项；③ 真交接事实 `handoff-reality` 已存在并生成 5 条 CO 单，但本页未接（只在 `task-search`）；④ 旧 W 页的 tasks POST/PATCH 写端点未挂页面。缺口方案（只写文档）：① 本页接 `useHandoffFacts/buildHandoffs` 上屏 5 条真单底（状态写单据原值）；② 接 `collaboration/tasks` GET/POST/PATCH 最小写闭环；③ 给协作任务补来源单据外键与工作区 href；④ 修正 `moldsInUse` 标签口径；⑤ 「工作对话」按钮接协作对话或移除事件。

## 证据
```text
$ sed -n '714,719p' client/renderer/src/routes/domains.tsx
  {
    path: '/page/collaboration',
    title: '跨岗协同',
    render: () => <CollaborationWorkspace />,
  },
$ grep -n "collaboration" client/renderer/src/components/AppShell.tsx
204:  { path: '/page/collaboration', short: '协同', label: '跨岗协同', group: '我的' },
$ grep -c "fetch(" client/renderer/src/pages/d/collaborationHome/collaborationHome.tsx
1
$ grep -n "const \[handoffs\|fetch(API)\|quotationReviewSample" client/renderer/src/pages/d/collaborationHome/collaborationHome.tsx | cut -c1-140
19:const API = '/api/tnet/page/collaboration';
33:  const [handoffs, setHandoffs] = useState<Handoff[]>([]);
40:    fetch(API).then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
（handoffs 只有空数组初值，无任何 setHandoffs 赋值；quotationReviewSample 只在注释中，代码已不用）
$ curl -s -m 8 "http://localhost:8080/api/tnet/page/collaboration"
{"total":0,"byStatus":{"pending":0,"in_progress":0,"blocked":0,"done":0},"backlog":{"moldsInUse":6212,"openPurchaseLines":688,"pendingDocs":18},"asOf":"2026-12-15","note":"现有数据没有协作任务表；backlog 来自真实未完成单据，供\"该协作多少事\"参照"}
$ curl -s -m 8 "http://localhost:8080/api/tnet/page/collaboration/tasks?pageSize=5"
{"items":[],"total":0,"page":1,"pageSize":5}
$ curl -s -m 8 "http://localhost:8080/api/tnet/page/collaboration-handoff-reality"
{"summary":{"productionOrders":39035,"specs":10473,"receipts":4610,"receiptLines":9808,"quotes":0,"requisitions":4328,"purchaseOrders":4070},"production":{"orderNo":"2026111001","status":"draft","plannedQty":"389.000000","dueAt":"2026-11-30T15:59:59.000Z","itemCode":"XD-01-0368","itemName":"F3内管"},"spec":{"code":"XD-99-6000","status":"active","itemCode":"XD-99-6000","itemName":"40*40*2*6000型材"},"receipt":{"receiptNo":"2026110187","receivedAt":"2026-11-26","status":"draft","lines":6},"quote":null,"note":"现有数据没有交接事项表（0 行）：五条交接按各自业务域的最近一张真单取数，状态只写单据字段原值，不编「处理中/待核对」这类进度。"}
$ curl -s -m 8 "http://localhost:8080/api/tnet/page/orderSecondDelivery/list?pageSize=1"
{"rows":[{"orderId":"2024080113","orderNo":"2024080113","customerName":"丹阳市国美汽配有限公司","firstDeliveredQty":2432.55,"pendingQty":5609.45,"changeApplied":false,"shipmentReady":false,"updatedAt":"2024-03-18 0:00:00"}],"total":5369,"page":1,"pageSize":1,"summary":{"pendingOrders":5369,"orderedQty":3186700,"shippedQty":2925711.44,"pendingQty":260988.56}}
$ psql "postgres://mrpmes@127.0.0.1:5432/mes_shard_01" -Atc "select table_name from information_schema.tables where table_schema='public' and (table_name ~ '(collab|handoff|coord|task|todo|assign|transfer)') order by 1"
access_assignment_revision ... improvement_task, schedule_assignment, file_transfer, mold_custody_transfer, order_transfer, ...（均为各业务域单据表，无 collaboration/handoff 主表）
$ psql ... -Atc "select kind,count(*) from records_data where kind ilike '%collab%' or kind ilike '%handoff%' or kind ilike '%coordination%' group by 1; select count(*) from records_data where kind='collaborationTask'"
（0 行）
0
$ psql ... -Atc "select count(distinct doc->>'mjbh') from records_data where tenant_id='11111111-1111-4111-8111-111111111111' and kind='legacy.full.mjsyjl'; select count(*) from records_data where tenant_id='11111111-1111-4111-8111-111111111111' and kind='legacy.full.cljhcgdnr' and coalesce(nullif(doc->>'shsl','')::numeric,0) < coalesce(nullif(doc->>'cgsl','')::numeric,0); select count(*) from records_data where tenant_id='11111111-1111-4111-8111-111111111111' and kind='legacy.full.docFileDetails' and doc->>'fileState'='待审'"
6212
688
18
$ grep -n "routes.set('GET page/collaboration\|routes.set('POST page/collaboration\|routes.set('PATCH page/collaboration" cloud/server/src/page/final-closing.page.ts
772:  routes.set('GET page/collaboration', async (input) => {
802:  routes.set('GET page/collaboration/tasks', async (input) => {
825:  routes.set('POST page/collaboration/tasks', async (input) => {
846:  routes.set('PATCH page/collaboration/tasks/{}', async (input) => {
$ grep -n "KIND_COLLABORATION" cloud/server/src/page/final-closing.page.ts | head -2
79:export const KIND_COLLABORATION = 'collaborationTask';
$ grep -n "api/tnet\|http\." client/renderer/src/pages/w/collaboration/collaboration.tsx | head -4
60:const API_BASE = '/api/tnet/page/collaboration';
（旧 W 页调 GET/POST /api/tnet/page/collaboration/tasks；domains.tsx 未 import 该页）
$ grep -n "useHandoffFacts\|buildHandoffs" client/renderer/src/pages/d/taskSearchVisual/TaskSearch.tsx client/renderer/src/pages/d/collaborationVisual/handoffFacts.ts | head -6
TaskSearch.tsx:6:import {useHandoffFacts, buildHandoffs} from '../collaborationVisual/handoffFacts';
TaskSearch.tsx:67: const facts=useHandoffFacts();
handoffFacts.ts:122:      fetch('/api/tnet/page/collaboration-handoff-reality', ...)
handoffFacts.ts:124:      fetch('/api/tnet/page/orderSecondDelivery/list?pageSize=1', ...)
```

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：跨岗协同任务（交接事项）的登记、认领、办理、关闭，把真实交接事实搬上屏。
- **为什么这样设计**：交接事实已存在于 `handoffFacts`（5 条真单），页面应消费真事实而不是恒空（03 协同 / 29 各岗任务旅程）。
- **对业务的强化与提升**：`handoffFacts` 真交接可读；`collaboration/tasks` GET/POST/PATCH 最小写闭环可接。
- **边界与约束**：`records_data kind=collaborationTask` 0；旧 W 页不可达；*backlog.moldsInUse* 口径需修正。
- **旧系统痛点 → 本设计回应**：page/collaboration total 0、handoffFacts 5 条真单底、collaboration/tasks 存在；旧页协同全空/本地态；新设计接 useHandoffFacts/buildHandoffs 上屏 5 条真单底，再以 kind=collaborationTask 建最小写闭环，旧 W 页收敛。
- **设计依据**：`03-端到端业务链与统一动作契约.md` §2 协同；`29-各岗任务旅程与协同设计.md`；`Q1–Q4` 协同结论。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`page/collaboration` total 0 backlog {moldsInUse 6212, openPurchaseLines 688, pendingDocs 18}；`handoffFacts` 5 条；`collaboration/tasks` 端点存在。
- **审查结论与补强**：方案成立。补强：接 `useHandoffFacts/buildHandoffs` 上屏 5 条真单底；再以 kind=collaborationTask 建最小写闭环；旧 W 页收敛。
- **Q0 建议 ★最佳复核**：D-73 维持 ★A（本页接 useHandoffFacts/buildHandoffs 上屏 5 真单，接 collaboration/tasks 最小写闭环并补来源外键，修正 moldsInUse 口径，旧 W 页收敛）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 28px / 字号 28px / 行高 1.7；surface 0 块、说明 0 处、无 fetch。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：为什么没数据——① 新库无协作任务表、collaborationTask kind 0；② page/collaboration total 0，三格真数是 backlog（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：看板依赖前序 N65（菜单17 末卡）；planning 链 PLM 口径为 PLN-01 → BUY-01 → PLN-02 → PLN-03 → SHOP-01 → PLN-04（N15 dispatch-commitments 同为 ；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：把 `handoffFacts` 接进本页；补协作任务表与写端点；顶部「跨岗协同 → 任务认领 → 交接 → 关闭」节点条；页面改左任务右详情。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 3 批已出）**：`04-执行记录/线框图-N66-跨岗协同-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

task: N67
# PLN-03 任务消息 研究报告

- 检查项：N67（菜单19 · 来源：§7.1 菜单19·任务消息）
- 左侧菜单：菜单19 · 任务消息（路由：`messages` → `/page/messages`，实际挂载组件 `messageCenter/messageCenter.tsx`）
- 页段：PLN-03 ｜ 顶部业务链归属：planning（大纲口径：无域内步骤、按业务链节点 PLN-03 检查；与 N66 跨岗协同同段）
- 前置节点 / 后置节点：看板依赖前序 N66（菜单18 跨岗协同）；planning 链 PLN-01 → BUY-01 → PLN-02 → **PLN-03** → SHOP-01 → PLN-04；菜单后置 N68 企业服务与模型额度（`customer-service`）
- 检查日期：2026-12-15
- 形态预判（开工备案）：偏「协同/待办型」（消息/待办提醒列表 + 详情 + 跳转工作区；只读聚合，非消息主表）；只读探针清单：① `/page/messages` 实际挂载组件（区分 `messageCenter` 与 `collaborationVisual/MessageWorkspace`）；② 前端 fetch 清单；③ 库表：`information_schema` 查 message/notice/notification/conversation/im 表、`records_data` kind `conversation`/`conversationMessage` 与消息类 kind；④ 端点实返：`page/messageCenter`、`conversations`；⑤ 页面按钮/链接（跨岗协同 `#/more/shift-handoff`）目标核对。成本：1 张卡、一次只读探查、1 份报告（约 10 分钟只读，不改码不写库）。

## 0. 形态判定
- 形态：协同/待办型（消息/待办提醒型：聚合读、本地已读态）
- 判断依据：任务消息是「查看需要关注的工作提醒，进入对应工作区继续处理」的待办提醒页（大纲：「查看与当前任务相关的提醒；已通知不代表业务已完成」）；页面三格为待办提醒数/未读提醒/合计待办量，列表可筛选「全部消息/未读消息/待处理/工作提醒」+ 搜索，详情给出所属域/待办数量/消息内容/跳转工作区入口。它不产生业务事实，只是各域未完成事项的只读聚合。

## ① 有没有数据表/数据
- 结论：**没有消息/通知表**——public 无 `message`/`notification` 主表（命中 `business_notice` 0、`delivery_notice` 及系列 0、`im_archive_message` 5 / `im_archive_message_view` 5（IM 归档，另一域）、`inbox_event` 0）；`records_data` 无 `%message%`/`%notice%`/`%notif%` 业务 kind，`conversation`/`conversationMessage` kind 均为 0。页面数据来自**服务端把 4 类真实未完成事项聚合**的计数（每条可核），不是消息表。
- 实查证据：E1、E2、E3（见 `## 证据`）：
  - `GET /api/tnet/page/messageCenter` 实返 4 条 items（E1）：
    - `qc-diff` 生产「报工数量差异待核」**1,621 个项目**（tone warn / href `#/page/correction-journey` / 计划量大于实报量的排产项目）；
    - `wh-task` 仓储「仓储单据待办」**13,092 张**（tone wait / href `#/page/warehouse-task-route` / 入库单 + 出库单按单号+部门去重）；
    - `cash-audit` 资金「收付款待审核」**1,601 笔**（tone wait / href `#/page/finance-task-route` / `hkhl` `auditState='00'`）；
    - `req-pending` 物料「物料需求待批」**11 张**（tone info / href `#/page/material-requisition` / 新库 `material_requisition` status=`pending`）；
    - `total: 16325`、`asOf: 2026-12-15`、note「现有数据没有消息/通知表，这里是把各域真实未完成事项聚合成待办提醒；每条都可点进对应页面办理。已读状态只保存在本机工作会话，不写服务端。」
  - SQL 复核（E2）：`hkhl` auditState='00' = **1,601**；`material_requisition` status='pending' = **11**；仓储 `clrkdml` **4,610** + `clckdnr` distinct `ckdh#ckbmdm` **8,482** = **13,092**（与端点一致）；`qc-diff` 1,621 由端点 SQL（`khddPmDetails` 按 `prjNo` 计划量 > `produceFinishDetails` 实报量）算出。
  - 无消息数据（E3）：public 表 `business_notice` 0、`delivery_notice` 0、`inbox_event` 0；`im_archive_message` 5、`im_archive_message_view` 5（IM 归档非本页消息）；`records_data` 无 message/notice/notif kind，`conversation` 0（表不存在，kind 0）、`conversationMessage` 0；`GET /api/tnet/conversations` → `{"items":[]}`。

## ② 页面是否符合该形态
- 页面实际调用的端点：**1 个 fetch** —— `messageCenter/messageCenter.tsx` 调 `GET /api/tnet/page/messageCenter`（`API='/api/tnet/page/messageCenter'`），把 `items` 映射为本地消息对象（`tone warn/wait → 待处理`，其余 → 工作提醒；`document = "${count} ${unit}"`，`time = asOf`），页面三格真数「待办提醒 4 条 / 未读 4 条 / 合计待办量 16,325」全部来自该响应；已读状态只存本机 `useState`（刷新即丢，不写服务端）。
- 是否符合：**基本符合（真口径已接，但存在死代码/错链的端面错位）**：
  - 页面不再展示旧 4 条假消息（`MSG-201~204`、`SC-2026-101`、`SH-2026-016`、`BJ-2026-052`、`XQ-2026-028`）——这些写死在 `collaborationVisual/MessageWorkspace.tsx` 中，但**该组件未被 `domains.tsx` import**（实际挂载的是 `messageCenter/messageCenter.tsx`），属死代码；同理 `collaborationVisual/CollaborationWorkspace.tsx`（已接 `useHandoffFacts` 的真交接版）也未挂载，`/page/collaboration` 仍挂旧 `collaborationHome/collaborationHome.tsx`（N66 已记）。
  - 页面头部「跨岗协同」链接与详情区「查看交接任务」链接均指向 `#/more/shift-handoff`；`router.tsx` L708-715 该路径是 **班次交接**（`ShiftHandoffLivePage` 标题「班次交接」），不是跨岗协同 `/page/collaboration` → **链接指向错位**。
  - 页面只读聚合，不涉及写端点；没有「发送消息」「回复」「指派」入口，符合「消息只作提醒、不代表业务已完成」的边界；但「全部标为已读」只改本机 `useState`，无服务端已读回执。
- 若「无数据」：为什么没数据（链路）：
  1. 页面 → 唯一 `GET page/messageCenter`，无写请求；
  2. 服务端 → 无消息/通知表，改由 4 段 SQL 聚合各业务域真实未完成计数（报工差异 1,621 / 仓储 13,092 / 收付款待审 1,601 / 物料待批 11）；
  3. 新库 → 无 message/notification 表、`business_notice`/`inbox_event` 0、`conversation`/`conversationMessage` kind 0；
  4. 老库 → 无消息/通知 kind；
  5. 结论：**从来没有人发过消息/通知**；本页展示的是真实待办聚合，不是消息流；所谓「无数据」只发生在消息/通知本身（0 条），聚合待办有真数 4 条。

## ③ 前序→本节点状态衔接
- 上一节点：N66 PLN-03 跨岗协同（`/page/collaboration`，菜单18）；同属大纲「planning → PLN-03 段，无域内步骤定义」。
- 上一节点结束态（状态字段/关联 id）：N66 查明无协作任务表，`page/collaboration` total 0、backlog 6,212/688/18，`records_data kind=collaborationTask` 0；`page/collaboration/tasks` 写端点存在未接。本页与跨岗协同**无数据衔接**：页面待办聚合是 4 个业务域的未完成计数（`qc-diff`/`wh-task`/`cash-audit`/`req-pending`），**不读取 `collaborationTask`**，也不消费 N66 的 `handoffFacts` 5 条真单底；跨岗协同页头部「任务消息」链接到 `#/page/messages`（或 `#messages`），可跳转但无共享任务 id。
- 本节点能否读到：**能读到** 4 条聚合待办真数（1,621 / 13,092 / 1,601 / 11，合计 16,325，asOf 2026-12-15）及各自跳转工作区；**读不到**任何消息记录、发送人/接收人、通知渠道、已读回执、消息与单据的逐条关联（只有域级计数 + href）。

## ④ 本节点→后节点结束态
- 下一节点：菜单后置 N68 企业服务与模型额度（`customer-service`，菜单20）；链上后序 SHOP-01 生产执行（planning 链 PLN-04 余量重排）。
- 本节点办完应产出的可移交状态：消息/通知记录（若建表或 `records_data` 新 kind：接收人/发送岗位/关联单据/类型/时间/已读回执/跳转 href）；已读回执与未读计数持久化；与 N66 协作任务（`collaborationTask`）的关联 id；与 `business_notice`（0，终端治理 N59 提及的内部通知）/`im_archive_message`（IM 归档 5 行）/`conversations`（站内会话，kind 0）的边界口径。
- 现在是否有可读结束态：**无消息/通知结束态**——`business_notice` 0、`inbox_event` 0、`conversation`/`conversationMessage` kind 0、`conversations` `items:[]`；已读状态不落库；只有「聚合待办」这一只读投影（total 16,325）。证据 E1/E3。

## ⑤ 定性 + 方案
- 定性：**符合形态（真口径聚合已接）+ 端面错位（死代码旧页未清、跨岗协同链接指向班次交接）**；若按「消息/通知记录」口径则为**真无源**（无消息表、无发送/已读落库）
- 方案：
  1. **修链接与清死代码**（作用：消除错链与旧假消息风险）：页面「跨岗协同」「查看交接任务」链接从 `#/more/shift-handoff` 改为 `#collaboration`（`/page/collaboration`）；删除/归档未挂载的 `collaborationVisual/MessageWorkspace.tsx`（4 条 MSG-201~204 假消息）与旧 `collaborationVisual/CollaborationWorkspace.tsx` 的混淆（后者已接真 `handoffFacts`，可作为 N66 修复的接入目标）；成本 0.2 人日；验证：点击链接跳到跨岗协同页，全仓不再引用 `MSG-201`。
  2. **已读状态持久化**（作用：未读数跨刷新/跨设备一致）：当前只 `useState`；如需要，建消息已读表或 `records_data kind=messageRead`（userId/key/asOf）并接 POST；若业务只要只读投影，则页面文案明确「已读仅本机会话」并保留不改。成本 0.3–0.5 人日（若建）。
  3. **聚合待办补逐条下钻**（作用：从 4 条域级计数变成可办待办列表）：当前 `qc-diff 1,621 / wh-task 13,092 / cash-audit 1,601 / req-pending 11` 只有计数 + href，无逐条单据号；建议后端对每域返回前 N 条明细（如 `correction-journey` 4,778 条差异、`hkhl` auditState 00 列表、`material_requisition` pending 11 条已存在 N45 端点），由点进工作区改为本页可看列表；成本 1–1.5 人日（分域）。
  4. **口径提示**：`qc-diff` 1,621 是「按 prjNo 计划量>实报量」的项目数，与 `correction-journey` 4,778（N61 记）口径不同，页面上别混用；`wh-task` 13,092 = 入库单 4,610 + 出库单去重 8,482 两张单据相加，类型不同仅作规模参照（页面已注「口径各异，仅作规模参照」）；`cash-audit` 1,601 是 `hkhl` auditState=00 的回款流水笔数，与票据/付款审核口径需区分；成本 0.2 人日（文案）。
  5. **消息/通知真源（若业务要）**：若要真「发消息/通知」，需明确用 `business_notice`（0，终端/内部通知 N59 已涉及）、`conversations`（站内会话 kind 0）、`im_archive_message`（腾讯 IM 归档 5 行）还是新建通知表；本页不接 IM 正文；成本 1–2 人日（业务口径先行）。
  6. **验证**：修链后点击进 `/page/collaboration`；接逐条下钻后每域列表行数与计数一致；研究阶段只写文档。成本：修链+清死代码 ≈ 0.2 人日；下钻 ≈ 1–1.5 人日；消息真源另计。
- 待用户决策：**D-74**（已同步登记 `Q0-待用户决策.md`）：任务消息是否只做「各域未完成事项只读聚合」还是建真消息/通知表（`business_notice` 0 / `inbox_event` 0 / `conversations` kind 0 / `im_archive_message` 5 行如何分工）；已读状态是否要服务端持久化（现仅本机 useState）；4 条聚合待办是否要逐条下钻列表、口径如何与 `correction-journey` 4,778 对齐；页面死代码 `collaborationVisual/MessageWorkspace.tsx`（旧 4 条 MSG-201~204）与 `collaborationVisual/CollaborationWorkspace.tsx`（真 handoff 版未挂）如何处置；`#/more/shift-handoff` 错链改为 `#collaboration`。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是**。依据：本页是跨岗提醒的汇聚入口（大纲「查看与当前任务相关的提醒；已通知不代表业务已完成」），把 4 个域的真实未完成事项（生产报工差异 1,621、仓储单据 13,092、资金待审 1,601、物料待批 11）聚合成待办提醒并各自跳转办理工作区；每条都是跨岗待承接的事；消息/已读本身需与接收人（岗位/账号）、来源单据、协作任务关联才能「已通知≠已完成」。当前仅域级计数，单表/单页无法表达接收人与回执。
- Q2 若需要，协同怎么建模：发起＝各业务域未完成事项（本页只读聚合，不造消息）；承接＝对应岗位/账号查看提醒并进入工作区办理（`correction-journey` / `warehouse-task-route` / `finance-task-route` / `material-requisition`），办理结果以原域单据为准；前置＝原域计数 SQL 真实（报工差异/仓储/资金/物料四段）；时限＝**无真源不编**（页面仅 `asOf` 日期，无到期日/超时字段）；证据＝`page/messageCenter` 四段可复核计数（1,621/13,092/1,601/11 合计 16,325）、已读回执（若建）、跳转 href；关闭＝进入原域办结后才消项（本页不改状态），通知不代表已完成；若接 `collaborationTask`，待办与协作任务用同一来源单据 id 关联。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本页=消息/待办提醒中心（只读+本机已读）；交接＝跳转对应工作区或 `#collaboration` 跨岗协同（当前链接 `#/more/shift-handoff` 错指向班次交接，需修）；消息与待办边界：本页只有聚合计数的「提醒」，无个人收件箱/回复/指派；与 N66 跨岗协同共享用户入口但数据不互通（N66 读 `page/collaboration`、本页读 `page/messageCenter`）；与 N59 终端治理「内部通知」（`business_notice` 0）是不同页不同表，若做通知需统一口径。
- Q4 与腾讯 IM 群关系：**可推腾讯 IM 群/站内会话**（待办提醒、超期提醒、@相关岗位），但提醒只是入口、不代表办理；IM 归档 `im_archive_message` 5 行 / view 5 行是另一域数据，本页未接；站内会话 `GET/POST /api/tnet/conversations/{}/messages` 端点已存在（kind 0，`/page/collaboration-conversation-workspace` 另一路由），本页也不调用；如需接入需先在 D-74 定「通知载体」，本页不发送、不接收 IM 正文。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**——协同/待办型应有：待办提醒列表（标题/类型/所属域/数量/时间/未读标记）、筛选（全部消息/未读消息/待处理/工作提醒）、搜索、选中详情（所属域/待办数量/内容/跳转办理）、已读/未读状态与合计规模。
- 实际是否有数据列表：**有真实列表（4 条聚合待办）**——来自 `GET /api/tnet/page/messageCenter` 的 4 条 items：报工数量差异待核 **1,621 个项目**（生产）、仓储单据待办 **13,092 张**（仓储）、收付款待审核 **1,601 笔**（资金）、物料需求待批 **11 张**（物料）；页面把 `tone warn/wait` 归为「待处理」（3 条），`info` 归为「工作提醒」（1 条）；合计待办量 **16,325**；无单条消息/通知记录（消息表 0，`im_archive_message` 5 属 IM 归档）。
- 列表入口/位置：`messageCenter/messageCenter.tsx` 的 `.collab-summary` 三格（待办提醒 4/未读/合计待办量 16,325）+ `.collab-filters`（全部消息/未读消息/待处理/工作提醒）+ `input` 查找消息 + `.collab-items` 列表 + `.collab-detail` 详情（待办数量/所属域/消息内容/查看交接任务/进入办理）。
- 数据来源端点：页面实际调用 `GET /api/tnet/page/messageCenter`（唯一 fetch，注册在 `index.ts` `MESSAGE_CENTER_PAGES`）；未接：`GET/POST /api/tnet/conversations/{}/messages`（站内会话，kind `conversation`/`conversationMessage` 均 0）；无写端点被本页调用。
- 真实数据探查（E1–E3）：messageCenter 4 条 + total 16,325 + asOf 2026-12-15；SQL 复核、`hkhl` 1,601、`material_requisition` pending 11、`clrkdml` 4,610 + `clckdnr` distinct 8,482 = 13,092；`business_notice` 0 / `delivery_notice` 0 / `inbox_event` 0 / `im_archive_message` 5 / `im_archive_message_view` 5；records_data 无消息类 kind、`conversation`/`conversationMessage` 0；`GET /api/tnet/conversations` items []。
- 是否有行内点选/详情入口：**有真实对象可点选**——4 条 items 映射成列表项，可点选看详情（`active`）；已读态用本机 `read` 数组切换（未读标记/已读文字）；「全部标为已读」只改本机状态；跳转按钮 `进入办理 →` 指向各域 `href`（`#/page/correction-journey` 等，hash 形式）；详情「查看交接任务」与头部「跨岗协同」都指向 `#/more/shift-handoff`（班次交接，错链）。
- 若「应有而无」或「有端面无数据」：为什么没数据——① 消息/通知本身无源：无 message/notification 表，`business_notice`/`inbox_event` 0、`conversation*` kind 0、老库无消息 kind；② 页面不读 `collaborationTask`（N66）也不消费 `handoffFacts`，与跨岗协同无关联；③ 已读不落库；④ 聚合待办只有域级计数无逐条明细；⑤ 错链指向班次交接。缺口方案（只写文档）：① 修 `#/more/shift-handoff` → `#collaboration` 并清死代码旧 4 条假消息；② 若要真通知则定载体（`business_notice`/`conversations`/IM）并建已读表；③ 逐条下钻列表（各域明细端）；④ 口径文案对齐（1,621 vs 4,778；13,092 两单据相加）。

## 证据
```text
$ sed -n '711,715p' client/renderer/src/routes/domains.tsx
  {
    path: '/page/messages',
    title: '任务消息',
    render: () => <MessageWorkspace />,
  },
$ grep -n "import MessageWorkspace" client/renderer/src/routes/domains.tsx
32:import MessageWorkspace from '../pages/d/messageCenter/messageCenter.js';
（实际挂载 messageCenter.tsx；collaborationVisual/MessageWorkspace.tsx 未被任何文件 import）
$ grep -c "fetch(" client/renderer/src/pages/d/messageCenter/messageCenter.tsx
1
$ grep -n "const API\|useState<string\[\]>(read\|setRead" client/renderer/src/pages/d/messageCenter/messageCenter.tsx | head -4
13:const API = '/api/tnet/page/messageCenter';
$ curl -s -m 8 "http://localhost:8080/api/tnet/page/messageCenter"
{"items":[{"id":"qc-diff","domain":"生产","title":"报工数量差异待核","count":1621,"unit":"个项目","tone":"warn","href":"#/page/correction-journey","detail":"计划量大于实报量的排产项目，需现场核对"},{"id":"wh-task","domain":"仓储","title":"仓储单据待办","count":13092,"unit":"张","tone":"wait","href":"#/page/warehouse-task-route","detail":"入库单 + 出库单（按单号+部门去重）"},{"id":"cash-audit","domain":"资金","title":"收付款待审核","count":1601,"unit":"笔","tone":"wait","href":"#/page/finance-task-route","detail":"货款回款流水未审核（原码 00）"},{"id":"req-pending","domain":"物料","title":"物料需求待批","count":11,"unit":"张","tone":"info","href":"#/page/material-requisition","detail":"新库物料需求申请 pending 状态"}],"total":16325,"asOf":"2026-12-15","note":"现有数据没有消息/通知表，这里是把各域真实未完成事项聚合成待办提醒；每条都可点进对应页面办理。已读状态只保存在本机工作会话，不写服务端。"}
$ psql "postgres://mrpmes@127.0.0.1:5432/mes_shard_01" -Atc "select 'clrkdml', count(*) ... union all select 'ck_distinct', count(distinct coalesce(doc->>'ckdh','')||'#'||coalesce(doc->>'ckbmdm','')) ... union all select 'hkhl00', count(*) ... and coalesce(doc->>'auditState','')='00' union all select 'reqpending', count(*) from material_requisition where tenant_id='11111111-1111-4111-8111-111111111111' and status='pending'"
reqpending|11
clrkdml|4610
hkhl00|1601
ck_distinct|8482
（4,610 + 8,482 = 13,092，与 wh-task 一致）
$ psql ... -Atc "select table_name, (xpath('/row/c/text()', query_to_xml(format('select count(*) c from %I', table_name), false, true, '')))[1]::text from information_schema.tables where table_schema='public' and table_name in ('business_notice','delivery_notice','im_archive_message','im_archive_message_view','inbox_event','conversation','conversation_message','message') order by 1"
business_notice|0
delivery_notice|0
im_archive_message|5
im_archive_message_view|5
inbox_event|0
$ psql ... -Atc "select kind,count(*) from records_data where kind in ('conversation','conversationMessage') group by 1"
（0 行）
$ curl -s -m 8 "http://localhost:8080/api/tnet/conversations"
{"items":[]}
$ grep -n "messageCenter\|CONVERSATIONS_PAGES\|MESSAGE_CENTER_PAGES" cloud/server/src/index.ts | head -6
39:import { CONVERSATIONS_PAGES, createConversationsHandlers } from './page/conversations.page.js';
168:import { MESSAGE_CENTER_PAGES, createMessageCenterHandlers } from './page/message-center.page.js';
410: { defs: CONVERSATIONS_PAGES, make: createConversationsHandlers },
627: { defs: MESSAGE_CENTER_PAGES, make: createMessageCenterHandlers },
$ sed -n '708,716p' client/renderer/src/router.tsx
  {
    path: '/more/shift-handoff',
    title: '班次交接',
    render: () => (<PageShell title="班次交接"><ShiftHandoffLivePage /></PageShell>),
  },
$ grep -n "shift-handoff" client/renderer/src/pages/d/messageCenter/messageCenter.tsx
58:          <a href="#/more/shift-handoff" className="collab-back">跨岗协同</a>
96:                <a className="collab-back" href="#/more/shift-handoff">查看交接任务</a>
（两条链接都指向班次交接，非 /page/collaboration）
$ grep -n "MSG-201\|SC-2026-101" client/renderer/src/pages/d/collaborationVisual/MessageWorkspace.tsx | head -3
6:const messages=[{id:'MSG-201',...document:'生产单 SC-2026-101'...}];
（旧 4 条假消息只在未挂载的 collaborationVisual/MessageWorkspace.tsx 中）
```

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：任务消息中心：聚合各域未完成事项，只读聚合 + 已读，下钻到域。
- **为什么这样设计**：消息是通知层不替代业务完成（03 四词边界）；跨岗协同链接不得指向死页。
- **对业务的强化与提升**：真聚合 16,325/4 条可读；修错链后可从待办跳到协同页。
- **边界与约束**：无消息表 → 真无源；qc-diff 1,621 等口径需注；旧消息页死代码须清。
- **旧系统痛点 → 本设计回应**：旧消息页 `MessageWorkspace.tsx` 含 4 条假消息、跨岗协同链接指错到班次交接；新设计消息只做各域未完成事项的只读聚合（4 条真计数），已读只本机并标注不持久，不造消息表、不失真。
- **设计依据**：`03-端到端业务链与统一动作契约.md` §2 四词边界；`02-业务域岗位与工作台设计.md` 消息口径。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`page/messageCenter` items 4 total 16,325；错链指向 `#/more/...` 非 `#/page/collaboration`；无消息表；records_data 无 kind=message 类。
- **审查结论与补强**：方案成立。补强：修错链为 `#/collaboration`（P1 确定缺陷）、清死代码、跨端已读需建表；逐条下钻按域补。
- **Q0 建议 ★最佳复核**：D-74 维持 ★A（修错链为 #collaboration、清死代码旧消息页、维持只读聚合+本机已读并在页面注明；逐条下钻与通知真源按业务需要再定）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 28px / 字号 28px / 行高 1.7；surface 0 块、说明 0 处、无 fetch。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：为什么没数据——① 消息/通知本身无源：无 message/notification 表，business_notice/inbox_event 0、conversatio（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：看板依赖前序 N66（菜单18 跨岗协同）；planning 链 PLN-01 → BUY-01 → PLN-02 → PLN-03 → SHOP-01 → PLN-04；菜单后置 N68 企业服务与模型额度（customer-servic；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：清理死代码旧页与错链；补消息/通知表与写端点（若按消息口径）；顶部「待办聚合 → 消息 → 已读/回执」节点条；紧凑列表。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 3 批已出）**：`04-执行记录/线框图-N67-任务消息-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

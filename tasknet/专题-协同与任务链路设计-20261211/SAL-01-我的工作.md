task: N01
# SAL-01 我的工作 研究报告

- 检查项：N01（菜单01·我的工作；来源：§7.1 无域内步骤的域页）
- 左侧菜单：1. 我的工作（路由：`workbench`）
- 页段：SAL-01 ｜ 顶部业务链归属：main（SAL-01 段）
- 前置节点 / 后置节点：无（跨域入口页，无域内步骤定义）；下游入口指向 SAL-01→SAL-02 等业务链节点
- 检查日期：2026-12-15
- 开工前预判备案：看板/汇总型（或协同/待办型）；重点查真实端点、数据源、待办列表是否应有/实有；已向用户报三段后开工

## 0. 形态判定
- 形态：看板/统计型（兼协同/待办型入口）
- 判断依据：页面是登录人按岗位汇总的工作台：身份/岗位指标卡 + 「我的实际工作」汇总 + 待办任务表 + 本岗工作区入口表；它不是台账/业务单据列表页，不承载主数据 CRUD。

## ① 有没有数据表/数据
- 结论：**有主数据与真端点，待办数据当前为空（不是缺表）**。
- 实查证据（E1–E3、E6）：
  - 页面真实端点：`GET page/role-workbench-summary?role=<ROLE-xx>`（岗位族/在岗数/指标）、`GET page/my-work?employeeCode=...`（本人任职/报工/待办底数）、`GET page/dispatch/candidates`（可派工候选，角色权限内懒加载）。
  - 真库：`employment_assignment` 1,039 行（1,026 个员工）、`employee` 4,030 行、`position` 81 行。
  - 待办相关表全为空：`dispatch_order` 0、`dispatch_item` 0、`dispatch_event` 0；`schedule_assignment` / `schedule_action_assignment` / `schedule_candidate_assignment` / `improvement_assignment` / `equipment_maintenance_assignment` 均 0；`workspace_context` / `workspace_context_item` 均 0。
  - 页面静态配置：`roleViews.json` 25 个角色族、`tasks` 合计 0、`pages` 合计 82（只是工作区入口目录，不是业务记录）。

## ② 页面是否符合该形态
- 页面实际调用端点（源码 E4）：`role-workbench-summary`（roleHome.tsx:196）、`page/my-work`（:218）、`page/dispatch/candidates`（:272，仅 ROLE-06/07/08/25 且展开派工块时）；写操作：`page/dispatch/create`（:279）、`page/dispatch/done`（:586），本阶段只读不调用。
- 是否符合：**主体符合看板/汇总型**——岗位身份、在岗数、本岗指标、本人近 90 天报工都是真端点值；`roleViews.json` 的 `tasks` 已清空（0 条），页面待办表如实显示空态，没有编造待办。
- 若「无数据」：待办任务表为空的原因是 `page/my-work` 的 `pending.todos=[]`、`reason="本人当前无派工单"`、`pending.supported=false`；底层 9 张派工/待办相关表当前全是 0 行（E6），不是表不存在，也不是前端写死。

## ③ 前序→本节点状态衔接
- 上一节点：无（菜单第一个域页、跨域入口，无域内步骤；不消费上一业务节点的结束态）。
- 本节点读取的是登录上下文与人事主数据：`employee`（4030）/`employment_assignment`（1039，按 employee_id 去重 1026 人），按工号取 `ROLE-12 模具工`、部门「制造一科(挤压)」、在岗 3 人（E3）。
- 断点：无前序业务状态可断；但「待办」作为跨域汇入口，需依赖派工/协同单据产生数据（当前 0 行），见 ④。

## ④ 本节点→后节点结束态
- 下一节点：SAL-01 客户与需求 / SAL-02 报价编制与审价等业务链节点（页面提供入口按钮跳转，不在这里办理）。
- 本节点应产出的可移交状态：**无独立业务结束态**（入口/汇总页不产生业务单据）；其待办若存在，状态由业务单据承载（如 `dispatch_item.status`，`page/dispatch/done` 报完工后回落刷新）。
- 现在是否有可读结束态：无（正常，因为不是办理节点）。风险：若未来协同待办接入本页，必须把「承接人/状态/下一岗」落到可读单据字段，不能只留在前端。

## ⑤ 定性 + 方案
- 定性：**状态链断**（页面端面与主数据符合形态；待办任务表「应有而无数据」——不是缺表，真实派工/待办表 0 行且 `roleViews.json` 任务已清空）。
- 方案：
  1. 保持页面结构与现有真端点不动；待办表继续读 `page/my-work.pending.todos`，当前如实空态（成本 0，验证：E3/Curl 返回 todos 0、页面显示「本岗暂无待办」）。
  2. 派工链路已具备 `POST page/dispatch/create` / `done`（F37）与 `page/dispatch/candidates`（真未交订单候选 rows=200）；等真实派工开单产生 `dispatch_order/item` 后，待办表自动有行，不需要造数据（验证：查表行数 >0 且 my-work todos >0）。
  3. 若新系统落地协同待办表，在本页作为「我的待办」汇总端面展示，按登录人锁岗承接（见 §6 Q1–Q3）；时限无真源不编默认值。
  4. 本阶段只写文档，不改代码、不写库（红线）。
- 待用户决策（后续汇总进 `Q0-待用户决策.md`）：协同待办是否汇总到「我的工作」；待办时限/SLA 口径无真源，是否留空手填。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**否**。本页是个人工作汇总入口，不是业务承接节点；但按新系统设计，它是「协同/交接待办」的天然展示端面（当前只展示派工待办，未接协同待办）。
- Q2 若需要，协同怎么建模：本页不发起协同实体；若承接协同待办：发起=业务单据/上游节点（非本页）；承接=当前登录人（按 `employment_assignment` 1,039 行锁岗，不跨人）；前置=存在归属本人的待办记录（`dispatch_item` 或未来协同表）；时限=**无真源，不编**（待用户决策）；证据=办理动作/报完工（`dispatch_item.status`）；关闭=业务单据办结后待办消失，不单独关单。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本页只做「待办」汇总层；「交接」不在本页办理（页面只有跳转到履约风险与交接的入口）；「消息」由任务消息页独立承接（本页未调用 `messageCenter`）；四词边界：待办=带承接人的工作项，协同=跨岗带前置/时限/证据的办理过程，交接=协同的移转动作，消息=通知不替代业务完成。
- Q4 与腾讯 IM 群关系：本页无 IM 群调用、无群推送；是否把新待办/超时提醒推部门群（通知还是群内认领、是否要回执）需业务定，登记待用户决策，不在本页写死。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是（但为汇总/待办列表，不是业务台账）**——应有「待办任务表」「本岗工作区表」「本角色族岗位表」；不预设必须有业务单据大表。
- 实际是否有数据列表：**有表格端面**——待办任务表当前 0 行空态；本岗工作区表 25 岗共 82 条入口（静态目录，非业务数据）；本角色族实际岗位表为真数据（ROLE-12：1 岗 3 人；ROLE-06：2 岗 0 人）。
- 列表入口/位置：`role-home` 页第 ④ 段三 tab「工作台 / 待办事项 / 专业工作区」；待办表 `data-testid=role-task-table`、工作区表 `role-catalog`、岗位表 `role-family-positions`、本人待办 `role-home-todos`。
- 数据来源端点：`GET /api/tnet/page/role-workbench-summary`、`GET /api/tnet/page/my-work`、`GET /api/tnet/page/dispatch/candidates`；写端点 `page/dispatch/create`、`page/dispatch/done` 仅展示不调用。
- 真实数据探查：`role-workbench-summary?role=ROLE-12` → positionCount 1 / headcount 3 / pendingSupported false，5 张派工表计数全 0；`ROLE-06` → 2 岗 0 人，指标 未交订单 5369 / 无排产记录 4024 / 已有排产工序 1345；`my-work?employeeCode=141012006` → 于清松 制造一科(挤压)，ROLE-12 模具工 workTracked=true，近 90 天 reports=0/hasRecords=false，pending.supported=false、todos=0；`dispatch/candidates?limit=1000` 返回 rows=200（真实未交订单候选）。
- 是否有行内点选/详情入口：**有**——指标卡可点击跳转/筛选；待办行「进入办理」；工作区行「进入」；岗位表 `<details>` 展开；无行内编辑（本页不是办理页）。
- 若「应有而无」或「有端面无数据」：**待办任务表有端面无数据**；断点=`dispatch_order/item/event` 0 行、5 张 assignment 表 0 行、`my-work.pending.todos=0`、`roleViews.json tasks=0`；链路是「F37 派工开单接口存在 → 尚无真实派工记录 → my-work 待办为空 → 页面空态」。缺口方案：业务真实开单后自然出现，不造假；协同待办表若建，按 §6 接入本页汇总（只写文档，不改代码）。

## 证据
```text
$ grep -n "workbench" client/renderer/src/router.tsx | head; sed -n '148,149p' client/renderer/src/router.tsx
201:  { path: '/workbench', title: 'Workbench', render: () => <WorkbenchRoute /> },
148:function WorkbenchRoute(): React.ReactElement {
149:  return <RoleHome />;

$ python3 - <<'PY'  # roleViews.json 清点
roles 25 tasks total 0 pages total 82
PY

$ curl -s http://localhost:8080/api/tnet/page/role-workbench-summary?role=ROLE-12 | python3 -c ...
roleId ROLE-12 positionCount 1 headcount 3 pendingSupported False
pendingRows {'schedule_assignment': 0, 'schedule_action_assignment': 0, 'schedule_candidate_assignment': 0, 'improvement_assignment': 0, 'equipment_maintenance_assignment': 0}

$ curl -s http://localhost:8080/api/tnet/page/role-workbench-summary?role=ROLE-06 | python3 -c ...
roleId ROLE-06 positionCount 2 headcount 0 pendingSupported False
metrics [('未交订单', 5369), ('无排产记录', 4024), ('已有排产工序', 1345)]

$ curl -s http://localhost:8080/api/tnet/page/my-work?employeeCode=141012006 | python3 -c ...
employee 141012006 于清松 制造一科(挤压) | assignments 1 | role ROLE-12 模具工 True
myWork 90 0 False
pending False 本人当前无派工单 todos 0

$ curl -s "http://localhost:8080/api/tnet/page/dispatch/candidates?limit=1000" | python3 -c "import sys,json; print('rows',len(json.load(sys.stdin)['rows']))"
rows 200

$ /Users/ddt/pgenv18/bin/psql "postgres://mrpmes@127.0.0.1:5432/mes_shard_01" -Atc "select 'employment_assignment',count(*) from employment_assignment union all select 'employee',count(*) from employee union all select 'position',count(*) from position union all select 'dispatch_order',count(*) from dispatch_order union all select 'dispatch_item',count(*) from dispatch_item union all select 'dispatch_event',count(*) from dispatch_event"
employment_assignment|1039
employee|4030
position|81
dispatch_order|0
dispatch_item|0
dispatch_event|0

$ ... 其余 5 张 assignment 表与 workspace_context/workspace_context_item 全 0（同库同次查询）
schedule_assignment|0
schedule_action_assignment|0
schedule_candidate_assignment|0
improvement_assignment|0
equipment_maintenance_assignment|0
workspace_context|0
workspace_context_item|0

$ grep -n "role-workbench-summary\|page/my-work\|dispatch/candidates\|dispatch/create\|dispatch/done" client/renderer/src/pages/d/roleHome/roleHome.tsx
196: .get<RoleWorkbench>('page/role-workbench-summary', { role: roleId })
218: liveClient.get<MyWorkPayload>('page/my-work', params)
272: liveClient.get<{ rows: typeof candidates }>('page/dispatch/candidates', { limit: 20 })
279: const r = await liveClient.post<{ dispatchNo: string }>('page/dispatch/create', {
586: await liveClient.post('page/dispatch/done', { itemId: t.id, by: login.employeeCode || '' });
```

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：把分散在派工、审批、协同里的「本人待办」收敛成一个个人工作入口，让岗位一进来就知道先办什么。
- **为什么这样设计**：按岗位/登录人锁岗（有效任职）做服务端只读聚合；页面只消费待办、不产生业务事实；待办必须带来源、承接人、阻断项（设计 03 U3），不设时限默认值（R9）。
- **对业务的强化与提升**：一屏看本人任务、异常、常用查询（02 §2 工作台四区）；待办与来源单据同源可下钻；未选登录人显示「未选择人员」不冒充。
- **边界与约束**：无待办显示空态，不预置样例；协同待办落地后由本页统一汇集，不另开平行「我的协同」页。
- **旧系统痛点 → 本设计回应**：page/my-work 的 pending.todos 0、dispatch_* 0、employee 4,030 / 任职 1,039 真底；旧页「我的工作」无待办来源；新设计保持结构+真端点如实空态，协同待办由服务端只读视图（登录人锁岗）输出，派工待办随真实派工开单自然出现。
- **设计依据**：`02-业务域岗位与工作台设计.md` §2；`03-端到端业务链与统一动作契约.md` §2/U3。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`GET /api/tnet/page/my-work` 的 `pending.todos` 仍 0；`employment_assignment` 1,039、`employee` 4,030 未变；`dispatch_order`/`dispatch_item` 仍 0。
- **审查结论与补强**：「保持结构不动 + 真端点如实空态 + 不造数据」成立；补强：协同待办汇总必须由服务端只读视图提供（登录人锁岗），不另建平行页面；派工待办随真实派工开单自然出现。
- **Q0 建议 ★最佳复核**：D-01 保持（时限无真源不设默认、由发起人填写）；D-02 保持 ★A（协同待办在本页统一汇总）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 较轻、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：路由由根组件/子组件拼装（代码指标未单文件解析）；报告已证页面 0 请求或主区本地 state。
  - B 子模块缺失/办理断点：断点：无前序业务状态可断；但「待办」作为跨域汇入口，需依赖派工/协同单据产生数据（当前 0 行），见 ④。（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：无（跨域入口页，无域内步骤定义）；下游入口指向 SAL-01→SAL-02 等业务链节点；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：待办为空时补「来源计数（派工/协同/审批各 0）+ 去来源页」空态；改单栏紧凑待办表 + 右侧来源说明抽屉。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 2 批已出）**：`04-执行记录/线框图-N01-我的工作-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

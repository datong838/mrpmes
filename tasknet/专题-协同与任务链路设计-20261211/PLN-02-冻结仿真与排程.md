task: N14
# PLN-02 冻结仿真与排程 研究报告

> 【2026-12-16 01:35 审核维护】本文 §①–§⑦ 与证据块是 2026-12-15 研究时点记录；12-15~16 排程台迭代后的现状、方案修订与只读证据见文末「2026-12-16 审核维护」及 `00-审核维护-技术方案-20261216.md`（本轮只改文档，未改代码/未写库）。

- 检查项：N14（菜单04·计划与排程 第3步；来源：§7.1）
- 左侧菜单：4. 计划与排程（路由：`planning`；页面 `/page/planning` → `ProductionPlanIntakeWorkspace planning`；内含 `ScheduleBoard` / `ProductionPlanningPreparation`）
- 页段：PLN-02 ｜ 顶部业务链归属：main/planning（PLN-02「冻结仿真与排程发布」）
- 前置节点 / 后置节点：前置 PLN-01 需求齐套与生产来源（N12）/ PLN-02 生产单排程接收（N13）；后置 PLN-03 派工分解与资源材料承诺
- 检查日期：2026-12-15
- 开工前预判备案：看板/排程型（排程台 442 块真数据）+ 办理/表单型（本单与工序/开工准备/冻结仿真）；重点查排程台真数据、AI 排程、排程草案存储与冻结/仿真阻断

## 0. 形态判定
- 形态：看板/排程型（排程台：今日总览/按车间看/按班组师傅）+ 办理/表单型（本单与工序、开工准备、冻结仿真）
- 判断依据：页面以「排程台」三视图与三 tab（排程台/本单与工序/开工准备）为主体；排程台看真实负荷与 AI 场景排程，办理区依赖 PLN-01 已发布生产单。

## ① 有没有数据表/数据
- 结论：**排程台真数据齐全（442 块/97 员工/9 班组/54 单）；排程草案 1 条（12-16 实测 `SC-DRAFT-20261215-01` approved+published；12-15 研究时点为 0，见文末更新）；冻结/仿真依赖的已发布生产单为 0**。
- 实查证据（E1–E4）：
  - `GET /api/tnet/page/schedule-board` 实返：date 2026-11-26、summary `blocks=442 / employees=97 / teams=9 / orders=54 / withTime=394`；note 说明工时起点取 `labor_entry` 真实时刻、班组取班组主数据 9 条、计划量取工序任务、订单号取生产单。
  - `GET /api/tnet/page/schedule-drafts` 12-15 研究时点实返 `{items:[],total:0,source:"server"}`；**12-16 实测已为 total=1**（`SC-DRAFT-20261215-01` approved+published，见文末 01:10/01:35 与补录）；note「排程草案（本系统新实体）。采纳只写草案，不派工、不改正式工单；生成派工任务要状态到 approved 后另行办理」。
  - DB：`schedule_assignment` 0、`schedule_booking_disposition` 0、`labor_entry` **455,534**、`production_order` **39,035**、`route_revision` 1,460。
  - 本单与工序/开工准备：`readProductionPlanIntake(useWorkspaceSnapshot('pln01-production-sources-v1'))` → status=missing（无已发布来源，同 N13）；页面「本批没有可接收的已发布生产单（39,035 张全 draft、来源追溯 0 条）」。

## ② 页面是否符合该形态
- 页面真实调用（源码 E5）：`useScheduleBoardData` → `GET /api/tnet/page/schedule-board`（排程台唯一数据源）；`ScheduleBoard` 还调 `POST /api/tnet/ai/review`（AI 排程，roleId=ROLE-06 计划员）；`scheduleStore` 走 `/api/tnet/page/schedule-drafts`（12-15 时点 GET 0 条，12-16 实测 1 条，采纳写草案）；本单与工序/开工准备读本地 PLN-01 快照（missing）。
- 是否符合：**排程台符合看板/排程型**——三视图（今日总览/按车间看/按班组师傅）用真实 9 班组/97 员工/442 块/54 单渲染；班组负荷=人数×单人可用、技能口径「当日有报工」、无来源不编（`useScheduleBoardData` 注释明说映射口径）；页面有 20+ AI 排程场景模板（本地 `scheduleScenarios`）与「执行排程」按钮。
- 不符合/缺口：「本单与工序」「开工准备」「冻结仿真」当前无数据入口（read.status=missing，无可接收生产单/工序），`schedule-drafts` 12-15 时点 0 条；12-16 实测 1 条 approved+published（未走 dispatched），尚无 dispatched 后的冻结/仿真/审核结果。

## ③ 前序→本节点状态衔接
- 上一节点：PLN-02 生产单排程接收（N13：read.status=missing）与 PLN-01（N12：production_order 39,035 全 draft、production_source_origin 0、bomMissing 39,035）。
- 应读到的前序结束态：已接收生产单 + 工序清单（顺序/计划数量/前序工序）。
- 实际：pln01 本地快照无 released → readProductionPlanIntake=missing；排程台虽能看当日实际工时块，但不是「已发布生产单的工序」，不能替代接收。
- 断点：PLN-01 未发布来源 → N13 未接收 → N14 本单与工序/开工准备不可用；只能使用排程台看板与 AI 场景排程。

## ④ 本节点→后节点结束态
- 下一节点：PLN-03 派工分解与资源材料承诺（N15，`/page/dispatch-commitments`）。
- 应产出的可移交结束态：排程草案（draft→reviewing→approved→dispatched）及每工序/班组/人员/时段安排；approved 后才生成派工任务（schedule-drafts note 明确）。
- 现在是否有可读结束态：**未到**——12-16 实测 `schedule-drafts` 1 条（approved+published）但未进入 dispatched、`schedule_assignment` 0、`schedule_booking_disposition` 0；未产生派工结束态。
- 可读现状：排程台 442 块（97 员工/9 班组/54 单）为当日实际工时视图；AI 排程可执行但无落库草案可查。

## ⑤ 定性 + 方案
- 定性：**状态链断**（排程台真数据与 AI 排程能力可用；但上游 PLN-01/PLN-02 接收缺源，本单/开工准备/冻结仿真不可进入；排程草案 12-15 时点 0、12-16 实测 1 条 approved+published 但未 dispatched）。
- 方案：
  1. 保留排程台真数据（442 块/97 员工/9 班组/54 单；`useScheduleBoardData` 已接唯一真端点）与 AI 排程场景能力；对无产出日期的班组不补假块（验证：E1）。
  2. 上游打通后启用冻结/仿真：PLN-01 发布来源 + N13 接收生产单/工序（`read.status=confirmed`）→ 开工准备六项齐备 → 冻结与仿真；产出排程草案写入 `schedule-drafts`（当前 status 机 draft→reviewing→approved→dispatched 已建，12-15 时点 0 条、12-16 实测 1 条 approved+published 未 dispatched）（依赖 N12/N13；验证：草案 total>0、状态流转可查）。
  3. 草案 approved 后交 PLN-03 派工（不直接派工/不改正式工单，沿用 schedule-drafts note 边界）；`schedule_assignment`/`schedule_booking_disposition` 仍 0，需派工落库后再补。
  4. 本阶段只写方案，不改代码不写库。
- 待用户决策（汇总至 `Q0-待用户决策.md`）：冻结/仿真/审核/发布的岗位与时限；AI 排程建议是否必须人工审核才采纳；排程日期口径（当前 2026-11-26 为有工时记录日）。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是**。排程接收→冻结→仿真→独立审核→发布共用账本（页面文案）；草案状态机已建 `draft→reviewing→approved→dispatched`，approved 后另行派工；当前无草案记录，协同尚未发生。
- Q2 若需要，协同怎么建模：发起=计划排程岗（创建排程草案，AI 辅助生成候选）；承接=独立审核/计划主管岗（reviewing→approved）、派工岗（approved→dispatched）；前置=已接收生产单 + 六项开工准备齐备；时限=**无真源不编**；证据=排程草案版本/工序-班组-人员-时段安排、审核意见、发布回执；关闭=dispatched 后派工任务产生（不改正式工单直到单独办理）。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本页产生待办（待审核草案/待发布排程）与交接（计划→派工「approved 后另行办理」）；当前草案 0 无待办/消息；边界：待办=排程草案待审，协同=冻结仿真与独立审核，交接=approved 草案移交派工，消息=提醒。
- Q4 与腾讯 IM 群关系：本页无 IM 群调用；排程异常/超时是否推计划/车间群待 Q4 统一设计并写 Q0。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**——排程台应有班组负荷/员工任务视图、本单与工序列表、待审核排程草案列表；本页结构含三视图与三 tab。
- 实际是否有数据列表：**排程台有真数据；本单/开工准备空；草案 12-16 实测 1 条**——schedule-board 442 块/97 员工/9 班组/54 单（三视图渲染）；schedule-drafts total 1（SC-DRAFT-20261215-01）；readProductionPlanIntake missing（本单工序表空）。
- 列表入口/位置：`#planning` 三 tab「排程台 / 本单与工序 / 开工准备」；排程台三视图「今日总览 / 按车间看 / 按班组师傅」+ 场景模板选择 + 「执行排程」；`ScheduleBoard` 场景选择与排程要求区。
- 数据来源端点：`GET /api/tnet/page/schedule-board`（排程台唯一真源）、`GET /api/tnet/page/schedule-drafts`（草案，12-16 实测 1 条；12-15 时点 0 条）、`POST /api/tnet/page/schedule-drafts/bulk` / `/{id}/status`（写草案，未调用）、`POST /api/tnet/ai/review`（AI 排程，未调用）。
- 真实数据探查：schedule-board summary blocks 442 / employees 97 / teams 9 / orders 54 / withTime 394；schedule-drafts total 1 source server（12-16 实测）；DB labor_entry 455,534、production_order 39,035、route_revision 1,460、schedule_assignment 0、schedule_booking_disposition 0；readProductionPlanIntake=missing。
- 是否有行内点选/详情入口：**有**——排程台视图切换、产线/班组选择、员工任务表、场景模板下拉/分类 tab、执行排程按钮；本单与工序区因 missing 无行可点。
- 若「应有而无」或「有端面无数据」：**排程草案/冻结仿真结果/本单工序应有而无**；断点=PLN-01 未发布来源→N13 missing；草案 1 条但未 dispatched；方案见 §⑤ 第 2/3 步（只写文档，不改代码）。

## 证据
```text
$ grep -n "/page/planning" -A 3 client/renderer/src/routes/domains.tsx | head -5
743:    path: '/page/planning',
744-    title: '冻结仿真与排程',
745:    render: () => <ProductionPlanIntakeWorkspace planning />,

$ curl -s "http://localhost:8080/api/tnet/page/schedule-board" | python3 -c ...
date 2026-11-26 summary {'blocks': 442, 'employees': 97, 'teams': 9, 'orders': 54, 'withTime': 394}
note 工时起点取自工时记录的真实时刻（96.7% 带具体时分）；班组取自班组主数据 9 条；计划数量取自工序任务；订单号取生产单。工序名多数为迁移锚点，故不展示——不编造。

$ curl -s "http://localhost:8080/api/tnet/page/schedule-drafts"
{"items":[],"total":0,"source":"server","note":"排程草案（本系统新实体）。采纳只写草案，不派工、不改正式工单；生成派工任务要状态到 approved 后另行办理。"}

$ /Users/ddt/pgenv18/bin/psql "postgres://mrpmes@127.0.0.1:5432/mes_shard_01" -Atc "select 'schedule_assignment',count(*) from schedule_assignment union all select 'schedule_booking_disposition',count(*) from schedule_booking_disposition union all select 'labor_entry',count(*) from labor_entry union all select 'production_order',count(*) from production_order union all select 'route_revision',count(*) from route_revision"
schedule_assignment|0
schedule_booking_disposition|0
labor_entry|455534
production_order|39035
route_revision|1460

$ grep -rn "api/tnet\|fetch(" client/renderer/src/pages/d/planningScheduling
ScheduleBoard.tsx:173: const res=await fetch('/api/tnet/ai/review', ...)
useScheduleBoardData.ts:86-87: const url = `/api/tnet/page/schedule-board...`; fetch(url)

$ grep -n "views=\|执行排程\|冻结\|仿真" client/renderer/src/pages/d/planningScheduling/ScheduleBoard.tsx
17: const views=[['day','今日总览'],['line','按车间看'],['crew','按班组师傅']];
164: // 执行排程：真调 AI 端点（POST ai/review，roleId=ROLE-06 计划员）。
```

## 2026-12-16 01:10 状态更新（按当日最新修改复核）

- 排程台 AI 调整/草案/发布已落地（`补充检查-链路顺序与排程台-20261215/链路顺序与排程台检查.md` §3.5-41~47）：
  - AI 端点 `POST ai/schedule-adjust` 支持多日（按日并行喂当日基线）、`leave` 整人移出；去掉 20 条上限 / `MAX_CHANGES=30` 截断 / 必排守卫拦截（偏离默认条件记 `overrides`）；人工采纳写 `scheduleDraft`（`mergedPlans` 按日）。
  - 草案状态链已接页面：`draft→reviewing→approved`，另新增 `publish`（`schedulePlanRelease` 3 行 11-27~29：1981/1445/1376 条）；`schedulePlanDay` 基线未改（2062/1573/1422）。
  - 现存 1 条草案 `SC-DRAFT-20261215-01`（段京丹病假 3 天场景，11-27~29 段京丹 0 条、出勤 392/393、必排 61/62）。
- 仍未通：冻结输入/仿真/独立审核/发布岗位仍在专题为「状态链断」；`schedule_assignment` 0；同一登录人可连点自审自批（审核报告 §三 P0-2/P0-3/P1-5）；发布后仍可退回/删除等缺陷待拍板修复。


## 2026-12-16 01:35 审核维护修订（对 01:10 状态更新的核实与补正）

- **排程台取数补正（§②/§7）**：12-15 后页面默认未来视图（`mode==='future'`）：`useSchedulePlan` 调 `GET page/schedule-plan?date=`；基准日由 `schedule-board/dates` 返回 latest=2026-11-26 → 未来 7 天 11-27~12-03 的 `schedulePlanDay` 基线 7 行（2062/1573/1422/980/1082/1126/1263）。`page/schedule-board` 端点仍实返 date 2026-11-26、442 块/97 员工/9 班组/54 单/withTime 394（历史/当日视图）。AI 调 `POST ai/schedule-adjust`（多日≤7、按日并行、`leave` 整人移出、去 20 条上限/MAX_CHANGES/必排守卫），不再只走 `ai/review`。
- **现状核实**：`schedule-drafts` 1 条 `SC-DRAFT-20261215-01`（planDates 11-27~29、`status=approved`、`published` by 计划员/byCode 空，events 3 条：submitted/approved/published at 16:51:02/05/08Z）；`schedulePlanRelease` 3 行（11-27/28/29：1981/1445/1376），`schedulePlanReleaseArchive` 0；`schedulePlanDay` 7 行未改。
- **不得记已完成**：`publish` 是 `records_data kind=schedulePlanRelease` 快照，仅被排程台 `schedule-plan` 与 `ai/schedule-adjust` 优先读作基线；专题 N14 状态机 `draft→reviewing→approved→dispatched` 未走到 dispatched，`dispatch_order`/`dispatch_item`/`dispatch_event`/`schedule_assignment*`/`schedule_booking_disposition` 仍全 0。本文 §⑤步骤 2/3（上游打通后启用冻结/仿真、approved 后交 PLN-03 派工）仍是待实施方案；发布机制另有审核缺陷待修（发布后可退回 draft/可删、重复发布无幂等、操作人 fallback 计划员），★最佳=先止血再接通 dispatched+派工任务，待用户拍板（01:00 审核报告 P0-1/P0-2/P0-3）。

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：排程冻结输入→仿真（AI 仅候选）→人工审核→发布，草案按 draft→reviewing→approved→dispatched 流转。
- **为什么这样设计**：AI 不得直接下发；模拟不占实物；approved 后须经 dispatched 才生成派工与资源/材料预留；正式工单不被草案直接改写（06 §3、03 §3）。
- **对业务的强化与提升**：排程可仿真、可回退、审批留痕；未来多日排期与基线/发布快照可分别查看（11-27~29 release 1,981/1,445/1,376）。
- **边界与约束**：`publish` 写 `schedulePlanRelease` 快照不等于状态链终点（下游 dispatch/schedule_assignment 仍 0）；操作人必须由服务端登录身份确定。
- **旧系统痛点 → 本设计回应**：scheduleDraft 1 approved+published 但 dispatch_*/schedule_assignment* 0、publish 不进状态链（P0）；新设计冻结/派工/调整扣状态机 next-state、publish 并入 approved→dispatched。
- **设计依据**：`06-计划排程生产执行与车间岗位.md` §3；`03-端到端业务链与统一动作契约.md` §2/§3；审核报告 `00-审核维护-技术方案-20261216.md`。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`schedule-board` 442 块（11-26）；`schedule-plan` 11-27~12-03 已读（11-27~29 release，11-30 基线 980）；`scheduleDraft` 1 条（events 3、by 计划员、byCode 空）；`dispatch_order/item/event`、`schedule_assignment*` 全 0。
- **审查结论与补强**：步骤 2/3 不得记完成；补 P0 缺陷：`publish` 未走 `approved→dispatched`、已发布草案仍可 `/status` 退回/删除、操作人 fallback「计划员」且 byCode 空。★最佳：发布并入 dispatched 同事务生成派工；已发布锁定；服务端身份。
- **Q0 建议 ★最佳复核**：D-21 修订（★A 补强：AI 仅候选，必须 review→approved 才进 dispatch；approved 后由服务端同事务写 dispatch_*/schedule_assignment*，AI 不绕审核）；D-20 修订：publish 并入 approved→dispatched 状态链、已发布锁定禁退回/删除、审批人取服务端会话（见审核报告 P0-1/P0-2/P0-3）。
## 2026-12-16 02:05 实测补录（正文「草案 0 条」口径更正）

> 本轮逐端点比对 51 处 `total` 声明，发现本文正文 §①/②/④/⑤/⑦ 仍沿用 12-15 时点「schedule-drafts total=0」，与 12-16 实际不符，已就地改正并补录实测：

```text
$ curl -s "http://localhost:8080/api/tnet/page/schedule-drafts" | python3 -m json.tool
items[0].id            = SC-DRAFT-20261215-01
items[0].status        = approved
items[0].planDates     = ["2026-11-27","2026-11-28","2026-11-29"]
items[0].events        = 3（submitted / approved / published，by 计划员，byCode ""）
items[0].published.by  = 计划员    published.at = 2026-12-15T16:51:08.994Z
total                  = 1

$ /Users/ddt/pgenv18/bin/psql "postgres://mrpmes@127.0.0.1:5432/mes_shard_01" -Atc "select key, doc->>'status', doc->'published'->>'by', doc->'published'->>'byCode' from records_data where kind='scheduleDraft'"
SC-DRAFT-20261215-01|approved|计划员|
```

- 状态口径：草案 1 条为 `approved+published`，但 `publish` 只写 `records_data kind=schedulePlanRelease` 快照（11-27/28/29：1,981/1,445/1,376），未走 `approved→dispatched`；`dispatch_order/dispatch_item/schedule_assignment*` 仍全 0，故「状态链断」定性不变。
- 其余 50 处端点 `total` 声明（accounts 200、correction-journey 4,778、inventory-lots 6,413、invoiceHistory 10,174、messageCenter 16,325、tooling 6,212、tooling-design-life 6,329 等）实测一致。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 25px / 字号 28px / 行高 1.6；surface 5 块、说明 1 处、无 fetch。
  - B 子模块缺失/办理断点：断点：PLN-01 未发布来源 → N13 未接收 → N14 本单与工序/开工准备不可用；只能使用排程台看板与 AI 场景排程。（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：有页签/步骤块但无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：前置 PLN-01 需求齐套与生产来源（N12）/ PLN-02 生产单排程接收（N13）；后置 PLN-03 派工分解与资源材料承诺；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：保留排程台紧凑基线；本页补「来源接收 → 本单工序 → 冻结仿真 → 排程草案」节点条；冻结/仿真表与端点补齐；把说明移入侧栏抽屉。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 2 批已出）**：`04-执行记录/线框图-N14-冻结仿真与排程-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

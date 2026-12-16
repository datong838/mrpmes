task: N13
# PLN-02 生产单排程接收 研究报告

> 【2026-12-16 01:35 审核维护】本文 §①–§⑦ 与证据块是 2026-12-15 研究时点记录；12-15~16 排程台迭代后的现状、方案修订与只读证据见文末「2026-12-16 审核维护」及 `00-审核维护-技术方案-20261216.md`（本轮只改文档，未改代码/未写库）。

- 检查项：N13（菜单04·计划与排程 第2步；来源：§7.1）
- 左侧菜单：4. 计划与排程（路由：`production-plan-intake`；页面 `/page/production-plan-intake` → `ProductionPlanIntakeWorkspace`，`planning=false`）
- 页段：PLN-02 ｜ 顶部业务链归属：main/planning（PLN-02「冻结仿真与排程发布」）
- 前置节点 / 后置节点：前置 PLN-01 需求齐套与生产来源（N12）；后置 PLN-02 冻结仿真与排程（`#planning`，N14）、PLN-03 派工
- 检查日期：2026-12-15
- 开工前预判备案：办理/表单型（沿生产来源发布回执接收生产单/工序）+ 台账/看板型（排程台数据仅 planning=true 时展示）；重点查已发布来源是否存在、接收数据源、调度台真数据、schedule_drafts

## 0. 形态判定
- 形态：办理/表单型（按生产来源发布回执接收生产单与工序）
- 判断依据：页面围绕「本批原发布回执 → 生产单来源行/工序明细」接收核对，不是独立台账页；排程台（看板）只在 `planning=true` 的 `#planning` 入口出现。

## ① 有没有数据表/数据
- 结论：**排程台/工时/工单底数真实；可接收的「已发布生产来源」为 0（来源追溯 0、工单全 draft），排程草案 12-15 时点 0、12-16 实测 1 条（SC-DRAFT-20261215-01 approved+published）**。
- 实查证据（E1–E4）：
  - `GET /api/tnet/page/schedule-board` 实返 summary：blocks **442**、employees **97**、teams **9**、orders **54**、withTime 394；date 2026-11-26；note 说明工时起点取自 `labor_entry` 真实时刻、班组取班组主数据 9 条。
  - `GET /api/tnet/page/schedule-drafts` 12-15 研究时点实返 `{items:[],total:0,source:"server"}` note「排程草案（本系统新实体）…」；**12-16 实测 total=1**（`SC-DRAFT-20261215-01` approved+published，见文末更新与补录）。
  - DB：`schedule_assignment` 0、`schedule_booking_disposition` 0、`labor_entry` **455,534**、`production_order` **39,035**（N12 已核全 draft、`production_source_origin` 0）；老库 kind `legacy.full.scheduleTotalInfo` 2,901、`legacy.full.scbzSchedule` 9。
  - 生产来源发布快照：`useWorkspaceSnapshot('pln01-production-sources-v1')` 无已发布记录 → `readProductionPlanIntake` 返回 `{status:'missing'}`；页面显示「本批没有可接收的已发布生产单（现有数据 39,035 张全为 draft、来源追溯 0 条），因此没有工序可列」。

## ② 页面是否符合该形态
- 页面真实调用（源码 E5）：`useScheduleBoardData()` → `GET /api/tnet/page/schedule-board`（真数据：9 班组/97 员工/442 块/54 单，供摘要与 `#planning` 排程台）；`readProductionPlanIntake(productionSource)` 读本地 `useWorkspaceSnapshot('pln01-production-sources-v1')`；`dispatchExamples` 来自 `dispatchFixtures`（已确认完整空集，rows 为 []）；无写接口。
- 是否符合：**缺源状态处理正确，但接收数据源只有本地快照**——页面在 `read.status==='missing'` 时显示「生产工序案例」空表（dispatchExamples.assignments.rows=[]）与状态提示「本批还没有已发布的生产来源」；无 `confirmed` 分支可进入，因为 PLN-01 没有发布记录（N12：来源 0、工单 draft）。
- 页面自述「沿本批原发布回执核对生产单、来源分量和排程未齐条件」「本页不会自行生成生产单」。

## ③ 前序→本节点状态衔接
- 上一节点：PLN-01 需求齐套与生产来源（N12：production_order 39,035 全 draft、production_source_origin 0、bomMissing 39,035；页面草稿本地不落库）。
- 应读到的前序结束态：PLN-01 整单发布回执（`productionOrderId`/`receiptId`/来源行）。
- 实际：`readProductionPlanIntake` 要求 `source.released` + `receipt` + `sourceMappings` 等齐全才 `confirmed`；当前本地快照无发布记录 → `missing`；后端也无发布记录表可读。
- 断点：PLN-01 来源未发布/未落库 → 本页无生产单可接收，后续工序 0。

## ④ 本节点→后节点结束态
- 下一节点：PLN-02 冻结仿真与排程（`/page/planning`，N14）、PLN-03 派工分解（N15）。
- 应产出的可移交结束态：已接收生产单的工序清单（顺序/计划数量/前序工序）、接收确认与原发布回执绑定、进入排程的工单/工序上下文。
- 现在是否有可读结束态：**无**——read.status=missing、无可接收工序；`schedule_assignment` 0；`schedule_drafts` 12-15 时点 0、12-16 实测 1 条 approved+published（未 dispatched）。
- 可读现状：排程台真数据（442 块/97 员工/9 班组/54 单）与 `labor_entry` 455,534 行可读，但只用于排程视图，不构成已接收生产单。

## ⑤ 定性 + 方案
- 定性：**状态链断**（上游 PLN-01 未发布生产来源/未落库，导致本页无已发布生产单可接收；排程台真数据在，但接收链断）。
- 方案：
  1. 保留 `schedule-board` 真数据（442 块 / 97 员工 / 9 班组 / 54 单）与 `schedule-drafts` 空态提示；本页 `missing` 状态空表继续如实展示，不造生产单（验证：E1/E2、dispatchFixtures rows=[]）。
  2. 打通 PLN-01 发布：按 N12 方案建立 `production_source_origin` + 来源草稿/独立批准/整单发布落库，产出真实 `productionOrderId/receiptId/sourceMappings`，本页 `readProductionPlanIntake` 才能 confirmed（依赖 N12；验证：sourceOrigins>0、read.status=confirmed、工序可列）。
  3. 排程草案已建真实体 `schedule-drafts`（12-15 时点 0 条，12-16 实测 1 条 approved+published）→ 等接收工序后按冻结/仿真/审核/发布生成并走 dispatched 派工（验证：schedule_drafts total>0、schedule_assignment 有记录）。
  4. 本阶段只写方案，不改代码不写库。
- 待用户决策（汇总至 `Q0-待用户决策.md`）：生产单接收后是否必须人工确认接收（接收动作/岗位）；排程日期口径（当前 schedule-board date 2026-11-26 为 labor_entry 最近有记录日，是否按业务日）；schedule_drafts 从 draft→reviewing→approved→dispatched 的审批链岗位/时限。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是**。接收必须沿原发布回执核对生产单、来源分量与排程未齐条件；页面文案「冻结、仿真、独立审核、释放共用原账本」「后继排程岗须重新收集当前完整依据」；当前服务端无接收/发布记录，协同无从发生。
- Q2 若需要，协同怎么建模：发起=生产来源发布岗（PLN-01 整单发布）；承接=计划排程岗（本页接收生产单/工序）；前置=原发布回执 + 来源行映射 + 生产单/工序完整；时限=**无真源不编**；证据=发布回执 receiptId、来源行/工序明细、接收确认；关闭=确认接收并进入排程（冻结/仿真/审核/发布）。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本页是 PLN-01→PLN-02 的「交接」接收点，产出「待办」为待接收生产单/待排工序；当前数据链断无待办；页面无消息调用；边界：待办=待接收/待排工序，协同=冻结仿真独立审核，交接=回执核对，消息=提醒。
- Q4 与腾讯 IM 群关系：本页无 IM 群调用；缺源/排程异常是否推计划/销售群待 Q4 统一设计并写 Q0。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**——应有待接收生产单的工序/来源行列表（顺序/计划数量/前序工序/计划时间/资源）。`#planning` 另有排程台看板（班组/员工/442 块）。
- 实际是否有数据列表：**接收列表为空（缺源）；排程台真实数据可读**——本页 missing 状态「生产工序案例」表 rows=0（dispatchFixtures 空集）；`schedule-board` 真返 442 块/97 员工/9 班组/54 单（供排程视图）；`schedule-drafts` 12-16 实测 1 条（12-15 时点 0 条）。
- 列表入口/位置：`ProductionPlanIntakeWorkspace` 「生产工序案例」空表 + 状态提示（missing）；`#planning` 入口的「排程台 / 本单与工序 / 开工准备」三 tab（N14 详见）；页面返回生产来源按钮 `#production-sources`。
- 数据来源端点：`GET /api/tnet/page/schedule-board`（排程台真数据，useScheduleBoardData.ts:86）、`GET /api/tnet/page/schedule-drafts`（排程草案新实体，12-16 实测 1 条；12-15 时点 0 条）；`readProductionPlanIntake` 读本地 `useWorkspaceSnapshot('pln01-production-sources-v1')`，无对应后端读取端点。
- 真实数据探查：schedule-board summary blocks 442 / employees 97 / teams 9 / orders 54 / withTime 394；schedule-drafts total 1 source server（12-16 实测）；DB schedule_assignment 0、schedule_booking_disposition 0、labor_entry 455,534、production_order 39,035。
- 是否有行内点选/详情入口：**有结构无数据**——生产工序案例表/右侧工序详情组件在（计划数量/计划时间/计划资源），当前 rows=[] 无行可点；`#planning` 的排程台有可点看板（N14）。
- 若「应有而无」或「有端面无数据」：**已发布生产单/可接收工序应有而无**；断点=PLN-01 来源 0/工单全 draft/无发布回执、本地 pln01 快照无 released → read.status=missing；方案见 §⑤ 第 2/3 步（只写文档，不改代码）。

## 证据
```text
$ grep -n "/page/production-plan-intake" -A 3 client/renderer/src/routes/domains.tsx | head -5
738:    path: '/page/production-plan-intake',
739-    title: '生产单排程接收',
740:    render: () => <ProductionPlanIntakeWorkspace />,

$ curl -s "http://localhost:8080/api/tnet/page/schedule-board" | python3 -c ...
summary {'blocks': 442, 'employees': 97, 'teams': 9, 'orders': 54, 'withTime': 394}
date 2026-11-26
note 工时起点取自工时记录的真实时刻（96.7% 带具体时分）；班组取自班组主数据 9 条；计划数量取自工序任务；订单号取生产单。工序名多数为迁移锚点，故不展示——不编造。块时长按同员工相邻记录间隔推算，当日末条无后继记录时为「—」。

$ curl -s "http://localhost:8080/api/tnet/page/schedule-drafts"
{"items":[],"total":0,"source":"server","note":"排程草案（本系统新实体）。采纳只写草案，不派工、不改正式工单；生成派工任务要状态到 approved 后另行办理。"}

$ /Users/ddt/pgenv18/bin/psql "postgres://mrpmes@127.0.0.1:5432/mes_shard_01" -Atc "select 'schedule_assignment',count(*) from schedule_assignment union all select 'schedule_booking_disposition',count(*) from schedule_booking_disposition union all select 'labor_entry',count(*) from labor_entry union all select 'production_order',count(*) from production_order"
schedule_assignment|0
schedule_booking_disposition|0
labor_entry|455534
production_order|39035

$ psql ... "select kind,count(*) from records_data where kind in ('legacy.full.scheduleTotalInfo','legacy.full.scbzSchedule') group by 1"
legacy.full.scheduleTotalInfo|2901
legacy.full.scbzSchedule|9

$ grep -rn "api/tnet\|fetch(" client/renderer/src/pages/d/productionSourcesVisual/ProductionPlanIntakeWorkspace.tsx
（页面本身无 fetch；通过 useScheduleBoardData → /api/tnet/page/schedule-board，dispatchExamples 来自 dispatchFixtures 空集）
$ head -12 client/renderer/src/pages/d/dispatchCommitmentsVisual/dispatchFixtures.ts
// 2026-12-11 Q75：... 真库实测 ... 全部 0 行 ... 每组集合都是已确认的完整空集；页面据 collectionState 显示空集，不编造行。
```

## 2026-12-16 01:10 状态更新（按当日最新修改复核）

- 排程台/排程草案侧已落地（`补充检查-链路顺序与排程台-20261215/链路顺序与排程台检查.md` §3.5-43~47）：
  - `schedule-drafts` 不再为 0：现存 1 条 `SC-DRAFT-20261215-01`（`planDates=[2026-11-27,2026-11-28,2026-11-29]`、`status=approved`、已发布正式排期，发布人「计划员」/byCode 空，属演练留痕）。
  - 新增 `POST page/schedule-drafts/{}/publish`：按日写 `records_data kind=schedulePlanRelease`（现 11-27/28/29 三行，1981/1445/1376 条），草案记 `published/events`；正式排期读取优先于基线 `schedulePlanDay`。
  - 排期池改正向三段（`schedule-pool`）：1,280 行 / 618 单 / 15 客户编码（按公司名合并 14 家）/ 余量 270,283（约 874,233 支；A 6 + B 1,274；窗口 2026-09-27~base 2026-11-26；C 未进车间改码 B，已产未发过滤）。
- 仍未通：本页 `readProductionPlanIntake` 仍 missing（`production_source_origin=0`、工单 39,035 全 draft）；`schedule_assignment` / `dispatch_*` 仍 0。定性「状态链断」对接收→派工段仍成立，排程草案/正式排期段已起步。


## 2026-12-16 01:35 审核维护修订（对 01:10 状态更新的核实与补正）

- **口径更正（已改）**：01:10 写「排期池 1,280 行/618 单/14 客户/余量 270,283」。实测 `GET page/schedule-pool?page=1&pageSize=5000`：`summary={lines:1280, orders:618, customers:15, remainQty:270283, remainPieces:874233, segments:{a:6,b:1274,c:0}, window:{from:"2026-09-27", base:"2026-11-26"}}`；`customers` 数组 15 项（按 `khdm` 编码），`items` 去重客户名 14 个（昆山皇田两码 `01`/`HTWW` 同名）。正确口径：**15 客户编码（按公司名合并 14 家）**。
- **方案缺口（§⑤步骤 2 不成立处）**：`readProductionPlanIntake(source)` 的 `source` 来自 `useWorkspaceSnapshot('pln01-production-sources-v1')`（`ProductionPlanIntakeWorkspace.tsx:28`；`WorkspaceSession.ts` 的 `sessionMap` 为前端会话内存），`client/renderer/src` 10 处引用、`cloud/server/src` 0 处，无服务端读写端点。**仅把来源落库，本页不会 confirmed**。修订为两步：2a 服务端落 `production_source_origin` + 草稿/独立批准/整单发布（原步骤 2）；2b 新增/复用发布结果读取端点/服务端快照，并把本页从本地 reducer 改为从服务端读取；验收加「新会话/无本地快照时 `read.status=confirmed`」。
- **状态口径**：正文 §①–§⑦ 是 12-15 研究时点（当时 `schedule-drafts total=0`）；现状见文末 01:10 更新（已按上文更正客户数）与 `00-审核维护-技术方案-20261216.md`。`publish` 仅写 `records_data kind=schedulePlanRelease` 快照，未走专题 N14/N15 的 `approved→dispatched`；`dispatch_order`/`dispatch_item`/`schedule_assignment` 仍 0（01:00 审核报告 P0-1），不得据此认定「排程→派工」状态链已通。

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：接收已发布生产单与工序，沿原发布回执核对来源分量后进入排程（PLN-01→PLN-02 交接点）。
- **为什么这样设计**：接收必须核对发布回执与来源映射；缺源显性阻断（missing）而不是造单；草案状态机 draft→reviewing→approved→dispatched（03 U3/U4、Q0 D-20）。
- **对业务的强化与提升**：排程对象有可核来源；缺源原因可追；不会把未发布来源当已接收。
- **边界与约束**：读取链路必须是服务端可取（当前读前端会话快照 `pln01-production-sources-v1`）；不得造生产单。
- **旧系统痛点 → 本设计回应**：readProductionPlanIntake 仍 missing（前端内存快照、cloud 0 处）、scheduleDraft 1 但下游 dispatch_* 0；新设计 2a 服务端落库 + 2b 服务端可读快照替换前端 reducer，发布才 confirmed。
- **设计依据**：`06-计划排程生产执行与车间岗位.md` §3；`03-端到端业务链与统一动作契约.md` §2/U3。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`readProductionPlanIntake` 仍 `missing`（读 `WorkspaceSession` 内存快照，client 10 处/cloud 0 处）；`scheduleDraft` 1 条（approved+published）、`schedulePlanRelease` 3 行；下游 `dispatch_*` 仍 0。
- **审查结论与补强**：修订：步骤 2 拆 **2a** 服务端建 `production_source_origin`+来源草稿/独立批准/整单发布落库，**2b** 新增服务端读取端点或服务端快照接口替换前端本地 reducer（只落库不会 confirmed）；步骤 3「草案 0 条」已过时（现有 1 条 approved）。
- **Q0 建议 ★最佳复核**：D-19 维持 ★A（接收设计划岗确认并记时间/人，排程日不默认今天须显式选、接收人取服务端会话；另见 N13 修订 2a/2b 服务端落库+可读快照）；D-20 修订：沿用状态机的同时须叠加 P0 修复——publish 并入 approved→dispatched、已发布锁定禁退回/删除、审批人取服务端会话（见审核报告 P0-1/P0-2/P0-3）。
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
  - B 子模块缺失/办理断点：断点：PLN-01 来源未发布/未落库 → 本页无生产单可接收，后续工序 0。（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：有页签/步骤块但无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：前置 PLN-01 需求齐套与生产来源（N12）；后置 PLN-02 冻结仿真与排程（#planning，N14）、PLN-03 派工；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：与 N14 共用页面；顶部加「PLN-01 发布来源 → PLN-02 接收 → 排程草案」节点条；接收表/端点补齐；页签+说明压缩，空态写明上游缺什么。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 2 批已出）**：`04-执行记录/线框图-N13-生产单排程接收-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

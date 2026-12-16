task: N63
# MGT-02 跨部门决策与改进闭环 研究报告

- 检查项：N63（菜单17 / 来源：§7.1 菜单17·报表与经营）
- 左侧菜单：菜单17 · 报表与经营（路由：`improvement-cases`）
- 页段：MGT-02 ｜ 顶部业务链归属：improvement（improvement 链为 MGT-01 → MGT-03 → MGT-02）
- 前置节点 / 后置节点：链上前序 MGT-01 经营指标与风险解释（N62 `management-overview`）、MGT-03 价格敞口套保与资金计划（N64 `price-risk-plan`）；菜单前序 N62；后置菜单卡 N64 MGT-03 价格敞口套保与资金计划
- 检查日期：2026-12-15
- 形态预判（开工备案）：偏「协同/待办型（改进事项办理骨架）」；准备只读查 `/page/improvement-cases` 路由渲染、`improvement-summary` 真口径、`improvement_*` 九表与 `transport_trip` 行数、`caseFixtures`/`caseModel` 样例现状（是否已下架）、`improvement-journey` 骨架端点；1 张卡、一次只读探针、1 份报告。

## 0. 形态判定
- 形态：协同/待办型（兼办理/表单型）
- 判断依据：本节点是经营管理的「跨部门改进事项」页——一项改进一个稳定任务，沿 6 页签（固定计划 / 责任接收 / 措施与证据 / 独立验证 / 关闭与新周期 / 结果与历史）办理：协调岗定计划→指定员工本人接受/拒绝责任→负责人提交措施与领域原结果→独立验证→获准关闭/取消/重开；含 15 个办理动作与 6 条例外，是典型跨部门多岗协同待办。

## ① 有没有数据表/数据
- 结论：有 9 张改进表与 `transport_trip` 表，**全 0 行**；老库无改进类 kind；岗位主档无「改进/验证」字面岗位（`position` 81 条：含「改进」0、「验证」0）。
- 实查证据：E1、E2、E3（见 `## 证据`）：
  - 真实表名（`information_schema` 确认）：`improvement_event`、`improvement_task`、`improvement_plan_revision`、`improvement_measure`、`improvement_measure_result`、`improvement_assignment`、`improvement_verification`、`improvement_metric_comparison`、`improvement_domain_result_link`（九表）、`transport_trip`；`records_data` kind `improvementJourney`。
  - 行数 / 样本（E1/E2）：九表合计 `0/0/0/0/0/0/0/0/0`（events/tasks/planRevisions/measures/measureResults/assignments/verifications/metricComparisons/domainLinks 全 0）；`transport_trip` **0**；`records_data kind=improvementJourney` **0 行**；`position` 81 条中 `name like '%改进%'` 0、`like '%验证%'` 0。
  - `GET page/improvement-summary` 实返（E3）：`summary` events 0 / tasks 0 / planRevisions 0 / measures 0 / measureResults 0 / assignments 0 / verifications 0 / metricComparisons 0 / domainLinks 0 / transportTrips 0；`note` 自述「improvement 九张表在现有都没有记录；车次台账 transport_trip 也是 0 行。本页的立案、计划、责任接收、措施、验证与关闭只在本页草稿推进，不落库」。

## ② 页面是否符合该形态
- 页面实际调用的端点：`ImprovementCasesWorkspace` 通过 `useImprovementSummary` 调 `GET /api/tnet/page/improvement-summary`（唯一真请求，1 处 fetch）；`ImpRealSummary` 展示真口径一句话（九表 0 + 车次 0），并注明「本页只保留办理骨架，不预置事项编号与责任人」。
- 是否符合：**部分符合（有端面错位）**：页面已按 H3（2026-12-12）**下架原六条预置案例**——`caseFixtures.ts` 的 `initialCases()` 返回 `{}`、`CASE_OPTIONS` 空、`initialState().selected` 为空、`APPROVALS` 四类批准全空；无对象时显示「暂无改进事项」空态面板（原文：九表与 `transport_trip` 都是 0 行，原六条本地样例已下架，没有可办对象时不上屏、不生成空对象）；15 个办理动作骨架仍在（`caseModel.ts` COMMANDS/LABELS 各 15 条：登记改进事项 / 保存完整计划草稿 / 修订完整草稿 / 发布已批准计划 / 提出责任邀约 / 本人接受责任 / 本人拒绝邀约 / 提交措施实际结果 / 关联已发生原结果 / 记录同口径对比 / 提交独立验证 / 记录独立验证 / 关闭改进事项 / 取消并移交义务 / 重开新周期），`caseModelEmpty.test.ts` 断言无对象时 15 动作均给明确提示且不生成对象；空态时动作不上屏。
- 若「无数据」：为什么没数据（链路）：页面 → `improvement-summary` 逐表 count → `improvement_*` 九表全 0；本页事项来源 `transport_trip` 0 行（第一条事项须由后端在有真实异常来源时建单返回事项号，页面不自己编号）；岗位主档 `position` 81 条无「改进协调岗/独立验证岗」字面岗位，`ACTORS` 的 employee 一律为空串（不造人，依赖「本人」的动作在无实际任命时如实阻断）；另存在骨架写端点 `GET/POST page/improvement-journey` + `POST page/improvement-journey/follow-up`（p3-skeleton 通用 CRUD，kind `improvementJourney`，现 total 0，页面未接）；`DUE=''` 期限不再预填（真库无期限来源）。

## ③ 前序→本节点状态衔接
- 上一节点：链上前序 MGT-01 经营指标与风险解释（N62）；本域（improvement 链）顺序为 MGT-01 → MGT-03 → MGT-02（本节点是链末）。
- 上一节点结束态（状态字段/关联 id）：9 项指标真值（known 3 / zero 5 / unknown 1）、`improvement_metric_comparison` 0 行、`reportCatalog` 22 条、无写动作；更上游 N61 更正/恢复 14 表 0、N60 规则绑定 0、N59 终端 6 表 0、N58 导入模板 0、N57 质量前置 0、N56 规则草稿 0。
- 本节点能否读到：**能读到九表 0 + 车次 0 的真口径**；读不到任何改进事件/事项/措施/责任/验证（全 0），也读不到改进事项的异常来源（`transport_trip` 0、无领域异常单据）；证据 E1/E3/E4。

## ④ 本节点→后节点结束态
- 下一节点：菜单下一卡 N64 MGT-03 价格敞口套保与资金计划（`price-risk-plan`）；improvement 链上本节点为尾。
- 本节点办完应产出的可移交状态：改进事件/事项（`improvement_event` / `improvement_task`）、计划修订（`improvement_plan_revision`，含目标/边界/判定标准/三类措施/期限）、责任接收（`improvement_assignment`，本人接受/拒绝）、措施与结果（`improvement_measure` / `improvement_measure_result` / `improvement_domain_result_link` / `improvement_metric_comparison`）、独立验证（`improvement_verification`）、关闭/取消/重开状态与批准原件回执。
- 现在是否有可读结束态：**无**——九表全 0、`transport_trip` 0、`improvementJourney` kind 0、无写端点被本页调用；页面无任何可选事项槽位；证据 E1/E3/E5。

## ⑤ 定性 + 方案
- 定性：**状态链断**（亦有真无源：本页事项来源 `transport_trip` 0 行、九表全 0，已如实空态、不再预置案例）
- 方案：
  1. **保持空态与骨架**：保留 `improvement-summary` 真口径与「暂无改进事项」空态；不下架 15 动作骨架与 6 页签；不预置事项编号/责任人/期限（`DUE=''`、`ACTORS.employee=''` 保持）。
  2. **先建事项来源**：第一条改进事项须由后端在真实异常来源存在时建单（`improvement_event` + `improvement_task`）；来源候选真实存在但未接的为 `transport_trip`（0）、MGT-01 指标的 5 zero/1 unknown、N61 `correction-journey` 4,778 条差异等——由业务确定「哪些异常触发改进立案」。
  3. **按 6 页签 / 15 动作建写端点**：register / createPlanDraft / revisePlanDraft / publishPlan（须独立批准原件）/ offerResponsibility / accept|declineResponsibility（本人）/ submitMeasureResult / linkDomainResult（须关联已发生原结果）/ recordMetricComparison（同口径前后样本）/ submitForVerification / verify（独立验证人≠负责人）/ close / cancel（移交未完义务）/ reopen（新周期）。每步带幂等键、原请求号、版本 CAS 与回执；或先接 p3-skeleton `improvement-journey` 最小 CRUD 骨架（open→in_progress→closed）再升级为 9 表正式链。
  4. **四类独立批准**：publish / close / cancel / reopen 须独立批准原件，不得用本地摘要自签（页面 `APPROVALS` 已清空）；独立批准人与岗位联动 N55 权限链（`access_role_assignment` 0）；独立验证人须与负责人不同自然人。
  5. **岗位任命**：`position` 81 条无「改进/验证」字面岗位（page 注释引真库核查：ROLE-25 映射总经理/董事长、ROLE-11 映射质量工程师），谁负责某条改进属组织任命，不由页面自动指派；需业务指定任命或新建岗位。
  6. **验证**：写一条 `improvement_event`/`improvement_task` → `improvement-summary.events/tasks` 由 0 变 1；页面事项槽位出现 1 项；研究阶段只写文档。成本：先接 `improvement-journey` 骨架 CRUD ≈ 0.5 人日；按 9 表 + 15 动作全量建写端点与独立批准链 ≈ 3–5 人日（另立卡）。
- 待用户决策：D-70（已同步登记 `Q0-待用户决策.md`）：改进事项的真实异常来源是什么（`transport_trip` 0 / MGT-01 异常读数 / N61 差异 / 质量客诉等其他）；`improvementJourney` 骨架 kind vs 9 张 improvement 表主从；15 动作哪些先落写端点与岗位/时限；四类独立批准（publish/close/cancel/reopen）原件来源与独立性校验；「改进协调岗 / 独立验证岗」是否新设岗位或指定任命（`position` 81 无字面岗位、ACTORS employee 空）；期限来源（当前 `DUE=''`）；`/page/improvement-cases` 与 `improvement-journey` 页/端点关系。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是**。依据：本页本身就是跨部门改进闭环——职责链为「协调人固定范围与完整计划 → 指定员工本人决定接责 → 负责人提交措施与准确既有领域原件 → 独立员工验证完整输入 → 获准关闭；复发有据新周期」；例外区写明「措施完成≠独立验证」「关闭≠成功」「查阅≠批准」「摘要岗不默认看明细」「邀约不是接责，本人决定后才切换」；9 表全 0、无事项来源，单表无法表达多岗独立批准与本人决定；第一条事项须由后端在真实异常来源出现时建单。
- Q2 若需要，协同怎么建模：发起＝改进协调岗（登记事项、编制完整计划：目标/边界/判定标准/三类措施/期限，先草稿后独立批准发布）；承接＝指定员工本人（接受或拒绝责任邀约，交接期间旧责任保持、接收才切换）、负责人（提交措施实际结果/关联领域原结果/记录同口径指标）、独立验证人（≠负责人，核全部必需结果）；前置＝真实异常来源与稳定任务、原领域事实已发生、独立批准原件匹配、同口径指标样本完整；时限＝**无真源不编（`DUE=''` 不预填，待用户决策 D-70）**；证据＝完整计划与独立批准、本人接责记录、措施实际结果、领域原结果链接、同口径指标对比、独立验证结论、原请求号回执；关闭＝close/cancel/reopen 各需独立批准；关闭只关本改进事项，未完义务移交车次管理岗，不代表库存/运费/付款完成。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本节点即待办型页面（`ImpcTodo` 待办列表当前 0 项）；交接=协调岗→负责人（邀约/接责）、负责人→独立验证人、取消时→车次管理岗移交未完义务；消息只作通知，不得以消息替代独立批准/验证；「汇总不越权」「缺项不补零」「关闭≠成功」边界保持。
- Q4 与腾讯 IM 群关系：**可推部门群**（经营管理/跨部门改进群）：事项立案、责任邀约待本人答复、措施申报待验证、独立验证结论、关闭/重开可推群知会；本人接责/独立验证须留原回执且不得群里一句话替代；当前页面未接 IM 端点（无相关路由），如需推送需单独立项）。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**——协同/待办型：应有待办改进事项列表（编号/措施数量/期限/责任岗）、措施与证据清单、验证与历史记录、事项来源（车次异常）列表。
- 实际是否有数据列表：**无真实列表**——`improvement_*` 九表 0，`transport_trip` 0；`CASE_OPTIONS` 空、`initialState().cases` 空（原六条案例已下架）；`ImpcTodo` 渲染 0 项，事项选择框无可选槽位；`ImpRealSummary` 仅一句真口径文本（九表 0 + 车次 0）。
- 列表入口/位置：`ImpRealSummary`（真口径文本）；`ImpcTodo`（待办改进事项，0 项）；6 页签 TABS（固定计划/责任接收/措施与证据/独立验证/关闭与新周期/结果与历史）；例外区 `ImpcExceptions` 6 条；空态面板「暂无改进事项」。
- 数据来源端点：`GET /api/tnet/page/improvement-summary`（页面实际调用，唯一真请求）；未接：`GET/POST /api/tnet/page/improvement-journey`、`POST /api/tnet/page/improvement-journey/follow-up`（p3-skeleton 骨架，kind `improvementJourney`，total 0）。
- 真实数据探查（E1/E2/E3）：improvement 九表 `0/0/0/0/0/0/0/0/0`；`transport_trip` 0；`records_data kind=improvementJourney` 0；`position` 81（含「改进」0 / 含「验证」0）；`legacy.full.pubJobStation` 39（N62 已记，均为班组岗）。
- 是否有行内点选/详情入口：**无真实对象可点选**（6 页签与 `detail` 弹层代码仍在，但 `visibleCase` 无对象；`open` 只对已有 case 生效）。
- 若「应有而无」或「有端面无数据」：为什么没数据——九表 0 + 车次台账 0 + 无改进事件来源 + 岗位无任命；页面按 B 类「骨架留、数据区空态、服务照常调用」如实展示。缺口方案（只写文档）：①后端在真实异常来源出现时建单（improvement_event/task）；②按 6 页签 15 动作建写端点或先接 improvement-journey 骨架；③四类独立批准与独立验证人机制落实；④岗位任命由业务指定；⑤期限来源业务定。

## 证据
```text
$ sed -n '953,956p' client/renderer/src/routes/domains.tsx
    path: '/page/improvement-cases',
    title: '跨部门决策与改进闭环',
    render: () => <ImprovementCasesWorkspace />,
$ grep -rn "fetch(\|api/tnet" client/renderer/src/pages/d/improvementCasesVisual | cut -c1-160
client/renderer/src/pages/d/improvementCasesVisual/useImprovementSummary.ts:46:    fetch('/api/tnet/page/improvement-summary', { headers: { Accept: 'application/json' } })
$ curl -s -m 8 "http://localhost:8080/api/tnet/page/improvement-summary"
{"summary":{"events":0,"tasks":0,"planRevisions":0,"measures":0,"measureResults":0,"assignments":0,"verifications":0,"metricComparisons":0,"domainLinks":0,"transportTrips":0},"note":"改进事件 0、事项 0、计划修订 0、措施 0、措施结果 0、责任接收 0、验证 0、指标对比 0、领域结果关联 0 —— improvement 九张表在现有都没有记录；车次台账 transport_trip 也是 0 行。本页的立案、计划、责任接收、措施、验证与关闭只在本页草稿推进，不落库。"}
$ psql "postgres://mrpmes@127.0.0.1:5432/mes_shard_01" -Atc "select (select count(*) from improvement_event)||'/'||(select count(*) from improvement_task)||'/'||(select count(*) from improvement_plan_revision)||'/'||(select count(*) from improvement_measure)||'/'||(select count(*) from improvement_measure_result)||'/'||(select count(*) from improvement_assignment)||'/'||(select count(*) from improvement_verification)||'/'||(select count(*) from improvement_metric_comparison)||'/'||(select count(*) from improvement_domain_result_link)"
0/0/0/0/0/0/0/0/0
$ psql ... -Atc "select count(*) from transport_trip; select count(*) total, count(*) filter (where name like '%改进%') imp, count(*) filter (where name like '%验证%') ver from position"
0
81|0|0
$ psql ... -Atc "select kind,count(*) from records_data where kind ilike '%improvement%' group by 1"
(0 rows)
$ grep -n "initialCases\|export const CASE_OPTIONS" client/renderer/src/pages/d/improvementCasesVisual/caseFixtures.ts | head -3
30:export function initialCases(){return {};}
31:export const CASE_OPTIONS=Object.values(initialCases()).map(({id,label})=>({id,label}));
$ grep -n "export const COMMANDS\|export const LABELS" client/renderer/src/pages/d/improvementCasesVisual/caseModel.ts | cut -c1-200
14:export const COMMANDS=['register','createPlanDraft','revisePlanDraft','publishPlan','offerResponsibility','acceptResponsibility','declineResponsibility','submitMeasureResult','linkDomainResult','recordMetricComparison','submitForVerification','verify','close','cancel','reopen'];
15:export const LABELS=['登记改进事项','保存完整计划草稿','修订完整草稿','发布已批准计划','提出责任邀约','本人接受责任','本人拒绝邀约','提交措施实际结果','关联已发生原结果','记录同口径对比','提交独立验证','记录独立验证','关闭改进事项','取消并移交义务','重开新周期'];
$ curl -s -m 8 "http://localhost:8080/api/tnet/page/improvement-journey?pageSize=2"
{"items":[],"total":0,"page":1,"pageSize":2,"note":"..."}
$ grep -rn "page/improvement-journey" cloud/server/src/page/p3-skeleton.page.ts | head -3
36:  { path: 'page/improvement-journey', method: 'GET', kind: 'query' },
37:  { path: 'page/improvement-journey', method: 'POST', kind: 'command' },
38:  { path: 'page/improvement-journey/follow-up', method: 'POST', kind: 'command' },
```

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：改进事项登记→计划→措施→独立验证→关闭的跨部门闭环。
- **为什么这样设计**：改进事项须有真实异常来源，四类独立批准（publish/close/cancel/reopen）不得本地代批（02 §5 / 29 各岗任务旅程）。
- **对业务的强化与提升**：空态如实、15 动作骨架在；来源明确后即可建。
- **边界与约束**：`transport_trip` 0、九表全 0；81 岗位无「改进/验证」字面岗位；合成已清。
- **旧系统痛点 → 本设计回应**：`transport_trip` 0、改进九表全 0，旧页曾预置案例；新设计真无源如实空态、不预置编号/责任人/期限，待真实异常来源触发立案，再按 6 页签 15 动作 + 四类独立批准建写链路。
- **设计依据**：`02-业务域岗位与工作台设计.md` §1/§4（岗位任务与交接矩阵、岗位验收基线）；`417–418-BP405` 改进任务契约。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`improvement-summary` 0；`improvement_event`/`improvement_task` 0；`transport_trip` 0；`position` 81；九表 0。
- **审查结论与补强**：方案成立。补强：先定真实异常来源，后端在来源出现时建单；四类独立批准走服务端角色；岗位由业务任命。
- **Q0 建议 ★最佳复核**：D-70 维持 ★A（后端在真实异常来源出现时建单，按 6 页签 15 动作建写端点与四类独立批准，岗位业务任命）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 26px / 字号 27px / 行高 1.65；surface 10 块、说明 2 处、无 fetch。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：为什么没数据——九表 0 + 车次台账 0 + 无改进事件来源 + 岗位无任命；页面按 B 类「骨架留、数据区空态、服务照常调用」如实展示。缺口方案（只写文档）：①后端在真实异常来源（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：有页签/步骤块但无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：链上前序 MGT-01 经营指标与风险解释（N62 management-overview）、MGT-03 价格敞口套保与资金计划（N64 price-risk-plan）；菜单前序 N62；后置菜单卡 N64 MGT-03 价格敞口套保与；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：保持空态；补改进事项来源（`transport_trip` 0）与写端点；顶部「异常来源 → 事项登记 → 跨部门决策 → 改进闭环」节点条；15 动作压缩为节点条对应按钮。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 3 批已出）**：`04-执行记录/线框图-N63-跨部门决策与改进闭环-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

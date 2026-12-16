task: N11
# ENG-03 工程变更与适用范围 研究报告

- 检查项：N11（菜单03·产品与工程 第4步；来源：§7.1）
- 左侧菜单：3. 产品与工程（路由：`engineering-change`；页面 `/page/engineering-change` → `EngineeringChangeWorkspace`）
- 页段：ENG-03 ｜ 顶部业务链归属：engineering（ENG-03「工程变更替代与适用范围」）
- 前置节点 / 后置节点：前置 ENG-02 整包审核发布（规格/路线固定版）；后置 排程/现场/质量对受影响任务的适用与切换
- 检查日期：2026-12-15
- 开工前预判备案：办理/表单型（工程变更预览/应用/规则发布）+ 看板/评估型（受影响任务矩阵）；重点查变更计划/目标/审批表是否真数据、是否仍是本地合成案例

## 0. 形态判定
- 形态：办理/表单型（工程变更预览/应用/规则发布）+ 评估/看板型（受影响任务矩阵、规格对照）
- 判断依据：页面围绕「规格 R7→R8、路线 R11→R12」的变更对照、受影响任务选择、原计划应用与独立批准核对办理；不是业务台账。

## ① 有没有数据表/数据
- 结论：**有可被变更的真底数（规格 10,473 / 路线版本 1,460 / 工序 16,493）；变更计划/目标/转换/独立审批全 0，实际变更一次未发起**。
- 实查证据（E1–E3）：
  - `GET /api/tnet/page/engineering-change-summary` 实返：changePlans **0**、changeTargets **0**、bundleConversions **0**、orderChanges **0**；底数 specs **10,473**、specRevisions **329,493**、routeRevisions **1,460**、routeSteps **16,493**、approvalInstances 2（迁移占位）/ approvalBusiness **0**；note 明说「工程变更动作是 0：engineering_change_plan、engineering_change_target、engineering_bundle_conversion、order_change_request 全部 0 行 —— 一次变更都没有发起过」。
  - DB 复核：`engineering_change_plan` 0、`engineering_change_target` 0、`engineering_bundle_conversion` 0、`order_change_request` 0。
  - 页面本地 fixture `approvedPlanFixture.json`：description「独立合成既存原计划及已存在独立批准；不是本页新预览生成，不是运行许可」；plan `PLAN-2026-EXISTING-AE`，oldSpec `SPEC-2026-FIXED-R7` → newSpec `SPEC-2026-FIXED-R8`，route `ROUTE-2026-R11`→`ROUTE-2026-R12`；页面标题「本次案例 · 规格 R7 → R8，工艺路线 R11 → R12」。

## ② 页面是否符合该形态
- 页面真实调用（源码 E4）：`useEngineeringChangeSummary()` → `GET /api/tnet/page/engineering-change-summary`（仅这一处 fetch；见 useEngineeringChangeSummary.ts:46）；页面主体 `useWorkspaceReducer('engineering-change.workspace.v1')` 本地状态 + `approvedPlanFixture.json` 合成计划。
- 是否符合：**结构齐全但数据源错位**——页面有「工程变更对照」「受影响任务矩阵」（任务/原观察版本/未来引用/已发生事实/本例处置）、「原批准 target 表」（原观察 CAS/当前 CAS/本计划阻断）、原计划/输入/依赖摘要、`preview/apply/rule publish` 动作表单、`normal/missing/unknown` 案例视角；但变更计划/任务/批准都是本地模型与合成 fixture，真实变更表全 0。
- 页面自述「本次案例」「业务工作区 · 本地原事实」「正常核对请另选 PLAN-2026-EXISTING-APPROVED-AE，它是在进入本页前已存在的合成原计划」「本工作区不提供批准按钮」。

## ③ 前序→本节点状态衔接
- 上一节点：ENG-02 路线 BOM 与整包审核发布（N09/N10：route_revision 1,460 / route_step 16,493 真；整包 revision/member/validation 0；参数定义 0）。
- 应读到的前序结束态：已发布规格/路线固定版（如 R7/R11）与整包 revision。
- 实际：页面用本地 `SPEC-2026-FIXED-R7/R8`、`ROUTE-2026-R11/R12` 合成标识；不读 product_spec/route_revision；前序整包表 0。
- 断点：无真实整包发布版本可引用；工程变更与真实规格（10,473 条）/路线（1,460 版本）无绑定；审批实例 2 行为迁移占位。

## ④ 本节点→后节点结束态
- 下一节点：PLN-02 排程 / SHOP-01 现场 / 质量处置（受影响任务的未来引用切换）；MGT-02 改进闭环（变更效果）。
- 应产出的可移交结束态：`engineering_change_plan`（固定范围 + CAS 版本）、`engineering_change_target`（逐任务目标与切换点）、独立批准绑定、应用回执、规则发布版本。
- 现在是否有可读结束态：**无**——四张变更相关表全 0；页面 `applications` 只在本地 reducer；无写接口/审批回执。
- 断点：无真实变更计划/应用记录，后节点读不到切换结果；已发生事实（报工/库存/工资）仅页面本地 mock 文本。

## ⑤ 定性 + 方案
- 定性：**有端面错位**（变更对照/任务矩阵/计划审批结构在，但数据源是本地合成 fixture + 本地 reducer，仅汇总端点真实且变更数全 0；无写接口）。
- 方案：
  1. 保留 `engineering-change-summary` 真底数与「0 变更」如实提示（验证：E1 输出）；底数（10,473 规格/1,460 路线/16,493 工序/329,493 规格版本）可作为变更候选来源。
  2. 工程变更落库：建/启用 `engineering_change_plan`（范围固定 + CAS）、`engineering_change_target`（逐任务目标/切换点/阻断）、`engineering_bundle_conversion`、独立批准绑定与 `approvalBusiness`（当前 0）；把本地 `apply/preview/rule publish` 接到真表与审批流程（另立卡；验证：plan/target 行数 >0、approvalBusiness >0、应用回执可查）。
  3. 替换合成 fixture：`approvedPlanFixture.json` 与本地 `SPEC-2026-*` 标识不得作为业务数据展示；接真实规格/路线/任务数据（按产品规格 10,473、路线 1,460 与生产任务关联）后再显示受影响任务。
  4. 本阶段只写方案，不改代码不写库。
- 待用户决策（汇总至 `Q0-待用户决策.md`）：工程变更审批岗位与流程（缺真源）；变更影响范围定义（哪些已发生事实不回写）；规格/路线版本切换点与通知口径。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是**。页面动作含「工程影响预览岗 / 工程应用岗 + 任务处理权限 + 独立批准 / 工程规则发布岗 + 质量与客户原依据独立」；计划应用需独立精确批准、任务权限逐 target 核对；但 `approvalBusiness` 0、变更表全 0，当前无服务端协同实体。
- Q2 若需要，协同怎么建模：发起=工程影响预览岗（生成变更计划与影响范围）；承接=工程应用岗（应用切换）+ 任务处理权限岗（逐任务权限）+ 独立批准岗（精确绑定原计划）+ 规则发布岗（质量/客户原依据独立）；前置=原规格/路线固定版 + 受影响任务清单 + 阻断项核清 + 原计划 CAS；时限=**无真源不编**；证据=plan/target 固定记录、独立批准绑定、应用回执、规则发布版本；关闭=计划应用完成/规则发布且下游消费。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本页产生待办（待预览/待审批/待应用/待规则发布）与交接（工程→计划→现场→质量）；当前本地 reducer 无服务端待办/消息；边界：待办=待处理变更计划/任务，协同=影响评估与独立批准，交接=固定版/切换点移交，消息=提醒。
- Q4 与腾讯 IM 群关系：本页无 IM 群调用；变更影响/切换提醒是否推工程/生产/质量群待 Q4 统一设计并写 Q0。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**——应有受影响任务矩阵（任务/阶段/原观察版本/未来引用/已发生事实/处置）、变更计划与目标清单、原批准绑定清单、历史记录。
- 实际是否有数据列表：**有表结构但无真实业务数据**——受影响任务矩阵/原批准 target 表/规格对照表均由本地 reducer + `approvedPlanFixture.json`（合成 PLAN-2026-EXISTING-AE）驱动；真实汇总只有 `engineering-change-summary`（changePlans 0 等），无变更计划列表端点。
- 列表入口/位置：`EngineeringChangeWorkspace` 「工程变更对照」、「受影响任务矩阵」（`change-matrix` 表，筛选全部任务/已选任务）、「原批准 target」表、`route/source/history/consumer` 面板；顶部案例视角 select（normal/missing/unknown）。
- 数据来源端点：`GET /api/tnet/page/engineering-change-summary`（唯一真实调用，返回底数与变更 0 计数）；无变更计划/任务/应用/审批 CRUD 端点被调用。
- 真实数据探查：summary changePlans 0/changeTargets 0/bundleConversions 0/orderChanges 0；底数 specs 10,473/specRevisions 329,493/routeRevisions 1,460/routeSteps 16,493/approvalInstances 2/approvalBusiness 0；fixture plan `PLAN-2026-EXISTING-AE`（R7→R8 / R11→R12）；DB 四张变更表全 0。
- 是否有行内点选/详情入口：**有**——任务筛选、任务勾选（f.targetIds）、原计划下拉、查看原 Plan/输入/依赖摘要、route/source/history/consumer 面板；全部本地状态，无服务端写。
- 若「应有而无」或「有端面无数据」：**变更计划/目标/应用/批准真实数据应有而无**；断点=四张变更表 0、approvalBusiness 0、页面只调汇总端点且主体为本地 fixture；方案见 §⑤ 第 2/3 步（只写文档，不改代码）。

## 证据
```text
$ grep -n "engineering-change" -A 3 client/renderer/src/routes/domains.tsx | head -8
2471:    path: '/page/engineering-change',
2472-    title: '工程变更与适用范围',
2473:    render: () => <EngineeringChangeWorkspace />,

$ curl -s "http://localhost:8080/api/tnet/page/engineering-change-summary"
{"summary":{"changePlans":0,"changeTargets":0,"bundleConversions":0,"orderChanges":0,"specs":10473,"specRevisions":329493,"approvalInstances":2,"approvalBusiness":0,"routeRevisions":1460,"routeSteps":16493},"note":"工程变更动作是 0：engineering_change_plan、engineering_change_target、engineering_bundle_conversion、order_change_request 全部 0 行 —— 一次变更都没有发起过。可被变更的底数是真的：产品规格 10,473 条、工艺路线版本 1,460 个、工序 16,493 条。产品规格版本记录 329,493 行也是真的；审批实例只有迁移占位行…"}

$ /Users/ddt/pgenv18/bin/psql "postgres://mrpmes@127.0.0.1:5432/mes_shard_01" -Atc "select 'engineering_change_plan',count(*) from engineering_change_plan union all select 'engineering_change_target',count(*) from engineering_change_target union all select 'engineering_bundle_conversion',count(*) from engineering_bundle_conversion union all select 'order_change_request',count(*) from order_change_request"
engineering_change_plan|0
engineering_change_target|0
engineering_bundle_conversion|0
order_change_request|0

$ head -c 600 client/renderer/src/pages/d/engineeringChangeVisual/approvedPlanFixture.json
{"description": "独立合成既存原计划及已存在独立批准；不是本页新预览生成，不是运行许可", "plan": {"id": "PLAN-2026-EXISTING-AE", "version": "1", "oldSpec": {"id": "SPEC-2026-FIXED-R7", "label": "原规格R7", "route": "ROUTE-2026-R11"}, "newSpec": {"id": "SPEC-2026-FIXED-R8", "label": "已独立发布规格R8", "route": "ROUTE-2026-R12"}, ...}}

$ grep -rn "api/tnet\|fetch(" client/renderer/src/pages/d/engineeringChangeVisual
useEngineeringChangeSummary.ts:46: fetch('/api/tnet/page/engineering-change-summary', { headers: { Accept: 'application/json' } })

$ grep -n "本次案例 · 规格 R7\|合成原计划\|本地原事实" client/renderer/src/pages/d/engineeringChangeVisual/EngineeringChangeWorkspace.tsx
: <p>本次案例 · 规格 R7 → R8，工艺路线 R11 → R12</p>
: 正常核对请另选 PLAN-2026-EXISTING-APPROVED-AE，它是在进入本页前已存在的合成原计划
: 业务工作区 · 本地原事实
```

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：工程变更按「计划/影响预览→独立批准→切换应用→规则发布」受控办理，在制任务不自动换版。
- **为什么这样设计**：变更计划范围固定+CAS、逐 target 任务授权、规则发布独立；已发生与在制事实不随版本漂移（03 §3/§5、05）。
- **对业务的强化与提升**：受影响任务/切换点可见；变更影响可评估；在制工单不被静默改版。
- **边界与约束**：`SPEC-2026-*` 合成 fixture 不得作为业务数据；审批流程/岗位业务给。
- **旧系统痛点 → 本设计回应**：engineering_change_* 0、页面合成 fixture；新设计变更计划按 4 岗落表+独立批准，切换点前后固定版本、受影响任务逐项授权。
- **设计依据**：`05-产品工程工艺BOM与技术岗位.md` §3；`03-端到端业务链与统一动作契约.md` §5。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`engineering_change_plan`/`_target`/`approvalBusiness` 仍 0；`engineering-change-summary` 真底数 10,473/1,460/16,493/329,493 一致。
- **审查结论与补强**：方案成立；补强：切换点前后按固定版本执行、受影响任务逐项授权；合成 fixture 隔离并以真实规格/路线数据替换。
- **Q0 建议 ★最佳复核**：D-17 保持 ★A（按页面 4 岗落变更表与独立批准绑定，审批业务从 0 起建）；需业务补管理办法时按 Q0 登记。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 30px / 字号 28px / 行高 1.9；surface 1 块、说明 1 处、无 fetch。
  - B 子模块缺失/办理断点：断点：无真实整包发布版本可引用；工程变更与真实规格（10,473 条）/路线（1,460 版本）无绑定；审批实例 2 行为迁移占位。（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：前置 ENG-02 整包审核发布（规格/路线固定版）；后置 排程/现场/质量对受影响任务的适用与切换；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：顶部「变更申请 → 影响范围 → 替代范围 → 审批发布」节点条；清本地 fixture 办理区，接真实写端点；两栏（左变更/右影响与审批），说明折叠。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 2 批已出）**：`04-执行记录/线框图-N11-工程变更替代与适用范围-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

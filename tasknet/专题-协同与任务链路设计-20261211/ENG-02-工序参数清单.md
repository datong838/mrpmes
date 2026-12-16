task: N10
# ENG-02 工序参数清单 研究报告

- 检查项：N10（菜单03·产品与工程 第3步；来源：§7.1）
- 左侧菜单：3. 产品与工程（路由：`engineering-parameters`；页面 `/page/engineering-parameters` → `ParameterProfilesWorkspace`）
- 页段：ENG-02 ｜ 顶部业务链归属：main/engineering（ENG-02「路线BOM与整包审核发布」）
- 前置节点 / 后置节点：前置 ENG-02 路线与用料编制（N09）；后置 ENG-02 整包审核发布、排程/现场
- 检查日期：2026-12-15
- 开工前预判备案：配置/规则型（工序参数清单：定义/政策/成员设定）+ 办理/表单型（草稿/送审/发布）；重点查参数定义与清单表是否有真数据、是否有后端端点

## 0. 形态判定
- 形态：配置/规则型（维护工序参数清单：参数定义、必填政策、成员清单）+ 办理/表单型（清单草稿/修订/送审/发布）
- 判断依据：页面围绕「参数清单」固定集合的编制与审核发布，不是业务台账；列表是清单成员表。

## ① 有没有数据表/数据
- 结论：**相关表全 0 行，无参数清单后端端点；页面数据全部来自本地静态 `profileModel`**。
- 实查证据（E1–E3）：
  - DB 参数相关表：`route_parameter_profile_revision` 0、`route_parameter_profile_member` 0、`route_parameter_profile_member_origin` 0、`engineering_parameter_definition` 0、`engineering_parameter_definition_revision` 0、`engineering_parameter_value` 0、`route_step_parameter_value` 0。
  - `GET /api/tnet/page/engineering-route-source` 的 `params` 实返 `{definitions:0, profileRevisions:0, values:0}`（同 N09），确认后端没有参数定义/清单可读。
  - 后端 `grep parameter-profile|parameterProfiles|route_parameter` 仅见 engineering-route-source.page.ts 计数查询（0），无参数清单 CRUD/查询端点。
  - 页面本地模型 `profileModel.ts` 写死 4 个定义（出口温度 / 挤压速度 / 表面状态 / 成品包装说明，uuid(101..104)）、3 条必填政策（继承/显式/限定）、清单码 `主体（未接入）挤压试用清单/标准清单`、任务列表与初始状态均本地构造。

## ② 页面是否符合该形态
- 页面实现（源码 E4）：`ParameterProfilesWorkspace` 用 `useWorkspaceReducer('eng02-parameter-profile-v1')` 本地 reducer + `useWorkspaceState('eng02.profile-route-source.v1')` 本地种子；`grep "fetch(|api/tnet" parameterProfiles` **无任何结果**（无网络请求）。
- 是否符合：**结构符合配置/表单型，但数据源是本地模型**——页面有「本岗任务」「当前工序参数」表（参数/类型/单位/本清单要求/查看）、「工序参数明细」编辑表（定义/类型/必填/顺序/稳定行键/调整）、「本稿审查进度」（工艺审核 + 工程独立复核）、完整路线 6 步（选原版→编成员→存草稿→校验与独立审查→核来源发布→后续工程采用）、发布/送审/审核通过/退回按钮；但全部是本地 reducer，无真实数据/无写接口。
- 页面自述「主体（未接入）」「本次案例 · 工序参数及草稿状态」「当前为本地许可观察；真实读取由原有授权来源处理」。

## ③ 前序→本节点状态衔接
- 上一节点：ENG-02 路线与用料编制（N09：route_revision 1,460 / route_step 16,493 真数据可读；草稿本地、整包 0）。
- 应读到的前序结束态：同一规格/路线的固定参数定义修订、路线步骤引用。
- 实际：本页不读任何前序端点，用本地 `definitions` 固定 4 项；`initialRouteSessionFromProfile` 也是本地函数；参数定义表 0 行。
- 断点：无真实参数定义/清单可承接；前序路线工序（route_step 16,493）无法在本页绑定真实参数定义。

## ④ 本节点→后节点结束态
- 下一节点：ENG-02 整包审核发布（工程包四成员需同一参数的固定版本）、现场工序参数值填写（`route_step_parameter_value` 0 行）、排程。
- 应产出的可移交结束态：参数清单草稿/正式版本、成员定义修订与必填政策、独立审核（工艺+工程）步骤结果、发布固定清单供路线引用。
- 现在是否有可读结束态：**无**——`route_parameter_profile_*` 全 0、`engineering_parameter_definition*` 全 0；本地历史 `ppr-history` 为空；页面明确「尚无本任务已完成的业务办理」。
- 断点：无服务端参数清单/审核记录，后节点读不到。

## ⑤ 定性 + 方案
- 定性：**有端面错位**（配置/表单端面完整，但数据源是本地静态 `profileModel`、无 fetch；真表全 0 且无后端端点，参数定义源缺失）。
- 方案：
  1. 保留页面表单/路线设计口径（6 步路线、工艺+工程独立审核、必填政策三种、降低默认必填需限定批准）；把 `definitions` 4 项本地样例替换为真实 `engineering_parameter_definition`/`_revision` 数据（当前 0 行，需业务提供参数定义清单后建/灌；验证：定义表行数 >0、页面可选定义来自端点）。**2026-12-16 10:57 页面整改见 §⑧**：原页面参数定义无独立入口、6 步路线只有文字没有组件、整体松弛——改为「参数集 → 工艺清单 → 现场填值」三步紧凑结构并出线框图。
  2. 建参数清单真实后端：保存/修订 `route_parameter_profile_revision`、`route_parameter_profile_member`（含 `member_origin`）、送审与独立审核记录（工艺/工程两岗）、发布固定版本；当前后端无相关端点（验证：清单 revision/member 行数 >0、审核记录可查）。
  3. 与前序 ENG-02 路线（route_step 16,493）绑定：发布后的参数清单供路线步骤引用，现场填 `route_step_parameter_value`（当前 0）。
  4. 本阶段只写方案，不改代码不写库。
- 待用户决策（汇总至 `Q0-待用户决策.md`）：参数定义主数据从何而来（业务提供清单/老库工艺参数）；清单审核岗位与时限；必填政策默认采用哪一种。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是**。页面明确「编制、校验、独立审核、发布和后续路线采用分别负责」「普通本稿由工艺与工程两岗分别审查；降低默认必填仍需限定批准」「专用检查器通过才可送审」；是强协同配置流的样板，但当前只有本地 reducer 模拟审查步骤，无服务端协同/待办。
- Q2 若需要，协同怎么建模：发起=参数清单编制岗（新建/修订清单草稿）；承接=专用校验器/工艺审核岗与工程独立复核岗（两步独立审查）、发布责任岗；前置=参数定义固定修订 + 必填政策 + 清单完整成员 + 专用校验通过；时限=**无真源不编**；证据=草稿版本/正文与稳定行键、独立审核步骤结果、发布固定清单回执；关闭=发布固定版，后续路线/工程另行采用（旧引用保留）。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本页产生待办（待校验/待工艺审核/待工程复核/待发布）与交接（编制→两岗审查→发布→路线采用）；当前本地状态无服务端待办/消息；边界：待办=各审核步骤，协同=审查与批准过程，交接=固定清单版本移交，消息=提醒。
- Q4 与腾讯 IM 群关系：本页无 IM 群调用；参数清单送审/审核超时是否推工程/质量群待 Q4 统一设计并写 Q0。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是（配置清单/成员表）**——应有工序参数清单列表、成员表（参数/类型单位/必填/顺序/稳定行键）、审查进度与历史记录。
- 实际是否有数据列表：**有表结构但无真实数据**——「当前工序参数」表显示本地 `definitions` 4 项（出口温度/挤压速度/表面状态/成品包装说明）及本地 members；「本岗任务」列表、审查进度表、历史记录均为本地模型；后端 `route_parameter_profile_*` 与 `engineering_parameter_*` 全 0；无 fetch 请求。
- 列表入口/位置：`ParameterProfilesWorkspace` 「本岗任务」侧栏、`ppr-review` 当前工序参数表、`ppr-editor` 清单成员表（增删成员/必填/顺序）、`ppr-next` 审查进度与下一步、`ppr-history` 原办理记录。
- 数据来源端点：**页面无数据源端点**（grep 无 fetch/api）；后端仅 `engineering-route-source` 返回 params 计数 0/0/0；无参数清单查询/保存/送审/发布端点。
- 真实数据探查：DB 参数 7 张相关表全 0；profileModel 4 个静态定义 + 3 政策；页面自定义 `主体（未接入）挤压试用清单/标准清单`。
- 是否有行内点选/详情入口：**有**——任务按钮切换案例、成员表「查看明细」滚动定位、编辑表单、审查进度展开、历史记录按钮；全部本地操作。
- 若「应有而无」或「有端面无数据」：**参数定义与参数清单真实数据应有而无**（表在但 0 行、无端点）；断点=无后端参数定义/清单接口，页面用本地 `profileModel`；方案见 §⑤ 第 1/2 步（只写文档，不改代码）。

## 证据
```text
$ sed -n '/path: .\/page\/engineering-parameters/,+3p' client/renderer/src/routes/domains.tsx
    path: '/page/engineering-parameters',
    title: '工序参数清单',
    render: () => <ParameterProfilesWorkspace />,

$ grep -rn "fetch(\|api/tnet" client/renderer/src/pages/d/parameterProfiles
(no fetch)

$ grep -n "export const definitions\|export const policies\|主体（未接入）" client/renderer/src/pages/d/parameterProfiles/profileModel.ts
11:export const definitions=deepFreeze([
17:export const policies={inherit:{id:uuid(301),name:'继承定义默认必填',...},explicit:{...},limited:{...}};
53: profileCode: t.action==='create'?'主体（未接入）挤压试用清单':'主体（未接入）挤压标准清单'
definitions:
 '出口温度' 数值/摄氏度 route_step defaultRequired true
 '挤压速度' 数值/毫米秒 route_step true
 '表面状态' 枚举/不适用 route_step false
 '成品包装说明' 文字/不适用 product_spec false

$ /Users/ddt/pgenv18/bin/psql "postgres://mrpmes@127.0.0.1:5432/mes_shard_01" -Atc "select 'route_parameter_profile_revision',count(*) from route_parameter_profile_revision union all select 'route_parameter_profile_member',count(*) from route_parameter_profile_member union all select 'route_parameter_profile_member_origin',count(*) from route_parameter_profile_member_origin union all select 'engineering_parameter_definition',count(*) from engineering_parameter_definition union all select 'engineering_parameter_definition_revision',count(*) from engineering_parameter_definition_revision union all select 'route_step_parameter_value',count(*) from route_step_parameter_value"
route_parameter_profile_revision|0
route_parameter_profile_member|0
route_parameter_profile_member_origin|0
engineering_parameter_definition|0
engineering_parameter_definition_revision|0
route_step_parameter_value|0

$ curl -s "http://localhost:8080/api/tnet/page/engineering-route-source" | python3 -c "import sys,json; d=json.load(sys.stdin); print('params',d.get('params')); print('note',d.get('note'))"
params {'definitions': 0, 'profileRevisions': 0, 'values': 0}
note 工序类型与路线来自 route_revision/route_step（W2 后 1,386 条路线）；标准工时本库全空、参数定义与参数清单实体 0 行 —— 页面显示「待录」，不预置假值。

$ grep -rn "parameter-profile\|parameterProfiles\|route_parameter" cloud/server/src/page/*.ts
engineering-route-source.page.ts:101: (select count(*)::text from route_parameter_profile_revision where tenant_id=$1) profiles
（无参数清单端点）
```

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：工序参数清单按路线/工序配置必填政策（继承/显式/限定），工艺与工程两岗独立审查后发布供现场填值。
- **为什么这样设计**：多岗独立审查 + 专用校验；清单版本固定，后续路线引用旧版保留；降低必填要求需限定批准（05、03 §2）。
- **对业务的强化与提升**：参数清单与参数定义可追溯；必填政策可配置；现场填值有固定清单依据。
- **边界与约束**：三种政策不静默默认 inherit；参数定义源由业务提供；无界面样例冒充真实清单。
- **旧系统痛点 → 本设计回应**：无后端参数清单端点、route_parameter_profile_*/route_step_parameter_value 0、页面 4 个本地样例；旧页拿样例当清单；新设计必填政策逐项显式选择（不静默 inherit）、清单发布绑定 route_step、现场按发布版本引用。
- **设计依据**：`05-产品工程工艺BOM与技术岗位.md` §2；`03-端到端业务链与统一动作契约.md` §2/§5。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：后端无参数清单端点，`route_parameter_profile_*`/`route_step_parameter_value` 仍 0；`route_step` 16,493 未变；页面 4 个本地定义样例仍在。
- **审查结论与补强**：方案成立；补强：必填政策不得静默采用 inherit（D-16 修订）；清单一经发布必须绑定 `route_step`，现场填值按发布版本引用。
- **Q0 建议 ★最佳复核**：D-16 修订：三种必填政策保存时逐项显式选择，业务未定默认前不设静默默认；降低默认必填走限定批准；工艺+工程两岗独立审查；时限留空。

## ⑧ 页面整改方案：三步紧凑结构（2026-12-16 10:57 用户令，只写方案不改代码）

> 用户反馈：`#engineering-parameters` 页面「太松弛感」，希望和排程台那样紧凑；虽然列了办这件事的完整路线，但每一步的界面组件没体现、不规整——本来是「先定义参数集 → 对某个工艺定制清单 → 按清单在具体现场填值（过程中有发布）」的简单有序事情，被做复杂了；且**找不到参数定义在哪里**。要求方案整改并出线框图。

### 8.1 现状诊断（为什么看不懂 / 找不到参数定义）

- **参数定义没有独立入口**：当前页面只有「当前工序参数」（成员表）与「工序参数明细」编辑表，参数定义只以本地 `definitions` 数组出现在成员行的参数下拉与「增加成员」下拉里（`ParameterProfilesWorkspace.tsx` 第 56/58 行），没有任何「参数集/定义库」列表、新增、修订入口 → 所以找不到「在哪定义参数」。
- **路线说明代替界面**：`ROUTE` 6 步只以文字列表/折叠卡片展示「办这件事的完整路线」，每一步对应的组件（定义表 → 清单表 → 审核条 → 发布 → 现场填值）没有呈现在同一工作流中。
- **松弛不紧凑**：单栏堆叠多块 `surface`（padding 22px、字号 14px、行高 1.7），把身份模拟、权限撤回按钮、来源核对、并发警告、JSON 调试 details、历史记录全放主区；对照排程台 `.sb`（12px、gap 8、padding 12、摘要数字 + 紧凑表/标签）没有主次。
- **当前是样例**：全部来自本地 `profileModel`（4 定义 / 3 政策 / 2 任务 / 本地清单），7 张参数表 0 行、无后端接口、页面无 fetch。**当前没有可直接点开的真实参数定义，线框图里的 4 条即这 4 条样例。**

### 8.2 整改后的信息架构（三步，发布是清单的状态而非单独页面）

1. **参数集（定义库）**：第一页签一张紧凑表（参数编码/名称/类型/单位/适用/默认必填/修订/状态）+ 工具条（搜索/类型/状态/新增定义/导入）+ 右侧详情编辑面板（新增/修订/停用）；清单成员引用「定义修订」，不自动跟最新版。
2. **工艺清单（按工艺定制）**：左侧只选「工艺路线 → 工序」（来自 `route_revision` 1,460 / `route_step` 16,493）；右侧为清单主体——清单码/基底版本/必填政策/状态 + 成员内联编辑表（顺序/参数/类型单位/定义默认必填/本清单必填逐项显式/备注）+ 发布流程条（草稿 → 专用校验 → 工艺审核 → 工程独立复核 → 已发布）+ 版本记录 + 动作条（校验/送审/审核/发布）。
3. **现场填值**：选订单/工单 → 工序，读取该工序「已发布清单」，列出参数/单位/必填/实测值/标准差范围/判定/填值人，提交时校验必填与范围；现场端面挂在作业执行/报工工序行，不另造孤岛页。
4. **紧凑规范（对齐排程台）**：12px 字号、gap 8、padding 12、密集表格行高约 28–32px、全站 token；顶部摘要数字 + 三步页签；长说明/来源/历史收进右侧或抽屉；身份只留右上角一个下拉；去掉独立的身份/权限模拟按钮与主区 JSON。

### 8.3 需要哪些（端面清单：数据 / 接口 / 页面 / 规则）

| 分类 | 需要项 | 现状 |
| --- | --- | --- |
| 数据-参数定义 | `engineering_parameter_definition` + `engineering_parameter_definition_revision`（编码/名称/类型/单位/适用对象/默认必填/枚举或范围/状态/修订） | 0 行，无端点 |
| 数据-清单 | `route_parameter_profile_revision`（清单码/路线或工序/基底版/必填政策修订/状态/版本）、`route_parameter_profile_member`（定义修订引用/必填布尔/顺序/稳定行键）、`route_parameter_profile_member_origin`（来源） | 0 行，无端点 |
| 数据-发布与审核 | 清单发布版本（固定引用）+ 工艺审核/工程复核步骤记录（审核人/决定/时间/意见） | 待建（现无实体记录） |
| 数据-现场填值 | `route_step_parameter_value`（工序实例/报工行 × 成员：实测值/判定/填值人/时间） | 0 行 |
| 数据-可引用 | `route_revision` 1,460 / `route_step` 16,493 / `operation_type` 92 / `product_spec_revision` / `work_operation` / `production_report_line_data` | 已有真数据 |
| 接口-参数定义 | `GET parameter-definition/list` / `POST create` / `PUT revise` / `POST disable`（带版本与审计） | 待建 |
| 接口-工艺清单 | `GET profile/list?routeRevisionId&operationTypeId` / `GET profile/:id`（含成员/流程/版本）/ `POST draft`（新建/保存）/ `POST submit`（专用校验+送审）/ `POST review`（工艺/工程 approve/return）/ `POST publish` / `GET history` | 待建 |
| 接口-现场填值 | `GET step-parameter-values?workOperationId`（或 reportLineId）/ `POST save` / `POST submit` | 待建 |
| 页面-参数集 | 顶部「参数集」页签：工具条 + 定义表 + 右侧详情编辑 | 现无独立入口（只在成员下拉里） |
| 页面-工艺清单 | 顶部「工艺清单」页签：左路线工序树 + 右清单头/成员内联表/流程条/版本记录/动作条 | 现有表单按此重构 |
| 页面-现场填值 | 作业执行或报工工序行「参数」区块（读已发布清单，填值/判定） | 待建 |
| 规则 | 必填政策逐项显式（D-16）；定义必填改选填需限定批准；审核人与编制人分离；发布后不可编辑、旧引用保留；校验重复/必填/范围；时限留空待业务 | — |

### 8.4 线框图

- 文件：`04-执行记录/线框图-N10工序参数清单-紧凑版-20261216.html`（三页签可切换：① 参数集 → ② 工艺清单 → ③ 现场填值；样例数据，仅评审用）。
- 本轮只出方案与线框图，未改代码；实施另立卡按主板流程执行（数据表/接口/页面/校验/状态机/读回）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 26px / 字号 28px / 行高 1.7；surface 11 块、说明 20 处、无 fetch。
  - B 子模块缺失/办理断点：断点：无真实参数定义/清单可承接；前序路线工序（route_step 16,493）无法在本页绑定真实参数定义。（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：前置 ENG-02 路线与用料编制（N09）；后置 ENG-02 整包审核发布、排程/现场；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：已按 §⑧ 整改：三页签（参数集→工艺清单→现场填值）+ 线框图；实施时补参数定义/清单 6 表与接口清单，参数集作为第一入口。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 1 批已出）**：`04-执行记录/线框图-N10工序参数清单-紧凑版-20261216.html`（三页签可切换，样例数据评审用；索引 `04-执行记录/线框图索引-20261216.html`）。

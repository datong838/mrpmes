task: N08
# ENG-01 产品规格与参数编制 研究报告

- 检查项：N08（菜单03·产品与工程 第1步；来源：§7.1）
- 左侧菜单：3. 产品与工程（路由：`product-specification`；页面 `/page/product-specification` → `ProductSpecificationWorkspace`）
- 页段：ENG-01 ｜ 顶部业务链归属：engineering（ENG-01「产品规格与参数编制」）
- 前置节点 / 后置节点：前置 SAL-01 客户与需求（工程独立来源）；后置 ENG-02 路线 BOM 与整包审核发布
- 检查日期：2026-12-15
- 开工前预判备案：配置/规则型（参数/单位/换算主数据）+ 办理/表单型（规格草稿编制）；重点查真主档数量、参数定义表、草稿是否落库、与 ENG-02 接续

## 0. 形态判定
- 形态：办理/表单型（产品规格草稿编制）+ 配置/规则型（单位/物料/换算/参数定义主数据）
- 判断依据：页面围绕规格草稿编辑（长度/公差/材质/表面/颜色/硬度/参数）与主数据引用（单位/物料/客户/换算/参数定义）办理；列表仅作主档/入口展示。

## ① 有没有数据表/数据
- 结论：**规格主档与版本有真数据；参数定义与工程变更过程为 0，草稿编辑未落库**。
- 实查证据（E1–E4）：
  - `product_spec` **10,473** 行、`product_spec_revision` **329,493** 行；`spec-masters` summary：uoms 52、items 6,317、productSpecs 10,473、specRevisions 329,493、partners 648、conversions 17、parameterDefinitions **0**、documents **2**。
  - `engineering_parameter_definition` 0、`engineering_parameter_definition_revision` 0、`engineering_parameter_value` 0、`route_step_parameter_value` 0（参数定义/值无真数据，页面按空态，不补样例）。
  - `GET /api/tnet/page/productSpecification?pageSize=3` 实返 total=**905**（读老库 `wlmz` 型号码，如 `:XD-01-0444 封盖式边条`、`XD-01-0001 RK124A(CH011)内管`），与 product_spec 10,473 是两套口径。
  - `GET /api/tnet/page/engineering-change-summary`：specs 10473 / specRevisions 329493 / routeRevisions 1460 / routeSteps 16493 / changePlans 0 / changeTargets 0 / bundleConversions 0 / orderChanges 0 / approvalInstances 2 / approvalBusiness 0。

## ② 页面是否符合该形态
- 页面真实调用（源码 E4）：`useSpecMasterSummary()` → `/api/tnet/page/productSpecification?pageSize=1`（取 total 905）；`useSpecMasters()` → `/api/tnet/page/spec-masters?pageSize=200`（uoms 52 / items 6,317 / partners 648 / conversions 17 / summary）；`useEngineeringChangeSummary()` → `/api/tnet/page/engineering-change-summary`。
- 页面主编辑区 `ProductSpecificationWorkspace` 用 `useWorkspaceReducer('product-specification.workspace.v1')` 本地状态；`SpecDraftSession` / `ProductSpecMasterPanel` 用 `useWorkspaceState` 本地存储，未发现 POST/PUT 落库调用（仅 GET 三类数据）。
- 是否符合：**部分符合配置/表单结构**——主数据真实可读（6057 级物料/52 单位/648 客户/17 换算），参数定义 0 行页面如实空态；但规格草稿编辑为本地模型，无保存接口落库，参数定义表 0 导致技术参数无法形成正式定义。
- 页面自述「保存草稿交整包编制岗校验与审核，不等于技术版本发布」「参数定义 0 行、图纸原件 2 份…按空态显示」「原native与logical509分开…正式writer仍待接」。

## ③ 前序→本节点状态衔接
- 上一节点：SAL-01 客户与需求（页面标注「独立现有规格身份 / 客户与图纸原件未接入 / 无正式版本号」）。
- 应读到的前序结束态：客户正式需求/图纸原件（正式客户需求 `demand_request` 0 行，N02 已查实；图纸原件仅 2 份、参数定义 0）。
- 实际：页面用 `spec-masters` 首个物料/客户做基线 hydrate（`useEffect` 取 `masters.items[0]` / `partners[0]`），属于独立案例，不接客户需求/图纸原件；能读到 wlmz 905 型号码与 product_spec 10,473 汇总。
- 断点：无正式客户需求/图纸原件进入本页；参数定义 0 行 → 无法按固定定义编制参数值；规格草稿无 draftId 落库来源。

## ④ 本节点→后节点结束态
- 下一节点：ENG-02 路线 BOM 与整包审核发布（`/page/engineering-bundle`，页面底部 `#engineering-bundle` 接续入口；整包需规格/路线/BOM/质量四成员）。
- 应产出的可移交结束态：规格草稿版次（`draftId`/`draftRevisionId`）、技术规格正式版本（发布）、参数定义修订引用、图纸原件引用。
- 现在是否有可读结束态：**无**——草稿保存在本地 reducer/WorkspaceState；`engineering_parameter_definition*` 0；`engineering_change-summary` changePlans/approvalBusiness 0；无正式技术版本产出。
- 断点：SAVEdraft 接口未见、参数定义表 0 → 后节点 ENG-02 读不到本页真实规格草稿。

## ⑤ 定性 + 方案
- 定性：**状态链断**（主档汇总真实、页面形态大致符合；但参数定义 0 行、草稿保存与正式版本无落库、工程变更/业务审批 0，无法交接 ENG-02）。
- 方案：
  1. 保留 `spec-masters` 真主档展示（52 单位 / 6,317 物料 / 10,473 规格 / 329,493 版本 / 648 客户 / 17 换算）；参数定义 0 行继续如实空态，不补样例（验证：E1/E2）。
  2. 补参数定义实体（`engineering_parameter_definition` 等 0 → 建/灌真实定义修订）与规格草稿保存接口，将 `ProductSpecificationWorkspace` 本地 reducer 的保存动作落到真表，产出可读 `draftId/draftRevisionId`（另立卡；验证：草稿表行数 >0、参数定义表 >0、后节点能读）。
  3. 规格发布/整包审核链路纳入协同（见 §6）：草稿提交整包编制岗 + 独立审核批准，产出正式技术版本供 ENG-02 使用；工程变更计划/业务审批 0 需按需补建。
  4. 本阶段只写方案，不改代码不写库。
- 待用户决策（汇总至 `Q0-待用户决策.md`）：wlmz 905 与 product_spec 10,473 两套规格口径以哪套为主；参数定义初始数据来源（无真源，是否从老库工艺参数/图纸补）；规格草稿/发布是否需要审批时限。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是**。页面明确「保存草稿交整包编制岗校验与审核，不等于技术版本发布」「整包需规格/路线/BOM/质量四成员」「真实137源/guard/rolebindings/正式 writer 仍待接」；工程变更摘要 approvalBusiness 0、changePlans 0 → 当前尚无服务端协同/审批记录。
- Q2 若需要，协同怎么建模：发起=产品工程师/产品与工程岗（规格草稿）；承接=整包编制岗（校验/审核）、技术负责人独立批准/发布岗；前置=规格草稿 + 参数定义修订 + 图纸原件 + 来源核对；时限=**无真源不编**（待 Q0）；证据=草稿版次/contentDigest、图纸原件引用、整包发布回执；关闭=技术整包审核发布通过，产出正式规格版本。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本页产生「交接」到 ENG-02（草稿与参数定义）及工程师内部核对；当前无服务端待办/消息，草稿只在本地；边界：待办=待补参数/待审核草稿，协同=草稿→校验→独立批准→发布，交接=规格版本移交，消息=提醒。
- Q4 与腾讯 IM 群关系：本页无 IM 群调用；规格发布/审核超时提醒是否推工程/生产群待 Q4 统一设计并写 Q0。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是（主数据/参数配置清单）**——应有单位 52、物料 6,317、客户 648、换算 17、规格 10,473/版本 329,493 的清单/可选入口，以及参数定义清单（当前 0 条如实空态）；不是每页都要业务大列表。
- 实际是否有数据列表：**有主数据可读、缺业务草稿/参数清单**——`spec-masters` 实返 uoms 52、items 6,317（items.items 首个为 `(RS084A)P71A天窗边条` raw lot）、partners 648、conversions 17；`productSpecification` 端点 total=905（wlmz 型号码列表）；参数定义 0、图纸原件 2；规格草稿/保存无后端列表。
- 列表入口/位置：`ProductSpecificationWorkspace` 顶部「产品规格与参数编制」操作族表单（规格/单位/参数/换算/工程主数据等），`SpecDraftSession` 五段 tab「概览与图纸 / 依据与要求 / 技术要求 / 保存与版本 / 交付接续」；主档取自 `useSpecMasters()`。
- 数据来源端点：`GET /api/tnet/page/productSpecification`（wlmz 905 规格列表）、`GET /api/tnet/page/spec-masters`（主档汇总与清单）、`GET /api/tnet/page/engineering-change-summary`（工程汇总）；无写端点调用。
- 真实数据探查：spec-masters summary uoms 52/items 6,317/productSpecs 10,473/specRevisions 329,493/partners 648/conversions 17/parameterDefinitions 0/documents 2；productSpecification total 905（样本 `:XD-01-0444 封盖式边条 length 713.2 weight 0.321 tolerance ±0.2`）；DB product_spec 10,473、product_spec_revision 329,493、4 张参数表全 0。
- 是否有行内点选/详情入口：**有表单交互**——五段 tab 编辑草稿、参数定义项复选框/数值输入、图纸修订勾选、保存/版本记录本地查看；无真实列表点选后端详情。
- 若「应有而无」或「有端面无数据」：**参数定义/正式规格草稿保存/工程变更过程应有而无**；断点=`engineering_parameter_definition*` 0 行、草稿只在 `useWorkspaceReducer`/`useWorkspaceState` 本地、changePlans/approvalBusiness 0；方案见 §⑤ 第 2/3 步（只写文档，不改代码）。

## 证据
```text
$ curl -s "http://localhost:8080/api/tnet/page/spec-masters?pageSize=200" | python3 -c ...
types {'uoms': 'list', 'items': 'dict', 'partners': 'list', 'conversions': 'list', 'summary': 'dict', 'note': 'str'}
summary {'uoms': 52, 'items': 6317, 'productSpecs': 10473, 'specRevisions': 329493, 'partners': 648, 'conversions': 17, 'parameterDefinitions': 0, 'documents': 2}
uoms_type list len 52
items {"items": [{"id": "30190902-...", "code": "(RS084A)P71A天窗边条", "itemKind": "raw", ...}]}
note 单位表 53 行、过滤 1 条迁移占位后可用 52 条；物料 6,317 条（active）、产品规格 10,473 条、规格版本 329,493 行、商业伙伴 648 个、可用物料换算 17 条都是现有数据实算；参数定义 0 行、图纸原件 2 份，这两类没有真数据，页面按空态显示，不补样例。

$ curl -s "http://localhost:8080/api/tnet/page/productSpecification?pageSize=3" | python3 -c ...
keys ['items', 'total', 'page', 'pageSize']
total 905 items 3
{"items": [{"id": ":XD-01-0444", "materialCode": ":XD-01-0444", "materialName": "封盖式边条", "length": 713.2, "weight": 0.321, "tolerance": "±0.2"}, ...]}

$ curl -s "http://localhost:8080/api/tnet/page/engineering-change-summary"
{"summary":{"changePlans":0,"changeTargets":0,"bundleConversions":0,"orderChanges":0,"specs":10473,"specRevisions":329493,"approvalInstances":2,"approvalBusiness":0,"routeRevisions":1460,"routeSteps":16493}, ...}

$ /Users/ddt/pgenv18/bin/psql "postgres://mrpmes@127.0.0.1:5432/mes_shard_01" -Atc "select 'product_spec',count(*) from product_spec union all select 'product_spec_revision',count(*) from product_spec_revision union all select 'engineering_parameter_definition',count(*) from engineering_parameter_definition union all select 'engineering_parameter_definition_revision',count(*) from engineering_parameter_definition_revision union all select 'engineering_parameter_value',count(*) from engineering_parameter_value union all select 'route_step_parameter_value',count(*) from route_step_parameter_value"
product_spec|10473
product_spec_revision|329493
engineering_parameter_definition|0
engineering_parameter_definition_revision|0
engineering_parameter_value|0
route_step_parameter_value|0

$ grep -rn "api/tnet\|fetch(" client/renderer/src/pages/d/productSpecification
useSpecMaster.ts:6: const MASTERS_API = '/api/tnet/page/spec-masters';
useSpecMaster.ts:7: const SPEC_API = '/api/tnet/page/productSpecification';
useSpecMaster.ts:77: fetch(`${SPEC_API}?pageSize=1`)
useSpecMaster.ts:103: fetch(`${MASTERS_API}?pageSize=200`)
specDraftSessionModel.ts:37: fetch(SPEC_MASTERS_API+'?pageSize=1', ...)
productSpecification.tsx:90: export const API_BASE = '/api/tnet/page/productSpecification';
（ProductSpecificationWorkspace 用 useWorkspaceReducer 本地状态；无 POST 保存调用）

$ grep -n "fetch(" client/renderer/src/pages/d/engineeringChangeVisual/useEngineeringChangeSummary.ts
46: fetch('/api/tnet/page/engineering-change-summary', { headers: { Accept: 'application/json' } })
```

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：建立产品规格主档与参数定义，规格草稿经整包校验与独立审核发布为正式技术版本。
- **为什么这样设计**：规格按版本管理，草稿≠发布；参数值必须有定义源；整包四成员（规格/路线/用料/质量）同稿固定（05、03 §2）。
- **对业务的强化与提升**：10,473 条规格/329,493 条版本可追；参数定义缺源显性；避免把客户型号表与规格主档混淆。
- **边界与约束**：对外报「产品数」必须先按编码形态拆（8,576 组合码 ≠ 产品数）；参数定义不预置样例。
- **旧系统痛点 → 本设计回应**：product_spec 10,473 含 8,576 组合码/1,897 纯码、参数定义/值 0；旧页把组合码当产品数；新设计按编码形态拆开、product_spec 为主 wlmz 905 作图号对照、草稿绑真实规格版本。
- **设计依据**：`05-产品工程工艺BOM与技术岗位.md` §2–§3；`岗位与域详细设计/05-产品工程岗位流程页面字段细化.md`。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`product_spec` 10,473（含 `#` 组合码 8,576、纯码 1,897、去重 code 9,522）；`product_spec_revision` 329,493；参数定义/值表仍 0。
- **审查结论与补强**：方案成立；补强：主档口径按「product_spec 为主、wlmz 905 为客户型号对照」，对外数字先按编码形态拆开；草稿保存必须绑真实规格版本。
- **Q0 建议 ★最佳复核**：D-13 保持 ★A 并补口径：product_spec 为主，10,473 含 8,576 组合码/1,897 纯码/9,522 去重码，不直接当产品数；D-14 保持 ★A（参数定义业务给）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 30px / 字号 28px / 行高 1.9；surface 3 块、说明 2 处、无 fetch。
  - B 子模块缺失/办理断点：断点：无正式客户需求/图纸原件进入本页；参数定义 0 行 → 无法按固定定义编制参数值；规格草稿无 draftId 落库来源。（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：前置 SAL-01 客户与需求（工程独立来源）；后置 ENG-02 路线 BOM 与整包审核发布；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：补参数定义/规格草稿表与读写端点（读定义→编值→保存草稿→发布）；顶部「规格主档 → 草稿编制 → 参数值 → 发布」条；三块 surface 合为左主档右编制。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 2 批已出）**：`04-执行记录/线框图-N08-产品规格与参数编制-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

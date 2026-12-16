task: N09
# ENG-02 路线与用料编制 研究报告

- 检查项：N09（菜单03·产品与工程 第2步；来源：§7.1）
- 左侧菜单：3. 产品与工程（路由：`engineering-bundle`；页面 `/page/engineering-bundle` → `EngineeringBundleWorkspace`）
- 页段：ENG-02 ｜ 顶部业务链归属：main/engineering（ENG-02「路线BOM与整包审核发布」）
- 前置节点 / 后置节点：前置 ENG-01 产品规格与参数编制；后置 ENG-02 工序参数清单 / 整包审核发布、PLN-02 排程
- 检查日期：2026-12-15
- 开工前预判备案：办理/表单型（路线/用料草稿编制）+ 说明/口径型（整包 5 环节边界）；重点查真路线来源、BOM、整包表与草稿是否落库

## 0. 形态判定
- 形态：办理/表单型（工艺路线与用料草稿编制）
- 判断依据：页面主区是路线明细/工序前后关系/用料清单编辑表单 +「工程包资料」组包状态，另含口径说明；不是台账列表页。

## ① 有没有数据表/数据
- 结论：**路线/工序真数据可读；草稿与整包审核过程表全空，BOM 仅 1 行样本**。
- 实查证据（E1–E3）：
  - 真端点 `GET /api/tnet/page/engineering-route-source` 实返：operationTypes **91**、routes **50**（列表样本；note 称 W2 后 1,386 条路线）、route 样本 `XD-01-0436#0104A` 24 道工序；`params={definitions:0, profileRevisions:0, values:0}`；note 明说「标准工时本库全空、参数定义与参数清单实体 0 行 —— 页面显示『待录』，不预置假值」。
  - DB：`route_revision` **1,460**、`route_step` **16,493**；`bom_revision` 1、`bom_line` 1；`engineering_bundle_revision` 0、`engineering_bundle_member` 0、`engineering_bundle_active_member` 0、`engineering_bundle_validation_report` 0。
  - 参数相关：`engineering_parameter_definition` 0、`engineering_parameter_value` 0、`route_step_parameter_value` 0、`route_parameter_profile_revision` 0（页面如实空态）。

## ② 页面是否符合该形态
- 页面真实调用（源码 E4）：`useEngineeringRouteSource()` → `GET /api/tnet/page/engineering-route-source`（返回 operationTypes/routes/route/params）；页面工作区 `useWorkspaceState('engineering.bundle.drafts.v1')` 本地保存路线/用料草稿；`saveDraft` 为本地模型保存，无 POST 落库调用。
- 是否符合：**部分符合表单结构**——真实工序类型 91 条与路线/工序（route_revision 1460 / route_step 16493）已灌入页面，路线明细表可看前道关系/工时/良率（标准工时空显示待录）；但草稿版本只在本机 `useWorkspaceState`，BOM 表仅 1 行，整包成员/校验表 0。
- 页面自述「此旧编制工作区尚未连接实际 LOCAL 组包、检查、送审和批准生命周期。当前可保存路线与用料草稿，不能把独立来源批准或其他任务的结果套用到本包」「发布 ≠ 已生效」。

## ③ 前序→本节点状态衔接
- 上一节点：ENG-01 产品规格与参数编制（N08：草稿本地不落库；参数定义 0）。
- 应读到的前序结束态：规格草稿版次/正式规格版本、参数定义修订引用。
- 实际：页面规格依据是本地下拉（「已发布规格第7版 / 规格草稿第2版」），无真实 `product_spec` draftId/Revision 读取；参数定义 0；只能从 route-source 取真实路线。
- 断点：ENG-01 草稿未落库 → 本页无法绑定同一真实规格版本；参数定义 0 → 路线参数配置空。

## ④ 本节点→后节点结束态
- 下一节点：ENG-02 工序参数清单（N10）/ 整包审核发布（工程包四成员：规格/路线/BOM/质量），以及 PLN-02 排程使用。
- 应产出的可移交结束态：路线草稿 `draftId/draftRevisionId`、用料草稿版次、组包后的 `engineering_bundle_revision`（含成员与校验报告）、审核/发布结果。
- 现在是否有可读结束态：**无**——`engineering_bundle_revision/member/validation_report` 全 0；路线/用料草稿仅本地历史（`routeHistory/bomHistory`）；`bom_revision/bom_line` 仅 1/1。
- 断点：无组包/送审/批准实体记录，后节点读不到本页真实草稿与整包版本。

## ⑤ 定性 + 方案
- 定性：**状态链断**（真实路线/工序来源已接、路由页面结构完整；但规格绑定为本地假设、参数定义 0、草稿保存与整包过程表全空）。
- 方案：
  1. 保留 `engineering-route-source` 真数据（91 工序类型、route_revision 1,460/route_step 16,493；样本 24 道工序）；标准工时全空如实显示待录，不补假值（验证：E1/E3）。
  2. 草稿落库：把 `saveDraft` 本地保存接到真实路线/用料草稿表，产出 `draftId/draftRevisionId`；绑定 ENG-01 真实规格版本（同稿固定）后再允许保存（另立卡；验证：草稿表行数 >0、规格引用为真 draftId）。**端面要求（2026-12-16 10:15 用户令 R22）**：必须同时开发端面——读接口（草稿列表/详情，含工序行 `standard_minutes`/`yield_ratio`）+ 写接口（创建/保存/提交草稿）+ 页面入口（`EngineeringBundleWorkspace`「工艺路线」表工序行可录入标准工时/良率并保存、显示草稿版本）+ 服务端校验（非负、工时>0、良率 0–100、必填政策）+ 状态流转（草稿→校验→审核→发布）+ 保存后读回验证；**新设计功能不因当前无数据就不开发，数据只用于验证功能**。
  3. 整包链：启用 `engineering_bundle_revision/member/validation_report`（当前 0），按页面 5 环节「核规格基础定义→编路线用料→组合固定工程包→整包检查与独立审核→发布交后岗」落库，产出可读发布版本供 PLN-02/ENG-02 工序参数清单消费（另立卡）。
  4. 参数定义/工序参数清单 0 行需建真数据源（见 N08/N10）；本阶段只写方案，不改代码不写库。
- 待用户决策（汇总至 `Q0-待用户决策.md`）：标准工时/良率无真源（全空）由谁补录；规格依据选「正式第7版 / 草稿第2版」的真实口径；整包审核岗位与时限。（**2026-12-16 10:05 五源复核更正**：标准工时确无真源；良率并非全空——物料级成品率 `wlmz.qcRate` 293 个物料有真实值、报工行 `qaState`/`badReason` 有 25,600 条结果；详见 §⑧ 与 Q0 D-15 修订。）

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是**。页面明列 5 环节（核规格基础定义→编路线与用料→组合固定工程包→整包检查与独立审核→发布与交给后岗），备注「检查通过不等审核通过；正式发布仍需核当前客户条件及全部依据」；但整包成员/校验/批准表 0，协同只在本地状态。
- Q2 若需要，协同怎么建模：发起=产品工程师/编制岗（路线与用料草稿）；承接=整包编制岗（组包）、独立审核/发布岗（整包检查与独立审核）、计划岗（发布后使用）；前置=同一规格版本 + 路线 + 用料 + 质量四份原稿固定；时限=**无真源不编**；证据=草稿版次、整包 revision 成员、validation_report、审核批准与发布回执；关闭=整包发布并交计划使用。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本页产生「交接」（草稿→组包→独立审核→发布）与「待办」（待补工时/待组包/待审核）；当前仅在本地 `useWorkspaceState`，无服务端待办/消息；边界：待办=待办草稿/整包，协同=组包与审核过程，交接=同稿版本移交，消息=提醒。
- Q4 与腾讯 IM 群关系：本页无 IM 群调用；整包送审/审核超时提醒是否推工程/计划群待 Q4 统一设计并写 Q0。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是（路线/用料/工程包清单）**——应有工艺路线表（工序/名称/工时/良率/前道关系）、用料清单表（物料/对应工序/用量/损耗）、草稿版本记录、工程包四成员状态；不是每页都要业务大表，本页为编制表单里的清单。
- 实际是否有数据列表：**有真实路线数据 + 本地草稿记录**——`engineering-route-source` 实返 91 工序类型、50 条路线样本、样本路线 24 道工序；页面「当前工艺路线」表可看真实工序；`bom_revision/bom_line` 仅 1/1；草稿版本记录 `routeHistory/bomHistory` 为空（本地尚未保存）。
- 列表入口/位置：`EngineeringBundleWorkspace` 5 tab「路线草稿与保存记录 / 工序类型编制 / 工艺路线 / 用料清单 / 工程包资料」；「当前工艺路线」表（工序/名称/标准工时/预计良率/操作）、「当前用料明细」表（物料/对应工序/用量/操作）、「草稿版本记录」列表。
- 数据来源端点：`GET /api/tnet/page/engineering-route-source`（工序类型/路线/工序/参数计数）；另 `engineeringBundle.tsx` 声明 `ENGINEERING_BUNDLE_API_PATH='/api/tnet/engineering/bomRevision/get'`（页面工作区未直接调用）；无写接口。
- 真实数据探查：route-source operationTypes 91、routes 50、route XD-01-0436#0104A steps 24、params 0/0/0；note「标准工时本库全空、参数定义与参数清单实体 0 行」；DB route_revision 1460、route_step 16493、bom_revision 1、bom_line 1、engineering_bundle_revision/member/validation_report 0。
- 是否有行内点选/详情入口：**有**——「查看工序」滚动到当前工序详情（工时/良率/温度/前道/作业说明/本工序用料）、「查看用料」定位到用料输入、tab 切换；均为本地编辑，无服务端写。
- 若「应有而无」或「有端面无数据」：**整包成员/校验/草稿落库应有而无**；断点=`engineering_bundle_*` 0、`bom_*` 仅 1/1、草稿只在 `useWorkspaceState`、规格绑定为本地下拉；方案见 §⑤ 第 2/3 步（只写文档，不改代码）。

## 证据
```text
$ sed -n '/path: .\/page\/engineering-bundle/,+3p' client/renderer/src/routes/domains.tsx
    path: '/page/engineering-bundle',
    title: '路线与用料编制',
    render: () => <EngineeringBundleWorkspace />,

$ curl -s "http://localhost:8080/api/tnet/page/engineering-route-source" | python3 -c ...
keys ['operationTypes', 'routes', 'route', 'params', 'note']
operationTypes 91 routes 50
route XD-01-0436#0104A steps 24
params {'definitions': 0, 'profileRevisions': 0, 'values': 0}
note 工序类型与路线来自 route_revision/route_step（W2 后 1,386 条路线）；标准工时本库全空、参数定义与参数清单实体 0 行 —— 页面显示「待录」，不预置假值。

$ /Users/ddt/pgenv18/bin/psql "postgres://mrpmes@127.0.0.1:5432/mes_shard_01" -Atc "select 'route_revision',count(*) from route_revision union all select 'route_step',count(*) from route_step union all select 'bom_revision',count(*) from bom_revision union all select 'bom_line',count(*) from bom_line union all select 'engineering_bundle_revision',count(*) from engineering_bundle_revision union all select 'engineering_bundle_member',count(*) from engineering_bundle_member union all select 'engineering_bundle_validation_report',count(*) from engineering_bundle_validation_report"
route_revision|1460
route_step|16493
bom_revision|1
bom_line|1
engineering_bundle_revision|0
engineering_bundle_member|0
engineering_bundle_validation_report|0

$ grep -rn "api/tnet\|fetch(" client/renderer/src/pages/d/engineeringBundle
useEngineeringRouteSource.ts:11: const API = '/api/tnet/page/engineering-route-source';
useEngineeringRouteSource.ts:42: fetch(url, { headers: { Accept: 'application/json' } })
engineeringBundle.tsx:114: export const ENGINEERING_BUNDLE_API_PATH = '/api/tnet/engineering/bomRevision/get';

$ grep -n "useWorkspaceState\|saveDraft\|engineering.bundle.drafts" client/renderer/src/pages/d/engineeringBundle/EngineeringBundleWorkspace.tsx
: const [s,set]=useWorkspaceState('engineering.bundle.drafts.v1',initialDrafts) ...
: const save=async revise=>{... const next=await saveDraft(s,kind,revise); ...}
（页面下方自述：尚未连接实际LOCAL组包、检查、送审和批准生命周期）
```

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：工艺路线与 BOM 用料按规格版本绑定编制，组合为工程包后按 5 环节校验、独立审核、发布交计划。
- **为什么这样设计**：标准工时/良率无真源不补默认值；草稿绑定真实规格版本；整包发布固定版本，后续引用旧版保留（05 §2–§3、03 §3）。
- **对业务的强化与提升**：1,460 版路线/16,493 道工序可核；工时空白显性待录；工程包成员与审核可追。
- **边界与约束**：不编标准工时/良率；不把本地「正式第7版/草稿第2版」假设当真实依据。
- **旧系统痛点 → 本设计回应**：route_revision 1,460 / route_step 16,493 真底、bom_revision 1 / bom_line 1 占位、engineering_bundle_* 0；旧页把 1 行 BOM 当全量；新设计草稿绑真实 product_spec_revision、整包 4 成员同稿固定后再校验发布。
- **设计依据**：`05-产品工程工艺BOM与技术岗位.md` §2–§3；`03-端到端业务链与统一动作契约.md` §2。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`route_revision` 1,460 / `route_step` 16,493 / `bom_revision` 1 / `bom_line` 1 复核一致；`engineering_bundle_*` 仍 0。
- **审查结论与补强**：方案成立；补强：草稿落库前必须绑定真实 `product_spec_revision`；整包 4 成员同稿固定后再校验发布。
- **Q0 建议 ★最佳复核**：D-06 不适用；D-15 **原为「维持 ★A（标准工时/良率由工艺岗在真实路线草稿录入，不编默认值）」→ 2026-12-16 10:05 五源复核后修订**：标准工时确无真源（维持工艺岗补录）；良率拆出两层——先承接老库 `wlmz.qcRate` 293 个物料成品率到新 `product_yield_standard`，`route_step.yield_ratio` 100 默认值/72 条锚点 1.0 标注与清理，工序级良率再由工艺岗维护（详见 §⑧）；规格依据以真实版本绑定为准。

## ⑧ 五源复核：标准工时 / 良率（2026-12-16 10:05，只读只写文档）

> 用户质疑（2026-12-16 09:57）：标准工时可能真没有，但良率可能有（出厂前客户验收、质检任务不小，检查不会不记录）。按 R16 五源穷尽重查；未改代码/未写库。

| 证据源 | 实测结果 | 结论 |
| --- | --- | --- |
| 1 老库数据 `legacy.full.*` | **标准工时侧**：`pubgyxx.costDay` 91 工序 = 0×49 / 1×42；`khddcpzpgxb.costDay` 67,379 = 0×51,472 / 1×15,907 / NULL×4,973；`produceFinishDetails.workHour` 307,199 行非空（>0 228,264，合计 843,847.12h）；`produceWorkers.workHour` 459,860 行非空（合计 1,291,103.01h）。**良率侧**：`produceRoadMap.yieldRate` 16,347/16,347 全 =100；`produceComGy.yieldRate` 74/74 全 =100；`wlmz.qcRate` 905 行 = NULL×365 / 0×247 / 90×150 / 95×135 / 87×4 / 85×3 / 66.57×1（293 个非零）；`productionrate` 0 行；`qaItemType` 7 行；`qaItem`/`qaItemRecorder`/`wlQuInfo`/`zjlcd`/`ygscjl`/`rllhysj`/`mjqcxx`/`pubzjd` 全 0 行；`produceFinishDetails.qaState` 0×277,620 / 1×3,509 / 2×26,070、`badReason` 25,600 行（8.33%） | 标准工时只有 0/1 天粗粒度；良率在物料级有真实值，路线级全默认 100；实际不良记录在报工行 |
| 2 老库结构 `legacy.schema.*` | `productionrate` 5 列 `goodscode,occurdate,rate,makeoutperson,remark`（empty=true）；`qaItemRecorder` 20 列（recorderNo/itemId/rowCx/itemName/jldw/valScope/handFlag/wfddbh/ddhc/gydm/qaCpdm/flowVouId/flowVouRowCx/strValue/dataValue/recorderUser/qaDate/recorderDate/recorderLastDate/oriRecorderNo，empty=true）；`wlmz` 含 `qcRate/qcTools/pTestFlag/qaItemPdf`；`pubgyxx` 含 `costDay/transTime` | 结构齐全，质检记录/异常成品率库为空 |
| 3 客户端 UI/SQL | 窗体：`TfrmSetFinishedRate`「设置成品率」（成品率% fRateEdt、提示「0代表100%」、产品编码/名称）；`Tfrmprate`「异常成品率」（期间/产品类型/生产年月/实际成品率%，列 goodscode 物料 / occurdate 生产日期 / rate 实际成品率(%) / remark 备注 / makeoutpersonname 数据录入）；`Tfrmgyxg`「工艺工序信息编辑」（Label5「标准工时：」+ Edit costDayTxt + Label「小时」；`Tfrmgx` 列表列「工时(天)」）；质检化验域窗体 `TfrmQaDataCata`（质检记录，grid 17 列含「临检」等）、`TfrmEditQaRecorder`（编辑质检记录）、`TfrmQaItems`（通用质检项目）、`TfrmQaLblSet`（质检报告模板）、`Tfrmhysjml`（铝棒化验数据→rllhysj）。SQL：embedded_sql 第 21 条 `select a.gydm,a.gymc,a.cutFlag,isnull(a.costDay,1) costDay from pubgyxx`；第 533 条 `Tfrmgyxg` 数据源含 `a.costDay`；第 691 条 `update wlmz set hdcpl=… update wlmz set qcRate=…`；第 750 条 `select ... from productionrate`；第 495 条 `update khddnr set initPmDate=(select SUM(costDay) from khddcpzpgxb ...)` | 成品率有专门设置/异常两窗体与写点；标准工时字段在同一工序档案上，单位标注自相矛盾（表单「小时」/列表「工时(天)」） |
| 4 存储过程 | `edit_prate`（7 参数）→ `productionrate`；`edit_new_gyxx`（19 参数）→ `pubgyxx`；`edit_2024FinishDetails`（45 参数）→ `produceFinishDetails`、`produceWorkers` 等 5 表；`edit_2025wlmz`/`edit_wlmz` → `wlmz`、`wlPmNo`、`czrz` | 异常成品率、工序档案、报工（含 qaState/badReason/workHour）均有写路径 |
| 5 线上导出 + 911 对账/归因 | 执行日志：`productionrate`/`qaItem`/`qaItemRecorder`/`wlQuInfo`/`mjqcxx`/`ygscjl` `rows=0`、`qaItemType rows=7`；911：`productionrate 1→0`（结构性不可承接，尝试 1=探针）、`qaItemRecorder 1→0`、`wlQuInfo 1→0`、`qaItemType 7→0`（缺 value_kind）、`qaItem 1→1`、`pubgyxx 91→0`（缺 category）；新库：`route_step.standard_minutes` 非空 **0/16,493**；`route_step.yield_ratio` = 100×16,421 + 1×72（72 全在 `LEGACY_DEFAULT_route_revision` 73 步）；`product_yield_standard` **0** 行；`production_report_line_data.quality_status` accepted 260,965 / hold 3,498 / scrapped 26,068；`nonconformance`/`quality_case`/`inspection_result` 0、`inspection` 1、`quality_characteristic` 1、`quality_plan_revision` 1 | 标准工时未迁（无源）；物料成品率未迁（`product_yield_standard` 0）；工序良率迁了默认 100 + 锚点 1.0；实际质量结果已迁 |

**结论（对 D-15 的更正）**：
1. **标准工时：确认老系统没有真正标准工时**——只有 `pubgyxx.costDay`（0/1 天、单位自相矛盾）与随单复制的 `khddcpzpgxb.costDay`；实际工时（报工 843,847.12h / 工人 1,291,103.01h）大量存在但不是标准。新库 `route_step.standard_minutes` 全 NULL。→ D-15 原「工艺岗在路线草稿补录 / 业务给定额表」成立。
2. **良率：确实有，只是不在「路线预计良率」上**——
   - **物料级计划成品率 `wlmz.qcRate`**（「设置成品率」，0 代表 100%）：905 物料中 293 个有真实值（90×150、95×135、87×4、85×3、66.57×1），多集中在边条类（0802/0804/0808/0805）；**新库 `product_yield_standard` 0 行，未承接 → 迁移遗漏，先承接**；
   - **路线级 `produceRoadMap.yieldRate` 全 100**（16,347）+ `produceComGy.yieldRate` 全 100（74）=默认占位，不是真实良率；新库 `route_step.yield_ratio` 16,421×100 + `LEGACY_DEFAULT_route_revision` 72 步×1.0（锚点脏值，建议按 D-88 同口径清理/确认）；工序级良率仍需工艺岗维护；
   - **异常成品率 `productionrate`**（`Tfrmprate`/`edit_prate`）线上 0 行；
   - **实际质量结果在报工行**：`qaState`（0/1/2）+ `badReason` 25,600 条（8.33%，变形、划伤、异常报废、铝屑…）→ 新 `quality_status` 260,965/3,498/26,068 已承接；**`badReason` 文本未承接**（新表无对应列，登记待定）；
   - **质检化验模块**（`qaItemRecorder` 质检记录、`qaItem` 通用质检项目、`wlQuInfo` 物料质量信息、`zjlcd`、`rllhysj` 铝棒化验、`mjqcxx`）窗体/UI 齐全，但线上导出库全 0 行（仅 `qaItemType` 7 行）——只能证明**该导出库无质检记录**，不能推断历史从未质检；若需真质检记录，只能向业务确认是否在其他库/年度库。
3. **页面表述修正**：`route_step.yield_ratio` 的 100 不是「真实预计良率」，页面/说明不得把它当已维护良率展示；`engineering-route-source` note「标准工时本库全空」保留（属实），但不写「良率全空」。本节点方案 2 仍成立（草稿落库、绑定真实规格版本）。
4. **端面功能（2026-12-16 10:15 用户令，R22）**：工艺岗补录不能只写「由工艺岗在真实路线草稿录入」一句话——必须落端面：① 路线草稿读/写接口（创建、保存、提交）与页面工序行（标准工时 `standard_minutes`、良率 `yield_ratio`）可编辑；② 良率承接端面：`product_yield_standard`（`standard_rate`/`tolerance_pp`/`effective_from`/`status`）的读取、维护、版本/生效与审核接口 + 页面；③ 服务端校验与状态流转（草稿→校验→审核→发布→读回）；④ **无数据照开发**：当前 `standard_minutes` 全 NULL、`product_yield_standard` 0 行只是验证时的空态，不是不开发端面的理由；功能开发完，数据到位即可读写验证（不编假数）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 26px / 字号 30px / 行高 28；surface 7 块、说明 12 处、无 fetch。
  - B 子模块缺失/办理断点：断点：ENG-01 草稿未落库 → 本页无法绑定同一真实规格版本；参数定义 0 → 路线参数配置空。（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：有页签/步骤块但无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：前置 ENG-01 产品规格与参数编制；后置 ENG-02 工序参数清单 / 整包审核发布、PLN-02 排程；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：已有 §⑧ 三步结构；再补顶部「ENG-01 规格 → 路线/用料草稿 → 整包组包 → 审核发布」节点条；参数定义与草稿表/端点补齐（见 D-15/R22）；表单说明收进抽屉。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 2 批已出）**：`04-执行记录/线框图-N09-路线与用料编制-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

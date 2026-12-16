task: N56
# ADM-02 规则参数编制 研究报告

- 检查项：N56（菜单15 / 来源：§7.1 菜单15·配置与终端）
- 左侧菜单：菜单15 · 配置与终端（路由：`rule-drafts`）
- 页段：ADM-02 ｜ 顶部业务链归属：platform（ADM-02 段）
- 前置节点 / 后置节点：菜单14 末节点 ADM-01 账号与权限（N55）；后置 N57 ADM-02 质量完整材料编制（`quality-policy-materials`）
- 检查日期：2026-12-15
- 形态预判（开工备案）：偏「配置/规则型」；准备只读查 `/page/rule-drafts` 路由渲染、`page/ruleDrafts` GET/POST、`config-governance-summary`、rule 26 张表与 `records_data` kind=ruleDraft 行数、schemaCatalog（族/条目）与本地模型；1 张卡、一次只读探针、1 份报告。

## 0. 形态判定
- 形态：配置/规则型
- 判断依据：本节点是平台治理的「受控规则编制子模块」——按 28 个业务族（信用额度/切料余料/盘点容差/能源/费用分摊/质量义务/工资分配…）创建与完整修订规则参数草稿（含适用范围与生效窗、参数 schema、原稿快照），保存不生效，校验/仿真/独立审核/发布/采用另行交接（页面路线 5 步已写明）。

## ① 有没有数据表/数据
- 结论：有底数表（规则定义/版本各 1 条占位、标签模板版本 53 条），无规则草稿与治理链数据。
- 实查证据：E1、E2、E3（见 `## 证据`）：
  - 真实表名（`information_schema` 确认）：规则域 26 张——`business_rule_definition`、`business_rule_revision`、`business_rule_binding`、`rule_revision_control`、`rule_submission`、`rule_resolution`、`rule_approval_binding`、`rule_change_review`、`rule_evaluation_case`、`rule_evaluation_run`、`rule_scenario_case`、`rule_scenario_suite_revision`、`rule_capability_profile_control/revision`、`rule_definition_profile_adoption`、`rule_definition_simulation_adoption`、`rule_publisher_key_control/revision`、`rule_simulation_*` 等；另有各域策略表（`access_policy_revision`、`credit_policy_revision`、`cutting_policy_revision`、`commission_policy_revision`、`quality_evidence_policy_revision` 等）与 `label_template_revision`。
  - 行数 / 样本（E1）：`business_rule_definition` **1**（`LEGACY_DEFAULT_business_rule_definition`，`rule_kind=cutting`）、`business_rule_revision` **1**（同为 LEGACY 占位）；其余 24 张 rule 表全 **0**（`business_rule_binding` 0 = 没有任何规则真正生效）；`label_template_revision` **53**；`records_data` kind=`ruleDraft` **0 行**。
  - `page/config-governance-summary` 真返（E2）：`ruleDefinitions 1 / ruleRevisions 1 / ruleBindings 0 / labelRevisions 53 / accessPolicies 0 / creditPolicies 0 / cuttingPolicies 0 / commissionPolicies 0 / engineeringParams 0 / importTemplates 0`；note 自述「配置资产几乎全空：规则绑定 0 条（没有任何规则真正生效）」。
  - 老库对照（E3）：`records_data` 17 万级 legacy kind 中无规则草稿/规则参数类 kind（仅 `legacy.full.materialNeedBindScsb 1312` 等无关），规则族数据不在老库。

## ② 页面是否符合该形态
- 页面实际调用的端点：页面组件 `RuleDraftsWorkspace`（`ruleDraftsVisual/RuleDraftsWorkspace.tsx`，`grep -c fetch(` = **0**，主办理区全本地 `useWorkspaceReducer('adm02-rule-drafts-v1')`）；路由层用 `<RealDataNote url="/api/tnet/page/ruleDrafts?pageSize=1">` 调 1 次 `GET /api/tnet/page/ruleDrafts`，实返 `{items: [], total: 0}` → 页头显示「现有数据规则草稿 0 条」。另：`generatedClient.tsx` 也注册了同路径 `/page/rule-drafts` → 旧版 `RuleDraftsPage`（会调 GET/POST），但 router `table.find` 按声明顺序先命中 `DOMAIN_ROUTES`（visual 版），旧页被遮住。
- 是否符合：**部分符合（有端面错位）**：页面形态、业务族目录与编制表单齐全，但 56 组 schema（28 族×2 相）+ 8 条待办常量（`RD_TODO`）+ 6 条例外（`RD_EXCEPTIONS`）+ 本地 `history` 保存全为本地合成（`RULE-DRAFT-CASE-*`、页头写「本次案例 · 规则编制与查阅」、身份「主体（未接入） / 一厂」）；服务端幂等写端点 `POST /api/tnet/page/ruleDrafts`（kind=`ruleDraft`，字段 ruleKey/title/expression，状态枚举 DRAFT/PENDING_REVIEW/PUBLISHED/ARCHIVED）存在但**未接**。
- 若「无数据」：为什么没数据（链路）：页面 → `RealDataNote` → `GET page/ruleDrafts` → 服务端 `rule-drafts.page.ts` `readList(kind='ruleDraft')` → `records_data` kind ruleDraft **0 行** → 空集；老库无规则草稿可迁；新表 `business_rule_definition/revision` 仅各 1 条 LEGACY 占位、`business_rule_binding` 0，规则从未发布/绑定；规则参数编制在系统里**从未真正发生**。

## ③ 前序→本节点状态衔接
- 上一节点：菜单14 ADM-01 账号与权限（N55）；本域（platform）前序为 N49 HR-01（员工主档）与 N55（权限底数）。
- 上一节点结束态（状态字段/关联 id）：账号 466（active 465）、角色 54、权限点 162、`user_role` 5；治理动作（角色修订/规则/派任/委托/紧急授权/复核）全 0；无可移交的治理单据。
- 本节点能否读到：**能读到配置治理底数**（`config-governance-summary` 1/1/0/53）；但读不到「本页编制岗的编制权限」（页面 `source.authority` 为本地合成值，未接 N55 的权限/派任表——`access_role_assignment` 0）；也读不到上游规则定义（`business_rule_definition` 只有 1 条 LEGACY cutiing 占位，28 族定义/采纳/制度来源均无表行）；证据 E2/E4。

## ④ 本节点→后节点结束态
- 下一节点：N57 ADM-02 质量完整材料编制（`quality-policy-materials`）；同菜单后续 N58 主资料与受控导入、N59 终端设备与内部通知、N60 ADM-03 校验审批与能力治理（`configuration-governance`）。
- 本节点办完应产出的可移交状态：规则草稿记录（`records_data kind=ruleDraft`，字段 id/ruleKey/title/expression/status/version/updatedAt；或正式链路落 `business_rule_definition`+`business_rule_revision`+`rule_revision_control`）——带原请求号、幂等键、回执与版本 CAS，供后续校验/仿真/独立审核/发布/绑定接力。
- 现在是否有可读结束态：**无**——kind `ruleDraft` 0 行、26 张 rule 表 25 张为 0、`business_rule_binding` 0；`GET page/ruleDrafts` total 0、`GET page/ruleComparison` total 0；无任何一次保存回执；证据 E1/E2/E5。

## ⑤ 定性 + 方案
- 定性：**状态链断**（页面有端面错位：真口径条已接但仅显示 0 条，56 组编制条目全本地合成，真写端点未接）
- 方案：
  1. **保留现有真口径**：`RealDataNote` 的 `page/ruleDrafts` 计数与页头保留；不写死业务数字、不造静态草稿。
  2. **最小闭环先接 `POST /api/tnet/page/ruleDrafts`**（已有幂等写端点，不改页面结构/UI）：把本地 `history` 保存入口改为调用该 POST（字段 `ruleKey/title/expression` 从本地 28 族草稿的 family/名称/参数 JSON 派生；`Idempotency-Key` 用页面原幂等键），保存后回读 `GET page/ruleDrafts` 显示真实草稿列表；状态先落 `DRAFT`，页面「保存不生效」语义不变。
  3. **正式链留待 N60**：26 张治理表（definition/revision/control/submission/resolution/approval_binding/change_review/evaluation_scenario/simulation/profile/publisher_key）与 28 族定义/采纳/制度来源由业务确认后，另立卡接到 ADM-03 校验审批与能力治理；本页仍只做「创建/完整修订草稿」。
  4. **口径明确**：`business_rule_definition` 1 条 LEGACY cutiing 占位与 `label_template_revision` 53 条与本页 28 族的关系标注；28 族参数 schema/范围/生效窗/精度/空值语义由业务确认（页面已写明「空值不等于零，也不等于全权」）。
  5. **验证**：`POST page/ruleDrafts` 落 1 条 → `GET total` 由 0 变 1、`records_data kind=ruleDraft` 出现 1 行；研究阶段只写方案不动码。成本：前端把保存入口接 POST ≈ 0.5 人日；26 张治理表落库另立卡（约 1–2 人日，不在本研究阶段执行）。
- 待用户决策：D-63（已同步登记 `Q0-待用户决策.md`）：ruleDraft kind vs 26 张治理表主从、28 族/56 条目是否就是全部业务规则族且是否对齐老库、草稿状态机（服务端枚举 DRAFT/PENDING_REVIEW/PUBLISHED/ARCHIVED 谁推进）、岗位与时限无真源、`/page/rule-drafts` 两套路由（visual 与 generatedClient 旧页）合并、`business_rule_definition` 1 条 LEGACY 占位剪除、`label_template_revision` 53 是否归本页。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是**。依据：页面路线第 4–5 步写明「仅保存草稿；专用校验、仿真、独立审核、发布与实际采用由原责任流程分别办」——这是天然多岗接力（编制岗→校验/仿真岗→独立审核岗→发布岗→采用岗）；现在 rule 治理表 25/26 为 0、绑定 0，单表表达不了独立审核与发布代次；且草稿内容变化后「旧校验/试算/批准可用资格失效，原报告历史保留」，必须靠跨岗协同与版本凭据承载。
- Q2 若需要，协同怎么建模：发起＝规则编制岗（按 28 族/业务领域建创建或完整修订草稿，须读齐本族定义/采纳/制度来源）；承接＝校验岗、仿真岗、独立审核岗、发布岗（不得与编制同一自然人）；前置＝本族来源完整（`source.complete/authority/profileEnabled`）、版本 CAS 与当前代次一致；时限＝**无真源不编，待用户决策（D-63）**；证据＝草稿保存回执（receiptId + 原请求号 + 原稿快照）、校验/仿真/批准回执、发布后的绑定记录；关闭＝本节点以保存草稿为结束态（草稿已保存待校验送审），后续独立审核/发布由对端关，草稿被退回可重开修订。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本节点产生「待校验送审」待办（页面 `RD_TODO` 8 条保存后状态即改「草稿已保存，待校验送审」——目前是本地常量，应改真待办）；交接面为编制岗→校验/仿真/审核/发布岗；消息仅作通知，不改状态；「保存草稿≠规则生效」边界必须保持（不得以消息或待办关闭代替批准）。
- Q4 与腾讯 IM 群关系：**需推送部门群**（平台治理/规则编制群）：草稿保存后推送「待校验/待审核」通知，审核/发布结果回执回群；群内是否可认领——校验/仿真/审核任务可在群内认领（认领落回执），但须与独立审核（不得自审自批）约束一致；紧急的版本冲突/已有活动审批由群内知会。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**——配置/规则型：应有「业务族清单（28 族）」与「草稿列表/历史与例外」两个列表入口，前者选对象、后者看原稿与保存历史。
- 实际是否有数据列表：**部分有**——业务族队列有本地目录（28 族 / 56 条目，来自 schemaCatalog），但无真实草稿列表（`GET page/ruleDrafts` total 0）；`PlatformTodo` 的 8 条待办为本地常量 `RD_TODO`；页签「历史与例外」的保存历史是本地 `history` 数组。
- 列表入口/位置：左侧「按业务进入编制」队列（按责任领域筛选、查找业务）；页签「编制参数」「历史与例外」；`PlatformTodo` 待办区；`RD_EXCEPTIONS` 例外区。
- 数据来源端点：`GET /api/tnet/page/ruleDrafts`（页面经 `RealDataNote` 实际调用，实返 total 0）；`POST /api/tnet/page/ruleDrafts` 已存在未接；`GET /api/tnet/page/ruleComparison`（实返 0）、`GET /api/tnet/page/config-governance-summary`（真口径 1/1/0/53，未接本页）。
- 真实数据探查（E1/E2/E5）：规则表 26 张中 25 张为 0；`business_rule_definition` 1（LEGACY cutiing）、`business_rule_revision` 1、`label_template_revision` 53；`records_data kind=ruleDraft` 0 行；老库无对应规则 kind。
- 是否有行内点选/详情入口：**有**（业务族选入编制、历史行点开 Dialog 看原请求/原返回/原稿快照），但对象是本地合成 case（`RULE-DRAFT-CASE-*`），不是真实草稿。
- 若「应有而无」或「有端面无数据」：为什么没数据——`ruleDraft` 0 行 + 26 表仅占位 + 无写入口（POST 未接）；缺口方案（只写文档）：①保存入口改调 `POST page/ruleDrafts`（幂等键随行）；②`RD_TODO` 8 条改从真端点读草稿状态；③28 族定义/采纳/制度来源从业务确认或老库迁；④`generatedClient` 同路径旧页合并去重。

## 证据
```text
$ grep -n "rule-drafts" client/renderer/src/routes/domains.tsx
917:    path: '/page/rule-drafts',
$ sed -n '917,926p' client/renderer/src/routes/domains.tsx
  {
    path: '/page/rule-drafts',
    title: '规则参数编制',
    render: () => <><RealDataNote
      url="/api/tnet/page/ruleDrafts?pageSize=1"
      pick={(d: any) => `现有数据规则草稿 ${d.total ?? 0} 条（ruleDraft 表为空时页面按空态展示）`}
    /><RuleDraftsWorkspace /></>,
  },
$ grep -c "fetch(" client/renderer/src/pages/d/ruleDraftsVisual/RuleDraftsWorkspace.tsx
0
$ curl -s -m 8 "http://localhost:8080/api/tnet/page/ruleDrafts"
{"items": [], "total": 0}
$ curl -s -m 8 "http://localhost:8080/api/tnet/page/config-governance-summary"
{"summary":{"ruleDefinitions":1,"ruleRevisions":1,"ruleBindings":0,"labelRevisions":53,"accessPolicies":0,"creditPolicies":0,"cuttingPolicies":0,"commissionPolicies":0,"engineeringParams":0,"importTemplates":0},"note":"配置资产几乎全空：业务规则定义 1 条、规则版本 1 个、**规则绑定 0 条（没有任何规则真正生效）**，标签模板版本 53 个；...本页的规则套件、评估与受控效力均为办理流程演练，不是任何一次真实的规则发布或评估结果。"}
$ psql "postgres://mrpmes@127.0.0.1:5432/mes_shard_01" -Atc "select table_name, (...) count(*) from information_schema.tables where table_schema='public' and table_name in ('business_rule_definition','business_rule_revision','business_rule_binding','rule_revision_control','rule_submission','rule_resolution','rule_approval_binding','rule_change_review','rule_evaluation_case','rule_evaluation_run','rule_scenario_case','rule_scenario_suite_revision','rule_capability_profile_control','rule_capability_profile_revision','rule_definition_profile_adoption','rule_definition_simulation_adoption','rule_publisher_key_control','rule_publisher_key_revision','rule_simulation_governance_execution','rule_simulation_profile_control','rule_simulation_profile_revision','rule_simulation_profile_resolution','rule_profile_required_case','rule_profile_status_resolution') order by 1"
business_rule_binding|0
business_rule_definition|1
business_rule_revision|1
rule_approval_binding|0
rule_capability_profile_control|0
rule_capability_profile_revision|0
rule_change_review|0
rule_definition_profile_adoption|0
rule_definition_simulation_adoption|0
rule_evaluation_case|0
rule_evaluation_run|0
rule_profile_required_case|0
rule_profile_status_resolution|0
rule_publisher_key_control|0
rule_publisher_key_revision|0
rule_resolution|0
rule_resolution_binding_transition|0
rule_resolution_evidence|0
rule_revision_control|0
rule_scenario_case|0
rule_scenario_suite_revision|0
rule_simulation_governance_execution|0
rule_simulation_profile_control|0
rule_simulation_profile_resolution|0
rule_simulation_profile_revision|0
rule_submission|0
$ psql ... -Atc "select * from business_rule_definition limit 2"
618794d3-269a-52c2-9fb0-1a98668056e4|11111111-1111-4111-8111-111111111111|...|1|LEGACY_DEFAULT_business_rule_definition|LEGACY_DEFAULT_business_rule_definition|cutting|LEGACY_DEFAULT_business_rule_definit...
$ psql ... -Atc "select count(*) from records_data where kind='ruleDraft'; select count(*) from label_template_revision"
0
53
$ node -e "decode ruleDraftsVisual/dataDictionary.json (schemaCatalog)"
root keys [ 'schemaCatalog' ]
catalog keys [ 'status', 'pageId', 'identities', 'families', 'entries' ]
entries 56
families 28 { approvalDelegation: 2, costAllocation: 2, countVariance: 2, credit: 2, cutting: 2, demand: 2, energyMeter: 2, engineeringSpec: 2, equivalence: 2, interestCommission: 2, knowledgeAI: 2, moldLife: 2, partitionCapacity: 2, priceTax: 2, productionTolerance: 2, qualityConcession: 2, qualityExemptionScope: 2, qualityObligation: 2, quality_applicability: 2, quality_resolver: 2, route_required: 2, sampling_sharing: 2, sharedAllocation: 2, subcontractLoss: 2, trustGovernance: 2, wageSharing: 2, exposureRisk: 2, shipmentPolicy: 2 }
phases { createDraft: 28, reviseDraft: 28 }
entry0 family/phase/unit/av [ 'approvalDelegation', 'createDraft', 'UNIT515-2fa934b84ae6ea1ac9048712', 'AV460-89cbb08af492aa4b7e49' ]
$ grep -n "RD_TODO\|RD_EXCEPTIONS" client/renderer/src/pages/d/ruleDraftsVisual/RuleDraftsWorkspace.tsx
6:const RD_TODO=[{id:'credit',no:'（规则单未取得）',name:'客户信用额度草稿',note:'销售域 · 本法人额度与账期',...}]   # 8 条
7:const RD_EXCEPTIONS=[{title:'保存草稿 ≠ 规则生效',...},...]   # 6 条
$ grep -rn "rule-drafts" client/renderer/src/routes/generatedClient.tsx
440:    render: () => <RuleDraftsPage {...({ client: liveClient, ... })} />,   # 旧版 RuleDraftsPage 同路径；router table.find 先命中 DOMAIN_ROUTES
$ grep -n "\.find(" client/renderer/src/router.tsx
780:  return table.find((route) => route.path === routeBase(resolveAliasPath(path, table)));
$ curl -s -m 8 "http://localhost:8080/api/tnet/page/ruleComparison"
{"items":[],"total":0,"note":"ruleDraft 表当前为空时返回空集；对比对象是同 ruleKey 的多个版本","page":1,"pageSize":200}
```

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：企业规则/参数族编制→送审→批准→发布受控配置。
- **为什么这样设计**：规则版本化与采纳分离，配置不能直接改在线值（15-AI辅助能力与执行治理 / U21 规则契约）。
- **对业务的强化与提升**：`POST /page/ruleDrafts` 已有写端点；`ruleDraft` kind 可作最小闭环。
- **边界与约束**：`business_rule_definition` 1 LEGACY、26 治理表 0；56 组合成条目隔离。
- **旧系统痛点 → 本设计回应**：business_rule_definition 1 条 LEGACY、26 治理表 0、page/ruleDrafts 0、POST 存在；旧页规则编制无表；新设计先以 kind=ruleDraft 最小闭环，正式链等业务口径落 N60，幂等键随行。
- **设计依据**：`15-AI辅助能力与执行治理.md` §2；`97-U21` 企业规则参数契约。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`page/ruleDrafts` total 0；`POST page/ruleDrafts` 存在（幂等）；`business_rule_definition` 1（LEGACY cutiing）；26 治理表 0。
- **审查结论与补强**：方案成立。补强：先用 kind=ruleDraft 最小闭环；正式链（definition/revision/control/submission）待业务口径落 N60；幂等键随行。
- **Q0 建议 ★最佳复核**：D-63 维持 ★A（先用 ruleDraft kind 最小闭环接 POST/GET，幂等键随行；28 族定义/26 治理表待业务确认后在 N60 落库）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：路由由根组件/子组件拼装（代码指标未单文件解析）；报告已证页面 0 请求或主区本地 state。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：为什么没数据——ruleDraft 0 行 + 26 表仅占位 + 无写入口（POST 未接）；缺口方案（只写文档）：①保存入口改调 POST page/ruleDrafts（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：菜单14 末节点 ADM-01 账号与权限（N55）；后置 N57 ADM-02 质量完整材料编制（quality-policy-materials）；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：接 `POST page/ruleDrafts` 写端点与真草稿列表；顶部「规则定义 → 参数草稿 → 校验 → 发布」节点条；56 组本地数据改真读取；紧凑表格+抽屉。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 3 批已出）**：`04-执行记录/线框图-N56-规则参数编制-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

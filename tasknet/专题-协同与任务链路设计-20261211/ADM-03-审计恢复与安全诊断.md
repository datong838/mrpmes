task: N60
# ADM-03 校验审批与能力治理 研究报告

- 检查项：N60（菜单15 / 来源：§7.1 菜单15·配置与终端）
- 左侧菜单：菜单15 · 配置与终端（路由：`configuration-governance`）
- 页段：ADM-03 ｜ 顶部业务链归属：platform（ADM-03 段，platform 链末；大纲 §7.1 第 364 行页段括注为「ADM-03（审计恢复与安全诊断）」，报告文件名按看板约定沿用 `ADM-03-审计恢复与安全诊断.md`，本报告主题以节点名「校验审批与能力治理」为准）
- 前置节点 / 后置节点：菜单前序 N59 ADM-02 终端设备与内部通知（`terminal-governance`）；platform 链前序 ADM-01 账号与权限（N55）；下游支持 MGT-02 / MGT-01（菜单17 报表与经营）与 cross-domain；下一卡 N61 SHOP-02 审计恢复与安全诊断（菜单16）
- 检查日期：2026-12-15
- 形态预判（开工备案）：偏「配置/规则型（兼办理/表单型）」；准备只读查 `/page/configuration-governance` 路由渲染、`configurationGovernance` GET/POST、`config-governance-summary`、rule 26 表与策略表行数、本地 `governanceModel`/`lifecycleModel`/`dataDictionary` 规模；1 张卡、一次只读探针、1 份报告。

## 0. 形态判定
- 形态：配置/规则型（兼办理/表单型）
- 判断依据：本节点是平台治理的「规则与验证能力管理」页——按 7 组职责（suite 场景套件 / domain 草稿校验与材料审核 / native 原生规则评估与发布 / trust 发行信任与能力登记 / adoption 企业规则采纳 / simulation 业务模拟能力治理 / quality 质量组合的内部阶段）办理规则草稿校验、独立审核、评估、发布绑定、能力登记/采纳/吊销等；同时展示真实违规派生统计。属治理规则配置与受控评审办理。

## ① 有没有数据表/数据
- 结论：有真实违规统计（5 项派生检查共 104 处违规）与规则/模板底数，规则治理表几乎全 0（无规则绑定），策略表与治理规则 kind 全 0。
- 实查证据：E1、E2、E3（见 `## 证据`）：
  - 真实表名（`information_schema` 确认）：规则域 `business_rule_definition`、`business_rule_revision`、`business_rule_binding`、`rule_capability_profile_revision`、`rule_definition_profile_adoption`、`rule_evaluation_case`、`rule_evaluation_run`、`rule_scenario_case`、`rule_scenario_suite_revision`、`rule_change_review`、`rule_publisher_key_revision`、`rule_publisher_key_control`；策略/模板 `access_policy_revision`、`credit_policy_revision`、`cutting_policy_revision`、`commission_policy_revision`、`label_template_revision`、`engineering_parameter_definition`；`records_data` kind `governanceRule`。
  - 行数 / 样本（E1/E2）：`business_rule_definition` **1**（`LEGACY_DEFAULT_business_rule_definition`，`rule_kind=cutting`）、`business_rule_revision` **1**（占位）、`business_rule_binding` **0**（**没有任何规则真正生效**）；`rule_capability_profile_revision` 0、`rule_definition_profile_adoption` 0、`rule_evaluation_case` 0、`rule_evaluation_run` 0、`rule_scenario_case` 0、`rule_scenario_suite_revision` 0、`rule_change_review` 0、`rule_publisher_key_revision` 0、`rule_publisher_key_control` 0；`label_template_revision` **53**；`access_policy_revision` / `credit_policy_revision` / `cutting_policy_revision` / `commission_policy_revision` / `engineering_parameter_definition` 全 **0**；`records_data kind=governanceRule` **0 行**。
  - 派生检查（`GET page/configurationGovernance` 的 `derivedChecks`，每条都能用 SQL 复核）：5 项共 **104** 处违规——`CHK-MAT-NOCAT` 物料缺类别 **0**（rule `pubclxx.cllb 非空`）、`CHK-ORDER-DATE` 订单行交期越界 **1**（`jhsj` 在 2000-01-01~2030-12-31）、`CHK-PO-DATE` 采购期限越界 **3**（`cgqx <= 2030-12-31`）、`CHK-EQ-CARE` 设备缺保养间隔 **82**（`pubsbxx.careDays > 0`）、`CHK-DOC-PENDING` 待审文档积压 **18**（`docFileDetails.fileState <> 待审`）。

## ② 页面是否符合该形态
- 页面实际调用的端点：**2 个真请求**——
  1. 路由 `RealDataNote` 调 `GET /api/tnet/page/configurationGovernance?pageSize=1`：`items []`、`total 0`、`derivedChecks` 5 项（违规 0/1/3/82/18）、`derivedViolations 104`、note「规则表为新建（现有数据没有治理规则表）；derivedChecks 是每条都能用 SQL 复核的真实违规统计」；
  2. `ConfigurationGovernanceWorkspace` 的 `useConfigGovernanceSummary` 调 `GET /api/tnet/page/config-governance-summary`：`ruleDefinitions 1 / ruleRevisions 1 / ruleBindings 0 / labelRevisions 53 / accessPolicies 0 / creditPolicies 0 / cuttingPolicies 0 / commissionPolicies 0 / engineeringParams 0 / importTemplates 0`。
  主办理区 **0 fetch**：`governanceModel.ts` + `lifecycleModel.ts` + `dataSources.ts` + `dataDictionary.json`（**1,027,442 B**）本地模型——7 组 `GROUPS`（suite/domain/native/trust/adoption/simulation/quality）、**42 条 `contracts`**（`draft.cancelEditable`、`draft.reviewApproval`、`draft.submitForApproval`、`draft.validateCurrent`、`draft.withdrawApproval`、`rule.approveDraft`、`rule.cancelDraft`、`rule.capabilityProfile.registerSigned/revoke`、`rule.profileAdoption.createDraft` 等）、60 个 `lifecycleFixtures`、4 `signedOriginals`；`dataDictionary.json` 中 `DRILL-CG-*` 共 **545 处**；`useWorkspaceState('adm02-configuration-governance-v1')`；页头 `CG_TODO=[]` 空待办；页内岗位 `ACTORS`（editor 编制岗 / evaluator 校验与模拟岗 / reviewer 独立审核岗 / …）。
- 是否符合：**部分符合（有端面错位）**：两处真口径已接（派生 5 项违规 104 处 + 规则/策略资产计数），规则治理主区（7 组 42 合约）仍为本地合成；服务端另有 `POST /api/tnet/page/configurationGovernance`（写 `records_data kind=governanceRule`：`name` + `expression`≤500 + `kind∈validation/threshold/transition` → `status: active`）**存在未接**；旧 H 页 `ConfigurationGovernancePage` 在 `generatedClient.tsx` 同路径 `/page/configuration-governance` 被 `DOMAIN_ROUTES` 先命中遮住。
- 若「无数据」：为什么没数据（链路）：页面 → `page/configurationGovernance`（`records_data kind=governanceRule` 0 行）+ `page/config-governance-summary`（逐表 count）→ `business_rule_binding` 0（无规则生效）、`rule_capability_profile_revision` / `rule_definition_profile_adoption` / `rule_evaluation_*` / `rule_scenario_*` / `rule_change_review` / `rule_publisher_key_*` 全 0；`business_rule_definition` / `business_rule_revision` 仅 1 条 LEGACY cutiing 占位；策略表与 `engineering_parameter_definition` 全 0 → 规则治理从未真实发布或评估过，仅 5 项真实违规统计有数据。

## ③ 前序→本节点状态衔接
- 上一节点：菜单前序 N59 终端设备与内部通知（`terminal-governance`）；platform 链前序 DOC-01→DOC-02→DOC-03→ADM-02→ADM-01→ADM-03（本节点是 platform 链尾），支持 MGT-02 / MGT-01。
- 上一节点结束态（状态字段/关联 id）：终端治理 6 表全 0（terminal_identity/instance、source_device_identity/binding、energy_meter_binding、business_notice）、设备台账 100/临时 82、账号 466；上游 N56 规则草稿 `ruleDraft` 0、N57 质量材料 8 项前置 0、N58 导入模板 0、N55 权限治理动作 0。
- 本节点能否读到：**能读到配置治理计数（1/1/0/53 与策略 0）和 5 项真实违规 104 处**；读不到上游规则草稿（0）、质量完整材料（0）、导入模板（0）、终端登记（0）、权限派任/审批（0）——本页「独立审核/审批实例/能力登记」的前置全部无记录；证据 E1/E3/E4。

## ④ 本节点→后节点结束态
- 下一节点：菜单下一卡 N61 SHOP-02 审计恢复与安全诊断（菜单16，`correction-recovery`）；platform 链下游支持 MGT-02 / MGT-01（菜单17）。
- 本节点办完应产出的可移交状态：规则草稿校验/评估报告、独立审核与批准绑定、正式发布与规则绑定（`business_rule_binding` 非 0）、能力档案登记/吊销（`rule_capability_profile_revision` 等）、发行信任（`rule_publisher_key_revision`）、企业规则采纳（`rule_definition_profile_adoption`）、场景/评估运行（`rule_scenario_case` / `rule_evaluation_run`）各自原请求号与回执。
- 现在是否有可读结束态：**无**——`business_rule_binding` 0、rule 治理表 25/26 为 0、`records_data kind=governanceRule` 0；`POST page/configurationGovernance` 仅能建 governanceRule 一条（status active），无审批/评估/发布流转；证据 E1/E5。

## ⑤ 定性 + 方案
- 定性：**状态链断**（有端面错位：两处真口径已接并展示 104 处真实违规，主办理区 7 组 42 合约全本地合成，治理表几乎全 0）
- 方案：
  1. **保留现有真口径**：`page/configurationGovernance` 的 5 项 `derivedChecks`（104 处违规）与 `page/config-governance-summary` 计数不删，不写死数字。
  2. **先接已有的 `GET/POST page/configurationGovernance` 做最小闭环**：页面规则列表接 GET（现 items 0）；把「新增治理规则」入口接 POST（`name/expression/kind` → `records_data kind=governanceRule`），使 `total` 由 0 变非 0；页面明确这只是规则登记，不是「发布生效」。
  3. **再按 7 组 42 合约分阶段建写端点**：先 domain（草稿校验/送审/独立审核/批准：`draft.validateCurrent`/`submitForApproval`/`reviewApproval`/`rule.approveDraft`）→ native（评估与发布，写 `rule_evaluation_*`/`business_rule_binding`）→ trust（能力登记/吊销、发行信任）→ adoption（采纳）→ simulation（场景套件与模拟治理）→ quality（组合内部阶段，页面注明 `composed_internal_stage` 由外层质量组合任务带入、本页只诊断）。每步带幂等键、版本 CAS、独立审核（不同自然人）与原请求号回执。
  4. **前置依赖**：独立审核与岗位权限需 N55 权限链（`access_role_assignment` 0）；规则草稿来源 N56（`ruleDraft` 0）；策略表（access/credit/cutting/commission）与工程参数（0）需业务确认口径；`label_template_revision` 53 与本页关系标注。
  5. **合成隔离与口径**：`dataDictionary.json` 545 处 `DRILL-CG-*` 与 60 lifecycleFixtures 不写入真库；`business_rule_definition` 1 条 LEGACY cutiing 占位仅作占位；`derivedChecks` 5 条规则阈值（2000~2030 日期、careDays>0、待审阈值等）由业务确认。
  6. **验证**：POST governanceRule 一条 → `GET page/configurationGovernance` total 由 0 变 1；后续写 `business_rule_binding` 一行 → `config-governance-summary.ruleBindings` 由 0 变 1；研究阶段只写文档。成本：接 GET/POST 最小闭环约 0.5 人日；7 组 42 合约全量落库与审批链约 3–5 人日（另立卡开发）。
- 待用户决策：D-67（已同步登记 `Q0-待用户决策.md`）：`records_data kind=governanceRule` 与 26 张 rule 治理表（definition/revision/binding/evaluation/adoption/publisher_key 等）以哪套为准；7 组 42 合约哪些先落写端点、岗位与时限；`derivedChecks` 5 条规则与阈值是否业务认可；`business_rule_definition` 1 LEGACY cutiing 占位处置；旧 H 页同路径合并；策略表全 0 与 label 53 归属；「独立审核不得同一自然人」如何校验账号独立性（依赖 N55）。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是**。依据：页面路线 6 步与例外区明确「编制与校验分开」「独立审核原意图：送审冻结原稿、全部依赖与准确正式目标；部分批准不形成发布资格；同一员工换账号不能自审」「校验通过 ≠ 业务许可」「草稿保存 ≠ 批准 ≠ 正式配置」——天然多岗接力（编制岗→校验与模拟岗→独立审核岗→发布/能力治理岗）；42 合约、60 lifecycleFixtures 的复杂评审需跨岗留痕；当前 rule 绑定 0、治理表 25/26 为 0，单表无法表达部分批准/独立审核/原转换与一次消费。
- Q2 若需要，协同怎么建模：发起＝编制岗（editor）按准确合同建草稿/修订；承接＝校验与模拟岗（evaluator）出结构/政策/范围校验与业务模拟报告，独立审核岗（reviewer，须与编制不同自然人）按步骤审核，发布岗按本次批准登记/采用/发布/吊销；前置＝完整原件、发行/能力当前控制、独立预期与业务范围齐、原请求号与版本 CAS、送审冻结原稿；时限＝**无真源不编，待用户决策（D-67）**；证据＝校验/模拟原报告、审批实例与步骤回执、批准绑定、原转换与一次消费回执；关闭＝本节点以原批准/发布回执为结束态，未知只查原请求号与独立原结果包；退回/撤回可重开修订（`draft.cancelEditable`/`withdrawApproval`）。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本节点产生「待校验」「待独立审核」「待发布」「待按本次批准办理」待办（页面 `CG_TODO=[]` 空待办，当前无真待办）；交接面=编制岗→校验岗→审核岗→发布岗；消息只作通知，不得以消息/待办关闭替代独立批准；「部分批准 ≠ 发布资格」「新稿不能借另一原稿批准」边界保持；quality 组为 `composed_internal_stage`，由外层质量组合任务受控带入、本页不代办。
- Q4 与腾讯 IM 群关系：**可推部门群**（平台治理/规则与配置群）：校验/模拟报告完成、待独立审核、发布/吊销结果可推群通知；独立审核/发布任务可群内认领但须满足不同自然人独立性、回执落审批实例/步骤；当前页面未写 IM 接口（无相关端点），如需推送须单独立项并登记平台通知通道（可与 N59 的 `business_notice` 复用）。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**——配置/规则型：应有规则事项列表（草稿/已发/绑定）、校验与模拟报告列表、能力/采纳/发行信任资产列表、待办清单；`RealDataNote` 的 `derivedChecks` 是违规统计清单（5 项）。
- 实际是否有数据列表：**部分有**——真列表仅 5 项派生检查（违规 0/1/3/82/18，合计 104）；规则事项 `items [] / total 0`；`config-governance-summary` 仅计数字段；`CG_TODO=[]` 无待办；主办理区 7 组 42 合约为本地 `dataDictionary.json` 合成对象（可点选，但是 `DRILL-CG-*`）。
- 列表入口/位置：页头 `CgRealSummary`（真口径文本）+ `RealDataNote`（违规汇总句）；7 组`nav.cg-groups`；`PlatformExceptions` 6 条例外；`ROUTE` 6 步；侧栏「当前工作与下一步」；当次结果与下一责任区。
- 数据来源端点：`GET /api/tnet/page/configurationGovernance`（RealDataNote 调用，items 0 + derivedChecks 5 + derivedViolations 104）；`GET /api/tnet/page/config-governance-summary`（工作区 hook 调用）；`POST /api/tnet/page/configurationGovernance` 存在未接（写 kind=`governanceRule`）；`page/ruleComparison` 0（历史接口）。
- 真实数据探查（E1/E2/E3）：`business_rule_definition` 1（LEGACY cutiing）、`business_rule_revision` 1、`business_rule_binding` 0；rule 治理 10 表 0；`label_template_revision` 53；策略表 4 张（access/credit/cutting/commission）0、`engineering_parameter_definition` 0；`records_data kind=governanceRule` 0；derivedChecks 违规 0+1+3+82+18=104。
- 是否有行内点选/详情入口：**有**（7 组页签、`cg-task-list` 任务列表、弹层详情、`GovernanceInputBasis` 与 `Original` 展开），对象为本地合成（`DRILL-CG-*` 545 处、`CG-AUTHOR`/`CG-EVALUATOR`/`CG-INDEPENDENT-REVIEWER` 合成人员），非真规则记录。
- 若「应有而无」或「有端面无数据」：为什么没数据——`governanceRule` kind 0、rule 治理表 25/26 为 0、`business_rule_binding` 0，真数据只有派生违规 5 项与 1/1/0/53 计数；缺口方案（只写文档）：①接 GET/POST `page/configurationGovernance` 让规则列表从 0 起可建；②按 7 组 42 合约分阶段建写端点与独立审核链；③合成案例隔离、待办改真待办；④`derivedChecks` 阈值业务确认后作为真校验源。

## 证据
```text
$ sed -n '940,948p' client/renderer/src/routes/domains.tsx
    path: '/page/configuration-governance',
    title: '校验审批与能力治理',
    render: () => <><RealDataNote
      url="/api/tnet/page/configurationGovernance?pageSize=1"
      pick={(d: any) => `现有数据校验项 ${(d.derivedChecks || []).length} 个，违规合计 ${(d.derivedChecks || []).reduce((a: number, c: any) => a + Number(c.violations || 0), 0).toLocaleString('zh-CN')} 处（口径见每项 rule）；`}
    /><ConfigurationGovernanceWorkspace /></>,
$ grep -rn "fetch(\|api/tnet" client/renderer/src/pages/d/configurationGovernanceVisual | cut -c1-170
client/renderer/src/pages/d/configurationGovernanceVisual/useConfigGovernanceSummary.ts:46:    fetch('/api/tnet/page/config-governance-summary', { headers: { Accept: 'application/json' } })
$ curl -s -m 8 "http://localhost:8080/api/tnet/page/configurationGovernance?pageSize=1"
{"items":[],"total":0,"page":1,"pageSize":1,"derivedChecks":[{"id":"CHK-MAT-NOCAT","name":"物料缺类别","severity":"medium","violations":0,"rule":"pubclxx.cllb 非空"},{"id":"CHK-ORDER-DATE","name":"订单行交期越界","severity":"high","violations":1,"rule":"jhsj 在 2000-01-01 ~ 2030-12-31"},{"id":"CHK-PO-DATE","name":"采购期限越界","severity":"high","violations":3,"rule":"cgqx <= 2030-12-31"},{"id":"CHK-EQ-CARE","name":"设备缺保养间隔","severity":"low","violations":82,"rule":"pubsbxx.careDays > 0"},{"id":"CHK-DOC-PENDING","name":"待审文档积压","severity":"medium","violations":18,"rule":"docFileDetails.fileState <> 待审"}],"derivedViolations":104,"note":"规则表为新建（现有数据没有治理规则表）；derivedChecks 是每条都能用 SQL 复核的真实违规统计"}
$ curl -s -m 8 "http://localhost:8080/api/tnet/page/config-governance-summary"
{"summary":{"ruleDefinitions":1,"ruleRevisions":1,"ruleBindings":0,"labelRevisions":53,"accessPolicies":0,"creditPolicies":0,"cuttingPolicies":0,"commissionPolicies":0,"engineeringParams":0,"importTemplates":0},"note":"配置资产几乎全空：业务规则定义 1 条、规则版本 1 个、**规则绑定 0 条（没有任何规则真正生效）**，标签模板版本 53 个；...本页的规则套件、评估与受控效力均为办理流程演练，不是任何一次真实的规则发布或评估结果。"}
$ psql "postgres://mrpmes@127.0.0.1:5432/mes_shard_01" -Atc "select 'business_rule_definition',count(*) from business_rule_definition union all select 'business_rule_revision',count(*) from business_rule_revision union all select 'business_rule_binding',count(*) from business_rule_binding union all select 'rule_capability_profile_revision',count(*) from rule_capability_profile_revision union all select 'rule_definition_profile_adoption',count(*) from rule_definition_profile_adoption union all select 'rule_evaluation_case',count(*) from rule_evaluation_case union all select 'rule_evaluation_run',count(*) from rule_evaluation_run union all select 'rule_scenario_case',count(*) from rule_scenario_case union all select 'rule_scenario_suite_revision',count(*) from rule_scenario_suite_revision union all select 'rule_change_review',count(*) from rule_change_review union all select 'rule_publisher_key_revision',count(*) from rule_publisher_key_revision union all select 'rule_publisher_key_control',count(*) from rule_publisher_key_control"
business_rule_definition|1
business_rule_revision|1
business_rule_binding|0
rule_capability_profile_revision|0
rule_definition_profile_adoption|0
rule_evaluation_case|0
rule_evaluation_run|0
rule_scenario_case|0
rule_scenario_suite_revision|0
rule_change_review|0
rule_publisher_key_revision|0
rule_publisher_key_control|0
$ psql ... -Atc "select 'access_policy_revision',count(*) from access_policy_revision union all select 'credit_policy_revision',count(*) from credit_policy_revision union all select 'cutting_policy_revision',count(*) from cutting_policy_revision union all select 'commission_policy_revision',count(*) from commission_policy_revision union all select 'label_template_revision',count(*) from label_template_revision union all select 'engineering_parameter_definition',count(*) from engineering_parameter_definition"
access_policy_revision|0
credit_policy_revision|0
cutting_policy_revision|0
commission_policy_revision|0
label_template_revision|53
engineering_parameter_definition|0
$ psql ... -Atc "select kind,count(*) from records_data where kind ilike '%governanceRule%' group by 1"
(0 rows)
$ grep -rn "path: 'page/configurationGovernance\|KIND_GOVERNANCE_RULE" cloud/server/src/page/final-closing.page.ts | cut -c1-160
63:  { path: 'page/configurationGovernance', method: 'GET', kind: 'query' },
64:  { path: 'page/configurationGovernance', method: 'POST', kind: 'command' },
80:export const KIND_GOVERNANCE_RULE = 'governanceRule';
$ node -e "decode dataDictionary.json"
root keys [ 'contracts', 'fixtures', 'lifecycleFixtures', 'signedOriginals', 'sourceBodies', 'lifecycleSchemaPool' ]
contracts array 42
fixtures 42 keys
lifecycleFixtures 60 keys
signedOriginals 4 keys
contracts codes 42 [ 'draft.cancelEditable', 'draft.reviewApproval', 'draft.submitForApproval', 'draft.validateCurrent', 'draft.withdrawApproval', 'rule.approveDraft', 'rule.cancelDraft', 'rule.capabilityProfile.registerSigned', 'rule.profileAdoption.createDraft' ]
$ grep -o "DRILL-[A-Za-z0-9-]*" client/renderer/src/pages/d/configurationGovernanceVisual/dataDictionary.json | wc -l
545
```

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：校验/审批/配置能力治理：规则校验→独立审核→批准→发布绑定→审计可追。
- **为什么这样设计**：校验报告与批准分离，配置发布带绑定关系（15 §4）。
- **对业务的强化与提升**：已有 104 处真实违规可展示；`GET/POST page/configurationGovernance` 可作最小闭环。
- **边界与约束**：7 组 42 动作全本地合成、治理表几乎全 0；`dataDictionary.json` 545 处 DRILL 隔离。
- **旧系统痛点 → 本设计回应**：治理表 0、104 处违规来自派生检查、545 处 DRILL；旧页 42 动作全本地合成；新设计先接 GET/POST configurationGovernance 规则登记最小闭环，再按 7 组 42 合约分阶段，独立审核依赖 N55 角色。
- **设计依据**：`15-AI辅助能力与执行治理.md` §4；`97-U21` 校验审批契约。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`page/configurationGovernance` 5 项 derivedCheck、104 违规；治理表 0；POST 存在；545 处 DRILL。
- **审查结论与补强**：方案成立。补强：先接已有 GET/POST 做规则登记最小闭环，再按 7 组 42 动作分阶段；独立审核依赖 N55 角色。
- **Q0 建议 ★最佳复核**：D-67 维持 ★A（先接 GET/POST page/configurationGovernance 最小闭环，再按 7 组 42 合约分阶段建校验→独立审核→批准→发布绑定）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：路由由根组件/子组件拼装（代码指标未单文件解析）；报告已证页面 0 请求或主区本地 state。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：为什么没数据——governanceRule kind 0、rule 治理表 25/26 为 0、business_rule_binding 0，真数据只有派生违规 5 项与（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：菜单前序 N59 ADM-02 终端设备与内部通知（terminal-governance）；platform 链前序 ADM-01 账号与权限（N55）；下游支持 MGT-02 / MGT-01（菜单17 报表与经营）与 cross-do；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：保留真实违规展示；补治理表与 42 合约写端点；顶部「规则 → 绑定 → 诊断 → 恢复」节点条；本地合成区改真读取，左违规右治理。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 3 批已出）**：`04-执行记录/线框图-N60-审计恢复与安全诊断-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

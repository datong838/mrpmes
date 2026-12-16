task: N57
# ADM-02 质量完整材料编制 研究报告

- 检查项：N57（菜单15 / 来源：§7.1 菜单15·配置与终端）
- 左侧菜单：菜单15 · 配置与终端（路由：`quality-policy-materials`）
- 页段：ADM-02 ｜ 顶部业务链归属：platform（ADM-02 段）
- 前置节点 / 后置节点：前序 N56 ADM-02 规则参数编制（`rule-drafts`）；后置 N58 ADM-02 主资料与受控导入（`master-imports`）
- 检查日期：2026-12-15
- 形态预判（开工备案）：偏「配置/规则型」；准备只读查 `/page/quality-policy-materials` 路由渲染、`quality-policy-materials-reality` 真口径、本地 `materialModel`/`schemaCatalog` 与质量/规则前置表行数；1 张卡、一次只读探针、1 份报告。

## 0. 形态判定
- 形态：配置/规则型
- 判断依据：本节点是平台治理的「质量完整材料编制」新格式原型——按 2 个业务族（`qualityObligation` 强制质量义务 / `qualityExemptionScope` 免检范围与额度）的 createDraft/reviseDraft 完整合同编制材料（法人/工厂/物料/规格/工序范围、拟生效窗、参数条目、来源证据），保存后仍须材料检查、独立审核和受控转换；页面自带路线「仅完整作者段，材料五个动作与组合日志还没接着办」。

## ① 有没有数据表/数据
- 结论：有真主数据（法人 1 / 工厂 1 / 工序 92 / 部门 46、质量计划版本 1 / 特性 1 占位），但本族前置来源表全 0。
- 实查证据：E1、E2、E3（见 `## 证据`）：
  - 真实表名（`information_schema` 确认）：`quality_evidence_policy_revision`、`quality_sample_handling_policy_revision`、`quality_sampling_method_revision`、`quality_plan_revision`、`quality_plan_item`、`quality_plan_item_criterion_source`、`quality_plan_set_revision`、`quality_plan_set_member`、`quality_characteristic`、`quality_characteristic_revision`、`quality_exemption_basis_revision`、`quality_exemption_basis_control/member/resolution/use`、`quality_disposition_evidence`、`quality_result_set_revision`、`quality_criterion_resolution`；规则前置 `contract_schema_revision`、`rule_capability_profile_revision`、`rule_definition_profile_adoption`、`rule_publisher_key_revision`、`business_rule_definition`。
  - 行数 / 样本（E1）：`quality_plan_revision` **1**（占位）、`quality_characteristic` **1**（LEGACY 占位）；`quality_plan_item` **0**、`quality_plan_item_criterion_source` 0、`quality_plan_set_revision` / `quality_plan_set_member` 0、`quality_characteristic_revision` 0、`quality_exemption_basis_revision` 0、`quality_exemption_basis_control/member/resolution/use` 全 0、`quality_evidence_policy_revision` 0、`quality_sample_handling_policy_revision` 0、`quality_sampling_method_revision` 0、`quality_result_set_revision` 0、`quality_disposition_evidence` 0、`quality_criterion_resolution` 0；`contract_schema_revision` 0、`rule_capability_profile_revision` 0、`rule_definition_profile_adoption` 0、`rule_publisher_key_revision` 0；`operation_type` active **92**、部门 46、法人 1（张家港旭德铝制品有限公司 XIDE）、工厂 1（XIDE-01 旭德铝制品）。
  - 老库对照（E2）：`legacy.full.docFileDetails` **22**（仅与另一入口 `/quality/policy-materials` 的文档列表相关，不是本族材料）；老库无质量完整材料 kind。

## ② 页面是否符合该形态
- 页面实际调用的端点：`QualityPolicyMaterialsWorkspace` 通过 `QpmRealNote` 与 `sources/sourceReader.ts` 调 `GET /api/tnet/page/quality-policy-materials-reality`（2 处 fetch，同一端点）；实返 `summary`：obligationDefinitions 0 / capabilityProfiles 0 / profileAdoptions 0 / publisherKeys 0 / schemaRevisions 0 / planItems 0 / exemptionBases 0 / evidencePolicies 0 / planRevisions 1 / characteristics 1 / legalEntities 1 / sites 1 / operationTypes 92 / departments 46；`authoringAvailable=false`，`authoringBlockedReason`＝「现有数据没有本族前置原件，不能编制：质量义务定义 0 条、能力档案 0 条、固定采纳 0 条、发行密钥 0 条、合同 Schema 0 条；质量计划条目 0 条、免检依据 0 条、证据政策 0 条。」；`entities` 1（XIDE）、`sites` 1（XIDE-01）、`operations` 91 条真工序（00 铝挤、1 CNC、10 冲压3…）。
- 是否符合：**部分符合（有端面错位）**：真口径条已把「人、厂、工序真名」与「本族前置全 0 → 不能编制/保存/发布」如实上屏；`sourceReader.readQualityPolicySources` 已去掉原来的本地教学源包（sources 目录下 `sourcePackage.json` 已不存在，仅 `sourceReader.ts` 3,792 B），改为读 reality 后返回 `status=incomplete` 并列出 8 项缺失 → 编制表单被前置阻断。主页面仍为本地新格式原型：`materialModel.ts` 31,885 B、`QualityPolicyMaterialsWorkspace.tsx` 26,212 B、`schemaCatalog.json` **75,553 B / 4 条目**（2 族×2 相），`useWorkspaceReducer('qpol-v3-materials-author-v1')`；页头明写「独立新格式原型任务，仅完整作者段，材料五个动作与组合日志还没接着办」。
- 若「无数据」：为什么没数据（链路）：页面 → `quality-policy-materials-reality`（后端按表 count）→ `business_rule_definition` 仅 1 条 LEGACY cutiing（与本族无关），`rule_capability_profile_revision` / `rule_definition_profile_adoption` / `rule_publisher_key_revision` / `contract_schema_revision` 全 0，`quality_plan_item` 0、`quality_exemption_basis_revision` 0、`quality_evidence_policy_revision` 0 → 本族前置来源全 0 → `authoringAvailable=false`，只能读人/厂/工序真名，不能编制。另：同名非菜单路由 `/quality/policy-materials` 用旧版 H 页 `QualityPolicyMaterialsPage` 调 `GET/POST /api/tnet/page/qualityPolicyMaterials`（读 `legacy.full.docFileDetails` 22 行 + 新 kind `qualityPolicyMaterial`，新录入 0 行，POST 重复 code 409）——与菜单路由 `/page/quality-policy-materials` 是两套口径、两套页面。

## ③ 前序→本节点状态衔接
- 上一节点：N56 ADM-02 规则参数编制（`rule-drafts`）；本域（platform）前序为 N55 ADM-01 账号与权限、N49 HR-01（员工）。
- 上一节点结束态（状态字段/关联 id）：规则草稿 `records_data kind=ruleDraft` 0 行、规则治理 26 表 25 张 0（definition 1 LEGACY cutiing、revision 1、binding 0）；账号 466 / 权限点 162 / 角色 54 在册但治理动作 0。
- 本节点能否读到：**只能读到人/厂/工序真名与质量域占位**（legalEntities 1、sites 1、operationTypes 92、departments 46、planRevisions 1、characteristics 1）；读不到 N56 的规则族定义/采纳/制度来源（0 行）与账号权限（`access_role_assignment` 0）——本节点编制依赖的「本族定义/采纳/能力/密钥/合同 Schema」全部 0；证据 E1/E3。

## ④ 本节点→后节点结束态
- 下一节点：N58 ADM-02 主资料与受控导入（`master-imports`）。
- 本节点办完应产出的可移交状态：新格式质量完整材料保存记录（原请求号/幂等键/回执、原稿版本、范围与生效窗、来源观察、版本 CAS）→ 供材料检查、独立审核与受控转换接力；或按正式线落 `quality_evidence_policy_revision` / `quality_exemption_basis_revision` / `quality_plan_item` 等质量前置表。
- 现在是否有可读结束态：**无**——`authoringAvailable=false`、`records_data` 无本族材料 kind、质量前置表全 0；`quality_plan_revision 1` / `quality_characteristic 1` 仅 LEGACY 占位；证据 E1/E4。

## ⑤ 定性 + 方案
- 定性：**状态链断**（有端面错位：真口径条已接且如实阻断，本族前置来源全 0，编制模型为本地新格式原型）
- 方案：
  1. **保留现有真口径与阻断**：`quality-policy-materials-reality` 端点与 `QpmRealNote` 不动，`authoringBlockedReason` 如实展示；不要用本地源包或编造数据解锁编制（原 `sourcePackage.json` 已清，维持现状）。
  2. **业务补本族前置来源**（这是解锁本页的首要缺口）：质量义务定义（`business_rule_definition` 本族）、能力档案（`rule_capability_profile_revision`）、固定采纳（`rule_definition_profile_adoption`）、发行密钥（`rule_publisher_key_revision`）、合同 Schema（`contract_schema_revision`）——由平台治理岗按 2 族（qualityObligation / qualityExemptionScope）录入或从业务制度导入；随后 8 项前置才可能非 0。
  3. **补质量材料正式落表与写端点**：按 `quality_evidence_policy_revision`、`quality_exemption_basis_revision`、`quality_plan_item` 等已有表建保存端点（幂等同原稿 CAS），先完成「完整作者段」的 createDraft/reviseDraft，再补材料五动作与组合日志（页面自述尚未接）。
  4. **口径收敛**：`/page/quality-policy-materials`（visual 新格式原型）与 `/quality/policy-materials`（旧 H 页，读 `legacy.full.docFileDetails` 22 行 + `qualityPolicyMaterial` kind，POST 写）区分清楚，避免同名两套；`quality_plan_revision 1`、`quality_characteristic 1` 占位标注。
  5. **验证**：补齐前置后 `reality` summary 中 8 项由 0 变非 0 → `authoringAvailable=true`；保存一条 → 对应表或 kind 出现 1 行；研究阶段只写文档不改码。成本：前置原件录入/导入 2 族（业务侧，约 0.5–1 人日配合）；写端点与五动作接入 2–3 人日（另立卡开发）。
- 待用户决策：D-64（已同步登记 `Q0-待用户决策.md`）：本族前置原件 8 项由谁提供与起始录入范围；新格式原型 vs 正式质量 6 张前置表（evidence_policy/exemption_basis/plan_item…）以哪套落库；两族（qualityObligation/qualityExemptionScope）是否就是本页全部范围；保存后「材料五动作与组合日志」是否排期；`/page/quality-policy-materials` 与 `/quality/policy-materials` 同名两入口是否合并；`quality_plan_revision 1` / `quality_characteristic 1` 占位是否清。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是**。依据：页面写明「保存后仍须材料检查、独立审核和受控转换」，即编制岗→材料检查岗→独立审核岗→受控转换/发布岗多岗接力；且改内容后旧校验/批准失效、原稿与版本需 CAS；现在 8 项前置全 0，单表表达不了跨岗独立审核与版本凭据；业务上质量义务/免检范围直接约束生产与检验，必须有独立审核与留痕。
- Q2 若需要，协同怎么建模：发起＝质量政策编制岗（按 2 族建完整材料，须读齐本族前置原件）；承接＝材料检查岗、独立审核岗、受控转换/规则发布岗（不得与编制同一自然人）；前置＝8 项来源齐（定义/能力档案/采纳/密钥/Schema/计划条目/免检依据/证据政策）+ 范围与生效窗在授权内 + 版本 CAS 一致；时限＝**无真源不编，待用户决策（D-64）**；证据＝保存回执（原请求号+幂等键+原稿快照）、材料检查结论、独立审核回执、转换结果；关闭＝本节点以保存材料为结束态，后续检查/审核/转换由对端关，退回可重开修订。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本节点产生「待材料检查」「待独立审核」待办；交接面=编制岗→检查/审核/转换岗；消息只作通知；「保存不生效」边界保持（保存/消息/待办关闭都不能替代独立审核），原稿与版本变化后旧批准失效须重新接力。
- Q4 与腾讯 IM 群关系：**需推送部门群**（平台治理/质量政策群）：材料保存后推「待材料检查/待独立审核」通知，审核/转换结果回执回群；是否群内认领——检查/审核任务可认领但独立审核仍受不得自审自批约束；紧急的版本冲突/活动审批由群内知会。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**——配置/规则型：应有「2 个业务族的材料/草稿列表 + 保存历史与例外」，并展示真前置来源口径（人/厂/工序）。
- 实际是否有数据列表：**部分有**——前置来源口径（真，显示 1/1/92/46 与 8 项 0）已展示；业务族仅 2 族本地目录（`FAMILIES` 2）；无真实材料/草稿列表（`authoringAvailable=false`，页内写明「尚无本任务实际完成的保存结果；不预置材料或回执」）。
- 列表入口/位置：页头 `QpmRealNote`「现有数据质量政策前置来源口径」；主区「当前质量材料/当前填写与已保存原稿」与「原结果与当前保存版本分别保留」；页签为本地状态。
- 数据来源端点：`GET /api/tnet/page/quality-policy-materials-reality`（页面 2 处 fetch 实际调用）；同名另一路由 `/quality/policy-materials` 用 `GET/POST /api/tnet/page/qualityPolicyMaterials`（22 行 docFileDetails + 0 新录入，POST 幂等/重复 409），本页未用；无本页写端点。
- 真实数据探查（E1/E2/E3）：reality summary obligationDefinitions 0 / capabilityProfiles 0 / profileAdoptions 0 / publisherKeys 0 / schemaRevisions 0 / planItems 0 / exemptionBases 0 / evidencePolicies 0 / planRevisions 1 / characteristics 1 / legalEntities 1 / sites 1 / operationTypes 92 / departments 46；表行数：quality_plan_item 0、quality_exemption_basis_revision 0、quality_evidence_policy_revision 0、contract_schema_revision 0、rule_capability_profile_revision 0、rule_definition_profile_adoption 0、rule_publisher_key_revision 0；`legacy.full.docFileDetails` 22。
- 是否有行内点选/详情入口：**有**（选族、选原稿历史、查看原请求与原返回），但对象为本地新格式原型任务（`qpol-v3-materials-author-v1`），无真实已保存材料可点选。
- 若「应有而无」或「有端面无数据」：为什么没数据——本族 8 项前置原件全 0（定义/能力档案/采纳/密钥/Schema/计划条目/免检依据/证据政策），`authoringAvailable=false`，页面按 `incomplete` 如实阻断；缺口方案（只写文档）：①业务补齐 8 项前置原件（或明确从何导入）；②建质量材料保存写端点（先完整作者段，再五动作与组合日志）；③同名两入口合并/区分。

## 证据
```text
$ sed -n '925,931p' client/renderer/src/routes/domains.tsx
    path: '/page/quality-policy-materials',
    title: '质量完整材料编制',
    render: () => <QualityPolicyMaterialsWorkspace />,
$ grep -rn "fetch(\|api/tnet" client/renderer/src/pages/d/qualityPolicyMaterialsVisual | cut -c1-160
client/renderer/src/pages/d/qualityPolicyMaterialsVisual/sources/sourceReader.ts:15:const API = '/api/tnet/page/quality-policy-materials-reality';
client/renderer/src/pages/d/qualityPolicyMaterialsVisual/sources/sourceReader.ts:29:    const res = await fetch(API, { headers: { Accept: 'application/json' } });
client/renderer/src/pages/d/qualityPolicyMaterialsVisual/QualityPolicyMaterialsWorkspace.tsx:16:useEffect(()=>{let alive=true;fetch('/api/tnet/page/quality-policy-materials-reality',{headers:{Accept:'application/json'}})
$ curl -s -m 8 "http://localhost:8080/api/tnet/page/quality-policy-materials-reality"
{"summary":{"obligationDefinitions":0,"capabilityProfiles":0,"profileAdoptions":0,"publisherKeys":0,"schemaRevisions":0,"planItems":0,"exemptionBases":0,"evidencePolicies":0,"planRevisions":1,"characteristics":1,"legalEntities":1,"sites":1,"operationTypes":92,"departments":46},"entities":[{"id":"fb91271f-...","code":"XIDE","name":"张家港旭德铝制品有限公司","status":"active"}],"sites":[{"id":"e57874d5-...","code":"XIDE-01","name":"旭德铝制品","timezone":"Asia/Shanghai","status":"active"}],"operations":[{"code":"00","name":"铝挤"},...（91 条）],"authoringAvailable":false,"authoringBlockedReason":"现有数据没有本族前置原件，不能编制：质量义务定义 0 条、能力档案 0 条、固定采纳 0 条、发行密钥 0 条、合同 Schema 0 条；质量计划条目 0 条、免检依据 0 条、证据政策 0 条。","note":"真主数据可用：法人 1 条、工厂 1 条、工序 92 条、部门 46 条。但「质量义务 / 免检范围」这一族的定义、能力档案、采纳、发行密钥与合同 Schema 在现有数据全为 0，因此本页只能读到人、厂、工序的真名，不能生成本族材料，也不能保存或发布。"}
$ psql "postgres://mrpmes@127.0.0.1:5432/mes_shard_01" -Atc "select 'quality_plan_item',count(*) from quality_plan_item union all select 'quality_exemption_basis_revision',count(*) from quality_exemption_basis_revision union all select 'quality_evidence_policy_revision',count(*) from quality_evidence_policy_revision union all select 'contract_schema_revision',count(*) from contract_schema_revision union all select 'rule_capability_profile_revision',count(*) from rule_capability_profile_revision union all select 'rule_definition_profile_adoption',count(*) from rule_definition_profile_adoption union all select 'rule_publisher_key_revision',count(*) from rule_publisher_key_revision union all select 'quality_plan_revision',count(*) from quality_plan_revision union all select 'quality_characteristic',count(*) from quality_characteristic"
quality_plan_item|0
quality_exemption_basis_revision|0
quality_evidence_policy_revision|0
contract_schema_revision|0
rule_capability_profile_revision|0
rule_definition_profile_adoption|0
rule_publisher_key_revision|0
quality_plan_revision|1
quality_characteristic|1
$ psql ... -Atc "select count(*) from operation_type where status='active'; select count(*) from records_data where kind='legacy.full.docFileDetails'"
92
22
$ curl -s -m 8 "http://localhost:8080/api/tnet/page/qualityPolicyMaterials?pageSize=3"   # 另一路由 /quality/policy-materials 的旧 H 页端点
{"items":[{"id":"legacy-2023050001_2.pdf","code":"2023050001_2.pdf","title":"计量保证确认内审员培训","status":"approved","version":"A0","owner":"0574",...}],"total":22,"note":"现有数据 docFileDetails 22 行为真实文档...另 0 行为本系统新录入..."}
$ node -e "read schemaCatalog.json"
keys ['meaning','entries']; entries 4 [('qualityObligation','createDraft'),('qualityObligation','reviseDraft'),('qualityExemptionScope','createDraft'),('qualityExemptionScope','reviseDraft')]
$ ls -la client/renderer/src/pages/d/qualityPolicyMaterialsVisual/sources/
total 4
-rw-r--r-- 1 ddt staff 3792 Dec 13 20:00 sourceReader.ts   # 原 20,325 行教学源包 sourcePackage.json 已不在
```

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：质量政策材料（义务定义、能力档案、证据政策等）的编制与发布。
- **为什么这样设计**：本族 8 项前置原件缺位时 authoringAvailable=false 阻断真实，不得以样张继续办理（15 §3）。
- **对业务的强化与提升**：真口径与阻断已如实；补齐前置即可解锁。
- **边界与约束**：本族前置全 0；`quality_evidence_policy_revision` 等 0；同名两入口须收敛。
- **旧系统痛点 → 本设计回应**：本族 8 项前置来源全 0、`authoringBlockedReason` 阻断，旧页靠本地源包演示；新设计不拿本地源包或合成数据解锁编制，先补义务定义/能力档案/固定采纳/发行密钥/合同 Schema 再由平台治理岗录入。
- **设计依据**：`15-AI辅助能力与执行治理.md` §3；`286-U21` 政策参数族契约。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`quality-policy-materials-reality` 前置全 0 → authoringAvailable=false；同族表 0。
- **审查结论与补强**：方案成立。补强：先由业务补齐 8 项前置原件，再建 material 写端点；阻断保持，不放开本地作者态。
- **Q0 建议 ★最佳复核**：D-64 维持 ★A（先由业务补齐 8 项前置原件，再按 quality_* 表建材料写端点，先完整作者段后五动作）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 22px / 字号 27px / 行高 1.7；surface 11 块、说明 2 处、fetch 2。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：为什么没数据——本族 8 项前置原件全 0（定义/能力档案/采纳/密钥/Schema/计划条目/免检依据/证据政策），authoringAvailable=false，页面按 （详见本报告 §⑤/§⑦）。
  - C 节点定位不清：无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：前序 N56 ADM-02 规则参数编制（rule-drafts）；后置 N58 ADM-02 主资料与受控导入（master-imports）；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：保留 authoringAvailable=false 阻断；补 8 项前置来源表与编制写端点；顶部「质量定义 → 能力档案 → 采纳 → 材料编制」节点条；本地原型改服务端。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 3 批已出）**：`04-执行记录/线框图-N57-质量完整材料编制-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

task: N58
# ADM-02 主资料与受控导入 研究报告

- 检查项：N58（菜单15 / 来源：§7.1 菜单15·配置与终端）
- 左侧菜单：菜单15 · 配置与终端（路由：`master-imports`）
- 页段：ADM-02 ｜ 顶部业务链归属：platform（ADM-02 段）
- 前置节点 / 后置节点：前序 N57 ADM-02 质量完整材料编制（`quality-policy-materials`）；后置 N59 ADM-02 终端设备与内部通知（`terminal-governance`）
- 检查日期：2026-12-15
- 形态预判（开工备案）：偏「台账/清单型 + 办理/表单型」；准备只读查 `/page/master-imports` 路由渲染、`master-imports-board` 真口径、`import_template_revision`/`import_target_manifest_*`/`data_exchange_batch` 等表行数、`page/masterImports` 与 `draft/retirement` 写端点；1 张卡、一次只读探针、1 份报告。

## 0. 形态判定
- 形态：台账/清单型（兼办理/表单型）
- 判断依据：本节点是平台治理「主资料变更与批次治理」页——上半是待办与 5 个页签（受控导入 / 法人资料 / 场地资料 / 期初批次 / 主资料退役）的台账与真库口径，下半是各页签的办理路线、动作按钮与例外区；当前动作按钮全部禁用（真库缺写入服务），页面明写「本页只读真库」。

## ① 有没有数据表/数据
- 结论：有真主数据与四类导入暂存行，但受控导入模板 / 目标清单 / 期初批次 / 导入草稿 / 退役申请均为 0。
- 实查证据：E1、E2、E3（见 `## 证据`）：
  - 真实表名（`information_schema` 确认）：`legal_entity`、`site`、`business_partner`、`employee`、`label_template_revision`、`import_template_revision`、`import_target_manifest_revision`、`import_target_manifest_item`、`cash_account_opening`、`data_exchange_batch`、`master_retirement_request`、`master_retirement_continuation`；`records_data` kind `masterImportDraft`、`masterRetirement`、`legacy.full.temp_order`、`legacy.full.tempMjxx`、`legacy.full.temp_store`、`legacy.full.temp_sbxx`。
  - 行数 / 样本（E1/E2）：`legal_entity` **1**（XIDE 张家港旭德铝制品有限公司，CNY）、`site` **1**（XIDE-01 旭德铝制品，Asia/Shanghai）、`business_partner` **648**、`employee` **4,030**、`label_template_revision` **53**；`import_template_revision` **0**、`import_target_manifest_revision` **0**、`import_target_manifest_item` **0**、`data_exchange_batch` **0**、`master_retirement_request` **0**、`master_retirement_continuation` **0**；四类暂存（`records_data`）：`legacy.full.temp_order` **47**、`tempMjxx` **1,692**、`temp_store` **1,051**、`temp_sbxx` **82**；`masterImportDraft` **0 行**、`masterRetirement` **0 行**（`master-imports-board.page.ts` 注释写 2/1 是旧值，现库实测 0）。
  - `GET page/master-imports-board` 实返（E3）：`summary` legalEntities 1 / sites 1 / partners 648 / employees 4,030 / labelTemplates 53 / importTemplates 0 / manifestRevisions 0 / manifestItems 0 / openingBatches 0 / importDrafts 0 / retirements 0；`sources` 四类行数 47/1,692/1,051/82；`drafts []`、`retirements []`；`evidence` 自述「受控导入模板未发布，导入预览与提交无模板可依」。

## ② 页面是否符合该形态
- 页面实际调用的端点：`MasterImportsWorkspace.tsx` 唯一真请求 `GET /api/tnet/page/master-imports-board`（useEffect 内 fetch，1 处）；页头 `.imports-note` 直接显示 `board.evidence`；`Todo` 5 行数字取自 `board.summary` 真 count；5 个页签（`GROUPS`：import / legalEntity / site / opening / retirement）里展示四类暂存、法人/场地真行、退役申请表、`当前原记录`（导入草稿 0 / 退役 0 / 期初 0）；12 个动作按钮（`actions.json`：`import.preview`、`import.commitValidated`、`master.legalEntity.createDraft/publishDraft/reviseDraft`、`master.site.createDraft/publishDraft/reviseDraft`、`masterData.applyRetirement/approveRetirement/requestRetirement`、`opening.approveBatch`）**全部 `disabled`**，title 写明「真库缺写入服务」；6 条 `EXCEPTIONS` 与各组 5 步 `ROUTES`；页底含 `<AiWorkspaceReview ws="masterImport" ... />`（点击执行核对时会 POST `/api/tnet/ai/review`）。
- 是否符合：**基本符合（台账/清单 + 只读办理态）**：页面已把原来的本地 `fixtures.json`（943 行 / 202 处 DRILL）换成真库投影，缺项逐 tab 显式空态并禁用按钮（不造草稿、不造回执）；但受控导入、法人/场地草稿、期初批次、退役执行的**正式办理全未接通**。
- 若「无数据」：为什么没数据（链路）：页面 → `master-imports-board` → `import_template_revision`/`import_target_manifest_revision`/`import_target_manifest_item`/`cash_account_opening` 全 0 → 受控导入模板从未发布 → 预览/提交无模板可依；`legal_entity`/`site`/`business_partner`/`employee`/`label_template_revision` 有真行；四类暂存 `temp_*` 有真行（47/1,692/1,051/82）；`masterImportDraft`/`masterRetirement` kind 0 行。另有未接的真写端点：`GET /api/tnet/page/masterImports`（四类暂存 4 行）、`POST page/masterImports/draft`（写 kind=`masterImportDraft`，需 type∈order/mold/store/device + rows 非空，重复 draftId 409）、`POST page/masterImports/retirement`（写 kind=`masterRetirement`，需 entityType/entityCode/reason，校验老库对应表存在，重复 409）；这些由旧 H 页 `MasterImportsPage`（路由 `/master/imports` 与 generatedClient 同路径 `/page/master-imports` 被 visual 先命中遮住）调用。页面里也无 `importTemplate` 发布端点。

## ③ 前序→本节点状态衔接
- 上一节点：N57 ADM-02 质量完整材料编制（`quality-policy-materials`）；本域（platform）前序为 N56 规则参数编制（`rule-drafts`）。
- 上一节点结束态（状态字段/关联 id）：质量完整材料 `authoringAvailable=false`（8 项前置 0、planRevisions 1/characteristics 1 占位）、规则草稿 `ruleDraft` 0 行、规则表 25/26 为 0；无有效主资料模板。
- 本节点能否读到：**能读到法人/场地/伙伴/员工/标签模板与四类暂存真行**（1/1/648/4,030/53，暂存 47/1,692/1,051/82）；读不到受控导入模板（0）、目标清单（0）、期初批次（0）、导入草稿（0）、退役申请（0）；也读不到 N56 规则/N57 质量材料源（均 0）；证据 E1/E3。

## ④ 本节点→后节点结束态
- 下一节点：N59 ADM-02 终端设备与内部通知（`terminal-governance`）。
- 本节点办完应产出的可移交状态：受控导入模板版本（`import_template_revision`）+ 目标清单（`import_target_manifest_revision/item`）、导入草稿/批次回执（`records_data kind=masterImportDraft` 或正式批次表）、法人/场地草稿版本、期初批次（`cash_account_opening` 等）、主资料退役申请（`master_retirement_request` / kind=`masterRetirement`，含引用检查与收尾范围）。
- 现在是否有可读结束态：**无**——模板 0、目标清单 0、期初 0、草稿 0、退役 0；写端点 `page/masterImports/draft|retirement` 存在但未被本页调用且无模板/审批链；证据 E1/E4。

## ⑤ 定性 + 方案
- 定性：**状态链断**（台账真、办理链断：真口径已接且禁用如实，但受控导入模板 0、五动作无写入服务）
- 方案：
  1. **保留真口径与禁用态**：`master-imports-board` 与页面禁用按钮保持；不造模板/草稿/回执，不把空写成已完成。
  2. **先发布受控导入模板**（解锁本页第一前提）：业务/导入岗按 4 类暂存（order/mold/store/device）定义固定模板（列、字段读取权、目标、行键）写入 `import_template_revision` + `import_target_manifest_revision/item`；模板版本落地后页头 `importTemplates` 由 0 变非 0，导入预览/提交才有依据。
  3. **接已有写端点做最小闭环**：5 个页签动作按依赖接 `POST page/masterImports/draft`（type+rows，落 `masterImportDraft`）与 `POST page/masterImports/retirement`（entityType/entityCode/reason，落 `masterRetirement`，已校验老库存在），前端把禁用按钮在 `block==null` 时启用并真调；法人/场地草稿与期初批次另建写端点（与 `legal_entity`/`site`/`cash_account_opening` 版本 CAS 对齐）。
  4. **口径收敛**：`/page/master-imports`（visual 只读板）与 `/master/imports`（旧 H 页，读写 `page/masterImports`）两入口说明分工/合并；`masterImportDraft`/`masterRetirement` kind 现有 0 行、`data_exchange_batch` 0 行与「导入批次」关系标注。
  5. **验证**：模板落 1 版 → board summary importTemplates 由 0 变 1；调 draft/retirement → 对应 kind 出现 1 行且 board 列表出现；研究阶段只写文档。成本：模板定义+落表（业务侧 0.5 人日配合）；前端接写端点 ~0.5 人日；正式法人/场地/期初写入 1–2 人日（另立卡）。
- 待用户决策：D-65（已同步登记 `Q0-待用户决策.md`）：受控导入模板谁定义/4 类顺序、模板列与行键规则；visual 只读板 vs 旧 H 页两入口是否合并；「受控导入」正式写入是走 `kind=masterImportDraft` 最小闭环还是 `import_target_manifest_*`/`data_exchange_batch` 正式表；法人/场地草稿与期初批次的写入端点与审批岗/时限；退役申请是否直接接 `page/masterImports/retirement`（现只 pending、无批准/执行端点）；`masterImportDraft`/`masterRetirement` 注释写 2/1 而实测 0 的旧值以哪为准。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是**。依据：页面路线与例外区写明「导入岗核模板→业务责任岗独立核批次→按原集合提交→交接」「草稿≠批准≠生效」「退役申请、批准、执行分开」——天然多岗接力（导入岗/业务责任岗/财务主体维护岗/组织维护岗/期初批准岗/主资料退役岗）；现在模板 0、四类暂存 1,692/1,051/47/82 待处理、写端点仅存在未接，单表无法表达独立核批次与多岗批准；且 648 伙伴、4,030 员工等真主数据变更须留痕。
- Q2 若需要，协同怎么建模：发起＝主资料导入岗/财务主体维护岗/组织维护岗/期初批准岗/主资料退役岗（按 5 页签各自类型）；承接＝业务责任岗（独立核批次，不得自导自批）、后继岗位（校验/送审/发布）；前置＝固定模板版本与目标清单、原文件/映射/报告/模式/来源、目标权限、版本 CAS；时限＝**无真源不编，待用户决策（D-65）**；证据＝预览报告、提交回执（原请求号，未达只按同号查）、批准/发布记录、退役引用检查与收尾范围；关闭＝本节点分页签保存草稿/提交申请为结束态，校验/审批/发布/过账由对端关；退回可重开修订（错误预览逐行修正、不整批重做）。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本节点产生「待独立核批次」「待批准/发布」「待处理退役申请」待办（`Todo` 5 行已按真 count 标状态：无模板不能预览 / 只读无写入 / 无批次不能批准 / 待决申请无批准端点）；交接面=导入岗→业务责任岗→财务主体/组织/期初/退役后继岗；消息只作通知；查原稿与历史、原回执与交接边界保持。
- Q4 与腾讯 IM 群关系：**需推送部门群**（平台治理/主资料导入群）：模板发布、批次待独立核、退役申请待批推群通知；导入批次/退役申请可在群内认领但独立核批次不得自批、须回执落表；导入失败/行冲突可群内知会并指向原预览报告。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**——台账/清单型：应有四类暂存清单、法人/场地正式清单、导入草稿与退役申请清单、期初批次清单。
- 实际是否有数据列表：**部分有**——四类暂存有真列表（47/1,692/1,051/82，来自 `legacy.full.temp_*`）；法人/场地正式清单有真行（1/1，展示代码/名称/本位币/时区/状态/版本）；导入草稿 0 条、退役申请 0 条、期初批次 0 批 → 空态明确（「真库没有退役申请」等）。
- 列表入口/位置：页头 `.imports-note`（真口径一句）+ `imports-review`（真库主资料口径）+ `Todo` 5 行待办 + 5 页签（import/legalEntity/site/opening/retirement）内表格 + 侧栏「当前原记录」。
- 数据来源端点：`GET /api/tnet/page/master-imports-board`（页面实际调用，唯一真请求）；未接：`GET /api/tnet/page/masterImports`（旧 H 页用，四类暂存 total 4 + drafts）、`POST page/masterImports/draft`、`POST page/masterImports/retirement`；`GET page/master-imports-summary`（同口径摘要，未接）。
- 真实数据探查（E1/E2/E3）：`legal_entity` 1（XIDE）、`site` 1（XIDE-01）、`business_partner` 648、`employee` 4,030、`label_template_revision` 53；`import_template_revision` 0、`import_target_manifest_revision` 0、`import_target_manifest_item` 0、`data_exchange_batch` 0、`master_retirement_request` 0、`master_retirement_continuation` 0；四类暂存 47/1,692/1,051/82；`records_data kind=masterImportDraft` 0、`masterRetirement` 0。
- 是否有行内点选/详情入口：**无真实行内点选**（表格只读展示；弹层「办理前看完整路线 / 核当前条件与权限 / 查原稿与历史」可展开，但无真实单据可点）；台账行不可进入详情：草稿/退役 0 条。
- 若「应有而无」或「有端面无数据」：为什么没数据——受控导入模板 0（预览/提交无模板可依）、期初批次 0、草稿 0、退役 0；动作按钮全部禁用（真库缺写入服务）。缺口方案（只写文档）：①先发布导入模板（`import_template_revision` + 目标清单）；②接已有 `POST page/masterImports/draft|retirement` 并在 `block==null` 时启用按钮；③法人/场地/期初另建写端点；④两入口与旧 kind 口径收敛。

## 证据
```text
$ sed -n '930,934p' client/renderer/src/routes/domains.tsx
    path: '/page/master-imports',
    title: '主资料与受控导入',
    render: () => <MasterImportsVisualWorkspace />,
$ grep -rn "fetch(\|api/tnet" client/renderer/src/pages/d/masterImportsVisual | cut -c1-160
client/renderer/src/pages/d/masterImportsVisual/MasterImportsWorkspace.tsx:173:    fetch('/api/tnet/page/master-imports-board', {headers: {Accept: 'application/json'}})
$ curl -s -m 8 "http://localhost:8080/api/tnet/page/master-imports-board"
{"summary":{"legalEntities":1,"legalEntityName":"张家港旭德铝制品有限公司","sites":1,"partners":648,"employees":4030,"labelTemplates":53,"importTemplates":0,"manifestRevisions":0,"manifestItems":0,"openingBatches":0,"importDrafts":0,"retirements":0},"legalEntities":[{"code":"XIDE","name":"张家港旭德铝制品有限公司","functionalCurrency":"CNY","status":"active","version":"1"}],"sites":[{"code":"XIDE-01","name":"旭德铝制品","timezone":"Asia/Shanghai","status":"active","version":"1"}],"sources":[{"type":"order","table":"temp_order","label":"订单导入","rowCount":47,"status":"staged"},{"type":"mold","table":"tempMjxx","label":"模具信息导入","rowCount":1692,"status":"staged"},{"type":"store","table":"temp_store","label":"库存导入","rowCount":1051,"status":"staged"},{"type":"device","table":"temp_sbxx","label":"设备导入","rowCount":82,"status":"staged"}],"drafts":[],"retirements":[],"evidence":"逐表实测：legal_entity 1 / site 1 / business_partner 648 / employee 4030 / label_template_revision 53；import_template_revision 0 / import_target_manifest_revision 0 / import_target_manifest_item 0 → 受控导入模板未发布，导入预览与提交无模板可依；四类暂存 temp_order 47 / tempMjxx 1692 / temp_store 1051 / temp_sbxx 82；已存导入草稿 0 条、退役申请 0 条、期初批次 0 批。"}
$ psql "postgres://mrpmes@127.0.0.1:5432/mes_shard_01" -Atc "select 'import_template_revision',count(*) from import_template_revision union all select 'import_target_manifest_revision',count(*) from import_target_manifest_revision union all select 'import_target_manifest_item',count(*) from import_target_manifest_item union all select 'data_exchange_batch',count(*) from data_exchange_batch union all select 'master_retirement_request',count(*) from master_retirement_request union all select 'master_retirement_continuation',count(*) from master_retirement_continuation union all select 'label_template_revision',count(*) from label_template_revision"
import_template_revision|0
import_target_manifest_revision|0
import_target_manifest_item|0
data_exchange_batch|0
master_retirement_request|0
master_retirement_continuation|0
label_template_revision|53
$ psql ... -Atc "select kind,count(*) from records_data where kind in ('legacy.full.temp_order','legacy.full.tempMjxx','legacy.full.temp_store','legacy.full.temp_sbxx') group by 1 order by 2 desc"
legacy.full.tempMjxx|1692
legacy.full.temp_store|1051
legacy.full.temp_sbxx|82
legacy.full.temp_order|47
$ psql ... -Atc "select kind,count(*) from records_data where kind in ('masterImportDraft','masterRetirement') group by 1"
(0 rows)
$ python3 -c "import json; d=json.load(open('client/renderer/src/pages/d/masterImportsVisual/actions.json')); print(len(d), [a['code'] for a in d])"
12 ['import.preview', 'import.commitValidated', 'master.legalEntity.createDraft', 'master.legalEntity.publishDraft', 'master.legalEntity.reviseDraft', 'master.site.createDraft', 'master.site.publishDraft', 'master.site.reviseDraft', 'masterData.applyRetirement', 'masterData.approveRetirement', 'masterData.requestRetirement', 'opening.approveBatch']
$ grep -n "disabled" client/renderer/src/pages/d/masterImportsVisual/MasterImportsWorkspace.tsx | head -3
359:                disabled
$ grep -rn "path: 'page/masterImports" cloud/server/src/page/misc-flow.page.ts
52:  { path: 'page/masterImports', method: 'GET', kind: 'query' },
53:  { path: 'page/masterImports/draft', method: 'POST', kind: 'command' },
54:  { path: 'page/masterImports/retirement', method: 'POST', kind: 'command' },
$ curl -s -m 8 "http://localhost:8080/api/tnet/page/masterImports" | head -c 260
{"items":[{"id":"order","type":"order","label":"订单导入","table":"temp_order","rowCount":47,"status":"staged"},...],"total":4,...}
```

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：主数据（订单/模具/仓库/设备）受控导入：模板→暂存→校验→提交，退役另办。
- **为什么这样设计**：导入须模板+目标清单，逐行校验与幂等；退役不删档（14 §6 / 104–105 U21 契约）。
- **对业务的强化与提升**：`page/master-imports-board` 真口径（法人 1/场地 1/合作方 648/员工 4,030/标签模板 53）+4 类暂存（47/1,692/1,051/82）可读。
- **边界与约束**：`import_template_revision`/`manifest`/`data_exchange_batch`/`master_retirement_*` 0 → 12 动作全 disabled；两入口需收敛。
- **旧系统痛点 → 本设计回应**：masterImports 4 条、模板修订 0、draft/retirement 已存在未接、block==null 仍启用按钮；旧页导入链未接通；新设计先发布 4 类模板+目标清单再接 draft/retirement，block 为 null 的端面缺陷同步修复。
- **设计依据**：`14-文档审批报表权限与平台岗位.md` §3–§4（数据交换与通知、数据与 AI）；`104–105-U21` 导入契约。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`page/master-imports-board` summary+sources；`GET page/masterImports` total 4、`POST draft/retirement` 已存在未接；block==null 时按钮 disabled；`import_template_revision` 0。
- **审查结论与补强**：方案成立。补强：先发布 4 类模板+目标清单再接 `page/masterImports/draft|retirement`；block==null 时启用按钮属端面缺陷需修。
- **Q0 建议 ★最佳复核**：D-65 维持 ★A（先定义并发布 4 类受控导入模板+目标清单，再接已有 page/masterImports/draft|retirement 并在 block==null 时启用按钮）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：路由由根组件/子组件拼装（代码指标未单文件解析）；报告已证页面 0 请求或主区本地 state。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：为什么没数据——受控导入模板 0（预览/提交无模板可依）、期初批次 0、草稿 0、退役 0；动作按钮全部禁用（真库缺写入服务）。缺口方案（只写文档）：①先发布导入模板（import（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：前序 N57 ADM-02 质量完整材料编制（quality-policy-materials）；后置 N59 ADM-02 终端设备与内部通知（terminal-governance）；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：补导入模板/期初批次/草稿/退役表与写入服务，启用 5 动作；顶部「主数据台账 → 导入模板 → 预览 → 受控导入」节点条；禁用按钮转真接口。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 3 批已出）**：`04-执行记录/线框图-N58-主资料与受控导入-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

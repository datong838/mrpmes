task: N65
# DOC-03 模板与受控输出 研究报告

- 检查项：N65（菜单17 · 来源：§7.1 菜单17·报表与经营）
- 左侧菜单：菜单17 · 报表与经营（路由：`controlled-output` → `/page/controlled-output`，组件 `ControlledOutputWorkspace`）
- 页段：DOC-03 ｜ 顶部业务链归属：platform（reports 经营阅读工作区链第 4 步：management-overview → improvement-cases → price-risk-plan → controlled-output）
- 前置节点 / 后置节点：菜单前序 N64 MGT-03 价格敞口套保与资金计划；链上前序 `price-risk-plan`（N64）/ `management-overview`（N62）；本卡是菜单17 末卡（菜单17 共 4 卡 N62–N65）
- 检查日期：2026-12-15
- 形态预判（开工备案）：偏「办理/表单型 + 配置/规则型」；只读探针清单：① `/page/controlled-output` 路由渲染与 `AppShell` 菜单归属；② `controlledOutputVisual` 前端请求清单（是否 0 fetch）；③ 20 张 `report_*` 表与 `records_data` kind `reportTemplate`/`controlledOutput` 行数；④ 相关端点实返：`reporting-summary`、`report-templates`、`controlled-outputs`（GET/POST 定义）、`reportPreview`、`reportColumnsDraft`、`outputHistory`、`output/jobs`、`report-correction-reality-summary`；⑤ 旧 H 页 `controlledOutput.tsx` 是否被路由挂载；⑥ 与 N54（菜单13 同路由 DOC-03）重复归属核对。成本：1 张卡、一次只读探查、1 份报告（约 10 分钟只读，不改码不写库）。

## 0. 形态判定
- 形态：办理/表单型 + 配置/规则型混合（数据集/模板/计算公式编制与版本发布 + 受控输出任务；页头「报表、标签与计算规则」「报表模板与受控输出」）
- 判断依据：本节点是「数据集版本 → 模板版本 → 公式编译/独立审核/发布/停用预约 → 受控输出任务（排队/生成/补打）」的配置与受控办理工作区；页面 6 个页签（数据集设置 / 模板排版 / 报表与补打 / 公式编制 / 独立审核与发布 / 停用预约）+ 21 个命令身份，属于配置与受控办理混合形态。

## ① 有没有数据表/数据
- 结论：**`report_*` 20 张表全 0**；`records_data` kind `reportTemplate` / `controlledOutput` **0 行**；老库无报表模板/数据集/受控输出数据（`futureReport` 等只是 schema 探针）；真实存在的只有报工/产出侧旁证数据（`outputHistory` 307,199、`output/jobs` 801、`reportPreview` 三张 legacy 表行数）。
- 实查证据：E1、E2、E3（见 `## 证据`）：
  - `report_*` 20 表（`information_schema` 确认真实表名，逐表 count）：`report_birth_capture` 0、`report_completion_component` 0、`report_completion_reversal` 0、`report_control_state` 0、`report_data_snapshot` 0、`report_dataset_revision` 0、`report_definition_revision` 0、`report_execution_binding` 0、`report_execution_context` 0、`report_labor_correction` 0、`report_labor_state` 0、`report_output_allocation` 0、`report_output_artifact` 0、`report_output_attempt` 0、`report_output_job` 0、`report_output_job_event` 0、`report_output_profile` 0、`report_physical_correction_event` 0、`report_snapshot_part` 0、`report_source_event_link` 0。
  - `records_data`：`reportTemplate` 0、`controlledOutput` 0；按 `kind ilike '%report%' / '%output%' / '%template%' / '%controlled%'` 实查只命中 `legacy.schema.futureReport|1`（schema 探针，非报表模板）。
  - 端点自述（E3）：`GET page/reporting-summary` → `definitions 0 / datasets 0 / snapshots 0 / controlStates 0 / executions 0 / payrollStatements 0`，note「报表域一条都没有：report_definition_revision、report_dataset_revision、report_data_snapshot、report_control_state、report_execution_binding、payroll_employee_statement 全部 0 行 —— 连一张报表定义、一份工资单都没有生成过」；`GET report-templates` → `{items:[]}`；`GET controlled-outputs` → `{items:[]}`。
  - 旁证真数（E3）：`page/reportPreview` → 订单（`legacy.full.khddml`）11,149 行、采购单（`legacy.full.cljhcgdml`）4,069 行、完工明细（`legacy.full.produceFinishDetails`）307,199 行；`page/reportColumnsDraft` → `reportId=default, table=khddml` 列草稿（zt/dhfs/dhsj…）；`page/outputHistory?pageSize=1` → total **307,199**（样本 2026112523#1 / 2026-11-26 / 坯料 0102 / 120 kg·204 支 / generated）；`output/jobs?pageSize=1` → total **801**（样本 2026-11-26 产出批次 outputKg 4192.77·outputPcs 10496·recordCount 12·workerCount 5）；`page/report-correction-reality-summary` → productionReports 290,635 / correction* 全 0。
- 结论补注：`outputHistory` 与 `output/jobs` 是**报工/产出业务记录**，不是本页受控输出任务（`report_output_job` / `report_output_artifact` 全 0）。

## ② 页面是否符合该形态
- 页面实际调用的端点：**0 个（全页无 fetch）** —— `grep -rn "fetch(\|api/tnet" client/renderer/src/pages/d/controlledOutputVisual/` 唯一命中的是 `formulaFixtures.ts` 的 `expressionCases` 常量文本，无网络请求；页头写死「当前：现有数据没有报表模板与受控输出任务（report_output_* 全 0 行）」——这句文案与真库一致，但**不是从端点读来的**。
- 页面主区：全部本地模型——`outputModel.ts` 的 `initial()` 本地合成（`actor:'editor'`、`businessDate:'2026-10-26'`、`DOC03-ORIGINAL-*` 键、`useWorkspaceState('doc03-controlled-output-v1')`）；`identities.ts` 21 个命令身份（dataset.createDraft/reviseDraft/publish、template.createDraft/reviseDraft/publish、output.createJob、label.reprintApproved、formula.* 13 个）；`formulaBindings.ts` 1,314 行、`formulaSuites.ts` 214 行、`formulaFixtures.ts` 表达式案例（`quantity * factor` + digest）；`approvalBindings.ts` 274 行；6 页签 + 例外 6 条（草稿保存≠发布、排队≠文件已生成、补打≠第二份业务事实、检查通过≠合格程序、停用到期≠后台已清理、结果不明确≠可重做）；`COUT_TODO=[]`（无待办行）。
- 是否符合：**不符合（有端面错位 + 状态链断）**：页面形态骨架（配置/办理分离、独立审核、受控输出、停用预约、例外区）符合设计；但页面 0 请求、全部数值来自本地合成；真实端点 `/api/tnet/report-templates`、`/api/tnet/controlled-outputs`（GET 空、**POST 已存在可写**）、`/api/tnet/page/reporting-summary` 均未接。服务端 `controlled-outputs.page.ts`：`POST` 校验 `templateId`（必须已在 `reportTemplate` 里存在）、`format ∈ pdf/xlsx/csv`、`requestedBy`、`idempotencyKey`，同键重放返回首次记录，写 `controlledOutput` + `idempotency:page.controlledOutputs.create`；因 `reportTemplate` 当前 0 行，**即使接上 POST 也无可引用模板**（须先有模板记录）。
- 旧 H 页 `client/renderer/src/pages/d/controlledOutput/controlledOutput.tsx` **已调真端点**（`api.get('/api/tnet/report-templates')`、`api.get('/api/tnet/controlled-outputs')`、`api.post('/api/tnet/controlled-outputs', req)`，L134/L145/L156），但 `domains.tsx` 未 import 它，`/page/controlled-output` 被 `ControlledOutputWorkspace` 先命中（视觉稿遮住旧 H 页），旧页当前不可达。页面无任何写操作落库。
- 若「无数据」：为什么没数据（链路）：
  1. 页面 → 0 请求（本地 reducer 算完即存浏览器状态，不落库）；
  2. 服务端 → `reporting-summary` 0、`report-templates` []、`controlled-outputs` []；POST 存在但从未调用；
  3. 新库 → 20 张 `report_*` 表全 0、`reportTemplate`/`controlledOutput` kind 0 —— 「报表域一条都没有」；
  4. 老库 → 无报表模板/数据集/输出 kind（`legacy.schema.futureReport` 只是 schema 探针 1 行）；只有报工产出明细 307,199、产出批次 801 可作数据集原料；
  5. 结论：**受控输出域一次业务动作都没发生过**；无模板 → 无申请；无申请 → 无作业/产物；页面只能显示写死空态 + 本地合成骨架。

## ③ 前序→本节点状态衔接
- 上一节点：菜单前序 N64 MGT-03 价格敞口套保与资金计划（`price-risk-plan`）；链上前序 `reports` 链 = management-overview（N62）→ improvement-cases（N63）→ price-risk-plan（N64）→ **controlled-output（本卡）**。
- 上一节点结束态（状态字段/关联 id）：N64 查明 21 张风险相关表全 0（commodity_trade 1 LEGACY、price_rule_revision 1 占位）、页面唯一真请求 `price-master-summary`（3,036/15,933/74）、19 个服务层命令未注册 HTTP；N62 经营指标 facts known 3 / zero 5 / unknown 1（risk 待核）；N63 改进九表 0、车次 0。本页与上述节点**无数据字段衔接**：`report_catalog`（`managementOverviewVisual/reportCatalog.ts`）22 条目录中 RPT-018 套保敞口指向 `price-risk-plan`、DOC-03 无实质报表产物可读（report_* 0）。
- 本节点能否读到：**只能读到真口径 0 与旁证底数**（`reporting-summary` 全 0、`report-templates`/`controlled-outputs` 空、`reportPreview` 三表行数、`outputHistory` 307,199、`output/jobs` 801）；**读不到**任何报表定义、数据集版本、模板版本、公式程序/审核报告/批准、输出作业/产物/重打记录。

## ④ 本节点→后节点结束态
- 下一节点：本卡为菜单17 末卡（菜单17 N62–N65 全部完成）；链上 `reports` 链第 4 步是尾；菜单下一批为 N66 起（其余菜单 / 补登 X-01..X-03）。
- 本节点办完应产出的可移交状态：数据集版本（`report_dataset_revision`）、模板定义版本（`report_definition_revision`）、数据快照（`report_data_snapshot`/`report_snapshot_part`）、执行绑定与控制态（`report_execution_binding`/`report_control_state`）、受控输出作业/尝试/产物/事件（`report_output_job`/`report_output_attempt`/`report_output_artifact`/`report_output_job_event`）/申请记录（`controlledOutput` kind）/幂等回执；产物读取授权对接 DOC-01 `content.access` 路径。
- 现在是否有可读结束态：**无**——20 张 `report_*` 全 0、`reportTemplate`/`controlledOutput` kind 0、`report-templates`/`controlled-outputs` 空；页面 `DOC03-ORIGINAL-*` 仅在本地 `useWorkspaceState('doc03-controlled-output-v1')`，刷新/换设备即丢；`outputHistory`/`output/jobs` 是报工域产物，不能当本页受控输出结束态。

## ⑤ 定性 + 方案
- 定性：**有端面错位 + 状态链断**（配置域真无源：模板/数据集/公式/受控输出一次都没建过；页面 0 请求纯本地；POST controlled-outputs 存在未接；旧 H 页接真端点但被视觉稿遮蔽）
- 方案：
  1. **页头接真口径**（作用：把写死的一句 0 改为端点真值）：接 `GET page/reporting-summary`（definitions 0 / datasets 0 / snapshots 0 / controlStates 0 / executions 0 / payrollStatements 0）与 `GET report-templates`（[]）、`GET controlled-outputs`（[]），并在页头标注 `report_output_*` 全 0 与原因。成本 0.3 人日；验证：端点数字变化时页头同步变化。
  2. **建立模板最小真源后再接受控输出申请**：`POST /api/tnet/controlled-outputs` 已存在（校验 templateId 必须在 `reportTemplate`、format ∈ pdf/xlsx/csv、requestedBy、idempotencyKey，同键重放返回首次记录）；但 `report-templates` 空 → 需先由业务/文控岗创建 `reportTemplate`（kind `reportTemplate`）或明确 20 张 `report_*` 表与 kind 两套载体主从。先接 GET 展示 + POST `output.createJob`（幂等键随行）。成本 0.5–1 人日；验证：建 1 个模板 → POST 申请返回 OUT-… → `controlled-outputs` total 1；同键重放 `replayed:true` 且不新增行。
  3. **模板/数据集/公式落表**：`report_definition_revision`/`report_dataset_revision`/`report_data_snapshot`/`report_control_state`/`report_execution_binding` 全 0；页面 21 身份中 dataset 3 / template 3 / output 2 / formula 13（含编译、试算、提交、取消、独立审核、退回、撤回、发布、停用预约、取消停用）需逐一确认写端点与主表；数据集原料可用真实 legacy（`reportPreview` 三表行：订单 11,149 / 采购单 4,069 / 完工明细 307,199；`reportColumnsDraft` khddml 列草稿），模板定义（格式/版式/是否受控）由业务给。成本 2–3 人日（口径 + 建表 + 端点）。
  4. **公式引擎与 13 动作**：当前仅本地 `formulaFixtures`（`quantity * factor` 带 digest）与 `formulaBindings`/`formulaSuites` 骨架；需业务定公式语言、检查项（语法/类型/单位/来源）、独立审核人数（页面有 reviewer1/reviewer2 两独立审核）与停用预约规则；不得与成本/工资公式混用。成本 1–2 人日（业务口径先行）。
  5. **两个入口收敛 + 菜单归属**：`/page/controlled-output` 在 `AppShell` 映射到 `document-review` 分组（L83），侧栏「报表与经营」实际指向 `/page/reports`（→ management-overview，L261-263 注释写明视觉稿里 controlled-output 是文档域输出页）；但 `workspaceFlowData.ts` 的 `reports` 链又把 `controlled-output` 列为第 4 步；且本卡与 N54（菜单13 DOC-03，同一路由/同一组件）重复调研。建议由专题口径明确它归文档域还是报表域、菜单17 是否列此入口（避免同一页面两张卡、两套菜单）。成本 0.2 人日（口径）。
  6. **旧 H 页与合成骨架处置**：旧 `controlledOutput.tsx` 已调真端点但未挂路由（不可达）；接入前视觉稿本地 `DOC03-ORIGINAL-*` / `formulaFixtures` 标样张，接入后只保留无真源空态，不把 0 行写成假数据。成本 0.3 人日。
  7. **验证**：写 1 行 `reportTemplate` → `report-templates` total 1；POST 申请 → `controlled-outputs` total 1 且重放幂等；`reporting-summary` 相应计数 >0；研究阶段只写文档。成本：页头 + 下架样例 ≈ 0.5 人日；模板/数据集/公式/输出全链 ≈ 3–5 人日（另立卡）。
- 待用户决策：**D-61 已覆盖实质问题**（report_* 20 表 vs kind 两套载体、POST controlled-outputs 语义、模板/数据集/公式由谁给、21 身份端点、output/jobs 801 关系、产物读取走 content.access）；本卡新增 **D-72**（已同步登记 `Q0-待用户决策.md`）：`/page/controlled-output` 归属冲突——`AppShell` 分组为 `document-review`、侧栏「报表与经营」指向 `/page/reports`，而 `workspaceFlowData.reports` 链把它列为第 4 步；菜单13（N54）与菜单17（N65）同路由同组件重复调研，是否收敛为单一菜单归属与单一卡片。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是**。依据：① 页面本身就是 21 个命令身份的多岗办理（编制岗 `editor`、独立审核 `reviewer1`/`reviewer2`、出报表岗/设备执行岗 `operator`），流程链「确认用途取数 → 核对独立审核原版 → 核对封存资料安排生成 → 查看文件再办理打印 → 保留原记录处理异常」；② 页面例外区 6 条明确效力边界（草稿保存≠发布、排队≠文件已生成、补打≠第二份业务事实、检查通过≠合格程序、停用到期≠后台已清理、结果不明确≠可重做）；③ 真实底数海量（报工 290,635、完工明细 307,199、产出批次 801）但受控输出 0，一旦建模板即需跨岗；单表无法表达独立审核/批准/产物权限。
- Q2 若需要，协同怎么建模：发起＝数据集/模板/公式编制岗（保存草稿、修订、编译、试算、提交）；承接＝独立审核岗（reviewer1/reviewer2 分别审核同一原稿，须与编制人不同自然人，页面 `assignedFormula` 限制只办本人受派项）+ 发布岗（核全部规定审核及对应原版后发布）；操作岗（`output.createJob` 按封存资料排队，`label.reprintApproved` 按原批准份数与设备补打）+ 设备/生成服务（实际生成并校核文件才备好，查看/导出/打印各有权限证据）；前置＝已登记取数方式、完整数据集版本、模板版本与字节原版、公式程序+检查报告、封存快照与双截止；时限＝页面写死业务日 2026-10-26、无真源不编（D-61/D-72）；证据＝版本号与发布记录、公式审核回执、输出作业/产物/事件、幂等键（`idempotencyKey`）；关闭＝产物生成后按权限读取不自动公开；停用预约到期即阻新用途不待后台清理；同幂等键重放返回首次记录。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本页是待办/办理工作区（`PlatformTodo` rows 当前 `COUT_TODO=[]` 0 行）；交接＝编制岗→独立审核岗→发布岗→出报表岗→设备执行岗，产物→DOC-01 受控读取权限；消息只作通知，不代审核/批准/打印回执；`output-history` / `report-preview` / `document-task-route` 等页面均有「进入报表与输出工作区 →」链接指向 `#controlled-output`；汇总不越权、缺项不补零、模板/公式是配置不是业务事实。
- Q4 与腾讯 IM 群关系：**可推文控/财务/经营群通知**（模板待审核、公式待独立审核、输出任务排队/已备好、停用预约生效提醒）；审核决定、批准、产物下载与打印须留系统回执，群消息不代批不发送受控文件正文；当前页面/服务端无 IM 路由，如需推送单独立项。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**——配置/办理型：应有数据集版本列表（名称/版本/栏目/状态）、模板版本列表（模板/版本/用途/状态）、公式版本与审核步骤列表、受控输出任务列表（作业号/状态/产物/重打）、停用预约列表、待办与例外清单。
- 实际是否有数据列表：**无真实列表**——页面 6 页签与 `PlatformTodo` 骨架在（`todoQ`/`todoSt` 筛选），但 `COUT_TODO=[]` 待办 0 行；数据集/模板/公式/作业全部来自本地 `outputModel.initial()`（`DOC03-ORIGINAL-*` 合成）；`report-templates`、`controlled-outputs` 均 `items:[]`；`reporting-summary` 全 0；页头写死「report_output_* 全 0 行」。`outputHistory` 307,199 与 `output/jobs` 801 是报工域旁证，本页未接。
- 列表入口/位置：`ControlledOutputWorkspace` 主区（页签 dataset / template / output / formula / review / retirement）；`OutputPanels.tsx`（`DatasetPanel`/`TemplatePanel`/`JobsPanel`/`FormulaPanel`）；`PlatformTodo` 待办区（0 条）；`COUT_EXCEPTIONS` 例外 6 条；页头 `todoQ`/`todoSt` 筛选。
- 数据来源端点：页面实际调用 **0 个**；已有未接：`GET /api/tnet/page/reporting-summary`、`GET /api/tnet/report-templates`、`GET /api/tnet/controlled-outputs`、`POST /api/tnet/controlled-outputs`（写 `controlledOutput`，幂等键）、`GET /api/tnet/page/reportPreview`、`GET /api/tnet/page/reportColumnsDraft`、`GET /api/tnet/page/outputHistory`（307,199）、`GET /api/tnet/output/jobs`（801）、`POST /api/tnet/output/createJob`、`GET /api/tnet/page/report-correction-reality-summary`。
- 真实数据探查（E1–E4）：`report_*` 20 表全 0；`records_data` `reportTemplate`/`controlledOutput` 0、相关 kind 仅 `legacy.schema.futureReport|1`；`reporting-summary` 全 0；`report-templates` []；`controlled-outputs` []；`reportPreview` 订单 11,149 / 采购单 4,069 / 完工明细 307,199；`reportColumnsDraft` khddml 列草稿；`outputHistory` 307,199（样本 2026112523#1 坯料 120 kg·204 支 generated）；`output/jobs` 801（2026-11-26 outputKg 4192.77·recordCount 12）；`report-correction-reality-summary` productionReports 290,635 / 更正 0。
- 是否有行内点选/详情入口：**仅本地详情弹层**（「资料详情」/「原办理结果」/「展开技术核对记录」按钮可点，但对象是本地 `DOC03-ORIGINAL-*` 与 `formulaFixtures`；无真实列表对象可点选）。旧 H 页无路由挂载。
- 若「应有而无」或「有端面无数据」：为什么没数据——① 页面 0 请求，主区全本地合成；② `report_*` 20 表全 0、kind 0、`reporting-summary` 0；③ `POST controlled-outputs` 存在但因 `reportTemplate` 0 行无法成功建单；④ 老库无报表模板源，只有报工/产出底数可作原料；⑤ 旧 H 页接真端点但被视觉稿遮蔽。缺口方案（只写文档）：① 页头接 `reporting-summary` + `report-templates`/`controlled-outputs`；② 业务定义模板/数据集/公式规则并先落 1 条 `reportTemplate`；③ 接 `POST controlled-outputs` 做最小可写闭环，再按 21 身份分阶段建 `report_*` 写端点；④ 接 `reportPreview`/`reportColumnsDraft`/`outputHistory` 作真实数据集原料（不造源）；⑤ 明确菜单归属与 N54/N65 去重；⑥ 接入后下架本地合成骨架。

## 证据
```text
$ sed -n '962,966p' client/renderer/src/routes/domains.tsx
  {
    path: '/page/controlled-output',
    title: '模板与受控输出',
    render: () => <ControlledOutputWorkspace />,
  },
$ grep -n "controlled-output" client/renderer/src/components/AppShell.tsx
83:  ['/page/controlled-output', 'document-review'],
261:  // 2026-12-07：视觉稿侧栏该项是 #reports（经营指标与风险），本侧原指向 controlled-output（视觉稿里那是
262:  // 文档域的输出页，同文案不同目标）。改为 reports，controlled-output 路由保留可直达。
263:  { path: '/page/reports', short: '报表', label: '报表与经营', group: '汇总与商业' },
$ grep -rn "fetch(\|api/tnet" client/renderer/src/pages/d/controlledOutputVisual/ | cut -c1-180
client/renderer/src/pages/d/controlledOutputVisual/formulaFixtures.ts:3:export const expressionCases={multiply:{expression:'quantity * factor',digest:'02a064a951b1fad340021a8c1f47d...
（仅常量文本，无 fetch / api 请求 —— 视觉稿页 0 请求）
$ grep -n "api/tnet" client/renderer/src/pages/d/controlledOutput/controlledOutput.tsx
134: const res = await api.get<{ items: ReportTemplate[] }>('/api/tnet/report-templates');
145: const res = await api.get<{ items: ControlledOutputRecord[] }>('/api/tnet/controlled-outputs');
156: return await api.post<ControlledOutputRecord>('/api/tnet/controlled-outputs', req);
（旧 H 页已接真端点，但 domains.tsx 未 import 它，/page/controlled-output 被视觉稿遮住）
$ curl -s -m 8 "http://localhost:8080/api/tnet/page/reporting-summary"
{"summary":{"definitions":0,"datasets":0,"snapshots":0,"controlStates":0,"executions":0,"payrollStatements":0},"note":"报表域一条都没有：report_definition_revision、report_dataset_revision、report_data_snapshot、report_control_state、report_execution_binding、payroll_employee_statement 全部 0 行 —— 连一张报表定义、一份工资单都没有生成过..."}
$ curl -s -m 8 "http://localhost:8080/api/tnet/report-templates"
{"items":[]}
$ curl -s -m 8 "http://localhost:8080/api/tnet/controlled-outputs"
{"items":[]}
$ curl -s -m 8 "http://localhost:8080/api/tnet/page/reportPreview"
{"reportId":"default","title":"报表 default","generatedAt":"2026-12-15T01:01:55.909Z","rows":[{"id":"legacy.full.khddml","name":"订单","value":11149,"unit":"行","updatedAt":""},{"id":"legacy.full.cljhcgdml","name":"采购单","value":4069,"unit":"行","updatedAt":""},{"id":"legacy.full.produceFinishDetails","name":"完工明细","value":307199,"unit":"行","updatedAt":""}]}
$ curl -s -m 8 "http://localhost:8080/api/tnet/page/reportColumnsDraft" | head -c 300
{"reportId":"default","table":"khddml","items":[{"id":"zt","column":"zt","order":1,"visible":true,"label":"状态","desc":"","sample":"04"},{"id":"dhfs",...}]}
$ curl -s -m 8 "http://localhost:8080/api/tnet/page/outputHistory?pageSize=1"
{"items":[{"id":"2026112523#1","reportDate":"2026-11-26","reportNo":"2026112106","lineCode":"1","productCode":"0102","productName":"坯料","outputQty":120,"outputPcs":204,"unit":"kg","qaState":"0","orderNo":"","status":"generated","generatedAt":"2026-11-26 0:00:00","generatedBy":"260710042"}],"total":307199,"page":1,"pageSize":1}
$ curl -s -m 8 "http://localhost:8080/api/tnet/output/jobs?pageSize=1"
{"items":[{"jobId":"2026-11-26","jobName":"2026-11-26 产出批次","status":"generated","outputKg":4192.77,"outputPcs":10496,"recordCount":12,"workerCount":5,"generatedAt":"2026-11-26"}],"total":801,"page":1,"pageSize":1}
$ curl -s -m 8 "http://localhost:8080/api/tnet/page/report-correction-reality-summary"
{"summary":{"productionReports":290635,"correctionApplications":0,"payloadRevisions":0,"correctionScopes":0,"correctionPlans":0,"completionReversals":0},"note":"报工记录是真的（production_report 290,635 行）；但更正申请 0 条..."}
$ psql "postgres://mrpmes@127.0.0.1:5432/mes_shard_01" -Atc "select count(*) from information_schema.tables where table_schema='public' and table_name like 'report\_%'"
20
$ psql ... -Atc "select string_agg(table_name||'='||(xpath('/row/c/text()', query_to_xml(format('select count(*) c from %I', table_name), false, true, '')))[1]::text, ' ' order by table_name) from information_schema.tables where table_schema='public' and table_name like 'report\_%'"
report_birth_capture=0 report_completion_component=0 report_completion_reversal=0 report_control_state=0 report_data_snapshot=0 report_dataset_revision=0 report_definition_revision=0 report_execution_binding=0 report_execution_context=0 report_labor_correction=0 report_labor_state=0 report_output_allocation=0 report_output_artifact=0 report_output_attempt=0 report_output_job=0 report_output_job_event=0 report_output_profile=0 report_physical_correction_event=0 report_snapshot_part=0 report_source_event_link=0
$ psql ... -Atc "select kind,count(*) from records_data where kind ilike '%report%' or kind ilike '%output%' or kind ilike '%template%' or kind ilike '%controlled%' group by 1 order by 2 desc limit 12"
legacy.schema.futureReport|1
$ grep -rn "controlled-outputs\|report-templates\|reporting-summary" cloud/server/src/page/*.ts | grep "routes.set\|path:"
cloud/server/src/page/controlled-outputs.page.ts:27:  { path: 'report-templates', method: 'GET', kind: 'query' },
cloud/server/src/page/controlled-outputs.page.ts:28:  { path: 'controlled-outputs', method: 'GET', kind: 'query' },
cloud/server/src/page/controlled-outputs.page.ts:29:  { path: 'controlled-outputs', method: 'POST', kind: 'command' },
cloud/server/src/page/controlled-outputs.page.ts:59:  routes.set('GET report-templates', async () => {
cloud/server/src/page/controlled-outputs.page.ts:66:  routes.set('GET controlled-outputs', async () => {
cloud/server/src/page/controlled-outputs.page.ts:73:  routes.set('POST controlled-outputs', async (input) => {
cloud/server/src/page/domain-summaries.page.ts:31:  { path: 'page/reporting-summary', method: 'GET', kind: 'query' },
cloud/server/src/page/domain-summaries.page.ts:74:  routes.set('GET page/reporting-summary', async (input) => {
$ sed -n '73,108p' cloud/server/src/page/controlled-outputs.page.ts
  routes.set('POST controlled-outputs', async (input) => {
    ... if (!templateId) throw pageFail('INVALID_INPUT', 'templateId 不能为空');
    ... if (!format || !FORMATS.includes(format as OutFormat)) throw pageFail('INVALID_INPUT', `format 非法：${String(format)}`);
    ... const tpl = await s.get<TemplateDoc>(KIND_REPORT_TEMPLATE, templateId);
    if (tpl === undefined) throw pageFail('NOT_FOUND', `报表模板不存在：templateId`, 404);
    ... await s.insert(KIND_CONTROLLED_OUTPUT, doc.id, doc); await s.put(KIND_IDEM_OUTPUT, idemKey, { response: doc });
（模板必须先在 kind reportTemplate 存在；当前 report-templates 空 → POST 无可引用模板）
$ grep -n "COUT_TODO\|roleText\|identities" client/renderer/src/pages/d/controlledOutputVisual/ControlledOutputWorkspace.tsx client/renderer/src/pages/d/controlledOutputVisual/identities.ts | head -4 | cut -c1-160
ControlledOutputWorkspace.tsx:... const COUT_TODO=[];
（21 个 identities 命令：dataset.* 3 / template.* 3 / output.createJob / label.reprintApproved / formula.* 13）
```

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：同 N54：模板/数据集/公式/受控输出全链，单一菜单归属。
- **为什么这样设计**：同路由被挂 document-review 分组且侧栏报表指向 /page/reports，造成双入口与双卡重复（14 §4）。
- **对业务的强化与提升**：收敛后单一入口；`POST controlled-outputs` 可打通。
- **边界与约束**：与 N54 重复调研；`report_*` 全 0；旧 H 页 `controlledOutput.tsx` 已调真端点但不可达。
- **旧系统痛点 → 本设计回应**：report_* 20 表 0、reportTemplate/controlledOutput kind 0、侧栏「报表与经营」指 /page/reports、ControlledOutputWorkspace 0 fetch；旧页入口指向错位；新设计 N54/N65 合单卡、单一菜单归属、先落 1 条模板再接 POST。
- **设计依据**：`14-文档审批报表权限与平台岗位.md` §4；`330–350-U24` 输出契约。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`AppShell` L83 分组、侧栏「报表与经营」指 `/page/reports`、`workspaceFlowData.reports` 链列第 4 步；`ControlledOutputWorkspace` 0 fetch；`report_*` 20 表 0、`reportTemplate`/`controlledOutput` kind 0。
- **审查结论与补强**：方案成立。补强：N54/N65 合并单卡、单一菜单归属；先落 1 条 reportTemplate 再接 POST；旧 H 页收敛。
- **Q0 建议 ★最佳复核**：D-72 维持 ★A（controlled-output 归单一菜单、N54/N65 合并单卡；页头接真口径；先落 1 条 reportTemplate 再接 POST；与 D-61 合并）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 24px / 字号 28px / 行高 1.7；surface 6 块、说明 2 处、无 fetch。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：为什么没数据——① 页面 0 请求，主区全本地合成；② report_* 20 表全 0、kind 0、reporting-summary 0；③ POST control（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：有页签/步骤块但无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：菜单前序 N64 MGT-03 价格敞口套保与资金计划；链上前序 price-risk-plan（N64）/ management-overview（N62）；本卡是菜单17 末卡（菜单17 共 4 卡 N62–N65）；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：与 N54 同页；接真端点与 20 表；顶部「模板/数据集 → 受控输出 → 回执」节点条；本地 reducer 停用，紧凑两栏。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 3 批已出）**：`04-执行记录/线框图-N65-模板与受控输出-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

task: N54
# DOC-03 报表模板与受控输出 研究报告

- 检查项：N54（菜单13 · 来源：§7.1 菜单13）
- 左侧菜单：第 13 个菜单 · 文件与知识（路由：`controlled-output` → `/page/controlled-output`，组件 `ControlledOutputWorkspace`）
- 页段：DOC-03 ｜ 顶部业务链归属：platform
- 前置节点 / 后置节点：前置 DOC-02 岗位知识库（N53）；后置 ADM-01 账号与权限（N55，路由 `account-access`，菜单14 账号与权限）
- 检查日期：2026-12-15

## 0. 形态判定
- 形态：**办理/表单型 + 配置/规则型混合**（数据集/模板/计算公式/受控输出任务；页头写「报表、标签与计算规则」「报表模板与受控输出」）
- 判断依据：本节点用途是「数据集版本 → 模板版本 → 计算公式（编译/批准/退休）→ 受控输出任务（job/artifact）」——配置与受控办理为主，列表是任务与版本核对。

## ① 有没有数据表/数据
- 结论：**20 张 `report_*` 表全 0；`reportTemplate`/`controlledOutput` kind 0 行；老库无报表模板数据（`pubbmxx` 26 是部门信息非报表）；只有报工/产出侧真实数据（`outputHistory` 307,199、`output/jobs` 801）作旁证**
- 实查证据：E1、E2、E3（见 `## 证据`）：
  - `report_definition_revision` **0**、`report_dataset_revision` **0**、`report_data_snapshot` **0**、`report_control_state` **0**、`report_execution_binding` **0**、`report_output_job` **0**、`report_output_job_event` **0**、`report_output_artifact` **0**、`report_output_attempt` **0**、`report_output_profile` **0**、`report_output_allocation` **0**、`report_snapshot_part` **0**、`report_*` 其余（birth_capture / completion_component / completion_reversal / execution_context / labor_correction / labor_state / physical_correction_event / source_event_link）全部 **0**
  - `page/reporting-summary`：definitions 0 / datasets 0 / snapshots 0 / controlStates 0 / executions 0 / payrollStatements 0；note「报表域一条都没有：report_definition_revision、report_dataset_revision、report_data_snapshot、report_control_state、report_execution_binding、payroll_employee_statement 全部 0 行 —— 连一张报表定义、一份工资单都没有生成过。报表编制、更…」
  - 端点 `report-templates` → `{items:[]}`；`controlled-outputs` → `{items:[]}`；`records_data` kind `reportTemplate`/`controlledOutput` **0 行**
  - 老库 `legacy.full.pubbmxx` **26** 是部门信息（bmdm/bmmc/bmrs 制造四科(全检)/父亲部门等，被 final-closing.page.ts 用作车间维度），**不是报表模板**；按 `%report%`/`%bb%`/`%template%` 无报表模板 kind
  - 旁证真数据：`page/outputHistory` **307,199**（报工产出明细，样本 2026-11-26 坯料 120 kg/204 支 generated）、`output/jobs` **801**（产出批次 2026-11-26 outputKg 4192.77 / 12 条）；`page/reportPreview` 返回 legacy 行数（订单 11,149/采购单 4,069/完工明细 307,199）；`page/reportColumnsDraft` 返回 khddml 列配置草稿；`page/report-correction-reality-summary`：productionReports 290,635 / correctionApplications 0 / payloadRevisions 0 / correctionScopes 0 / correctionPlans 0 / completionReversals 0（note「报工记录是真的…一次报工更正都没有发生过」）

## ② 页面是否符合该形态
- 页面实际调用的端点：**0 个（全页无 fetch）**。页头文案写死「当前：现有数据没有报表模板与受控输出任务（report_output_* 全 0 行）」；主区全为本地模型：
  - `outputModel.ts`：`initial()` 本地合成（`actor:'editor'`、`businessDate:'2026-10-26'`、`core`/`formula` 状态、`DOC03-ORIGINAL-*` 键）；`identities.ts` **21 个身份**（`dataset.createDraft`/`reviseDraft`/`publish`、`template.createDraft`/`reviseDraft`/`publish`、`output.createJob`、`formula.*` 等）
  - `formulaBindings.ts` **1,314 行**、`formulaSuites.ts` 214 行、`formulaFixtures.ts`（`expressionCases` 如 `quantity * factor` 带 digest）、`formulaActions.ts`/`formulaAuthority.ts`、`OutputPanels.tsx`；全是本地公式/模板模型
  - 自标「准确 DOC03 command/AV/Unit/caller 不符，不混其它域」「已读当前真实合成原源/版本；不封存新 snapshot、不生成新批准/程序/产物」
- **真端点存在未接**（E4）：`GET /api/tnet/report-templates`（items []，只读参考模板 kind `reportTemplate`）、`GET /api/tnet/controlled-outputs`（items []，受控输出申请 kind `controlledOutput`）、`POST /api/tnet/controlled-outputs`（body.idempotencyKey 幂等键，**写端点已存在**）、`page/reporting-summary`、`page/reportPreview`、`page/reportColumnsDraft`、`page/outputHistory`、`output/jobs`、`output/createJob`(POST)、`page/report-correction-reality-summary`；本页均未调。
- 是否符合：**不符合（有端面错位 + 状态链断 + 配置域真无源）**——页面 0 请求纯本地；report_* 全 0、模板/输出 kind 0、POST controlled-outputs 未接；老库无报表模板源。
- 若「无数据」：先回答为什么没数据，链路逐层：
  1. 页面 → 0 请求，本地公式/模板/作业模型；
  2. 服务端 → report-templates / controlled-outputs 均空、POST controlled-outputs 可写但从未写过；reporting-summary 全 0；
  3. 新库 → 20 张 report_* 表全 0（从未建过报表定义/数据集/快照/执行绑定/输出作业）；
  4. 老库 → `pubbmxx` 26 是部门信息；无报表模板类 kind；只有报工/产出明细 307,199 与批次 801 作数据源；
  5. 结论：**报表模板/数据集/受控输出本身一次都没建过、没跑过**（"报表域一条都没有"）。

## ③ 前序→本节点状态衔接
- 上一节点：DOC-02 岗位知识库（N53，`knowledge-wiki`）
- 上一节点结束态（状态字段/关联 id）：N53 已查明 18 张 kb_* 表全 0、知识库 0 篇文章、页面为静态目录 + 本地模型。
- 本节点能否读到：**不能**——本页不读 `report_*`/`outputHistory`/`reporting-summary`；页面 `core`/`formula` 初始都是本地合成（无报表定义版本、无数据集）；与 N53 知识库无关联字段（知识文章 0，也无从引用）。

## ④ 本节点→后节点结束态
- 下一节点：ADM-01 账号与权限（N55，路由 `account-access`）；同菜单其他 DOC 节点（N52/N53）
- 本节点办完应产出的可移交状态：按页面身份族——① 数据集草稿/修订/发布（`dataset.*`）；② 模板草稿/修订/发布（`template.*`）；③ 公式草稿/编译/批准/取消/退休（`formula.*`）；④ 受控输出任务（`output.createJob` → `report_output_job`/`report_output_attempt`/`report_output_artifact`/`report_output_job_event`）；⑤ 输出产物需可读取权限（与 DOC-01 的 `content.access` 路径一致）。
- 现在是否有可读结束态：**无**——`report_output_job`/`report_output_artifact`/`report_output_attempt` 0，`report_definition_revision`/`report_dataset_revision`/`report_data_snapshot`/`report_control_state`/`report_execution_binding` 0；`reportTemplate`/`controlledOutput` kind 0；`report-templates`/`controlled-outputs` 空；页面 `DOC03-ORIGINAL-*` 只在本地 `useWorkspaceState('doc03-controlled-output-v1')`。真实的 `outputHistory` 307,199 / `output/jobs` 801 是业务报工产出（另一域），不是本页受控输出任务的产物。

## ⑤ 定性 + 方案
- 定性：**有端面错位 + 状态链断**（模板/数据集/输出全 0；页面 0 请求纯本地；POST controlled-outputs 存在未接）
- 方案（只写方案，不改代码、不写库）：
  1. **页头接真口径**（作用：写死文案改为读真）：接 `page/reporting-summary`（definitions 0/datasets 0/snapshots 0/controlStates 0/executions 0/payrollStatements 0）与 `report-templates`（items []）、`controlled-outputs`（items []），显示 0 与原因。成本 0.3 人日；验证：页面数字与端点一致。
  2. **接受控输出申请写端点**（作用：让「申请受控输出」落库）：`POST /api/tnet/controlled-outputs`（带 idempotencyKey，返回 `controlledOutput` 记录）已存在；把页面 `output.createJob` 接它，并明确 `report_output_*` 表与 `controlledOutput` kind 的关系（一套还是两套）。成本 0.5–1 人日；验证：申请一次后 `controlled-outputs` 列表有行且重放同幂等键返回首次记录。
  3. **模板/数据集/公式层建表或复用**（作用：让 21 身份有载体）：`report_definition_revision`/`report_dataset_revision`/`report_data_snapshot`/`report_control_state`/`report_execution_binding` 全 0；`reportTemplate` kind 0；需业务给数据集来源（可用 legacy 行/列如 `reportPreview`/`reportColumnsDraft`）、模板定义（版式/格式 pdf/xlsx/csv、controlled 标记）、公式政策；然后建写端点或明确用 `reportTemplate` kind 存储。成本 2–3 人日；验证：建一版模板/数据集后 `report-templates` 返回非空，一次输出生成 `report_output_job`/`artifact`。
  4. **公式引擎与退休规则**（作用：页面公式身份 `formula.*` 共 8 个（编译/批准/取消/退休等））：当前 `formulaFixtures` 只有 `quantity * factor` 等本地表达式案例；需业务确认公式语言/校验/生效/退休流程；不与成本/工资计算混。成本 1–2 人日（口径）+ 建表。
  5. **报工更正/产出真实数据旁证**：`outputHistory` 307,199、`output/jobs` 801、`reportPreview` legacy 行数、`reportColumnsDraft` khddml 列草稿是可用的真实数据源；可用于本页模板预览/数据集，不必从零造源。成本 0.3 人日（对接口径）。
  6. **合成案例隔离**（作用：`DOC03-ORIGINAL-*`/`expressionCases` 等本地模型 2,211 行代码仍为主区）：接入前标样张；完后清空。成本 0.3 人日。
- 待用户决策（已登记 Q0，D-61）：
  - 需明确 20 张 report_* 表与 records_data kind `reportTemplate`/`controlledOutput` 两套载体以哪套为准；`POST controlled-outputs` 写 `controlledOutput` 是否就是受控输出申请。
  - 模板定义（格式/版式/是否受控）由谁给；数据集来源是否用 legacy 表/列（`reportPreview`/`reportColumnsDraft` 已能读）。
  - 21 身份哪些先建写端点（数据集 3/模板 3/输出作业 1/公式 8+）；岗位与时限。
  - 公式语言/编译/批准/退休（`formula.*`）规则与适用范围。
  - `report_output_*` 与 `output/jobs`（801 报工产出批次）是什么关系——并存还是别名？
  - 受控输出产物读取权限是否走 DOC-01 的 content.access/读票据路径。

## 6. 协同设计思考（Q1–Q4）
> 原则：老库没有协同，但按新系统设计能力，当前任务在链路里是否应走到不同协同步骤？按新系统设计组织现有业务，不机械搬老库数据。
- Q1 本节点是否必须走协同：**是**。依据：① 真实未完成量：报表域 0 定义/0 输出，但底数海量（订单 11,149/采购单 4,069/完工明细 307,199/报工 290,635/产出批次 801）；一旦建模板就是跨岗；② 天然跨岗：页面身份族 21 个含「数据集 3 / 模板 3 / 公式 8+ / 输出作业 1」，角色有 `editor`/`reviewer1`/`reviewer2`/`operator`（本地 actor 定义），页面自述「不生成新批准/程序/产物」「独立审阅」「公式批准/取消/退休」；③ 现有表表达不了：report_control_state 0、report_execution_binding 0、report_output_job 0，无审批/待办/时限字段。
- Q2 若需要，协同怎么建模：
  - 发起：数据/报表编辑岗编制数据集、模板、公式草稿；操作岗发起受控输出任务。
  - 承接：独立审阅/批准（公式/模板发布）、操作岗（执行输出）、权限岗（产物读取授权）。
  - 前置：完整源数据集版本（`report_dataset_revision`）、模板版本（`report_definition_revision`）、公式编译/批准绑定（`report_control_state`、`report_execution_binding`）、输出目的。
  - 时限：**无真源不编**，登记 D-61。
  - 证据：数据集/模板版本与发布记录、公式批准与退休记录、输出作业（`report_output_job`/`attempt`/`artifact` + 事件）、幂等键（`idempotencyKey`）。
  - 关闭：输出产物生成后受控读取（不自动公开）；公式退休需取消/替代；同幂等键重放返回首次记录。
- Q3 与协同 / 交接 / 消息 / 待办的关系：
  - 待办：编辑岗待编制、审阅岗待批准（模板/公式）、操作岗待输出、权限岗待授读。
  - 协同：公式批准/取消/退休、模板发布独立审阅、数据集发布、输出任务执行。
  - 交接：报表结果 → 业务/管理看板；报工产出（output/jobs 801）→ 成本（N47）/质量；受控产物 → DOC-01 阅读权限。
  - 消息：审阅待办提醒、输出完成通知（不含敏感明细）、模板/公式退休通知。
  - 边界：模板/数据集/公式是配置，不是业务单据；受控输出不等于财务/库存事实；产物读取受权限控制。
- Q4 与腾讯 IM 群关系：建议**只推通知**（待审模板/公式、输出完成、退休通知）到相关角色群，不在群内批准或下载受控产物；群内可认领，**不需要回执**（凭据是审阅/批准/输出记录）。页面无 IM 代码。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**（办理/配置型——页面有输出任务列表、`todoQ`/`todoSt` 待办筛选、模板/数据集/公式版本列表）
- 实际是否有数据列表：**无真列表**——页头写死「0 行」；所有列表来自本地 `outputModel.initial()`（`core`/`formula`/`jobs` 合成）；真端点 `report-templates`/`controlled-outputs` 空且未接；`outputHistory` 307,199 / `output/jobs` 801 为旁证域未接
- 列表入口/位置：`ControlledOutputWorkspace` 主区（tab dataset/template/formula/output）；`OutputPanels.tsx`；`todoQ`/`todoSt` 待办筛选
- 数据来源端点：
  - 页面实际调用：**无（0 fetch）**
  - 已存在未接：`report-templates`(GET 空)、`controlled-outputs`(GET 空, POST 可写)、`page/reporting-summary`(0)、`page/reportPreview`、`page/reportColumnsDraft`、`page/outputHistory`(307,199)、`output/jobs`(801)、`output/createJob`(POST)、`page/report-correction-reality-summary`
- 真实数据探查（E1–E4）：
  - DB：20 张 report_* 全 0（见 ①）；records_data kind reportTemplate/controlledOutput 0
  - `reporting-summary`：definitions 0 / datasets 0 / snapshots 0 / controlStates 0 / executions 0 / payrollStatements 0
  - `report-templates` items []; `controlled-outputs` items []; POST controlled-outputs 存在（idempotencyKey 幂等，写 `controlledOutput`）
  - `outputHistory` total 307,199（样本 2026112523#1 2026-11-26 坯料 0102 120 kg/204 支 generated）；`output/jobs` total 801（2026-11-26 outputKg 4192.77 recordCount 12 workerCount 5）
  - `reportPreview`：reportId default title「报表 default」rows: 订单 11,149 / 采购单 4,069 / 完工明细 307,199；`reportColumnsDraft`：khddml 列草稿（zt 状态/zt…）；`report-correction-reality-summary` productionReports 290,635 / 更正全 0
  - 老库：pubbmxx 26 是部门信息（非报表模板）
  - 页面：21 身份、formulaBindings.ts 1,314 行、expressionCases（quantity*factor digest）
- 是否有行内点选/详情入口：有（tab、待办筛选、版本选择、`detail` 下钻），均本地
- 若「应有而无」或「有端面无数据」：属「有端面无数据」——先回答为什么没数据：**20 张 report_* 全 0 + 模板/输出 kind 0 + 老库无报表模板源 + 页面 0 请求**；缺口方案见 `⑤` 第 1–3 步。

## 证据
```text
$ grep -n "'/page/controlled-output'" -A 3 client/renderer/src/routes/domains.tsx
963:    path: '/page/controlled-output',
964:    title: '模板与受控输出',
965:    render: () => <ControlledOutputWorkspace />,

$ grep -rn "fetch(\|api/tnet" client/renderer/src/pages/d/controlledOutputVisual
（无任何 fetch / api 调用）
页面： «报表、标签与计算规则» «当前：现有数据没有报表模板与受控输出任务（report_output_* 全 0 行）»；outputModel.ts initial() 本地合成（actor editor、businessDate 2026-10-26、DOC03-ORIGINAL-*）；identities.ts 21 条（dataset.* / template.* / formula.* / output.createJob 等）；formulaBindings.ts 1,314 行

$ curl -s "/api/tnet/page/reporting-summary"
{"summary":{"definitions":0,"datasets":0,"snapshots":0,"controlStates":0,"executions":0,"payrollStatements":0},"note":"报表域一条都没有：report_definition_revision、report_dataset_revision、report_data_snapshot、report_control_state、report_execution_binding、payroll_employee_statement 全部 0 行 —— 连一张报表定义、一份工资单都没有生成过。…"}
$ curl -s "/api/tnet/report-templates" → {"items":[]}
$ curl -s "/api/tnet/controlled-outputs" → {"items":[]}（POST 存在：body.idempotencyKey 幂等，kind=controlledOutput）
$ curl -s "/api/tnet/page/outputHistory?pageSize=1" → total 307199  sample {"id":"2026112523#1","reportDate":"2026-11-26","outputQty":120,"outputPcs":204,"status":"generated"}
$ curl -s "/api/tnet/output/jobs?pageSize=1" → total 801  sample {"jobId":"2026-11-26","outputKg":4192.77,"recordCount":12,"workerCount":5}
$ curl -s "/api/tnet/page/reportPreview" → title 报表 default rows 订单 11149 / 采购单 4069 / 完工明细 307199
$ curl -s "/api/tnet/page/reportColumnsDraft" → reportId default table khddml items[zt 状态, dhfs 订货方式 …]
$ curl -s "/api/tnet/page/report-correction-reality-summary" → productionReports 290635 / correctionApplications 0 / payloadRevisions 0 / correctionScopes 0 / correctionPlans 0 / completionReversals 0

$ psql ... 20 张 report_% 表全 0：report_birth_capture、report_completion_component、report_completion_reversal、report_control_state、report_data_snapshot、report_dataset_revision、report_definition_revision、report_execution_binding、report_execution_context、report_labor_correction、report_labor_state、report_output_allocation、report_output_artifact、report_output_attempt、report_output_job、report_output_job_event、report_output_profile、report_physical_correction_event、report_snapshot_part、report_source_event_link
$ psql ... records_data kind in (reportTemplate, controlledOutput) → 0 行
$ psql ... legacy.full.pubbmxx|26（部门信息 bmdm/bmmc… 非报表模板）
```

> 纪律：**红线——不准改动代码，只能写文档**（只读探针，不改源码、不写库）；每个数字可复核；没查到的写「未核实 + 核实命令」。

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：报表模板/数据集/受控输出申请与产物归档，输出只从模板产生。
- **为什么这样设计**：受控输出必须已存在模板（templateId 外键校验）、格式限 pdf/xlsx/csv、幂等键（14 §4 / U24 输出契约）。
- **对业务的强化与提升**：`POST controlled-outputs` 已存在（INVALID_INPUT/NOT_FOUND 校验）；`report-templates` 可读。
- **边界与约束**：report_* 20 表全 0、templateId 必先有 reportTemplate；合成 2,211 行隔离。
- **旧系统痛点 → 本设计回应**：report_* 20 表 0、reportTemplate/controlledOutput kind 0、ControlledOutputWorkspace 0 fetch；旧页模板/输出纯静态；新设计先落 1 条模板再接 POST（幂等）、单一菜单归属、受控输出有主键校验。
- **设计依据**：`14-文档审批报表权限与平台岗位.md` §4；`330–350-U24` 输出契约群。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`reporting-summary` 全 0、`report-templates` []、`controlled-outputs` []；`/api/tnet/report-templates` 与 `/api/tnet/controlled-outputs` 路由存在（**无 page 前缀**：实测 200 返 `{items:[]}`，`/api/tnet/page/report-templates` 404 no route）；`POST controlled-outputs` 幂等 `idempotency:page.controlledOutputs.create`。
- **审查结论与补强**：方案成立。补强：与 N65 同题双卡应收敛为单卡；先落 1 条 reportTemplate 才测通 POST；模板/数据集/公式 21 身份分阶段。
- **Q0 建议 ★最佳复核**：D-61 维持 ★A（页头接 reporting-summary+report-templates/controlled-outputs，接 POST controlled-outputs；模板/公式业务给后建；与 D-72 合并）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 24px / 字号 28px / 行高 1.7；surface 6 块、说明 2 处、无 fetch。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：属「有端面无数据」——先回答为什么没数据：20 张 report_* 全 0 + 模板/输出 kind 0 + 老库无报表模板源 + 页面 0 请求；缺口方案见 ⑤ 第（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：有页签/步骤块但无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：前置 DOC-02 岗位知识库（N53）；后置 ADM-01 账号与权限（N55，路由 account-access，菜单14 账号与权限）；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：接已存在 `POST controlled-outputs` 与真实模板/数据集端点；补 20 表数据；顶部「数据集 → 模板设计 → 受控输出 → 回执」节点条；本地模型停用。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 3 批已出）**：`04-执行记录/线框图-N54-报表模板与受控输出-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

task: N52
# DOC-01 文件与审阅 研究报告

- 检查项：N52（菜单13 · 来源：§7.1 菜单13）
- 左侧菜单：第 13 个菜单 · 文件与知识（路由：`document-review` → `/page/document-review`，组件 `DocumentReviewWorkspace`）
- 页段：DOC-01 ｜ 顶部业务链归属：platform
- 前置节点 / 后置节点：前置 HR-03 工资发布与清偿（N51）；后置 DOC-02 岗位知识库（N53，路由 `knowledge-wiki`）
- 检查日期：2026-12-15

## 0. 形态判定
- 形态：**办理/表单型 + 台账/清单型混合**（4 个页签：上传与检疫 / 修订发布与独立审阅 / 文档权限治理 / 受控读取；含文件与修订列表、办理路线 5 步、上传文件选择器）
- 判断依据：本节点用途是「上传暂存 → 检疫 → 正式修订 → 独立审阅 → 发布 → 阅读权限 → 受控读」——文件从上传到受控阅读的完整生命线；核心是办理与权限管理，不是统计页。

## ① 有没有数据表/数据
- 结论：**新库文档表极少（document 2 行 ⚠ 其中 1 行 LEGACY 锚点、document_revision 1 行、已发布 0）；老库有真实文件清单 `docFileDetails` 22 行（待审 18 / 已审 4）**
- 实查证据：E1、E2、E3（见 `## 证据`）：
  - `document` **2**（非占位 1：样本 `2023050001` draft / drawing / revisionCount 0）、`document_revision` **1**、`document_access` **0**、`document_business_link` **0**、`document_read_receipt` **0**、`command_result_document` 0 / `_data` 0、`ai_review_audit` **1**、`ai_review_decision` 0、`rule_change_review` 0
  - `document-revision-reality`：summary documents 2 / validDocuments 1 / revisions 1 / published **0**；reason「现有数据有 1 条非占位文档，可按实际文档办理修订。」note「现有数据：document 2 行（非占位 1 行）、document_revision 1 行、已发布 0 行。页面上的 DOC-/EMP-/SB- 前缀编号在现有数据 0 命中，本页不再编造待办」
  - `document-journey-summary`：files **22** / pending **18** / reviewed **4** / articles **0** / outputJobs **0** / documents 2 / latestUpload 2023-05-22 08:12:49 / siteName 旭德铝制品；note「文件来自现有数据 docFileDetails（22 行，待审 18 / 已审 4，全部 A0 版，上传 2023-05-22）；kb_article 0 行、report_output_job 0 行；新库 document 只有 2 行且都是 draft（其中 1 行是 LEGACY 锚点），不当作业务单据。」
  - 老库 `legacy.full.docFileDetails` **22**（样本 fileCx 15 / docFlowId 2023050001 / fileState 待审 / fileCaption「江苏省企业计量合格确认申请书（2021版）」/ fileVersion A0 / fileSaveName 2023050001_15.doc）；老库仅 `legacy.schema.docCata` 等 1 行 schema 探针

## ② 页面是否符合该形态
- 页面实际调用的端点：**0 个（全页无 fetch）**——`DocumentReviewWorkspace` 无任何网络请求，连 `document-revision-reality` 都没接。
- 主办理区全为本地模型：
  - `documentModel.ts`（69 行）：常量 `NOW='2026-10-26T09:00:00+08:00'`；`uploadFixtures` 5 套合成传输（`TRANSFER-ACKED-2048` 设备点检说明.pdf / `TRANSFER-CLEAN-1024` 受控操作规程.pdf / `TRANSFER-QUARANTINE` / `TRANSFER-COMMITTED-EXPIRED` / `TRANSFER-LEGACY`）；`publications`/`acls` 本地状态；`execute(s,o)` 本地假执行
  - `identities.ts` **14 个身份**（`file.beginUpload` / `completeUpload` / `abortUpload` / `commitCleanRevision`、`document.publication.createDraft` / `reviseDraft` / `publishRevision` / `withdrawRevision`、`content.access.createDraft` / `reviseDraft` / `publish` / `restrict` / `retire`、`file.requestReadGrant`）
  - 页面自标「**14准确身份 · 9字段代表稿**」；`ReadableFileDetails` 写死「岗位操作规程 / 第2次修订·已发布 / PDF · 1024字节」；`DOC_TODO=[]`（待办空）；6 条 `DOC_EXCEPTIONS` 说明
  - `chooseLocalFile` 只读本地文件元数据（≤1 MiB）算 sha256，做 `fileChosen` 比对——不传服务器
- **真端点存在未接**（E4）：`page/document-revision-reality`（已接则能显示 2 文档/1 修订/0 发布）、`page/document-journey-summary`（22 文件/待审 18/已审 4）、`page/documentTaskRoute`（GET 0 + POST draft）、`page/documentJourney`（GET 缺 fileId 报 MISSING_FIELD）、`page/knowledgeTask`（GET **18** 待审任务）+ `POST page/knowledgeTask/{}/accept|reject`——后者已被 `documentTaskRouteVisual/useDocReviewTasks.ts` 使用（附属路由 `/page/document-task-route`，`DocumentTaskRoute` 真接 `page/knowledgeTask`：GET 18、POST accept/reject），**菜单页本身未接**。
- 是否符合：**不符合（有端面错位 + 状态链断）**：菜单页是纯本地样张；真文档主数据（document 1 + docFileDetails 22）与真任务读写端点在另一个路由与端点且未接本页。
- 若「无数据」：先回答为什么没数据，链路逐层：
  1. 页面 → 0 请求，本地模型；
  2. 服务端 → 有文档读取端点（reality/journey-summary/documentTaskRoute/documentJourney）与 knowledgeTask 读写（18 条待审），但本页不调；
  3. 新库 → document 2（1 锚点）/revision 1/published 0/access 0/read_receipt 0——新系统从未发布过一份受控文档、无阅读权限与读回执；
  4. 老库 → `docFileDetails` 22 行真实文件（A0 版，2023-05-22，待审 18）；
  5. 结论：**真实文件 22 份待审 + 1 条非占位文档，但新文档体系（发布/权限/票据）从未发生过**。

## ③ 前序→本节点状态衔接
- 上一节点：HR-03 工资发布与清偿（N51，`payroll-settlement`）
- 上一节点结束态（状态字段/关联 id）：N51 已查明 payroll 相关表几乎全 0、页面 0 请求、本地合成。
- 本节点能否读到：**不能**——本页不读 `docFileDetails`/`document`/`document_revision`；页面里的「岗位操作规程 / 第 2 次修订·已发布」是写死文本；`document_revision` 1 行、`document` 1 行非占位（`2023050001` draft）本页未展示；前序 HR 域与该页无关联字段。

## ④ 本节点→后节点结束态
- 下一节点：DOC-02 岗位知识库（N53，路由 `knowledge-wiki`）
- 本节点办完应产出的可移交状态：按页面 5 步——① 选具体修订和用途；② 隔离上传与真实检疫（上传会话/分段签收/摘要 → 检疫通过 → 正式修订）；③ 完整草稿与独立审阅（正文/受众/时窗/依赖/批准）；④ 发布与完整权限路径（发布不自动授阅读权，身份/文件/内容/来源/用途同时满足）；⑤ 受控读与原请求号恢复（读取票据不代表已送达；续读/AI 引用/回放重新核权）。
- 现在是否有可读结束态：**无**——`document_revision` 1 行、`published` 0、`document_access` 0、`document_read_receipt` 0；`page/documentTaskRoute` 0、`documentTaskRoute/draft` 未生成；页面 14 身份结果只在本地 `useWorkspaceState('doc01-review-v1')`；`knowledgeTask` 18 条是「待审文件任务」（老库 22 文件里 18 待审），与页面本地 14 身份不是同一套。

## ⑤ 定性 + 方案
- 定性：**有端面错位 + 状态链断**（菜单页 0 请求、纯本地样张；真文档底数 22 文件 + 1 非占位文档、knowledgeTask 18 待审在；发布/权限/受控读全 0）
- 方案（只写方案，不改代码、不写库）：
  1. **页头接真口径**（作用：让页面从写死数字变真实）：接 `page/document-revision-reality`（documents 2 / valid 1 / revisions 1 / published 0）与 `page/document-journey-summary`（files 22 / pending 18 / reviewed 4 / articles 0 / outputJobs 0 / siteName 旭德铝制品），并在页头标注「22 份历史文件待审 18、新文档体系 0 发布」。成本 0.3–0.5 人日；验证：页面数字与两端点一致。
  2. **待审文件任务接 knowledgeTask**（作用：把 18 条待审文件真正可办）：`page/knowledgeTask`（GET 18）+ `POST page/knowledgeTask/{}/accept|reject` 已存在，`useDocReviewTasks` 已使用（在 `/page/document-task-route` 附属路由）；建议把该任务列表并入本页并接入 accept/reject 落库——注意服务端 `knowledgeTask` 对应什么存储需再核（本轮未查其 kind；已记录为待核实项 + 核实命令）。成本 0.5–1 人日；验证：accept 一条后条目状态变化且可回读。
  3. **14 身份与文档主体系建写端点**（作用：上传/检疫/发布/权限/受控读落库）：`document_revision` 1 行、`document_access` 0、`document_read_receipt` 0、`ai_review_decision` 0——需按 14 身份建写端点（上传暂存/检疫/提交修订/发布草稿/发布/撤回/权限草稿/发布/收紧/停用/请求读许可）；`documentTaskRoute/draft`（POST）现 0 条。成本 3–4 人日；验证：一次上传暂存→干净修订→独立审阅→发布→读许可后相关表均留行。
  4. **两份文档主数据的口径**：`document` 2 行中 1 行是 LEGACY 锚点；`docFileDetails` 22 行（老系统文件）与 `document`/`document_revision` 的映射需要定（把 22 份老文件导成 `document`+`document_revision` 还是只作只读底数）。成本 0.5–1 人日；验证：映射后 document 行数与老库 22 一致或明确不等原因。
  5. **合成 fixture 隔离**（作用：`TRANSFER-*`/DOC-/EMP-/SB- 合成编号仍是主区；note 明说「DOC-/EMP-/SB- 前缀编号在现有数据 0 命中，本页不再编造待办」）：接入前标样张；完后清空。成本 0.3 人日。
  6. **附属路由**：`/page/document-journey`、`/page/document-task-route`、`/page/document-revision-draft`、`/page/mobile-document-comment` 不在菜单；建议收敛到本页或标样张。成本 0.3 人日。
- 待用户决策（已登记 Q0，D-59）：
  - 文档体系是否从老库 22 份 `docFileDetails`（A0 版，2023-05-22，待审 18）迁成 `document`/`document_revision`；新 `document` 2 行（1 锚点）如何处置。
  - `knowledgeTask`（18 条待审任务）与 `docFileDetails` 的对应关系，以及 accept/reject 写入什么（本轮核实命令：`curl /api/tnet/page/knowledgeTask` + 看 document-flow.page.ts 实现）。
  - 14 身份（上传 4/发布 4/权限 5/读许可 1）哪些先建写端点；上传策略 ≤1 MiB、检疫流程谁执行（人工还是引擎）。
  - 文档发布/独立审阅/权限发布/权限收紧岗位与时限；发布不自动授阅读权、撤权不清理副本的规则是否硬约束。
  - `ai_review_audit` 1 行是什么记录（未核）；受控读的 AI 引用/离线副本规则。
  - 附属路由 `document-journey` / `document-task-route` / `document-revision-draft` / `mobile-document-comment` 是否合并。

## 6. 协同设计思考（Q1–Q4）
> 原则：老库没有协同，但按新系统设计能力，当前任务在链路里是否应走到不同协同步骤？按新系统设计组织现有业务，不机械搬老库数据。
- Q1 本节点是否必须走协同：**是**。依据：① 真实未完成量——老库 22 份文件里 18 份待审（`docFileDetails.fileState=待审`；`knowledgeTask` 18 条 open/review），而新发布 0、权限 0、读回执 0；② 天然跨岗：页面 5 步路线「文控经办（选修订/上传暂存/提交修订）→ 独立审阅（审阅/批准）→ 发布岗（发布/撤回）→ 权限管理员（权限草稿/发布/收紧/停用）→ 读者（申请读许可/受控读）」，14 身份分属至少 4 个角色；③ 现有表表达不了：document_access 0、document_read_receipt 0、ai_review_decision 0，无审阅待办/权限申请/时限字段。
- Q2 若需要，协同怎么建模：
  - 发起：文控经办上传暂存并发起修订；文档管理员发起发布申请/权限治理；读者发起读许可。
  - 承接：独立审阅岗（审阅/批准）、发布岗（publishRevision/withdrawRevision）、权限管理员（access create/revise/publish/restrict/retire）。
  - 前置：字节齐全 + 检疫通过 + 完整草稿（正文/受众/时窗/依赖/批准）+ 当前文件修订版本；权限发布需身份/文件/内容/来源/用途同时满足。
  - 时限：**无真源不编**（页面固定 NOW 2026-10-26、有效窗 2026-10-26~11-26 是本地值）；登记 D-59。
  - 证据：上传任务与检疫结果、正式修订（`document_revision`）、独立审阅/批准绑定、发布记录、权限版本、读许可/回执（`document_read_receipt`）。
  - 关闭：发布后修订只读；撤回阻新读取（不清理已缓存离线副本）；权限收紧/停用先阻读取；未知回执查原请求号不重做。
- Q3 与协同 / 交接 / 消息 / 待办的关系：
  - 待办：文控待上传/待提交修订、审阅岗待审（18 条待审文件）、发布岗待发布、权限岗待处理申请、读者待读。
  - 协同：上传→检疫→修订→独立审阅→发布→权限——每步独立批准；权限发布与收紧分开。
  - 交接：受控文档 → 岗位知识库（N53）/ 报表输出（N54）；生产 SOP → 工序/设备使用；AI 引用 → 知识库。
  - 消息：待审提醒（18 条）、发布/撤回通知、权限到期提醒。
  - 边界：上传完成 ≠ 已送达；发布 ≠ 授予阅读权；收紧 ≠ 已清理副本；撤权后历史不消失。
- Q4 与腾讯 IM 群关系：建议**只推通知**（待审文件数、文档发布通知、权限到期/收紧）到文控群/相关岗位群，不在群内审阅/发布/授权；群内可认领待审，**不需要回执**（完成凭据是审阅与发布记录）。页面无 IM 代码。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**（办理/台账型——页面有「文件与修订」「已有上传记录」表）
- 实际是否有数据列表：**无真列表**——`doc-review`「文件与修订」表写死一行「岗位操作规程 / 第2次修订·已发布 / PDF · 1024字节」；上传记录来自本地 `uploadFixtures` 5 套；真列表（22 文件/18 待审、document 1 有效）在 `document-journey-summary`/`document-revision-reality`/`knowledgeTask` 未接本页
- 列表入口/位置：`docrev-tabs` 4 个页签；`doc-review` 文件与修订表；`docrev-upload-list` 已有上传记录；`DocExceptions` 6 条；`document-task-route` 附属路由有真任务列表（18 条）
- 数据来源端点：
  - 页面实际调用：**无（0 fetch）**
  - 已存在未接：`page/document-revision-reality`、`page/document-journey-summary`、`page/documentTaskRoute`、`page/documentJourney`、`page/knowledgeTask`(+accept/reject)
- 真实数据探查（E1–E4）：
  - DB：document 2 / document_revision 1 / document_access 0 / document_business_link 0 / document_read_receipt 0 / ai_review_audit 1 / ai_review_decision 0 / rule_change_review 0 / command_result_document 0
  - `document-revision-reality`：documents 2 / validDocuments 1 / revisions 1 / published 0；sample `2023050001` draft drawing revisionCount 0；note「DOC-/EMP-/SB- 前缀编号在现有数据 0 命中，本页不再编造待办」
  - `document-journey-summary`：files 22 / pending 18 / reviewed 4 / articles 0 / outputJobs 0 / documents 2 / latestUpload 2023-05-22 08:12:49 / siteName 旭德铝制品
  - `knowledgeTask`：total 18（样本 `2023050001#10` 计量确认及案例 2023050001_10.doc A0 0574 2023-05-22 status open taskType review）
  - 老库 `legacy.full.docFileDetails` 22（样本 fileCx 15 待审 计量确认…申请书 A0）
  - 页面：14 身份、`TRANSFER-ACKED-2048` 等 5 套合成传输、`NOW='2026-10-26T09:00:00+08:00'`
- 是否有行内点选/详情入口：有（页签、文件选择器、修订/权限/读取面板、`detail` 下钻），均本地
- 若「应有而无」或「有端面无数据」：属「有端面无数据」——先回答为什么没数据：**页面 0 请求 + 新文档体系发布/权限/读回执全 0 + 老库 22 文件只在 docFileDetails/knowledgeTask 未接**；缺口方案见 `⑤` 第 1–4 步。

## 证据
```text
$ grep -n "'/page/document-review'" -A 3 client/renderer/src/routes/domains.tsx
906:    path: '/page/document-review',
907:    title: '文件与审阅',
908:    render: () => <DocumentReviewWorkspace />,

$ grep -rn "fetch(\|api/tnet" client/renderer/src/pages/d/documentReviewVisual
（无任何 fetch / api 调用）
页面： «DOC-01 · 具体文件、独立审阅与受控读取» «14准确身份 · 9字段代表稿»；ReadableFileDetails 写死「岗位操作规程 / 第2次修订 · 已发布 / PDF · 1024字节」
documentModel.ts：NOW='2026-10-26T09:00:00+08:00'；uploadFixtures acked/clean/quarantine/committed/legacy（TRANSFER-ACKED-2048 等）
identities.ts：14 条（file.beginUpload/completeUpload/abortUpload/commitCleanRevision、document.publication.createDraft/reviseDraft/publishRevision/withdrawRevision、content.access.createDraft/reviseDraft/publish/restrict/retire、file.requestReadGrant）

$ curl -s "/api/tnet/page/document-revision-reality"
summary {"documents":2,"validDocuments":1,"revisions":1,"published":0}；documents sample {"code":"2023050001","title":"2023050001","status":"draft","documentKind":"drawing","revisionCount":0}
reason: 现有数据有 1 条非占位文档，可按实际文档办理修订。
note: 现有数据：document 2 行（非占位 1 行）、document_revision 1 行、已发布 0 行。页面上的 DOC-/EMP-/SB- 前缀编号在现有数据 0 命中，本页不再编造待办

$ curl -s "/api/tnet/page/document-journey-summary"
summary {"files":22,"pending":18,"reviewed":4,"articles":0,"outputJobs":0,"documents":2,"latestUpload":"2023-05-22 08:12:49","siteName":"旭德铝制品"}
note: 文件来自现有数据 docFileDetails（22 行，待审 18 / 已审 4，全部 A0 版，上传 2023-05-22）；kb_article 0 行、report_output_job 0 行；新库 document 只有 2 行且都是 draft（其中 1 行是 LEGACY 锚点），不当作业务单据。

$ curl -s "/api/tnet/page/knowledgeTask?pageSize=2" → total 18  sample {"id":"2023050001#10","flowId":"2023050001","caption":"计量确认及案例","version":"A0","publishedBy":"0574","status":"open","taskType":"review"}
$ curl -s "/api/tnet/page/documentTaskRoute?pageSize=2" → total 0
$ curl -s "/api/tnet/page/documentJourney?pageSize=2" → MISSING_FIELD 缺少参数 fileId（需 fileId 才可查，未核实具体返回）

$ psql ... 文档表行数
document|2  document_revision|1  document_access|0  document_business_link|0  document_read_receipt|0  ai_review_audit|1  ai_review_decision|0  rule_change_review|0  command_result_document|0
$ psql ... legacy.full.docFileDetails|22；样本 {"fileCx":15,"docFlowId":"2023050001","fileState":"待审","fileCaption":"江苏省企业计量合格确认申请书（2021版）","fileVersion":"A0","fileSaveName":"2023050001_15.doc"}

$ 附属路由：/page/document-journey、/page/document-task-route、/page/document-revision-draft、/page/mobile-document-comment
documentTaskRouteVisual/useDocReviewTasks.ts：API='/api/tnet/page/knowledgeTask'，GET ?pageSize=200；POST /{id}/accept|reject
```

> 纪律：**红线——不准改动代码，只能写文档**（只读探针，不改源码、不写库）；每个数字可复核；没查到的写「未核实 + 核实命令」。

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：文件上传/检疫/修订/独立审阅/发布/受控读取的文档主线，旧待审文件可办不丢。
- **为什么这样设计**：发布后版本不可变、独立审阅人≠编制人、受控读取授权（14-文档审批报表权限与平台岗位）。
- **对业务的强化与提升**：22 份老 docFileDetails 可迁正式文档；18 条待审任务已有派生来源。
- **边界与约束**：`document_revision` 1、document 2 行含 LEGACY 锚点；发布/权限/受控读 0；合成 TRANSFER-/DOC- 隔离。
- **旧系统痛点 → 本设计回应**：docFileDetails 22 / 待审 18、records_data kind=knowledgeTask 0、document_revision 1；旧页知识任务与文档待审脱节；新设计 knowledgeTask 作派生态（源 docFileDetails.fileState=待审），accept/reject 写 records_data kind=knowledgeTask，修订独立审阅。
- **设计依据**：`14-文档审批报表权限与平台岗位.md` §1–§2；`419–420-BP405` 文档知识契约。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`docFileDetails` 22、待审 18；`records_data kind=knowledgeTask` 0；`page/knowledgeTask` GET 由 docFileDetails 派生、accept/reject 写 records_data kind=knowledgeTask；`document_revision` 1。
- **审查结论与补强**：方案成立。补强：knowledgeTask 是派生态（源头 `docFileDetails.fileState='待审'`），处理结果落 `records_data kind=knowledgeTask`，不另建表；页头接 document-revision-reality。
- **Q0 建议 ★最佳复核**：D-59 维持 ★A（页头接 document-revision-reality+document-journey-summary，knowledgeTask 18 并入接 accept/reject，22 文件迁正式文档建 14 身份写端点）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 24px / 字号 28px / 行高 1.7；surface 13 块、说明 2 处、无 fetch。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：属「有端面无数据」——先回答为什么没数据：页面 0 请求 + 新文档体系发布/权限/读回执全 0 + 老库 22 文件只在 docFileDetails/knowledgeTas（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：有页签/步骤块但无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：前置 HR-03 工资发布与清偿（N51）；后置 DOC-02 岗位知识库（N53，路由 knowledge-wiki）；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：页面接真文档底数（22 文件 + knowledgeTask 18）与端点；补文档发布/权限/回执表；顶部「文档修订 → 独立审阅 → 发布 → 读回执」节点条；13 surface 合并。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 3 批已出）**：`04-执行记录/线框图-N52-文件修订与独立审阅-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

task: N53
# DOC-02 岗位知识库 研究报告

- 检查项：N53（菜单13 · 来源：§7.1 菜单13）
- 左侧菜单：第 13 个菜单 · 文件与知识（路由：`knowledge-wiki` → `/page/knowledge-wiki`，组件 `KnowledgeWikiWorkspace`）
- 页段：DOC-02 ｜ 顶部业务链归属：platform
- 前置节点 / 后置节点：前置 DOC-01 文件与审阅（N52）；后置 DOC-03 报表模板与受控输出（N54，路由 `controlled-output`）
- 检查日期：2026-12-15

## 0. 形态判定
- 形态：**说明/口径型（知识目录）+ 办理/表单型（Wiki 编制、审阅发布、失效、阅读确认）混合**
- 判断依据：本节点用途是「域/岗位知识库」——静态知识目录阅读 + 文章编制/修订/审阅/发布/权限/阅读确认/失效；目录是说明，编制与发布是办理。

## ① 有没有数据表/数据
- 结论：**新库 18 张 `kb_*` 表全 0（知识库一篇文章都没有）；页面目录来自前端静态 TS 文件（roleKnowledgeBases / domainKnowledgeBases），不是库数据**
- 实查证据：E1、E2、E3（见 `## 证据`）：
  - `kb_article` **0**、`kb_article_revision` **0**，其余 16 张 `kb_*`（acl_binding / applicability / chunk / chunk_embedding / embedding_collection / generation_chunk / index_generation / index_task / ingest_job / library / membership / read_receipt / relation / source_reference / view）全部 **0**
  - `page/knowledge-reality`：summary articles 0 / revisions 0 / published 0，`available:false`，reason「现有数据没有知识库文章（kb_article 0 行、kb_article_revision 0 行）：没有文章就没有待审阅、待复核或待编写的知识件。」note「岗位知识需要有文章本体与修订记录两样原件；现有这两张表都是 0 行，本页不预置本地待办，也不按写死字数或作者生成内容。」
  - `page/wiki-drafts`：total **0**，note「wiki 草稿现有数据 0 行；本页是 documentTask 的投影」
  - `page/knowledgeScope`：返回老库 `docFileDetails` 的待审文件（如 `2023050001#10` 计量确认及案例 A0 待审），**不是知识库文章**
  - 前端静态目录（非库）：`roleKnowledgeBases.ts` 25 个岗位库 KB-R01–R25、约 72 个条目；`domainKnowledgeBases.ts` 含 KB-D01–D11 领域库 + KB-C03 案例库、约 23 个条目

## ② 页面是否符合该形态
- 页面实际调用的端点：**0 个（全页无 fetch）**。目录与办理都是本地：
  - `KnowledgeDirectory` 读 `KB_CATALOG = kbCatalog()`（模块加载时由 `roleKnowledgeBases`/`domainKnowledgeBases` 两个 TS 常量生成），含 `KB_ROLE_MOUNTS` 领域-岗位挂载关系；支持 `#knowledge-wiki?article=...` 深链（未见文章显示「没有找到文章…可能是文章已撤下、改号，或当前岗位没有阅读权限」）
  - `wikiModel.ts`：`NOW='2026-10-26T09:00:00+08:00'`；`initial()` 本地合成一整套（文章 `ARTICLE-OPS` v7 / `REV-LIVE-3`、库 `LIB-DOMAIN-OPS`/`LIB-ROLE-ASSEMBLY`/`LIB-ROLE-QUALITY`、`COLLECTION-OPS-1536` 1536 维 `EMBED-PROFILE-1`、代际 `GEN-SEALED-2`/`GEN-OLD-1`、草稿 `SOP-OPS`、`INGEST-READY` 抽取候选 A/B、`APPROVAL-ARTICLE-3` 批准等）；`identities.ts` **17 个身份**；编制/审阅/发布/失效/阅读全部本地 `execute`
  - 页面文案：「核对本岗位现行知识与原来源」「确认本人获准修订的阅读情况」；办理区含 `SourceAssessmentPreparation` / `KnowledgeReadingBasis` 面板
  - 页面自标角色目录（`roleKnowledgeBases.ts` 里对各页出处的引用）也说明目录是静态文案集合，不是数据行
- **真端点存在未接**（E4）：`page/knowledge-reality`（0 文章/0 修订/0 发布，available false）、`page/wiki-drafts`（0）、`page/wiki-drafts/{}`、`page/knowledgeScope`（老库待审文件投影）、`page/knowledgeTask`（18 条，N52 已核）；服务端**没有** wiki 编制/审阅/发布/失效写端点
- 是否符合：**不符合（有端面错位 + 真无源）**——页面把静态 TS 目录当知识目录展示（属说明性内容，尚可接受），但办理区（17 身份）为本地合成；真库 `kb_*` 18 表全 0，knowledge-reality 明说「没有文章就没有待审阅、待复核或待编写的知识件」。
- 若「无数据」：先回答为什么没数据，链路逐层：
  1. 页面 → 0 请求，目录来自静态 TS 常量；
  2. 服务端 → knowledge-reality 只读返回 0；无 wiki 写端点；
  3. 新库 → 18 张 kb_* 表全 0（知识库从未创建过一篇受控文章/库/成员/代际/嵌入）；
  4. 老库 → 无知识库类 kind；`knowledgeScope` 返回的是 `docFileDetails` 的待审文件（22 份文件，N52 已核），不是知识文章；
  5. 结论：**知识库在本库没有任何真实数据**——页面目录是静态参考，办理区是样张。

## ③ 前序→本节点状态衔接
- 上一节点：DOC-01 文件与审阅（N52，`document-review`）
- 上一节点结束态（状态字段/关联 id）：N52 已查明 document 2（1 锚点）/document_revision 1/published 0/document_access 0/document_read_receipt 0；老库 docFileDetails 22（待审 18）；knowledgeTask 18 条待审。
- 本节点能否读到：**不能**——本页不读 document/document_revision/kb_article；本页的「原来源 `SOURCE-REV-CLEAN`」「INGEST-READY」都是本地常量；`document_revision` 1 行与 `knowledgeTask` 18 条本页均未读。按设计 DOC-02 的知识文章应来自 DOC-01 发布的受控文件（`document_revision`→`kb_source_reference`），但 `kb_source_reference` 0、`document_revision` 1（无发布），链路未接通。

## ④ 本节点→后节点结束态
- 下一节点：DOC-03 报表模板与受控输出（N54，路由 `controlled-output`）
- 本节点办完应产出的可移交状态：按页面办理段（17 身份所覆盖）——知识库/文章编制草稿 → 独立审阅 → 发布修订（`ARTICLE-OPS`/`REV-*`）→ 库成员/阅读权限 → 索引代际（`GEN-*`、`COLLECTION-*` 1536 维）→ 阅读确认/失效（`submittedCodes`/`invalidations`）→ 供岗位阅读与 AI 引用（AI 引用需重新核权）。
- 现在是否有可读结束态：**无**——`kb_article`/`kb_article_revision`/`kb_library`/`kb_membership`/`kb_acl_binding`/`kb_source_reference`/`kb_index_generation`/`kb_read_receipt` 等 18 表全 0；`page/knowledge-reality` published 0；页面所有文章/发布/代际只在本地 `useWorkspaceState('doc02-wiki-v1')`。

## ⑤ 定性 + 方案
- 定性：**有端面错位 + 真无源（知识库 0 数据）**——目录静态、办理区合成；真端点返回 0 且如实说明原因
- 方案（只写方案，不改代码、不写库）：
  1. **说明目录保留**（作用：roleKnowledgeBases 25 岗位库/72 条、domainKnowledgeBases 领域库+案例库/23 条是前端静态说明，可作口径参考）：继续保留，但页头接入 `page/knowledge-reality` 显示「知识库文章 0 篇 / 修订 0 / 发布 0，当前目录为静态说明，不是库数据」。成本 0.3 人日；验证：页头数字与端点一致且区分静态目录。
  2. **明确知识库是否要建真数据**（作用：决定后续投入）：`kb_*` 18 表全 0、老库无知识库源；若业务要建，需从 DOC-01 的 22 份老文件（`docFileDetails`，待审 18）抽取/编制文章并落 `kb_article`/`kb_article_revision`/`kb_library`；若暂不建，本页应标为说明页/样张。成本 0.5 人日（决策）+ 若建 2–3 人日（建库/编制/审阅发布写端点）。
  3. **接已有真数据（文件待审）**：`page/knowledgeScope`（老库待审文件）与 `page/knowledgeTask`（18 条）是目前唯一真实「待处理」；可先把「来源文件（22 份）→ 知识条目」的候选抽取挂在这儿（页面已有 `INGEST-READY` 候选 A/B 的模型），接真后产出 `kb_ingest_job`/`kb_source_reference`。成本 1–2 人日；验证：一个候选转为 `kb_article_revision` 草稿。
  4. **索引/嵌入层**：`kb_collection`/`kb_chunk_embedding`/`kb_index_generation` 全 0；页面 1536 维 `EMBED-PROFILE-1` 是本地值。若真建，需要向量模型/索引任务配置（`kb_index_task` 0、`kb_ingest_job` 0）；属后续能力，成本 2–3 人日（依赖选型）。
  5. **合成案例隔离**（作用：17 身份 + `ARTICLE-OPS`/`GEN-SEALED-2` 等本地编号仍是主区）：接入前标样张；完后清空。成本 0.3 人日。
  6. **附属路由**：`/page/knowledge-wiki` 是本页；另有知识/任务相关附属路由（`knowledgeTask` 在 N52 已记）；无独立 wiki 写路由。
- 待用户决策（已登记 Q0，D-60）：
  - 知识库是否要建真数据（kb_* 18 表全 0，老库无知识库源）；若建，是否从 DOC-01 的 22 份 `docFileDetails`（待审 18）抽取。
  - 静态目录 roleKnowledgeBases（25 库/72 条）与 domainKnowledgeBases（KB-D01–D11 + KB-C03 /23 条）是只作说明，还是作为待迁入 `kb_article` 的种子？
  - 17 身份的编制/审阅/发布/权限/失效/阅读确认哪些先建写端点；岗位与时限。
  - `kb_chunk_embedding`/`kb_index_generation`/`kb_index_task` 全 0：是否需要向量检索与 AI 引用（页面 `EMBED-PROFILE-1` 1536 维是本地值）。
  - `page/knowledgeScope`（老库待审文件）与 `page/knowledgeTask`（18 条）在知识库流程中的定位（来源候选 vs 审阅任务）。

## 6. 协同设计思考（Q1–Q4）
> 原则：老库没有协同，但按新系统设计能力，当前任务在链路里是否应走到不同协同步骤？按新系统设计组织现有业务，不机械搬老库数据。
- Q1 本节点是否必须走协同：**是（按新系统设计能力）**。依据：① 真实未完成量：库内知识文章 0，但有 22 份待审来源文件（待审 18）可作为知识来源；静态目录有 25 岗位库 72 条 + 领域库 23 条尚未入库；② 天然跨岗：页面 17 身份覆盖「编制 → 独立审阅 → 发布 → 库成员/权限 → 索引代际 → 阅读确认/失效」，且「AI 引用需重新核权」「approval 绑定 article」都是跨岗；③ 现有表全 0，无审阅/待办/权限字段（`kb_article`/`kb_article_revision`/`kb_membership`/`kb_acl_binding` 0）。
- Q2 若需要，协同怎么建模：
  - 发起：知识编辑岗发起抽取候选/编制草稿（来源 DOC-01 受控文件）。
  - 承接：独立审阅岗（审阅文章修订）、发布岗（发布 `REV-*`）、库管理员（库/成员/权限）、索引管理（代际）。
  - 前置：受控源文件修订（`document_revision` published）+ 抽取完整候选 + 修订/审阅/批准；库成员与权限绑定。
  - 时限：**无真源不编**（页面 NOW 2026-10-26、ACL until 2026-11-26 是本地值），登记 D-60。
  - 证据：文章草稿/修订（`kb_article_revision`）、独立审阅/批准、发布记录、库成员（`kb_membership`）、权限（`kb_acl_binding`）、阅读回执（`kb_read_receipt`）、索引代际（`kb_index_generation`）。
  - 关闭：发布后修订只读；失效/撤下阻新阅读；阅读确认留回执；AI 引用重新核权。
- Q3 与协同 / 交接 / 消息 / 待办的关系：
  - 待办：编辑器待编制、审阅岗待审、库管理员待发布/成员、读者的阅读确认。
  - 协同：DOC-01 审阅发布 → 本页抽取/编制 → 独立审阅 → 发布 → 阅读权；跨岗闭环。
  - 交接：受控文档（N52）→ 知识文章 → 岗位阅读/AI 引用；员工培训/岗位操作。
  - 消息：待审/发布通知、阅读确认提醒、失效通知（撤下与权限到期）。
  - 边界：知识文章不取代受控文件；AI 引用不越过权限；失效不等于删历史。
- Q4 与腾讯 IM 群关系：建议**只推通知**（新文章发布、待阅读确认、失效提醒）到岗位群，不在群内审阅/发布/授权；群内可认领，**不需要回执**（凭据是审阅/发布/阅读回执）。页面无 IM 代码。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**（说明目录 + 办理型——目录列表是知识条目；办理区的文章/草稿/发布/代际列表）
- 实际是否有数据列表：**无真列表**——目录 `KB_CATALOG` 来自静态 TS 常量（roleKnowledgeBases 25 库/72 条、domainKnowledgeBases 约 23 条 + KB-D01–D11/KB-C03 挂载关系），不是库行；办理区文章/修订/代际列表来自本地 `wikiModel.initial()`（`ARTICLE-OPS`、`REV-LIVE-3`、`GEN-SEALED-2` 等）
- 列表入口/位置：`KnowledgeDirectory`（库列表/库详情/文章阅读，按 group=domain/role/case 与关键词过滤）；办理区 `useWorkspaceState('doc02-wiki-v1')` 的 tab（编制/审阅/发布/权限/失效/阅读确认）
- 数据来源端点：
  - 页面实际调用：**无（0 fetch）**
  - 已存在未接：`page/knowledge-reality`（0）、`page/wiki-drafts`（0）、`page/wiki-drafts/{}`、`page/knowledgeScope`（老库待审文件投影）、`page/knowledgeTask`（18 条）
  - 不存在：wiki 编制/审阅/发布/失效写端点
- 真实数据探查（E1–E4）：
  - `knowledge-reality`：summary articles 0 / revisions 0 / published 0；available false；reason「现有数据没有知识库文章（kb_article 0 行、kb_article_revision 0 行）：没有文章就没有待审阅、待复核或待编写的知识件。」note「岗位知识需要有文章本体与修订记录两样原件；现有这两张表都是 0 行，本页不预置本地待办，也不按写死字数或作者生成内容。」
  - `wiki-drafts`：total 0，note「wiki 草稿现有数据 0 行；本页是 documentTask 的投影」
  - `knowledgeScope`：items 为 docFileDetails 待审文件（2023050001#10 等）
  - DB：18 张 kb_* 全 0；`page/knowledge-reality` 引用的 kb_article/kb_article_revision 0
  - 静态目录：roleKnowledgeBases.ts 25 库（KB-R01–R25），72 个 title/points；domainKnowledgeBases.ts 含 KB-D01–D11、KB-C03，23 个 title；
  - 本地模型：17 身份；`NOW='2026-10-26T09:00:00+08:00'`；`COLLECTION-OPS-1536` / `EMBED-PROFILE-1` / 1536 维；`ARTICLE-OPS` v7/`REV-LIVE-3`
- 是否有行内点选/详情入口：有（目录库/文章深链 `#knowledge-wiki?article=...`、办理区面板、`detail` 下钻），均本地
- 若「应有而无」或「有端面无数据」：属「无端面无数据」——先回答为什么没数据：**18 张 kb_* 表全 0 + 老库无知识库源 + 无写端点**；页面目录是静态 TS。方案见 `⑤` 第 1–4 步。

## 证据
```text
$ grep -n "'/page/knowledge-wiki'" -A 3 client/renderer/src/routes/domains.tsx
911:    path: '/page/knowledge-wiki',
912:    title: '岗位知识库',
913:    render: () => <KnowledgeWikiWorkspace />,

$ grep -rn "fetch(\|api/tnet" client/renderer/src/pages/d/knowledgeWikiVisual
（无任何 fetch / api 调用）
目录： KB_CATALOG = kbCatalog() 由 roleKnowledgeBases/domainKnowledgeBases 生成；KB_ROLE_MOUNTS KB-D01..D11/KB-C03→KB-R*
wikiModel.ts： NOW='2026-10-26T09:00:00+08:00'；initial() 合成 ARTICLE-OPS v7 / REV-LIVE-3 / LIB-DOMAIN-OPS / COLLECTION-OPS-1536 (EMBED-PROFILE-1, 1536) / GEN-SEALED-2 / INGEST-READY 等；identities.ts 17 个身份

$ curl -s "/api/tnet/page/knowledge-reality"
{"summary":{"articles":0,"revisions":0,"published":0},"articles":[],"available":false,"reason":"现有数据没有知识库文章（kb_article 0 行、kb_article_revision 0 行）：没有文章就没有待审阅、待复核或待编写的知识件。","note":"岗位知识需要有文章本体与修订记录两样原件；现有这两张表都是 0 行，本页不预置本地待办，也不按写死字数或作者生成内容。"}
$ curl -s "/api/tnet/page/wiki-drafts" → total 0，note「wiki 草稿现有数据 0 行；本页是 documentTask 的投影」
$ curl -s "/api/tnet/page/knowledgeScope" → items 为 docFileDetails 待审（2023050001#10 计量确认及案例 A0 待审 …）

$ psql ... 18 张 kb_% 表行数
kb_article|0 kb_article_revision|0 kb_library|0 kb_membership|0 kb_acl_binding|0 kb_source_reference|0 kb_chunk|0 kb_chunk_embedding|0 kb_embedding_collection|0 kb_index_generation|0 kb_index_task|0 kb_ingest_job|0 kb_applicability|0 kb_generation_chunk|0 kb_relation|0 kb_read_receipt|0 kb_view|0

$ 静态 TS 统计：roleKnowledgeBases.ts 25 库（KB-R01..R25）72 title；domainKnowledgeBases.ts KB-D01..D11+KB-C03，23 title
$ 服务端端点：page/knowledge-reality(GET)、page/wiki-drafts(GET)、page/wiki-drafts/{}(GET)、page/knowledgeScope(GET)、page/knowledgeTask(GET, N52)；无 wiki 写端点
```

> 纪律：**红线——不准改动代码，只能写文档**（只读探针，不改源码、不写库）；每个数字可复核；没查到的写「未核实 + 核实命令」。

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：岗位知识库（Wiki）文章编制/审阅/发布/失效，知识可溯源到文件。
- **为什么这样设计**：知识库文章须有来源与版本，发布/失效受控（14 §3）。
- **对业务的强化与提升**：若建可从 22 份待审文件抽取；`page/knowledgeScope` 真源可读。
- **边界与约束**：kb_* 18 表全 0、老库无知识库源 → 真无源；静态目录 25 岗位库/72 条不冒充真库。
- **旧系统痛点 → 本设计回应**：知识库 18 表全 0，25 岗位库/72 条与领域库 23 条都是前端静态目录；新设计把静态目录与库数据分开标注，若建库从 22 份待审文档抽取并留 revision，口径与真库不混。
- **设计依据**：`14-文档审批报表权限与平台岗位.md` §3；`34-多知识库Wiki` 方案。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`page/knowledge-reality` 0；`kb_*` 0；roleKnowledgeBases 25 岗位库/72 条静态；`page/knowledgeScope` 可读。
- **审查结论与补强**：方案成立。补强：先区分静态目录与真库边界；真接时从待审文件抽取+编制/审阅/发布写端点，向量层后置。
- **Q0 建议 ★最佳复核**：D-60 维持 ★A（页头接 knowledge-reality 区分静态目录；若业务要建，从 22 份待审文件抽取到 kb_article/revision 并建写端点，向量层后置）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 24px / 字号 28px / 行高 2；surface 19 块、说明 2 处、无 fetch。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：属「无端面无数据」——先回答为什么没数据：18 张 kb_* 表全 0 + 老库无知识库源 + 无写端点；页面目录是静态 TS。方案见 ⑤ 第 1–4 步。（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：有页签/步骤块但无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：前置 DOC-01 文件与审阅（N52）；后置 DOC-03 报表模板与受控输出（N54，路由 controlled-output）；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：补知识库 18 表与写端点（现全 0）；顶部「知识采编 → 域岗位 Wiki → 审核 → 失效」节点条；静态目录改为真实读取，19 surface 收为左目录右编辑。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 3 批已出）**：`04-执行记录/线框图-N53-域岗位Wiki编制与失效-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。

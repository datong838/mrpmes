# 新MES系统设计 RAG —— 使用说明

> 本地优先（Local-First）的轻量级 RAG 子系统，用 SQLite + sqlite-vec(vec0) + FTS5 管理
> 新MES 技术方案的 **530 份核心正文 + 483 份11月逆向增量 + 近2万附件（可选）**，
> 加上**设计层 2144 份（岗位/领域/执行记录）与前端交互 1483 份源码**，
> 并把方案与开发准备连起来：**605 条契约 + 10352 字段 + 18 模块 + 605 开发任务**。
>
> 三条底座：**原方案（为什么这么设计） + 设计层（这一轮改了什么） + 前端交互源码（界面到底怎么做的）**——
> 后续开发按「方案定规则、原型定交互、契约定接口」对照取用。
> 零基础设施、单文件数据库、三种查询三种索引、方案↔代码双向可追溯。
>
> 依据：用户《用 SQLite 管理这套 RAG》方案 + 开发准备扩展；落地调整见 `schema.sql` 头部注释。

---

## 0. 目录结构

```
新MES系统设计RAG/
├── README.md         本说明
├── config.py         配置：路径/维度/切块/embedding后端/数据源清单
├── schema.sql        12 张表 DDL（6 检索层 + 6 开发准备层）
├── db.py             连接 + 扩展加载 + schema 初始化
├── embed.py          可插拔 embedding（hash 默认 / ollama / openai）
├── chunker.py        结构化切块（Markdown标题层级 / 代码按函数 / 文本滑窗）
├── ingest.py         建库、扫描、入库（增量）、统计
├── search.py         混合检索（向量+FTS5+RRF融合）CLI
├── contracts.py      契约层：manifest/schema→api_contracts；模块→modules；设计回指
├── dev.py            代码符号扫描 / 调用图 / 开发任务生成 / 影响面
├── q.py              三种查询统一入口（plan / api / impact / trace）
├── build_all.py      一键全量构建（按正确顺序跑完所有步骤）
└── mes_rag.db        数据库（首次 init 生成，WAL 模式）
```

## 0.1 三种查询，三种索引（认知转变）

| 阶段 | 查询形态 | 用什么 | 命令 |
|---|---|---|---|
| **写方案** | "一致性策略怎么设计的" | 向量 + BM25 | `q.py plan "…"` |
| **开发准备** | "订单创建接口的入参出参" | 结构化表精确查 | `q.py api rule.credit.createDraft --table` |
| **开发中** | "谁调用了 verify_token / 改这字段影响哪些模块" | 符号图 + 依赖图 | `q.py impact verify_token` |
| **追溯** | "这条契约从方案哪来、到哪去" | 全链路 | `q.py trace rule.credit.createDraft` |

> 开发阶段 80% 是精确查询，向量召回在这里是负担——所以必须有结构化契约表。

## 1. 环境与依赖

- Python 3.13.12；SQLite 3.50.4（Python 内置）
- **已安装**：`sqlite-vec==0.1.9`（提供 vec0 向量表）
  - 重装：`python3 -m pip install sqlite-vec`
- FTS5 为 Python 内置 SQLite 自带，无需额外安装
- Embedding：默认 **hash 后端**（零依赖，确定性，**字面相似、非语义**）

> 中文分词用 SQLite 原生 `trigram`（`unicode61/porter` 对中文无效）；
> trigram 对 **<3 字查询不命中**，检索层已自动加 LIKE 回退（见 `search.py`）。

## 2. 快速开始

```bash
cd docs/system/新MES系统设计RAG

python3 ingest.py init                       # ① 建库 + schema
python3 ingest.py scan                       # ② 盘点三类文件数（不写入）
python3 ingest.py ingest                     # ③ 入库核心+增量（不含附件）
python3 ingest.py status                     # ④ 查看统计

python3 search.py "订单发货回写单据链"        # ⑤ 混合检索
python3 search.py "冲销" -k 5                 # 2字词（自动 LIKE 回退）
python3 search.py "证据边界" --type top_solution --json
```

## 3. 数据源与分类（config.py 的 SOURCES）

| doc_type | 来源 | 默认入库 | 说明 |
|---|---|---|---|
| `top_solution` | `新MES系统设计/` 顶层 `.md` | 是 | 523 份核心方案正文 |
| `new_delta` | `旭德MES客户端解析/MES业务流程串联/` 全部文本 | 是 | 483 份11月逆向补证增量 |
| `design_interaction` | `docs/产品视觉交互设计/` 全部 `.md`（跳过 node_modules/dist） | 是 | 2144 份岗位职责、领域设计、执行记录、原型说明 |
| `frontend_interaction` | `docs/产品视觉交互设计/交互原型/src/` 的 `.jsx/.js/.css` | 是 | 1483 份交互原型源码（346 路由） |
| `attachment` | `新MES系统设计/全波次设计附件/` 全部文件 | 否 | 近2万附件，需 `--full` 显式纳入 |

- 附件默认降权不入库：避免干扰主线方案生成；需 Pro 审核阶段按需召回时再 `--full`。
- `scan` 可先看各类实际数量；跨源同路径自动去重。

## 4. 入库参数

```bash
python3 ingest.py ingest                              # 核心+增量
python3 ingest.py ingest --full                       # 含近2万附件（全量，较慢）
python3 ingest.py ingest --limit 40                   # 只入前40份（小规模试跑）
python3 ingest.py ingest --type top_solution          # 只入某类（逗号分隔多类）
```

**增量机制**：每份文件算 `sha256`（整个文件）与块 `sha256`（每块）。
- 文件哈希一致 → 跳过（幂等，重复执行不重复写入）；
- 文件变化 → 删除旧的 chunks/FTS/vec，按新内容重建；
- 块哈希命中 `embedding_cache` → 复用向量，避免重复计算。

## 5. 混合检索（search.py）

```bash
python3 search.py "查询词" [-k N] [--type 类型1,类型2] [--json]
```

三路信号 → RRF 融合（倒数排名融合，K=60）：
1. **向量路（vec0 KNN）**：cosine 距离取 Top30；
2. **全文路（FTS5 BM25）**：trigram 分词，标题+正文；
3. **LIKE 回退**：中文 <3 字查询专用（trigram 无法命中的短词）。

过滤 `is_latest=1 AND deleted=0`，可按 `doc_type` 收窄。
每条结果返回：`score / path / doc_type / category / version / headings锚点 / body摘要`。
`headings` 是标题层级路径（如 `文档名 > 11月补证 > 未证项收口状态`），保证召回时上下文位置不丢。

## 6. 切换到真实语义 Embedding（可选）

hash 后端是字面相似，不具备语义泛化。接真实模型：

```python
# config.py
EMBED_BACKEND = "ollama"        # 需本机装 ollama 并拉取模型
OLLAMA_MODEL  = "bge-m3"
# 或
EMBED_BACKEND = "openai"
OPENAI_EMBED_URL   = "https://your-endpoint/v1/embeddings"
OPENAI_EMBED_MODEL = "bge-m3"
OPENAI_API_KEY     = "..."
```

**注意**：换模型必须同步修改 `config.EMBED_DIM` 与 `schema.sql` 中 `vec0` 的 `float[N]` 维度，
然后删库重建（`rm mes_rag.db*` → `init` → `ingest`）。不同模型的向量不能混存在同一库。

## 7. 服务于补强流水线

`generated_designs` 与 `change_logs` 两张表预留给「Flash吃量 → V4.1 Flash出活 → Pro兜底」流水线：
- 每次 ingest 自动在 `change_logs` 记一条（action=ingest，model_used=后端名，details=统计）；
- 生成方案后写 `generated_designs`（source_docs 记本次引用的 doc_id），可追溯。

## 8. 当前库状态（2026-11-20 增量更新）

| 项 | 值 |
|---|---|
| 文件 | **4640**（top_solution 530 + new_delta 483 + design_interaction 2144 + frontend_interaction 1483） |
| chunks | **62874** |
| 契约 / 字段 / 任务 / 模块 | 605 / 10352 / 605 / 18 |
| embedding 后端 | hash（字面相似，非语义；换语义模型见 §1 与 `config.EMBED_BACKEND`） |
| 库体 | 约 672MB（WAL） |
| 附件 | 未入库（`--full` 可加，近2万文件） |

> 增量口径：`ingest.py ingest` 按 sha256 跳过未变文件、变更则删旧块重写；
> 新增/改动文档后重跑即可，不必重建库。`--type design_interaction,frontend_interaction` 可只补某层。

## 8.1 开发取用姿势（页面 → 步骤/组件 → 细节）

开发查一件事，先定位页面，再看组件，最后才进代码细节：

| 第几步 | 命令 | 得到什么 |
| --- | --- | --- |
| ① 定位页面 | `q.py page "采购报价审核"` | 路由 / 页面标题 / 组件 / 源文件 + **页内组件 + 折叠区块 + 页内分段** |
| ② 看这轮为什么这么改 | `q.py plan "两栏配比 2:1" --type design_interaction` | 执行记录与理由 |
| ③ 抠实现细节 | `q.py plan "客户需求列表 分页" --type frontend_interaction` | 对应 `.jsx` / `.css` 原文块 |
| ④ 业务规则 | `q.py plan "数量核准范围" --type top_solution` | 方案正文，定业务边界 |
| ⑤ 接口入参出参 | `q.py api <api_id> --table` | 契约 + 字段级定义 |
| ⑥ 改字段影响谁 | `q.py impact <字段/符号>` | 调用图与模块依赖 |

**① 的数据来自哪里**：`产品视觉交互设计/交互原型/路由与组件索引.{md,json}`
（346 条路由 → 中文页面标题 → 组件 → 源文件 → 页内子组件 / 分段 / 折叠区块），
另配 `路由别名.json` 收口语名（排程台、报价审核、盘点、报工…）。
页面名改了或新增页面后，在 `交互原型` 目录跑：

```bash
python3 scripts/gen_route_index.py          # 重写 路由与组件索引.md / .json
python3 scripts/gen_route_index.py --check  # 只校验是否过期（过期返回 1，可进 CI）
```

> 已实测：`采购报价审核 → #procurement`、`盘点录入 → #stocktake`、`排程台 → #planning（页内组件 ScheduleBoard）`、
> `客户需求列表 → #customer-demand（页内分段 本岗具体任务 / 客户需求列表 / 核对资料与办理全程）`。
>
> 粒度约定：**页面 + 步骤/组件就算到位**；像素级、文案级差分交给 `q.py plan --type frontend_interaction` 取原文。
> 默认 hash embedding 只做字面相似，本定位链不依赖向量，所以换不换语义模型都不影响页面定位。

## 9. 边界与提醒

- RAG 是检索工具，**不改变**新MES方案「原系统理解完成=否、W5未执行、事实/推断/未证分层」的判定；
- 检索召回 ≠ 业务理解，命中块仍需人工/责任岗核语义；
- 附件近2万文件含历史版本与契约规范，全量入库会显著增大库体，按需 `--full`；
- 不擅自重建 `方案导航资料` 的39MB图谱（属另一套机制，见 project-memory 06/MRV-0519-03）。

---

## 10. 开发准备层（方案 ↔ 代码 双向可追溯）

### 10.1 追溯链

```
方案 manifest/schema（方案目录内，准确）
   │ design_ref（准确=manifest；design_hint=正文文档，推断需核）
   ▼
api_contracts（api_id=code，如 rule.credit.createDraft）
   │ implements_api（开发后由符号扫描回填）
   ▼
code_symbols ──code_calls──► 依赖符号 / 模块
   │
   ▼
dev_tasks（强制 acceptance_criteria + design_ref）
   │ design_ref 回指
   └────► 方案
```

### 10.2 数据现状（2026-11-20）

| 表 | 数量 | 说明 |
|---|---:|---|
| `api_contracts` | **605** | 445 三件套 + 7 逻辑三件套 + 150 rule/query |
| `data_models` | **10352** | 561 张"契约表"字段级定义（注释 59%） |
| `modules` / `module_deps` | 18 / 30 | 从 520 system_map 导入的 M01–M18 与依赖 |
| `module_alias` | **84** | 契约前缀(`M-rule`等)→业务模块(M01–M18)，`domain_map.py` 完整表，含置信度 |
| `code_symbols` / `code_calls` | 68 / 99 | 8 脚本 AST 基线（可对任意代码根目录重扫） |
| `dev_tasks` | **605** | 每契约一条，全部带 design_ref + 验收标准，全落 M01-M18 |

### 10.3 三条硬规则

1. **任务不许无依据**：`dev_tasks` 生成时，缺 `design_ref` 或缺验收标准 → 跳过不建（用户规则："否则开发做了方案没写的东西"）。
2. **事实与推断分开**：`design_ref` 只放准确的 manifest 路径；自动匹配的正文文档放 `design_hint` 并标"推断需核"，不冒充精确依据。
3. **契约数据自动化**：从 manifest/schema 直接解析，不人工转录（会错）。

### 10.4 未来：方案 S2 阶段产出 contract.json

模型除 `design_vX.md` 外，同时产出 `design_vX.contract.json`（apis/tables/modules 三段），
用 `python3 contracts.py contract design_vX.contract.json` 自动入库——
这是「方案写了什么 ↔ 开发做了什么」对账的机器可读锚点。

### 10.5 常用命令速查

```bash
python3 build_all.py                        # 一键全量重建（幂等）
python3 q.py plan "一致性策略怎么设计的"      # 写方案
python3 q.py api rule.credit.createDraft --table   # 开发准备：看字段
python3 q.py impact credit                  # 开发中：影响面
python3 q.py trace rule.credit.createDraft  # 全链路追溯
python3 dev.py symbols --root <新代码目录>   # 开发后重扫代码符号
python3 dev.py tasks                        # 契约变更后重生成任务
```


## 11. 开发准备包（MEM-0525）

把库内契约/字段/任务导出为开发可直接消费的制品，落在 `../新MES系统设计/开发准备包/`：

```bash
python3 export_devpack.py
```

产物：`contracts.csv`(595) / `fields.csv`(10047) / `tasks.csv`(595) / `modules.csv`(18) /
`module_deps.csv`(30) / `openapi_lite.json`(595 paths) / `README.md`。

**只导出，不生成任何可运行产品代码。** 缺口清单见 `../新MES系统设计/RAG开发前缺口清单.md`。

### 契约扩展现状（contracts_extend.py）

方案 613 动作去重 580 个唯一 command，原契约只覆盖 125：
- **445 个**从附件现成 request/response/event 三件套生成 → `design_contract_complete`
- **10 个**无 schema（`delivery.postPieceShipment` / `material.*NativeAttributionPlan` /
  `mold.reinstateRetired` / `quality.grantPieceRelease` / `quality.restrictPieceRelease` /
  `rule.shipmentPolicy.*` / `subcontract.*`）→ 列为 P0 缺口，需补设计

## 12. Loop 收口补充（MEM-0525 续）

- `contracts_logical.py`：接入 `<域>.logicalRequest/Response/Event` 逻辑三件套（63 个，含 ship/piece442/attribution442 等域内短名），
  按 schema 内 commandCode/actionVariantKey 精确对齐，补 7 条契约（595→602）。
- `backfill_comments.py`：34 类**标准协议字段**注释回填（schemaVersion/idempotencyKey/businessDate/iamVector/正文承载DocRef），
  注释覆盖 31%→59%（+2829 字段）。业务专有字段不批量编造，留责任岗。
- 方案 580 命令覆盖 577；剩 3 个（mold.reinstateRetired / subcontract.changeFutureCommercial / confirmReceiptPricing）
  是方案明确标注的**设计候选**，未定稿故无 schema，非遗漏。

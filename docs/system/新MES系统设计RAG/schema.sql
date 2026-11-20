-- ============================================================
-- 新MES系统设计 RAG —— SQLite Schema
-- 设计来源：用户提供的《用 SQLite 管理这套 RAG》方案；
-- 落地调整：
--   1) FTS5 中文分词改用 trigram（porer/unicode61 对中文分词无效），
--      2字词用 LIKE 回退（见 search.py）；
--   2) chunks_vec(vec0) 的 rowid 与 chunks.id 一一对齐，便于回表；
--   3) 增加 files 的 deleted 墓碑字段与 embedding_cache 表；
--   4) changes/generated 表保持原设计，服务于补强流水线。
-- 注意：vec0 虚拟表需在加载 sqlite-vec 扩展后创建（由 ingest.py 完成）。
-- ============================================================

-- 1. 文件元数据表
CREATE TABLE IF NOT EXISTS files (
    doc_id      TEXT PRIMARY KEY,          -- sha256(path) 生成的稳定ID
    path        TEXT NOT NULL,             -- 相对 docs/system 的路径
    filename    TEXT,
    doc_type    TEXT,                      -- top_solution / attachment / new_delta
    category    TEXT,                      -- 一级子目录或分类标签
    version     TEXT,
    sha256      TEXT,                      -- 内容哈希，增量更新检测
    mtime       INTEGER,
    size        INTEGER,
    is_latest   INTEGER DEFAULT 1,         -- 同名多版本只留最新
    deleted     INTEGER DEFAULT 0,         -- 墓碑：磁盘已删除
    created_at  INTEGER,
    updated_at  INTEGER
);
CREATE INDEX IF NOT EXISTS idx_files_type ON files(doc_type, is_latest, deleted);
CREATE INDEX IF NOT EXISTS idx_files_hash ON files(sha256);

-- 2. 文档块表
CREATE TABLE IF NOT EXISTS chunks (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    doc_id       TEXT NOT NULL REFERENCES files(doc_id) ON DELETE CASCADE,
    body         TEXT NOT NULL,
    headings     TEXT,                      -- JSON 标题层级路径
    chunk_index  INTEGER,
    token_count  INTEGER,
    metadata     TEXT,                      -- JSON 额外标签
    sha256       TEXT                       -- 块哈希，用于 embedding 缓存
);
CREATE INDEX IF NOT EXISTS idx_chunks_doc ON chunks(doc_id);
CREATE INDEX IF NOT EXISTS idx_chunks_sha ON chunks(sha256);

-- 3. 向量索引表（sqlite-vec vec0；rowid 与 chunks.id 对齐）
-- 维度须与 config.EMBED_DIM 一致
CREATE VIRTUAL TABLE IF NOT EXISTS chunks_vec USING vec0(
    embedding float[768] distance_metric=cosine
);

-- 4. 全文检索表（FTS5 external content，不重复占空间；trigram 支持中文）
-- external content 模式下需由应用维护同步（ingest.py 在写 chunks 后同步）
CREATE VIRTUAL TABLE IF NOT EXISTS chunks_fts USING fts5(
    body, headings,
    content='chunks',
    content_rowid='id',
    tokenize='trigram'
);

-- 5. 方案产出与变更日志表（补强流水线）
CREATE TABLE IF NOT EXISTS generated_designs (
    design_id     TEXT PRIMARY KEY,
    version       INTEGER,
    content_path  TEXT,
    source_docs   TEXT,                     -- JSON: 本次引用的 doc_id 列表
    status        TEXT,                     -- draft / reviewed / final
    created_at    INTEGER
);

CREATE TABLE IF NOT EXISTS change_logs (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    design_id   TEXT,
    action      TEXT,                       -- ingest / patch / review
    model_used  TEXT,                       -- Hy4-flash / DeepSeek-V4.1-Flash / ...
    details     TEXT,                       -- JSON: 变更点
    timestamp   INTEGER
);

-- 6. Embedding 缓存表（相同文本块哈希复用向量，避免重复计算）
CREATE TABLE IF NOT EXISTS embedding_cache (
    text_sha256  TEXT PRIMARY KEY,
    dim          INTEGER,
    embedding    BLOB,
    created_at   INTEGER
);

-- ============================================================
-- 第二部分：开发准备层（方案 ↔ 代码 双向可追溯）
-- 目标：开发阶段 80% 是精确查询，向量召回在这里是负担。
-- 追溯链：方案§ → api_contracts → code_symbols → code_calls → dev_tasks →(design_ref)回指§
-- 数据源：165 manifest + 12428 schema.json（现有契约底料）+ 8 个脚本扫描
-- ============================================================

-- 7. 接口/命令契约表
CREATE TABLE IF NOT EXISTS api_contracts (
    api_id       TEXT PRIMARY KEY,      -- 契约唯一ID，取 manifest 的 code（如 rule.credit.createDraft）
    kind         TEXT,                  -- command / query
    method       TEXT,                  -- 命令/查询沿用 code；HTTP 场景填 GET/POST
    path         TEXT,                  -- 逻辑路径或 endpoint（此处多为 code）
    module_id    TEXT,                  -- 归属模块（由 code 前缀或映射推导）
    request_schema  TEXT,              -- JSON Schema 原文（或摘要）
    response_schema TEXT,              -- JSON Schema 原文（或摘要）
    event_schema    TEXT,
    error_codes  TEXT,                  -- JSON 数组
    auth_required INTEGER,
    timeout_ms   INTEGER,
    design_ref   TEXT,                  -- 准确溯源：方案目录内 manifest 路径（事实）
    design_hint  TEXT,                  -- 建议参考的正文文档（推断，需人工核，不作为精确依据）
    link_method  TEXT,                  -- manifest_exact / filename_hint
    link_score   REAL,                  -- 提示匹配得分（0~1，越低越不可信）
    source_manifest TEXT,               -- manifest 文件相对路径
    status       TEXT,                  -- draft / confirmed / implemented
    updated_at   INTEGER
);
CREATE INDEX IF NOT EXISTS idx_api_module ON api_contracts(module_id, kind);
CREATE INDEX IF NOT EXISTS idx_api_status ON api_contracts(status);

-- 8. 数据模型（表/字段级）
CREATE TABLE IF NOT EXISTS data_models (
    table_name   TEXT,
    column_name  TEXT,
    data_type    TEXT,
    nullable     INTEGER,
    default_val  TEXT,
    comment      TEXT,
    design_ref   TEXT,
    PRIMARY KEY (table_name, column_name)
);

-- 9. 模块与依赖（开发任务拆分骨架）
CREATE TABLE IF NOT EXISTS modules (
    module_id    TEXT PRIMARY KEY,      -- M01..M18（与 520 system_map 对齐）
    name         TEXT,
    responsibility TEXT,
    owner        TEXT,
    design_ref   TEXT,
    status       TEXT                   -- planned / in_dev / done
);

CREATE TABLE IF NOT EXISTS module_deps (
    from_module  TEXT,
    to_module    TEXT,
    dep_type     TEXT,                 -- call / event / data
    detail       TEXT,
    PRIMARY KEY (from_module, to_module, dep_type)
);

-- 10. 代码符号与调用图
CREATE TABLE IF NOT EXISTS code_symbols (
    symbol_id    TEXT PRIMARY KEY,     -- 路径::符号名
    file_path    TEXT,
    symbol_name  TEXT,
    symbol_type  TEXT,                 -- function / class / endpoint
    line_start   INTEGER,
    line_end     INTEGER,
    signature    TEXT,
    docstring    TEXT,
    module_id    TEXT,
    implements_api TEXT                -- 对应 api_contracts.api_id
);
CREATE INDEX IF NOT EXISTS idx_sym_file ON code_symbols(file_path);
CREATE INDEX IF NOT EXISTS idx_sym_api ON code_symbols(implements_api);

CREATE TABLE IF NOT EXISTS code_calls (
    caller_id    TEXT,
    callee_id    TEXT,
    call_site_line INTEGER,
    PRIMARY KEY (caller_id, callee_id, call_site_line)
);

-- 11. 开发任务（从方案拆出，可验收）
CREATE TABLE IF NOT EXISTS dev_tasks (
    task_id      TEXT PRIMARY KEY,
    module_id    TEXT,
    title        TEXT,
    description  TEXT,
    acceptance_criteria TEXT,          -- JSON 数组，每条可测
    design_ref   TEXT,                 -- 溯源到方案哪一节（必填，空不许建）
    depends_on   TEXT,                 -- JSON [task_id...]
    estimate_hours REAL,
    status       TEXT,                 -- todo / doing / review / done
    assignee     TEXT
);
CREATE INDEX IF NOT EXISTS idx_task_module ON dev_tasks(module_id, status);

-- 12. 模块别名映射（契约前缀 → 520业务模块；映射为推断，不篡改原始前缀）
CREATE TABLE IF NOT EXISTS module_alias (
    alias_module  TEXT PRIMARY KEY,   -- 契约里的前缀，如 M-rule / M-quality
    parent_module TEXT,               -- 520 的 M01..M18
    confidence    TEXT,               -- high / medium / low（推断）
    note          TEXT
);


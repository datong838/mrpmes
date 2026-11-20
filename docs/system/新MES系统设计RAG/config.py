# -*- coding: utf-8 -*-
"""新MES系统设计 RAG 配置。

所有路径均由本文件位置推导，便于整体搬迁。维度/切块参数集中在此，
改 Embedding 模型维度时须同步修改 schema.sql 中 vec0 的 float[N]。
"""
from pathlib import Path

RAG_ROOT = Path(__file__).resolve().parent
DOCS_SYSTEM = RAG_ROOT.parent                       # .../mrpmes/docs/system
MES_DIR = DOCS_SYSTEM / "新MES系统设计"
OLD_MES_DIR = DOCS_SYSTEM / "旭德MES客户端解析"

DB_PATH = RAG_ROOT / "mes_rag.db"

# ---- 向量 / 切块参数（换模型时改这里 + schema.sql 的 vec0 维度）----
EMBED_DIM = 768
CHUNK_SIZE = 700           # 单块目标字符数
CHUNK_OVERLAP = 100        # 相邻块重叠字符数

# ---- Embedding 后端：hash | ollama | openai ----
# hash：零依赖、确定性、字面相似（非语义），用于立即跑通全链路
# ollama / openai：接真实语义模型，需本机/服务端可用
EMBED_BACKEND = "hash"
OLLAMA_URL = "http://localhost:11434/api/embed"
OLLAMA_MODEL = "bge-m3"
OPENAI_EMBED_URL = ""      # 兼容 /v1/embeddings 的服务地址
OPENAI_EMBED_MODEL = ""
OPENAI_API_KEY = ""

DOC_TYPES = ("top_solution", "attachment", "new_delta", "design_interaction", "frontend_interaction")

# 数据源清单：mode=top 只扫顶层；mode=all 递归。
# attachment（近2万文件）默认不在常规 ingest 范围，需 --full 显式纳入。
SOURCES = [
    {"root": str(MES_DIR), "doc_type": "top_solution", "mode": "top",
     "exts": {".md"}},
    # 产品视觉交互设计：岗位职责、领域设计、执行记录、计划与原型说明。
    # 只收 .md，并跳过 node_modules / dist / .git——原型工程里这三处不是设计正文。
    {"root": str(DOCS_SYSTEM.parent / "产品视觉交互设计"), "doc_type": "design_interaction",
     "mode": "all", "exts": {".md"},
     "exclude": ["node_modules", "/dist/", "/.git/"]},
    {"root": str(OLD_MES_DIR / "MES业务流程串联"), "doc_type": "new_delta",
     "mode": "all", "exts": {".md", ".c", ".sql", ".txt", ".json", ".jsonl"}},
    # 原型前端源码：开发时要照着的"交互真相"（路由/组件/样式），按代码切块。
    {"root": str(DOCS_SYSTEM.parent / "产品视觉交互设计" / "交互原型" / "src"),
     "doc_type": "frontend_interaction", "mode": "all",
     "exts": {".jsx", ".js", ".css"}, "exclude": ["node_modules", "/dist/"]},
    {"root": str(MES_DIR / "全波次设计附件"), "doc_type": "attachment",
     "mode": "all", "exts": {".md", ".json", ".csv", ".sql", ".txt", ".py"},
     "full_only": True},
]

# RRF 融合常数与召回条数
RRF_K = 60
TOP_K = 10
CANDIDATES = 30

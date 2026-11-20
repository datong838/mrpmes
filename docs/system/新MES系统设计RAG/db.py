# -*- coding: utf-8 -*-
"""数据库连接与扩展加载（sqlite-vec + FTS5）。"""
import sqlite3
from pathlib import Path
import config


class RAGConnection(sqlite3.Connection):
    """扩展 Connection，携带 vec0 可用性标记（sqlite3.Connection 不支持动态属性）。"""
    vec_ok = False
    vec_err = ""


def connect(db_path=None):
    db_path = str(db_path or config.DB_PATH)
    Path(db_path).parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(db_path, factory=RAGConnection)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("PRAGMA synchronous=NORMAL")
    # 加载 sqlite-vec（vec0）
    try:
        import sqlite_vec
        conn.enable_load_extension(True)
        sqlite_vec.load(conn)
        conn.enable_load_extension(False)
        conn.vec_ok = True
    except Exception as e:
        conn.vec_ok = False
        conn.vec_err = str(e)
    return conn


def init_schema(conn):
    raw = (Path(__file__).resolve().parent / "schema.sql").read_text(encoding="utf-8")
    # 先剥离整行注释，避免注释中的分号切断语句
    lines = [ln for ln in raw.splitlines() if not ln.strip().startswith("--")]
    sql = "\n".join(lines)
    # 逐条执行；vec0 建表失败不影响其余表（降级：仅 FTS5）
    for stmt in [s.strip() for s in sql.split(";") if s.strip()]:
        try:
            conn.execute(stmt)
        except Exception as e:
            if "vec0" in stmt.lower():
                conn.vec_err = "vec0 建表失败: " + str(e)[:120]
            else:
                raise
    conn.commit()

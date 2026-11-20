# -*- coding: utf-8 -*-
"""混合检索：向量(KNN) + 全文(BM25/trigram) → RRF 融合 → 回表。

中文 trigram 对 <3 字查询不命中，故 <3 字查询走 LIKE 回退。
过滤 is_latest=1、deleted=0，可按 doc_type 收窄。

用法：
  python3 search.py "订单发货回写单据链"
  python3 search.py "冲销调整" --type top_solution,new_delta -k 5
  python3 search.py "参数契约四态" --json
"""
import argparse
import json
import re
import sqlite3

import config
import db
import embed as emb


def _fts_query(q):
    """构造 FTS5 MATCH 表达式：用空格分词，逐词加引号防注入。"""
    toks = [t for t in re.split(r"[\s,，。、；;:：/\\]+", q) if t]
    return " ".join('"%s"' % t.replace('"', '""') for t in toks) if toks else ""


def hybrid_search(query, doc_type=None, top_k=None, conn=None):
    own = conn is None
    conn = conn or db.connect()
    k = top_k or config.TOP_K
    cand = config.CANDIDATES
    embedder = emb.get_embedder()
    vec_ok = conn.vec_ok

    type_clause, type_args = "", []
    if doc_type:
        type_clause = "AND f.doc_type IN (%s)" % ",".join("?" * len(doc_type))
        type_args = list(doc_type)

    scores = {}      # chunk_id -> rrf
    hits = {"vec": 0, "fts": 0, "like": 0}

    # ---- 1) 向量检索 ----
    if vec_ok:
        try:
            qv = embedder.embed([query])[0]
            blob = emb._pack(qv)
            rows = conn.execute(
                "SELECT rowid, distance FROM chunks_vec WHERE embedding MATCH ? AND k=? ORDER BY distance",
                (blob, cand)).fetchall()
            ranked = [r["rowid"] for r in rows]
            for rank, cid in enumerate(ranked):
                if _pass_filter(conn, cid, type_clause, type_args):
                    scores[cid] = scores.get(cid, 0.0) + 1.0 / (config.RRF_K + rank + 1)
                    hits["vec"] += 1
        except Exception:
            pass

    # ---- 2) 全文检索（trigram）----
    fq = _fts_query(query)
    if fq:
        try:
            rows = conn.execute(
                "SELECT rowid FROM chunks_fts WHERE chunks_fts MATCH ? ORDER BY bm25(chunks_fts) LIMIT ?",
                (fq, cand)).fetchall()
            for rank, r in enumerate(rows):
                cid = r["rowid"]
                if _pass_filter(conn, cid, type_clause, type_args):
                    scores[cid] = scores.get(cid, 0.0) + 1.0 / (config.RRF_K + rank + 1)
                    hits["fts"] += 1
        except Exception:
            pass

    # ---- 3) 中文 <3 字 LIKE 回退 ----
    if len(query.strip()) < 3:
        try:
            like = "%" + query.strip() + "%"
            rows = conn.execute(
                "SELECT c.id FROM chunks c JOIN files f ON f.doc_id=c.doc_id "
                "WHERE c.body LIKE ? AND f.is_latest=1 AND f.deleted=0 " + type_clause +
                " LIMIT ?", [like] + type_args + [cand]).fetchall()
            for rank, r in enumerate(rows):
                cid = r["id"]
                scores[cid] = scores.get(cid, 0.0) + 1.0 / (config.RRF_K + rank + 1)
                hits["like"] += 1
        except Exception:
            pass

    # ---- 4) 回表组装 ----
    results = []
    for cid, sc in sorted(scores.items(), key=lambda x: -x[1])[:k]:
        row = conn.execute(
            "SELECT c.*, f.path, f.filename, f.doc_type, f.category, f.version "
            "FROM chunks c JOIN files f ON f.doc_id=c.doc_id WHERE c.id=?", (cid,)).fetchone()
        if not row:
            continue
        results.append({
            "chunk_id": cid,
            "score": round(sc, 6),
            "path": row["path"],
            "doc_type": row["doc_type"],
            "category": row["category"],
            "version": row["version"],
            "headings": json.loads(row["headings"]) if row["headings"] else [],
            "body": row["body"][:1200],
        })
    if own:
        conn.close()
    return {"query": query, "signals": hits, "results": results}


def _pass_filter(conn, cid, type_clause, type_args):
    sql = ("SELECT 1 FROM chunks c JOIN files f ON f.doc_id=c.doc_id "
           "WHERE c.id=? AND f.is_latest=1 AND f.deleted=0 " + type_clause + " LIMIT 1")
    return conn.execute(sql, [cid] + type_args).fetchone() is not None


def main():
    ap = argparse.ArgumentParser(description="新MES系统设计 RAG 混合检索")
    ap.add_argument("query")
    ap.add_argument("--type", default="", help="逗号分隔 doc_type 过滤")
    ap.add_argument("-k", type=int, default=None)
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args()
    dt = args.type.split(",") if args.type else None
    res = hybrid_search(args.query, doc_type=dt, top_k=args.k)
    if args.json:
        print(json.dumps(res, ensure_ascii=False, indent=2))
        return
    print(f"查询：{res['query']}  信号命中：{res['signals']}\n")
    if not res["results"]:
        print("（无结果：库可能为空，或查询词未命中。先 ingest.py ingest --limit 40）")
    for i, r in enumerate(res["results"], 1):
        hp = " > ".join(r["headings"])
        print(f"[{i}] score={r['score']}  {r['doc_type']}  {r['path']}")
        if hp:
            print(f"    锚点：{hp}")
        print(f"    {r['body'][:300].replace(chr(10),' ')}")
        print()


if __name__ == "__main__":
    main()

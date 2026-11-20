# -*- coding: utf-8 -*-
"""入库：扫描 → 分类 → 去重 → 切块 → 增量 → 写 chunks/FTS/vec。

用法：
  python3 ingest.py init                 # 建库+schema
  python3 ingest.py scan                 # 只盘点，不写入（看各类文件数）
  python3 ingest.py ingest --limit 40    # 小规模试跑（默认不含附件）
  python3 ingest.py ingest --full        # 全量（含近2万附件，慎用）
  python3 ingest.py status               # 查看库内统计
"""
import argparse
import hashlib
import json
import os
import sys
import time
from pathlib import Path

import config
import db
import embed as emb
import chunker


def doc_id_of(path):
    return hashlib.sha256(path.encode("utf-8")).hexdigest()[:24]


def classify_category(rel_path, doc_type):
    parts = Path(rel_path).parts
    if doc_type == "top_solution":
        return "顶层方案正文"
    if doc_type == "new_delta":
        return parts[0] if parts else "新增补证"
    if doc_type == "attachment":
        return "/".join(parts[:2]) if len(parts) > 1 else (parts[0] if parts else "附件")
    return doc_type


def extract_version(text, filename):
    import re
    m = re.search(r"(?:^|[_\s])(v?\d+\.\d+(?:\.\d+)?)(?:$|[_\s])", filename, re.I)
    if m:
        return m.group(1)
    m = re.search(r"version[:：]\s*[\"']?([\w.\-]+)", text[:800], re.I)
    return m.group(1) if m else ""


def scan_sources(include_full=False):
    """返回 [(abs_path, rel_to_docs_system, doc_type)]，按源配置分类。"""
    items = []
    seen = {}
    for src in config.SOURCES:
        if src.get("full_only") and not include_full:
            continue
        root = Path(src["root"])
        if not root.exists():
            continue
        mode = src.get("mode", "all")
        exts = src["exts"]
        exclude = [x.replace("\\", "/") for x in src.get("exclude", [])]
        paths = sorted(root.iterdir()) if mode == "top" else sorted(root.rglob("*"))
        for p in paths:
            if not p.is_file() or p.suffix.lower() not in exts:
                continue
            posix = p.as_posix()
            if any(x in posix for x in exclude):
                continue
            try:
                rel = os.path.relpath(str(p), str(config.DOCS_SYSTEM))
            except ValueError:
                rel = str(p)
            # docs/system 之外的数据源（如 产品视觉交互设计）用 docs 根做基准，避免出现 ../ 前缀
            if rel.startswith(".."):
                try:
                    rel = os.path.relpath(str(p), str(config.DOCS_SYSTEM.parent))
                except ValueError:
                    pass
            items.append((str(p), rel, src["doc_type"]))
            seen[rel] = seen.get(rel, 0) + 1
    # 跨源同路径去重（保留首个）
    uniq, s = [], set()
    for it in items:
        if it[1] in s:
            continue
        s.add(it[1]); uniq.append(it)
    return uniq


def cmd_scan(args):
    items = scan_sources(include_full=args.full)
    from collections import Counter
    c = Counter(x[2] for x in items)
    print("扫描结果（未写入）：")
    for k in config.DOC_TYPES:
        print(f"  {k:14s}: {c.get(k,0)}")
    print(f"  {'合计':14s}: {len(items)}")
    if args.head:
        for _, rel, dt in items[:args.head]:
            print(f"    [{dt}] {rel}")


def cmd_init(args):
    conn = db.connect()
    db.init_schema(conn)
    print("schema 初始化完成。vec0:", "可用" if conn.vec_ok else "不可用("+str(conn.vec_err)+")")
    cmd_status(args)
    conn.close()


def cmd_status(args):
    conn = db.connect()
    if not conn.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='files'").fetchone():
        print("库未初始化，请先 python3 ingest.py init")
        return
    print("库统计：")
    for row in conn.execute("SELECT doc_type, COUNT(*) n, SUM(deleted) dels FROM files GROUP BY doc_type"):
        print(f"  files  {row['doc_type']:14s}: {row['n']} (墓碑 {row['dels'] or 0})")
    print(f"  chunks: {conn.execute('SELECT COUNT(*) FROM chunks').fetchone()[0]}")
    print(f"  embeddings(cache): {conn.execute('SELECT COUNT(*) FROM embedding_cache').fetchone()[0]}")
    print(f"  FTS rows: {conn.execute('SELECT COUNT(*) FROM chunks_fts').fetchone()[0]}")
    vec_ok = conn.vec_ok
    if vec_ok:
        try:
            print(f"  vec rows: {conn.execute('SELECT COUNT(*) FROM chunks_vec').fetchone()[0]}")
        except Exception as e:
            print("  vec rows: 查询失败", str(e)[:80])
    conn.close()


def _delete_doc(conn, doc_id):
    ids = [r[0] for r in conn.execute("SELECT id FROM chunks WHERE doc_id=?", (doc_id,))]
    if not ids:
        return
    conn.executemany("DELETE FROM chunks_fts WHERE rowid=?", [(i,) for i in ids])
    if conn.vec_ok:
        try:
            conn.executemany("DELETE FROM chunks_vec WHERE rowid=?", [(i,) for i in ids])
        except Exception:
            pass
    conn.execute("DELETE FROM chunks WHERE doc_id=?", (doc_id,))


def cmd_ingest(args):
    conn = db.connect()
    db.init_schema(conn)
    embedder = emb.get_embedder()
    vec_ok = conn.vec_ok
    items = scan_sources(include_full=args.full)
    if args.type:
        items = [x for x in items if x[2] in args.type.split(",")]

    now = int(time.time())
    stat = {"new": 0, "skip": 0, "updated": 0, "chunks": 0, "err": 0}
    for idx, (abspath, rel, doc_type) in enumerate(items):
        if args.limit and stat["new"] + stat["updated"] >= args.limit:
            break
        try:
            raw = Path(abspath).read_bytes()
            sha = hashlib.sha256(raw).hexdigest()
            text = raw.decode("utf-8", "ignore")
            ext = Path(abspath).suffix.lower()

            doc_id = doc_id_of(rel)
            old = conn.execute("SELECT sha256 FROM files WHERE doc_id=?", (doc_id,)).fetchone()
            if old and old["sha256"] == sha:
                stat["skip"] += 1
                continue
            if old:
                _delete_doc(conn, doc_id)
                stat["updated"] += 1
            else:
                stat["new"] += 1

            version = extract_version(text, Path(abspath).name)
            meta = {"doc_type": doc_type, "version": version, "path": rel}
            chunks = chunker.chunk_text(text, meta, config.CHUNK_SIZE, config.CHUNK_OVERLAP, ext)

            # embedding（带缓存）
            to_embed, cache_hits = [], []
            for ch in chunks:
                csha = ch.get("body") and hashlib.sha256(ch["body"].encode("utf-8", "ignore")).hexdigest()
                ch["_sha"] = csha
                cached = conn.execute("SELECT embedding FROM embedding_cache WHERE text_sha256=?", (csha,)).fetchone()
                if cached:
                    cache_hits.append((ch, bytes(cached["embedding"])))
                else:
                    to_embed.append(ch)
            new_vecs = embedder.embed([c["body"] for c in to_embed]) if to_embed else []
            for ch, v in zip(to_embed, new_vecs):
                blob = emb._pack(v)
                conn.execute("INSERT OR REPLACE INTO embedding_cache(text_sha256,dim,embedding,created_at) VALUES(?,?,?,?)",
                             (ch["_sha"], len(v), blob, now))
                cache_hits.append((ch, blob))

            # 按 chunk_index 恢复顺序写入
            ordered = sorted(cache_hits, key=lambda x: x[0]["chunk_index"])
            first_id = None
            for ch, blob in ordered:
                cur = conn.execute(
                    "INSERT INTO chunks(doc_id,body,headings,chunk_index,token_count,metadata,sha256) VALUES(?,?,?,?,?,?,?)",
                    (doc_id, ch["body"], ch["headings"], ch["chunk_index"], ch["token_count"], ch["metadata"], ch["_sha"]))
                cid = cur.lastrowid
                if first_id is None:
                    first_id = cid
                # FTS5 external content 同步
                conn.execute("INSERT INTO chunks_fts(rowid,body,headings) VALUES(?,?,?)",
                             (cid, ch["body"], ch["headings"]))
                if vec_ok:
                    try:
                        conn.execute("INSERT INTO chunks_vec(rowid,embedding) VALUES(?,?)", (cid, blob))
                    except Exception:
                        pass
                stat["chunks"] += 1

            conn.execute(
                "INSERT OR REPLACE INTO files(doc_id,path,filename,doc_type,category,version,sha256,mtime,size,is_latest,deleted,created_at,updated_at) "
                "VALUES(?,?,?,?,?,?,?,?,?,1,0,?,?)",
                (doc_id, rel, Path(abspath).name, doc_type, classify_category(rel, doc_type), version,
                 sha, int(Path(abspath).stat().st_mtime), len(raw), now, now))
            conn.commit()
            if (idx + 1) % 50 == 0:
                print(f"  进度 {idx+1}/{len(items)} | 新增{stat['new']} 更新{stat['updated']} 跳过{stat['skip']} 块{stat['chunks']}")
        except Exception as e:
            stat["err"] += 1
            print(f"  ERR {rel}: {str(e)[:120]}", file=sys.stderr)
            conn.rollback()

    conn.execute("INSERT INTO change_logs(design_id,action,model_used,details,timestamp) VALUES(?,?,?,?,?)",
                 ("INGEST-RUN", "ingest", embedder.name, json.dumps(stat, ensure_ascii=False), now))
    conn.commit()
    print(f"\n入库完成：新增{stat['new']} 更新{stat['updated']} 跳过{stat['skip']} 块{stat['chunks']} 错误{stat['err']}")
    print(f"embedding 后端：{embedder.name}；FTS5=trigram；vec0={'可用' if vec_ok else '降级'}")
    conn.close()


def main():
    ap = argparse.ArgumentParser(description="新MES系统设计 RAG 入库")
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("init")
    ps = sub.add_parser("scan"); ps.add_argument("--full", action="store_true"); ps.add_argument("--head", type=int, default=0)
    sub.add_parser("status")
    pi = sub.add_parser("ingest")
    pi.add_argument("--full", action="store_true")
    pi.add_argument("--limit", type=int, default=0)
    pi.add_argument("--type", default="", help="逗号分隔：top_solution,new_delta,attachment")
    args = ap.parse_args()
    {"init": cmd_init, "scan": cmd_scan, "status": cmd_status, "ingest": cmd_ingest}[args.cmd](args)


if __name__ == "__main__":
    main()

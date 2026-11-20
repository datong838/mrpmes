# -*- coding: utf-8 -*-
"""从方案正文提取字段语义回填注释（有证据才填）。

严格规则（防编造）：
  1. 只处理"字段名在方案正文有精确命中"的字段；
  2. 从命中块中取**包含该字段名的句子/表格行**，且该句含中文；
  3. 截断到 120 字内，标注来源文件（design_ref）到 data_models.comment 前缀不写来源
     （来源另存 comment_source 不存在的列则并入 comment 尾注）；
  4. 命中但句子只是列举字段名、无中文解释的 → 不填（无信息）；
  5. 宁可少填不可错填。

用法：
  python3 backfill_from_text.py --dry-run   # 看能填多少
  python3 backfill_from_text.py             # 实际回填
"""
import argparse
import re
from collections import defaultdict

import db

# 通用无意义段，取字段名时要跳过
SKIP_PARTS = {"payload", "properties", "scope", "parameters", "definition",
              "draft", "items", "content", "business", "result", "data"}
# 太泛的字段名，正文命中无意义，直接跳过
TOO_GENERIC = {"id", "type", "value", "name", "code", "state", "status", "version",
               "reason", "note", "list", "map", "data", "body", "items", "scope",
               "parameters", "definition", "draft", "content", "business", "result"}


def key_of(col):
    parts = [p for p in col.split(".") if p and not p.startswith("[")]
    meaningful = [p for p in parts if p not in SKIP_PARTS]
    if not meaningful:
        return None
    k = meaningful[-1]
    return None if k in TOO_GENERIC or len(k) < 4 else k


def extract_sentence(body, key):
    """取包含 key 且含中文的句子/表格行，返回最短有效片段。"""
    # 按句号/分号/换行/表格竖线切
    segs = re.split(r"[。；\n|]", body)
    cands = []
    for s in segs:
        if key not in s:
            continue
        s = s.strip()
        if not re.search(r"[\u4e00-\u9fa5]", s):      # 必须含中文
            continue
        # 去掉纯字段列举（"a、b、c" 型）
        if s.count(key) == 1 and len(s) > 8:
            cands.append(s)
    if not cands:
        return None
    # 取最短的（通常是最贴切的说明句）
    best = min(cands, key=len)
    best = re.sub(r"\s+", " ", best).strip()
    return best[:120]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--limit", type=int, default=0)
    args = ap.parse_args()

    conn = db.connect()
    cols = [r[0] for r in conn.execute(
        "SELECT DISTINCT column_name FROM data_models WHERE comment IS NULL OR comment=''")]
    print(f"无注释字段（唯一列名）: {len(cols)}")

    filled = 0
    skipped_generic = skipped_nohit = skipped_nocn = 0
    samples = []

    for col in cols:
        if args.limit and filled >= args.limit:
            break
        key = key_of(col)
        if not key:
            skipped_generic += 1
            continue
        # 在方案正文找含该字段名的块
        rows = conn.execute(
            "SELECT c.body, f.path FROM chunks c JOIN files f ON f.doc_id=c.doc_id "
            "WHERE f.doc_type='top_solution' AND c.body LIKE ? LIMIT 20",
            (f"%{key}%",)).fetchall()
        if not rows:
            skipped_nohit += 1
            continue
        sent, src = None, None
        for r in rows:
            s = extract_sentence(r["body"], key)
            if s and (sent is None or len(s) < len(sent)):
                sent, src = s, r["path"]
        if not sent:
            skipped_nocn += 1
            continue
        note = f"{sent}（源:{src.split('/')[-1]}）"
        if not args.dry_run:
            conn.execute(
                "UPDATE data_models SET comment=? WHERE column_name=? AND (comment IS NULL OR comment='')",
                (note[:200], col))
        filled += 1
        if len(samples) < 8:
            samples.append((col, note))

    if not args.dry_run:
        conn.commit()
    tot = conn.execute("SELECT COUNT(*) FROM data_models").fetchone()[0]
    wc = conn.execute("SELECT COUNT(*) FROM data_models WHERE comment IS NOT NULL AND comment<>''").fetchone()[0]
    print(f"\n从正文提取回填: {filled} 个列名")
    print(f"  跳过-太泛: {skipped_generic}  无命中: {skipped_nohit}  有命中但无中文说明: {skipped_nocn}")
    print(f"  注释覆盖: {wc}/{tot} = {wc*100//tot}%")
    print("\n=== 样例（证明有原文依据，非编造）===")
    for c, n in samples:
        print(f"  {c}\n    → {n[:150]}")
    conn.close()


if __name__ == "__main__":
    main()

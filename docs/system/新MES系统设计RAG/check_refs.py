# -*- coding: utf-8 -*-
"""$ref 断链核查 + schema 描述二次提取。

两件事：
A. $ref 有效性：所有契约 schema 里的 $ref（urn:mrpmes:域:名 或 #/...）能否解析到
   实体 schema 文件或本文件 $defs。断链=开发拿不到定义，是硬坑。
B. schema 内嵌 description/title 二次提取：补 data_models 里仍空的注释
   （只取 schema 自带的 description，属原文定义，非编造）。

产出：ref_integrity.json + 报告。
"""
import json
import re
from collections import Counter, defaultdict
from pathlib import Path

import config
import db

ATT = config.MES_DIR / "全波次设计附件"


def build_urn_index():
    """urn:mrpmes:<域>:<名> -> 文件路径（按文件名基名匹配）"""
    idx = defaultdict(list)
    for f in ATT.rglob("*.schema.json"):
        n = f.name
        for suf in (".request.schema.json", ".response.schema.json",
                    ".event.schema.json", ".logicalRequest.schema.json",
                    ".logicalResponse.schema.json", ".logicalEvent.schema.json",
                    ".schema.json"):
            if n.endswith(suf):
                idx[n[:-len(suf)]].append(f)
                break
    return idx


def collect_refs(node, out):
    if isinstance(node, dict):
        r = node.get("$ref")
        if isinstance(r, str):
            out.append(r)
        for v in node.values():
            collect_refs(v, out)
    elif isinstance(node, list):
        for x in node:
            collect_refs(x, out)


def resolve_urn(ref, urn_idx):
    """urn:mrpmes:域:路径:名 或 #/...
    区分：
      ok          目标基名在附件存在（任意域）
      global_only 该域路径下没有，但全局同名存在（跨域引用写成了域内路径）
      broken      全局都没有（真断链）
    """
    if ref.startswith("#"):
        return "internal"
    body = ref[len("urn:mrpmes:"):] if ref.startswith("urn:mrpmes:") else None
    if body is None:
        return "unknown_scheme"
    # urn 形如 域:路径:名（段数不定），名字取最后一段
    body_no_frag = body.split("#")[0]
    domain = body_no_frag.split(":")[0]
    name = body_no_frag.rsplit(":", 1)[-1] if ":" in body_no_frag else body_no_frag
    name_main = name
    base = name_main.split("/")[-1]
    for suf in (".request", ".response", ".event", ".logicalRequest",
                ".logicalResponse", ".logicalEvent", ".schema"):
        if base.endswith(suf):
            base = base[:-len(suf)]
    if base in urn_idx:
        # 检查该域路径下是否真有（name 里可能含域目录段）
        paths = urn_idx[base]
        domain_hint = None
        parts = name_main.split("/")
        if len(parts) > 1:
            domain_hint = parts[0]
        if domain_hint and any(domain_hint in str(p) for p in paths):
            return "ok"
        if not domain_hint:
            return "ok"
        return "global_only"
    if name_main in urn_idx:
        return "ok"
    return "broken"


def main():
    urn_idx = build_urn_index()
    conn = db.connect()
    api = conn.execute("SELECT api_id, request_schema, response_schema, event_schema FROM api_contracts").fetchall()

    ref_stat = Counter()
    broken = []
    internal_ok = 0
    for r in api:
        refs = []
        for col in ("request_schema", "response_schema", "event_schema"):
            s = r[col]
            if not s:
                continue
            try:
                d = json.loads(s)
            except Exception:
                continue
            collect_refs(d, refs)
        for ref in refs:
            res = resolve_urn(ref, urn_idx)
            ref_stat[res] += 1
            if res == "broken":
                broken.append({"api_id": r["api_id"], "ref": ref})
            elif res == "unknown_scheme":
                broken.append({"api_id": r["api_id"], "ref": ref, "note": "non-urn"})

    print("=== $ref 解析结果 ===")
    for k, v in ref_stat.items():
        print(f"  {k:16s} {v}")

    # 按 ref 去重看断链种类
    broken_refs = Counter(x["ref"] for x in broken if not x.get("note"))
    print(f"\n  断链不同ref数: {len(broken_refs)}  涉及契约: {len(set(x['api_id'] for x in broken))}")
    if broken_refs:
        print("  断链TOP10:")
        for ref, n in broken_refs.most_common(10):
            print(f"    {n:>3}x  {ref}")

    # B. schema description 二次提取
    filled = 0
    for r in api:
        s = r["request_schema"]
        if not s:
            continue
        try:
            d = json.loads(s)
        except Exception:
            continue

        def walk(node, path=""):
            nonlocal filled
            if not isinstance(node, dict):
                return
            props = node.get("properties")
            if isinstance(props, dict):
                for fn, fd in props.items():
                    if not isinstance(fd, dict):
                        continue
                    full = f"{path}{fn}" if not path else f"{path}.{fn}"
                    desc = fd.get("description") or fd.get("title")
                    if desc and isinstance(desc, str) and len(desc.strip()) > 2:
                        cur = conn.execute(
                            "UPDATE data_models SET comment=? WHERE table_name=? AND column_name=? AND (comment IS NULL OR comment='')",
                            (desc.strip()[:200], r["api_id"], full))
                        filled += cur.rowcount
                    walk(fd, full + ".")
            if isinstance(node.get("items"), dict):
                walk(node["items"], path)
        walk(d)

    conn.commit()
    tot = conn.execute("SELECT COUNT(*) FROM data_models").fetchone()[0]
    wc = conn.execute("SELECT COUNT(*) FROM data_models WHERE comment IS NOT NULL AND comment<>''").fetchone()[0]
    print(f"\n=== schema description 二次提取 ===")
    print(f"  回填 {filled} 个字段")
    print(f"  注释覆盖: {wc}/{tot} = {wc*100//tot}%")

    out = {"refStat": dict(ref_stat), "brokenCount": len(broken),
           "brokenDistinct": len(broken_refs),
           "brokenTop": [{"ref": k, "count": v} for k, v in broken_refs.most_common(30)],
           "brokenSample": broken[:50]}
    (config.RAG_ROOT / "ref_integrity.json").write_text(
        json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
    conn.close()


if __name__ == "__main__":
    main()

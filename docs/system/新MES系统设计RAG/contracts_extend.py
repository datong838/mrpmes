# -*- coding: utf-8 -*-
"""契约覆盖扩展：方案 580 command → api_contracts（从附件已有 schema 生成）。

背景：方案 613 动作去重后 580 个唯一 command，而原 api_contracts 只覆盖 125 个
（其余来自 manifest 的 rule/query 族）。开发要实现的动作大部分缺机器可读契约。
本脚本用附件里现成的 request/response/event schema 三件套补齐。

分级：
  FULL   三件套齐全（request+response+event）→ status=design_contract_complete
  PARTIAL 只有部分角色 → status=design_contract_partial
  MISSING 无任何 schema → 不建契约，记入缺口台账

用法：
  python3 contracts_extend.py            # 扩展并报告
  python3 contracts_extend.py --dry-run  # 只统计不写入
"""
import argparse
import json
import re
import time
from collections import Counter, defaultdict
from pathlib import Path

import config
import db
import embed as emb
from contracts import flatten_schema, _module_from_code, _safe_json

ATT = config.MES_DIR / "全波次设计附件"
J517 = (ATT / "U25整轮审查" / "finalReview517" / "主代理集中采用" /
        "56工作区613原单元22输出39知识库现行联合选择517.json")


def build_schema_index():
    """同时建精确索引与"去前缀包含"索引。
    附件里命令 schema 有多种命名：<command>.request / consumer.<command>.request /
    <域短名>.logicalRequest / <command>.request.schema.history 等。"""
    idx = defaultdict(dict)
    fuzzy = defaultdict(dict)   # 去掉已知前缀后的基名 -> role -> path
    PREFIXES = ("consumer.", "producer.", "native.", "piece444.", "piece442.",
                "attribution442.", "consumer-", "producer-")
    for f in ATT.rglob("*.schema.json"):
        n = f.name
        role = None
        base = None
        for suf, r in [(".request.schema.json", "request"),
                       (".response.schema.json", "response"),
                       (".event.schema.json", "event")]:
            if n.endswith(suf):
                role, base = r, n[:-len(suf)]
                break
        if role is None:
            continue
        idx[base][role] = f
        # 去前缀基名
        b = base
        for pre in PREFIXES:
            if b.startswith(pre):
                b = b[len(pre):]
                break
        fuzzy[b][role] = f
    # 合并：精确优先，fuzzy 兜底
    for b, roles in fuzzy.items():
        for role, path in roles.items():
            idx[b].setdefault(role, path)
    return idx


def plan_commands():
    d = json.loads(J517.read_text(encoding="utf-8"))
    meta = {}
    for p in d.get("pages", []):
        for a in (p.get("actualActions") or []):
            cmd = a.get("command")
            if not cmd:
                continue
            meta.setdefault(cmd, {"pages": set(), "avs": set(), "callers": set()})
            meta[cmd]["pages"].add(p.get("pageId"))
            if a.get("av"):
                meta[cmd]["avs"].add(a["av"])
            if a.get("caller"):
                meta[cmd]["callers"].add(a["caller"])
    return meta


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    meta = plan_commands()
    idx = build_schema_index()
    conn = db.connect()
    db.init_schema(conn)
    have_map = {r[0]: r[1] for r in conn.execute("SELECT api_id, request_schema FROM api_contracts")}
    have = set(have_map)
    # 待扩展：无契约，或有契约但缺 request（空壳）
    miss = sorted([c for c in meta if c not in have or not have_map.get(c)])
    now = int(time.time())
    stat = Counter()
    gaps = []
    created = []

    for cmd in miss:
        roles = idx.get(cmd, {})
        has = {r for r in ("request", "response", "event") if r in roles}
        page = sorted(meta[cmd]["pages"])[0]
        avs = sorted(meta[cmd]["avs"])
        callers = sorted(meta[cmd]["callers"])

        if not has:
            stat["missing"] += 1
            gaps.append({"command": cmd, "pages": sorted(meta[cmd]["pages"]),
                         "avs": avs, "reason": "NO_SCHEMA_IN_ATTACHMENTS"})
            continue

        req = resp = evt = None
        if "request" in roles:
            req = json.loads(roles["request"].read_text(encoding="utf-8"))
        if "response" in roles:
            resp = json.loads(roles["response"].read_text(encoding="utf-8"))
        if "event" in roles:
            evt = json.loads(roles["event"].read_text(encoding="utf-8"))

        full = {"request", "response", "event"} <= has
        status = "design_contract_complete" if full else "design_contract_partial"
        design_ref = str(roles[sorted(has)[0]].relative_to(config.DOCS_SYSTEM))

        if not args.dry_run:
            conn.execute(
                "INSERT OR REPLACE INTO api_contracts"
                "(api_id,kind,method,path,module_id,request_schema,response_schema,event_schema,"
                "error_codes,auth_required,timeout_ms,design_ref,design_hint,link_method,link_score,"
                "source_manifest,status,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
                (cmd, "command", cmd, cmd, _module_from_code(cmd),
                 json.dumps(req, ensure_ascii=False)[:20000] if req else None,
                 json.dumps(resp, ensure_ascii=False)[:20000] if resp else None,
                 json.dumps(evt, ensure_ascii=False)[:20000] if evt else None,
                 "[]", 0, None, design_ref, None, "plan_517_page_action", None,
                 design_ref, status, now))
            # data_models（字段级）
            for f in (flatten_schema(req) if req else []):
                conn.execute(
                    "INSERT OR IGNORE INTO data_models(table_name,column_name,data_type,nullable,default_val,comment,design_ref)"
                    " VALUES(?,?,?,?,?,?,?)",
                    (cmd, f["column_name"], f["data_type"], f["nullable"],
                     f["default_val"], f["comment"], design_ref))
        stat["full" if full else "partial"] += 1
        created.append({"command": cmd, "page": page, "avs": avs, "roles": sorted(has),
                        "status": status, "design_ref": design_ref})

    if not args.dry_run:
        conn.commit()

    print(f"契约扩展：方案command={len(meta)} 待扩展={len(miss)}")
    print(f"  FULL三件套={stat['full']}  PARTIAL部分={stat['partial']}  MISSING无schema={stat['missing']}")
    print(f"  扩展后总量≈{len(have) + stat['full'] + stat['partial']}")

    out = {"summary": {"planCommands": len(meta), "alreadyCovered": len(have & set(meta)),
                       "extended": stat["full"] + stat["partial"],
                       "full": stat["full"], "partial": stat["partial"],
                       "missing": stat["missing"]},
           "created": created, "gaps": gaps}
    (config.RAG_ROOT / "contracts_extend_report.json").write_text(
        json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")

    if gaps:
        print(f"\n  === {len(gaps)} 个无 schema 命令（需补设计）===")
        for g in gaps:
            print(f"    {g['command']}  页={','.join(g['pages'])}")
    conn.close()


if __name__ == "__main__":
    main()

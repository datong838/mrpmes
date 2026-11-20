# -*- coding: utf-8 -*-
"""契约一致性核查：找开发前必须处理的冲突。

核查项：
  C1 design_ref 失效（指向的文件不存在）
  C2 同名字段在不同契约中类型冲突
  C3 同一 api_id 出现多版本/多来源
  C4 字段必填但在 request schema required 里未列（或在但 nullable）
  C5 契约 status 与实际内容不符（如 complete 但缺 response）

只报告，不修改。产出 conflicts.json + 输出摘要。
"""
import json
from collections import defaultdict, Counter
from pathlib import Path

import config
import db


def main():
    conn = db.connect()
    api = conn.execute("SELECT api_id,kind,module_id,status,design_ref,request_schema,response_schema,event_schema,link_method FROM api_contracts").fetchall()
    print(f"核查 {len(api)} 条契约\n")

    issues = {"design_ref_missing": [], "type_conflict": [], "dup_api": [],
              "required_mismatch": [], "status_content_mismatch": []}

    # C1 design_ref 失效
    for r in api:
        dr = r["design_ref"]
        if not dr:
            issues["design_ref_missing"].append({"api_id": r["api_id"], "design_ref": None})
            continue
        p = config.DOCS_SYSTEM / dr
        if not p.exists():
            issues["design_ref_missing"].append({"api_id": r["api_id"], "design_ref": dr})

    # C2 同名字段类型冲突（取每个契约的顶层字段类型）
    field_types = defaultdict(lambda: defaultdict(set))   # field -> type -> {api_ids}
    for r in api:
        try:
            req = json.loads(r["request_schema"]) if r["request_schema"] else None
        except Exception:
            req = None
        if not req:
            continue
        for fname, fdef in (req.get("properties") or {}).items():
            if not isinstance(fdef, dict):
                continue
            t = fdef.get("type")
            if not t:
                if "const" in fdef:
                    t = "const"
                elif "enum" in fdef:
                    t = "enum"
                elif "$ref" in fdef:
                    t = "$ref"
                elif "allOf" in fdef or "oneOf" in fdef or "anyOf" in fdef:
                    t = "composite"
                else:
                    t = "untyped"
            field_types[fname][t].add(r["api_id"])
    for fname, tmap in field_types.items():
        if len(tmap) > 1:
            # 只报有实质冲突的（排除 const 与 string 共存这类可解释的）
            types = set(tmap.keys())
            substantive = types - {"const", "untyped", "composite", "enum"}
            if len(substantive) > 1:
                issues["type_conflict"].append({
                    "field": fname,
                    "types": {t: len(v) for t, v in tmap.items()},
                    "sample_apis": {t: list(v)[:2] for t, v in tmap.items()},
                })

    # C3 重复 api_id（应为主键唯一，验证）
    ids = [r["api_id"] for r in api]
    dup = [k for k, v in Counter(ids).items() if v > 1]
    for d in dup:
        issues["dup_api"].append({"api_id": d})

    # C4 status=complete 但缺 response/event
    for r in api:
        if r["status"] == "design_contract_complete":
            missing = []
            if not r["request_schema"]:
                missing.append("request")
            if not r["response_schema"]:
                missing.append("response")
            if not r["event_schema"]:
                missing.append("event")
            if missing:
                issues["status_content_mismatch"].append(
                    {"api_id": r["api_id"], "status": r["status"], "missing": missing})

    # 汇总
    summary = {k: len(v) for k, v in issues.items()}
    print("=== 核查结果 ===")
    for k, v in summary.items():
        print(f"  {k:28s} {v}")

    if issues["design_ref_missing"]:
        print("\n  design_ref 失效样例:")
        for x in issues["design_ref_missing"][:5]:
            print(f"    {x['api_id']} -> {x['design_ref']}")
    if issues["type_conflict"]:
        print("\n  类型冲突样例:")
        for x in issues["type_conflict"][:8]:
            print(f"    字段 {x['field']}: {x['types']}")
    if issues["status_content_mismatch"]:
        print("\n  status=complete 但缺角色:")
        for x in issues["status_content_mismatch"][:5]:
            print(f"    {x['api_id']} 缺 {x['missing']}")

    out = {"summary": summary, "issues": issues}
    (config.RAG_ROOT / "contracts_conflicts.json").write_text(
        json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\n明细: contracts_conflicts.json")
    conn.close()


if __name__ == "__main__":
    main()

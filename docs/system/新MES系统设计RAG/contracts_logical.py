# -*- coding: utf-8 -*-
"""逻辑契约接入：把 *.logicalRequest/Response/Event.schema.json 按 actionVariantKey/commandCode
对齐到方案命令，补齐 contracts_extend 因命名约定不同漏掉的那批。

背景：附件里除 `<command>.request.schema.json` 外，还有一套 `<域短名>.logicalRequest.schema.json`
（如 ship.* = delivery.postPieceShipment、piece442.grant.* = quality.grantPieceRelease、
attribution442.prepare.* = material.prepareNativeAttributionPlan）。这些 schema 内部带
commandCode/actionVariantKey，可精确判定归属，不是猜。

只写 api_contracts/data_models，不生成任何产品代码。
"""
import json
import time
from collections import Counter, defaultdict
from pathlib import Path

import config
import db
from contracts import flatten_schema, _module_from_code

ATT = config.MES_DIR / "全波次设计附件"


def scan_logical():
    """返回 {commandCode: {role: path, avs:set}}，role in request/response/event。"""
    idx = defaultdict(dict)
    avs = defaultdict(set)
    for f in ATT.rglob("*.logicalRequest.schema.json"):
        try:
            d = json.loads(f.read_text(encoding="utf-8"))
        except Exception:
            continue
        cmd = None
        # commandCode 可能是 const 或在 properties 里
        p = (d.get("properties") or {})
        cc = p.get("commandCode") or {}
        if isinstance(cc, dict):
            cmd = cc.get("const") or (cc.get("enum") or [None])[0]
        if not cmd:
            cmd = d.get("commandCode")
        if not cmd:
            continue
        idx[cmd]["request"] = f
        av = (p.get("actionVariantKey") or {})
        if isinstance(av, dict) and av.get("const"):
            avs[cmd].add(av["const"])
        # 找兄弟 response/event
        stem = f.name[:-len("logicalRequest.schema.json")]
        for role, suffix in [("response", "logicalResponse.schema.json"),
                             ("event", "logicalEvent.schema.json")]:
            sib = f.parent / (stem + suffix)
            if sib.exists():
                idx[cmd][role] = sib
    return idx, avs


def main():
    idx, avs = scan_logical()
    print(f"扫描到 logicalRequest 命令: {len(idx)}")
    conn = db.connect()
    db.init_schema(conn)
    have = {r[0] for r in conn.execute("SELECT api_id FROM api_contracts")}
    now = int(time.time())
    stat = Counter()
    added = []

    for cmd, roles in idx.items():
        if cmd in have:
            stat["already"] += 1
            continue
        req = resp = evt = None
        for role, key in [("request", "request_schema"), ("response", "response_schema"), ("event", "event_schema")]:
            if role in roles:
                try:
                    d = json.loads(roles[role].read_text(encoding="utf-8"))
                except Exception:
                    d = None
                if role == "request":
                    req = d
                elif role == "response":
                    resp = d
                else:
                    evt = d
        if not req:
            stat["no_request"] += 1
            continue
        design_ref = str(roles["request"].relative_to(config.DOCS_SYSTEM))
        n_roles = sum(1 for r in ("request", "response", "event") if r in roles)
        status = "design_contract_logical_complete" if n_roles == 3 else "design_contract_logical_partial"

        conn.execute(
            "INSERT OR REPLACE INTO api_contracts"
            "(api_id,kind,method,path,module_id,request_schema,response_schema,event_schema,"
            "error_codes,auth_required,timeout_ms,design_ref,design_hint,link_method,link_score,"
            "source_manifest,status,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
            (cmd, "command", cmd, cmd, _module_from_code(cmd),
             json.dumps(req, ensure_ascii=False)[:20000] if req else None,
             json.dumps(resp, ensure_ascii=False)[:20000] if resp else None,
             json.dumps(evt, ensure_ascii=False)[:20000] if evt else None,
             "[]", 0, None, design_ref, None, "logical_schema_aligned",
             None, design_ref, status, now))
        for f in flatten_schema(req):
            conn.execute(
                "INSERT OR IGNORE INTO data_models(table_name,column_name,data_type,nullable,default_val,comment,design_ref)"
                " VALUES(?,?,?,?,?,?,?)",
                (cmd, f["column_name"], f["data_type"], f["nullable"],
                 f["default_val"], f["comment"], design_ref))
        stat["added"] += 1
        added.append({"command": cmd, "roles": n_roles, "avs": sorted(avs.get(cmd, [])),
                      "design_ref": design_ref})

    conn.commit()
    print(f"  新增 {stat['added']}  已有 {stat['already']}  无request {stat['no_request']}")
    print(f"  api_contracts 总量: {conn.execute('SELECT COUNT(*) FROM api_contracts').fetchone()[0]}")

    # 回填：仍无契约的方案命令
    import sqlite3
    J = (ATT / "U25整轮审查" / "finalReview517" / "主代理集中采用" /
         "56工作区613原单元22输出39知识库现行联合选择517.json")
    plan_cmds = set()
    if J.exists():
        dd = json.loads(J.read_text(encoding="utf-8"))
        for p in dd.get("pages", []):
            for a in (p.get("actualActions") or []):
                if a.get("command"):
                    plan_cmds.add(a["command"])
    allc = {r[0] for r in conn.execute("SELECT api_id FROM api_contracts")}
    still = sorted(plan_cmds - allc)
    print(f"\n  方案命令 {len(plan_cmds)}，契约覆盖 {len(plan_cmds & allc)}，仍缺 {len(still)}")
    for c in still:
        print("    STILL MISSING:", c)

    out = {"summary": dict(stat), "added": added, "stillMissing": still}
    (config.RAG_ROOT / "logical_contracts_report.json").write_text(
        json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
    conn.close()


if __name__ == "__main__":
    main()

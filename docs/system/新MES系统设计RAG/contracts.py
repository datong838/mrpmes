# -*- coding: utf-8 -*-
"""契约层入库：manifest + JSON Schema → api_contracts / data_models；模块 → modules。

两类契约来源，优先级从高到低：
  A. 现成 manifest（165个 .manifest.json，kind=command/query）——最可靠
  B. 方案侧 contract.json（S2 阶段由模型产出，本脚本同样解析）——未来增量

manifest 结构（已知）：
  { kind, code, requestVersion,
    roles: {request:{path},response:{path},event:{path}},
    state, modelDependency, ... }
一条 manifest = 一条契约，api_id = code，从 roles.*.path 读 schema 抽字段。

用法：
  python3 contracts.py manifests            # 扫 manifest 入库
  python3 contracts.py contract <file.json> # 解析方案侧 contract.json
  python3 contracts.py modules              # 从 520 system_map 导入模块
  python3 contracts.py status               # 统计
"""
import argparse
import hashlib
import json
import os
import re
import time
from pathlib import Path

import config
import db

ATTACH_DIR = config.MES_DIR / "全波次设计附件"
SYSTEM_MAP = config.MES_DIR / "520-系统理解地图-system_map.json"


# ---------------- 通用：JSON Schema → 字段列表 ----------------
def flatten_schema(schema, prefix="", out=None, depth=0):
    """递归展开 JSON Schema properties 为字段清单，供 data_models 候选用。"""
    if out is None:
        out = []
    if depth > 6 or not isinstance(schema, dict):
        return out
    props = schema.get("properties")
    if not props:
        return out
    required = set(schema.get("required", []))
    for name, sub in props.items():
        if not isinstance(sub, dict):
            continue
        path = f"{prefix}{name}"
        typ = sub.get("type") or ("object" if "properties" in sub else
                                  "enum" if "enum" in sub else
                                  "const" if "const" in sub else "string")
        out.append({
            "column_name": path,
            "data_type": typ,
            "nullable": 0 if name in required else 1,
            "default_val": json.dumps(sub.get("const"), ensure_ascii=False) if "const" in sub else (sub.get("default") and str(sub.get("default"))),
            "comment": (sub.get("description") or "")[:200],
        })
        if "properties" in sub:
            flatten_schema(sub, path + ".", out, depth + 1)
        elif sub.get("type") == "array" and isinstance(sub.get("items"), dict):
            flatten_schema(sub["items"], path + "[].", out, depth + 1)
    return out


def _read_json(p):
    try:
        return json.loads(Path(p).read_text(encoding="utf-8"))
    except Exception:
        return None


def _safe_json(s):
    """字段可能被截断，解析失败返回 None。"""
    if not s:
        return None
    try:
        return json.loads(s)
    except Exception:
        return None


def _module_from_code(code):
    """从 code 前缀推模块：rule.xxx → M-rule；query 类按首段。"""
    seg = code.split(".")[0] if code else "unknown"
    return "M-" + seg


# ---------------- A. manifest 扫描入库 ----------------
def ingest_manifests(conn, limit=0):
    now = int(time.time())
    manifests = list(ATTACH_DIR.rglob("*.manifest.json")) if ATTACH_DIR.exists() else []
    stat = {"found": len(manifests), "upsert": 0, "fields": 0, "err": 0}
    seen_codes = {}
    for mf in manifests:
        try:
            m = _read_json(mf)
            if not m or "code" not in m:
                continue
            code = m["code"]
            kind = m.get("kind", "command")
            roles = m.get("roles", {}) or {}
            base_dir = mf.parent

            def load_role(role_key):
                r = roles.get(role_key)
                if not r:
                    return None, None
                p = base_dir / os.path.basename(r.get("path", ""))
                if not p.exists():
                    p = base_dir / r.get("path", "")
                return _read_json(p), str(p.relative_to(config.DOCS_SYSTEM)) if p.exists() else None

            req, req_path = load_role("request")
            resp, _ = load_role("response")
            evt, _ = load_role("event")

            fields = flatten_schema(req) if req else []
            # 同一 code 多次出现取字段最多的那次
            prev = seen_codes.get(code)
            if prev is not None and len(fields) <= prev:
                continue
            seen_codes[code] = len(fields)

            design_ref = str(mf.relative_to(config.DOCS_SYSTEM))
            conn.execute(
                "INSERT OR REPLACE INTO api_contracts"
                "(api_id,kind,method,path,module_id,request_schema,response_schema,event_schema,"
                "error_codes,auth_required,timeout_ms,design_ref,source_manifest,status,updated_at)"
                " VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
                (code, kind, code, code, _module_from_code(code),
                 json.dumps(req, ensure_ascii=False)[:20000] if req else None,
                 json.dumps(resp, ensure_ascii=False)[:20000] if resp else None,
                 json.dumps(evt, ensure_ascii=False)[:20000] if evt else None,
                 _extract_error_codes(req, resp),
                 1 if m.get("authRequired") else 0,
                 m.get("timeoutMs"),
                 design_ref, design_ref,
                 "draft" if m.get("state", "").startswith("DESIGN") else "confirmed",
                 now))

            # 抽数据模型：只取 request 顶层+payload 一层，避免爆量
            for f in fields:
                conn.execute(
                    "INSERT OR IGNORE INTO data_models(table_name,column_name,data_type,nullable,default_val,comment,design_ref)"
                    " VALUES(?,?,?,?,?,?,?)",
                    (code, f["column_name"], f["data_type"], f["nullable"], f["default_val"], f["comment"], design_ref))
                stat["fields"] += 1
            stat["upsert"] += 1
            if limit and stat["upsert"] >= limit:
                break
        except Exception as e:
            stat["err"] += 1
    conn.commit()
    return stat


# ---------------- D. 契约前缀 → 520 业务模块 映射（推断，人工确认前为 low/medium）----------------
ALIAS_MAP = {
    "M-order": ("M01", "medium", "订单类契约归客户订单域"),
    "M-customerConfirmation": ("M01", "medium", "客户确认属交付承诺"),
    "M-customerAuthority": ("M01", "medium", "客户授权属订单域"),
    "M-delivery": ("M07", "medium", "交付/发货归仓储物流"),
    "M-return": ("M07", "medium", "退货归物流交付"),
    "M-inventory": ("M07", "medium", "库存归仓储"),
    "M-material": ("M07", "medium", "物料归仓储/物料"),
    "M-engineering": ("M02", "medium", "工程/工艺BOM"),
    "M-formula": ("M02", "low", "配方可能属工程或质量，待确认"),
    "M-quality": ("M04", "high", "质量化验追溯"),
    "M-production": ("M03", "high", "生产执行"),
    "M-schedule": ("M03", "high", "排程"),
    "M-draft": ("M14", "low", "草稿工作流属动作契约层，待确认"),
    "M-rule": ("M11", "low", "规则配置可属平台/治理，待确认"),
    "M-rulePolicy": ("M11", "low", "规则策略待确认"),
    "M-ruleEvaluation": ("M11", "low", "规则评估待确认"),
    "M-importNormalizationCapture": ("M11", "low", "导入规范化属平台"),
}


def build_alias_map(conn):
    import domain_map
    # 先用契约里实际出现的全部 module_id 做覆盖
    rows = [r[0] for r in conn.execute("SELECT DISTINCT module_id FROM api_contracts")]
    n = 0
    for mid in rows:
        if not mid:
            continue
        parent, conf, note = domain_map.lookup(mid)
        conn.execute("INSERT OR REPLACE INTO module_alias(alias_module,parent_module,confidence,note) VALUES(?,?,?,?)",
                     (mid, parent, conf, note))
        n += 1
    conn.commit()
    return n


def _extract_error_codes(req, resp):
    """从 schema 的 enum/const 里找 E-codes；找不到返回空数组。"""
    codes = set()

    def scan(node):
        if isinstance(node, dict):
            v = node.get("const") or node.get("enum")
            if isinstance(v, str) and re.match(r"^[A-Z]{1,3}\d{3,5}$", v):
                codes.add(v)
            elif isinstance(v, list):
                for x in v:
                    if isinstance(x, str) and re.match(r"^[A-Z]{1,3}\d{3,5}$", x):
                        codes.add(x)
            for x in node.values():
                scan(x)
        elif isinstance(node, list):
            for x in node:
                scan(x)

    scan(req); scan(resp)
    return json.dumps([{"code": c, "meaning": ""} for c in sorted(codes)], ensure_ascii=False)


# ---------------- B. 方案侧 contract.json 入库 ----------------
def ingest_contract_json(conn, path):
    """解析 S2 产出的 design_vX.contract.json：apis/tables/modules 三段。"""
    data = _read_json(path)
    if not data:
        raise SystemExit("无法解析: " + str(path))
    now = int(time.time())
    n_api = n_tab = n_mod = 0
    for api in data.get("apis", []):
        conn.execute(
            "INSERT OR REPLACE INTO api_contracts"
            "(api_id,kind,method,path,module_id,request_schema,response_schema,error_codes,"
            "design_ref,source_manifest,status,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)",
            (api["api_id"], api.get("kind", "command"), api.get("method"), api.get("path"),
             api.get("module_id"),
             json.dumps(api.get("request_schema"), ensure_ascii=False),
             json.dumps(api.get("response_schema"), ensure_ascii=False),
             json.dumps(api.get("error_codes", []), ensure_ascii=False),
             api.get("design_ref"), str(path), "draft", now))
        n_api += 1
    for t in data.get("tables", []):
        for col in t.get("columns", []):
            conn.execute(
                "INSERT OR IGNORE INTO data_models(table_name,column_name,data_type,nullable,default_val,comment,design_ref)"
                " VALUES(?,?,?,?,?,?,?)",
                (t["table_name"], col.get("name"), col.get("type"), int(col.get("nullable", 1)),
                 col.get("default"), col.get("comment"), t.get("design_ref")))
            n_tab += 1
    for mo in data.get("modules", []):
        conn.execute(
            "INSERT OR REPLACE INTO modules(module_id,name,responsibility,owner,design_ref,status)"
            " VALUES(?,?,?,?,?,?)",
            (mo["module_id"], mo.get("name"), mo.get("responsibility"), mo.get("owner"),
             mo.get("design_ref"), mo.get("status", "planned")))
        n_mod += 1
    conn.commit()
    return {"apis": n_api, "table_columns": n_tab, "modules": n_mod}


# ---------------- C. 模块导入（从 520 system_map）----------------
def import_modules(conn):
    data = _read_json(SYSTEM_MAP)
    if not data:
        raise SystemExit("找不到 520 system_map: " + str(SYSTEM_MAP))
    now_ref = "520-系统理解地图-system_map.json"
    n = 0
    for mo in data.get("modules", []):
        conn.execute(
            "INSERT OR REPLACE INTO modules(module_id,name,responsibility,owner,design_ref,status)"
            " VALUES(?,?,?,?,?,?)",
            (mo["id"], mo.get("name"), mo.get("responsibility") or mo.get("external_io"),
             None, now_ref, "planned"))
        for dep in mo.get("depends_on", []) or []:
            conn.execute("INSERT OR IGNORE INTO module_deps(from_module,to_module,dep_type,detail) VALUES(?,?,?,?)",
                         (mo["id"], dep, "call", "520 depends_on"))
        n += 1
    # data_flow 也记入 module_deps（event 类型）
    for flow in data.get("data_flow", []) or []:
        m = re.match(r"^(M\d+)\s*→\s*(M\d+)\s*[:：]?\s*(.*)$", flow)
        if m:
            conn.execute("INSERT OR IGNORE INTO module_deps(from_module,to_module,dep_type,detail) VALUES(?,?,?,?)",
                         (m.group(1), m.group(2), "event", m.group(3)[:200]))
    conn.commit()
    return {"modules": n}


def link_design_ref(conn, min_score=0.5, limit=0):
    """回指（事实/推断分层版）。

    符合项目纪律：design_ref 只放**准确溯源**（manifest 在方案目录内，100%可查）；
    自动匹配到的方案正文文档放到 design_hint，并降级标注，供人工核——
    不把推断冒充精确依据（上次乱搜正文导致错配，已纠正）。
    """
    import re as _re

    docs = [d["path"] for d in conn.execute(
        "SELECT DISTINCT f.path FROM files f WHERE f.doc_type='top_solution'").fetchall()]

    def biz_terms(api_id):
        segs = api_id.split(".")
        toks = []
        for s in segs:
            if s in ("rule", "query", "command") or s.endswith("Draft"):
                continue
            parts = _re.findall(r"[A-Za-z][a-z]+|[A-Z]+(?![a-z])", s) or [s]
            toks.extend(p.lower() for p in parts)
        return [t for t in dict.fromkeys(toks) if len(t) > 4]  # 只留较长业务词，减少误配

    TERM_CN = {
        "concession": "让步", "tolerance": "公差", "subcontract": "委外", "costallocation": "成本",
        "countvariance": "盘点", "approvaldelegation": "授权", "wagesharing": "工资",
        "sampling": "抽样", "equivalence": "等效", "production": "生产", "engineering": "工程",
        "inventory": "库存", "formula": "配方", "quality": "质量", "credit": "信用",
        "demand": "需求", "delivery": "交付", "return": "退货", "schedule": "排程",
        "material": "物料", "order": "订单", "knowledge": "知识",
    }

    rows = conn.execute("SELECT api_id, source_manifest FROM api_contracts").fetchall()
    if limit:
        rows = rows[:limit]
    hinted = 0
    for r in rows:
        terms = biz_terms(r["api_id"])
        cn = [TERM_CN[t] for t in terms if t in TERM_CN]
        cands = []
        for t in terms + cn:
            for p in docs:
                if t and t.lower() in p.split("/")[-1].lower():
                    cands.append(p)
        cands = sorted(set(cands), key=lambda p: (0 if "契约" in p else 1, len(p)))
        hint, score, method = None, 0.0, "manifest_exact"
        if cands:
            hint = cands[0]
            score = round(min(1.0, 0.5 + 0.1 * len(terms)), 2)
            method = "filename_hint"
            hinted += 1
        # design_ref 始终是 manifest（准确）；hint 是推断
        conn.execute(
            "UPDATE api_contracts SET design_ref=?, design_hint=?, link_method=?, link_score=? WHERE api_id=?",
            (r["source_manifest"], hint, method, score, r["api_id"]))
    conn.commit()
    return {"manifest_exact": len(rows) - hinted, "with_hint": hinted, "total": len(rows)}


def cmd_status(conn):
    for label, sql in [
        ("modules", "SELECT COUNT(*) n FROM modules"),
        ("module_deps", "SELECT COUNT(*) n FROM module_deps"),
        ("data_models", "SELECT COUNT(DISTINCT table_name) t, COUNT(*) c FROM data_models"),
        ("code_symbols", "SELECT COUNT(*) n FROM code_symbols"),
        ("dev_tasks", "SELECT status, COUNT(*) n FROM dev_tasks GROUP BY status"),
        ("module_alias", "SELECT confidence, COUNT(*) n FROM module_alias GROUP BY confidence"),
    ]:
        print(f"[{label}]")
        for r in conn.execute(sql):
            print("  ", dict(r))


def main():
    ap = argparse.ArgumentParser(description="契约/模块入库")
    sub = ap.add_subparsers(dest="cmd", required=True)
    pm = sub.add_parser("manifests"); pm.add_argument("--limit", type=int, default=0)
    pc = sub.add_parser("contract"); pc.add_argument("file")
    sub.add_parser("modules")
    sub.add_parser("aliases")
    pl=sub.add_parser("linkref"); pl.add_argument("--limit",type=int,default=0)
    sub.add_parser("status")
    args = ap.parse_args()
    conn = db.connect(); db.init_schema(conn)

    if args.cmd == "manifests":
        s = ingest_manifests(conn, args.limit); print("manifest 入库:", s)
    elif args.cmd == "contract":
        print("contract.json 入库:", ingest_contract_json(conn, args.file))
    elif args.cmd == "modules":
        print("模块导入:", import_modules(conn))
    elif args.cmd == "aliases":
        print("别名映射:", build_alias_map(conn), "条")
    elif args.cmd == "linkref":
        print("设计回指:", link_design_ref(conn, limit=args.limit))
    cmd_status(conn)


if __name__ == "__main__":
    main()

# -*- coding: utf-8 -*-
"""代码符号扫描 + 调用图 + 开发任务生成。

- symbols：用 Python ast 扫脚本，写 code_symbols / code_calls（8脚本建基线；
  非 Python 或无 ast 时降级用正则，标注 parser 类型）。
- tasks：基于 modules + api_contracts 生成 dev_tasks，
  **强制每条带 design_ref 与可测 acceptance_criteria，缺任一不建**（用户硬规则）。

用法：
  python3 dev.py symbols [--root DIR] [--limit N]
  python3 dev.py tasks [--module M01] [--limit N]
  python3 dev.py impact <symbol_name_or_api_id>   # 影响面分析
  python3 dev.py status
"""
import argparse
import ast
import hashlib
import json
import os
import re
import time
from pathlib import Path

import config
import db

DEFAULT_SCRIPT_ROOT = config.OLD_MES_DIR / "MES客户端解析" / "脚本"


def _sid(file_path, name):
    return hashlib.sha256(f"{file_path}::{name}".encode("utf-8")).hexdigest()[:20]


def scan_py_file(conn, path, module_id=None):
    rel = os.path.relpath(str(path), str(config.DOCS_SYSTEM))
    try:
        src = Path(path).read_text(encoding="utf-8", errors="ignore")
        tree = ast.parse(src)
    except Exception:
        return _scan_regex(conn, path, rel, module_id)

    syms = {}          # name -> symbol_id
    n_sym = n_call = 0

    def handle(node, parent_name=None):
        nonlocal n_sym
        name = getattr(node, "name", None)
        if not name:
            return None
        stype = "class" if isinstance(node, ast.ClassDef) else "function"
        sig = name
        if isinstance(node, ast.FunctionDef):
            args = [a.arg for a in node.args.args]
            sig = f"{name}({', '.join(args)})"
        doc = ast.get_docstring(node) or ""
        sid = _sid(rel, f"{parent_name+'.' if parent_name else ''}{name}")
        conn.execute(
            "INSERT OR REPLACE INTO code_symbols(symbol_id,file_path,symbol_name,symbol_type,line_start,line_end,signature,docstring,module_id,implements_api)"
            " VALUES(?,?,?,?,?,?,?,?,?,?)",
            (sid, rel, (parent_name + "." if parent_name else "") + name, stype,
             node.lineno, getattr(node, "end_lineno", node.lineno),
             sig[:300], doc[:500], module_id, None))
        n_sym += 1
        syms[name] = sid
        return sid

    top = handle(tree)
    for node in tree.body:
        handle(node)
        if isinstance(node, ast.ClassDef):
            for sub in node.body:
                if isinstance(sub, (ast.FunctionDef, ast.AsyncFunctionDef)):
                    handle(sub, parent_name=node.name)

    # 调用图：函数体内的 ast.Call -> 同文件已知符号
    for node in ast.walk(tree):
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            caller = syms.get(node.name)
            if not caller:
                continue
            for sub in ast.walk(node):
                if isinstance(sub, ast.Call):
                    fn = sub.func
                    callee_name = getattr(fn, "id", None) or getattr(fn, "attr", None)
                    if callee_name and callee_name in syms and syms[callee_name] != caller:
                        conn.execute("INSERT OR IGNORE INTO code_calls(caller_id,callee_id,call_site_line) VALUES(?,?,?)",
                                     (caller, syms[callee_name], getattr(sub, "lineno", 0)))
                        n_call += 1
    return {"symbols": n_sym, "calls": n_call, "parser": "ast"}


def _scan_regex(conn, path, rel, module_id):
    txt = Path(path).read_text(encoding="utf-8", errors="ignore")
    n = 0
    for m in re.finditer(r"^\s*(?:def|class)\s+(\w+)", txt, re.M):
        name = m.group(1)
        line = txt[:m.start()].count("\n") + 1
        sid = _sid(rel, name)
        conn.execute(
            "INSERT OR REPLACE INTO code_symbols(symbol_id,file_path,symbol_name,symbol_type,line_start,line_end,signature,docstring,module_id,implements_api)"
            " VALUES(?,?,?,?,?,?,?,?,?,?)",
            (sid, rel, name, "function", line, line, name, "", module_id, None))
        n += 1
    return {"symbols": n, "calls": 0, "parser": "regex"}


def cmd_symbols(args):
    conn = db.connect(); db.init_schema(conn)
    root = Path(args.root) if args.root else DEFAULT_SCRIPT_ROOT
    files = sorted(root.rglob("*.py")) if root.exists() else []
    if args.limit:
        files = files[:args.limit]
    tot = {"files": 0, "symbols": 0, "calls": 0}
    for f in files:
        if f.name.startswith("_") and f.name.endswith("_dbg.py"):
            pass
        r = scan_py_file(conn, f)
        tot["files"] += 1; tot["symbols"] += r["symbols"]; tot["calls"] += r["calls"]
        print(f"  [{r['parser']}] {r['symbols']:>3}符号 {r['calls']:>3}调用  {os.path.relpath(str(f), str(config.DOCS_SYSTEM))}")
    conn.commit()
    print("扫描完成:", tot)
    conn.close()


def _safe_json(s):
    """入库时 schema 可能被截断，解析失败返回 None。"""
    if not s:
        return None
    try:
        return json.loads(s)
    except Exception:
        return None


def cmd_tasks(args):
    """从契约生成开发任务：每条强制 design_ref + acceptance_criteria。"""
    conn = db.connect(); db.init_schema(conn)
    now = int(time.time())
    where = "WHERE a.design_ref IS NOT NULL AND a.design_ref<>''"
    params = []
    if args.module:
        where += " AND a.module_id=?"
        params.append(args.module)
    rows = conn.execute(
        "SELECT a.api_id, a.kind, a.module_id, a.design_ref, a.request_schema, a.response_schema "
        "FROM api_contracts a " + where + " ORDER BY a.api_id" +
        (" LIMIT ?" if args.limit else ""),
        params + ([args.limit] if args.limit else [])).fetchall()

    created = skipped = 0
    for r in rows:
        api_id = r["api_id"]
        design_ref = r["design_ref"]
        req = _safe_json(r["request_schema"])
        resp = _safe_json(r["response_schema"])
        if not design_ref:
            skipped += 1; continue
        # 生成可测验收标准
        criteria = []
        if req:
            req_fields = [p for p in (req.get("properties") or {})]
            criteria.append(f"请求符合契约 {api_id}.request.schema.json（{len(req_fields)}个顶层字段，additionalProperties=false）")
        if resp:
            criteria.append(f"响应符合契约 {api_id}.response.schema.json")
        if r["kind"] == "command":
            criteria.append("重复提交同 idempotencyKey 不产生重复事实（幂等）")
            criteria.append("返回统一回执（含 unknown/对账语义）")
        else:
            criteria.append("分页/游标与可见性符合契约，不越权返回")
        if not criteria:
            skipped += 1; continue

        task_id = "T-" + hashlib.sha256(api_id.encode()).hexdigest()[:10]
        parent = conn.execute("SELECT parent_module FROM module_alias WHERE alias_module=?",
                              (r["module_id"],)).fetchone()
        biz_module = parent["parent_module"] if parent else r["module_id"]
        conn.execute(
            "INSERT OR REPLACE INTO dev_tasks(task_id,module_id,title,description,acceptance_criteria,design_ref,depends_on,estimate_hours,status,assignee)"
            " VALUES(?,?,?,?,?,?,?,?,?,?)",
            (task_id, biz_module,
             f"[{r['kind']}] {api_id}",
             f"实现契约 {api_id}（原模块 {r['module_id']}）",
             json.dumps(criteria, ensure_ascii=False),
             design_ref, json.dumps([], ensure_ascii=False),
             None, "todo", None))
        created += 1
    conn.commit()
    print(f"任务生成：新建/更新 {created} 条，跳过（无 design_ref 或无验收标准）{skipped} 条")
    for row in conn.execute("SELECT module_id, COUNT(*) n FROM dev_tasks GROUP BY module_id ORDER BY n DESC LIMIT 12"):
        print(f"  {row['module_id']}: {row['n']} 条")
    conn.close()


def cmd_impact(args):
    """影响面分析：给符号名或 api_id，反向找调用者/实现者/关联任务。"""
    conn = db.connect()
    key = args.key
    print(f"=== 影响面：{key} ===")
    apis = conn.execute("SELECT api_id,module_id,design_ref FROM api_contracts WHERE api_id LIKE ?", (f"%{key}%",)).fetchall()
    for a in apis:
        print(f"[契约] {a['api_id']}  模块={a['module_id']}  依据={a['design_ref']}")
        impls = conn.execute("SELECT symbol_id,file_path,symbol_name FROM code_symbols WHERE implements_api=?", (a['api_id'],)).fetchall()
        print(f"  实现符号: {len(impls)}")
        for i in impls:
            print(f"    {i['symbol_name']}  ({i['file_path']})")
        tasks = conn.execute("SELECT task_id,title,status FROM dev_tasks WHERE title LIKE ?", (f"%{a['api_id']}%",)).fetchall()
        for t in tasks:
            print(f"  任务: {t['task_id']} {t['title']} [{t['status']}]")
    syms = conn.execute("SELECT symbol_id,file_path,symbol_name FROM code_symbols WHERE symbol_name LIKE ?", (f"%{key}%",)).fetchall()
    for s in syms:
        print(f"[符号] {s['symbol_name']}  ({s['file_path']})")
        callers = conn.execute("SELECT c.file_path, c.symbol_name FROM code_calls cc JOIN code_symbols c ON c.symbol_id=cc.caller_id WHERE cc.callee_id=?", (s['symbol_id'],)).fetchall()
        callees = conn.execute("SELECT c.file_path, c.symbol_name FROM code_calls cc JOIN code_symbols c ON c.symbol_id=cc.callee_id WHERE cc.caller_id=?", (s['symbol_id'],)).fetchall()
        print(f"  被调用 {len(callers)} 次 / 调用 {len(callees)} 个")
        for c in callers:
            print(f"    ← {c['symbol_name']} ({c['file_path']})")
    if not apis and not syms:
        print("  （未找到匹配的契约或符号）")
    conn.close()


def cmd_status(conn):
    for label, sql in [
        ("code_symbols", "SELECT symbol_type, COUNT(*) n FROM code_symbols GROUP BY symbol_type"),
        ("code_calls", "SELECT COUNT(*) n FROM code_calls"),
        ("dev_tasks", "SELECT module_id, COUNT(*) n FROM dev_tasks GROUP BY module_id ORDER BY n DESC LIMIT 10"),
    ]:
        print(f"[{label}]")
        for r in conn.execute(sql):
            print("  ", dict(r))


def main():
    ap = argparse.ArgumentParser(description="代码符号/任务/影响面")
    sub = ap.add_subparsers(dest="cmd", required=True)
    ps = sub.add_parser("symbols"); ps.add_argument("--root"); ps.add_argument("--limit", type=int, default=0)
    pt = sub.add_parser("tasks"); pt.add_argument("--module"); pt.add_argument("--limit", type=int, default=0)
    pi = sub.add_parser("impact"); pi.add_argument("key")
    sub.add_parser("status")
    args = ap.parse_args()
    if args.cmd == "status":
        conn = db.connect(); cmd_status(conn); conn.close()
    else:
        {"symbols": cmd_symbols, "tasks": cmd_tasks, "impact": cmd_impact}[args.cmd](args)


if __name__ == "__main__":
    main()

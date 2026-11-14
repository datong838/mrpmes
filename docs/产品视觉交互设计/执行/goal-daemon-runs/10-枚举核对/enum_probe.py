#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
enum_probe.py —— 从权威 Schema 源里，把 表.列 的枚举原值抠出来。

为什么要有它：
  model-proposal.json 的 description 里写的是"举例"（如 market_formula/fixed_unit/manual_total），
  而 check_constraints 的表达式是**封闭谓词**——不在 IN (...) 里的值写不进去。
  所以判定"举例还是穷举"，靠的是 CHECK，不是 description。

用法：
  python3 enum_probe.py verify 表.列 [表.列 ...]
  python3 enum_probe.py scan-in <列名>          # 全库扫某列名，列出所有 IN(...) 字面量
  python3 enum_probe.py table 表名               # 列出该表所有列 + CHECK
  python3 enum_probe.py fingerprint             # 源指纹（sha256）

输出：JSON（stdout），不写盘。
"""
import json
import re
import sys
import hashlib
from pathlib import Path

SRC = Path(
    "/Users/ddt/work/projects/aiagent/mrpmes/docs/dbmodule/新MES数据库模型方案/"
    "模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json"
)
# 期望指纹来自同目录核查产物 字符列枚举字面量有限诊断.json 的 modelSource.sha256
EXPECTED_SHA = "46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63"

IN_RE = re.compile(r"(\b[a-z_]+)\s+IN\s*\(([^)]*)\)")
# CHECK 写枚举有两种写法，都要认：
#   ① col IN ('a','b')            —— 一处给全
#   ② (col='a' AND ...) OR (col='b' AND ...) —— 每个分支一个等号
# 只认 ① 会把 ② 的表误判成"源未给全"（实测 customer_quote_line.price_mode
# 的 manual_total 就写在 ② 里，只抓 ① 会漏）。
EQ_RE = re.compile(r"\b([a-z_]+)\s*=\s*'([^']*)'")


def check_literals(expr: str, column: str) -> set:
    lits = set()
    for m in IN_RE.finditer(expr):
        if m.group(1) == column:
            lits |= set(re.findall(r"'([^']*)'", m.group(2)))
    for m in EQ_RE.finditer(expr):
        if m.group(1) == column:
            lits.add(m.group(2))
    return lits


def sha256(p: Path) -> str:
    h = hashlib.sha256()
    with p.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def load():
    with SRC.open(encoding="utf-8") as f:
        return json.load(f)


def checks_for(table: dict, column: str):
    """返回 (含该列的 CHECK 表达式列表, 从这些表达式里取到的字面量集合)"""
    exprs, lits = [], set()
    for cc in table.get("check_constraints") or []:
        e = cc.get("expression") or ""
        cols = cc.get("columns") or []
        if column in cols or re.search(r"\b%s\b" % re.escape(column), e):
            exprs.append({"expression": e, "meaning": cc.get("meaning"),
                          "columns": cols})
            lits |= check_literals(e, column)
    return exprs, sorted(lits)


def desc_literals(desc: str, typ: str) -> list:
    """从 description 里抠形如 a/b/c 的字面量清单（仅在字符串列上做，避免误伤中文说明）"""
    if not desc:
        return []
    if not typ.startswith(("varchar", "text", "char")):
        return []
    # 取"斜杠分隔且全为 ASCII 标识符"的连续片段
    out = []
    for m in re.finditer(r"[A-Za-z][A-Za-z0-9_]*(?:/[A-Za-z][A-Za-z0-9_]*)+", desc):
        out.extend(m.group(0).split("/"))
    return out


def verify(model, ref: str) -> dict:
    tn, cn = ref.split(".", 1)
    table = next((t for t in model["tables"] if t["name"] == tn), None)
    if table is None:
        return {"table": tn, "column": cn, "status": "missing", "reason": "源中无此表"}
    col = next((c for c in table.get("columns") or [] if c["name"] == cn), None)
    if col is None:
        return {
            "table": tn,
            "column": cn,
            "status": "missing",
            "reason": "源中该表无此列",
            "siblings": [
                c["name"]
                for c in table.get("columns") or []
                if cn.split("_")[0] in c["name"]
            ],
        }
    exprs, lits = checks_for(table, cn)
    d = desc_literals(col.get("description") or "", col.get("type") or "")
    status = "verified" if lits else ("partial" if d else "partial")
    return {
        "table": tn,
        "column": cn,
        "type": col.get("type"),
        "default_sql": col.get("default_sql"),
        "nullable": col.get("nullable"),
        "description": col.get("description"),
        "desc_literals": d,
        "check_literals": lits,
        "check_basis": exprs,
        "status": status,
    }


def main():
    cmd = sys.argv[1] if len(sys.argv) > 1 else "fingerprint"
    model = load()

    if cmd == "fingerprint":
        got = sha256(SRC)
        print(json.dumps({
            "path": str(SRC),
            "sha256": got,
            "expected": EXPECTED_SHA,
            "match": got == EXPECTED_SHA,
            "self_declared_sha256": model.get("source_model_sha256"),
            "tables": len(model["tables"]),
        }, ensure_ascii=False, indent=2))
        return

    if cmd == "verify":
        print(json.dumps([verify(model, r) for r in sys.argv[2:]], ensure_ascii=False, indent=2))
        return

    if cmd == "scan-in":
        col = sys.argv[2]
        out = []
        for t in model["tables"]:
            if not any(c["name"] == col for c in t.get("columns") or []):
                continue
            c = next(c for c in t["columns"] if c["name"] == col)
            _, lits = checks_for(t, col)
            out.append({"table": t["name"], "type": c["type"],
                        "default_sql": c["default_sql"],
                        "description": c["description"],
                        "check_literals": lits})
        print(json.dumps(out, ensure_ascii=False, indent=2))
        return

    if cmd == "table":
        t = next((x for x in model["tables"] if x["name"] == sys.argv[2]), None)
        if not t:
            print(json.dumps({"error": "no such table"}, ensure_ascii=False))
            return
        print(json.dumps({
            "name": t["name"], "title": t.get("title"), "grain": t.get("grain"),
            "columns": [{"name": c["name"], "type": c["type"],
                         "default_sql": c["default_sql"],
                         "description": c["description"]} for c in t["columns"]],
            "check_constraints": t.get("check_constraints"),
        }, ensure_ascii=False, indent=2))
        return

    print("未知命令：" + cmd, file=sys.stderr)
    sys.exit(2)


if __name__ == "__main__":
    main()

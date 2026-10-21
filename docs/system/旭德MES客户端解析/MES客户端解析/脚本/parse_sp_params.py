# -*- coding: utf-8 -*-
"""
parse_sp_params.py -- 从导出源码解析全部存储过程的「参数契约」与「写目标表」
输入：MES数据库解析/源码导出/合并_全部源码.sql
输出：源码导出/proc_params.csv, proc_write_targets.csv, 报告文档/MES_存储过程参数契约.md
纯本地只读，不连库。
"""
import os, re, csv
from collections import defaultdict, Counter

SRC = r"D:\MES\MES数据库解析\源码导出\合并_全部源码.sql"
OUT = r"D:\MES\MES数据库解析\源码导出"
RPT = r"D:\MES\MES客户端解析\报告文档"
os.makedirs(RPT, exist_ok=True)

BLOCK = re.compile(r'^--\s+([A-Za-z_]\w*)\.(\w+)\s+\[([A-Z_]+)\]\s*(\S*)\s*$', re.M)


def split_blocks(text):
    ms = list(BLOCK.finditer(text))
    out = []
    for i, m in enumerate(ms):
        s = m.end()
        e = ms[i + 1].start() if i + 1 < len(ms) else len(text)
        out.append((m.group(1), m.group(2), m.group(3), text[s:e]))
    return out


def parse_params(body):
    # 去掉行注释与块注释，避免参数间的 "--中文" 打断解析
    body = re.sub(r'/\*.*?\*/', ' ', body, flags=re.S)
    body = re.sub(r'--[^\n]*', '', body)
    m = re.search(r'CREATE\s+(?:PROCEDURE|PROC)\s+(?:\[?\w+\]?\.)?\[?(\w+)\]?', body, re.I)
    if not m:
        m = re.search(r'CREATE\s+(?:FUNCTION)\s+(?:\[?\w+\]?\.)?\[?(\w+)\]?', body, re.I)
    if not m:
        return None, []
    pos = m.end()
    params = []
    guard = 0
    while guard < 500:
        guard += 1
        mm = re.match(r'\s*,?\s*@(\w+)\s+([A-Za-z_]\w*(?:\s*\([^()]*\))?)', body[pos:])
        if not mm:
            break
        pname, ptype = mm.group(1), re.sub(r'\s+', '', mm.group(2))
        pos += mm.end()
        mo = re.match(r'\s+(OUTPUT|OUT)\b', body[pos:], re.I)
        is_out = False
        if mo:
            is_out = True
            pos += mo.end()
        md = re.match(r'\s*=\s*([^,\n]+)', body[pos:])
        default = None
        if md:
            default = md.group(1).strip()
            pos += md.end()
        params.append({"name": pname, "type": ptype, "output": is_out,
                       "default": default or ""})
    return m.group(1), params


WRITE_PREFIX = ("edit_", "del_", "DB_", "db_", "cacu_", "audit_", "change_", "chang_",
                "clear_", "close_", "now_", "repare")
READ_PREFIX = ("look_", "get_", "pld_")
INS = re.compile(r'\bINSERT\s+INTO\s+\[?(\w+)\]?\.?\[?(\w+)\]?', re.I)
UPD = re.compile(r'\bUPDATE\s+\[?(\w+)\]?\.?\[?(\w+)\]?', re.I)
DEL = re.compile(r'\bDELETE\s+(?:FROM\s+)?\[?(\w+)\]?\.?\[?(\w+)\]?', re.I)
EXEC = re.compile(r'\bEXEC(?:UTE)?\s+\[?(\w+)\]?\.?\[?(\w+)\]?', re.I)


def kind_of(name):
    for p in WRITE_PREFIX:
        if name.startswith(p):
            return "WRITE"
    for p in READ_PREFIX:
        if name.startswith(p):
            return "READ"
    return "OTHER"


def main():
    text = open(SRC, encoding='utf-8', errors='replace').read()
    blocks = split_blocks(text)
    known_tables = set()
    p = r"D:\MES\MES数据库解析\数据导出\tables.csv"
    if os.path.exists(p):
        for r in csv.DictReader(open(p, encoding='utf-8-sig')):
            known_tables.add(r["table_name"].lower())

    rows, wrows = [], []
    for sch, name, typ, body in blocks:
        if typ not in ("SQL_STORED_PROCEDURE", "SQL_SCALAR_FUNCTION", "SQL_INLINE_TABLE_VALUED_FUNCTION",
                       "SQL_TABLE_VALUED_FUNCTION", "SQL_TRIGGER"):
            continue
        pname, params = parse_params(body)
        params = params or []
        if pname is None:
            continue
        # 明确取实际声明名（可能与块头不同大小写）
        decl = pname
        wt = set()
        read_t = set()
        # INSERT INTO / DELETE FROM / UPDATE tbl SET / UPDATE [dbo].[t] SET
        for m in re.finditer(r'\bINSERT\s+INTO\s+((?:\[?\w+\]?\.)?\[?\w+\]?)', body, re.I):
            t = m.group(1).split('.')[-1].strip('[]').lower()
            if t in known_tables:
                wt.add(t)
        for m in re.finditer(r'\bDELETE\s+(?:FROM\s+)?((?:\[?\w+\]?\.)?\[?\w+\]?)', body, re.I):
            t = m.group(1).split('.')[-1].strip('[]').lower()
            if t in known_tables:
                wt.add(t)
        for m in re.finditer(r'\bUPDATE\s+((?:\[?\w+\]?\.)?\[?\w+\]?)\s+SET\b', body, re.I):
            t = m.group(1).split('.')[-1].strip('[]').lower()
            if t in known_tables:
                wt.add(t)
            else:
                # UPDATE 别名 SET ... FROM 表 别名   （别名→真实表）
                alias = t
                seg = body[max(0, m.start() - 1500): m.start() + 3000]
                fm = re.search(r'\bFROM\s+((?:\[?\w+\]?\.)?\[?\w+\]?)\s+' + re.escape(alias) + r'\b',
                               seg, re.I)
                if fm:
                    t2 = fm.group(1).split('.')[-1].strip('[]').lower()
                    if t2 in known_tables:
                        wt.add(t2)
        # 读取目标（FROM/JOIN 的已知表）
        for m in re.finditer(r'\b(?:FROM|JOIN)\s+((?:\[?\w+\]?\.)?\[?\w+\]?)', body, re.I):
            t = m.group(1).split('.')[-1].strip('[]').lower()
            if t in known_tables:
                read_t.add(t)
        # 间接：调用其它写入类过程
        indirect = set()
        for m in re.finditer(r'\bEXEC(?:UTE)?\s+((?:\[?\w+\]?\.)?\[?\w+\]?)', body, re.I):
            t = m.group(1).split('.')[-1].strip('[]')
            if t.lower().startswith(WRITE_PREFIX):
                indirect.add(t)
        k = kind_of(decl) if typ != "SQL_SCALAR_FUNCTION" else "FUNC"
        rows.append({
            "kind": k, "type": typ, "object": decl,
            "n_params": len(params),
            "n_required": sum(1 for x in params if not x["default"]),
            "n_output": sum(1 for x in params if x["output"]),
            "has_default": "Y" if any(x["default"] for x in params) else "N",
            "params": " ; ".join(
                "@%s %s%s%s" % (x["name"], x["type"],
                                " OUTPUT" if x["output"] else "",
                                (" = " + x["default"]) if x["default"] else "")
                for x in params),
        })
        wrows.append({"object": decl, "kind": k, "n_write_tables": len(wt),
                      "write_tables": ";".join(sorted(wt)),
                      "n_read_tables": len(read_t),
                      "n_indirect": len(indirect),
                      "indirect_calls": ";".join(sorted(indirect))})

    rows.sort(key=lambda r: (r["kind"], r["object"].lower()))
    wrows.sort(key=lambda r: (-r["n_write_tables"], r["object"].lower()))
    with open(os.path.join(OUT, "proc_params.csv"), "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys())); w.writeheader(); w.writerows(rows)
    with open(os.path.join(OUT, "proc_write_targets.csv"), "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(wrows[0].keys())); w.writeheader(); w.writerows(wrows)

    kc = Counter(r["kind"] for r in rows)
    tp = Counter(r["type"] for r in rows)
    print("objects:", len(rows), dict(kc))
    print("types:", dict(tp))

    # ---------- 报告 ----------
    L = []
    A = L.append
    A("# MES xd2025 · 存储过程参数契约\n")
    A("> 数据来源：`源码导出\\合并_全部源码.sql`（179 个可编程对象，`sys.sql_modules.definition` 原文）。**纯本地解析，未连库。**\n")
    A("## 一、分类总览\n")
    A("| 类别 | 前缀 | 数量 | 说明 |")
    A("|---|---|--:|---|")
    A("| **写入类** | `edit_` `del_` `DB_` `cacu_` `audit_` `change_` `clear_` `close_` … | **%d** | 改动数据（含结转/结账） |" % kc.get("WRITE", 0))
    A("| **读取类** | `look_` `get_` `pld_` | **%d** | 只查不写 |" % kc.get("READ", 0))
    A("| 其它/工具 | `sp_` 等 | %d | 内部工具过程 |" % kc.get("OTHER", 0))
    A("| 函数 | `fn_*` / `fun_*` | %d | 标量/内联函数 |" % kc.get("FUNC", 0))
    A("")
    A("## 二、写入类（write path）参数契约\n")
    A("| 过程 | 参数数 | 必填 | OUTPUT | 有默认值 | 写入目标表 |")
    A("|---|--:|--:|--:|---|---|")
    wtmap = {r["object"]: r for r in wrows}
    for r in rows:
        if r["kind"] != "WRITE":
            continue
        wt = wtmap.get(r["object"], {}).get("write_tables", "") or "—"
        A("| `%s` | %d | %d | %d | %s | %s |" % (
            r["object"], r["n_params"], r["n_required"], r["n_output"], r["has_default"],
            wt.replace(";", "、")))
    A("")
    A("## 三、读取类（look path）\n")
    A("| 过程 | 参数数 | 必填 | 有默认值 |")
    A("|---|--:|--:|---|")
    for r in rows:
        if r["kind"] != "READ":
            continue
        A("| `%s` | %d | %d | %s |" % (r["object"], r["n_params"], r["n_required"], r["has_default"]))
    A("")
    A("## 四、写入目标最广的过程 Top 20\n")
    A("| 过程 | 写入表数 | 目标表 |")
    A("|---|--:|---|")
    for r in wrows[:20]:
        A("| `%s` | %d | %s |" % (r["object"], r["n_write_tables"], r["write_tables"].replace(";", "、")))
    A("")
    A("---\n")
    A("*生成脚本：`MES数据库解析\\脚本\\` 与本目录 `脚本\\parse_sp_params.py`；原始 CSV：`源码导出\\proc_params.csv`。*")
    with open(os.path.join(RPT, "MES_存储过程参数契约.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(L))
    print("report ->", os.path.join(RPT, "MES_存储过程参数契约.md"))


if __name__ == "__main__":
    main()

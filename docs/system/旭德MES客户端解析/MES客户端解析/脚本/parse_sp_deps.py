# -*- coding: utf-8 -*-
"""
parse_sp_deps.py  --  READ ONLY local text analysis (no DB connection)

Parse D:\\MES\\MES数据库解析\\源码导出\\合并_全部源码.sql and extract, for every
programmable object:
  * which tables / views it touches   (FROM / JOIN / INTO / UPDATE / DELETE / MERGE)
  * which procedures it calls          (EXEC / EXECUTE)

Only names that exist in the exported object catalogue are kept, so CTE
aliases / table variables / derived-table aliases are filtered out
automatically.

Outputs -> D:\\MES\\MES客户端解析\\对齐分析\\
  object_uses_table.csv   (object, object_kind, table_name, table_kind, kinds, hits)
  table_used_by_object.csv(table_name, object_count, objects)
  object_calls_object.csv (caller, callee, hits)
  _parse_summary.txt
"""
import csv, os, re, io
from collections import defaultdict, OrderedDict

DB   = r"D:\MES\MES数据库解析\数据导出"
SRC  = r"D:\MES\MES数据库解析\源码导出\合并_全部源码.sql"
OUT  = r"D:\MES\MES客户端解析\对齐分析"
os.makedirs(OUT, exist_ok=True)


def read_names(path, col):
    out = []
    if not os.path.exists(path):
        return out
    with open(path, encoding="utf-8-sig", newline="") as f:
        for r in csv.DictReader(f):
            v = (r.get(col) or "").strip()
            if v:
                out.append(v)
    return out


tables = read_names(os.path.join(DB, "tables.csv"), "table_name")
procs  = read_names(os.path.join(DB, "procedures.csv"), "proc_name")
views  = read_names(os.path.join(DB, "views.csv"), "view_name")
funcs  = read_names(os.path.join(DB, "functions.csv"), "object_name")

TBL  = {t.lower(): ("table", t) for t in tables}
VW   = {v.lower(): ("view", v) for v in views}
PRC  = {p.lower(): p for p in procs}
FNC  = {f.lower(): f for f in funcs}
ALLOBJ = {}
ALLOBJ.update(TBL)
ALLOBJ.update(VW)

HEAD = re.compile(r"^--\s+([A-Za-z0-9_\.\[\]]+)\s+\[([A-Z_]+)\]")


def norm(name):
    """strip [ ] and schema prefix, lowercase"""
    n = name.replace("[", "").replace("]", "").strip()
    if "." in n:
        n = n.split(".")[-1]
    return n.lower()


# capture the identifier/alias token right after a table-introducing keyword
KW = re.compile(
    r"\b(FROM|JOIN|INTO|UPDATE|DELETE\s+FROM|MERGE)\s+"
    r"([A-Za-z0-9_\[\]\.]+)", re.I)
EXEC = re.compile(r"\b(EXEC|EXECUTE)\s+([A-Za-z0-9_\[\]\.@]+)", re.I)

cur = None          # (kind, name)
blocks = OrderedDict()

lines = open(SRC, encoding="utf-8", errors="replace").read().splitlines()
for ln in lines:
    m = HEAD.match(ln.strip())
    if m:
        full, typ = m.group(1), m.group(2)
        nm = full.split(".")[-1].replace("[", "").replace("]", "")
        kind = ("procedure" if typ == "SQL_STORED_PROCEDURE"
                else "view" if typ == "VIEW"
                else "function" if "FUNCTION" in typ
                else typ.lower())
        cur = (kind, nm)
        blocks[cur] = []
        continue
    if cur:
        blocks[cur].append(ln)

uses = defaultdict(lambda: defaultdict(set))     # obj -> tbl -> {kinds}
calls = defaultdict(lambda: defaultdict(int))    # caller -> callee -> hits
unresolved = defaultdict(set)

for (kind, nm), body in blocks.items():
    text = "\n".join(body)
    for m in KW.finditer(text):
        raw = m.group(2)
        key = norm(raw)
        if key in ALLOBJ:
            uses[nm][ALLOBJ[key][1]].add(m.group(1).upper().replace("  ", " "))
        elif key and not raw.startswith("@"):
            unresolved[nm].add(key)
    for m in EXEC.finditer(text):
        key = norm(m.group(2))
        if key in PRC and key != nm.lower():
            calls[nm][PRC[key]] += 1
        elif key in FNC:
            pass

# ---- write object_uses_table.csv ----
rows = []
for obj in sorted(uses):
    for tbl in sorted(uses[obj]):
        kinds = sorted(uses[obj][tbl])
        rows.append([obj, TBL.get(tbl.lower(), ("?", ""))[0],
                     tbl, ",".join(kinds), len(kinds)])
with open(os.path.join(OUT, "object_uses_table.csv"), "w",
          encoding="utf-8-sig", newline="") as f:
    w = csv.writer(f)
    w.writerow(["object_name", "obj_kind", "table_or_view", "access", "n_kinds"])
    w.writerows(rows)

# ---- write table_used_by_object.csv ----
rev = defaultdict(list)
for obj in uses:
    for tbl in uses[obj]:
        rev[tbl].append(obj)
with open(os.path.join(OUT, "table_used_by_object.csv"), "w",
          encoding="utf-8-sig", newline="") as f:
    w = csv.writer(f)
    w.writerow(["table_name", "object_count", "objects"])
    for tbl in sorted(rev, key=lambda t: (-len(rev[t]), t)):
        w.writerow([tbl, len(rev[tbl]), ";".join(sorted(rev[tbl]))])

# ---- write object_calls_object.csv ----
with open(os.path.join(OUT, "object_calls_object.csv"), "w",
          encoding="utf-8-sig", newline="") as f:
    w = csv.writer(f)
    w.writerow(["caller", "callee", "hits"])
    for c in sorted(calls):
        for t in sorted(calls[c]):
            w.writerow([c, t, calls[c][t]])

# ---- summary ----
s = io.StringIO()
s.write("parse_sp_deps  (READ ONLY local text analysis, NO db connection)\n")
s.write("source = %s\n" % SRC)
s.write("objects parsed = %d  (procedure=%d view=%d other=%d)\n" % (
    len(blocks),
    sum(1 for k, _ in blocks if k == 'procedure'),
    sum(1 for k, _ in blocks if k == 'view'),
    sum(1 for k, _ in blocks if k not in ('procedure', 'view'))))
s.write("objects that touch >=1 known table/view = %d\n" %
        sum(1 for o in uses if uses[o]))
s.write("distinct tables/views referenced  = %d / %d\n" %
        (len(rev), len(tables) + len(views)))
s.write("distinct proc->proc call edges     = %d\n" %
        sum(len(v) for v in calls.values()))
s.write("\n-- tables/views NOT referenced by any stored object (top 60) --\n")
allref = set(rev)
for t in tables + views:
    if t not in allref:
        s.write("   %s\n" % t)
open(os.path.join(OUT, "_parse_summary.txt"), "w", encoding="utf-8").write(s.getvalue())
print(s.getvalue())

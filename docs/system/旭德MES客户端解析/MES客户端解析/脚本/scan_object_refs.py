# -*- coding: utf-8 -*-
"""
scan_object_refs.py  --  READ ONLY static analysis
Scan XDAPP.exe for references to SQL Server objects (tables / procedures /
views / functions) to build the "client -> DB object" bridge of the
three-way alignment matrix.

Matching is WHOLE-IDENTIFIER for ASCII (surrounding chars must not be
[A-Za-z0-9_]) to avoid substring false positives like "pubclxx" inside
"pubclxx1".  UTF-16LE counts are kept as secondary evidence only.

Inputs (already exported, read-only):
  D:\\MES\\MES数据库解析\\数据导出\\tables.csv | procedures.csv | views.csv | functions.csv
  E:\\MES\\XDAPP.exe                     (read only)
Output: D:\\MES\\MES客户端解析\\对齐分析\\client_object_refs.csv
        D:\\MES\\MES客户端解析\\对齐分析\\_scan_summary.txt
"""
import csv, os, re, io

DB   = r"D:\MES\MES数据库解析\数据导出"
OUT  = r"D:\MES\MES客户端解析\对齐分析"
EXE  = r"E:\MES\XDAPP.exe"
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

data = open(EXE, "rb").read()
low = data.lower()


def strict_ascii(name):
    """whole-identifier, case-insensitive, binary match"""
    nb = name.lower().encode("ascii", "ignore")
    if not nb:
        return 0
    pat = re.compile(rb"(?<![a-z0-9_])" + re.escape(nb) + rb"(?![a-z0-9_])")
    return sum(1 for _ in pat.finditer(low))


def loose_utf16(name):
    nb = name.lower().encode("utf-16le", "ignore")
    if not nb:
        return 0
    return low.count(nb)


# decode whole image as UTF-16LE once, then whole-identifier match -> strict utf16
text16 = data.decode("utf-16le", "ignore").lower()


def strict_utf16(name):
    nm = name.lower()
    pat = re.compile(r"(?<![a-z0-9_])" + re.escape(nm) + r"(?![a-z0-9_])")
    return sum(1 for _ in pat.finditer(text16))


rows = []
for kind, names in (("table", tables), ("procedure", procs),
                    ("view", views), ("function", funcs)):
    for n in names:
        a = strict_ascii(n)
        u = strict_utf16(n)
        rows.append([kind, n, a, u, a + u])

rows.sort(key=lambda r: (-r[4], r[0], r[1]))
with open(os.path.join(OUT, "client_object_refs.csv"), "w",
          encoding="utf-8-sig", newline="") as f:
    w = csv.writer(f)
    w.writerow(["kind", "object_name", "ascii_strict", "utf16_strict", "total"])
    w.writerows(rows)

s = io.StringIO()
s.write("scan_object_refs  (READ ONLY static analysis of XDAPP.exe)\n")
s.write("matching = whole-identifier ASCII + loose UTF-16LE\n")
s.write("exe bytes   = %d (%.1f MB)\n\n" % (len(data), len(data) / 1048576.0))
for k in ("table", "procedure", "view", "function"):
    tot = sum(1 for r in rows if r[0] == k)
    hit = sum(1 for r in rows if r[0] == k and r[4] > 0)
    s.write("%-10s total=%-4d in_client=%d\n" % (k, tot, hit))

s.write("\n===== PROCEDURES referenced by the client (%d) =====\n" %
        sum(1 for r in rows if r[0] == 'procedure' and r[4] > 0))
for r in rows:
    if r[0] == 'procedure' and r[4] > 0:
        s.write("  %-34s ascii=%-4d utf16=%d\n" % (r[1], r[2], r[3]))

s.write("\n===== VIEWS referenced by the client =====\n")
for r in rows:
    if r[0] == 'view' and r[4] > 0:
        s.write("  %-34s ascii=%-4d utf16=%d\n" % (r[1], r[2], r[3]))

s.write("\n===== TABLES referenced by the client (top 60 by hits) =====\n")
n = 0
for r in rows:
    if r[0] == 'table' and r[4] > 0:
        s.write("  %-30s ascii=%-4d utf16=%d\n" % (r[1], r[2], r[3]))
        n += 1
        if n >= 60:
            break

s.write("\n===== NOT referenced by the client =====\n")
missing_t = [r[1] for r in rows if r[0] == 'table' and r[4] == 0]
missing_p = [r[1] for r in rows if r[0] == 'procedure' and r[4] == 0]
s.write("tables(%d): %s\n" % (len(missing_t), ", ".join(missing_t)))
s.write("procedures(%d): %s\n" % (len(missing_p), ", ".join(missing_p)))

open(os.path.join(OUT, "_scan_summary.txt"), "w", encoding="utf-8").write(s.getvalue())
print(s.getvalue())

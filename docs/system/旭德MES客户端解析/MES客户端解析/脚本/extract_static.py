# -*- coding: utf-8 -*-
"""
extract_static.py -- 从 MES 客户端 XDAPP.exe 中静态提取（离线、零风险）
  1) Delphi 窗体/类名  (Tfrm*, T*Form, ...)  -> 功能窗体清单
  2) 内嵌 SQL 语句      (select/insert/update/delete/exec)
  3) 中文标题/提示串     (GBK 解码)
  4) URL / 端点 / 路径特征
  5) 依赖组件名
只读文件，不运行程序，不连接数据库。
"""
import re, os, sys, csv

SRC = r"E:\MES\XDAPP.exe"
OUT = r"D:\MES\MES客户端解析\静态提取"
os.makedirs(OUT, exist_ok=True)

data = open(SRC, "rb").read()
print("file size =", len(data))

# ---------- 1. ASCII strings ----------
asc = re.findall(rb"[\x20-\x7e]{4,}", data)
asc = [b.decode("latin-1") for b in asc]
print("ascii strings =", len(asc))

# ---------- 2. Chinese strings ----------
# Delphi 2009+ stores strings as UTF-16LE.  Extract BMP CJK runs first,
# then fall back to GBK runs for any legacy resources.
u16_runs = re.findall(rb"(?:[\x00-\xff][\x30-\x9f]|[\x00-\xff][\x00-\x2f]){2,}", data)
cn = set()
for b in u16_runs:
    if len(b) % 2:
        b = b[:-1]
    try:
        s = b.decode("utf-16le")
    except Exception:
        continue
    if len(s) >= 2 and any('\u4e00' <= c <= '\u9fff' for c in s):
        cn.add(s)

gbk = re.findall(rb"(?:[\x81-\xfe][\x40-\x7e\x80-\xfe])+", data)
for b in gbk:
    try:
        s = b.decode("gbk")
    except Exception:
        continue
    if len(s) >= 2 and any('\u4e00' <= c <= '\u9fff' for c in s):
        cn.add(s)
cn = sorted(cn)
print("chinese strings (utf16+gbk, uniq) =", len(cn))

# ---------- 3. form / class names ----------
form_re = re.compile(r"^(T(?:frm|Frm|Form|Form|Dlg|Dlg|dlg|FRM)[A-Za-z0-9_]{2,40})$")
classes = re.findall(r"\bT[A-Za-z][A-Za-z0-9_]{2,39}\b", " ".join(asc))
forms = set()
for c in classes:
    if re.match(r"^T(?:frm|Frm|FRM|Form|Dlg|dlg)", c):
        forms.add(c)
# also catch DFM-stored form class names
for c in set(classes):
    pass

# ---------- 4. embedded SQL ----------
sql_kw = re.compile(
    r"((?:select|insert\s+into|update|delete\s+from|exec(?:ute)?)\s+.{8,400}?)"
    r"(?=(?:select|insert\s+into|update|delete\s+from|exec(?:ute)?)\s|$)",
    re.I)
# join ascii with a separator so statements spanning aren't merged weirdly
blob = " ".join(asc)
sql_hits = re.findall(r"(?:select|insert into|update|delete from|exec)\s[^;]{5,400}", blob, re.I)
sql_hits = [s.strip() for s in sql_hits if re.search(r"\b(from|into|set|where|values)\b", s, re.I)]

# ---------- 5. urls / endpoints ----------
url_hits = set()
for s in asc + cn:
    for m in re.findall(r"(?:https?://[^\s\"'<>]{4,200})", s):
        url_hits.add(m)
    for m in re.findall(r"(?:/\w+/\w+\.do\??)", s):
        url_hits.add(m)
    for m in re.findall(r"\b\d{1,3}(?:\.\d{1,3}){3}(?::\d{1,5})?", s):
        url_hits.add(m)

# ---------- write ----------
def wcsv(name, header, rows):
    with open(os.path.join(OUT, name), "w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f)
        w.writerow(header)
        for r in rows:
            w.writerow(r if isinstance(r, (list, tuple)) else [r])

wcsv("form_classes.csv", ["form_class"], sorted(forms))
wcsv("embedded_sql.csv", ["sql"], sql_hits)
wcsv("chinese_strings.csv", ["text"], cn)
wcsv("urls_endpoints.csv", ["value"], sorted(url_hits))
open(os.path.join(OUT, "all_ascii_strings.txt"), "w", encoding="utf-8").write("\n".join(asc))

print("forms =", len(forms))
print("sql_hits =", len(sql_hits))
print("cn strings(uniq) =", len(set(cn)))
print("urls =", len(url_hits))

# -*- coding: utf-8 -*-
"""
build_data_dictionary.py
把 D:\\MES\\MES数据库解析\\数据导出\\*.csv 组装成一份可搜索的 HTML 数据字典：
  D:\\MES\\MES数据库解析\\报告文档\\MES_数据字典_xd2025.html
纯本地处理，不连数据库。
"""
import csv, os, json, html
from collections import defaultdict

SRC = r"D:\MES\MES数据库解析\数据导出"
OUT_HTML = r"D:\MES\MES数据库解析\报告文档\MES_数据字典_xd2025.html"

def load(name):
    p = os.path.join(SRC, name + ".csv")
    if not os.path.exists(p):
        return []
    with open(p, "r", encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))

tables   = load("tables")
columns  = load("columns")
pks      = load("primary_keys")
fks      = load("foreign_keys")
fkactions= load("foreign_key_actions")
indexes  = load("indexes")
idxcols  = load("index_columns")
usages   = load("index_usage")
props    = load("extended_properties")
views    = load("views")
procs    = load("procedures")

def key(schema, table):
    return (schema or "").strip().lower() + "." + (table or "").strip().lower()

# ---- 扩展属性（中文说明）----
col_desc = {}      # (schema,table,column) -> desc
tab_desc = {}      # (schema,table) -> desc
for r in props:
    sk, tk = r["schema_name"].strip().lower(), r["table_name"].strip().lower()
    cn = (r.get("column_name") or "").strip()
    if cn:
        col_desc[(sk, tk, cn.lower())] = r["property_value"]
    else:
        tab_desc[(sk, tk)] = r["property_value"]

# ---- 索引列 ----
idxc = defaultdict(list)
for r in idxcols:
    k = (r["schema_name"].lower(), r["table_name"].lower(), r["index_name"])
    idxc[k].append(r)

usage_map = {}
for r in usages:
    usage_map[(r["schema_name"].lower(), r["table_name"].lower(), r["index_name"])] = r

idx_map = defaultdict(list)
for r in indexes:
    idx_map[(r["schema_name"].lower(), r["table_name"].lower())].append(r)

pk_map = defaultdict(list)
for r in pks:
    pk_map[(r["schema_name"].lower(), r["table_name"].lower())].append(r)

fk_out = defaultdict(list)
for r in fks:
    pt = r["parent_table"].split(".")
    fk_out[(pt[0].lower(), pt[1].lower())].append(r)

fka_map = {}
for r in fkactions:
    fka_map[r["fk_name"]] = r

# 反向外键（谁引用了我）
fk_in = defaultdict(list)
for r in fks:
    rt = r["ref_table"].split(".")
    fk_in[(rt[0].lower(), rt[1].lower())].append(r)

cols_by_tab = defaultdict(list)
for r in columns:
    cols_by_tab[(r["schema_name"].lower(), r["table_name"].lower())].append(r)

def fmt_type(c):
    t = c["data_type"].lower()
    if t in ("varchar", "char", "varbinary", "binary"):
        n = int(c["max_length"])
        return "%s(%s)" % (t, "max" if n == -1 else n)
    if t in ("nvarchar", "nchar"):
        n = int(c["max_length"])
        return "%s(%s)" % (t, "max" if n == -1 else n // 2)
    if t in ("decimal", "numeric"):
        return "%s(%s,%s)" % (t, c["precision"], c["scale"])
    if t in ("float", "real") and c["precision"]:
        return "%s(%s)" % (t, c["precision"])
    return t

def esc(s):
    return html.escape(str(s if s is not None else ""))

# ---------- 构建每张表的详情 HTML ----------
rows_html = []
total_cols = len(columns)
total_idx = len(indexes)

for t in sorted(tables, key=lambda x: -int(x["row_count"] or 0)):
    sk, tk = t["schema_name"].lower(), t["table_name"].lower()
    k = (sk, tk)
    cs = cols_by_tab.get(k, [])
    pklist = sorted(pk_map.get(k, []), key=lambda r: r["key_ordinal"])
    pkcols = {r["column_name"].lower() for r in pklist}
    iset = idx_map.get(k, [])
    flist = fk_out.get(k, [])
    fin = fk_in.get(k, [])
    tdesc = tab_desc.get(k, "")

    # 字段表
    trs = []
    for c in sorted(cs, key=lambda x: int(x["column_id"])):
        cn = c["column_name"]
        desc = col_desc.get((sk, tk, cn.lower()), "")
        flags = []
        if cn.lower() in pkcols:
            flags.append('<span class="tag pk">PK</span>')
        if c["is_identity"].strip().lower() == "true":
            flags.append('<span class="tag ident">自增</span>')
        if c["is_nullable"].strip().lower() == "true":
            flags.append('<span class="tag null">NULL</span>')
        else:
            flags.append('<span class="tag notnull">NOT NULL</span>')
        if c["has_default"].strip():
            flags.append('<span class="tag def">默认</span>')
        trs.append(
            "<tr><td class='num'>%s</td><td class='cn'>%s</td><td class='ty'>%s</td>"
            "<td class='fl'>%s</td><td class='ds'>%s</td></tr>"
            % (esc(c["column_id"]), esc(cn), esc(fmt_type(c)), " ".join(flags), esc(desc))
        )

    # 索引
    idx_trs = []
    for ix in sorted(iset, key=lambda x: (0 if x["is_primary_key"].strip().lower() == "true" else 1, x["index_name"])):
        icols = idxc.get((sk, tk, ix["index_name"]), [])
        icols = sorted(icols, key=lambda x: (x["is_included_column"].strip().lower() == "true", int(x["key_ordinal"] or 0)))
        parts = []
        for ic in icols:
            suffix = " ↓" if ic["is_descending_key"].strip().lower() == "true" else ""
            inc = " (包含)" if ic["is_included_column"].strip().lower() == "true" else ""
            parts.append(esc(ic["column_name"]) + suffix + inc)
        u = usage_map.get((sk, tk, ix["index_name"]))
        u_txt = ""
        if u:
            seeks = int(u["user_seeks"] or 0); scans = int(u["user_scans"] or 0); lookups = int(u["user_lookups"] or 0)
            u_txt = "查%s/扫%s/查键%s" % (seeks, scans, lookups)
        kind = ix["type_desc"]
        if ix["is_primary_key"].strip().lower() == "true":
            kind += " · 主键"
        elif ix["is_unique_constraint"].strip().lower() == "true":
            kind += " · 唯一约束"
        elif ix["is_unique"].strip().lower() == "true":
            kind += " · 唯一"
        idx_trs.append(
            "<tr><td class='cn'>%s</td><td class='ty'>%s</td><td class='ds'>%s</td><td class='num'>%s</td></tr>"
            % (esc(ix["index_name"]), esc(kind), " , ".join(parts), esc(u_txt))
        )

    # 外键（出）
    fk_trs = []
    for f in sorted(flist, key=lambda x: x["fk_name"]):
        act = fka_map.get(f["fk_name"], {})
        rule = ""
        if act:
            d = act.get("on_delete", ""); uu = act.get("on_update", "")
            if d and d != "NO_ACTION":
                rule += "删除:" + d + " "
            if uu and uu != "NO_ACTION":
                rule += "更新:" + uu
        fk_trs.append(
            "<tr><td class='cn'>%s</td><td class='ty'>%s</td><td class='ty'>%s</td><td class='ds'>%s</td></tr>"
            % (esc(f["fk_name"]), esc(f["parent_column"]), esc(f["ref_table"] + "." + f["ref_column"]), esc(rule))
        )

    # 外键（入）
    fin_trs = []
    for f in sorted(fin, key=lambda x: x["fk_name"]):
        fin_trs.append(
            "<tr><td class='cn'>%s</td><td class='ty'>%s.%s</td><td class='ds'>%s</td></tr>"
            % (esc(f["fk_name"]), esc(f["parent_table"]), esc(f["parent_column"]), "被引用")
        )

    sec = []
    sec.append('<details class="tbl" data-name="%s" id="t_%s">' % (esc(t["table_name"]), esc(t["table_name"])))
    sec.append('<summary><span class="tname">%s.%s</span>' % (esc(t["schema_name"]), esc(t["table_name"])))
    if tdesc:
        sec.append('<span class="tdesc">%s</span>' % esc(tdesc))
    sec.append('<span class="meta">%s 行 · %s MB · %d 字段 · %d 索引 · %d 外键</span>'
               % (esc(t["row_count"]), esc(t["size_mb"]), len(cs), len(iset), len(flist)))
    sec.append('</summary>')
    sec.append('<div class="body">')
    sec.append('<div class="meta2">创建 %s ｜ 最后修改 %s ｜ object_id %s</div>'
               % (esc(t["create_date"]), esc(t["modify_date"]), esc(t["object_id"])))
    sec.append('<h4>字段（%d）</h4>' % len(cs))
    sec.append('<table class="grid"><thead><tr><th>#</th><th>字段名</th><th>类型</th><th>约束</th><th>说明</th></tr></thead><tbody>')
    sec.extend(trs)
    sec.append('</tbody></table>')
    if idx_trs:
        sec.append('<h4>索引（%d）</h4>' % len(idx_trs))
        sec.append('<table class="grid"><thead><tr><th>索引名</th><th>类型</th><th>列</th><th>使用(查/扫/查键)</th></tr></thead><tbody>')
        sec.extend(idx_trs)
        sec.append('</tbody></table>')
    else:
        sec.append('<h4>索引</h4><p class="warn">⚠ 无任何索引（堆表，无主键）</p>')
    if fk_trs:
        sec.append('<h4>外键（本表 → 其它表）</h4>')
        sec.append('<table class="grid"><thead><tr><th>约束名</th><th>本表列</th><th>引用</th><th>级联</th></tr></thead><tbody>')
        sec.extend(fk_trs)
        sec.append('</tbody></table>')
    if fin_trs:
        sec.append('<h4>被引用（其它表 → 本表）</h4>')
        sec.append('<table class="grid"><thead><tr><th>约束名</th><th>来源</th><th></th></tr></thead><tbody>')
        sec.extend(fin_trs)
        sec.append('</tbody></table>')
    sec.append('</div></details>')
    rows_html.append("\n".join(sec))

# ---------- 概览 ----------
n_tables = len(tables)
n_nopk = sum(1 for t in tables if (t["schema_name"].lower(), t["table_name"].lower()) not in pk_map)
n_noidx = sum(1 for t in tables if not idx_map.get((t["schema_name"].lower(), t["table_name"].lower())))
total_rows = sum(int(t["row_count"] or 0) for t in tables)
total_mb = sum(float(t["size_mb"] or 0) for t in tables)
nc = sum(1 for r in indexes if r["type_desc"] == "NONCLUSTERED")
cl = sum(1 for r in indexes if r["type_desc"] == "CLUSTERED")

overview = """
<div class="cards">
  <div class="card"><div class="k">表</div><div class="v">%d</div></div>
  <div class="card"><div class="k">字段</div><div class="v">%d</div></div>
  <div class="card"><div class="k">索引</div><div class="v">%d<span class="sub">（聚集 %d / 非聚集 %d）</span></div></div>
  <div class="card"><div class="k">外键</div><div class="v">%d</div></div>
  <div class="card"><div class="k">视图 / 存储过程</div><div class="v">%d / %d</div></div>
  <div class="card"><div class="k">总行数 / 数据量</div><div class="v">%s<span class="sub"> 约 %.0f MB</span></div></div>
  <div class="card warnc"><div class="k">无主键的表</div><div class="v">%d</div></div>
  <div class="card warnc"><div class="k">无任何索引的表</div><div class="v">%d</div></div>
  <div class="card"><div class="k">中文列说明(MS_Description)</div><div class="v">%d</div></div>
</div>
""" % (n_tables, total_cols, len(indexes), cl, nc, len(fks), len(views), len(procs),
       "{:,}".format(total_rows), total_mb, n_nopk, n_noidx, len(col_desc))

views_list = "、".join(sorted(v["view_name"] for v in views))

HTML_TPL = """<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8">
<title>MES 数据字典 · xd2025</title>
<style>
:root{--bg:#f5f6f8;--panel:#fff;--line:#e3e6ea;--txt:#1f2328;--dim:#6b7280;--accent:#0b66c3;--warn:#b45309}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--txt);font:14px/1.6 "Microsoft YaHei","Segoe UI",Arial,sans-serif}
header{background:#fff;border-bottom:1px solid var(--line);padding:18px 24px;position:sticky;top:0;z-index:10}
h1{margin:0 0 4px;font-size:20px}
.sub{color:var(--dim);font-size:12px}
.searchbar{margin-top:12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
input[type=search]{flex:1;min-width:260px;padding:9px 12px;border:1px solid var(--line);border-radius:8px;font-size:14px}
button{padding:9px 14px;border:1px solid var(--line);background:#fff;border-radius:8px;cursor:pointer;font-size:13px}
button:hover{border-color:var(--accent);color:var(--accent)}
main{padding:18px 24px 60px;max-width:1400px;margin:0 auto}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;margin-bottom:20px}
.card{background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:12px 14px}
.card.warnc{border-color:#f5d5a8;background:#fffaf2}
.card .k{color:var(--dim);font-size:12px}
.card .v{font-size:20px;font-weight:600;margin-top:2px}
.card .sub{font-size:11px;color:var(--dim);margin-left:6px;font-weight:400}
details.tbl{background:var(--panel);border:1px solid var(--line);border-radius:10px;margin-bottom:10px;overflow:hidden}
details.tbl>summary{cursor:pointer;padding:11px 14px;display:flex;gap:12px;align-items:baseline;flex-wrap:wrap;list-style:none}
details.tbl>summary::-webkit-details-marker{display:none}
details.tbl>summary:before{content:"▸";color:var(--accent);margin-right:2px}
details.tbl[open]>summary:before{content:"▾"}
.tname{font-weight:600;font-family:Consolas,monospace;color:var(--accent)}
.tdesc{color:#0a7d4d;font-size:12px}
.meta{color:var(--dim);font-size:12px;margin-left:auto}
.body{padding:4px 14px 16px;border-top:1px solid var(--line)}
.meta2{color:var(--dim);font-size:12px;margin:10px 0}
h4{margin:16px 0 6px;font-size:13px;color:#374151;border-left:3px solid var(--accent);padding-left:8px}
table.grid{width:100%;border-collapse:collapse;font-size:13px}
table.grid th{background:#f0f2f5;text-align:left;padding:6px 8px;border:1px solid var(--line);font-weight:600;white-space:nowrap}
table.grid td{padding:5px 8px;border:1px solid var(--line);vertical-align:top}
td.cn{font-family:Consolas,monospace}
td.ty{font-family:Consolas,monospace;color:#0b5394}
td.num{text-align:right;color:var(--dim);white-space:nowrap}
td.ds{color:#0a7d4d}
.tag{display:inline-block;padding:0 5px;border-radius:4px;font-size:11px;margin-right:3px;border:1px solid}
.tag.pk{color:#b45309;border-color:#f0c48a;background:#fff7ed}
.tag.ident{color:#0b66c3;border-color:#a9cdf3;background:#eff6ff}
.tag.null{color:#6b7280;border-color:#dfe3e8;background:#f7f8fa}
.tag.notnull{color:#0a7d4d;border-color:#a7ddc4;background:#f0fdf6}
.tag.def{color:#7c3aed;border-color:#d6c4f7;background:#f7f4ff}
.warn{color:var(--warn);font-size:13px}
.hide{display:none}
footer{color:var(--dim);font-size:12px;text-align:center;padding:20px}
</style></head><body>
<header>
  <h1>MES 数据库数据字典 · <code>xd2025</code></h1>
  <div class="sub">121.237.178.165 : 55310 ｜ SQL Server 2008 R2 ｜ 生成 2026-10-08 ｜ 数据来源：sys.* 目录视图（只读）</div>
  <div class="searchbar">
    <input id="q" type="search" placeholder="搜索：表名 / 字段名 / 中文说明（如 khddml、订单、重量）…">
    <button onclick="expandAll(true)">全部展开</button>
    <button onclick="expandAll(false)">全部收起</button>
  </div>
</header>
<main>
  <h3 style="margin:0 0 10px;font-size:15px">库概览</h3>
  __OVERVIEW__
  <p style="color:#6b7280;font-size:13px">视图（__NVIEWS__）：__VIEWLIST__</p>
  <div id="list">
  __ROWS__
  </div>
  <div id="empty" class="hide" style="padding:40px;text-align:center;color:#6b7280">没有匹配的表</div>
</main>
<footer>数据来自 sys.tables / sys.columns / sys.indexes / sys.foreign_keys / sys.extended_properties 等目录视图，未修改任何数据。</footer>
<script>
function expandAll(v){
  document.querySelectorAll('details.tbl').forEach(function(d,in_){
    if(!d.classList.contains('hide')) d.open = v;
  });
}
var q=document.getElementById('q');
q.addEventListener('input',function(){
  var s=q.value.trim().toLowerCase();
  var shown=0;
  document.querySelectorAll('details.tbl').forEach(function(d){
    var hit = !s || d.textContent.toLowerCase().indexOf(s)>=0 || d.dataset.name.toLowerCase().indexOf(s)>=0;
    d.classList.toggle('hide', !hit);
    if(hit){shown++; if(s) d.open=true;}
    else d.open=false;
  });
  document.getElementById('empty').classList.toggle('hide', shown>0);
});
</script>
</body></html>
"""

HTML = (HTML_TPL
        .replace("__OVERVIEW__", overview)
        .replace("__NVIEWS__", str(len(views)))
        .replace("__VIEWLIST__", esc(views_list))
        .replace("__ROWS__", "\n".join(rows_html)))

with open(OUT_HTML, "w", encoding="utf-8") as f:
    f.write(HTML)

print("tables=%d columns=%d indexes=%d fks=%d props=%d nopk=%d noidx=%d" %
      (n_tables, total_cols, len(indexes), len(fks), len(col_desc), n_nopk, n_noidx))
print("-> " + OUT_HTML)

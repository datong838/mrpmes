# -*- coding: utf-8 -*-
"""
build_alignment_html.py  --  READ ONLY local generation (HTML only, no db)

Render D:\\MES\\MES客户端解析\\报告文档\\MES_能力对齐矩阵_xd2025.html
from the alignment CSVs produced by build_alignment.py
"""
import csv, os, json, html, datetime

AL   = r"D:\MES\MES客户端解析\对齐分析"
OUT  = r"D:\MES\MES客户端解析\报告文档\MES_能力对齐矩阵_xd2025.html"
os.makedirs(os.path.dirname(OUT), exist_ok=True)


def rows_of(p):
    if not os.path.exists(p):
        return []
    with open(p, encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


summary = rows_of(os.path.join(AL, "domain_summary.csv"))
objects = rows_of(os.path.join(AL, "domain_objects.csv"))
tables  = rows_of(os.path.join(AL, "table_access_path.csv"))

dom = {}
order = []
for r in summary:
    d = r["domain"]
    order.append(d)
    dom[d] = {
        "name": d, "type": r["type"], "modules": [m for m in r["permission_modules"].split("|") if m],
        "items": int(r["n_permission_items"]),
        "counts": {"table": int(r["n_tables"]), "procedure": int(r["n_procs"]),
                   "view": int(r["n_views"]), "function": int(r["n_functions"])},
        "objs": {"table": [], "procedure": [], "view": [], "function": []},
    }
for r in objects:
    d = r["domain"]
    if d not in dom:
        continue
    dom[d]["objs"][r["kind"]].append({
        "n": r["object"],
        "c": r["via_client"] == "Y",
        "s": int(r["via_sp_count"] or 0),
    })

# table access path stats
path_stats = {}
for r in tables:
    path_stats[r["access_path"]] = path_stats.get(r["access_path"], 0) + 1

DATA = {
    "domains": [dom[d] for d in order],
    "tables": [{"n": r["table"], "d": r["domain"], "s": int(r["sp_count"] or 0),
                "sp": [x for x in r["sp_refs"].split(";") if x],
                "c": r["client_ref"] == "Y", "p": r["access_path"]} for r in tables],
    "stats": {
        "tables": len(tables),
        "procs": sum(d["counts"]["procedure"] for d in dom.values()),
        "views": sum(d["counts"]["view"] for d in dom.values()),
        "funcs": sum(d["counts"]["function"] for d in dom.values()),
        "path": path_stats,
    },
    "generated": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
}

JSON = json.dumps(DATA, ensure_ascii=False, separators=(",", ":"))

HTML = """<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>MES 能力对齐矩阵 · xd2025</title>
<style>
:root{
 --bg:#f5f6f8; --panel:#fff; --ink:#1c1f23; --dim:#616a75; --line:#e3e6ea;
 --accent:#2f6feb; --ok:#1a7f37; --warn:#9a6700; --danger:#b42318;
 --tag:#eef1f5; --tagink:#333a44; --shadow:0 1px 2px rgba(16,24,40,.06),0 1px 3px rgba(16,24,40,.1);
}
@media (prefers-color-scheme:dark){
:root{ --bg:#0f1115; --panel:#171a20; --ink:#e6e8eb; --dim:#9aa4b2; --line:#2a2f38;
 --accent:#6ea8fe; --ok:#3fb950; --warn:#d29922; --danger:#f85149;
 --tag:#22272f; --tagink:#c9d1d9; --shadow:0 1px 2px rgba(0,0,0,.4);}
}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);
 font:14px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI","Microsoft YaHei",sans-serif}
header{position:sticky;top:0;z-index:20;background:var(--panel);border-bottom:1px solid var(--line);
 padding:16px 22px 12px;box-shadow:var(--shadow)}
h1{margin:0 0 2px;font-size:19px;letter-spacing:.2px}
.sub{color:var(--dim);font-size:12px}
.stats{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}
.stat{background:var(--tag);border:1px solid var(--line);border-radius:8px;padding:6px 12px;min-width:96px}
.stat b{display:block;font-size:18px;line-height:1.2}
.stat span{font-size:11px;color:var(--dim)}
.toolbar{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}
input,select{background:var(--panel);color:var(--ink);border:1px solid var(--line);
 border-radius:8px;padding:7px 11px;font-size:13px;outline:none}
input:focus,select:focus{border-color:var(--accent)}
input{flex:1;min-width:220px}
main{padding:18px 22px 60px;max-width:1500px;margin:0 auto}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(430px,1fr));gap:14px}
.card{background:var(--panel);border:1px solid var(--line);border-radius:12px;overflow:hidden;box-shadow:var(--shadow)}
.card.nonbiz{opacity:.72}
.card .head{display:flex;align-items:center;gap:9px;padding:11px 14px;border-bottom:1px solid var(--line);flex-wrap:wrap}
.card h3{margin:0;font-size:15px}
.mods{font-size:11px;color:var(--accent);background:var(--tag);padding:2px 8px;border-radius:20px}
.cc{margin-left:auto;font-size:11px;color:var(--dim);white-space:nowrap}
.card .body{padding:10px 14px 13px}
.grp{display:flex;gap:7px;align-items:flex-start;margin-bottom:7px}
.grp:last-child{margin-bottom:0}
.lbl{flex:0 0 34px;font-size:11px;color:var(--dim);padding-top:3px;text-align:right}
.tags{display:flex;flex-wrap:wrap;gap:5px}
.tag{font:12px/1.5 ui-monospace,SFMono-Regular,Consolas,monospace;background:var(--tag);
 color:var(--tagink);border:1px solid var(--line);border-radius:6px;padding:2px 7px;white-space:nowrap}
.tag.hit{border-color:var(--ok);color:var(--ok)}
.tag.hit::after{content:"●";font-size:8px;margin-left:4px;vertical-align:super}
.tag.sp{border-left:3px solid var(--accent)}
h2.sec{font-size:15px;margin:30px 0 10px;padding-bottom:6px;border-bottom:2px solid var(--line)}
.tblwrap{background:var(--panel);border:1px solid var(--line);border-radius:12px;overflow:auto;box-shadow:var(--shadow)}
table{border-collapse:collapse;width:100%;font-size:12.5px}
th,td{padding:7px 10px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}
th{position:sticky;top:0;background:var(--panel);font-size:11.5px;color:var(--dim);
 font-weight:600;cursor:pointer;user-select:none;white-space:nowrap}
tbody tr:hover{background:var(--tag)}
td.mono{font-family:ui-monospace,Consolas,monospace}
.pill{font-size:11px;padding:1px 8px;border-radius:20px;border:1px solid var(--line);white-space:nowrap}
.p1{color:var(--ok);border-color:var(--ok)}
.p2{color:var(--accent);border-color:var(--accent)}
.p3{color:var(--warn);border-color:var(--warn)}
.p4{color:var(--dim)}
.bar{display:flex;height:9px;border-radius:6px;overflow:hidden;margin:7px 0 3px;border:1px solid var(--line)}
.bar i{display:block}
.hide{display:none}
.note{font-size:12px;color:var(--dim);margin:6px 0 0}
.legend{display:flex;gap:14px;flex-wrap:wrap;font-size:11.5px;color:var(--dim);margin-top:8px}
.legend b{font-weight:600;color:var(--ink)}
</style></head><body>
<header>
  <h1>MES 能力对齐矩阵 &nbsp;<span style="font-weight:400;color:var(--dim)">功能 → 存储过程 → 表</span></h1>
  <div class="sub">库 <b>xd2025</b> · 客户订单至报表全链路 · 纯只读静态分析（EXE 字节扫描 + 过程源码解析，未连数据库） · 生成 __GEN__</div>
  <div class="stats" id="stats"></div>
  <div class="toolbar">
    <input id="q" placeholder="搜索：模块 / 表 / 存储过程 / 视图 / 域名 …">
    <select id="pf">
      <option value="">全部访问通路</option>
      <option value="SP+Client">SP + 客户端</option>
      <option value="SP only">仅存储过程</option>
      <option value="Client direct">仅客户端直读</option>
      <option value="unused?">未见引用</option>
    </select>
    <select id="df"><option value="">全部业务域</option></select>
  </div>
</header>
<main>
  <div class="note">标签带 <span class="tag hit" style="padding:0 5px">●</span> = 该对象名在客户端 XDAPP.exe 中被引用；蓝色左边框的标签 = 该对象由存储过程访问。</div>
  <h2 class="sec">一、业务域 → 表 / 存储过程 / 视图</h2>
  <div class="grid" id="domains"></div>

  <h2 class="sec">二、表级访问通路（谁在读写这张表）</h2>
  <div class="legend">
    <span><b>SP + Client</b>：存储过程访问，且客户端也直接引用</span>
    <span><b>SP only</b>：仅存储过程访问</span>
    <span><b>Client direct</b>：无任何存储过程，客户端直连表</span>
    <span><b>unused?</b>：两边均未见（含临时/历史表）</span>
  </div>
  <div class="tblwrap"><table id="tbl">
    <thead><tr><th data-c="n">表名</th><th data-c="d">业务域</th><th data-c="s">SP 数</th>
    <th data-c="p">通路</th><th>被哪些存储过程访问</th><th data-c="c">客户端</th></tr></thead>
    <tbody></tbody></table></div>
</main>
<script>
const D=__JSON__;
const KIND={table:"表",procedure:"过程",view:"视图",function:"函数"};
const PF={ "SP+Client":"p1","SP only":"p2","Client direct":"p3","unused?":"p4" };
const esc=s=>s.replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));

/* ---- stats ---- */
const st=D.stats,ps=st.path;
document.getElementById("stats").innerHTML=[
  [st.tables,"数据表"],[st.procs,"存储过程"],[st.views,"视图"],[st.funcs,"函数"],
  [D.domains.length,"业务域"],[ps["SP+Client"]||0,"SP+客户端"],
  [ps["SP only"]||0,"仅SP"],[ps["Client direct"]||0,"客户端直读"]
].map(x=>`<div class="stat"><b>${x[0]}</b><span>${x[1]}</span></div>`).join("");
const ptotal=st.tables||1;
const cols={"SP+Client":"var(--ok)","SP only":"var(--accent)","Client direct":"var(--warn)","unused?":"var(--dim)"};
const bar=Object.keys(cols).filter(k=>ps[k]).map(k=>
  `<i style="width:${(ps[k]/ptotal*100).toFixed(2)}%;background:${cols[k]}" title="${k}: ${ps[k]}"></i>`).join("");
document.getElementById("stats").insertAdjacentHTML("afterend",
  `<div class="bar">${bar}</div>`);

/* ---- domains ---- */
const dsel=document.getElementById("df");
D.domains.forEach(d=>{const o=document.createElement("option");o.value=d.name;o.textContent=d.name;dsel.appendChild(o);});

function tag(o){return `<span class="tag${o.c?" hit":""}${o.s?" sp":""}" title="${o.c?"客户端引用":"客户端未引用"}${o.s?" · 被 "+o.s+" 个存储过程访问":""}">${esc(o.n)}</span>`;}
function renderDomains(f){
  const box=document.getElementById("domains");
  const list=D.domains.filter(d=>{
    if(f.df && d.name!==f.df) return false;
    if(!f.q) return true;
    const hay=[d.name,...d.modules, ...["table","procedure","view","function"].flatMap(k=>d.objs[k].map(o=>o.n))].join(" ").toLowerCase();
    return hay.includes(f.q);
  });
  box.innerHTML=list.map(d=>{
    const c=d.counts;
    const parts=["table","procedure","view","function"].filter(k=>d.objs[k].length)
      .map(k=>`<div class="grp"><span class="lbl">${KIND[k]}</span><span class="tags">${d.objs[k].map(tag).join("")}</span></div>`).join("");
    return `<div class="card${d.type==="non-business"?" nonbiz":""}">
      <div class="head"><h3>${esc(d.name)}</h3>
        ${d.modules.map(m=>`<span class="mods">${esc(m)}</span>`).join("")}
        <span class="cc">${c.table} 表 · ${c.procedure} 过程 · ${c.view} 视图${c.function?" · "+c.function+" 函数":""}</span></div>
      <div class="body">${parts||'<div class="note">无对象</div>'}</div></div>`;
  }).join("")||'<div class="note">无匹配结果</div>';
}

/* ---- tables ---- */
let sortKey="n",sortDir=1;
function renderTables(f){
  let rows=D.tables.filter(t=>{
    if(f.pf && t.p!==f.pf) return false;
    if(f.df && t.d!==f.df) return false;
    if(!f.q) return true;
    return (t.n+" "+t.d+" "+t.sp.join(" ")).toLowerCase().includes(f.q);
  });
  rows.sort((a,b)=>{const x=a[sortKey],y=b[sortKey];
    if(typeof x==="number")return (x-y)*sortDir;
    return String(x).localeCompare(String(y))*sortDir;});
  document.querySelector("#tbl tbody").innerHTML=rows.map(t=>
    `<tr><td class="mono">${esc(t.n)}</td><td>${esc(t.d||"—")}</td>
     <td>${t.s||""}</td><td><span class="pill ${PF[t.p]||"p4"}">${t.p}</span></td>
     <td class="mono" style="color:var(--dim);font-size:11.5px">${t.sp.map(esc).join(", ")||"—"}</td>
     <td style="color:${t.c?"var(--ok)":"var(--dim)"}">${t.c?"是":"否"}</td></tr>`).join("")
    ||'<tr><td colspan="6" class="note">无匹配结果</td></tr>';
}

let F={q:"",pf:"",df:""};
function apply(){
  F={q:document.getElementById("q").value.trim().toLowerCase(),
     pf:document.getElementById("pf").value,
     df:document.getElementById("df").value};
  renderDomains(F); renderTables(F);
}
document.getElementById("q").addEventListener("input",apply);
document.getElementById("pf").addEventListener("change",apply);
document.getElementById("df").addEventListener("change",apply);
document.querySelectorAll("#tbl th").forEach(th=>th.addEventListener("click",()=>{
  const c=th.dataset.c; if(!c)return;
  sortDir = (sortKey===c)? -sortDir : 1; sortKey=c; renderTables(F);
}));
renderDomains(F); renderTables(F);
</script></body></html>"""

HTML = HTML.replace("__GEN__", DATA["generated"]).replace("__JSON__", JSON)
open(OUT, "w", encoding="utf-8").write(HTML)
print("written %s  (%.1f KB)" % (OUT, os.path.getsize(OUT) / 1024.0))

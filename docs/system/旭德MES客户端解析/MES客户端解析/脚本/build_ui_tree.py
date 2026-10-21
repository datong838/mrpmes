# -*- coding: utf-8 -*-
"""
build_ui_tree.py -- 生成「窗体功能全解」文档与可搜索 HTML（纯本地只读）
输入：窗体解析/form_catalogue.csv, form_detail.json
输出：报告文档/MES_窗体功能全解.md, 报告文档/MES_UI能力树_xd2025.html
"""
import os, csv, json, html
from collections import defaultdict, Counter

ROOT = r"D:\MES\MES客户端解析"
CAT = os.path.join(ROOT, "窗体解析", "form_catalogue.csv")
DET = os.path.join(ROOT, "窗体解析", "form_detail.json")
RPT = os.path.join(ROOT, "报告文档")
os.makedirs(RPT, exist_ok=True)

MENU_GROUPS = ["基础资料", "能耗", "采购", "生产", "套保", "成本统计", "物料",
               "模具工装", "资金", "销售", "报表", "系统", "窗口", "帮助"]


def build_menu(texts):
    ms = texts.index("基础资料")
    head = texts[:ms]
    body = texts[ms:]
    groups, cur = [], None
    for t in body:
        if t in MENU_GROUPS:
            cur = {"name": t, "items": []}
            groups.append(cur)
        elif cur is not None:
            cur["items"].append(t)
    return head, groups


def main():
    rows = list(csv.DictReader(open(CAT, encoding='utf-8-sig')))
    det = json.load(open(DET, encoding='utf-8'))
    main_texts = [x.strip() for x in det["TFRMMAIN"]["texts"].split(" | ") if x.strip()]
    head_menu, groups = build_menu(main_texts)
    nav = [x.strip() for x in det["Tfrmguid"]["texts"].split(" | ") if x.strip() and x.strip() != "Edit1"]

    by_dom = defaultdict(list)
    for r in rows:
        by_dom[r["domain"]].append(r)
    dom_order = sorted(by_dom.keys())
    stats = {
        "forms": len(rows),
        "with_caption": sum(1 for r in rows if r["caption"]),
        "with_grid": sum(1 for r in rows if r["has_grid"] == "1"),
        "menu_items": len(main_texts) - len(head_menu),
        "nav_items": len(nav),
        "menu_groups": len(groups),
        "domains": len(dom_order),
    }

    # ---------------- MD ----------------
    L = []
    A = L.append
    A("# MES 桌面客户端 · 窗体功能全解\n")
    A("> 来源：`E:\\MES\\XDAPP.exe` 内嵌 Delphi DFM 窗体资源（%d 个窗体）静态解析。**纯本地只读，未连库、未运行客户端、未写 E:\\MES。**\n" % stats["forms"])
    A("## 0. 总览\n")
    A("| 指标 | 数值 |")
    A("|---|---|")
    A("| 窗体（含 DFM 资源） | **%d** |" % stats["forms"])
    A("| 拿到中文标题 | %d |" % stats["with_caption"])
    A("| 带数据网格（可推表） | %d |" % stats["with_grid"])
    A("| 主菜单项（TFRMMAIN） | **%d** |" % stats["menu_items"])
    A("| 主菜单分组 | %d |" % stats["menu_groups"])
    A("| 业务导航按钮（Tfrmguid） | %d |" % stats["nav_items"])
    A("| 业务域 | %d |" % stats["domains"])
    A("")
    A("> 注：全量提取到 357 个 `Tfrm*` 类名，其中 293 个有独立窗体资源；其余 64 个是**屏幕/布局变体**（后缀 H/L/X/T/D/P 或数字），与基窗体同功能。\n")

    A("## 1. 主菜单能力树（TFRMMAIN）\n")
    A("这是客户端**唯一的主菜单**（Delphi `TMainMenu`），库中无菜单表 —— 菜单是硬编码的。\n")
    A("**工具条区：** " + " · ".join(head_menu) + "\n")
    for g in groups:
        A("### %s（%d 项）\n" % (g["name"], len(g["items"])))
        for it in g["items"]:
            A("- %s" % it)
        A("")
    A("## 2. 业务导航（Tfrmguid，%d 个入口）\n" % len(nav))
    A(" | ".join(nav) + "\n")
    A("## 3. 窗体分域统计\n")
    A("| 业务域 | 窗体数 | 代表窗体 |")
    A("|---|--:|---|")
    for d in dom_order:
        rs = by_dom[d]
        rep = "、".join(r["caption"] for r in rs[:4] if r["caption"])
        A("| %s | %d | %s |" % (d, len(rs), rep))
    A("")

    A("## 4. 全部窗体逐个说明\n")
    for d in dom_order:
        A("### %s（%d 个窗体）\n" % (d, len(by_dom[d])))
        A("| 窗体类 | 标题（中文） | 主要业务动作 | 关联数据表（按字段重合推断） | 列数 |")
        A("|---|---|---|---|--:|")
        for r in sorted(by_dom[d], key=lambda x: x["form_class"].lower()):
            t = r["candidate_tables"] or ""
            t = t.replace(";", "、") if t else "—"
            A("| `%s` | %s | %s | %s | %s |" % (
                r["form_class"], r["caption"] or "—",
                (r["operations"] or "—").replace(";", "、"),
                t, r["n_fields"]))
        A("")
    A("---\n")
    A("*生成脚本：`脚本\\extract_forms.py`（DFM 提取）、`脚本\\build_form_catalogue.py`（分域+映射）、`脚本\\build_ui_tree.py`（本文件）。*")
    with open(os.path.join(RPT, "MES_窗体功能全解.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(L))

    # ---------------- HTML ----------------
    def esc(s):
        return html.escape(str(s or ""))

    data = []
    for r in rows:
        data.append({
            "c": r["form_class"], "t": r["caption"], "d": r["domain"],
            "o": r["operations"], "tb": r["candidate_tables"],
            "nf": int(r["n_fields"] or 0), "g": r["has_grid"] == "1",
            "u": (r["ui_texts"] or "")[:600],
        })

    gjson = json.dumps(groups, ensure_ascii=False)
    djson = json.dumps(data, ensure_ascii=False)
    njson = json.dumps(nav, ensure_ascii=False)
    hjson = json.dumps(head_menu, ensure_ascii=False)

    H = """<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>MES 客户端 UI 能力树 · xd2025</title>
<style>
:root{--bg:#f6f7f9;--card:#fff;--tx:#1f2328;--tx2:#57606a;--bd:#d8dee4;--ac:#0969da;--ac2:#eaeef2;--wr:#9a6700;--ok:#1a7f37}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--tx);font:14px/1.6 -apple-system,"Segoe UI","Microsoft YaHei",sans-serif}
header{background:linear-gradient(135deg,#1f6feb,#3fb950);color:#fff;padding:22px 26px}
header h1{margin:0 0 6px;font-size:20px}
header p{margin:0;opacity:.92;font-size:13px}
.wrap{max-width:1400px;margin:0 auto;padding:18px}
.cards{display:flex;flex-wrap:wrap;gap:10px;margin:14px 0}
.kpi{background:var(--card);border:1px solid var(--bd);border-radius:10px;padding:10px 16px;min-width:120px}
.kpi b{display:block;font-size:22px;color:var(--ac)}
.kpi span{font-size:12px;color:var(--tx2)}
.tabs{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0 14px}
.tab{padding:7px 14px;border:1px solid var(--bd);background:var(--card);border-radius:8px;cursor:pointer;font-size:13px}
.tab.on{background:var(--ac);color:#fff;border-color:var(--ac)}
.panel{display:none}.panel.on{display:block}
.bar{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;align-items:center}
input,select{padding:7px 11px;border:1px solid var(--bd);border-radius:8px;font-size:13px;background:var(--card);color:var(--tx)}
input{flex:1;min-width:200px}
table{width:100%;border-collapse:collapse;background:var(--card);border-radius:10px;overflow:hidden;font-size:13px}
th,td{padding:8px 10px;border-bottom:1px solid var(--bd);text-align:left;vertical-align:top}
th{background:var(--ac2);position:sticky;top:0;font-size:12px;color:var(--tx2);z-index:2}
tr:hover td{background:#f0f6ff}
code{background:var(--ac2);padding:1px 5px;border-radius:4px;font-size:12px}
.mono{font-family:Consolas,monospace}
.cnt{color:var(--tx2);font-size:12px}
details{background:var(--card);border:1px solid var(--bd);border-radius:10px;margin-bottom:8px;overflow:hidden}
summary{padding:10px 14px;cursor:pointer;font-weight:600;background:var(--ac2)}
.gi{padding:9px 16px;border-top:1px solid var(--bd)}
.chip{display:inline-block;background:var(--ac2);border:1px solid var(--bd);border-radius:999px;padding:2px 10px;margin:3px 4px 0 0;font-size:12px}
.tag{display:inline-block;border-radius:6px;padding:1px 7px;font-size:11px;background:#ddf4ff;color:#0969da;border:1px solid #b6e3ff}
.warn{background:#fff8c5;color:var(--wr);border-color:#eed888}
small.h{color:var(--tx2)}
</style></head><body>
<header>
<h1>MES 桌面客户端 · UI 能力树（xd2025）</h1>
<p>数据来源：E:\\MES\\XDAPP.exe 内嵌 Delphi 窗体资源静态解析 &nbsp;|&nbsp; 全程只读，未连库、未运行客户端</p>
</header>
<div class="wrap">
<div class="cards" id="kpi"></div>
<div class="tabs">
  <div class="tab on" data-p="p1">主菜单能力树</div>
  <div class="tab" data-p="p2">窗体目录（293）</div>
  <div class="tab" data-p="p3">业务导航 28 入口</div>
  <div class="tab" data-p="p4">域统计</div>
</div>

<div class="panel on" id="p1">
  <p><b>工具条区：</b><span id="headmenu"></span></p>
  <div id="menutree"></div>
</div>

<div class="panel" id="p2">
  <div class="bar">
    <input id="q" placeholder="搜索：窗体类名 / 中文标题 / 数据表 / 业务动作 …">
    <select id="fd"><option value="">全部业务域</option></select>
    <label><input type="checkbox" id="onlygrid"> 只看带数据网格</label>
    <span class="cnt" id="cnt"></span>
  </div>
  <table><thead><tr>
    <th>窗体类</th><th>标题</th><th>业务域</th><th>主要动作</th><th>关联数据表</th><th>列</th>
  </tr></thead><tbody id="tb"></tbody></table>
</div>

<div class="panel" id="p3">
  <div id="navbox"></div>
</div>

<div class="panel" id="p4">
  <table><thead><tr><th>业务域</th><th>窗体数</th><th>窗体</th></tr></thead><tbody id="domtb"></tbody></table>
</div>
</div>
<script>
const MENU=__G__, NAV=__N__, HEAD=__H__, DATA=__D__;
document.getElementById('headmenu').innerHTML = HEAD.map(x=>'<span class="chip">'+esc(x)+'</span>').join('');
let mt='';
MENU.forEach(g=>{ mt+='<details open><summary>'+esc(g.name)+' （'+g.items.length+' 项）</summary><div class="gi">'+
  g.items.map(i=>'<span class="chip">'+esc(i)+'</span>').join('')+'</div></details>'; });
document.getElementById('menutree').innerHTML=mt;
document.getElementById('navbox').innerHTML = NAV.map(x=>'<span class="chip">'+esc(x)+'</span>').join('');

const doms=[...new Set(DATA.map(d=>d.d))].sort();
document.getElementById('fd').innerHTML += doms.map(d=>'<option>'+esc(d)+'</option>').join('');
let dm={};DATA.forEach(d=>{dm[d.d]=dm[d.d]||[];dm[d.d].push(d)});
document.getElementById('domtb').innerHTML = Object.keys(dm).sort().map(k=>
 '<tr><td>'+esc(k)+'</td><td>'+dm[k].length+'</td><td>'+dm[k].map(x=>esc(x.t||x.c)).join('、')+'</td></tr>').join('');

document.getElementById('kpi').innerHTML = [
 ['__FORMS__','窗体总数'],['__CAP__','有中文标题'],['__MENU__','主菜单项'],
 ['__NAV__','导航入口'],['__DOM__','业务域'],['__GRID__','可推数据表']
].map(k=>'<div class="kpi"><b>'+k[0]+'</b><span>'+k[1]+'</span></div>').join('');

function esc(s){return (s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function render(){
  const q=document.getElementById('q').value.trim().toLowerCase();
  const f=document.getElementById('fd').value;
  const og=document.getElementById('onlygrid').checked;
  let n=0,html='';
  DATA.forEach(d=>{
    if(f&&d.d!==f)return; if(og&&!d.g)return;
    const blob=(d.c+' '+d.t+' '+d.d+' '+d.o+' '+d.tb+' '+d.u).toLowerCase();
    if(q&&blob.indexOf(q)<0)return;
    n++;
    html+='<tr><td class="mono"><code>'+esc(d.c)+'</code></td><td>'+esc(d.t||'—')+'</td><td><span class="tag">'+esc(d.d)+'</span></td><td>'+esc((d.o||'—').replace(/;/g,'、'))+'</td><td class="mono" style="font-size:12px">'+esc((d.tb||'—').replace(/;/g,'、'))+'</td><td>'+d.nf+'</td></tr>';
  });
  document.getElementById('tb').innerHTML=html;
  document.getElementById('cnt').textContent='命中 '+n+' / '+DATA.length+' 个窗体';
}
document.getElementById('q').addEventListener('input',render);
document.getElementById('fd').addEventListener('change',render);
document.getElementById('onlygrid').addEventListener('change',render);
document.querySelectorAll('.tab').forEach(t=>t.onclick=()=>{
  document.querySelectorAll('.tab').forEach(x=>x.classList.remove('on'));
  document.querySelectorAll('.panel').forEach(x=>x.classList.remove('on'));
  t.classList.add('on');document.getElementById(t.dataset.p).classList.add('on');
});
render();
</script></body></html>"""

    H = (H.replace("__G__", gjson).replace("__N__", njson).replace("__H__", hjson)
          .replace("__D__", djson)
          .replace("__FORMS__", str(stats["forms"]))
          .replace("__CAP__", str(stats["with_caption"]))
          .replace("__MENU__", str(stats["menu_items"]))
          .replace("__NAV__", str(stats["nav_items"]))
          .replace("__DOM__", str(stats["domains"]))
          .replace("__GRID__", str(stats["with_grid"])))
    with open(os.path.join(RPT, "MES_UI能力树_xd2025.html"), "w", encoding="utf-8") as f:
        f.write(H)

    print("MD  ->", os.path.join(RPT, "MES_窗体功能全解.md"))
    print("HTML->", os.path.join(RPT, "MES_UI能力树_xd2025.html"))
    print("stats:", stats)
    print("menu groups:", [(g["name"], len(g["items"])) for g in groups])


if __name__ == "__main__":
    main()

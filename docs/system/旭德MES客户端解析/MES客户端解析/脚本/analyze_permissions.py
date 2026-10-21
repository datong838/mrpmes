# -*- coding: utf-8 -*-
"""
analyze_permissions.py -- 把只读导出的原始 CSV 加工成"能力矩阵"产物
输入: D:\\MES\\MES客户端解析\\数据导出\\  (sys_power.csv / sys_czy.csv / sys_power_modules.csv ...)
输出: 同目录下的加工文件 + 报告文档\\MES功能能力树_xd2025.html (可搜索)
纯本地处理，不连库。
"""
import csv, os, json, html
from collections import Counter, defaultdict

BASE = r"D:\MES\MES客户端解析\数据导出"
DOCD = r"D:\MES\MES客户端解析\报告文档"
os.makedirs(DOCD, exist_ok=True)

def load(name):
    with open(os.path.join(BASE, name), encoding="utf-8-sig") as f:
        return list(csv.DictReader(f))

power = load("sys_power.csv")
users = load("sys_czy.csv")

items = {}
for r in power:
    order = int(r["dataOrder"])
    items[order] = {
        "order": order,
        "id": r["ID"].strip(),
        "hc": r["HC"].strip(),
        "op": r["CZQX"].strip(),
        "module": r["MKMC"].strip(),
        "mkid": r["MKID"].strip(),
    }

# ---- decode permission matrix ----
# ★ 2026-10-10 修正：sys_czy.userid 是【共享登录名】（432 行中 userid 仅 11 个唯一值，123456 独占 416 行）；
#   真正区分员工的是 (usename, workerid)，且每行 useqx 各不相同。故权限必须【按行=按员工】保存，
#   旧版用 user_granted[uid] 会把 416 名员工合并成 1 条，导致其权限全部取到最后一次赋值。
grant = defaultdict(int)
row_granted = []          # 按行（员工）保存权限项集合
for u in users:
    q = (u["useqx"] or "").strip()
    g = set()
    for i, ch in enumerate(q):
        o = i + 1
        if ch == "1" and o in items:
            g.add(o)
    row_granted.append(g)
    for o in g:
        grant[o] += 1

# ---- 1. catalogue with grant count ----
rows = []
for o in sorted(items):
    it = items[o]
    rows.append([it["order"], it["module"], it["op"], it["id"], it["hc"], grant[o]])
with open(os.path.join(BASE, "sys_power_catalogue.csv"), "w", newline="", encoding="utf-8-sig") as f:
    w = csv.writer(f)
    w.writerow(["grid_pos", "module", "operation", "power_id", "sub_index", "granted_users"])
    w.writerows(rows)

# ---- 2. per-user permission summary（★按行=员工输出，userid 仅为共享登录名）----
rows = []
for u, g in zip(users, row_granted):
    uid = u["userid"].strip()
    mods = sorted({items[o]["module"] for o in g})
    bm = sum(1 for k in ("computer", "computer1", "computer2", "computer3") if (u[k] or "").strip())
    rows.append([uid, u["usename"].strip(), u["workerid"].strip(),
                 len(g), len(mods), (u["stopFlag"] or "").strip(), bm, ";".join(mods)])
rows.sort(key=lambda r: -r[3])
with open(os.path.join(BASE, "user_permission_summary.csv"), "w", newline="", encoding="utf-8-sig") as f:
    w = csv.writer(f)
    w.writerow(["userid", "usename", "workerid", "granted_items", "granted_modules",
                "stop_flag", "bound_machines", "module_list"])
    w.writerows(rows)

# ---- 3. per-item grant statistics ----
rows = []
for o in sorted(items, key=lambda x: -grant[x]):
    it = items[o]
    rows.append([it["module"], it["op"], grant[o]])
with open(os.path.join(BASE, "permission_grant_stats.csv"), "w", newline="", encoding="utf-8-sig") as f:
    w = csv.writer(f)
    w.writerow(["module", "operation", "granted_users"])
    w.writerows(rows)

# ---- 4. module list with granted coverage ----
mods = defaultdict(lambda: [0, 0])
for o, it in items.items():
    m = it["module"]
    mods[m][1] += 1
    if grant[o] > 0:
        mods[m][0] += 1
with open(os.path.join(BASE, "module_coverage.csv"), "w", newline="", encoding="utf-8-sig") as f:
    w = csv.writer(f)
    w.writerow(["module", "items", "items_granted_to_someone"])
    for m, (g, t) in sorted(mods.items(), key=lambda x: (-x[1][1], x[0])):
        w.writerow([m, t, g])

# ---- 5. searchable HTML capability tree ----
mrows = sorted(items.values(), key=lambda x: x["order"])
user_by_id = {u["userid"].strip(): u for u in users}
data = []
for it in mrows:
    data.append({
        "p": it["order"], "m": it["module"], "o": it["op"],
        "i": it["id"], "h": it["hc"], "g": grant[it["order"]],
    })
payload = json.dumps(data, ensure_ascii=False)

html_doc = """<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8">
<title>MES xd2025 功能能力树</title>
<style>
 body{font-family:-apple-system,'Segoe UI','Microsoft YaHei',sans-serif;margin:0;background:#f5f6f8;color:#222}
 header{background:#1f3a5f;color:#fff;padding:16px 22px}
 header h1{margin:0;font-size:18px}
 header p{margin:6px 0 0;font-size:12px;opacity:.85}
 .bar{padding:12px 22px;background:#fff;border-bottom:1px solid #e2e5ea;position:sticky;top:0;z-index:5}
 input,select{padding:7px 10px;border:1px solid #ccd2da;border-radius:6px;font-size:13px;margin-right:8px}
 input{width:320px}
 .stat{font-size:12px;color:#666;margin-left:6px}
 table{border-collapse:collapse;width:100%;background:#fff;font-size:13px}
 th,td{padding:7px 12px;border-bottom:1px solid #eef1f5;text-align:left}
 th{background:#eef2f7;position:sticky;top:56px;font-size:12px;color:#445;z-index:4}
 tr:hover td{background:#f7fbff}
 .mod{font-weight:600;color:#1f3a5f}
 .n{text-align:right;font-variant-numeric:tabular-nums}
 .zero{color:#c0392b}
</style></head><body>
<header><h1>MES xd2025 · 功能能力树（权限目录）</h1>
<p>数据来源：dbo.sys_power（只读导出） ｜ 共 <b id="tot"></b> 个功能项 ｜ 授予列=拥有该权限的用户数（共 432 个账号）</p></header>
<div class="bar">
 <input id="q" placeholder="搜索 模块 / 操作 / 名称 …">
 <select id="md"><option value="">全部模块</option></select>
 <span class="stat" id="st"></span>
</div>
<table><thead><tr><th>#</th><th>模块</th><th>操作/功能</th><th class="n">授予用户数</th></tr></thead>
<tbody id="tb"></tbody></table>
<script>
const D=__DATA__;
const mods=[...new Set(D.map(x=>x.m))].sort();
const md=document.getElementById('md');
mods.forEach(m=>{const o=document.createElement('option');o.value=m;o.textContent=m;md.appendChild(o);});
document.getElementById('tot').textContent=D.length;
const tb=document.getElementById('tb');
function render(){
 const q=document.getElementById('q').value.trim().toLowerCase();
 const mv=md.value;
 const out=D.filter(x=>(!mv||x.m===mv)&&(!q||(x.m+x.o+x.i).toLowerCase().includes(q)));
 tb.innerHTML=out.map(x=>`<tr><td class="n">${x.p}</td><td class="mod">${x.m}</td><td>${x.o}</td><td class="n ${x.g===0?'zero':''}">${x.g}</td></tr>`).join('');
 document.getElementById('st').textContent='显示 '+out.length+' / '+D.length+' 项';
}
document.getElementById('q').addEventListener('input',render);
md.addEventListener('change',render);
render();
</script></body></html>"""
html_doc = html_doc.replace("__DATA__", payload)
with open(os.path.join(DOCD, "MES功能能力树_xd2025.html"), "w", encoding="utf-8") as f:
    f.write(html_doc)

# ---- console summary ----
print("catalogue items:", len(rows))
print("users:", len(users))
tot = [len(v) for v in row_granted]
print("granted/user min/med/max:", min(tot), sorted(tot)[len(tot) // 2], max(tot))
print("items granted to nobody:", sum(1 for o in items if grant[o] == 0))
print("modules:", len(mods))
print("HTML ->", os.path.join(DOCD, "MES功能能力树_xd2025.html"))

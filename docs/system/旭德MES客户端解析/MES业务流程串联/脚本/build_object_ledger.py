# -*- coding: utf-8 -*-
"""
E7 · 对象语义台账归位（48 台账 + 179 复核目录）——只读生成器
================================================================
把已在本机、但此前只被"引用几处"的两块料并入串联成果：
  1) D:/MES/新MES系统设计/48-原源码逐对象业务理解台账.md  → 179 对象逐对象语义 / 边界
  2) D:/MES/新MES系统设计/原系统理解证据/179源码对象复核目录.csv → 类型/行数/条件行/事务线索/理解状态

归位轴：
  · 直接  : 对象出现在流程链路矩阵 / 案例矩阵的「存储过程」列 → 精确命中主干 P / 案例 REAL
  · 推断  : 按对象名族 + 48 语义归到主干（矩阵未列出的报表过程 / 视图 / 编辑器）
  · 工具  : 数据库图表工具 / 系统日志 / 历史迁移（非业务流程）

产出：
  ../数据/对象语义台账.csv         179 行（对象 × 主干 × 语义 × 理解状态）
  ../数据/对象归位汇总.csv         按主干/归位方式的统计
  ../文档/E7_对象语义台账归位.md
  ../MES_对象语义台账.html         SVG 分布图 + 179 行台账表

只读：不连库、不运行客户端、不写生产环境。可重复运行。
"""
import io, os, re, csv, sys, collections

_here = os.path.dirname(os.path.abspath(__file__))
if _here not in sys.path:
    sys.path.insert(0, _here)
import build_evidence_board as EB   # 复用同一套 CSS / esc / norm，保证视觉一致

BASE = os.path.dirname(_here)                       # 交付根：MES业务流程串联
ROOT = os.path.dirname(BASE)                        # 上一级
NEWDESIGN = os.path.join(ROOT, "新MES系统设计")
EVID = os.path.join(NEWDESIGN, "原系统理解证据")
CHAIN = os.path.join(BASE, "数据")
DOCDIR = os.path.join(BASE, "文档")
DATADIR = CHAIN

esc = EB.esc
norm = EB.norm
HTML_CSS = EB.HTML_CSS

# ---------------------------------------------------------------- 主干词表
MAIN_NAMES = {
    "P1": "客户订单", "P2": "生产与排产（含报工/计件工资）",
    "P3": "物料需求→采购→原料入库", "P4": "委外加工", "P5": "模具管理",
    "P6": "质检化验", "P7": "销售发货", "P8": "销售结算与应收",
    "P9": "资金与应付", "P10": "月末结账",
    "P11": "辅助流程（退货/废铝换棒/盘点调整）", "P12": "期货套保与铝价",
    "S1": "基础资料与主数据", "S2": "系统与权限",
    "S3": "设备/能源/薪资/文档/报表（旁路模块）",
    "T0": "数据库工具 / 系统组件（非业务流程）",
}
ORDER = ["P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8", "P9", "P10", "P11", "P12",
         "S1", "S2", "S3", "T0"]

# ---------------------------------------------------------------- 兜底归位（矩阵未列出的 78 个对象）
# 依据 48 台账逐对象语义人工判定：对象小写名 -> 主干
FALLBACK = {
    # 视图（23）
    "view_cpphdate": "P11", "view_hszl": "P6",
    "view_innerstore_fororder": "P11", "view_innerstore_forwlxh": "P11",
    "view_khdd_lastpm": "P2", "view_khdd_paydate": "P1", "view_khdd_sale": "P7",
    "view_minpmrowcx": "P2", "view_moudle_pm_weight": "P5", "view_okmodalcount": "P5",
    "view_outdosbkh": "P4", "view_pm_beffinishquan2": "P2", "view_pm_details_forgzk2": "P2",
    "view_pm_forbm": "P2", "view_pmdetailsstartdate": "P2",
    "view_saleandnocloseorderquan": "P7", "view_sblastcare": "S3",
    "view_sccl_dd_hassb": "P2", "view_sccl_dd_sb": "P2", "view_sccl_oversl": "P2",
    "view_selfmoudle_pmrate": "P5", "view_wages_standard": "S3", "view_ygdm_audit": "S2",
    # 报表过程 look_*（25）
    "look_2024_innerstore": "P11", "look_2024innerstore": "P11", "look_2024new_innerstore": "P11",
    "look_2025innerstore": "P11", "look_2025khstore": "P11", "look_2026innerstore": "P11",
    "look_2027innerstore": "P11", "look_all_mjxx3": "P5", "look_all_mjxx4": "P5",
    "look_bmxhtj": "P10", "look_cjhclxhtj": "P10", "look_clcxfl": "P10",
    "look_clfx": "P2", "look_cljrkc": "P11", "look_cpgs": "P2", "look_khddjc": "P1",
    "look_khstore": "P11", "look_new_innerstore": "P11", "look_new_yfzkmxz": "P9",
    "look_new_yjzy": "P11", "look_order_store": "P5", "look_pldxx": "P2",
    "look_wjgxx": "P4", "look_xgkhddnr": "P1", "look_yjzy": "P11",
    # 编辑器 edit_*（12）
    "edit_2025wlmz": "S1", "edit_bmxx": "S1", "edit_cllb": "S1", "edit_clxx": "S1",
    "edit_dqxx": "S1", "edit_dwxx": "S1", "edit_scbz": "S1", "edit_sccl": "P2",
    "edit_sheetuseperson": "S2", "edit_wjgbl": "P4", "edit_wlk": "P9", "edit_wlmz": "S1",
    # DB_ / del_（5）
    "db_addcpzjd": "P6", "db_cppdsj": "P10", "db_delqcshd": "P3",
    "del_cpdbdml": "P10", "del_cpqcpdbml": "P10",
    # 排产状态（1）
    "pld_statu": "P2",
    # 工具 / 组件 / 历史（12）
    "clear_czrz": "T0", "fn_diagramobjects": "T0", "fun_getpy": "T0",
    "get_serverdate": "T0", "reparefinsh": "T0",
    "sp_alterdiagram": "T0", "sp_creatediagram": "T0", "sp_dropdiagram": "T0",
    "sp_helpdiagramdefinition": "T0", "sp_helpdiagrams": "T0",
    "sp_renamediagram": "T0", "sp_upgraddiagrams": "T0",
}


# ---------------------------------------------------------------- 解析 48 台账
def parse_48():
    led = io.open(os.path.join(NEWDESIGN, "48-原源码逐对象业务理解台账.md"), encoding="utf-8").read()
    out = {}
    for line in led.splitlines():
        if not line.startswith("|"):
            continue
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) < 3:
            continue
        raw = cells[0]
        name = raw.replace("dbo.", "").strip()
        if not re.match(r"^[A-Za-z_][A-Za-z0-9_]*$", name):
            continue
        out[name.lower()] = (cells[1], cells[2])
    return out


def load_179():
    rows = list(csv.DictReader(io.open(os.path.join(EVID, "179源码对象复核目录.csv"), encoding="utf-8-sig")))
    res = []
    for r in rows:
        name = re.sub(r"^dbo\.", "", r["对象"]).strip()
        res.append({
            "obj": name, "key": name.lower(), "type": r["类型"],
            "lines": r["行数"], "conds": r["条件行数"], "txn": r["显式事务线索行数"],
            "calls": r["静态调用处"], "state": r["人工理解状态"],
        })
    return res


def _toks(s):
    return [t.lower() for t in re.findall(r"[A-Za-z_][A-Za-z0-9_]{3,}", s or "")]


def build_maps():
    """返回 obj -> 主干集合（含流程矩阵 流程ID + 案例矩阵 对应主干）、obj -> 案例集合。"""
    obj2p, obj2real = {}, {}
    for r in csv.DictReader(io.open(os.path.join(CHAIN, "流程链路矩阵.csv"), encoding="utf-8-sig")):
        for t in _toks(r.get("存储过程", "")):
            obj2p.setdefault(t, set()).add(r["流程ID"])
    for r in csv.DictReader(io.open(os.path.join(CHAIN, "案例流程链路矩阵.csv"), encoding="utf-8-sig")):
        main = (r.get("对应主干") or "").strip()
        parts = [x.strip() for x in re.split(r"[·/、]", main) if x.strip() and "全链路" not in x]
        for t in _toks(r.get("存储过程", "")):
            obj2real.setdefault(t, set()).add(r["案例ID"])
            for mv in parts:
                if mv in MAIN_NAMES:
                    obj2p.setdefault(t, set()).add(mv)
    return obj2p, obj2real


def _state_short(s):
    if "本轮完整正文" in s:
        return "U1 完整正文"
    if "所有版本" in s or "全部差异" in s and "基线" in s:
        return "U2 基线+全部差异"
    if "加全部逐行差异" in s:
        return "U2 基线+全部差异"
    if "本版本全部差异" in s:
        return "U2 基线+本版本差异"
    return s[:16]


def build_rows():
    o48 = parse_48()
    objs = load_179()
    obj2p, obj2real = build_maps()
    rows = []
    for o in objs:
        k = o["key"]
        p = sorted(obj2p.get(k, set()))
        real = sorted(obj2real.get(k, set()))
        if p:
            method = "直接"
            mains = p
        elif k in FALLBACK:
            method = "推断" if FALLBACK[k] != "T0" else "工具"
            mains = [FALLBACK[k]]
        else:
            method = "未归"
            mains = []
        sem, bnd = o48.get(k, ("", ""))
        rows.append({
            "obj": o["obj"], "type": o["type"], "mains": mains, "real": real, "method": method,
            "lines": o["lines"], "conds": o["conds"], "txn": o["txn"],
            "state": _state_short(o["state"]), "sem": sem, "bnd": bnd,
            "has48": "是" if sem else "否",
        })
    return rows


# ---------------------------------------------------------------- SVG
def _bar(x, y, w, h, fill, label, val, maxv, total_w):
    bl = 0 if maxv == 0 else int(w * val / maxv)
    p = []
    p.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#f1f5f9"/>')
    p.append(f'<rect x="{x}" y="{y}" width="{bl}" height="{h}" fill="{fill}" rx="2"/>')
    p.append(f'<text x="{x-8}" y="{y+h-4}" text-anchor="end" font-size="12.5" fill="#0f172a">{esc(label)}</text>')
    p.append(f'<text x="{x+bl+6}" y="{y+h-4}" font-size="12" fill="#475569">{val}</text>')
    return "".join(p)


def svg_bymain(rows):
    cnt = collections.Counter()
    for r in rows:
        if r["mains"]:
            for m in r["mains"]:
                cnt[m] += 1
        else:
            cnt["（未归）"] += 1
    order = [p for p in ORDER if cnt.get(p)] + (["（未归）"] if cnt.get("（未归）") else [])
    maxv = max(cnt.values()) if cnt else 1
    W = 980
    rowh = 30
    H = 70 + len(order) * rowh
    p = [f'<svg viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" font-family="Segoe UI, Microsoft YaHei, sans-serif">']
    p.append(f'<text x="24" y="30" font-size="15" font-weight="700" fill="#0f172a">179 个 SQL 对象 → 主干流程 归位分布</text>')
    p.append(f'<text x="24" y="52" font-size="12" fill="#64748b">条形＝该主干命中的对象数；直接＝矩阵命中，推断＝按名族/语义归位，工具＝非业务流程</text>')
    pal = {"P": "#2563eb", "S": "#7c3aed", "T": "#64748b"}
    bx, bw = 300, 560
    for i, m in enumerate(order):
        y = 70 + i * rowh
        col = "#94a3b8" if m == "（未归）" else pal.get(m[0], "#2563eb")
        label = (m + " " + MAIN_NAMES.get(m, "")) if m in MAIN_NAMES else m
        p.append(_bar(bx, y, bw, 20, col, label[:34], cnt[m], maxv, W))
    p.append('</svg>')
    return "".join(p)


def svg_method(rows):
    m = collections.Counter(r["method"] for r in rows)
    t = collections.Counter(r["type"] for r in rows)
    W, H = 980, 300
    p = [f'<svg viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" font-family="Segoe UI, Microsoft YaHei, sans-serif">']
    p.append('<text x="24" y="30" font-size="15" font-weight="700" fill="#0f172a">归位方式 & 对象类型</text>')
    # 左：归位方式
    p.append('<text x="24" y="60" font-size="13" font-weight="600" fill="#334155">归位方式</text>')
    order = ["直接", "推断", "工具", "未归"]
    pal = {"直接": "#2563eb", "推断": "#f59e0b", "工具": "#64748b", "未归": "#dc2626"}
    mx = max([m.get(k, 0) for k in order] + [1])
    for i, k in enumerate(order):
        y = 78 + i * 34
        p.append(f'<text x="24" y="{y+13}" font-size="12.5" fill="#0f172a">{k}</text>')
        p.append(f'<rect x="90" y="{y}" width="300" height="18" fill="#f1f5f9"/>')
        bl = int(300 * m.get(k, 0) / mx)
        p.append(f'<rect x="90" y="{y}" width="{bl}" height="18" fill="{pal[k]}" rx="2"/>')
        p.append(f'<text x="{90+bl+6}" y="{y+14}" font-size="12" fill="#475569">{m.get(k,0)}</text>')
    # 右：类型
    p.append('<text x="520" y="60" font-size="13" font-weight="600" fill="#334155">对象类型</text>')
    ty = ["存储过程", "视图", "函数"]
    tp = {"存储过程": "#0d9488", "视图": "#7c3aed", "函数": "#db2777"}
    mx2 = max([t.get(k, 0) for k in ty] + [1])
    for i, k in enumerate(ty):
        y = 78 + i * 34
        p.append(f'<text x="520" y="{y+13}" font-size="12.5" fill="#0f172a">{k}</text>')
        p.append(f'<rect x="600" y="{y}" width="300" height="18" fill="#f1f5f9"/>')
        bl = int(300 * t.get(k, 0) / mx2)
        p.append(f'<rect x="600" y="{y}" width="{bl}" height="18" fill="{tp[k]}" rx="2"/>')
        p.append(f'<text x="{600+bl+6}" y="{y+14}" font-size="12" fill="#475569">{t.get(k,0)}</text>')
    # 下：48 语义覆盖
    has48 = sum(1 for r in rows if r["has48"] == "是")
    p.append(f'<text x="24" y="240" font-size="13" font-weight="600" fill="#334155">48 台账语义覆盖</text>')
    p.append(f'<rect x="180" y="226" width="720" height="22" fill="#f1f5f9" rx="3"/>')
    bl = int(720 * has48 / len(rows))
    p.append(f'<rect x="180" y="226" width="{bl}" height="22" fill="#16a34a" rx="3"/>')
    p.append(f'<text x="190" y="242" font-size="12.5" fill="#ffffff">有 48 逐对象语义 {has48} / {len(rows)}</text>')
    p.append(f'<text x="180" y="272" font-size="12" fill="#64748b">另 {len(rows)-has48} 个对象未在 48 表格单列（在 179 复核目录已登记阅读，语义见人工阅读记录）。</text>')
    p.append('</svg>')
    return "".join(p)


# ---------------------------------------------------------------- HTML
def build_html(rows):
    cnt = collections.Counter()
    for r in rows:
        for m in (r["mains"] or ["（未归）"]):
            cnt[m] += 1
    m = collections.Counter(r["method"] for r in rows)
    has48 = sum(1 for r in rows if r["has48"] == "是")

    parts = []
    parts.append('<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8">')
    parts.append('<meta name="viewport" content="width=device-width,initial-scale=1">')
    parts.append('<title>MES 对象语义台账归位 · E7</title>')
    parts.append(f'<style>{HTML_CSS}</style></head><body><div class="layout">')
    parts.append('<aside><div class="brand"><b>E7 对象语义台账归位</b>'
                 '<span>48 逐对象语义 + 179 复核目录 → 主干 P1…P12</span></div>')
    parts.append('<a class="sec">概览</a>')
    parts.append('<a href="#intro">说明与口径</a><a href="#dist">归位分布</a>')
    parts.append('<a class="sec">台账</a>')
    parts.append('<a href="#bymain">按主干归位</a><a href="#ledger">179 对象台账</a>')
    parts.append('<a class="sec">附录</a><a href="#foot">边界与只读声明</a>')
    parts.append('</aside><main>')

    parts.append('<h1>E7 · 对象语义台账归位</h1>')
    parts.append('<p class="lead">把此前<b>只被引用几处</b>的两块本机材料并入串联：'
                 '<b>48 台账</b>（179 对象逐对象语义 / 边界）与 <b>179 源码对象复核目录</b>'
                 '（类型 / 行数 / 条件行 / 显式事务线索 / 理解状态），按对象归位到主干 <b>P1…P12 + S1…S3</b>。'
                 '<b>纯增量</b>，不改动 E0–E6 与主干/案例既有内容，全程只读。</p>')

    parts.append('<div class="card" id="intro"><h2>说明与口径</h2>'
                 '<div class="meta-grid">'
                 f'<div class="stat"><b>{len(rows)}</b><span>SQL 对象（153 过程 / 24 视图 / 2 函数）</span></div>'
                 f'<div class="stat"><b>{m.get("直接",0)}</b><span>直接命中断层（矩阵）</span></div>'
                 f'<div class="stat"><b>{m.get("推断",0)}</b><span>推断归位（名族/语义）</span></div>'
                 f'<div class="stat"><b>{m.get("工具",0)}</b><span>工具 / 组件（非业务）</span></div>'
                 f'<div class="stat"><b>{has48}</b><span>有 48 逐对象语义</span></div>'
                 '</div>'
                 '<h3>三级归位</h3><ul>'
                 '<li><b>直接</b>：对象出现在流程链路矩阵 / 案例矩阵的「存储过程」列 → 精确命中主干与案例。</li>'
                 '<li><b>推断</b>：矩阵未列出的报表过程 / 视图 / 编辑器，按对象名族 + 48 语义归到主干。</li>'
                 '<li><b>工具</b>：数据库图表工具（sp_*diagram）、系统日志（clear_czrz）、时间/拼音辅助、'
                 '历史迁移（repareFinsh）——<b>不属任何业务主干</b>。</li>'
                 '</ul>'
                 '<div class="note"><b>这一步补的是「证据结构」而非「缺的那份料」：</b>'
                 '把 179 个对象的<b>语义与理解状态</b>逐条挂到业务链上，让 E1 的每条主干都能看到'
                 '「哪些对象已读到完整正文、它们的业务语义是什么、还卡在哪一步」。'
                 '实际采用版本、事件实现、外层事务与企业案例<b>仍需外部材料</b>（G/REAL），不因本页而闭环。</div></div>')

    parts.append('<div class="card" id="dist"><h2>归位分布</h2>'
                 '<div class="diagram">' + svg_bymain(rows) + '</div>'
                 '<div class="diagram" style="margin-top:18px">' + svg_method(rows) + '</div></div>')

    # 按主干归位
    parts.append('<div class="card" id="bymain"><h2>按主干归位</h2>')
    for pid in ORDER:
        objs = [r for r in rows if pid in r["mains"]]
        if not objs:
            continue
        with48 = sum(1 for r in objs if r["has48"] == "是")
        parts.append(f'<h3 style="margin-top:16px">{pid} · {esc(MAIN_NAMES[pid])} '
                     f'<span class="tag g">{len(objs)} 个对象</span> '
                     f'<span class="tag a">含 48 语义 {with48}</span></h3>')
        parts.append('<div class="tagrow">' + "".join(
            f'<span class="tag {"d" if r["method"]=="工具" else ("l" if r["method"]=="推断" else "g")}">'
            f'{esc(r["obj"])}{"（工具）" if r["method"]=="工具" else ""}</span>' for r in objs) + '</div>')
    parts.append('</div>')

    # 179 台账
    parts.append('<div class="card" id="ledger"><h2>179 对象台账</h2>'
                 '<p>对象 × 类型 × 归位 × 理解状态 × 48 逐对象语义。语义为 48 台账原文的忠实转写。</p>'
                 '<div style="overflow:auto"><table><thead><tr>'
                 '<th>对象</th><th>类型</th><th>主干</th><th>归位</th><th>行</th><th>条件</th><th>事务</th>'
                 '<th>理解状态</th><th>48 语义（输入/输出真实口径）</th><th>理解边界 / 案例要点</th>'
                 '</tr></thead><tbody>')
    for r in rows:
        mains = " / ".join(r["mains"]) or "—"
        cls = {"直接": "", "推断": "style='color:#b45309'", "工具": "style='color:#64748b'"}.get(r["method"], "")
        parts.append(f'<tr><td><code>{esc(r["obj"])}</code></td><td>{esc(r["type"])}</td>'
                     f'<td>{esc(mains)}</td><td {cls}>{esc(r["method"])}</td>'
                     f'<td>{esc(r["lines"])}</td><td>{esc(r["conds"])}</td><td>{esc(r["txn"])}</td>'
                     f'<td>{esc(r["state"])}</td><td>{esc(r["sem"]) or "—"}</td><td>{esc(r["bnd"]) or "—"}</td></tr>')
    parts.append('</tbody></table></div></div>')

    parts.append('<div class="card" id="foot"><h2>边界与只读声明</h2><ul>'
                 '<li>本页由 <b>48 台账</b> + <b>179 源码对象复核目录</b> + 本目录既有链路/案例矩阵<b>再组织生成</b>，无新增观测。</li>'
                 '<li>48 语义<b>忠实转写</b>，未替企业改写规则；「直接/推断/工具」为归位方式，不代表业务规则已验证。</li>'
                 '<li><b>本页未做</b>：连库、运行客户端、抓 DMV、观测客户端行为、向 7688 提交登录。</li>'
                 '</ul>'
                 '<footer>生成：2026-10-11 ｜ 归属：MES业务流程串联/ ｜ '
                 '来源：48 台账 + 179 复核目录 + 既有链路矩阵 ｜ 只读声明：未连库、未运行客户端、未写 生产环境。</footer></div>')

    parts.append('</main></div></body></html>')
    return "\n".join(parts)


# ---------------------------------------------------------------- Markdown
def build_markdown(rows):
    m = collections.Counter(r["method"] for r in rows)
    has48 = sum(1 for r in rows if r["has48"] == "是")
    d = []
    d.append("# E7 · 对象语义台账归位（48 台账 + 179 复核目录）\n")
    d.append("> 归属：`MES业务流程串联/文档/`｜生成：2026-10-11｜**只读**\n")
    d.append("\n## 1. 这是什么\n")
    d.append("把此前只被引用几处的两块本机材料并入串联：**48 台账**（179 对象逐对象语义 / 边界）"
             "与 **179 源码对象复核目录**（类型 / 行数 / 条件行 / 显式事务线索 / 理解状态），"
             "按对象归位到主干 P1…P12 + S1…S3。\n")
    d.append("\n## 2. 三级归位\n")
    d.append("- **直接**：对象在流程/案例矩阵的「存储过程」列 → 精确命中主干与案例。\n")
    d.append("- **推断**：矩阵未列出的报表过程 / 视图 / 编辑器，按名族 + 48 语义归到主干。\n")
    d.append("- **工具**：数据库图表工具 / 系统日志 / 历史迁移 → 非业务流程。\n")
    d.append(f"\n统计：共 **{len(rows)}** 对象 = 直接 **{m.get('直接',0)}** / 推断 **{m.get('推断',0)}** / "
             f"工具 **{m.get('工具',0)}**；其中 **{has48}** 个有 48 逐对象语义。\n")
    d.append("\n## 3. 按主干归位\n")
    d.append("| 主干 | 名称 | 对象数 | 含 48 语义 |\n|---|---|--:|--:|\n")
    for pid in ORDER:
        objs = [r for r in rows if pid in r["mains"]]
        if not objs:
            continue
        d.append(f"| {pid} | {MAIN_NAMES[pid]} | {len(objs)} | {sum(1 for r in objs if r['has48']=='是')} |\n")
    d.append("\n## 4. 全量台账\n")
    d.append("| 对象 | 类型 | 主干 | 归位 | 行 | 条件 | 事务 | 理解状态 | 48 语义 | 边界 |\n")
    d.append("|---|---|---|---|--:|--:|--:|---|---|---|\n")
    for r in rows:
        mains = " / ".join(r["mains"]) or "—"
        d.append(f"| `{r['obj']}` | {r['type']} | {mains} | {r['method']} | {r['lines']} | {r['conds']} | "
                 f"{r['txn']} | {r['state']} | {r['sem'] or '—'} | {r['bnd'] or '—'} |\n")
    d.append("\n## 5. 边界\n")
    d.append("- 48 语义**忠实转写**，未替企业改写规则；归位方式不代表业务规则已验证。\n")
    d.append("- 实际采用版本、事件实现、外层事务与企业案例仍需外部材料（G/REAL），不因本页而闭环。\n")
    d.append("\n> 可视化见上级 `MES_对象语义台账.html`。\n")
    return {"E7_对象语义台账归位.md": "".join(d)}


# ---------------------------------------------------------------- CSV
def build_csvs(rows):
    out = {}
    hdr = ["对象", "类型", "主干", "归位方式", "关联案例", "行数", "条件行数", "显式事务线索行数",
           "理解状态", "48语义", "理解边界"]
    body = []
    for r in rows:
        body.append([r["obj"], r["type"], " / ".join(r["mains"]), r["method"], " / ".join(r["real"]),
                     r["lines"], r["conds"], r["txn"], r["state"], r["sem"], r["bnd"]])
    out["对象语义台账.csv"] = (hdr, body)

    a = []
    for pid in ORDER:
        objs = [r for r in rows if pid in r["mains"]]
        if not objs:
            continue
        a.append([pid, MAIN_NAMES[pid], len(objs),
                  sum(1 for r in objs if r["method"] == "直接"),
                  sum(1 for r in objs if r["method"] == "推断"),
                  sum(1 for r in objs if r["method"] == "工具"),
                  sum(1 for r in objs if r["has48"] == "是")])
    out["对象归位汇总.csv"] = (["主干ID", "名称", "对象数", "直接", "推断", "工具", "含48语义"], a)
    return out


def main():
    rows = build_rows()
    n = len(rows)
    m = collections.Counter(r["method"] for r in rows)

    html_path = os.path.join(BASE, "MES_对象语义台账.html")
    with io.open(html_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(norm(build_html(rows)))
    print("HTML ->", html_path)

    for name, content in build_markdown(rows).items():
        with io.open(os.path.join(DOCDIR, name), "w", encoding="utf-8", newline="\n") as f:
            f.write(norm(content))
        print("MD   ->", name)

    for name, (hdr, body) in build_csvs(rows).items():
        with io.open(os.path.join(DATADIR, name), "w", encoding="utf-8-sig", newline="") as f:
            w = csv.writer(f)
            w.writerow(hdr)
            w.writerows([[norm(c) for c in row] for row in body])
        print("CSV  ->", name, "(%d rows)" % len(body))

    print("归位：直接 %d / 推断 %d / 工具 %d / 未归 %d（共 %d）"
          % (m.get("直接", 0), m.get("推断", 0), m.get("工具", 0), m.get("未归", 0), n))


if __name__ == "__main__":
    main()

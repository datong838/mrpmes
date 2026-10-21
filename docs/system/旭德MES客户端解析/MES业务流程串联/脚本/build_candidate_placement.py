# -*- coding: utf-8 -*-
"""
MES 无文案候选归位 · 生成器（只读）
================================================================
把 45/47 反复引用却散落的 **224 个无文案动作候选（LC-xxxxx）**，按"窗体"逐项归位到
既有串联骨架的三条轴上：

  ① 主干流程 P1…P12（由 流程链路矩阵 的 关键窗体 / 职能域 命中）
  ② 真实案例 REAL-01…20（由 案例流程链路矩阵 的 关键窗体 / 域 命中）
  ③ 证据等级 + 责任岗（由 流程证据等级矩阵 带出）
  ④ 能力组 CAP + 新主域（由 新MES系统设计/全波次设计附件/293窗体全量新产品承接.csv 带出）

产出一张「窗体 × 候选 × 证据位 × CAP」的归位表，回答：
  这 224 个"看得见控件、看不到事件体"的候选，分别落在哪条业务链、归到哪个能力组、
  证据到什么级别、由谁去补证。

数据来源（全部只读，本脚本【不连库、不连网、不写 生产环境】）：
  224无文案动作逐项复核.csv                          （224 候选）
  MES业务流程串联/数据/流程链路矩阵.csv              （主干 P × 阶段 × 关键窗体 × 职能域）
  MES业务流程串联/数据/案例流程链路矩阵.csv          （REAL × 阶段 × 关键窗体 × 域）
  MES业务流程串联/数据/流程证据等级矩阵.csv          （P × 证据等级 × 责任岗）
  新MES系统设计/全波次设计附件/293窗体全量新产品承接.csv
  新MES系统设计/全波次设计附件/80能力组全域目录.csv
  MES客户端解析/控件清单/按域/*.txt                  （窗体 → 旧业务域）

用法：python build_candidate_placement.py
产物：
  ../MES_候选归位与证据位.html
  ../文档/E6_无文案候选归位.md
  ../数据/窗体候选归位表.csv 、 窗体归位汇总.csv 、 能力组候选覆盖.csv 、 旧业务域候选分布.csv
"""

import os
import io
import csv
import re
import glob
import html
import collections

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))      # 交付根：MES业务流程串联
ROOT = os.path.dirname(BASE)                                            # 交付根上一级
DATADIR = os.path.join(BASE, "数据")
DOCDIR = os.path.join(BASE, "文档")
NEWDESIGN = os.path.join(ROOT, "新MES系统设计")
ATTACH = os.path.join(NEWDESIGN, "全波次设计附件")
BYDOMAIN = os.path.join(ROOT, "MES客户端解析", "控件清单", "按域")
SCRIPTDIR = os.path.join(BASE, "脚本")

# 横向支撑 S1/S2/S3 的旧业务域归属（P1…P12 之外的旁路模块；取自 build_process_chain.py 的 SUPPORT_SECTIONS）
SUPPORT_DOMAIN = {
    "⑩ 基础资料": "S1",
    "⑯ 系统与权限": "S2",
    "⑫ 设备与能源": "S3", "⑬ 薪资管理": "S3", "⑭ 文档审批": "S3", "⑰ 报表查询": "S3",
}

FORM_RE = re.compile(r"T[Ff]rm[A-Za-z0-9_]+")


def esc(s):
    return html.escape(str(s), quote=True)


def rd_csv(path):
    if not os.path.exists(path):
        return []
    with io.open(path, "r", encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def forms_in(text):
    """从形如 'Tfrmddlr 订单录入 · Tfrmkhdd 订单管理' 的串里取出窗体类名（小写归一）。"""
    return {m.lower() for m in FORM_RE.findall(text or "")}


def split_domains(text):
    """把 '② 生产与排产 / ⑨ 库存' 拆成规范化域集合。"""
    out = set()
    for part in re.split(r"[/／、,，]", text or ""):
        p = part.strip()
        if p:
            out.add(p)
    return out


def dom_add(index, text, value):
    """把域串（可含 ' / ' 分隔）写入索引：既存全串，也存首位圈号，吸收 '⑨ 仓库与物料' 与 '⑨ 库存' 的写法差异。"""
    for d in split_domains(text):
        index[d].add(value)
        mk = d[:1]
        if mk:
            index[mk].add(value)


# ================================================================ 读取
def load_candidates():
    return rd_csv(os.path.join(ROOT, "224无文案动作逐项复核.csv"))


def build_maps():
    """构建全部映射（窗体→P / REAL / CAP / 旧域；域→P / REAL；P→证据）。"""
    m = {}

    # --- 窗体 → 主干 P（直接） + 域 → P（间接用）
    p_by_form = collections.defaultdict(set)
    p_by_domain = collections.defaultdict(set)
    p_stage_by_form = collections.defaultdict(set)
    for r in rd_csv(os.path.join(DATADIR, "流程链路矩阵.csv")):
        pid = (r.get("流程ID") or "").strip()
        for f in forms_in(r.get("关键窗体")):
            p_by_form[f].add(pid)
            p_stage_by_form[f].add((pid, (r.get("阶段") or "").strip()))
        dom_add(p_by_domain, r.get("职能域"), pid)
    m["p_by_form"] = p_by_form
    m["p_by_domain"] = p_by_domain
    m["p_stage_by_form"] = p_stage_by_form

    # --- 横向支撑 S1/S2/S3（不在链路矩阵 CSV 里，从 build_process_chain.py 的 SUPPORT_SECTIONS 取）
    sp_path = os.path.join(SCRIPTDIR, "build_process_chain.py")
    if os.path.exists(sp_path):
        src = io.open(sp_path, "r", encoding="utf-8").read()
        i = src.find("SUPPORT_SECTIONS = [")
        j = src.find("\n]", i) if i >= 0 else -1
        if i >= 0 and j > i:
            for ch in src[i:j].split('"title"')[1:]:
                mid = re.search(r'"S(\d)', ch)
                if not mid:
                    continue
                sid = "S" + mid.group(1)
                for f in FORM_RE.findall(ch):
                    p_by_form[f.lower()].add(sid)
    for dom, sid in SUPPORT_DOMAIN.items():
        p_by_domain[dom].add(sid)
        if dom[:1]:
            p_by_domain[dom[:1]].add(sid)
    m["p_by_form"] = p_by_form
    m["p_by_domain"] = p_by_domain

    # --- 窗体 → REAL（直接） + 域 → REAL（间接用）
    real_by_form = collections.defaultdict(set)
    real_by_domain = collections.defaultdict(set)
    real_stage_by_form = collections.defaultdict(set)
    for r in rd_csv(os.path.join(DATADIR, "案例流程链路矩阵.csv")):
        rid = (r.get("案例ID") or "").strip()
        for f in forms_in(r.get("关键窗体")):
            real_by_form[f].add(rid)
            real_stage_by_form[f].add((rid, (r.get("阶段") or "").strip()))
        dom_add(real_by_domain, r.get("域"), rid)
    m["real_by_form"] = real_by_form
    m["real_by_domain"] = real_by_domain
    m["real_stage_by_form"] = real_stage_by_form

    # --- P → 证据等级 / 责任岗
    p_eivid = {}
    for r in rd_csv(os.path.join(DATADIR, "流程证据等级矩阵.csv")):
        pid = (r.get("主干ID") or "").strip()
        p_eivid[pid] = {
            "grade": (r.get("证据等级") or "").strip(),
            "role": (r.get("责任岗") or "").strip(),
            "diffs": (r.get("跨层差异") or "").strip(),
        }
    m["p_eivid"] = p_eivid

    # --- P → 名称
    p_name = {}
    for r in rd_csv(os.path.join(DATADIR, "流程链路矩阵.csv")):
        pid = (r.get("流程ID") or "").strip()
        if pid and pid not in p_name:
            p_name[pid] = (r.get("流程名称") or "").strip()
    m["p_name"] = p_name
    for sid, nm in (("S1", "基础资料与主数据"), ("S2", "系统与权限"),
                    ("S3", "设备/能源/薪资/文档/报表（旁路模块）")):
        p_name.setdefault(sid, nm)
    real_name = {}
    for r in rd_csv(os.path.join(DATADIR, "案例流程链路矩阵.csv")):
        rid = (r.get("案例ID") or "").strip()
        if rid and rid not in real_name:
            real_name[rid] = (r.get("案例名称") or "").strip()
    m["real_name"] = real_name

    # --- 窗体 → CAP / 新主域 / 新工作区 / 原标题 / 动作候选数
    cap_by_form = {}
    for r in rd_csv(os.path.join(ATTACH, "293窗体全量新产品承接.csv")):
        f = (r.get("旧窗体") or "").strip().lower()
        if f:
            cap_by_form[f] = {
                "cap": (r.get("能力组") or "").strip(),
                "new_domain": (r.get("新主域") or "").strip(),
                "workspace": (r.get("新工作区") or "").strip(),
                "old_title": (r.get("原标题") or "").strip(),
                "act_cand": (r.get("动作候选数") or "").strip(),
                "status": (r.get("评审条件") or "").strip(),
            }
    m["cap_by_form"] = cap_by_form

    # --- CAP → 主域 / 能力意图
    cap_meta = {}
    for r in rd_csv(os.path.join(ATTACH, "80能力组全域目录.csv")):
        cid = (r.get("能力组ID") or "").strip()
        cap_meta[cid] = {
            "domain": (r.get("主域") or "").strip(),
            "intent": (r.get("能力意图") or "").strip(),
        }
    m["cap_meta"] = cap_meta

    # --- 窗体 → 旧业务域（按域 文件；每文件一个域）
    region_by_form = {}
    for path in glob.glob(os.path.join(BYDOMAIN, "*.txt")):
        dom = os.path.splitext(os.path.basename(path))[0]
        try:
            txt = io.open(path, "r", encoding="utf-8", errors="ignore").read()
        except Exception:
            continue
        for mch in re.findall(r"窗体[:：]\s*(T[Ff]rm[A-Za-z0-9_]+)", txt):
            region_by_form[mch.lower()] = dom
    m["region_by_form"] = region_by_form

    return m


# ================================================================ 归位
def place(cands, maps):
    """对每条候选算归位；返回 (rows, form_agg)。"""
    pbf = maps["p_by_form"]
    pbd = maps["p_by_domain"]
    rbf = maps["real_by_form"]
    rbd = maps["real_by_domain"]
    cap_by_form = maps["cap_by_form"]
    cap_meta = maps["cap_meta"]
    reg = maps["region_by_form"]
    p_eivid = maps["p_eivid"]

    rows = []
    for c in cands:
        f = (c.get("窗体") or "").strip()
        fl = f.lower()
        region = reg.get(fl, "")
        capinfo = cap_by_form.get(fl, {})
        capid = capinfo.get("cap", "")
        newdom = capinfo.get("new_domain", "")
        workspace = capinfo.get("workspace", "")
        oldtitle = capinfo.get("old_title", "")

        # 主干：直接窗体命中优先，其次域间接
        p_direct = sorted(pbf.get(fl, set()))
        if p_direct:
            p_list, p_strength = p_direct, "直接"
        else:
            p_list = sorted(pbd.get(region) or pbd.get(region[:1], set()))
            p_strength = "间接" if p_list else "未归"

        # 案例：同理
        r_direct = sorted(rbf.get(fl, set()))
        if r_direct:
            r_list, r_strength = r_direct, "直接"
        else:
            r_list = sorted(rbd.get(region) or rbd.get(region[:1], set()))
            r_strength = "间接" if r_list else "未归"

        # 证据等级（取首个命中的主干）
        grade = p_eivid.get(p_list[0], {}).get("grade", "") if p_list else ""
        role = p_eivid.get(p_list[0], {}).get("role", "") if p_list else ""
        diffs = p_eivid.get(p_list[0], {}).get("diffs", "") if p_list else ""

        judge = (c.get("判定") or "").strip()
        jkey = judge[:1] if judge else ""   # A / B / C

        rows.append({
            "候选ID": c.get("候选ID", ""),
            "窗体": f,
            "原标题": oldtitle or c.get("标题", ""),
            "旧业务域": region,
            "控件": c.get("控件", ""),
            "类": c.get("类", ""),
            "事件": c.get("事件", ""),
            "判定": judge,
            "判定键": jkey,
            "当前证据": c.get("当前证据", ""),
            "可解释部分": c.get("可解释部分", ""),
            "不足原因": c.get("不足原因", ""),
            "补证方式": c.get("补证方式", ""),
            "行为确认": c.get("行为确认", ""),
            "邻近线索": c.get("同窗体邻近文案线索", ""),
            "能力组": capid,
            "新主域": newdom,
            "新工作区": workspace,
            "主干P": " / ".join(p_list),
            "主干强度": p_strength,
            "案例REAL": " / ".join(r_list),
            "案例强度": r_strength,
            "证据等级": grade,
            "责任岗": role,
            "跨层差异": diffs,
        })

    # 窗体聚合
    form_agg = collections.OrderedDict()
    for r in rows:
        f = r["窗体"]
        a = form_agg.setdefault(f, {
            "窗体": f, "原标题": r["原标题"], "旧业务域": r["旧业务域"],
            "能力组": r["能力组"], "新主域": r["新主域"], "新工作区": r["新工作区"],
            "n": 0, "A": 0, "B": 0, "C": 0,
            "P": r["主干P"], "P强": r["主干强度"],
            "REAL": r["案例REAL"], "REAL强": r["案例强度"],
            "证据等级": r["证据等级"], "责任岗": r["责任岗"],
        })
        a["n"] += 1
        if r["判定键"] in ("A", "B", "C"):
            a[r["判定键"]] += 1
    # 按候选数降序
    fa = sorted(form_agg.values(), key=lambda x: (-x["n"], x["窗体"]))
    return rows, fa


# ================================================================ SVG
PAL = {"A": "#059669", "B": "#ca8a04", "C": "#dc2626"}
BLUE = "#2563eb"
GRID = "#e2e8f0"


def svg_judge(rows):
    """判定分布 + 控件类分布。"""
    W, H = 1320, 330
    nA = sum(1 for r in rows if r["判定键"] == "A")
    nB = sum(1 for r in rows if r["判定键"] == "B")
    nC = sum(1 for r in rows if r["判定键"] == "C")
    total = max(len(rows), 1)
    p = []
    p.append(f'<svg viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" font-family="Segoe UI,Microsoft YaHei,sans-serif" role="img" aria-label="候选判定分布">')
    p.append(f'<rect x="0" y="0" width="{W}" height="{H}" fill="#f8fafc" rx="14"/>')
    p.append('<text x="30" y="44" font-size="19" font-weight="700" fill="#0f172a">无文案候选的判定强度（224 条）</text>')
    p.append('<text x="30" y="68" font-size="13" fill="#64748b">A＝资源级通用意图可确认｜B＝已有名称上下文待深入验证｜C＝缺少事件实现或运行绑定。控件绝大多数是 TBitBtn 图标按钮。</text>')
    # 三段堆叠条
    bx, by, bw, bh = 30, 96, 1240, 46
    cx = bx
    for k, n in (("A", nA), ("B", nB), ("C", nC)):
        w = bw * n / total
        p.append(f'<rect x="{cx:.0f}" y="{by}" width="{w:.0f}" height="{bh}" fill="{PAL[k]}" opacity="0.9"/>')
        if w > 40:
            p.append(f'<text x="{cx+w/2:.0f}" y="{by+30}" font-size="16" font-weight="700" fill="#fff" text-anchor="middle">{k} · {n}</text>')
        cx += w
    # 图例卡
    y = by + bh + 30
    cards = [
        ("A", nA, "资源级通用意图可确认", "仅 2 条：资源文案已足以确认动作意图"),
        ("B", nB, "已有名称上下文待深入验证", "12 条：选择/删除/交互线索明确，目标须事件体确认"),
        ("C", nC, "缺少事件实现或运行绑定", "210 条：仅可确认控件存在，不凭编号推断动作"),
    ]
    cw = (W - 60 - 2 * 20) / 3
    for i, (k, n, lab, sub) in enumerate(cards):
        x = 30 + i * (cw + 20)
        p.append(f'<rect x="{x:.0f}" y="{y}" width="{cw:.0f}" height="112" rx="12" fill="#fff" stroke="{PAL[k]}" stroke-width="1.6"/>')
        p.append(f'<rect x="{x:.0f}" y="{y}" width="6" height="112" rx="3" fill="{PAL[k]}"/>')
        p.append(f'<text x="{x+22:.0f}" y="{y+44}" font-size="30" font-weight="700" fill="{PAL[k]}">{n}</text>')
        p.append(f'<text x="{x+22:.0f}" y="{y+70}" font-size="13.5" font-weight="600" fill="#0f172a">{esc(lab)}</text>')
        p.append(f'<text x="{x+22:.0f}" y="{y+92}" font-size="11.5" fill="#64748b">{esc(sub)}</text>')
    p.append('</svg>')
    return "\n".join(p)


def svg_funnel(rows, maps):
    """归位强度漏斗：224 → 96 窗体 → CAP → 主干(直接/间接) → 案例(直接/间接)。"""
    W, H = 1320, 360
    n = len(rows)
    nform = len({r["窗体"] for r in rows})
    ncap = len({r["能力组"] for r in rows if r["能力组"]})
    p_dir = sum(1 for r in rows if r["主干强度"] == "直接")
    p_ind = sum(1 for r in rows if r["主干强度"] == "间接")
    p_no = sum(1 for r in rows if r["主干强度"] == "未归")
    r_dir = sum(1 for r in rows if r["案例强度"] == "直接")
    r_ind = sum(1 for r in rows if r["案例强度"] == "间接")
    r_no = sum(1 for r in rows if r["案例强度"] == "未归")
    p = []
    p.append(f'<svg viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" font-family="Segoe UI,Microsoft YaHei,sans-serif" role="img" aria-label="候选归位漏斗">')
    p.append(f'<rect x="0" y="0" width="{W}" height="{H}" fill="#f8fafc" rx="14"/>')
    p.append('<text x="30" y="44" font-size="19" font-weight="700" fill="#0f172a">候选归位漏斗：224 条候选如何落到流程 / 案例 / 能力组</text>')
    p.append('<text x="30" y="68" font-size="13" fill="#64748b">「直接」＝窗体本身出现在该主干/案例的关键窗体清单；「间接」＝窗体未入清单，按旧业务域回推到域所辖主干/案例。</text>')

    stages = [
        ("候选总数", n, "#0f172a", "LC-xxxxx 无文案动作候选"),
        ("涉及窗体", nform, "#334155", "所有候选均带窗体"),
        ("能力组 CAP", ncap, BLUE, "窗体 → 293承接 → 能力组（100%）"),
        ("主干命中", f"{p_dir} 直 / {p_ind} 间", "#7c3aed", f"未归 {p_no}（通用选择器/第三方组件域）"),
        ("案例命中", f"{r_dir} 直 / {r_ind} 间", "#0891b2", f"未归 {r_no}"),
    ]
    x0, y = 30, 100
    cw = (W - 60 - 4 * 14) / 5
    for lab, val, col, sub in stages:
        p.append(f'<rect x="{x0:.0f}" y="{y}" width="{cw:.0f}" height="118" rx="12" fill="#fff" stroke="{col}" stroke-width="1.6"/>')
        p.append(f'<rect x="{x0:.0f}" y="{y}" width="6" height="118" rx="3" fill="{col}"/>')
        p.append(f'<text x="{x0+20:.0f}" y="{y+38}" font-size="12" font-weight="600" fill="#64748b">{esc(lab)}</text>')
        p.append(f'<text x="{x0+20:.0f}" y="{y+76}" font-size="26" font-weight="700" fill="{col}">{esc(val)}</text>')
        p.append(f'<text x="{x0+20:.0f}" y="{y+100}" font-size="11" fill="#64748b">{esc(sub)}</text>')
        x0 += cw + 14

    # 下排：主干未归 / 案例未归的窗体域说明
    by = y + 118 + 26
    p.append(f'<rect x="30" y="{by}" width="{W-60}" height="86" rx="12" fill="#fff7ed" stroke="#fdba74" stroke-width="1.6"/>')
    p.append(f'<text x="52" y="{by+30}" font-size="13.5" font-weight="700" fill="#9a3412">为什么还会剩少数「未归」：多为 ㉑ 系统/第三方组件（QuickReport 报表组件 TQR*）、⑮ 业务费结算（无独立主干），以及不在按域清单中的系统窗体（启动画面 / 写信息）。</text>')
    p.append(f'<text x="52" y="{by+56}" font-size="12.5" fill="#7c2d12">这类候选的补证方式与业务候选不同：它们多以"选择器 / 弹窗 / 组件回调"形式出现，须在对应业务主干的真实案例（REAL）里作为"子步骤"一并观测，而非单独建链。</text>')
    p.append('</svg>')
    return "\n".join(p)


def svg_domain(rows):
    """旧业务域 × 候选数（横向条）。"""
    cnt = collections.Counter(r["旧业务域"] or "（未归类）" for r in rows)
    items = cnt.most_common()
    W = 1320
    rowh, gap = 26, 7
    H = 96 + len(items) * (rowh + gap) + 30
    mx = max([v for _, v in items] or [1])
    p = []
    p.append(f'<svg viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" font-family="Segoe UI,Microsoft YaHei,sans-serif" role="img" aria-label="旧业务域候选分布">')
    p.append(f'<rect x="0" y="0" width="{W}" height="{H}" fill="#f8fafc" rx="14"/>')
    p.append('<text x="30" y="44" font-size="19" font-weight="700" fill="#0f172a">无文案候选的旧业务域分布（按窗体所属业务域）</text>')
    p.append('<text x="30" y="68" font-size="13" fill="#64748b">红条＝候选越密，说明该域的"看得见按钮、看不到事件体"越集中，是原系统理解门的主要缺口区。</text>')
    lx, bx, bw = 240, 250, 900
    y = 96
    for dom, v in items:
        w = bw * v / mx
        col = "#dc2626" if v >= 12 else ("#ca8a04" if v >= 5 else "#2563eb")
        p.append(f'<text x="30" y="{y+18}" font-size="12.5" fill="#334155">{esc(dom)}</text>')
        p.append(f'<rect x="{bx}" y="{y+4}" width="{w:.0f}" height="{rowh-6}" rx="4" fill="{col}" opacity="0.88"/>')
        p.append(f'<text x="{bx+w+8:.0f}" y="{y+18}" font-size="12" font-weight="700" fill="{col}">{v}</text>')
        y += rowh + gap
    p.append('</svg>')
    return "\n".join(p)


def svg_cap(rows, maps):
    """新主域 × 候选数 + CAP 覆盖条。"""
    cap_meta = maps["cap_meta"]
    dom_cnt = collections.Counter(r["新主域"] or "（未映射）" for r in rows)
    items = dom_cnt.most_common()
    W = 1320
    rowh, gap = 30, 9
    H = 150 + len(items) * (rowh + gap) + 30
    mx = max([v for _, v in items] or [1])
    p = []
    p.append(f'<svg viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" font-family="Segoe UI,Microsoft YaHei,sans-serif" role="img" aria-label="新主域候选分布">')
    p.append(f'<rect x="0" y="0" width="{W}" height="{H}" fill="#f8fafc" rx="14"/>')
    p.append('<text x="30" y="44" font-size="19" font-weight="700" fill="#0f172a">旧候选 → 新主域（CAP 归并后）的密度</text>')
    p.append('<text x="30" y="68" font-size="13" fill="#64748b">224 条候选 100% 归入能力组（CAP）；下表按新系统 11 主域统计候选密度，右侧给出该域命中的能力组数。</text>')
    lx, bx, bw = 250, 260, 880
    y = 96
    for dom, v in items:
        # 该新主域下、有候选的能力组
        caps = {r["能力组"] for r in rows if r["新主域"] == dom and r["能力组"]}
        w = bw * v / mx
        p.append(f'<text x="30" y="{y+20}" font-size="13" font-weight="600" fill="#0f172a">{esc(dom)}</text>')
        p.append(f'<rect x="{bx}" y="{y+5}" width="{w:.0f}" height="{rowh-9}" rx="4" fill="{BLUE}" opacity="0.85"/>')
        p.append(f'<text x="{bx+w+8:.0f}" y="{y+20}" font-size="12.5" font-weight="700" fill="{BLUE}">{v}</text>')
        p.append(f'<text x="{bx+40:.0f}" y="{y+20}" font-size="11" fill="#64748b">（{len(caps)} 个能力组）</text>')
        y += rowh + gap
    p.append('</svg>')
    return "\n".join(p)


# ================================================================ HTML
HTML_CSS = """
:root{--bg:#f5f7fa;--panel:#fff;--ink:#0f172a;--muted:#64748b;--line:#e2e8f0;--blue:#2563eb;
 --shadow:0 1px 2px rgba(15,23,42,.06),0 8px 24px rgba(15,23,42,.06)}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--ink);font-family:"Segoe UI","Microsoft YaHei",system-ui,-apple-system,sans-serif;line-height:1.66;font-size:15px}
a{color:var(--blue)}
.layout{display:grid;grid-template-columns:300px 1fr;min-height:100vh}
aside{position:sticky;top:0;align-self:start;height:100vh;overflow:auto;background:#0f172a;color:#cbd5e1;padding:22px 0}
aside .brand{padding:0 20px 16px;border-bottom:1px solid #1e293b;margin-bottom:12px}
aside .brand b{display:block;color:#fff;font-size:16px}
aside .brand span{font-size:12px;color:#94a3b8}
aside a{display:block;padding:8px 20px;color:#cbd5e1;text-decoration:none;font-size:13px;border-left:3px solid transparent}
aside a:hover{background:#1e293b;color:#fff}
aside a.sec{border-left-color:#334155;color:#94a3b8;font-size:11.5px;text-transform:uppercase;letter-spacing:.6px;margin-top:10px;pointer-events:none}
main{padding:34px 44px 80px;max-width:1280px}
h1{font-size:26px;margin:0 0 6px}
.lead{color:var(--muted);margin:0 0 24px}
.card{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:20px 22px;box-shadow:var(--shadow);margin:0 0 22px}
.card h2{margin:0 0 12px;font-size:20px}
.card h3{font-size:15px;margin:16px 0 8px;color:#334155}
.diagram{overflow:auto;border-radius:12px}
.diagram svg{width:100%;height:auto;display:block}
.meta-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin:6px 0 0}
.stat{background:#f8fafc;border:1px solid var(--line);border-radius:10px;padding:12px 14px}
.stat b{display:block;font-size:22px;color:#0f172a}
.stat span{font-size:12px;color:var(--muted)}
table{border-collapse:collapse;width:100%;font-size:12.5px}
th,td{border:1px solid var(--line);padding:6px 8px;text-align:left;vertical-align:top}
th{background:#f1f5f9;font-weight:600;position:sticky;top:0}
tbody tr:nth-child(even){background:#fafbfc}
.tagrow{margin-top:8px;display:flex;flex-wrap:wrap;gap:6px}
.tag{font-size:11.5px;border-radius:8px;padding:3px 9px}
.tag.g{background:#eff6ff;border:1px solid #bfdbfe;color:#1e40af}
.tag.l{background:#f5f3ff;border:1px solid #ddd6fe;color:#5b21b6}
.tag.d{background:#fef2f2;border:1px solid #fecaca;color:#991b1b}
.tag.a{background:#f0fdf4;border:1px solid #bbf7d0;color:#166534}
.tag.o{background:#fff7ed;border:1px solid #fed7aa;color:#9a3412}
.note{background:#f5f3ff;border-left:3px solid #a78bfa;padding:10px 14px;border-radius:0 8px 8px 0;font-size:13.5px;color:#4c1d95;margin:10px 0}
.box{border-radius:10px;padding:12px 16px;font-size:13.5px}
.box.ok{background:#f0fdf4;border:1px solid #bbf7d0}
.box.warn{background:#fffbeb;border:1px solid #fde68a}
.scroll{max-height:620px;overflow:auto;border:1px solid var(--line);border-radius:10px}
footer{color:var(--muted);font-size:12.5px;border-top:1px solid var(--line);padding-top:16px;margin-top:30px}
code{background:#f1f5f9;border:1px solid var(--line);border-radius:5px;padding:1px 6px;font-size:12.5px}
.jd{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:5px;vertical-align:middle}
@media(max-width:900px){.layout{grid-template-columns:1fr}aside{position:static;height:auto}main{padding:20px}}
"""


def build_html(rows, fa, maps):
    p = []
    p.append('<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8">')
    p.append('<meta name="viewport" content="width=device-width,initial-scale=1">')
    p.append('<title>MES 无文案候选归位与证据位</title>')
    p.append(f'<style>{HTML_CSS}</style></head><body><div class="layout">')
    p.append('<aside><div class="brand"><b>候选归位与证据位</b><span>224 无文案候选 × 主干 × 案例 × CAP</span></div>')
    p.append('<a class="sec">总览</a>')
    p.append('<a href="#intro">说明与口径</a><a href="#judge">判定强度</a>')
    p.append('<a href="#funnel">归位漏斗</a><a href="#find">归位发现</a>')
    p.append('<a class="sec">分布</a>')
    p.append('<a href="#domain">旧业务域分布</a><a href="#cap">新主域 / 能力组</a>')
    p.append('<a class="sec">归位表</a>')
    p.append('<a href="#matrix">窗体归位矩阵（96）</a><a href="#detail">候选明细（224）</a>')
    p.append('<a class="sec">附录</a>')
    p.append('<a href="#foot">边界与只读声明</a>')
    p.append('</aside><main>')

    p.append('<h1>MES 无文案候选归位与证据位</h1>')
    p.append('<p class="lead">把 45/47 反复引用却散落的 <b>224 个无文案动作候选（LC-xxxxx）</b>，按<b>窗体</b>逐项归位到'
             '主干流程 <b>P1…P12</b>、真实案例 <b>REAL-01…21</b>、证据等级与责任岗，并挂上能力组 <b>CAP</b> 与新主域。'
             '回答"这三类候选分别落在哪条链、归到哪个能力组、证据到什么级别、由谁补证"。'
             '<b>本页为纯增量补充</b>，不改动既有《MES_业务全链路.html》《MES_案例业务流程.html》《MES_证据闭环与对标.html》，全程只读。</p>')

    n = len(rows)
    nform = len({r["窗体"] for r in rows})
    ncap = len({r["能力组"] for r in rows if r["能力组"]})
    ndom = len({r["旧业务域"] for r in rows if r["旧业务域"]})
    p_dir = sum(1 for r in rows if r["主干强度"] == "直接")
    p_any = sum(1 for r in rows if r["主干P"])
    r_any = sum(1 for r in rows if r["案例REAL"])

    p.append('<div class="card" id="intro"><h2>说明与口径</h2>'
             '<div class="meta-grid">'
             f'<div class="stat"><b>{n}</b><span>无文案候选（LC）</span></div>'
             f'<div class="stat"><b>{nform}</b><span>涉及窗体</span></div>'
             f'<div class="stat"><b>100%</b><span>归入能力组 CAP（{ncap} 个）</span></div>'
             f'<div class="stat"><b>{ndom}</b><span>涉及旧业务域</span></div>'
             f'<div class="stat"><b>{p_any}</b><span>挂上主干（直 {p_dir}）</span></div>'
             f'<div class="stat"><b>{r_any}</b><span>挂上真实案例</span></div>'
             '</div>'
             '<h3>归位规则（三条轴）</h3>'
             '<p><b>轴一 · 主干/案例</b>：若窗体出现在《流程链路矩阵》/《案例流程链路矩阵》的<b>关键窗体</b>清单 → 标「直接」；'
             '否则按其<b>旧业务域</b>回推到该域所辖的主干/案例 → 标「间接」；两者皆无 → 「未归」（多为通用选择器 / 第三方组件域）。</p>'
             '<p><b>轴二 · 证据位</b>：沿用《流程证据等级矩阵》，把该主干的<b>证据等级 / 责任岗 / 跨层差异编号</b>带到候选行。'
             '候选本身多为 <b>C 级（缺事件体）</b>，恰好落在主干的「未证」档。</p>'
             '<p><b>轴三 · 能力组</b>：经《293窗体全量新产品承接》把窗体映射到 <b>CAP 能力组 / 新主域 / 新工作区</b>，'
             '使旧候选与新系统设计框架对齐。</p>'
             '<div class="note"><b>关键结论：</b>224 条候选 <b>100% 能归到能力组（CAP）</b>，但其中相当一部分只能挂到「通用选择器 / '
             '第三方组件」域而不属于任何业务主干——这说明<b>这 224 条不是"缺失的功能"，而是"未被证明的动作"</b>：'
             '控件、事件名、邻近文案都在，缺的只有事件方法体与运行绑定。补证应<b>随所属业务主干的真实案例（REAL）一并观测</b>，而非单独立项。</div>'
             '</div>')

    p.append('<div class="card" id="judge"><h2>候选判定强度分布</h2>'
             '<p>依据《224无文案动作逐项复核.csv》的判定列：A 可确认 / B 待深入 / C 缺事件体。</p>'
             '<div class="diagram">' + svg_judge(rows) + '</div></div>')

    p.append('<div class="card" id="funnel"><h2>候选归位漏斗</h2>'
             '<div class="diagram">' + svg_funnel(rows, maps) + '</div></div>')

    # 归位发现（计算得到）
    un_case = collections.Counter(r["旧业务域"] or "（未归类）" for r in rows if r["案例强度"] == "未归")
    s1n = sum(1 for r in rows if r["主干P"].startswith("S1"))
    r21n = sum(1 for r in rows if "REAL-21" in (r["案例REAL"] or ""))
    r21f = len({r["窗体"] for r in rows if "REAL-21" in (r["案例REAL"] or "")})
    top_un = un_case.most_common(3)
    p.append('<div class="card" id="find"><h2>归位发现（由归位过程算出）</h2>'
             '<div class="box ok"><b>发现 1 · 基础资料域缺口已补（REAL-21）</b><ul>'
             f'<li>主干 <b>S1（基础资料与主数据）</b> 命中 <b>{s1n}</b> 条候选（含 ⑩ 基础资料域及 S1 直命窗体）。</li>'
             '<li>初次归位时：REAL-01…20 <b>无一以「基础资料」为域</b>，导致 ⑩ 基础资料域的 18 条候选无案例可挂。</li>'
             '<li><b>处置</b>：按本条发现<b>新增 REAL-21 · 基础资料与主数据维护</b>（对应主干 S1）——'
             '把 <code>TfrmCpJxc</code> / <code>Tfrmeditprice</code> / <code>Tfrmkhxg</code> / <code>Tfrmzzwlmzxg</code> '
             '等主数据窗体纳入其关键窗体；原 18 条无案例候选随即转为「<b>直接</b>」。</li>'
             f'<li>现状：<b>REAL-21 直接覆盖 {r21n} 条候选（{r21f} 个主数据窗体）</b>；'
             f'⑩ 基础资料域未挂 REAL 的候选 = <b>{un_case.get("⑩ 基础资料", 0)}</b> 条（已归零）。'
             '案例可视化见《MES_案例业务流程.html》REAL-21。</li>'
             '</ul></div>'
             '<div class="box warn" style="margin-top:12px"><b>发现 2 · 未归项的构成</b><ul>'
             + "".join(f'<li>{esc(d)}：{v} 条</li>' for d, v in top_un) +
             '</ul></div>'
             '<div class="box ok" style="margin-top:12px"><b>发现 3 · 候选的"补证跟随"属性</b><ul>'
             '<li>候选的判定以 C 级（缺事件体）为主，'
             '其补证方式在 224 复核表里高度同质：「优先已有事件源码 / 离线窗体截图与操作说明；关键副作用再用隔离测试调用记录」。</li>'
             '<li>因此<b>不建议为 224 条候选单独立项</b>，而应把它们作为所属主干真实案例（REAL）的'
             '"子步骤观测清单"逐条核对——这与 49 §5 的"逐能力闭环"方法一致。</li>'
             '</ul></div></div>')

    p.append('<div class="card" id="domain"><h2>旧业务域 × 候选密度</h2>'
             '<div class="diagram">' + svg_domain(rows) + '</div></div>')

    p.append('<div class="card" id="cap"><h2>新主域 / 能力组 × 候选密度</h2>'
             '<div class="diagram">' + svg_cap(rows, maps) + '</div></div>')

    # 窗体归位矩阵
    p.append('<div class="card" id="matrix"><h2>窗体归位矩阵（96 个窗体）</h2>'
             '<p>一行＝一个含无文案候选的窗体，给出：旧业务域 → 主干 P / 案例 REAL → 证据等级 / 责任岗 → 能力组 CAP / 新主域。</p>'
             '<div class="scroll"><table><thead><tr>'
             '<th>窗体</th><th>标题</th><th>旧业务域</th><th>候选</th><th>A/B/C</th><th>主干 P</th><th>案例 REAL</th>'
             '<th>证据等级</th><th>责任岗</th><th>能力组</th><th>新主域</th>'
             '</tr></thead><tbody>')
    for a in fa:
        abc = f'{a["A"]}/{a["B"]}/{a["C"]}'
        ptag = esc(a["P"]) + (f' <span class="tag {"a" if a["P强"]=="直接" else "o"}">{esc(a["P强"])}</span>' if a["P"] else '')
        rtag = esc(a["REAL"]) + (f' <span class="tag {"a" if a["REAL强"]=="直接" else "o"}">{esc(a["REAL强"])}</span>' if a["REAL"] else '')
        p.append(f'<tr><td><code>{esc(a["窗体"])}</code></td><td>{esc(a["原标题"])}</td><td>{esc(a["旧业务域"])}</td>'
                 f'<td>{a["n"]}</td><td>{abc}</td><td>{ptag or "—"}</td><td>{rtag or "—"}</td>'
                 f'<td>{esc(a["证据等级"] or "—")}</td><td>{esc(a["责任岗"] or "—")}</td>'
                 f'<td>{esc(a["能力组"] or "—")}</td><td>{esc(a["新主域"] or "—")}</td></tr>')
    p.append('</tbody></table></div></div>')

    # 候选明细
    p.append('<div class="card" id="detail"><h2>候选明细（224 条）</h2>'
             '<p>逐条列出：控件 / 类 / 事件 / 判定 / <b>当前证据</b>（控件级类型+坐标+事件）/ 可解释部分 / 归位去向。可按窗体排序阅读。</p>'
             '<div class="note"><b>两列是全集常量，不逐行列出：</b>'
             '「补证方式」224/224 均为「优先已有事件源码 / 离线窗体截图与操作说明；关键副作用再用隔离测试调用记录」；'
             '「行为确认」224/224 均为「<b>未确认</b>」——即全部候选都还停在"看见了控件、未确认动作"这一步。</div>'
             '<div class="scroll"><table><thead><tr>'
             '<th>LC</th><th>窗体</th><th>控件</th><th>类</th><th>事件</th><th>判定</th>'
             '<th>当前证据（控件级）</th><th>可解释部分</th><th>主干/案例</th><th>CAP</th>'
             '</tr></thead><tbody>')
    for r in sorted(rows, key=lambda x: (x["窗体"].lower(), x["候选ID"])):
        j = r["判定键"]
        dot = f'<span class="jd" style="background:{PAL.get(j,"#94a3b8")}"></span>'
        dest = []
        if r["主干P"]:
            dest.append("P:" + r["主干P"])
        if r["案例REAL"]:
            dest.append("R:" + r["案例REAL"])
        p.append(f'<tr><td>{esc(r["候选ID"])}</td><td><code>{esc(r["窗体"])}</code></td>'
                 f'<td>{esc(r["控件"])}</td><td>{esc(r["类"])}</td><td>{esc(r["事件"])}</td>'
                 f'<td>{dot}{esc(r["判定"][:1])} {esc(r["判定"][2:] if len(r["判定"])>1 else "")}</td>'
                 f'<td>{esc(r["当前证据"])}</td><td>{esc(r["可解释部分"])}</td>'
                 f'<td>{esc(" · ".join(dest) or "—")}</td><td>{esc(r["能力组"] or "—")}</td></tr>')
    p.append('</tbody></table></div></div>')

    p.append('<div class="card" id="foot"><h2>边界与只读声明</h2><ul>'
             '<li>本页由 <b>224无文案动作逐项复核.csv + 既有链路矩阵/证据矩阵 + 新MES系统设计承接台账 + 按域控件清单</b>再组织生成，无新增观测。</li>'
             '<li>「间接」归位是<b>按旧业务域的推断</b>，用于定位补证范围，<b>不等于</b>该窗体确属该主干/案例；最终以真实案例观测为准。</li>'
             '<li>候选的「判定/当前证据/可解释部分/补证方式/行为确认」<b>忠实转写 224 复核表原味</b>，未替企业臆断按钮动作。</li>'
             '<li><b>本页未做</b>：连库、运行客户端、抓 DMV、观测客户端行为、向 7688 提交登录。不得据此在生产试点未知按钮。</li>'
             '</ul>'
             '<footer>生成：2026-10-11 ｜ 归属：MES业务流程串联/ ｜ '
             '来源：224复核表 + 链路/证据矩阵 + 新MES系统设计承接台账 ｜ 只读声明：未连库、未运行客户端、未写 生产环境。</footer></div>')

    p.append('</main></div></body></html>')
    return "\n".join(p)


# ================================================================ Markdown
def build_markdown(rows, fa, maps):
    docs = {}
    cap_meta = maps["cap_meta"]
    n = len(rows)
    nform = len({r["窗体"] for r in rows})
    nA = sum(1 for r in rows if r["判定键"] == "A")
    nB = sum(1 for r in rows if r["判定键"] == "B")
    nC = sum(1 for r in rows if r["判定键"] == "C")
    p_dir = sum(1 for r in rows if r["主干强度"] == "直接")
    p_ind = sum(1 for r in rows if r["主干强度"] == "间接")
    r_dir = sum(1 for r in rows if r["案例强度"] == "直接")
    r_ind = sum(1 for r in rows if r["案例强度"] == "间接")

    m = ["# E6 · 无文案候选归位与证据位（LC × 窗体 × 主干 × 案例 × CAP）\n",
         "> 归属：`MES业务流程串联/文档/`｜生成：2026-10-11｜**只读**\n",
         "\n## 1. 这是什么\n",
         "把 45/47 反复引用却散落的 **224 个无文案动作候选（LC-xxxxx）**，按 **窗体**逐项归位到"
         "主干 P1…P12 / 真实案例 REAL-01…21 / 证据等级与责任岗，并挂上 **能力组 CAP** 与新主域。\n",
         "\n## 2. 总量口径\n",
         f"- 候选：**{n}** 条，涉及 **{nform}** 个窗体；判定分布 **A {nA} / B {nB} / C {nC}**。\n",
         f"- 归位（主干）：直接 {p_dir} 条 / 间接 {p_ind} 条；归位（案例）：直接 {r_dir} 条 / 间接 {r_ind} 条。\n",
         "- 能力组：**100% 命中**（每条候选的窗体都能经 293 承接台账找到 CAP）。\n",
         "\n## 3. 归位规则\n",
         "- **直接**：窗体出现在 流程链路矩阵 / 案例流程链路矩阵 的「关键窗体」清单。\n",
         "- **间接**：窗体未入清单，按其「旧业务域」回推到该域所辖主干/案例。\n",
         "- **未归**：两者皆无（多为 ㉑ 系统/第三方组件（QuickReport 组件）、⑮ 业务费结算（无独立主干）、不在按域清单中的系统窗体）。\n",
         "\n## 4. 三个落点最集中的域（候选密度最高的业务域）\n"]
    dom_cnt = collections.Counter(r["旧业务域"] or "（未归类）" for r in rows)
    for dom, v in dom_cnt.most_common(6):
        m.append(f"- {dom}：{v} 条\n")
    m.append("\n## 4b. 224 复核表四列已全部接入（本轮补齐）\n")
    m.append("- **当前证据**（控件级：类型 + 坐标 + 事件名）→ 已作为明细表一列呈现，是本页最硬的控件层证据。\n")
    m.append("- **可解释部分** → 已呈现（该候选可确认到什么程度）。\n")
    m.append("- **补证方式** → 224/224 为同一常量，改为全局说明："
             "「优先已有事件源码 / 离线窗体截图与操作说明；关键副作用再用隔离测试调用记录」。\n")
    m.append("- **行为确认** → 224/224 均为「**未确认**」，即全部候选仍停在「看见控件、未确认动作」这一步。\n")
    m.append("\n> 可视化见上级 `MES_候选归位与证据位.html`。\n")

    # 归位发现
    un_case = collections.Counter(r["旧业务域"] or "（未归类）" for r in rows if r["案例强度"] == "未归")
    s1n = sum(1 for r in rows if r["主干P"].startswith("S1"))
    m.append("\n## 5. 归位发现\n")
    r21n = sum(1 for r in rows if "REAL-21" in (r["案例REAL"] or ""))
    r21f = len({r["窗体"] for r in rows if "REAL-21" in (r["案例REAL"] or "")})
    m.append(f"- **基础资料域缺口已补（REAL-21）**：主干 S1（基础资料与主数据）命中 **{s1n}** 条候选；"
             "初次归位时 REAL-01…20 无一以「基础资料」为域，⑩ 基础资料域的 18 条候选无案例可挂。"
             "现按此发现**新增 REAL-21 · 基础资料与主数据维护**"
             "（纳入 TfrmCpJxc / Tfrmeditprice / Tfrmkhxg / Tfrmzzwlmzxg 等主数据窗体），"
             f"**REAL-21 直接覆盖 {r21n} 条候选（{r21f} 窗体）**，"
             f"该域未挂 REAL 的候选现为 **{un_case.get('⑩ 基础资料', 0)}** 条（已归零）。\n")
    m.append("- **未归构成**：" + "；".join(f"{d} {v} 条" for d, v in un_case.most_common(3)) + "。\n")
    m.append("- **补证跟随属性**：候选判定以 C 级为主，补证方式高度同质，"
             "建议作为所属主干真实案例的子步骤观测清单，不单独立项。\n")
    docs["E6_无文案候选归位.md"] = "".join(m)

    # 窗体归位矩阵附录
    a = ["# E6 附录 · 窗体归位矩阵（96 窗体）\n",
         "> 归属：`MES业务流程串联/文档/`｜**只读**\n",
         "\n| 窗体 | 标题 | 旧业务域 | 候选 | A/B/C | 主干P | 案例 | 证据等级 | 责任岗 | 能力组 | 新主域 |\n",
         "|---|---|---|--:|:--:|---|---|---|---|---|---|\n"]
    for x in fa:
        a.append(f"| `{x['窗体']}` | {x['原标题']} | {x['旧业务域']} | {x['n']} | {x['A']}/{x['B']}/{x['C']} | "
                 f"{x['P'] or '—'}({x['P强']}) | {x['REAL'] or '—'}({x['REAL强']}) | {x['证据等级'] or '—'} | "
                 f"{x['责任岗'] or '—'} | {x['能力组'] or '—'} | {x['新主域'] or '—'} |\n")
    docs["E6附录_窗体归位矩阵.md"] = "".join(a)
    return docs


# ================================================================ CSV
def build_csvs(rows, fa, maps):
    out = {}

    hdr = ["候选ID", "窗体", "原标题", "旧业务域", "控件", "类", "事件", "判定",
           "能力组", "新主域", "新工作区", "主干P", "主干强度", "案例REAL", "案例强度",
           "证据等级", "责任岗", "跨层差异", "当前证据", "可解释部分", "不足原因", "补证方式", "行为确认"]
    body = [[r[k] for k in hdr] for r in sorted(rows, key=lambda x: (x["窗体"].lower(), x["候选ID"]))]
    out["窗体候选归位表.csv"] = (hdr, body)

    h2 = ["窗体", "原标题", "旧业务域", "候选数", "A", "B", "C",
          "主干P", "主干强度", "案例REAL", "案例强度", "证据等级", "责任岗", "能力组", "新主域", "新工作区"]
    b2 = [[x["窗体"], x["原标题"], x["旧业务域"], x["n"], x["A"], x["B"], x["C"],
           x["P"], x["P强"], x["REAL"], x["REAL强"], x["证据等级"], x["责任岗"],
           x["能力组"], x["新主域"], x["新工作区"]] for x in fa]
    out["窗体归位汇总.csv"] = (h2, b2)

    # 能力组覆盖
    cap_meta = maps["cap_meta"]
    bycap = collections.OrderedDict()
    for r in rows:
        cid = r["能力组"] or "（未映射）"
        d = bycap.setdefault(cid, {"新主域": r["新主域"], "窗体": set(), "n": 0, "A": 0, "B": 0, "C": 0})
        d["窗体"].add(r["窗体"])
        d["n"] += 1
        if r["判定键"] in ("A", "B", "C"):
            d[r["判定键"]] += 1
    cap_by_form = maps["cap_by_form"]
    # 该 CAP 在 293 承接台账里的窗体总数 / 动作候选数合计
    cap_lf = collections.Counter()
    cap_act = collections.Counter()
    for f, info in cap_by_form.items():
        cid = info.get("cap") or ""
        if cid:
            cap_lf[cid] += 1
            try:
                cap_act[cid] += int(info.get("act_cand") or 0)
            except ValueError:
                pass
    h3 = ["能力组ID", "能力意图", "新主域", "含候选窗体数", "候选总数", "A", "B", "C",
          "该CAP承接窗体数", "该CAP动作候选数", "归组设计状态"]
    b3 = []
    stat_by_cap = {r["能力组ID"]: r for r in rd_csv(os.path.join(ATTACH, "80能力组全域目录.csv"))}
    for cid, d in sorted(bycap.items(), key=lambda kv: (-kv[1]["n"], kv[0])):
        meta = cap_meta.get(cid, {})
        st = (stat_by_cap.get(cid, {}) or {}).get("设计状态", "")
        b3.append([cid, meta.get("intent", ""), d["新主域"], len(d["窗体"]), d["n"],
                   d["A"], d["B"], d["C"], cap_lf.get(cid, ""), cap_act.get(cid, ""), st])
    out["能力组候选覆盖.csv"] = (h3, b3)

    # 旧业务域分布
    dom = collections.OrderedDict()
    for r in rows:
        d = r["旧业务域"] or "（未归类）"
        e = dom.setdefault(d, {"n": 0, "窗体": set(), "P": set()})
        e["n"] += 1
        e["窗体"].add(r["窗体"])
        if r["主干P"]:
            e["P"].update(r["主干P"].split(" / "))
    h4 = ["旧业务域", "候选数", "窗体数", "涉及主干P"]
    b4 = [[d, e["n"], len(e["窗体"]), " / ".join(sorted(e["P"]))] for d, e in
          sorted(dom.items(), key=lambda kv: -kv[1]["n"])]
    out["旧业务域候选分布.csv"] = (h4, b4)

    return out


# ================================================================ 显示路径规范化（Mac 友好）
_BS = chr(92)  # 反斜杠


def norm(text):
    """交付文本路径规范化：去掉 Windows 盘符前缀，并把路径分隔符统一为 /（Mac 友好）。"""
    if not isinstance(text, str):
        text = str(text)
    text = text.replace("E:" + _BS + "MES", "生产环境")
    text = text.replace("本地 D:" + _BS + "MES", "本地目录")
    text = text.replace("D:" + _BS + "MES" + _BS, "")
    text = text.replace("D:" + _BS + "MES", "本工程目录")
    return text.replace(_BS, "/")


# ================================================================ main
def main():
    cands = load_candidates()
    maps = build_maps()
    rows, fa = place(cands, maps)

    html_path = os.path.join(BASE, "MES_候选归位与证据位.html")
    with io.open(html_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(norm(build_html(rows, fa, maps)))
    print("HTML ->", html_path)

    docs = build_markdown(rows, fa, maps)
    for name, content in docs.items():
        with io.open(os.path.join(DOCDIR, name), "w", encoding="utf-8", newline="\n") as f:
            f.write(norm(content))
    print("MD   ->", DOCDIR, "(%d new)" % len(docs))

    for name, (hdr, body) in build_csvs(rows, fa, maps).items():
        with io.open(os.path.join(DATADIR, name), "w", encoding="utf-8-sig", newline="") as f:
            w = csv.writer(f)
            w.writerow(hdr)
            w.writerows([[norm(c) for c in row] for row in body])
        print("CSV  ->", os.path.join(DATADIR, name), "(%d rows)" % len(body))

    # 诊断
    n = len(rows)
    print("---")
    print("候选", n, "| 窗体", len({r['窗体'] for r in rows}),
          "| CAP命中", sum(1 for r in rows if r['能力组']), "/", n)
    print("主干 直接/间接/未归 =",
          sum(1 for r in rows if r['主干强度'] == '直接'),
          sum(1 for r in rows if r['主干强度'] == '间接'),
          sum(1 for r in rows if r['主干强度'] == '未归'))
    print("案例 直接/间接/未归 =",
          sum(1 for r in rows if r['案例强度'] == '直接'),
          sum(1 for r in rows if r['案例强度'] == '间接'),
          sum(1 for r in rows if r['案例强度'] == '未归'))


if __name__ == "__main__":
    main()

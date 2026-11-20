#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""老 MES 窗体 → 新交互原型 覆盖度审计。

输入
  老：docs/system/旭德MES客户端解析/MES客户端解析/窗体解析/form_catalogue.csv（293 窗体）
      docs/system/旭德MES客户端解析/MES客户端解析/功能地图/MES_全模块功能项表.csv（54 模块 / 214 功能项）
  新：docs/产品视觉交互设计/交互原型/路由与组件索引.json（346 路由）+ 各页源码文本

判据（可解释，不靠向量）
  1) 老窗体标题在新页面源码里逐字出现        +6
  2) 老窗体标题与新页面标题的汉字二元组重合  +3 × 重合率
  3) 老窗体标题与新页面全文的二元组重合      +2 × 重合率
  4) 老窗体所属职能域与该页目录/路由域相近   +1.5
  5) 老窗体的操作/字段标签在新页出现          +1

输出
  old_coverage.json / old_coverage.csv / old_coverage.md（未覆盖清单在最上面）

用法
  python3 scripts/audit_old_coverage.py
  python3 scripts/audit_old_coverage.py --show 未覆盖    # 只打印未覆盖
"""
import argparse
import csv
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent                    # .../交互原型
DOCS = ROOT.parent.parent                                        # .../docs
OLD = DOCS / "system" / "旭德MES客户端解析" / "MES客户端解析"
IDX = ROOT / "路由与组件索引.json"
OUT_JSON = ROOT / "old_coverage.json"
OUT_CSV = ROOT / "old_coverage.csv"
OUT_MD = ROOT / "old_coverage.md"

# 职能域 → 新系统候选目录/路由关键词（人工口径，写在明面上，便于复核）
DOMAIN_HINT = {
    "客户订单": ["salesOrders", "order", "quotation", "customerDemand"],
    "生产与排产": ["planning", "production", "reporting", "dispatch", "execution", "shop"],
    "材料出入库": ["inventory", "warehouse", "receiving", "shipping", "stocktake", "material"],
    "销售结算": ["salesSettlement", "invoicing", "payments", "finance", "receivable"],
    "采购": ["procurement", "purchase", "supplier"],
    "基础资料": ["configuration", "master", "engineering", "product", "material"],
    "系统与权限": ["accountAccess", "terminalGovernance", "configuration", "endpoint"],
    "模具管理": ["tooling", "mold"],
    "仓库与物料": ["warehouse", "inventory", "material", "receiving"],
    "设备与能源": ["equipment", "energy", "maintenance"],
    "委外加工": ["subcontract"],
    "销售发货": ["shipping", "transport", "delivery"],
    "质检化验": ["inspection", "quality"],
    "业务费结算": ["expenses", "settlement", "costing"],
    "长江铝价": ["priceRisk", "aluminium", "cost"],
    "报表查询": ["reporting", "managementOverview", "report", "operations"],
    "文档审批": ["document", "approval", "controlledOutput"],
    "薪资管理": ["payroll", "people"],
    "通用选择器": ["selector", "shared", "review"],
    "系统": ["account", "terminal", "design", "session"],
}

CJK = re.compile(r"[\u4e00-\u9fa5]+")
VERDICT = json.loads((ROOT / "old_coverage_verdict.json").read_text(encoding="utf-8")) \
    if (ROOT / "old_coverage_verdict.json").exists() else {}


def bigrams(text: str):
    grams = set()
    for run in CJK.findall(text or ""):
        for i in range(len(run) - 1):
            grams.add(run[i:i + 2])
        if len(run) == 1:
            grams.add(run)
    return grams


def norm(text: str):
    return re.sub(r"\s+", "", text or "")


def load_new():
    rows = json.loads(IDX.read_text(encoding="utf-8"))
    pages = []
    for r in rows:
        texts = []
        for rel in [r.get("file")] + [p.get("file") for p in (r.get("parts") or [])]:
            if not rel:
                continue
            f = ROOT / rel
            if f.exists():
                texts.append(f.read_text(encoding="utf-8", errors="ignore"))
        steps = r.get("steps") or {}
        label_text = " ".join((steps.get("tabs") or []) + (steps.get("folds") or []) + (steps.get("blocks") or []))
        body = norm(" ".join(texts))
        pages.append({
            "route": r["route"], "title": r.get("title") or "", "file": r.get("file") or "",
            "text": body, "title_bi": bigrams(r.get("title") or ""),
            "step_bi": bigrams(label_text), "body_bi": bigrams(body[:400000]),
        })
    return pages


def load_old():
    forms = list(csv.DictReader(open(OLD / "窗体解析" / "form_catalogue.csv", encoding="utf-8-sig")))
    modules = list(csv.DictReader(open(OLD / "功能地图" / "MES_全模块功能项表.csv", encoding="utf-8-sig")))
    return forms, modules


def domain_match(hint_keys, page):
    blob = (page["route"] + " " + page["file"]).lower()
    return any(k.lower() in blob for k in hint_keys)


def score_form(form, pages):
    caption = (form.get("caption") or "").strip()
    if not caption:
        return []
    cap = norm(caption)
    cap_bi = bigrams(caption)
    domain = (form.get("domain") or "").strip()
    dom_key = re.sub(r"^[①-⑳]\s*", "", domain)
    hints = []
    for k, v in DOMAIN_HINT.items():
        if k in dom_key:
            hints = v
            break
    ops = set(re.findall(r"[\u4e00-\u9fa5]{2,6}", form.get("operations") or ""))
    fields = set(re.findall(r"[\u4e00-\u9fa5]{2,8}", form.get("ui_texts") or ""))

    out = []
    for p in pages:
        score, why = 0.0, []
        if cap and cap in p["text"]:
            score += 6
            why.append("标题逐字出现")
        if cap_bi and p["title_bi"]:
            r = len(cap_bi & p["title_bi"]) / len(cap_bi)
            if r > 0:
                score += 3 * r
                why.append(f"标题重合 {r:.0%}")
        if cap_bi and p["body_bi"]:
            r = len(cap_bi & p["body_bi"]) / len(cap_bi)
            if r > 0:
                score += 2 * r
                why.append(f"全文重合 {r:.0%}")
        if cap_bi and p["step_bi"]:
            r = len(cap_bi & p["step_bi"]) / len(cap_bi)
            if r > 0.4:
                score += 1.2 * r
                why.append(f"与页内分区重合 {r:.0%}")
        if hints and domain_match(hints, p):
            score += 1.5
            why.append("同职能域")
        hit_ops = [o for o in ops if o in p["text"] and len(o) >= 2]
        hit_fields = [f for f in fields if len(f) >= 3 and f in p["text"]]
        if hit_ops:
            score += min(1.0, 0.3 * len(hit_ops))
            why.append("操作词命中 " + "/".join(list(hit_ops)[:2]))
        if len(hit_fields) >= 2:
            score += min(1.0, 0.15 * len(hit_fields))
            why.append(f"字段标签命中 {len(hit_fields)}")
        if score > 0:
            out.append((score, p, "；".join(why)))
    out.sort(key=lambda x: -x[0])
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--show", default="", help="只打印某类：未覆盖 / 弱匹配 / 已覆盖")
    args = ap.parse_args()

    forms, modules = load_old()
    pages = load_new()
    print(f"老窗体 {len(forms)} 个（54 模块 / {len(modules)} 功能项） → 新路由 {len(pages)} 个")

    results = []
    APPLIED = set()
    for f in forms:
        ranked = score_form(f, pages)
        best = ranked[0] if ranked else None
        if best and best[0] >= 5:
            level = "已覆盖"
        elif best and best[0] >= 2.5:
            level = "弱匹配"
        else:
            level = "未覆盖"
        cap_key = (f.get("caption") or "").strip()
        verdict = VERDICT.get(cap_key)
        if verdict and cap_key in APPLIED:
            verdict = None            # 老目录里同标题会出现两次（不同域），判定只算一次
        if verdict:
            APPLIED.add(cap_key)
            route, note = verdict
            level = "缺口" if route == "gap" else "已覆盖(人工判定)"
            results.append({
                "form": f.get("form_class", ""), "caption": f.get("caption", ""), "domain": f.get("domain", ""),
                "level": level, "score": round(best[0], 2) if best else 0,
                "route": "" if route == "gap" else route, "title": best[1]["title"] if best and route == "gap" else "",
                "file": best[1]["file"] if best and route == "gap" else "", "why": note,
                "alt": [{"route": x[1]["route"], "title": x[1]["title"], "score": round(x[0], 2)} for x in ranked[1:4]],
            })
            continue
        results.append({
            "form": f.get("form_class", ""), "caption": f.get("caption", ""), "domain": f.get("domain", ""),
            "level": level, "score": round(best[0], 2) if best else 0,
            "route": best[1]["route"] if best else "", "title": best[1]["title"] if best else "",
            "file": best[1]["file"] if best else "", "why": best[2] if best else "",
            "alt": [{"route": x[1]["route"], "title": x[1]["title"], "score": round(x[0], 2)} for x in ranked[1:4]],
        })

    OUT_JSON.write_text(json.dumps({"forms": results, "modules": modules}, ensure_ascii=False, indent=1), encoding="utf-8")
    with open(OUT_CSV, "w", newline="", encoding="utf-8-sig") as fh:
        w = csv.writer(fh)
        w.writerow(["覆盖级别", "窗体类", "窗体标题", "职能域", "分数", "对应路由", "对应页面", "源文件", "依据", "备选"])
        for r in results:
            w.writerow([r["level"], r["form"], r["caption"], r["domain"], r["score"], r["route"], r["title"], r["file"],
                        r["why"], " / ".join(f'{a["route"]}({a["score"]})' for a in r["alt"])])

    groups = {"缺口": [], "未覆盖": [], "弱匹配": [], "已覆盖": [], "已覆盖(人工判定)": []}
    for r in results:
        groups[r["level"]].append(r)
    order = ["缺口", "未覆盖", "弱匹配", "已覆盖", "已覆盖(人工判定)"]
    lines = ["# 老 MES 窗体 → 新交互原型 覆盖度审计", "",
             f"> 老侧：`旭德MES客户端解析/MES客户端解析/窗体解析/form_catalogue.csv`，{len(forms)} 个窗体（20 个职能域）。",
             f"> 新侧：`交互原型/路由与组件索引.json`，{len(pages)} 个路由。",
             "> 判据：标题逐字出现 / 标题与全文汉字二元组重合 / 同职能域 / 操作与字段标签命中；**不依赖向量**，每条都给出依据。",
             "> 口径：命中即「新系统里有对应设计」，不代表逐字段等价；等价性仍要按方案逐条核。", "",
             "## 一、总览", "", "| 级别 | 数量 | 含义 |", "| --- | --- | --- |",
             f"| 未覆盖 | **{len(groups['未覆盖'])}** | 新原型里找不到承载页，是**必须先处理的遗漏** |",
             f"| 弱匹配 | {len(groups['弱匹配'])} | 有候选页但证据弱（同域、措辞不同），需人工确认 |",
             f"| 已覆盖 | {len(groups['已覆盖'])} | 有明确承载页 |", ""]
    labels = {"缺口": "## 二、真缺口（须补设计）", "未覆盖": "## 三、未覆盖（自动判定）", "弱匹配": "## 四、弱匹配（需人工确认）",
              "已覆盖": "## 五、已覆盖", "已覆盖(人工判定)": "## 六、已覆盖（人工判定）"}
    for lv in order:
        lines += [labels[lv], ""]
        if not groups[lv]:
            lines += ["（本级别为空）", ""]
            continue
        lines += ["| # | 窗体标题 | 职能域 | 分数 | 对应页面 | 依据 / 备选 |", "| --- | --- | --- | --- | --- | --- |"]
        for i, r in enumerate(sorted(groups[lv], key=lambda x: -(x["score"] or 0)), 1):
            page = f'`#{r["route"]}` {r["title"]}' if r["route"] else "—"
            extra = r["why"] or ("备选 " + " / ".join(f'{a["route"]}' for a in r["alt"][:2]) if r["alt"] else "")
            lines.append(f'| {i} | {r["caption"] or r["form"]} | {r["domain"]} | {r["score"]} | {page} | {extra} |')
        lines.append("")

    # 模块级（54 模块）粗粒度对账
    mod_names = []
    seen = set()
    for m in modules:
        key = (m.get("职能域", ""), m.get("模块", ""))
        if key in seen:
            continue
        seen.add(key)
        mod_names.append(key)
    lines += ["## 五、模块级对账（54 模块）", "",
              "| 职能域 | 模块 | 功能项数 | 承载页面（人工复核列） |", "| --- | --- | --- | --- |"]
    for dom, mod in mod_names:
        items = [m for m in modules if m.get("职能域") == dom and m.get("模块") == mod]
        lines.append(f'| {dom} | {mod} | {len(items)} | 待填 |')
    lines.append("")
    OUT_MD.write_text("\n".join(lines) + "\n", encoding="utf-8")

    print(" / ".join(f"{k} {len(v)}" for k, v in groups.items()))
    print(f"输出：{OUT_MD.name}、{OUT_CSV.name}、{OUT_JSON.name}")
    if args.show and args.show in groups:
        for r in sorted(groups[args.show], key=lambda x: -(x["score"] or 0)):
            print(f'  [{r["score"]:>4}] {r["caption"]:<18} {r["domain"]:<14} -> {r["route"] or "—"} {r["title"]}')


if __name__ == "__main__":
    main()

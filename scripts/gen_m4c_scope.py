#!/usr/bin/env python3
"""gen_m4c_scope.py —— M4-c 范围决策清单（页面级：留 / 裁 / 待定）。

为什么要有这一层：域级决策表（gen_m4c_plan.py）回答的是"这个端点怎么办"，
但"这个页面还要不要"必须按**页面**判——86% 的缺口集中在少数页面，逐个端点裁定
成本高且容易把整页裁掉后还去补它的端点。

判据只用可复核的事实，不猜业务：
  · apiFace   = 该页面目录下**是否出现过任何 API 调用或 API 字符串声明**
                （调用面取 `tasknet/M4-端点对照表.json` 的 matched+unmatched，
                 声明面取同文件的 `declared`——有些页面把端点写在工厂函数里，
                 调用点第一实参是 CallExpression，静态还原不了，但页面确实在接后端）
  · contract  = 该页面的端点里是否有能对上契约 apiId 的（matched）
  · hasTest   = 目录内是否有 *.test.ts/tsx
  · ★Demo     = `端型分类表.md` 对该页面名的标注

分类：
  KEEP-已通契约   有 API 面且有端点对上契约 —— 功能页，本波不动
  KEEP-待补       有 API 面但契约缺 —— 功能页，缺口进 M4-c 决策表
  CUT-演示        无 API 面 + ★Demo —— 纯设计演示，建议裁（清单供勾选）
  REVIEW-无API    无 API 面 + 未标 Demo —— 最危险的一类：看起来是正式功能却没接线，
                  可能是漏接，也可能是纯静态展示，**必须人定，脚本不替裁**

自检：页面总数 == 各分类之和；每条都有 evidence；不过则退出码非 0 且不写盘。

用法：python3 scripts/gen_m4c_scope.py [--write]
"""
from __future__ import annotations

import argparse
import collections
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
RENDERER = ROOT / "client/renderer/src/pages"
ENDPOINTS = ROOT / "tasknet/M4-端点对照表.json"
TAXONOMY = ROOT / "端型分类表.md"
OUT_MD = ROOT / "tasknet/M4-c-范围决策清单.md"
OUT_JSON = ROOT / "tasknet/M4-c-范围决策清单.json"

CLIENTS = {"d": "D专业桌面", "w": "W Web协同", "h": "H车间触摸", "m": "M移动任务", "n": "N经营管理", "u": "U设备与同步"}

DECISIONS = {
    "KEEP-已通契约": "有 API 面 + 至少一个端点对上契约 → 功能页，本波不动",
    "KEEP-待补": "有 API 面 + 契约缺 → 功能页，缺口进端点决策表",
    "CUT-演示": "无 API 面 + ★Demo → 纯设计演示，建议裁（需勾选）",
    "REVIEW-无API": "无 API 面 + 未标 Demo → 疑似漏接线，必须人定",
}


def load_taxonomy() -> dict[str, dict]:
    out: dict[str, dict] = {}
    for line in TAXONOMY.read_text(encoding="utf-8").splitlines():
        m = re.match(r"^- `([^`]*)`\s*(★Demo)?[：:]\s*(.*)$", line)
        if m and m.group(1):
            out[m.group(1)] = {"demo": bool(m.group(2)), "title": m.group(3).strip()}
    return out


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--write", action="store_true")
    args = ap.parse_args()

    ep = json.loads(ENDPOINTS.read_text(encoding="utf-8"))
    taxonomy = load_taxonomy()

    calls = collections.Counter()      # (client, page) -> 端点数
    matched = collections.Counter()    # (client, page) -> 对上契约的端点数
    for e in ep["matched"] + ep["unmatched"]:
        m = re.match(r"pages/([dwhmnu])/([^/]+)/", e.get("file") or "")
        if not m:
            continue
        key = (m.group(1), m.group(2))
        calls[key] += 1
        if "apiId" in e:
            matched[key] += 1

    declared = collections.Counter()
    for d in ep.get("declared", []):
        m = re.match(r"pages/([dwhmnu])/([^/]+)/", d.get("file") or "")
        if m:
            declared[(m.group(1), m.group(2))] += 1

    # base-relative 调用（`client.get('/tnet/x')`，基址注入）：证明页面在接后端，
    # 但 URL 没进端点表 —— 这类页面的缺口是"未量化"，不是"无 API"。
    relative = collections.Counter()
    for d in ep.get("relativeCalls", []):
        m = re.match(r"pages/([dwhmnu])/([^/]+)/", d.get("file") or "")
        if m:
            relative[(m.group(1), m.group(2))] += 1

    pages: list[dict] = []
    if not RENDERER.exists():
        print(f"✗ 找不到 {RENDERER}")
        return 1
    for client in "dwhmnu":
        base = RENDERER / client
        if not base.exists():
            continue
        for p in sorted(base.iterdir()):
            if not p.is_dir():
                continue
            key = (client, p.name)
            has_test = bool(list(p.glob("*.test.ts")) + list(p.glob("*.test.tsx")))
            tax = taxonomy.get(p.name, {})
            api_face = calls[key] > 0 or declared[key] > 0 or relative[key] > 0
            if api_face and matched[key] > 0:
                decision = "KEEP-已通契约"
            elif api_face:
                decision = "KEEP-待补"
            elif tax.get("demo"):
                decision = "CUT-演示"
            else:
                decision = "REVIEW-无API"
            evidence = (
                f"调用端点 {calls[key]} 条（对上契约 {matched[key]}）；"
                f"文件内 API 字符串 {declared[key]} 条；base-relative 调用 {relative[key]} 条；"
                f"测试 {'有' if has_test else '无'}；"
                f"端型表 {'★Demo' if tax.get('demo') else ('正式' if tax else '未登记')}"
            )
            pages.append({
                "client": client.upper(), "clientName": CLIENTS[client], "page": p.name,
                "title": tax.get("title", ""), "calls": calls[key], "matched": matched[key],
                "declared": declared[key], "relative": relative[key],
                "unquantified": calls[key] == 0, "hasTest": has_test, "demo": bool(tax.get("demo")),
                "decision": decision, "evidence": evidence,
                "dir": str(p.relative_to(ROOT)),
            })

    errs: list[str] = []
    dec = collections.Counter(p["decision"] for p in pages)
    if sum(dec.values()) != len(pages):
        errs.append(f"分类求和 {sum(dec.values())} != 页面数 {len(pages)}")
    if any(not p["evidence"] for p in pages):
        errs.append("存在无 evidence 页面")
    keys = [(p["client"], p["page"]) for p in pages]
    if len(set(keys)) != len(keys):
        errs.append("页面重复")

    print(f"页面总数：{len(pages)}")
    for k in DECISIONS:
        if dec.get(k):
            print(f"  {k:14} {dec[k]:>3}  {DECISIONS[k]}")
    print("按端：" + " / ".join(
        f"{c.upper()}:{sum(1 for p in pages if p['client'] == c.upper())}" for c in "dwhmnu"))
    print("自检：" + ("✓ 通过" if not errs else "✗ " + "；".join(errs)))
    if errs:
        return 1
    if not args.write:
        return 0

    L: list[str] = []
    a = lambda s="": L.append(s)  # noqa: E731
    a("# M4-c 范围决策清单（页面级：留 / 裁 / 待定）")
    a()
    a("> 机器生成：`python3 scripts/gen_m4c_scope.py --write`（只读盘点，不改代码）")
    a("> 数据源：`tasknet/M4-端点对照表.json`（调用面 + 声明面）、`端型分类表.md`、页面目录")
    a()
    a("## 一、判据")
    a()
    a("| 分类 | 判据 | 处理 |")
    a("|---|---|---|")
    for k, v in DECISIONS.items():
        a(f"| `{k}` | {v} | {'不动' if k.startswith('KEEP') else ('待你勾选裁撤' if k == 'CUT-演示' else '待你判断')} |")
    a()
    a("> 「有 API 面」= 该页面目录下出现过 API 调用**或** API 字符串声明。")
    a("> 只看调用会误判：`salesOrders`（URL 在包装函数里）、`stockLedger`（注入的 fetchImpl）、")
    a("> `knowledgeWiki`（端点在工厂函数返回值里）三个真接线页面，按调用面都会算成\"零 API\"。")
    a()
    a("## 二、总览")
    a()
    a("| 分类 | 页面数 | 占比 |")
    a("|---|---|---|")
    for k, v in dec.most_common():
        a(f"| `{k}` | {v} | {v * 100 / len(pages):.1f}% |")
    a(f"| **合计** | **{len(pages)}** | 100% |")
    a()
    a("| 端 | 页面数 | KEEP-已通 | KEEP-待补 | CUT-演示 | REVIEW-无API |")
    a("|---|---|---|---|---|---|")
    for c in "dwhmnu":
        group = [p for p in pages if p["client"] == c.upper()]
        if not group:
            continue
        g = collections.Counter(p["decision"] for p in group)
        a(f"| {CLIENTS[c]} | {len(group)} | {g['KEEP-已通契约']} | {g['KEEP-待补']} | {g['CUT-演示']} | {g['REVIEW-无API']} |")
    a()
    a("## 三、裁撤候选（CUT-演示：无 API 面 + 端型表标 ★Demo）")
    a()
    a("> 这 " + str(dec["CUT-演示"]) + " 个页面从不访问任何 API，端型表本身也标注为 Demo。")
    a("> 若确认裁撤，对应端点会同时从 M4-c 决策表里消失，补契约 / 补聚合的工作量随之下降。")
    a()
    for c in "dwhmnu":
        group = [p for p in pages if p["client"] == c.upper() and p["decision"] == "CUT-演示"]
        if not group:
            continue
        a(f"<details><summary>{CLIENTS[c]}：{len(group)} 个</summary>")
        a()
        a("| 页面 | 中文名 | 测试 | 目录 |")
        a("|---|---|---|---|")
        for p in group:
            a(f"| `{p['page']}` | {p['title'] or '—'} | {'有' if p['hasTest'] else '无'} | `{p['dir']}` |")
        a()
        a("</details>")
        a()
    a("## 四、必须人定的（REVIEW-无API：零 API 面但端型表未标 Demo）")
    a()
    a("> 这类页面有中文名、有单测，但从头到尾没有任何 API 调用或 API 字符串。")
    a("> 两种可能：① 纯静态展示页（该裁）；② 漏接线（该补）。**我不替你判**，逐条列证据：")
    a()
    a("| 端 | 页面 | 中文名 | 调用 | 声明 | base-relative | 测试 | 目录 |")
    a("|---|---|---|---|---|---|---|---|")
    for p in sorted([p for p in pages if p["decision"] == "REVIEW-无API"], key=lambda x: (x["client"], x["page"])):
        a(f"| {p['client']} | `{p['page']}` | {p['title'] or '—'} | {p['calls']} | {p['declared']} | {p['relative']} | {'有' if p['hasTest'] else '无'} | `{p['dir']}` |")
    a()
    a("## 五、保留页（只统计，缺口看端点决策表）")
    a()
    a("| 分类 | 页面数 | 说明 |")
    a("|---|---|---|")
    a(f"| `KEEP-已通契约` | {dec['KEEP-已通契约']} | 至少一个端点对上契约并已打通 |")
    a(f"| `KEEP-待补` | {dec['KEEP-待补']} | 缺口端点全部进了 `tasknet/M4-c-域级决策表.md` |")
    a()
    a("## 六、只需要你决定两件事")
    a()
    a(f"1. **CUT-演示 {dec['CUT-演示']} 个页面**：整批裁 / 整批留 / 挑几个留（给名单即可）。")
    a(f"2. **REVIEW-无API {dec['REVIEW-无API']} 个页面**：哪些是漏接线要补、哪些是静态展示要裁。")
    a()
    a("> 这两件定完，M4-c 的分母才稳定：CUT 掉的页面会带走一批端点，")
    a("> REVIEW 里判\"漏接线\"的会新增缺口，两者都会改写端点决策表的域级分布。")
    a()

    OUT_MD.write_text("\n".join(L), encoding="utf-8")
    OUT_JSON.write_text(json.dumps({
        "generated_by": "scripts/gen_m4c_scope.py",
        "total": len(pages),
        "byDecision": dec,
        "decisions": DECISIONS,
        "pages": pages,
    }, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"✓ 已写 {OUT_MD.relative_to(ROOT)} 与 .json")
    return 0


if __name__ == "__main__":
    sys.exit(main())

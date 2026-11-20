# -*- coding: utf-8 -*-
"""方案结算 · C2：岗位—命令—数据库—输出—知识 统一采用矩阵。

依据 517 现行联合选择（56工作区/613原单元/22输出/39知识库），
把每条「工作区 → 精确动作(AV/command) → 读取根 → 受权输出 → 知识库」
串成一张统一采用矩阵，回应 504 §6 C2 退出判据：
「56工作区、597变体和22输出各有明确现行入口，权限/粒度/错误恢复一致，旧版只在历史读路径」。

输出：
  C2-统一采用矩阵.json
  C2-统一采用矩阵.csv
  C2-统一采用矩阵.md
"""
import json
import csv
from collections import Counter, defaultdict
from pathlib import Path

BASE = Path(__file__).resolve().parent
J517 = (BASE / "全波次设计附件" / "U25整轮审查" / "finalReview517" /
        "主代理集中采用" / "56工作区613原单元22输出39知识库现行联合选择517.json")


def main():
    d = json.loads(J517.read_text(encoding="utf-8"))
    pages = d.get("pages", [])
    reports = d.get("reports", [])
    libraries = d.get("libraries", [])
    scope = d.get("scope", {})

    rows = []
    action_total = 0
    av_set = set()
    for p in pages:
        pid = p.get("pageId")
        acts = p.get("actualActions", []) or []
        roots = p.get("roots", []) or []
        fr = p.get("fieldRange", {}) or {}
        for a in acts:
            action_total += 1
            if a.get("av"):
                av_set.add(a["av"])
            rows.append({
                "pageId": pid,
                "pageName": p.get("name"),
                "command": a.get("command"),
                "av": a.get("av"),
                "unit": a.get("unit"),
                "caller": a.get("caller"),
                "selectedPosition": a.get("selectedPosition") or a.get("selectedPositi"),
                "readRoots": ";".join(roots),
                "fieldCount": fr.get("count"),
                "actualDeltaFields": len(fr.get("actualDeltaFields") or []),
            })

    # 每个报告的列数与粒度
    rep_rows = []
    for r in reports:
        mc = r.get("mainColumns", []) or []
        rep_rows.append({
            "reportId": r.get("reportId"),
            "name": r.get("name"),
            "mainColumnCount": len(mc),
            "grainVariants": ";".join(r.get("grainVariants", []) or []),
        })

    lib_rows = []
    for l in libraries:
        lib_rows.append({
            "libraryId": l.get("libraryId"),
            "name": l.get("name"),
            "type": l.get("type"),
            "domain": l.get("domain"),
        })

    summary = {
        "revision": "MEM-0524-C2",
        "generatedFor": "方案结算 C2：岗位—命令—数据库—输出—知识 统一采用矩阵",
        "scope": scope,
        "pages": len(pages),
        "actions": action_total,
        "distinctAV": len(av_set),
        "reports": len(reports),
        "libraries": len(libraries),
        "pagesWithActions": sum(1 for p in pages if (p.get("actualActions") or [])),
        "pagesWithoutActions": [p.get("pageId") for p in pages if not (p.get("actualActions") or [])],
        "callerDistribution": dict(Counter(r["caller"] for r in rows if r["caller"])),
    }

    (BASE / "C2-统一采用矩阵.json").write_text(
        json.dumps({"summary": summary, "actions": rows, "reports": rep_rows, "libraries": lib_rows},
                   ensure_ascii=False, indent=2), encoding="utf-8")

    with open(BASE / "C2-统一采用矩阵.csv", "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=["pageId", "pageName", "command", "av", "unit",
                                          "caller", "selectedPosition", "readRoots",
                                          "fieldCount", "actualDeltaFields"])
        w.writeheader()
        for r in rows:
            w.writerow(r)

    print("C2 矩阵生成：")
    print(f"  工作区 {summary['pages']} / 动作 {summary['actions']} / 唯一AV {summary['distinctAV']}")
    print(f"  输出 {summary['reports']} / 知识库 {summary['libraries']}")
    print(f"  有动作的工作区 {summary['pagesWithActions']}，无动作 {len(summary['pagesWithoutActions'])}")
    if summary["pagesWithoutActions"]:
        print("  无动作工作区:", summary["pagesWithoutActions"])
    print(f"  caller 分布: {summary['callerDistribution']}")


if __name__ == "__main__":
    main()

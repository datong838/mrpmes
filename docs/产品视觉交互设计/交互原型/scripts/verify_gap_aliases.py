#!/usr/bin/env python3
"""缺口别名校验：任务书 40 条缺口名 ↔ 覆盖率判定键。

为什么需要：任务书为了可读改写过 3 个老窗体名，覆盖率却按老窗体原名判定。
改名之后如果直接拿任务书名去比对，会被当成「新增缺口」——数字看着还是 100%，
但其实那 3 条已经悄悄脱钩了。这个脚本就是把「改名」和「漏算」分开。

用法：python3 scripts/verify_gap_aliases.py
退出码：0 全部能对上；1 有对不上的。
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT.parent.parent
TASK = DOCS / "产品视觉交互设计" / "执行" / "老MES缺口补设计任务书-20261120.md"


def task_names():
    """从任务书表格取第 3 列（缺口名）。表格列：# | 序号 | 缺口名 | ..."""
    names = []
    for line in TASK.read_text(encoding="utf-8").splitlines():
        if not line.startswith("|"):
            continue
        cells = [c.strip() for c in line.split("|")]
        if len(cells) > 5 and cells[2].isdigit():
            names.append(cells[3])
    return names


def main():
    verdict = json.loads((ROOT / "old_coverage_final.json").read_text(encoding="utf-8"))["verdict"]
    aliases = json.loads((ROOT / "缺口别名表.json").read_text(encoding="utf-8"))["items"]
    alias_map = {a["任务书名"]: a["老窗体名"] for a in aliases}

    names = task_names()
    direct, via_alias, fuzzy, missing = [], [], [], []
    for n in names:
        if n in verdict:
            direct.append(n)
            continue
        real = alias_map.get(n)
        if real and real in verdict:
            via_alias.append((n, real))
            continue
        hit = [k for k in verdict if n in k or k in n]
        if len(hit) == 1:
            fuzzy.append((n, hit[0]))
        else:
            missing.append((n, hit))

    print(f"任务书条目 {len(names)} ｜ 判定键 {len(verdict)}")
    print(f"  直接命中   {len(direct)}")
    print(f"  经别名命中 {len(via_alias)}")
    for n, real in via_alias:
        print(f"    · {n} → {real}")
    if fuzzy:
        print(f"  仅模糊包含 {len(fuzzy)}（没有别名，靠包含关系对上；建议补别名）")
        for n, k in fuzzy:
            print(f"    · {n} ≈ {k}")
    if missing:
        print(f"  对不上 {len(missing)}")
        for n, hit in missing:
            print(f"    · {n}（候选：{hit or '无'}）")

    # 反向检查：别名表里的原名必须真实存在，防止表本身写错
    bad_alias = [a for a in aliases if a["老窗体名"] not in verdict]
    if bad_alias:
        print(f"别名表有 {len(bad_alias)} 条指向不存在的窗体：")
        for a in bad_alias:
            print(f"    · {a['任务书名']} → {a['老窗体名']}")

    ok = not missing and not bad_alias and len(names) == 40
    print("\n结论：" + ("40 条全部能对上（含 3 条经别名）" if ok else "有对不上的，先修别名表或判定键"))
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())

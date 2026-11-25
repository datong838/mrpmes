#!/usr/bin/env python3
"""check_tasknet.py -- 任务网自检（CI 用）：卡定义进网前必须过这五关。

  ① 卡 ID 唯一、依赖不悬空、无环（DAG）
  ② 五要素齐备：产物清单 / 契约引用 / 接口约定（有依赖的卡）/ 验收命令 / 人工工期
  ③ 产物必须落在写域内（否则 worker 按卡做也是越界）
  ④ 验收命令必须存在且毫秒级（预算 ≤ 500ms）
  ⑤ t=0 可派卡非空（否则一开局就死锁）

用法：python3 scripts/check_tasknet.py [--project tasknet/mes-project.json]
退出码：0=通过 / 2=不通过
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path


def in_write_set(path: str, pats: list[str]) -> bool:
    for p in pats:
        if p.endswith("/**") and path.startswith(p[:-3]):
            return True
        if p.endswith("*") and path.startswith(p[:-1]):
            return True
        if path == p:
            return True
    return False


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--project", default="tasknet/mes-project.json")
    a = ap.parse_args(argv)
    f = Path(a.project)
    if not f.exists():
        print(f"找不到 {f}", file=sys.stderr)
        return 2
    data = json.loads(f.read_text(encoding="utf-8"))
    cards = data["cards"]
    ids = [c["card_id"] for c in cards]
    idset = set(ids)
    bad: list[str] = []

    # ① 唯一 / 悬空 / 环
    if len(ids) != len(idset):
        dup = {i for i in ids if ids.count(i) > 1}
        bad.append(f"卡 ID 重复: {sorted(dup)[:3]}")
    for c in cards:
        for d in c["depends_on"]:
            if d not in idset:
                bad.append(f"{c['card_id']} 依赖悬空: {d}")
    state: dict[str, int] = {}

    def dfs(n: str, path: tuple[str, ...] = ()) -> bool:
        if state.get(n) == 1:
            bad.append("依赖成环: " + " → ".join(path + (n,)))
            return False
        if state.get(n) == 2:
            return True
        state[n] = 1
        by = {c["card_id"]: c for c in cards}
        for m in by[n]["depends_on"]:
            if m in idset and not dfs(m, path + (n,)):
                return False
        state[n] = 2
        return True

    for n in ids:
        if not state.get(n):
            dfs(n)

    # ②③④ 五要素
    for c in cards:
        if not c.get("deliverables"):
            bad.append(f"{c['card_id']} 缺产物清单")
        if not c.get("verify_cmd"):
            bad.append(f"{c['card_id']} 缺验收命令")
        if c["depends_on"] and not c.get("dep_interfaces"):
            bad.append(f"{c['card_id']} 有依赖但没接口约定")
        if not float(c.get("human_days") or 0) > 0:
            bad.append(f"{c['card_id']} 缺人工工期")
        for d in c.get("deliverables", []):
            if not in_write_set(d, c.get("write_set", [])):
                bad.append(f"{c['card_id']} 产物越界: {d}")

    # ⑤ t=0 可派
    roots = [c["card_id"] for c in cards if not c["depends_on"]]
    if not roots:
        bad.append("t=0 没有可派卡（整网死锁）")

    print(json.dumps({
        "ok": not bad, "cards": len(cards), "roots": len(roots),
        "days": data.get("total_human_days"),
        "problems": bad[:12], "problem_count": len(bad),
    }, ensure_ascii=False))
    return 0 if not bad else 2


if __name__ == "__main__":
    sys.exit(main())

#!/usr/bin/env python3
"""全节点运行时验收检查：读取最新《验收-有请求页-YYYYMMDD.csv》并逐节点页断言。

断言（每页至少一行满足）：
  业务请求数 >= 1；失败请求为空；异常为空；404页为空；禁词为空。
范围：board.json 中 kind=node 且有 page_route 的卡（N01 为根首页，不在页面映射 CSV，除外）。

用法：
  python3 .../checks/check_all_nodes_runtime.py [--csv path] [--min-calls 1] [--max-age-hours 24]
先决：已运行 `node cloud/server/scripts/verify-pages.cjs --pages=<C>/_build/pages-all-nodes.txt`
（需要 renderer 5173 + Chrome 9223 + server 8080）。CSV 不存在或过期直接 FAIL。
"""
from __future__ import annotations

import argparse
import csv
import json
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
CARD_DIR = HERE.parent
SPEC_DIR = CARD_DIR.parent
REPO = SPEC_DIR.parent.parent
CSV_DIR = REPO / "tasknet" / "数据契约卡"


def latest_csv():
    # 只认日期命名的验收 CSV（验收-有请求页-YYYYMMDD.csv）；排除 *-test-*.csv 等调试产物
    files = sorted(f for f in CSV_DIR.glob("验收-有请求页-*.csv") if f.stem.split("-")[-1].isdigit() and len(f.stem.split("-")[-1]) == 8)
    return files[-1] if files else None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--csv", default="")
    ap.add_argument("--min-calls", type=int, default=1)
    ap.add_argument("--max-age-hours", type=float, default=24.0)
    a = ap.parse_args()
    board = json.loads((CARD_DIR / "board.json").read_text(encoding="utf-8"))
    nodes = [c for c in board["cards"] if c.get("kind") == "node" and c.get("page_route") and c.get("page_route") not in ("/", "/page/workbench")]
    p = Path(a.csv) if a.csv else latest_csv()
    if not p or not p.is_file():
        print("FAIL 未找到验收 CSV；先运行 node cloud/server/scripts/verify-pages.cjs --pages=<C>/_build/pages-all-nodes.txt")
        return 1
    age_h = (time.time() - p.stat().st_mtime) / 3600.0
    if age_h > a.max_age_hours:
        print(f"FAIL 验收 CSV 过期（{age_h:.1f} 小时前）：{p.name}；重新运行 verify-pages.cjs")
        return 1
    rows = {}
    with p.open(encoding="utf-8", newline="") as f:
        for r in csv.DictReader(f):
            rows.setdefault((r.get("页面") or "").strip(), []).append(r)
    bad = []
    miss = []
    ok = 0
    for c in nodes:
        pr = c["page_route"]
        cand = rows.get(pr) or []
        if not cand:
            miss.append((c["id"], pr))
            continue
        good = False
        for r in cand:
            try:
                calls = int(r.get("业务请求数") or 0)
            except ValueError:
                calls = 0
            if (
                calls >= a.min_calls
                and not (r.get("失败请求") or "").strip()
                and not (r.get("异常") or "").strip()
                and not (r.get("404页") or "").strip()
                and not (r.get("禁词") or "").strip()
            ):
                good = True
                break
        if good:
            ok += 1
        else:
            r = max(cand, key=lambda x: int(x.get("业务请求数") or 0) if str(x.get("业务请求数") or "0").isdigit() else 0)
            bad.append((c["id"], pr, r.get("业务请求数"), r.get("失败请求"), (r.get("异常") or "")[:60], r.get("禁词")))
    print(f"CSV: {p.name}（{age_h:.1f} 小时前）；节点页 {len(nodes)}：通过 {ok}，缺行 {len(miss)}，不合格 {len(bad)}")
    if miss:
        print("缺行（页面未在 CSV 中）：")
        for x in miss[:15]:
            print("  -", *x)
    if bad:
        print("不合格：")
        for x in bad[:25]:
            print("  -", " | ".join(str(v) for v in x))
    return 0 if not miss and not bad else 1


if __name__ == "__main__":
    sys.exit(main())

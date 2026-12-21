#!/usr/bin/env python3
"""gen_card_reconcile.py —— 卡台账 vs 磁盘产物对账（决定"这卡到底做没做"）。

为什么需要：`tasknet/mes-project.json` 的 `status` 只有 6 张 pre-done，其余 1169 张全 todo。
但实际产物早就存在一批（例如 `T-D1-shell` 的 Electron 壳已在 2026-11-29 提交）。
按台账排卡 = 重复劳动；按"感觉"标 done = 假成功。
唯一可靠的判据是 **accept 里写明的 deliverables 在磁盘上存在且非空**。

三态输出（每个产物一个判定）：
  ✓ 有内容（文件存在、> 0 字节；目录需至少 1 个文件）
  ○ 空文件（存在但 0 字节 —— 不算交付，正是"占位假成功"的形态）
  ✗ 缺失

卡级结论：
  DELIVERED   全部产物 ✓           → 可提交标 done（仍需人复核 accept 的 G1 语义）
  PARTIAL     部分 ✓ / 部分缺失     → 施工中或交付不全
  EMPTY       有产物但存在空文件    → 视为未交付（防占位）
  MISSING     全部缺失             → 未开工

用法：python3 scripts/gen_card_reconcile.py [--write] [--line Q]
"""
from __future__ import annotations

import argparse
import collections
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
LEDGER = ROOT / "tasknet/mes-project.json"
OUT_MD = ROOT / "tasknet/散文件归档-20261221/路线图与对账族/卡产物对账.md"
OUT_JSON = ROOT / "tasknet/散文件归档-20261221/路线图与对账族/卡产物对账.json"


def probe(path: str) -> tuple[str, int]:
    """返回 (状态, 字节数/文件数)。"""
    p = ROOT / path
    if not p.exists():
        return "missing", 0
    if p.is_dir():
        files = [f for f in p.rglob("*") if f.is_file()]
        size = sum(f.stat().st_size for f in files)
        return ("ok" if files and size > 0 else "empty"), len(files)
    size = p.stat().st_size
    return ("ok" if size > 0 else "empty"), size


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--write", action="store_true")
    ap.add_argument("--line", help="只看某条线（A/D/Q/...）")
    args = ap.parse_args()

    ledger = json.loads(LEDGER.read_text(encoding="utf-8"))
    cards = ledger["cards"]
    if args.line:
        cards = [c for c in cards if c.get("line") == args.line]

    rows: list[dict] = []
    for c in cards:
        dels = c.get("deliverables") or []
        if not isinstance(dels, list) or not dels:
            rows.append({
                "cardId": c["card_id"], "line": c.get("line"), "days": c["human_days"],
                "status": c.get("status"), "verdict": "NO_DELIVERABLES",
                "items": [], "okCount": 0, "total": 0,
            })
            continue
        items = []
        for d in dels:
            if not isinstance(d, str):
                continue
            st, size = probe(d)
            items.append({"path": d, "state": st, "size": size})
        ok = sum(1 for i in items if i["state"] == "ok")
        empty = sum(1 for i in items if i["state"] == "empty")
        total = len(items)
        if total and ok == total:
            verdict = "DELIVERED"
        elif empty and ok + empty == total and ok == 0:
            verdict = "EMPTY"
        elif ok or empty:
            verdict = "PARTIAL"
        else:
            verdict = "MISSING"
        rows.append({
            "cardId": c["card_id"], "line": c.get("line"), "days": c["human_days"],
            "status": c.get("status"), "verdict": verdict,
            "items": items, "okCount": ok, "total": total,
        })

    v = collections.Counter(r["verdict"] for r in rows)
    print(f"对账卡数：{len(rows)}（{args.line or '全部线'}）")
    for k in ("DELIVERED", "PARTIAL", "EMPTY", "MISSING", "NO_DELIVERABLES"):
        if v.get(k):
            days = sum(r["days"] for r in rows if r["verdict"] == k)
            print(f"  {k:16} {v[k]:>4} 卡  {days:7.1f} 人日")
    stray = [r for r in rows if r["verdict"] == "DELIVERED" and r["status"] not in ("done", "pre-done")]
    print(f"\n产物齐全但台账仍标 todo：{len(stray)} 卡 —— 这些是「已做完却没记账」的部分")
    for r in sorted(stray, key=lambda x: -x["days"])[:12]:
        print(f"  {r['cardId']:30} {r['days']:>4}d  {r['okCount']}/{r['total']}")

    errs = []
    if sum(v.values()) != len(rows):
        errs.append("判定合计 != 卡数")
    if any(r["verdict"] == "DELIVERED" and r["okCount"] != r["total"] for r in rows):
        errs.append("DELIVERED 但其产物未全 ok")
    print("自检：" + ("✓ 通过" if not errs else "✗ " + "；".join(errs)))
    if errs:
        return 1
    if not args.write:
        return 0

    L: list[str] = []
    a = lambda s="": L.append(s)  # noqa: E731
    a("# 卡台账 × 磁盘产物 对账")
    a()
    a("> 机器生成：`python3 scripts/gen_card_reconcile.py --write`")
    a("> 判据：`accept` 里列出的 deliverables 在磁盘上是否存在且非空（空文件不算交付）")
    a()
    a("## 一、总览")
    a()
    a("| 结论 | 卡数 | 人日 | 含义 |")
    a("|---|---|---|---|")
    mean = {
        "DELIVERED": "全部产物有内容 → 可提交标 done（G1 语义仍待人复核）",
        "PARTIAL": "部分产物就位 → 施工中或交付不全",
        "EMPTY": "产物存在但为空 → 视为未交付（防占位假成功）",
        "MISSING": "产物全缺 → 未开工",
        "NO_DELIVERABLES": "卡本身没写 deliverables → 台账缺陷，需补",
    }
    for k, cnt in v.most_common():
        days = sum(r["days"] for r in rows if r["verdict"] == k)
        a(f"| `{k}` | {cnt} | {days:.1f} | {mean[k]} |")
    a()
    a("## 二、产物齐全但台账仍标 todo（优先补记账，别重复做）")
    a()
    a("| 卡 | 人日 | 产物 | 线 |")
    a("|---|---|---|---|")
    for r in sorted(stray, key=lambda x: -x["days"]):
        a(f"| `{r['cardId']}` | {r['days']} | {r['okCount']}/{r['total']} | {r['line']} |")
    a()
    a("## 三、逐卡明细")
    a()
    a("| 卡 | 线 | 人日 | 台账 | 结论 | 产物 |")
    a("|---|---|---|---|---|---|")
    for r in sorted(rows, key=lambda x: (x["verdict"], -(x["days"] or 0))):
        items = "；".join(f"{'✓' if i['state'] == 'ok' else ('○' if i['state'] == 'empty' else '✗')} `{i['path']}`"
                         for i in r["items"]) or "—"
        a(f"| `{r['cardId']}` | {r['line']} | {r['days']} | {r['status']} | `{r['verdict']}` | {items} |")

    OUT_MD.write_text("\n".join(L), encoding="utf-8")
    OUT_JSON.write_text(json.dumps({
        "generated_by": "scripts/gen_card_reconcile.py",
        "summary": v, "cards": rows,
    }, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"✓ 已写 {OUT_MD.relative_to(ROOT)} 与 .json")
    return 0


if __name__ == "__main__":
    sys.exit(main())

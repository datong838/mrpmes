#!/usr/bin/env python3
"""gen_roadmap.py —— **补充**排卡（LPT 简化器）。

主路线图以演习派卡顺序为准（`gen_roadmap_from_drill.py` → `tasknet/主干路线图.md`）。
本脚本只用于演习未覆盖的卡做补充排序，**不覆盖**主路线图文件。

排卡口径对齐 `swarmharness/sim/sim/caliber.py` 的决策（2026-11-27 定版）：
  · 工期单位是**时间片**：最轻卡 = 1 片，其余 `round(human_days / base_hd)`，base_hd = 0.5；
  · 成本第一：同域优先 → 解锁下游多者优先 → 人日大者优先（LPT）；
  · 硬约束：依赖齐（deps 全完成）、写域互斥（同波内 write_set 不重叠）；
  · 在飞人数 N（默认 5，M3 定版 5 人 99.9% 利用率）。

与 M3 演习的差异（必须写明，避免被当成同一物）：
  · M3 用完整调度器（负载熔断 1.06 / 失败者回避 / 关键路径 cp）；本脚本是**确定性简化器**，
    只保留"依赖齐 + 写域互斥 + 成本优先"，用于出**可读的施工波次**，不做效率寻优；
  · 完成集合不只看 status，还并上 `卡产物对账.json` 里 DELIVERED 的卡 —— 否则会把
    550 张已交付的卡再排一遍（这是真实踩过的坑）。

输出：tasknet/主干路线图.md + .json

用法：python3 scripts/gen_roadmap.py [--write] [--inflight 5] [--waves 10]
"""
from __future__ import annotations

import argparse
import collections
import json
import math
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
LEDGER = ROOT / "tasknet/mes-project.json"
RECON = ROOT / "tasknet/散文件归档-20261221/路线图与对账族/卡产物对账.json"
OUT_MD = ROOT / "tasknet/散文件归档-20261221/路线图与对账族/补充排卡-LPT.md"
OUT_JSON = ROOT / "tasknet/散文件归档-20261221/路线图与对账族/补充排卡-LPT.json"

BASE_HD = 0.5  # caliber.py 的 base_hd


def units_of(hd: float) -> int:
    """caliber 口径：最轻卡 1 时间片，其余 round(hd/0.5)。"""
    return 1 if hd <= BASE_HD else max(1, round(hd / BASE_HD))


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--write", action="store_true")
    ap.add_argument("--inflight", type=int, default=5)
    ap.add_argument("--waves", type=int, default=10, help="明细输出前 N 波")
    args = ap.parse_args()

    ledger = json.loads(LEDGER.read_text(encoding="utf-8"))
    cards = {c["card_id"]: c for c in ledger["cards"]}
    verdict = {}
    if RECON.exists():
        verdict = {c["cardId"]: c["verdict"] for c in json.loads(RECON.read_text(encoding="utf-8"))["cards"]}

    done = {cid for cid, c in cards.items() if c.get("status") in ("done", "pre-done")}
    delivered_unlogged = {cid for cid, v in verdict.items() if v == "DELIVERED"} - done
    done |= delivered_unlogged

    done_before = set(done)
    todo = [c for c in cards.values() if c["card_id"] not in done]
    unlocked = collections.Counter()
    for c in cards.values():
        for d in (c.get("depends_on") or []):
            unlocked[d] += 1

    def writable(c: dict) -> list[str]:
        ws = c.get("write_set") or []
        return [w for w in ws if isinstance(w, str)]

    waves: list[dict] = []
    remaining = {c["card_id"]: c for c in todo}
    guard = 0
    while remaining and guard < 5000:
        guard += 1
        ready = [c for c in remaining.values() if all(d in done for d in (c.get("depends_on") or []))]
        if not ready:
            break  # 依赖成环或依赖了不存在的卡：留给自检报出来
        ready.sort(key=lambda c: (-unlocked[c["card_id"]], -c["human_days"], c["card_id"]))
        # 成本优先口径里的"同域优先"：一波围绕同一条线展开，避免跨线乱切
        main_line = ready[0].get("line")
        ready.sort(key=lambda c: (c.get("line") != main_line, -unlocked[c["card_id"]], -c["human_days"]))
        picked: list[dict] = []
        used_ws: set[str] = set()
        for c in ready:
            if len(picked) >= args.inflight:
                break
            ws = writable(c)
            if ws and any(w in used_ws for w in ws):
                continue  # 写域互斥
            picked.append(c)
            used_ws.update(ws)
        if not picked:  # 全被写域挡住，放宽一人
            picked = [ready[0]]
        for c in picked:
            done.add(c["card_id"])
            remaining.pop(c["card_id"], None)
        waves.append({
            "index": len(waves) + 1,
            "cards": [{"cardId": c["card_id"], "line": c.get("line"), "days": c["human_days"],
                       "units": units_of(c["human_days"]),
                       "unlocks": unlocked[c["card_id"]],
                       "deliverables": c.get("deliverables") or []} for c in picked],
            "days": round(sum(c["human_days"] for c in picked), 2),
            "units": sum(units_of(c["human_days"]) for c in picked),
        })

    # ── 自检 ────────────────────────────────────────────────
    errs: list[str] = []
    planned = [c["cardId"] for w in waves for c in w["cards"]]
    if len(planned) != len(set(planned)):
        errs.append("有卡被重复排入")
    if not set(planned) <= {c['card_id'] for c in todo}:
        errs.append("把已完成卡排进了路线图")
    if len(planned) + len(remaining) != len(todo):
        errs.append(f"覆盖不全：已排 {len(planned)} + 未排 {len(remaining)} != 待办 {len(todo)}")
    if any(not w["cards"] for w in waves):
        errs.append("存在空波次")

    total_days = sum(c["human_days"] for c in todo)
    total_units = sum(units_of(c["human_days"]) for c in todo)
    print(f"台账 {len(cards)} 卡 / {sum(c['human_days'] for c in cards.values()):.1f} 人日")
    print(f"  台账标已完成 {len([c for c in cards.values() if c.get('status') in ('done','pre-done')])}；"
          f"产物齐全但未记账 {len(delivered_unlogged)}")
    print(f"  真待办 {len(todo)} 卡 / {total_days:.1f} 人日 / {total_units} 时间片")
    print(f"  模拟推进：{len(waves)} 波（在飞 {args.inflight}），首波 {waves[0]['days'] if waves else 0} 人日")
    if remaining:
        print(f"  ⚠ 推不动 {len(remaining)} 卡（依赖缺/成环）：{list(remaining)[:5]}")
    print("自检：" + ("✓ 通过" if not errs else "✗ " + "；".join(errs)))
    if errs:
        return 1
    if not args.write:
        return 0

    # ── 输出 ────────────────────────────────────────────────
    by_line_done = collections.Counter(c.get("line") for c in cards.values() if c["card_id"] in done_before)
    by_line_todo = collections.Counter(c.get("line") for c in todo)
    days_line_todo = collections.defaultdict(float)
    for c in todo:
        days_line_todo[c.get("line")] += c["human_days"]

    L: list[str] = []
    a = lambda s="": L.append(s)  # noqa: E731
    a("# 主干路线图（按台账依赖 + 产物对账模拟排卡）")
    a()
    a("> 机器生成：`python3 scripts/gen_roadmap.py --write`")
    a("> 口径对齐 `swarmharness/sim/sim/caliber.py`：时间片 = `round(human_days/0.5)`，最轻卡 1 片；")
    a("> 优先级 = 解锁下游数 → 人日(LPT)；硬约束 = 依赖齐 + 写域互斥；在飞 5 人。")
    a("> **差异声明**：M3 演习用的是完整调度器（含关键路径、负载熔断 1.06、失败者回避），")
    a("> 本脚本是确定性简化器，只用于出可读施工波次，不做效率寻优。")
    a()
    a("## 一、总账（以磁盘产物为准，不以台账 status 为准）")
    a()
    a("| 口径 | 卡数 | 人日 |")
    a("|---|---|---|")
    total_all = sum(c["human_days"] for c in cards.values())
    a(f"| 台账总数 | {len(cards)} | {total_all:.1f} |")
    a(f"| 台账标 done/pre-done | {len([c for c in cards.values() if c.get('status') in ('done','pre-done')])} | — |")
    a(f"| 产物齐全但台账未记账 | **{len(delivered_unlogged)}** | {sum(cards[c]['human_days'] for c in delivered_unlogged):.1f} |")
    a(f"| **真待办** | **{len(todo)}** | **{total_days:.1f}** |")
    a()
    a("> 「产物齐全」= `accept` 里列的 deliverables 全部存在且非空（空文件不算）。")
    a("> 这 544 张卡不该再做一遍 —— 先把它们记账，路线图才有意义。")
    a()
    a(f"**工期（{args.inflight} 人并行、5 天/周）**：{total_days:.0f} 人日 ÷ {args.inflight} ≈ "
      f"{math.ceil(total_days / args.inflight)} 工作日 ≈ **{math.ceil(total_days / args.inflight / 5)} 周**；"
      f"时间片合计 {total_units}（按 0.5 人日/片口径）。")
    a()
    a("## 二、按线看剩余工作量")
    a()
    a("| 线 | 已完成（含产物齐全） | 待办卡 | 待办人日 |")
    a("|---|---|---|---|")
    for line in sorted(days_line_todo, key=lambda x: -days_line_todo[x]):
        a(f"| {line} | {by_line_done.get(line, 0)} | {by_line_todo[line]} | {days_line_todo[line]:.1f} |")
    a()
    a("## 三、波次总览（前 %d 波）" % min(args.waves, len(waves)))
    a()
    a("| 波 | 卡数 | 人日 | 时间片 | 主要线 |")
    a("|---|---|---|---|---|")
    for w in waves[: args.waves]:
        lines = "/".join(sorted({c["line"] or "-" for c in w["cards"]}))
        a(f"| W{w['index']} | {len(w['cards'])} | {w['days']} | {w['units']} | {lines} |")
    a()
    a("## 四、前 %d 波逐卡" % min(args.waves, len(waves)))
    a()
    for w in waves[: args.waves]:
        a(f"### W{w['index']}（{len(w['cards'])} 卡 / {w['days']} 人日 / {w['units']} 片）")
        a()
        a("| 卡 | 线 | 人日 | 解锁 | 产物 |")
        a("|---|---|---|---|---|")
        for c in w["cards"]:
            deliv = "、".join(f"`{d}`" for d in (c["deliverables"][:3] if isinstance(c["deliverables"], list) else [])) or "—"
            a(f"| `{c['cardId']}` | {c['line']} | {c['days']} | {c['unlocks']} | {deliv} |")
        a()
    a("## 五、怎么用这张表")
    a()
    a("1. **先记账**：把「产物齐全但未记账」的卡在台账标 done（附产物路径为证），否则每轮都会重复排它们。")
    a("2. **按波施工**：一个波次 = 一批可并行、写域互斥的卡；做完一批再开下一批，不跨波并行。")
    a("3. **每卡验收**：按 `accept` 的 G0/G1 逐条验，产物存在且非空只是 G0，G1 的语义必须真跑。")
    a("4. **路线图重算**：任何一批完成后重跑本脚本，波次会按新的完成集重排（幂等，不手改表）。")
    a()

    OUT_MD.write_text("\n".join(L), encoding="utf-8")
    OUT_JSON.write_text(json.dumps({
        "generated_by": "scripts/gen_roadmap.py",
        "inflight": args.inflight,
        "baseHd": BASE_HD,
        "totals": {
            "cards": len(cards), "humanDays": round(total_all, 1),
            "deliveredUnlogged": len(delivered_unlogged),
            "todoCards": len(todo), "todoDays": round(total_days, 1), "todoUnits": total_units,
        },
        "waves": waves,
    }, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"✓ 已写 {OUT_MD.relative_to(ROOT)} 与 .json")
    return 0


if __name__ == "__main__":
    sys.exit(main())

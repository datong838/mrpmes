#!/usr/bin/env python3
"""gen_roadmap_from_drill.py —— 用**演习跑出来的派卡顺序**当路线图，叠加真实交付状态。

为什么用演习序（而不是自己重算 LPT）：
  2026-11-27/28 的演习（`swarmharness/sim`，`caliber.py` 口径、5 worker、成本优先）
  已经为 1175 卡跑出了**派卡时刻 `t_dispatch`** —— 这就是"最佳执行顺序"的定版结果。
  另写一个简化器重排等于把演习结论丢掉，且两份顺序会打架。

三条事实必须分开看（混在一起就会假成功）：
  1. 演习 done 584 张 —— 是**模拟**结果，不等于磁盘有产物；
  2. 真实交付 555 张 —— 按 `accept` 的 deliverables 探盘（存在且非空）；
  3. 台账 status —— 只有 6 张 pre-done，基本没记账，最不可信。
  实测：演习 done 里只有 325 张真有产物，**259 张是"演习说完成、实物没有"**。

施工清单口径：
  真实待办（= 非交付）∩ 演习序 → 按 `t_dispatch` 排序（演习序即优先级）
  演习未派出的卡 → 按依赖 + 解锁数续排（标注来源）

用法：python3 scripts/gen_roadmap_from_drill.py [--write] [--batch 20] [--detail 10]
"""
from __future__ import annotations

import argparse
import collections
import json
import math
import pathlib
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DRILL_CANDIDATES = [
    Path("/Users/ddt/work/projects/aiagent/swarmharness/sim/viz/viz-data.json"),
]
LEDGER = ROOT / "tasknet/mes-project.json"
RECON = ROOT / "tasknet/散文件归档-20261221/路线图与对账族/卡产物对账.json"
OUT_MD = ROOT / "tasknet/散文件归档-20261221/路线图与对账族/主干路线图.md"
OUT_JSON = ROOT / "tasknet/散文件归档-20261221/路线图与对账族/主干路线图.json"

BASE_HD = 0.5


def units_of(hd: float) -> int:
    return 1 if hd <= BASE_HD else max(1, round(hd / BASE_HD))


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--write", action="store_true")
    ap.add_argument("--batch", type=int, default=20, help="每批卡数（阅读单位，不是并行度）")
    ap.add_argument("--detail", type=int, default=10, help="明细输出前 N 批")
    args = ap.parse_args()

    drill_path = next((p for p in DRILL_CANDIDATES if p.exists()), None)
    if drill_path is None:
        print("✗ 找不到演习 dump（swarmharness/sim/viz/viz-data.json）")
        return 1
    drill = json.loads(drill_path.read_text(encoding="utf-8"))
    nodes = {n["id"]: n for n in drill["nodes"]}
    meta = drill.get("meta", {})

    ledger = json.loads(LEDGER.read_text(encoding="utf-8"))
    cards = {c["card_id"]: c for c in ledger["cards"]}
    recon = {c["cardId"]: c for c in json.loads(RECON.read_text(encoding="utf-8"))["cards"]}
    delivered = {cid for cid, r in recon.items() if r["verdict"] == "DELIVERED"}
    drill_done = {cid for cid, n in nodes.items() if n.get("status") == "done"}

    todo = [c for c in cards.values() if c["card_id"] not in delivered]
    todo_ids = {c["card_id"] for c in todo}

    # ── 演习序：t_dispatch 升序（同刻按 t_done/worker/id 稳定排序）──
    dispatched = [n for n in drill["nodes"] if isinstance(n.get("t_dispatch"), (int, float)) and n["t_dispatch"] >= 0]
    dispatched.sort(key=lambda n: (n["t_dispatch"], n.get("t_done", 1e9), n.get("worker") or "", n["id"]))
    order = [n["id"] for n in dispatched]

    # 演习序中尚未真实交付的卡 = 主施工清单
    main_queue = [cid for cid in order if cid in todo_ids]
    main_set = set(main_queue)

    # 演习未派出的真实待办：按依赖+解锁续排（仅给出顺序，不重排已定版的演习序）
    rest = [cards[cid] for cid in todo_ids if cid not in main_set]
    unlocked = collections.Counter()
    for c in cards.values():
        for d in (c.get("depends_on") or []):
            unlocked[d] += 1
    done_now = set(delivered)
    rest_queue: list[str] = []
    pool_ = {c["card_id"]: c for c in rest}
    guard = 0
    while pool_ and guard < 2000:
        guard += 1
        ready = [c for c in pool_.values() if all(d in done_now or d in main_set for d in (c.get("depends_on") or []))]
        if not ready:
            break
        ready.sort(key=lambda c: (-unlocked[c["card_id"]], -c["human_days"], c["card_id"]))
        pick = ready[0]
        rest_queue.append(pick["card_id"])
        done_now.add(pick["card_id"])
        pool_.pop(pick["card_id"], None)

    # ── 自检 ────────────────────────────────────────────────
    errs: list[str] = []
    if len(set(main_queue)) != len(main_queue):
        errs.append("主清单有重复卡")
    if set(main_queue) & delivered:
        errs.append("主清单里混进了已交付卡")
    if set(main_queue) | set(rest_queue) != todo_ids:
        missing = todo_ids - (set(main_queue) | set(rest_queue))
        errs.append(f"覆盖不全，漏 {len(missing)} 卡：{list(missing)[:5]}")
    if not set(order) <= set(cards):
        errs.append("演习序里有台账不存在的卡")

    main_days = sum(cards[c]["human_days"] for c in main_queue)
    rest_days = sum(cards[c]["human_days"] for c in rest_queue)
    print(f"演习序来源：{drill_path.name}（run={meta.get('run')}，{meta.get('generated_at')}，workers={meta.get('workers')}）")
    print(f"  演习派出 {len(order)} 卡；演习 done {len(drill_done)}；真实交付 {len(delivered)}")
    print(f"  ⚠ 演习 done 但无产物：{len(drill_done - delivered)} 卡")
    print(f"  真实待办 {len(todo)} 卡 / {main_days + rest_days:.1f} 人日")
    print(f"    ├ 演习序主清单 {len(main_queue)} 卡 / {main_days:.1f} 人日")
    print(f"    └ 演习未派续排 {len(rest_queue)} 卡 / {rest_days:.1f} 人日")
    print("自检：" + ("✓ 通过" if not errs else "✗ " + "；".join(errs)))
    if errs:
        return 1
    if not args.write:
        return 0

    # ── 分批（阅读单位）──
    def batches(ids: list[str], size: int) -> list[list[str]]:
        return [ids[i:i + size] for i in range(0, len(ids), size)]

    main_batches = batches(main_queue, args.batch)
    rest_batches = batches(rest_queue, args.batch)

    def stat(ids: list[str]) -> tuple[float, int]:
        return (round(sum(cards[c]["human_days"] for c in ids), 1), sum(units_of(cards[c]["human_days"]) for c in ids))

    L: list[str] = []
    a = lambda s="": L.append(s)  # noqa: E731
    a("# 主干路线图（演习派卡顺序 × 真实交付状态）")
    a()
    a("> **顺序来源**：`swarmharness/sim/viz/viz-data.json` —— 2026-11-28 演习 dump")
    a(f"> （run=`{meta.get('run')}`、{meta.get('generated_at')}、{meta.get('workers')} workers、"
      f"{meta.get('total_cards')} 卡 / {meta.get('total_edges')} 边）。")
    a("> 演习已按 `caliber.py` 口径（时间片 = round(人日/0.5)、成本优先、依赖齐、写域互斥）")
    a("> 跑出每张卡的 `t_dispatch`，**本表直接沿用该顺序**，不另起一套重排。")
    a("> 完成判据不取演习结果，取**磁盘产物**（`卡产物对账.json`：deliverables 存在且非空）。")
    a()
    a("## 一、三方状态对照（混着看必然假成功）")
    a()
    a("| 口径 | 卡数 | 说明 |")
    a("|---|---|---|")
    a(f"| 演习 done | {len(drill_done)} | **模拟**完成，不代表磁盘有产物 |")
    a(f"| 真实交付 | {len(delivered)} | `accept` 产物的存在性 + 非空 |")
    a(f"| 台账 status=done | 6 | 基本没记账，最不可信 |")
    a()
    a("| 交集/差集 | 卡数 | 含义 |")
    a("|---|---|---|")
    a(f"| 演习 done ∩ 真实交付 | {len(drill_done & delivered)} | 真做完 |")
    a(f"| 演习 done − 真实交付 | **{len(drill_done - delivered)}** | **演习记了、实物没有**（按真实口径要重做） |")
    a(f"| 真实交付 − 演习 done | {len(delivered - drill_done)} | 演习之后补做的 |")
    a(f"| 真实待办 | **{len(todo)}** | 本路线图的施工面 |")
    a()
    a("## 二、施工面总账")
    a()
    total_days = main_days + rest_days
    a("| 分段 | 卡数 | 人日 | 时间片 | 说明 |")
    a("|---|---|---|---|---|")
    a(f"| 演习序主清单 | {len(main_queue)} | {main_days:.1f} | "
      f"{sum(units_of(cards[c]['human_days']) for c in main_queue)} | 按演习 `t_dispatch` 顺序施工 |")
    a(f"| 演习未派续排 | {len(rest_queue)} | {rest_days:.1f} | "
      f"{sum(units_of(cards[c]['human_days']) for c in rest_queue)} | 演习未跑到，按依赖+解锁续排 |")
    a(f"| **合计** | **{len(todo)}** | **{total_days:.1f}** | "
      f"**{sum(units_of(c['human_days']) for c in todo)}** | |")
    a()
    a(f"**工期（{meta.get('workers')} 人并行、5 天/周）**：{total_days:.0f} 人日 ÷ {meta.get('workers')} ≈ "
      f"{math.ceil(total_days / (meta.get('workers') or 5))} 工作日 ≈ "
      f"**{math.ceil(total_days / (meta.get('workers') or 5) / 5)} 周**。")
    a()
    a("## 三、演习序主清单（按 `t_dispatch` 升序，每批 %d 卡）" % args.batch)
    a()
    a("| 批 | 卡数 | 人日 | 时间片 | 演习 tick 范围 | 主要线 |")
    a("|---|---|---|---|---|---|")
    for i, b in enumerate(main_batches, 1):
        d, u = stat(b)
        ticks = [nodes[c]["t_dispatch"] for c in b]
        lines = "/".join(sorted({cards[c].get("line") or "-" for c in b}))
        a(f"| B{i} | {len(b)} | {d} | {u} | {min(ticks)}–{max(ticks)} | {lines} |")
    a()
    a("## 四、前 %d 批逐卡（照着做）" % min(args.detail, len(main_batches)))
    a()
    for i, b in enumerate(main_batches[: args.detail], 1):
        d, u = stat(b)
        a(f"### B{i}（{len(b)} 卡 / {d} 人日 / {u} 片）")
        a()
        a("| # | 卡 | 线 | 人日 | 演习 tick | 演习 worker | 产物 |")
        a("|---|---|---|---|---|---|---|")
        for j, cid in enumerate(b, 1):
            n = nodes[cid]
            deliv = cards[cid].get("deliverables") or []
            ds = "、".join(f"`{x}`" for x in deliv[:3]) or "—"
            a(f"| {j} | `{cid}` | {cards[cid].get('line')} | {cards[cid]['human_days']} | "
              f"{n['t_dispatch']} | {n.get('worker') or '—'} | {ds} |")
        a()
    a("## 五、演习未派出的续排（补充，不覆盖演习序）")
    a()
    a(f"> {len(rest_queue)} 卡是演习没跑到的（dump 时 `queued`）。排序口径：依赖齐 → 解锁下游数 → 人日 LPT。")
    a()
    a("| 批 | 卡数 | 人日 | 主要线 |")
    a("|---|---|---|---|")
    for i, b in enumerate(rest_batches, 1):
        d, _u = stat(b)
        lines = "/".join(sorted({cards[c].get("line") or "-" for c in b}))
        a(f"| R{i} | {len(b)} | {d} | {lines} |")
    a()
    a("## 六、怎么用")
    a()
    a("1. **按 B1→B2→… 施工**，批内可并行、批间串行；演习序已保证批内写域不冲突。")
    a("2. 每卡验收按 `accept` 的 G0/G1：G0 产物存在且非空，G1 语义必须真跑（不是看文件在不在）。")
    a("3. **先把 555 张已交付的卡记账**（产物路径为证），否则每轮都会把它们重新排进来。")
    a("4. 任何一批完成后重跑本脚本：真实交付集变了，主清单会自动缩短，不用手改表。")
    a()

    OUT_MD.write_text("\n".join(L), encoding="utf-8")
    OUT_JSON.write_text(json.dumps({
        "generated_by": "scripts/gen_roadmap_from_drill.py",
        "drill": {"path": str(drill_path), "meta": meta},
        "totals": {
            "drillDone": len(drill_done), "delivered": len(delivered),
            "drillDoneButNoArtifact": len(drill_done - delivered),
            "deliveredAfterDrill": len(delivered - drill_done),
            "todoCards": len(todo), "todoDays": round(total_days, 1),
            "mainQueue": len(main_queue), "mainDays": main_days,
            "restQueue": len(rest_queue), "restDays": rest_days,
        },
        "mainQueue": main_queue, "restQueue": rest_queue,
    }, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"✓ 已写 {OUT_MD.relative_to(ROOT)} 与 .json")
    return 0


if __name__ == "__main__":
    sys.exit(main())

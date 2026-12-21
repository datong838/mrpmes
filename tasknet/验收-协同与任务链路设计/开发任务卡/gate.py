#!/usr/bin/env python3
"""开发任务卡导航与门禁（BOARD）。

职责：板(board.json) 是状态唯一真相；卡(cards/*.md) 是执行说明；本脚本负责「告诉你下一步做什么」并拦住不合规的流转。

命令（在仓库根执行，路径自动解析，不依赖当前目录）：
  resume                     我是谁、上次到哪、WIP 中的卡、下一步可做的卡、环境预检概览
  next [--limit N] [--chain C] [--suggest]
                              仅列下一步可做的卡（依赖已全部 done，按优先级/卡号排序）
                              --chain 只看某业务链；--suggest 把主干链首选排第一行（默认不开，排序稳定）
  suggest                    只看建议首选卡（主干链优先，避免链尾卡插队）；不写板
  focus [chain]              按业务链展示待办序列（已完成/当前可做/后续锁定）；chain 省略列全部链
                             链名：planning/production/quality/warehouse/finance/procurement/subcontract/
                             mold/equipment/energy/people/platform/improvement/correction/sales/engineering
  plan <id>                  看一张卡的目标/步骤/交付物/verify 清单
  start <id>                 开始一张卡（校验：状态允许、依赖全部 done、WIP 上限未满）
  check <id> [--phase P]     跑该卡 verify（P=all|now|dev|runtime），记录 last_check；全部通过才允许 close
  dry <id> [--phase P]       只跑 verify 不改状态（开工前自检基线）
  dry-all [--phase now]      对全部卡跑指定阶段 verify（不停写板；用于基线/契约回归巡检）
  close <id> --evidence <p>  关闭（要求：in_progress、last_check 全过且晚于 start、证据文件存在且非空）
  pause <id> --reason <r>    暂停（保留 WIP 记录）
  status                     状态汇总
  audit                      板完整性 + 漏卡/指纹/依赖/Q0/Q1/BOARD 同步（调 checks/check_coverage.py）+ WIP 检查
  render                     由 board.json 重绘 BOARD.md（不手改）
  ledger [--tail N]          事件流水
  preflight                  环境预检（server 8080 / PG / renderer 5173 / Chrome 9223 / vitest）
  drill                      运行 _drill/run_drill.py 门禁与查漏演练（合成板，不污染真实板）
  walk                       运行 _drill/run_walk.py 全盘走查：全部卡逐个走导航 + 逐份方案↔卡比对（临时副本，不污染真实板）
  nav                        运行 _drill/run_nav_rehearsal.py 导航演习：待办逐张不遗漏 + 顺序合理 + 全量从零走查（真实板只读）

退出码：0 通过；1 失败/被门禁拦下；2 用法或环境问题。
"""
from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import time
import urllib.request
from datetime import datetime
from pathlib import Path

HERE = Path(__file__).resolve().parent
BOARD_PATH = HERE / "board.json"
BOARD_MD = HERE / "BOARD.md"
LEDGER = HERE / "ledger.jsonl"
COVERAGE = HERE / "checks" / "check_coverage.py"
DRILL = HERE / "_drill" / "run_drill.py"
WALK = HERE / "_drill" / "run_walk.py"


def use_board(rel: str):
    """--board 补充板/board2.json：切换板文件（旧板 125 卡零影响，门禁全复用）。
    ledger 随板分文件，事件不混写。"""
    global BOARD_PATH, BOARD_MD, LEDGER
    p = Path(rel)
    if not p.is_absolute():
        p = HERE / p
    if not p.exists():
        print(f"✗ 板文件不存在：{rel}")
        raise SystemExit(2)
    BOARD_PATH = p
    BOARD_MD = p.with_suffix(".md")
    LEDGER = p.with_suffix(".events.jsonl")
KIND_ORDER = {"governance": 0, "base": 1, "data": 2, "trace": 3, "node": 4, "accept": 5}
PHASE_ORDER = {"now": 0, "dev": 1, "runtime": 2}

# 业务链顺序：来自 client/renderer/src/components/chainNav/businessChainMap.ts flowDefinitions.pages。
# 仅用于 focus 视图（派卡参考）；不改变 doable() 默认排序与门禁判定。
CHAIN_PAGES = {
    "sales": ["SAL-01", "SAL-02", "SAL-05", "SAL-03", "SAL-04", "SAL-06"],
    "engineering": ["ENG-01", "ENG-02", "ENG-03"],
    "planning": ["PLN-01", "BUY-01", "PLN-02", "PLN-03", "SHOP-01", "PLN-04"],
    "production": ["SHOP-01", "SHOP-02", "QLT-02", "QLT-03", "WH-02", "SHOP-03"],
    "quality": ["QLT-01", "QLT-02", "QLT-03", "QLT-04"],
    "mold": ["MOLD-01", "MOLD-02", "MOLD-03"],
    "procurement": ["BUY-01", "BUY-02", "WH-01", "QLT-03", "FIN-01", "FIN-03"],
    "subcontract": ["BUY-03", "WH-02", "WH-01", "FIN-01"],
    "warehouse": ["WH-01", "WH-02", "WH-03", "WH-04", "WH-05"],
    "finance": ["FIN-01", "FIN-02", "FIN-04", "FIN-03", "FIN-05", "FIN-06"],
    "people": ["HR-01", "HR-02", "HR-03"],
    "equipment": ["EQ-01", "EQ-02", "EQ-03"],
    "energy": ["ENE-01", "ENE-02"],
    "platform": ["DOC-01", "DOC-02", "DOC-03", "ADM-02", "ADM-01", "ADM-03"],
    "improvement": ["MGT-01", "MGT-03", "MGT-02"],
    "correction": ["SHOP-02", "QLT-03", "WH-03", "FIN-05", "HR-02", "FIN-06"],
}


def card_code(c):
    m = re.match(r"((?:PLN|SHOP|QLT|WH|FIN|HR|DOC|ADM|MGT|MOLD|EQ|ENE|BUY|SAL|ENG)-\d+)", c.get("title") or "")
    return m.group(1) if m else None


# 主干链顺序：来自 businessChainMap.ts flowDefinitions[main].pages（订单兑现与生产经营主干）。
# 仅用于"建议首选"的挑选（resume/suggest/next --suggest），不改变 doable() 默认排序与门禁判定。
MAIN_CHAIN = ["SAL-01", "SAL-02", "SAL-05", "ENG-02", "SAL-03", "PLN-01", "PLN-02",
              "SHOP-01", "SHOP-02", "QLT-03", "WH-04", "WH-05", "FIN-01", "FIN-03", "FIN-06"]
MAIN_RANK = {code: i for i, code in enumerate(MAIN_CHAIN)}


def suggest_first(cands):
    """从可做卡里挑"建议首选"：主干链上的卡优先、按主干序；主干外的按 doable 原序兜底。

    只影响导航展示的建议动作，不改依赖门禁、不改 doable() 返回顺序（walk/next 默认仍用原序）。
    """
    if not cands:
        return None
    ranked = [c for c in cands if card_code(c) in MAIN_RANK]
    if ranked:
        return min(ranked, key=lambda c: MAIN_RANK[card_code(c)])
    return cands[0]


def now_iso():
    return datetime.now().strftime("%Y-%m-%dT%H:%M:%S")


def load():
    b = json.loads(BOARD_PATH.read_text(encoding="utf-8"))
    return b, {c["id"]: c for c in b["cards"]}


def save(b):
    tmp = BOARD_PATH.with_suffix(".json.tmp")
    tmp.write_text(json.dumps(b, ensure_ascii=False, indent=1), encoding="utf-8")
    os.replace(tmp, BOARD_PATH)


def log_event(event, cid="", detail=""):
    rec = {"at": now_iso(), "event": event, "id": cid, "detail": detail}
    with LEDGER.open("a", encoding="utf-8") as f:
        f.write(json.dumps(rec, ensure_ascii=False) + "\n")


def repo_root(b):
    return Path(b["meta"].get("repo_root") or HERE.parents[3])


def short(s, n=64):
    s = re.sub(r"\s+", " ", str(s or "")).strip()
    return s if len(s) <= n else s[: n - 1] + "…"


def doable(byid):
    out = []
    for c in byid.values():
        if c["status"] in ("pending", "paused"):
            if all(byid.get(d, {}).get("status") == "done" for d in c.get("deps") or []):
                out.append(c)
    out.sort(key=lambda c: (c.get("priority", 9), KIND_ORDER.get(c["kind"], 9), c["id"]))
    return out


def wip(byid):
    return [c for c in byid.values() if c["status"] == "in_progress"]


def reachable_ids(byid):
    """从 done 集合出发闭包求解可达卡：依赖全部可达（含无依赖）即加入；依赖缺失/成环的卡永不可达。"""
    reached = {cid for cid, c in byid.items() if c.get("status") == "done"}
    changed = True
    while changed:
        changed = False
        for cid, c in byid.items():
            if cid in reached:
                continue
            if all(d in reached for d in (c.get("deps") or [])):
                reached.add(cid)
                changed = True
    return reached


def stuck_cards(byid):
    """导航永远列不出的卡：依赖卡缺失或依赖成环（next 只列依赖全 done 的卡，这类卡会被静默漏掉）。"""
    reached = reachable_ids(byid)
    return [c for c in sorted(byid.values(), key=lambda x: x["id"]) if c["id"] not in reached]


def run_verify(c, phase="all", verbose=True):
    b, _ = load()
    root = repo_root(b)
    results = []
    picked = [v for v in c.get("verify") or [] if phase == "all" or v.get("phase") == phase]
    if not picked:
        if verbose:
            print(f"  没有 phase={phase} 的 verify 条目")
        return results
    for i, v in enumerate(c.get("verify") or [], 1):
        if v not in picked:
            continue
        cmd = v["cmd"]
        timeout = int(v.get("timeout_sec") or 60)
        t0 = time.time()
        try:
            p = subprocess.run(
                ["bash", "-lc", cmd],
                cwd=str(root),
                capture_output=True,
                text=True,
                timeout=timeout,
                env={**os.environ, "MES_CARD_ID": c["id"]},
            )
            out = (p.stdout or "") + (("\n" + p.stderr) if p.stderr else "")
            rc = p.returncode
            timed_out = False
        except subprocess.TimeoutExpired as e:
            out = ((e.stdout or b"") if isinstance(e.stdout, bytes) else (e.stdout or "")).decode() if isinstance(e.stdout, bytes) else str(e.stdout or "")
            out = str(out or "") + f"\n超时 {timeout}s"
            rc = 124
            timed_out = True
        dur = round(time.time() - t0, 2)
        expect = v.get("expect") or "exit0"
        ok = False
        if expect == "exit0":
            ok = rc == 0
        elif expect == "nonzero":
            ok = rc != 0
        elif expect.startswith("contains:"):
            ok = expect[len("contains:"):] in out
        elif expect.startswith("regex:"):
            ok = re.search(expect[len("regex:"):], out) is not None
        else:
            ok = False
        rec = {
            "idx": i, "name": v["name"], "phase": v.get("phase"), "ok": ok,
            "rc": rc, "dur": dur, "expect": expect, "timed_out": timed_out,
            "out": short(out, 300),
        }
        results.append(rec)
        if verbose:
            tag = "PASS" if ok else "FAIL"
            print(f"  [{tag}] ({rec['phase']}) {v['name']} · {dur}s")
            if not ok:
                print(f"         rc={rc} expect={expect}")
                tail = out.strip().splitlines()[-4:] if out.strip() else []
                for line in tail:
                    print("         | " + short(line, 160))
    return results


# ---------------- commands ----------------


def cmd_resume(args):
    b, byid = load()
    cards = b["cards"]
    counts = {}
    for c in cards:
        counts[c["status"]] = counts.get(c["status"], 0) + 1
    print("=" * 72)
    print(f"开发导航板：{b['meta']['name']}  ·  更新 {b['meta'].get('generated_at')}")
    print(f"卡总数 {len(cards)}：{counts}")
    # 最近事件
    ev = []
    if LEDGER.is_file():
        ev = [json.loads(x) for x in LEDGER.read_text(encoding="utf-8").splitlines() if x.strip()][-5:]
    if ev:
        print("\n最近事件：")
        for e in ev:
            print(f"  {e['at']}  {e['event']:<6} {e.get('id',''):<4} {short(e.get('detail',''), 70)}")
    # WIP
    w = wip(byid)
    print("\n进行中（WIP）：")
    if not w:
        print("  （无）")
    for c in w:
        lc = c.get("last_check") or {}
        print(f"  ▶ {c['id']} {short(c['title'], 60)}  [started {c.get('started_at')}]")
        print(f"    目标：{short(c.get('summary'), 90)}")
        print(f"    上次 check：{'全过' if lc.get('all_pass') else ('有失败项' if lc else '未运行')}  {lc.get('at','')}  ({lc.get('passed',0)}/{lc.get('total',0)})")
        print(f"    下一步：gate.py check {c['id']}  → 全过后 gate.py close {c['id']} --evidence <文件>")
        if lc and not lc.get("all_pass"):
            for r in lc.get("results", []):
                if not r.get("ok"):
                    print(f"      ✗ {r['name']}")
    # 下一步
    print("\n下一步可做的卡（依赖已全部 done）：")
    d = doable(byid)
    if not d:
        print("  （无）——看 audit 是否有缺口，或所有卡已完成")
    lim = 10
    for c in d:
        ready = ""
        if c["kind"] == "node":
            ready = "  [页面]"
        print(f"  {c['id']:<4} {c['kind']:<10} P{c.get('priority',1)} {short(c['title'], 58)}{ready}")
        print(f"       {short(c.get('summary'), 92)}")
    if len(d) > lim:
        print(f"  … 另有 {len(d)-lim} 张可做卡（gate.py next 全量列出）")
    if d:
        s = suggest_first(d)
        main_note = "（主干链优先）" if card_code(s) in MAIN_RANK else ""
        print(f"\n建议动作：gate.py plan {s['id']}  →  gate.py start {s['id']}  →  gate.py check {s['id']}  {main_note}")
        print(f"  说明：'下一步'列表按优先级/卡号排列（平等可做）；建议动作按主干业务链挑选，避免链尾卡插队。用 gate.py suggest 只看首选。")
    st = stuck_cards(byid)
    if st:
        print(f"\n⚠ 不可达卡 {len(st)} 张（依赖缺失或成环，next 永远不会列出）：{', '.join(c['id'] for c in st[:16])}")
        print("  处理：gate.py audit 查依赖/成环原因；修好前这些卡等于漏卡")
    # 环境概览
    print("\n环境预检概要（详情 gate.py preflight）：")
    for name, ok, info in env_checks():
        print(f"  {'✓' if ok else '✗'} {name:<22} {info}")
    return 0


def cmd_next(args):
    b, byid = load()
    d = doable(byid)
    chain = getattr(args, "chain", None)
    if chain:
        if chain not in CHAIN_PAGES:
            print(f"未知业务链 {chain}；可选：{', '.join(CHAIN_PAGES)}")
            return 2
        codes = set(CHAIN_PAGES[chain])
        d = [c for c in d if card_code(c) in codes]
        print(f"# 业务链 {chain} 的可做卡（默认排序不变，仅过滤）")
    if getattr(args, "suggest", False) and not chain:
        # 可选：按主干链优先把建议首选排到第一行；默认不开，保持 walk/历史排序稳定。
        s = suggest_first(d)
        if s:
            d = [s] + [c for c in d if c["id"] != s["id"]]
        print("# 已按主干链优先排序（建议首选在第一行）")
    lim = args.limit or 0
    for c in (d[:lim] if lim else d):
        print(f"{c['id']}\t{c['kind']}\tP{c.get('priority',1)}\t{c['title']}\t依赖: {','.join(c.get('deps') or []) or '-'}")
    print(f"合计 {len(d)} 张可做卡")
    st = stuck_cards(byid)
    if st:
        print(f"⚠ 不可达卡 {len(st)} 张（依赖缺失或成环，next 永远不会列出）：{', '.join(c['id'] for c in st[:24])}")
        print("  处理：gate.py audit 查依赖/成环原因；修好前这些卡等于漏卡")
        return 1
    return 0


def cmd_suggest(args):
    """打印建议首选卡（主干链优先），供人/演练脚本作为唯一真源；不写板。"""
    b, byid = load()
    d = doable(byid)
    if not d:
        print("（无可做卡）")
        return 0
    s = suggest_first(d)
    print(f"{s['id']}\t{s['title']}\t主干序 {MAIN_RANK.get(card_code(s), '-')}")
    return 0


def cmd_focus(args):
    """按业务链展示链路序 + 当前状态，供派卡决策；不写板、不改状态、不改 next 默认排序。"""
    b, byid = load()
    ready = {c["id"] for c in doable(byid)}
    chains = [args.chain] if args.chain else list(CHAIN_PAGES)
    if args.chain and args.chain not in CHAIN_PAGES:
        print(f"未知业务链 {args.chain}；可选：{', '.join(CHAIN_PAGES)}")
        return 2
    for chain in chains:
        codes = CHAIN_PAGES[chain]
        print(f"\n# {chain}（{' → '.join(codes)}）")
        seq = []
        for code in codes:
            for c in b["cards"]:
                if card_code(c) == code:
                    seq.append(c)
        if not seq:
            print("  （本链暂无对应卡）")
            continue
        for i, c in enumerate(seq, 1):
            st = c["status"]
            tag = "✓done" if st == "done" else ("▶可做" if c["id"] in ready else ("●进行" if st == "in_progress" else "○锁定"))
            deps = ",".join(c.get("deps") or []) or "-"
            print(f"  {i}. [{tag:<6}] {c['id']:<4} {c['title'][:40]:<40} deps={deps}")
    print("\n说明：'可做'=依赖全 done；'锁定'=前驱未完成。派卡仍从可做卡里按 gate.py next 取，focus 只给链路序参考。")
    return 0


def cmd_plan(args):
    b, byid = load()
    c = byid.get(args.id)
    if not c:
        print(f"未知卡号：{args.id}")
        return 2
    print(f"# {c['id']} · {c['title']}  [{c['status']}]")
    print(f"类型：{c['kind']}  优先级：P{c.get('priority',1)}  依赖：{', '.join(c.get('deps') or []) or '—'}")
    print(f"摘要：{c.get('summary')}")
    if c.get("doc"):
        print(f"来源方案：{c['doc']}")
    if c.get("sources"):
        print(f"来源方案：{', '.join(c['sources'])}")
    if c.get("page_route"):
        print(f"路由：{c['page_route']}  组件：{c.get('component')} ({c.get('component_file')})")
    deps_not_done = [x for x in c.get("deps") or [] if byid.get(x, {}).get("status") != "done"]
    if deps_not_done:
        print(f"⚠ 未满足依赖：{', '.join(deps_not_done)}")
    print(f"\n卡片说明：{HERE / 'cards' / (c['id'] + '.md')}")
    print(f"\nverify（{len(c.get('verify') or [])} 条）：")
    for i, v in enumerate(c.get("verify") or [], 1):
        print(f"  {i:>2}. [{v.get('phase'):<7}] {v['name']}")
        print(f"      $ {v['cmd']}")
        print(f"      expect: {v['expect']}")
    if c.get("evidence"):
        print(f"\n证据：{c['evidence']}")
    return 0


def _check_prereqs(c, byid, b):
    if c["status"] == "done":
        return "已 done，不能重复 start"
    if c["status"] == "in_progress":
        return "已 in_progress（直接 gate.py check 或 close）"
    bad = [d for d in c.get("deps") or [] if byid.get(d, {}).get("status") != "done"]
    if bad:
        return "依赖未完成：" + ", ".join(f"{d}({byid.get(d, {}).get('status', '缺失')})" for d in bad)
    limit = int(b["meta"].get("wip_limit") or 1)
    w = wip(byid)
    if len(w) >= limit:
        return f"WIP 上限 {limit} 已满：先完成/暂停 {', '.join(x['id'] for x in w)}"
    return None


def cmd_start(args):
    b, byid = load()
    c = byid.get(args.id)
    if not c:
        print(f"未知卡号：{args.id}")
        return 2
    err = _check_prereqs(c, byid, b)
    if err:
        print(f"✗ 不能 start {c['id']}：{err}")
        return 1
    c["status"] = "in_progress"
    c["started_at"] = now_iso()
    c["last_check"] = None
    save(b)
    log_event("start", c["id"], c["title"])
    print(f"✓ start {c['id']} · {c['title']}")
    print(f"  目标：{c.get('summary')}")
    print(f"  说明：{HERE / 'cards' / (c['id'] + '.md')}")
    print(f"  验证阶段：now(基线回归) / dev(开发验收) / runtime(需 5173+9223)")
    print(f"  下一步：完成开发后 gate.py check {c['id']}；全过后 gate.py close {c['id']} --evidence <文件>")
    return 0


def cmd_check(args):
    b, byid = load()
    c = byid.get(args.id)
    if not c:
        print(f"未知卡号：{args.id}")
        return 2
    if c["status"] != "in_progress":
        print(f"✗ check 要求卡处于 in_progress（当前 {c['status']}）；先 gate.py start {c['id']}")
        return 1
    print(f"▶ check {c['id']} · {c['title']}  (phase={args.phase})")
    res = run_verify(c, args.phase)
    all_items = len(c.get("verify") or [])
    total = len(res)
    passed = sum(1 for r in res if r["ok"])
    all_pass = total > 0 and passed == total
    covers_all = args.phase == "all" and total == all_items and total > 0
    c["last_check"] = {
        "at": now_iso(), "phase": args.phase, "total": total, "passed": passed,
        "all_verify": all_items, "covers_all": covers_all,
        "all_pass": all_pass, "results": [{k: r[k] for k in ("name", "phase", "ok", "rc", "dur")} for r in res],
    }
    save(b)
    log_event("check", c["id"], f"phase={args.phase} {passed}/{total}")
    if all_pass and not covers_all:
        print(f"\n结果：{passed}/{total} 通过（仅 phase={args.phase}；该卡共 {all_items} 条 verify，还有 {all_items - total} 条未跑）")
        print(f"✗ 不能 close：关闭要求全量验证，继续 gate.py check {c['id']}（默认 --phase all）")
        return 1
    print(f"\n结果：{passed}/{total} 通过；{'✓ 可 close' if all_pass else '✗ 未通过，修复后重跑 check'}")
    return 0 if all_pass else 1


def cmd_dry(args):
    b, byid = load()
    c = byid.get(args.id)
    if not c:
        print(f"未知卡号：{args.id}")
        return 2
    print(f"▶ dry {c['id']} · {c['title']}  (phase={args.phase})")
    res = run_verify(c, args.phase)
    total = len(res)
    passed = sum(1 for r in res if r["ok"])
    print(f"\n结果：{passed}/{total} 通过（dry 不写板）")
    return 0 if total and passed == total else 1


def cmd_dry_all(args):
    b, byid = load()
    phase = args.phase
    print(f"▶ dry-all phase={phase}（{len(b['cards'])} 张卡）")
    total = passed = 0
    bad_cards = []
    for c in b["cards"]:
        res = run_verify(c, phase, verbose=False)
        if not res:
            continue
        total += len(res)
        p = sum(1 for r in res if r["ok"])
        passed += p
        if p != len(res):
            bad_cards.append((c["id"], [f"{r['name']} rc={r['rc']} out={r['out'][:80]}" for r in res if not r["ok"]]))
    print(f"结果：{passed}/{total} 通过；不合格卡 {len(bad_cards)}")
    for cid, fails in bad_cards[:20]:
        print(f"  ✗ {cid}")
        for f in fails[:4]:
            print(f"      - {f}")
    if len(bad_cards) > 20:
        print(f"  … 另有 {len(bad_cards)-20} 张")
    return 0 if not bad_cards else 1


def cmd_close(args):
    b, byid = load()
    c = byid.get(args.id)
    if not c:
        print(f"未知卡号：{args.id}")
        return 2
    if c["status"] != "in_progress":
        print(f"✗ close 要求 in_progress（当前 {c['status']}）")
        return 1
    lc = c.get("last_check") or {}
    if not lc:
        print(f"✗ 未运行 check，不能 close：先 gate.py check {c['id']}")
        return 1
    if not lc.get("all_pass"):
        print(f"✗ 上次 check 未全过（{lc.get('passed')}/{lc.get('total')}），修复后重跑 gate.py check {c['id']}")
        return 1
    if not lc.get("covers_all"):
        print(f"✗ 上次 check 只覆盖 phase={lc.get('phase')}（{lc.get('passed')}/{lc.get('total')} 条，该卡共 {len(c.get('verify') or [])} 条），未做全量验证；先 gate.py check {c['id']}（默认 --phase all）")
        return 1
    if lc.get("at", "") < (c.get("started_at") or ""):
        print("✗ last_check 早于本次 start，请重跑 check")
        return 1
    ev = args.evidence
    if not ev:
        print("✗ close 必须带 --evidence <文件>（真实命令输出/截图/报告摘要）")
        return 1
    root = repo_root(b)
    p = Path(ev)
    if not p.is_absolute():
        p = (root / ev) if (root / ev).exists() else (HERE / ev)
    if not p.is_file() or p.stat().st_size < 20:
        print(f"✗ 证据文件不存在或过短：{ev}")
        return 1
    # 用户令：每完成一个任务卡须对照页面检查数据和功能展示。
    # 节点卡证据必须含页面对照痕迹（page_probe/截图/浏览器/运行时探针/页面对照），
    # 否则视为只写代码未验页面，拦住 close。
    ev_txt = p.read_text(encoding="utf-8", errors="ignore")
    if c.get("kind") == "node":
        marks = ["页面对照", "截图", "浏览器", "page_probe", "运行时探针", "page-probe", "页面探针"]
        if not any(m in ev_txt for m in marks):
            print(f"✗ 节点卡证据缺少「页面对照」痕迹（需含 {'/'.join(marks[:4])} 之一）：{ev}")
            print("  用户令：每完成一卡须对照页面检查数据和功能展示；请在证据里写明探针/截图结论后重试")
            return 1
    # G001 否定句拦截（2026-12-21，node+special 全生效）：证据含关键词，但关键词与「未做/未取…」否定词同段共现 → 拦。
    # 防的是「截图未做浏览器点测」式自曝（86 卡穿透根因）。段内已登记欠账（遗留/欠账+pending 子项声明）放行。
    NEG_WORDS = ["未做", "未取", "未运行", "未测", "未落盘", "未执行", "连接被拒"]
    REG_WORDS = ["已登记", "pending 子项", "欠账已登记", "已录入", "已立卡"]
    MARKS_ALL = ["页面对照", "截图", "浏览器", "page_probe", "运行时探针", "page-probe", "页面探针"]
    hit = None
    import re as _re
    for seg in ev_txt.split("\n\n"):
        if any(r in seg for r in REG_WORDS):
            continue
        # 共现口径：关键词与否定词在同一「句」（按句号/换行切）或邻近 30 字内——
        # 「截图未做浏览器点测」是同句共现（拦）；「浏览器实测通过。历史页未测（引用欠账）」异句且无登记词——
        # 但这类历史引用段常带「属/旧板/折扣清单」引用标记——放行引用类
        if _re.search(r"(属|见|参见|详见)[^。]{0,20}(欠账|折扣|旧板|清单|S-\d|G00)", seg):
            continue
        for sent in _re.split(r"[。;；\n]", seg):
            has_kw = any(m in sent for m in MARKS_ALL)
            has_neg = any(n in sent for n in NEG_WORDS)
            if has_kw and has_neg:
                hit = sent.strip()
                break
        if hit:
            break
    if hit:
        print(f"✗ 证据含「关键词+否定句」同段共现（G001 否定句拦截）：{ev}")
        print(f"  触发段落：{hit[:120]}")
        print("  处置：把该未完成项写进证据「遗留」节并声明已登记 pending 子项（或补做完再 close）")
        return 1
    # R23 四问门禁（2026-12-21，verify 卡生效）：V 卡证据必须答 R23 四问——
    # 核哪条需求/单据、数据从哪来、办完写到哪、回读看什么（或明确判「两张皮」并登记去向）。
    # 只看「页面对照/交互正常」而不看「功能是否绑定当前对象真实数据」的，拦 close。
    if c.get("kind") == "verify":
        R23_FIELDS = ["核哪条", "数据从哪来", "写到哪", "回读看什么"]
        r23_hits = sum(1 for k in R23_FIELDS if k in ev_txt)
        if r23_hits == 0:
            print(f"✗ V 卡证据未答 R23 四问（功能是否绑定当前对象真实数据：核哪条/数据从哪来/写到哪/回读看什么）：{ev}")
            print("  用户令：功能任务必须绑定当前对象真实数据资料；只写「页面对照/交互正常」不算过。")
            print("  处置：在证据中补 R23 四问答句（或判「两张皮」并登记去向）后重试")
            return 1
    c["status"] = "done"
    c["closed_at"] = now_iso()
    c["evidence"] = str(p.relative_to(root)) if str(p).startswith(str(root)) else str(p)
    # G002 遗留账本（2026-12-21）：close 时扫证据「遗留」节 → leftover 事件 + 卡字段（audit 可查欠账）
    leftovers = []
    for m in re.finditer(r"^[ \t>*-]*遗留[:：]\s*([^\n|]{4,120})", ev_txt, re.M):
        item = m.group(1).strip()
        if any(x in item for x in ("`", "（数组）", "log_event", "正则", "^遗留")):
            continue  # 文档自指/代码描述——不是真遗留
        if not any(r in item for r in ("已登记", "已立卡", "pending 子项", "已录入")) or any(k in item for k in ("属", "→", "G0", "B1", "R1")):
            leftovers.append(item)
    if leftovers:
        c["leftovers"] = leftovers
        log_event("leftover", c["id"], "; ".join(leftovers)[:200])
    else:
        c.pop("leftovers", None)
    save(b)
    log_event("close", c["id"], f"evidence={c['evidence']}")
    print(f"✓ close {c['id']} · {c['title']}")
    print(f"  证据：{c['evidence']}")
    nxt = doable(byid)
    if nxt:
        print(f"  下一步可做：{nxt[0]['id']} · {nxt[0]['title']}（共 {len(nxt)} 张可做；gate.py resume）")
    return 0


def cmd_pause(args):
    b, byid = load()
    c = byid.get(args.id)
    if not c:
        print(f"未知卡号：{args.id}")
        return 2
    if c["status"] != "in_progress":
        print(f"✗ pause 要求 in_progress（当前 {c['status']}）")
        return 1
    if not args.reason:
        print("✗ pause 必须带 --reason")
        return 1
    c["status"] = "paused"
    c["pause_reason"] = args.reason
    save(b)
    log_event("pause", c["id"], args.reason)
    print(f"✓ pause {c['id']}：{args.reason}")
    return 0


def cmd_status(args):
    b, byid = load()
    cards = b["cards"]
    by_status = {}
    for c in cards:
        by_status.setdefault(c["status"], []).append(c)
    print(f"板：{b['meta']['name']}  ·  WIP 上限 {b['meta'].get('wip_limit')}  ·  卡 {len(cards)}")
    for st in ("in_progress", "paused", "pending", "done"):
        arr = by_status.get(st, [])
        print(f"\n{st}: {len(arr)}")
        if st == "pending":
            cnt = {}
            for c in arr:
                cnt[c["kind"]] = cnt.get(c["kind"], 0) + 1
            print("  按类型：", cnt)
        elif st in ("in_progress", "paused"):
            for c in arr:
                print(f"  {c['id']} {short(c['title'], 60)}" + (f"  原因：{c.get('pause_reason')}" if st == "paused" else ""))
    d = doable(byid)
    if d:
        s = suggest_first(d)
        print(f"\n当前可做：{len(d)} 张；建议首选 {s['id']} · {s['title']}（主干链优先；gate.py suggest 可单看）")
    else:
        print("\n当前无可做卡")
    return 0


def cmd_audit(args):
    b, byid = load()
    ok = True
    print("▶ audit：板结构与完整性")
    if not isinstance(b.get("cards"), list) or not b["cards"]:
        print("  ✗ cards 为空"); ok = False
    w = wip(byid)
    limit = int(b["meta"].get("wip_limit") or 1)
    if len(w) > limit:
        print(f"  ✗ WIP {len(w)} 超过上限 {limit}"); ok = False
    else:
        print(f"  ✓ WIP {len(w)}/{limit}")
    # 卡片文件、verify 字段与依赖已由 check_coverage 覆盖
    _cov_args = [sys.executable, str(COVERAGE)]
    if str(BOARD_PATH) != str(HERE / "board.json"):
        _cov_args += ["--board", str(BOARD_PATH), "--card-dir", str(HERE)]
    p = subprocess.run(_cov_args, cwd=str(HERE), capture_output=True, text=True)
    print(p.stdout.strip())
    # G002 欠账清单：列所有 done 卡的 leftovers 字段（复测后重 close 会清掉）
    owes = [(c["id"], lv) for c in b["cards"] for lv in (c.get("leftovers") or [])]
    if owes:
        print(f"▶ 遗留欠账（{len(owes)} 条——复测清账后重 close 即消）：")
        for cid, lv in owes:
            print(f"  - {cid}: {lv[:90]}")
    if p.returncode != 0:
        ok = False
        if p.stderr:
            print(p.stderr.strip())
    log_event("audit", "", "pass" if ok else "fail")
    print(f"\naudit 结果：{'✓ 全过' if ok else '✗ 有缺口'}")
    return 0 if ok else 1


def render_board(b):
    cards = b["cards"]
    byid = {c["id"]: c for c in cards}
    counts = {}
    for c in cards:
        counts[c["status"]] = counts.get(c["status"], 0) + 1
    d = doable(byid)
    order = sorted(cards, key=lambda c: (KIND_ORDER.get(c["kind"], 9), c.get("priority", 1), c["id"]))
    L = []
    A = L.append
    A("# 开发任务卡导航板 BOARD（验收-协同与任务链路设计 20261218）\n")
    A("> 本文件由 `gate.py render` 从 `board.json` 生成，**不要手改**；状态以 `board.json` 为准。")
    A(f"> 生成时间：{b['meta'].get('generated_at')}  ·  卡总数 **{len(cards)}**  ·  状态：{counts}  ·  WIP 上限 {b['meta'].get('wip_limit')}\n")
    A("## 怎么走（导航机制）\n")
    A("```")
    A(f"cd {b['meta'].get('repo_root')}")
    A(f"python3 {b['meta'].get('card_dir')}/gate.py resume        # 看上次到哪、WIP、下一步可做卡、环境")
    A(f"python3 {b['meta'].get('card_dir')}/gate.py plan N03        # 看一张卡的目标/交付物/verify")
    A(f"python3 {b['meta'].get('card_dir')}/gate.py start N03       # 开工（依赖必须全 done + WIP 未满）")
    A(f"python3 {b['meta'].get('card_dir')}/gate.py check N03       # 跑 board.json 里该卡 verify，全过才能 close")
    A(f"python3 {b['meta'].get('card_dir')}/gate.py close N03 --evidence {b['meta'].get('card_dir')}/evidence/N03-验收.md")
    A(f"python3 {b['meta'].get('card_dir')}/gate.py audit           # 板完整性 + 漏卡/指纹/依赖/Q0/Q1/BOARD 同步")
    A(f"python3 {b['meta'].get('card_dir')}/gate.py drill           # 门禁与漏卡模拟演练（合成板）")
    A(f"python3 {b['meta'].get('card_dir')}/gate.py walk            # 全盘走查：全部卡逐个可达 + 逐份方案↔卡比对（临时副本）")
    A("```\n")
    A("门禁规则：")
    A("- `start`：状态允许（pending/paused）、所有依赖卡 `done`、未超 WIP 上限；否则拦住并说明。")
    A("- `check`：仅 `in_progress` 可跑；按 `verify` 逐条执行（`exit0` / `contains:` / `regex:` / `nonzero`），结果写 `last_check`。")
    A("- `close`：必须 `last_check.all_pass` 且晚于 `started_at`，必须 `--evidence <文件>` 非空存在；否则拦住。")
    A("- verify 阶段：`now` 基线回归（开工前应全过）；`dev` 开发完成后转绿；`runtime` 需 renderer 5173 + Chrome 9223（`preflight` 检查）。")
    A("- 每张卡至少 1 条 `dev`/`runtime` 验收项；没有验收项的卡会被 `audit` 判缺口。\n")
    A("## 下一步可做（依赖已全部 done）\n")
    if not d:
        A("- （无）\n")
    else:
        for c in d[:12]:
            A(f"- **{c['id']}** `{c['kind']}` P{c.get('priority', 1)} · {c['title']}  ")
            A(f"  {short(c.get('summary'), 110)}")
        if len(d) > 12:
            A(f"- … 另有 {len(d) - 12} 张（`gate.py next`）")
        A("")
    A("## 全部任务卡\n")
    A("<!-- BOARD_TABLE_START -->")
    A("| 卡号 | 类型 | 标题 | 依赖 | 状态 | verify 数 |")
    A("| --- | --- | --- | --- | --- | --- |")
    for c in order:
        deps = ",".join(c.get("deps") or []) or "-"
        if len(deps) > 40:
            deps = f"全部其它卡({len(c.get('deps') or [])})"
        title = str(c["title"]).replace("|", "\\|")
        A(f"| {c['id']} | {c['kind']} | {title} | {deps} | {c['status']} | {len(c.get('verify') or [])} |")
    A("<!-- BOARD_TABLE_END -->")
    A("")
    A("## 卡的分类\n")
    kinds = {}
    for c in cards:
        kinds.setdefault(c["kind"], []).append(c["id"])
    names = {
        "governance": "治理约束（开发期红线/纪律）",
        "base": "公共底座（协同本体/事件/IM/排程发布/N13/生命周期/紧凑组件/矩阵）",
        "data": "数据承接与补挂（补迁/锚点/承接键）",
        "trace": "决策与实施期输入追溯（Q0）",
        "node": "节点页面开发（71 个节点，含 UI 交互整改与测试验证）",
        "accept": "收口验收与演练",
    }
    for k in ("governance", "base", "data", "trace", "node", "accept"):
        arr = kinds.get(k, [])
        if k == "node":
            A(f"- **{names[k]}**：{len(arr)} 张（N01–N71；每张来源对应同名方案报告）")
        elif k == "base":
            A(f"- **{names[k]}**：{len(arr)} 张 —— {', '.join(arr)}")
        else:
            A(f"- **{names[k]}**：{len(arr)} 张 —— {', '.join(arr)}")
    A("")
    A("配套文件：`cards/<卡号>.md`（执行说明：现状/目标/UI 整改/开发步骤/交付物/verify 清单）、`checks/`（dbq.sh、page_probe.mjs、check_coverage.py、check_all_nodes_runtime.py）、`_build/`（facts_nodes.json、special_cards.json、gen_cards.py、q1_matrix.json、pages-all-nodes.txt）、`_drill/run_drill.py`、`04-执行记录/`（演练与验收报告）。")
    A("")
    BOARD_MD.write_text("\n".join(L), encoding="utf-8")


def cmd_render(args):
    b, _ = load()
    render_board(b)
    log_event("render", "", f"cards={len(b['cards'])}")
    print(f"✓ 已重绘 {BOARD_MD}（{len(b['cards'])} 行）")
    return 0


def cmd_ledger(args):
    if not LEDGER.is_file():
        print("（无流水）")
        return 0
    lines = [json.loads(x) for x in LEDGER.read_text(encoding="utf-8").splitlines() if x.strip()]
    n = args.tail or 20
    for e in lines[-n:]:
        print(f"{e['at']}  {e['event']:<6} {e.get('id',''):<4} {e.get('detail','')}")
    return 0


def env_checks():
    out = []
    # server
    try:
        req = urllib.request.Request("http://127.0.0.1:8080/api/tnet/page/collaboration", headers={"accept": "application/json"})
        with urllib.request.urlopen(req, timeout=2.5) as r:
            out.append(("server 8080", r.status == 200, f"GET /api/tnet/page/collaboration → {r.status}"))
    except Exception as e:
        out.append(("server 8080", False, f"不可达：{e}"))
    # pg
    try:
        p = subprocess.run(["bash", str(HERE / "checks" / "dbq.sh"), "select 1"], capture_output=True, text=True, timeout=8)
        out.append(("PG mes_shard_01", p.returncode == 0 and p.stdout.strip() == "1", (p.stdout.strip() or p.stderr.strip())[:60]))
    except Exception as e:
        out.append(("PG mes_shard_01", False, f"不可达：{e}"))
    # renderer
    try:
        with urllib.request.urlopen("http://127.0.0.1:5173/", timeout=2.5) as r:
            out.append(("renderer 5173", r.status == 200, f"HTTP {r.status}"))
    except Exception as e:
        out.append(("renderer 5173", False, f"未运行：{e}"))
    # chrome
    try:
        with urllib.request.urlopen("http://127.0.0.1:9223/json/version", timeout=2.5) as r:
            body = r.read().decode(errors="ignore")
            m = re.search(r'"Browser":\s*"([^"]+)"', body)
            out.append(("chrome 9223", r.status == 200, m.group(1) if m else f"HTTP {r.status}"))
    except Exception as e:
        out.append(("chrome 9223", False, f"未运行：{e}"))
    # vitest
    root = repo_root(load()[0])
    for nm, rel in (("vitest server", "cloud/server/node_modules/.bin/vitest"), ("vitest renderer", "client/renderer/node_modules/.bin/vitest")):
        p = root / rel
        out.append((nm, p.is_file(), str(rel) if p.is_file() else f"缺失 {rel}"))
    return out


def cmd_preflight(args):
    print("环境预检（本门禁只读检查，不自动启动服务）：")
    ok_all = True
    for name, ok, info in env_checks():
        print(f"  {'✓' if ok else '✗'} {name:<18} {info}")
        if not ok and name in ("server 8080", "PG mes_shard_01", "vitest server", "vitest renderer"):
            ok_all = False
    if not ok_all:
        print("\n✗ 必需环境缺失：now/dev 阶段的 verify 可能无法执行。")
    else:
        print("\n✓ 必需环境就绪；runtime 阶段需另启 renderer 5173 与 Chrome 9223。")
    return 0 if ok_all else 1


def cmd_drill(args):
    if not DRILL.is_file():
        print(f"缺少演练脚本：{DRILL}")
        return 2
    p = subprocess.run([sys.executable, str(DRILL)], cwd=str(HERE))
    return p.returncode


def cmd_walk(args):
    """全盘走查：全部卡逐个走导航（临时副本模拟走到 done）+ 逐份方案↔卡比对；不改真实板。"""
    if not WALK.is_file():
        print(f"缺少走查脚本：{WALK}")
        return 2
    cmd = [sys.executable, str(WALK)] + (["-v"] if getattr(args, "verbose", False) else [])
    p = subprocess.run(cmd, cwd=str(HERE))
    return p.returncode


NAV = HERE / "_drill" / "run_nav_rehearsal.py"


def cmd_nav(args):
    """导航演习（全量口径）：待办逐张不遗漏 + 顺序合理（依赖硬约束 + 首批拓扑）+ 全量从零走查验首卡 H02；真实板只读。"""
    if not NAV.is_file():
        print(f"缺少导航演习脚本：{NAV}")
        return 2
    p = subprocess.run([sys.executable, str(NAV)], cwd=str(HERE))
    return p.returncode


def main():
    ap = argparse.ArgumentParser(description="开发任务卡导航与门禁")
    sub = ap.add_subparsers(dest="cmd")
    sub.add_parser("resume")
    p = sub.add_parser("next"); p.add_argument("--limit", type=int, default=0); p.add_argument("--chain", default="", help="只列指定业务链的可做卡"); p.add_argument("--suggest", action="store_true", help="把主干链首选排到第一行")
    sub.add_parser("suggest")
    p = sub.add_parser("focus"); p.add_argument("chain", nargs="?", default="", help="业务链名；省略列全部链")
    p = sub.add_parser("plan"); p.add_argument("id")
    p = sub.add_parser("start"); p.add_argument("id")
    p = sub.add_parser("check"); p.add_argument("id"); p.add_argument("--phase", default="all", choices=["all", "now", "dev", "runtime"])
    p = sub.add_parser("dry"); p.add_argument("id"); p.add_argument("--phase", default="all", choices=["all", "now", "dev", "runtime"])
    p = sub.add_parser("dry-all"); p.add_argument("--phase", default="now", choices=["now", "dev", "runtime"])
    p = sub.add_parser("close"); p.add_argument("id"); p.add_argument("--evidence", default="")
    p = sub.add_parser("pause"); p.add_argument("id"); p.add_argument("--reason", default="")
    sub.add_parser("status")
    sub.add_parser("audit")
    sub.add_parser("render")
    p = sub.add_parser("ledger"); p.add_argument("--tail", type=int, default=20)
    sub.add_parser("preflight")
    sub.add_parser("drill")
    p = sub.add_parser("walk"); p.add_argument("-v", "--verbose", action="store_true")
    sub.add_parser("nav")
    ap.add_argument("--board", default="", help="补充板路径（如 补充板/board2.json）；缺省用旧板 board.json")
    args = ap.parse_args()
    if args.board:
        use_board(args.board)
    if not args.cmd:
        ap.print_help()
        return 2
    fn = globals().get("cmd_" + args.cmd.replace("-", "_"))
    if not fn:
        print(f"未知命令：{args.cmd}")
        return 2
    return fn(args) or 0


if __name__ == "__main__":
    sys.exit(main())

#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""导航演习（全量口径，适配 125 卡新板）：
①已完成卡全部被过滤 ②待开发卡逐张不遗漏 ③顺序合理（依赖硬约束 + 首批拓扑 H02→S01→S02→P44/P45）；
并额外跑一遍 125 张全量从零走查（含已完成卡）验首卡 H02、无重复、无不可达。

只读真实板；两种走查都在临时副本上进行，不污染真实板、不 start 任何卡。

口径说明（沿用 2026-12-17 用户明确的口径）：检查对象必须是全部待办卡（或全量），
不是 gate.py next 当前吐出的当下可做几张。
"""
from __future__ import annotations

import importlib.util
import json
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
CARD_DIR = HERE.parent
GATE = CARD_DIR / "gate.py"
BOARD = CARD_DIR / "board.json"

# 复用 gate.py 里的权威业务链映射、业务码提取、建议逻辑，避免两处定义漂移
_spec = importlib.util.spec_from_file_location("gate_mod", GATE)
_gm = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_gm)
CHAIN_PAGES = _gm.CHAIN_PAGES
card_code = _gm.card_code
suggest_first = _gm.suggest_first

# 新板首批拓扑序（README 派卡总顺序：H02 → S01 → S02 → P44/P45 打样 → 四批）
BOOT_SEQ = ["H02", "S01", "S02", "P44", "P45"]
BRANK = {c: i for i, c in enumerate(BOOT_SEQ)}

ID_RE = re.compile(r"^([A-Z]+\d+)\t")


def run(gate: Path, args: list[str], cwd: Path):
    r = subprocess.run([sys.executable, str(gate)] + args, cwd=str(cwd),
                       capture_output=True, text=True)
    return r.returncode, r.stdout + r.stderr


def parse_next(out: str) -> list[str]:
    return [m.group(1) for line in out.splitlines() if (m := ID_RE.match(line))]


def walk(gate: Path, cwd: Path, board: dict, *, pick_fn=None, limit=None):
    """逐个 next→done 走查；pick_fn 决定从可做卡里挑哪张（默认 first）。
    返回 (seq, stuck_warn)。board 为完整板 dict（含 meta），就地改 cards 状态并写盘。"""
    byid = {c["id"]: c for c in board["cards"]}
    seq: list[str] = []
    stuck_warn = False
    n = limit or (len(board["cards"]) + 5)
    for _ in range(n):
        rc, out = run(gate, ["next"], cwd)
        if "不可达" in out:
            stuck_warn = True
        ids = parse_next(out)
        if not ids:
            break
        cands = [byid[i] for i in ids]
        chosen = pick_fn(cands) if pick_fn else cands[0]
        cid = chosen["id"]
        seq.append(cid)
        byid[cid]["status"] = "done"
        (cwd / "board.json").write_text(json.dumps(board, ensure_ascii=False, indent=1), encoding="utf-8")
    return seq, stuck_warn


def main() -> int:
    hard: list[bool] = []
    ref: list[bool] = []

    def ok(name: str, cond: bool, detail: str = "", *, reference: bool = False):
        (ref if reference else hard).append(cond)
        tag = "REF" if reference else ("PASS" if cond else "FAIL")
        print(f"[{tag}] {name}" + (f" — {detail}" if detail else ""))

    real = json.loads(BOARD.read_text(encoding="utf-8"))
    all_cards = real["cards"]
    done = {c["id"] for c in all_cards if c["status"] == "done"}
    pending = {c["id"] for c in all_cards if c["status"] != "done"}
    byid = {c["id"]: c for c in all_cards}

    print("=" * 74)
    print(f"资产盘点：共 {len(all_cards)} 张 = 已完成 {len(done)} + 待开发 {len(pending)}（125 卡新板）")
    print("=" * 74)
    ok("S1 全量资产分解无重叠无遗漏",
       len(done) + len(pending) == len(all_cards) and not (done & pending),
       f"done={len(done)} pending={len(pending)} total={len(all_cards)}")

    # ---------- A. 已完成卡全量过滤核对（对全部 done 逐张，不是只看 next 当下吐的几张） ----------
    if done:
        print()
        print("=" * 74)
        print(f"A. 已完成卡是否被全部过滤（逐张核对全部 {len(done)} 张 done）")
        print("=" * 74)
    rc, out_next = run(GATE, ["next"], CARD_DIR)
    nxt = set(parse_next(out_next))                       # next 待办 = 每行第一列
    _, out_res = run(GATE, ["resume"], CARD_DIR)
    res_plan = set(re.findall(r"gate\.py plan ([A-Z]+\d+)", out_res))  # resume 建议动作
    _, out_sug = run(GATE, ["suggest"], CARD_DIR)
    sug_id = out_sug.split("\t")[0].strip() if "\t" in out_sug else None  # suggest 首选
    sug_set = {sug_id} if sug_id else set()
    # 只检查"被当作待办/建议推荐"的位置，不扫全文（依赖列、最近事件属历史说明，不算泄漏）
    recommended = nxt | res_plan | sug_set
    leaked = sorted(cid for cid in done if cid in recommended)
    ok(f"A1 全部 {len(done)} 张 done 卡都不在待办/建议位（next 首列+resume plan+suggest）", not leaked,
       f"泄漏={leaked} 推荐集={len(recommended)}")
    ok("A2 next 待办集合与 done 零交集", rc == 0 and not (nxt & done),
       f"next={len(nxt)} 交集={sorted(nxt & done)}")
    bad = [i for i in nxt
           if byid[i]["status"] != "pending"
           or not all(byid.get(d, {}).get("status") == "done" for d in byid[i].get("deps") or [])]
    ok("A3 next 每张都是依赖全 done 的 pending 卡", not bad, f"异常={bad}")

    # ---------- B. 口径一：待办逐张走查（当前中途状态） ----------
    print()
    print("=" * 74)
    print(f"B. 口径一：待开发 {len(pending)} 张逐张走查（临时副本，不碰真实板）")
    print("=" * 74)
    tmp = Path(tempfile.mkdtemp(prefix="nav-rehearsal-p-"))
    shutil.copy2(GATE, tmp / "gate.py")
    cur = json.loads(BOARD.read_text(encoding="utf-8"))
    (tmp / "board.json").write_text(json.dumps(cur, ensure_ascii=False, indent=1), encoding="utf-8")
    seq, stuck1 = walk(tmp / "gate.py", tmp, cur)
    cur_by = {c["id"]: c for c in cur["cards"]}

    ok(f"B1 走查覆盖全部 {len(pending)} 张待办（逐张，不遗漏）",
       set(seq) == pending and len(seq) == len(pending),
       f"覆盖 {len(seq)}/{len(pending)} 漏={sorted(pending - set(seq))[:8]}")
    ok("B2 无重复走查", len(seq) == len(set(seq)), f"seq={len(seq)} uniq={len(set(seq))}")
    ok("B3 全程无不可达警告", not stuck1)
    rc, out = run(tmp / "gate.py", ["next"], tmp)
    ok("B4 走完后 next 归零", rc == 0 and "合计 0 张可做卡" in out)
    print(f"      走查顺序：{' → '.join(seq[:8])} … {' → '.join(seq[-4:])}")

    # ---------- C. 顺序合理（基于完整走查序列） ----------
    print()
    print("=" * 74)
    print("C. 顺序是否合理（基于全部待办走查序列：依赖硬约束 + 首批拓扑）")
    print("=" * 74)
    pos = {cid: i for i, cid in enumerate(seq)}
    bad_dep = [(cid, d) for cid in seq for d in (cur_by[cid].get("deps") or [])
               if d in pos and pos[d] > pos[cid]]
    ok("C1 依赖硬约束：前驱不晚于后继（全部待办）", not bad_dep, f"倒挂={bad_dep[:8]}")

    # 首批拓扑序：H02 → S01 → S02 → P44/P45 应按此序出现在走查序列
    boot_pairs = [(a, b) for a, b in zip(BOOT_SEQ, BOOT_SEQ[1:]) if a in pos and b in pos]
    boot_bad = [(a, b) for a, b in boot_pairs if pos[a] > pos[b]]
    ok("C2 首批拓扑序：H02 → S01 → S02 → P44/P45 顺序正确（共底座先于打样）", not boot_bad, f"违例={boot_bad}")

    # 与 gate.doable 同排序（priority, KIND_ORDER, id）——否则无主干卡时兜底取 cands[0] 会与 suggest 不一致
    doable_now = [c for c in all_cards if c["status"] in ("pending", "paused")
                  and all(byid.get(d, {}).get("status") == "done" for d in c.get("deps") or [])]
    doable_now.sort(key=lambda c: (c.get("priority", 9), _gm.KIND_ORDER.get(c.get("kind"), 9), c["id"]))
    # 与 gate.suggest_first 同规则（无主干链可做卡时按 doable 原序兜底）
    expect_suggest = suggest_first(doable_now)["id"] if doable_now else None
    suggest_id = out_sug.split("\t")[0].strip() if "\t" in out_sug else None
    ok("C3 建议首选与 suggest_first 同规则", suggest_id == expect_suggest,
       f"suggest={suggest_id} expect={expect_suggest}")
    if expect_suggest is None:
        ok("C3b resume 建议动作与 suggest 一致（无可做卡终态：resume 报下一步（无））",
           "下一步可做的卡（依赖已全部 done）：" in out_res and "（无）" in out_res,
           f"suggest={suggest_id}")
    else:
        ok("C3b resume 建议动作与 suggest 一致", bool(suggest_id) and f"gate.py plan {suggest_id}" in out_res,
           f"suggest={suggest_id}")

    # C4 每步都按 suggest_first 挑卡，走完不漏
    st3 = {c["id"]: c["status"] for c in all_cards}
    step_seq = []
    for _ in range(len(all_cards) + 5):
        d = [c for c in all_cards if st3[c["id"]] in ("pending", "paused")
             and all(st3.get(x) == "done" for x in (c.get("deps") or []))]
        # 同 gate.doable 排序（priority, KIND_ORDER, id）——兜底 cands[0] 才与 suggest 一致
        d.sort(key=lambda c: (c.get("priority", 9), _gm.KIND_ORDER.get(c.get("kind"), 9), c["id"]))
        if not d:
            break
        pick = suggest_first(d)["id"]
        step_seq.append(pick)
        st3[pick] = "done"
    ok(f"C4 建议序走完覆盖全部待办（{len(pending)} 张）", set(step_seq) == pending and len(step_seq) == len(pending),
       f"覆盖 {len(step_seq)}/{len(pending)} 漏={sorted(pending - set(step_seq))[:8]}")

    # ---------- D. 口径二：全量从零走查（含已完成卡，全部重新走一遍） ----------
    print()
    print("=" * 74)
    print(f"D. 口径二：{len(all_cards)} 张全量从零走查（把板临时重置为全 pending，含已完成卡）")
    print("=" * 74)
    tmp2 = Path(tempfile.mkdtemp(prefix="nav-rehearsal-full-"))
    shutil.copy2(GATE, tmp2 / "gate.py")
    full = json.loads(BOARD.read_text(encoding="utf-8"))
    for c in full["cards"]:
        c["status"] = "pending"
        c.pop("last_check", None)
        c.pop("started_at", None)
    (tmp2 / "board.json").write_text(json.dumps(full, ensure_ascii=False, indent=1), encoding="utf-8")
    seq_all, stuck2 = walk(tmp2 / "gate.py", tmp2, full)

    all_ids = {c["id"] for c in full["cards"]}
    ok(f"D1 全量走查覆盖 {len(all_ids)}/{len(all_ids)} 张（含已完成卡，不遗漏）",
       set(seq_all) == all_ids and len(seq_all) == len(all_ids),
       f"覆盖 {len(seq_all)}/{len(all_ids)} 漏={sorted(all_ids - set(seq_all))[:8]}")
    ok("D2 全量走查无重复", len(seq_all) == len(set(seq_all)), f"seq={len(seq_all)} uniq={len(set(seq_all))}")
    ok("D3 全量走查全程无不可达警告", not stuck2)
    pos_all = {cid: i for i, cid in enumerate(seq_all)}
    bad_all = [(cid, d) for cid in seq_all for d in (byid[cid].get("deps") or [])
               if d in pos_all and pos_all[d] > pos_all[cid]]
    ok("D4 全量依赖顺序自洽", not bad_all, f"倒挂={bad_all[:8]}")
    ok("D5 全量首卡 H02（唯一根；从零走查）", seq_all[:1] == ["H02"], f"first={seq_all[:1]}")
    print(f"      全量走查：{' → '.join(seq_all[:6])} … {' → '.join(seq_all[-4:])}")

    shutil.rmtree(tmp, ignore_errors=True)
    shutil.rmtree(tmp2, ignore_errors=True)
    print()
    print("=" * 74)
    print(f"结论：硬指标 {sum(hard)}/{len(hard)} 通过；参考指标 {sum(ref)}/{len(ref)} 通过")
    print(f"      口径一（待办 {len(pending)} 张）+ 口径二（全量 {len(all_cards)} 张）均已逐张演练")
    print("=" * 74)
    return 0 if all(hard) else 1


if __name__ == "__main__":
    sys.exit(main())

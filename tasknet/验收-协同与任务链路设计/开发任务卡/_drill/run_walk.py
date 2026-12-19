#!/usr/bin/env python3
"""开发任务卡全盘走查（导航机制演练 · 逐卡/逐份方案比对；不改真实板）。

适配 125 卡新板（验收-协同与任务链路设计 20261219：一方案一卡、方案在 方案/ 子目录、整批拍板、
依赖拓扑 H02 → S01 → S02 → 四批派卡）。

四部分：
  W1 导航走查（真实板临时副本）：把真实 board.json + gate.py 复制到临时目录，
     反复调用真实 `gate.py next` 取下一步可做卡 → 标记 done → 再 next，
     直到无卡可做；断言全部卡逐个被导航列出且仅一次、先决依赖都在它之前、
     无不可达卡、首卡为 H02（唯一根）、S01/S02 紧随其后按首批拓扑展开。真实 board.json 全程只读。
  W2 逐卡比对：卡片 md 存在且标题/卡号与板一致；verify 非空、条目重名 0、
     phase 合法、expect 语法合法、无未展开占位符；每卡引用方案指纹一致（board.doc_sha256 ↔ 文件实测）。
  W3 逐份比对 125 份方案 ↔ 125 张卡：一方案一卡、doc 唯一、指纹一致、卡内「施工入口」指向方案。
  W4 拍板与首批锚点：待拍板清单含「全部已拍板」；首批拓扑 H02/S01/S02/P44/P45 依赖关系正确；
     根卡 H02 无依赖、全站其余 124 卡从 H02 出发全部可达（拓扑连通）。

用法：python3 .../开发任务卡/_drill/run_walk.py [-v]
退出码 0=全部通过（无漏卡）。
"""
from __future__ import annotations

import hashlib
import json
import re
import shutil
import subprocess
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
CARD_DIR = HERE.parent
SPEC_DIR = CARD_DIR.parent / "方案"
GATE = CARD_DIR / "gate.py"
BOARD = CARD_DIR / "board.json"
TMP = HERE / "tmp-walk"
VERBOSE = "-v" in sys.argv or "--verbose" in sys.argv

KINDS = {"governance", "base", "data", "trace", "node", "accept", "special"}
PHASES = {"now", "dev", "runtime"}

results = []


def ok(name, cond, detail=""):
    results.append((name, bool(cond), detail))
    print(f"  [{'PASS' if cond else 'FAIL'}] {name}" + (f" · {detail}" if detail and not cond else ""))
    return bool(cond)


def run(cmd, cwd=None, timeout=60):
    p = subprocess.run(cmd, cwd=str(cwd) if cwd else None, capture_output=True, text=True, timeout=timeout)
    return p.returncode, (p.stdout or "") + (p.stderr or "")


def parse_next(out):
    ids = []
    for line in out.splitlines():
        if "\t" in line:
            ids.append(line.split("\t")[0].strip())
    return ids


def part_w1_walk(board):
    print("\nW1 导航走查（真实板临时副本，逐个 next → done → next；适配任意进度）")
    if TMP.exists():
        shutil.rmtree(TMP)
    TMP.mkdir(parents=True)
    shutil.copy2(GATE, TMP / "gate.py")
    shutil.copy2(BOARD, TMP / "board.json")
    gate = [sys.executable, str(TMP / "gate.py")]

    # 动态基线：剩余卡（非 done）为新走查目标；已 done 的保持稳定不重走。
    status_before = {c["id"]: c["status"] for c in board["cards"]}
    remaining = [c["id"] for c in board["cards"] if c["status"] != "done"]
    KIND_ORDER = {"governance": 0, "base": 1, "data": 2, "trace": 3, "node": 4, "accept": 5}
    byid = {c["id"]: c for c in board["cards"]}
    doable = [c for c in board["cards"] if c["status"] in ("pending", "paused")
              and all(byid.get(d, {}).get("status") == "done" for d in c.get("deps") or [])]
    doable.sort(key=lambda c: (c.get("priority", 9), KIND_ORDER.get(c["kind"], 9), c["id"]))
    expect_first = doable[0]["id"] if doable else None
    rc, out = run(gate + ["next"], cwd=TMP)
    first = parse_next(out)
    ok(f"W1.1 初始首选 {expect_first}（默认按优先级/卡号，动态计算）",
       (rc == 0 and bool(first) and first[0] == expect_first) if expect_first else (rc == 0 and not first and "0 张可做卡" in out), str(first[:8]))
    # 建议首选：主干链优先，用 gate.py suggest 作唯一真源
    rc, sgo = run(gate + ["suggest"], cwd=TMP)
    suggest_id = sgo.split("\t")[0].strip() if rc == 0 and "\t" in sgo else None
    ok(f"W1.1b suggest 给出主干首选 {suggest_id}",
       (bool(suggest_id) and suggest_id in first) if expect_first else ("无可做卡" in sgo or not sgo.strip()), sgo[:120])
    rc, out = run(gate + ["resume"], cwd=TMP)
    ok(f"W1.2 resume 建议动作指向 suggest 首选 {suggest_id}",
       (rc == 0 and bool(suggest_id) and f"gate.py plan {suggest_id}" in out) if expect_first
       else (rc == 0 and "下一步可做的卡（依赖已全部 done）：" in out and "（无）" in out))

    seq = []
    cur = json.loads((TMP / "board.json").read_text(encoding="utf-8"))
    cur_by = {c["id"]: c for c in cur["cards"]}
    while True:
        rc, out = run(gate + ["next"], cwd=TMP)
        ids = parse_next(out)
        if not ids:
            ok("W1.3 走查过程中 next 无不可达警告", rc == 0 and "不可达" not in out, out[-200:])
            break
        cid = ids[0]
        seq.append(cid)
        cur_by[cid]["status"] = "done"
        (TMP / "board.json").write_text(json.dumps(cur, ensure_ascii=False, indent=1), encoding="utf-8")
        if len(seq) > len(cur["cards"]) + 5:
            ok("W1.4 走查未死循环", False, f"seq={len(seq)}")
            break

    ok(f"W1.5 走查覆盖全部剩余卡 {len(remaining)}/{len(remaining)}（无漏卡、无重复）",
       len(seq) == len(remaining) and set(seq) == set(remaining) and len(set(seq)) == len(seq),
       f"reached={len(seq)}/{len(remaining)} unreached={sorted(set(remaining) - set(seq))[:8]}")
    # 依赖顺序自洽：走查序列内先决依赖在前；已 done 的前驱视为序列之前。
    pos = {cid: i for i, cid in enumerate(seq)}
    bad_dep = []
    for c in board["cards"]:
        if c["id"] not in pos:
            continue
        for d in c.get("deps") or []:
            if d in pos and pos[d] > pos[c["id"]]:
                bad_dep.append((c["id"], d))
    ok("W1.6 依赖顺序自洽（每卡先决依赖都排在它之前）", not bad_dep, str(bad_dep[:6]))
    last = seq[-1] if seq else None
    # 动态基线：H02 未 done 时首卡必须 H02（唯一根）；H02 已 done 后首卡 = 当前 doable 排序首张（如 H01）。
    # 中途状态下走查起点是「下一个可做卡」，不是永远 H02——已 done 卡不在待办走查序列里。
    h02_done = status_before.get("H02") == "done"
    expect_first = "H02" if not h02_done else (expect_first if expect_first else None)
    ok(f"W1.7 首卡 {expect_first}（动态基线：H02 未完成→唯一根；已完成→当前可做首张；末位 {last}）",
       seq[:1] == ([expect_first] if expect_first else []), f"first={seq[:1]} last={seq[-1:]}")
    pos_s = {cid: i for i, cid in enumerate(seq)}
    ok("W1.7b 首批拓扑序（若在走查序列内）：S01 在 H02 后、S02 在 S01 后、P44/P45 在 S02 后",
       "S01" not in pos_s or ("H02" in pos_s and pos_s["H02"] < pos_s["S01"] and pos_s["S01"] < pos_s.get("S02", -1)
                              and all(pos_s.get(p, 10**9) > pos_s["S02"] for p in ("P44", "P45"))),
       f"pos(H02)={pos_s.get('H02')} pos(S01)={pos_s.get('S01')} pos(S02)={pos_s.get('S02')}")
    rc, out = run(gate + ["next"], cwd=TMP)
    ok("W1.8 全部走完后 next 报 0 张可做卡", rc == 0 and "合计 0 张可做卡" in out, out[-120:])
    real = json.loads(BOARD.read_text(encoding="utf-8"))
    status_after = {c["id"]: c["status"] for c in real["cards"]}
    ok("W1.9 走查未污染真实板（前后状态快照一致）", status_before == status_after)
    if VERBOSE:
        print("       走查顺序：" + " → ".join(seq))
    else:
        print(f"       走查顺序（前 12）：{' → '.join(seq[:12])} … 末 4：{' → '.join(seq[-4:])}")


def part_w2_cards(board):
    print(f"\nW2 逐卡比对（{len(board['cards'])} 张：卡文件 ↔ 板记录 ↔ verify 语法 ↔ 方案指纹）")
    byid = {c["id"]: c for c in board["cards"]}
    bad = []
    n_text = 0
    for c in board["cards"]:
        cid = c["id"]
        p = CARD_DIR / "cards" / f"{cid}.md"
        if not p.is_file() or p.stat().st_size < 200:
            bad.append((cid, "卡片文件缺失/过短"))
            continue
        txt = p.read_text(encoding="utf-8")
        head = txt.splitlines()[0] if txt.splitlines() else ""
        if cid not in head or c.get("title") not in head:
            bad.append((cid, "卡文件首行与板 title 不一致"))
        if c.get("kind") not in KINDS:
            bad.append((cid, f"未知 kind={c.get('kind')}"))
        if not c.get("summary"):
            bad.append((cid, "缺 summary"))
        # 新体系轻量卡：必含「施工入口」段（指向方案全文，防两处漂移）
        if "施工入口" not in txt:
            bad.append((cid, "卡缺「施工入口」段"))
        # 指纹：board 登记的 doc_sha256 与方案文件实测一致
        doc = c.get("doc")
        if doc:
            dp = SPEC_DIR / doc
            if not dp.is_file():
                bad.append((cid, f"方案文件不存在：{doc}"))
            else:
                sha = hashlib.sha256(dp.read_bytes()).hexdigest()
                if c.get("doc_sha256") != sha:
                    bad.append((cid, "方案指纹与卡不一致（漂移）"))
        ver = c.get("verify") or []
        if not ver:
            bad.append((cid, "verify 为空"))
        names = [v.get("name") for v in ver]
        if len(names) != len(set(names)):
            bad.append((cid, "verify 条目重名"))
        phases = set()
        for v in ver:
            ph = v.get("phase")
            phases.add(ph)
            if ph not in PHASES:
                bad.append((cid, f"verify phase 非法：{v.get('name')} -> {ph}"))
            e = v.get("expect") or ""
            if not (e in ("exit0", "nonzero") or e.startswith(("contains:", "regex:"))):
                bad.append((cid, f"expect 语法非法：{v.get('name')} -> {e}"))
            if e.startswith("regex:"):
                try:
                    re.compile(e[len("regex:"):])
                except re.error as ex:
                    bad.append((cid, f"expect 正则不可编译：{v.get('name')} -> {ex}"))
            if not v.get("cmd"):
                bad.append((cid, f"verify 缺 cmd：{v.get('name')}"))
            if re.search(r"\{[A-Za-z_]+\}", v.get("cmd", "").replace("%{http_code}", "")):
                bad.append((cid, f"verify cmd 含未展开占位符：{v.get('name')}"))
        if not (phases & {"dev", "runtime"}):
            bad.append((cid, "缺 dev/runtime 验收项"))
        n_text += 1
        if VERBOSE:
            print(f"       OK {cid} [{c.get('kind')}] verify={len(ver)} phases={sorted(phases)}")
    ok(f"W2.1 {len(board['cards'])} 张卡逐个比对通过（实际比对 {n_text} 张，问题 {len(bad)}）", not bad and n_text == len(board["cards"]), str(bad[:6]))
    deps_missing = [(c["id"], d) for c in board["cards"] for d in (c.get("deps") or []) if d not in byid]
    ok("W2.2 全部卡依赖指向已登记的卡", not deps_missing, str(deps_missing[:6]))
    return bad


def part_w3_node_docs(board):
    print("\nW3 逐份比对（125 份方案 ↔ 125 张卡：一方案一卡、指纹一致）")
    docs = {f.name: f for f in sorted(SPEC_DIR.glob("*.md"))}
    byid = {c["id"]: c for c in board["cards"]}
    used = {}
    bad = []
    for c in board["cards"]:
        d = c.get("doc")
        if not d:
            bad.append((c["id"], "卡无 doc 字段"))
            continue
        if d in used:
            bad.append((c["id"], f"与 {used[d]} 重复引用同一方案 {d}"))
        used[d] = c["id"]
        if d not in docs:
            bad.append((c["id"], f"方案不存在：{d}"))
    unreferenced = sorted(set(docs) - set(used))
    ok("W3.1 一方案一卡：125 份方案全部被唯一卡引用（无漏卡、无重复、无幽灵引用）",
       not bad and not unreferenced and len(used) == 125 and len(byid) == 125,
       f"bad={bad[:4]} unreferenced={unreferenced[:4]} used={len(used)}")
    # W3.2 卡内施工入口必须点名方案文件名（防卡与方案脱钩）
    entry_bad = []
    for c in board["cards"]:
        d = c.get("doc")
        if not d:
            continue
        cp = CARD_DIR / "cards" / f"{c['id']}.md"
        if cp.is_file():
            card = cp.read_text(encoding="utf-8")
            # 施工入口段应含方案名（或其去尾缀形式）
            if d not in card and d.rsplit("-详细技术方案", 1)[0] not in card and d.rsplit("-域级方案", 1)[0] not in card:
                entry_bad.append(c["id"])
    ok("W3.2 每张卡的施工入口都点名来源方案（卡↔方案可互查）", not entry_bad, f"脱钩卡={entry_bad[:8]}")
    return bad


def part_w4_special_docs(board):
    print("\nW4 拍板与首批拓扑锚点（整批拍板 + H02→S01→S02→P44/P45 打样）")
    pb = CARD_DIR.parent / "待拍板清单-分析法全轮汇总-20261219.md"
    txt = pb.read_text(encoding="utf-8") if pb.is_file() else ""
    ok("W4.1 待拍板清单存在且含「全部已拍板」标注（未拍板不得拆卡开工）",
       "全部已拍板" in txt, f"file={pb.is_file()}")
    byid = {c["id"]: c for c in board["cards"]}
    # 首批拓扑锚点（README 派卡总顺序）
    anchors = [
        ("W4.2a H02 全局文案兜底引擎：唯一根（deps 空）", "H02", []),
        ("W4.2b S01 业务话映射表：deps=[H02]", "S01", ["H02"]),
        ("W4.2c S02 节点条共性层：deps=[S01]", "S02", ["S01"]),
        ("W4.2d P44 期间结账打样：deps 含 S01+S02", "P44", ["S01", "S02"]),
        ("W4.2e P45 税票登记打样：deps 含 S01+S02", "P45", ["S01", "S02"]),
    ]
    anchor_bad = []
    for name, cid, want_deps in anchors:
        c = byid.get(cid)
        if not c:
            anchor_bad.append((cid, "卡不存在"))
            continue
        deps = c.get("deps") or []
        if want_deps and sorted(deps) != sorted(want_deps):
            anchor_bad.append((cid, f"deps={deps} ≠ {want_deps}"))
        if not want_deps and deps:
            anchor_bad.append((cid, f"应有 deps=[] 实为 {deps}"))
    ok("W4.2 首批拓扑锚点 5/5（H02 唯一根 → S01 → S02 → P44/P45 打样）", not anchor_bad, str(anchor_bad))
    # W4.3 拓扑连通：从 H02 出发可达全部 125 张卡（无孤儿子图）
    children = {}
    for c in board["cards"]:
        for d in c.get("deps") or []:
            children.setdefault(d, []).append(c["id"])
    seen = set()
    stack = ["H02"]
    while stack:
        n = stack.pop()
        if n in seen:
            continue
        seen.add(n)
        stack.extend(children.get(n, []))
    orphans = sorted({c["id"] for c in board["cards"]} - seen)
    ok(f"W4.3 拓扑连通：从 H02 可达全部 {len(board['cards'])} 张卡（无孤儿子图/无环锁死）",
       not orphans, f"不可达={orphans[:8]}")
    # W4.4 无环（DFS）
    state = {}
    cycle = []

    def dfs(n, path):
        if state.get(n) == 1:
            cycle.append(path + [n])
            return
        state[n] = 1
        for d in byid.get(n, {}).get("deps") or []:
            dfs(d, path + [n])
        state[n] = 2

    for cid in byid:
        if not state.get(cid):
            dfs(cid, [])
    ok("W4.4 依赖无环（DFS 全图）", not cycle, str(cycle[:2]))
    return orphans


def main():
    t0 = time.time()
    board = json.loads(BOARD.read_text(encoding="utf-8"))
    print(f"全盘走查：板 {len(board['cards'])} 张卡；方案目录 {SPEC_DIR.name}（真实板只读）")
    try:
        part_w1_walk(board)
        part_w2_cards(board)
        part_w3_node_docs(board)
        part_w4_special_docs(board)
    finally:
        if TMP.exists():
            shutil.rmtree(TMP, ignore_errors=True)
    passed = sum(1 for _, c, _ in results if c)
    failed = [r for r in results if not r[1]]
    print(f"\n走查完成：{passed}/{len(results)} 断言通过，耗时 {round(time.time() - t0, 1)}s")
    if failed:
        print("失败项：")
        for n, _, d in failed:
            print("  -", n, "|", d[:200])
        return 1
    print(f"结论：{len(board['cards'])} 卡逐个走导航全部可达（无漏卡/无不可达/无重复）；125 份方案一方案一卡 + 指纹一致 + 拍板与首批拓扑锚点全过；真实板未被污染。")
    return 0


if __name__ == "__main__":
    sys.exit(main())

#!/usr/bin/env python3
"""开发任务卡全盘走查（导航机制演练 · 逐卡/逐份方案比对；不改真实板）。

四部分：
  W1 导航走查（真实板临时副本）：把真实 board.json + gate.py 复制到临时目录，
     反复调用真实 `gate.py next` 取下一步可做卡 → 标记 done → 再 next，
     直到无卡可做；断言全部卡逐个被导航列出且仅一次、先决依赖都在它之前、
     无不可达卡、末卡为 V01。真实 board.json 全程只读。
  W2 逐卡比对：卡片 md 存在且标题/卡号与板一致；verify 非空、条目重名 0、
     phase 合法、expect 语法合法、无未展开占位符；节点卡含 ①–④ 细读摘录与
     数据列表/设计意图/审查复核/运行时基线四段 + ≥4 段原文摘录。
  W3 逐份比对 71 份节点方案 ↔ 71 张节点卡：task 编号与报告一一对应、指纹一致、
     线框图存在、方案里出现的 /api/tnet/ 端点全部进卡、①–④/⑦ 段齐。
  W4 专题级 6 份业务方案 ↔ 专题卡：每份都被卡 sources 引用、卡引用的文件都存在；
     00-全站页面紧凑度与链路节点整改清单 是跨页整改清单/线框图规范（非业务方案），只由公共卡 B08/V01 承接；
     00-研究纪律与执行规程.md（纪律/踩坑记录）与 00-专题研究大纲.md（研究大纲/范围）不拆任务卡（显式豁免）。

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
SPEC_DIR = CARD_DIR.parent
GATE = CARD_DIR / "gate.py"
BOARD = CARD_DIR / "board.json"
TMP = HERE / "tmp-walk"
VERBOSE = "-v" in sys.argv or "--verbose" in sys.argv

KINDS = {"governance", "base", "data", "trace", "node", "accept"}
PHASES = {"now", "dev", "runtime"}
NODE_DOC_SECTIONS = ("1.3 方案细读摘录", "1.4 数据列表与探查", "1.5 页面设计意图", "1.6 运行时基线", "方案审查与源头复核")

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
    ok(f"W1.7 首卡 {expect_first}、末卡 V01（当前进度动态计算）",
       seq[:1] == ([expect_first] if expect_first else []) and last == ("V01" if remaining else None), f"first={seq[:1]} last={seq[-1:]}")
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
    print(f"\nW2 逐卡比对（{len(board['cards'])} 张：卡文件 ↔ 板记录 ↔ verify 语法）")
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
        if c.get("kind") == "node":
            for marker in NODE_DOC_SECTIONS:
                if marker not in txt:
                    bad.append((cid, f"卡缺段「{marker}」"))
            if txt.count("<details") < 4:
                bad.append((cid, f"Q1–Q4 摘录段不足（details={txt.count('<details')}）"))
        n_text += 1
        if VERBOSE:
            print(f"       OK {cid} [{c.get('kind')}] verify={len(ver)} phases={sorted(phases)}")
    ok(f"W2.1 {len(board['cards'])} 张卡逐个比对通过（实际比对 {n_text} 张，问题 {len(bad)}）", not bad and n_text == len(board["cards"]), str(bad[:6]))
    deps_missing = [(c["id"], d) for c in board["cards"] for d in (c.get("deps") or []) if d not in byid]
    ok("W2.2 全部卡依赖指向已登记的卡", not deps_missing, str(deps_missing[:6]))
    return bad


def part_w3_node_docs(board):
    print("\nW3 逐份比对（71 份节点方案 ↔ 71 张节点卡）")
    docs = {}
    for f in sorted(SPEC_DIR.glob("*.md")):
        txt = f.read_text(encoding="utf-8", errors="ignore")
        m = re.search(r"^task:\s*(N\d{2})", txt, re.M)
        if m:
            docs[m.group(1)] = f
    cards = {c["id"]: c for c in board["cards"] if c.get("kind") == "node"}
    ok("W3.1 方案报告 71 份 ↔ 节点卡 71 张编号一一对应", len(docs) == 71 and len(cards) == 71 and set(docs) == set(cards),
       f"docs={len(docs)} cards={len(cards)} only_docs={sorted(set(docs) - set(cards))[:5]} only_cards={sorted(set(cards) - set(docs))[:5]}")
    ep_re = re.compile(r"/api/tnet/[A-Za-z0-9_\-/]+")
    bad = []
    n_ep = 0
    for nid in sorted(set(docs) & set(cards)):
        f = docs[nid]
        doc = f.read_text(encoding="utf-8", errors="ignore")
        c = cards[nid]
        cp = CARD_DIR / "cards" / f"{nid}.md"
        card = cp.read_text(encoding="utf-8") if cp.is_file() else ""
        if c.get("doc") != f.name:
            bad.append((nid, f"doc={c.get('doc')} ≠ {f.name}"))
        sha = hashlib.sha256(f.read_bytes()).hexdigest()
        if c.get("doc_sha256") != sha:
            bad.append((nid, "方案指纹与卡不一致"))
        if c.get("wire") and not (SPEC_DIR / c["wire"]).is_file():
            bad.append((nid, f"线框图缺失 {c['wire']}"))
        eps = sorted(set(ep_re.findall(doc)))
        n_ep += len(eps)
        miss_ep = [e for e in eps if e not in card]
        if miss_ep:
            bad.append((nid, f"方案端点未进卡：{miss_ep[:4]}"))
        for mark in ("①", "②", "③", "④"):
            if mark not in card:
                bad.append((nid, f"卡缺 {mark} 节摘录"))
        if "Q1：" not in card or "Q4：" not in card:
            bad.append((nid, "卡缺 Q1–Q4 原文摘录"))
        if not c.get("verify"):
            bad.append((nid, "无 verify"))
        if VERBOSE:
            print(f"       OK {nid} 方案={f.name} 端点={len(eps)} verify={len(c.get('verify') or [])}")
    ok(f"W3.2 71 份节点方案逐份比对通过（端点合计 {n_ep} 个全部入卡，问题 {len(bad)}）", not bad, str(bad[:6]))
    return bad


def part_w4_special_docs(board):
    print("\nW4 专题级业务方案比对（6 份业务方案 + 1 份跨页整改清单 ↔ 专题/底座/数据/收口卡）")
    EXEMPT = {"00-研究纪律与执行规程.md", "00-专题研究大纲.md", "Q1-协同需求矩阵.md"}  # 纪律/研究大纲/需求矩阵：不拆任务卡
    CROSS = {"00-全站页面紧凑度与链路节点整改清单-20261216.md"}  # 跨页整改清单/线框图规范：非业务方案，由 B08/V01 承接
    special = []
    for f in sorted(SPEC_DIR.glob("*.md")):
        txt = f.read_text(encoding="utf-8", errors="ignore")
        if f.name.startswith("_") or f.name == "BOARD.md":
            continue
        if re.search(r"^task:\s*N\d{2}", txt, re.M):
            continue
        special.append(f.name)
    exempt_seen = [d for d in special if d in EXEMPT]
    cross_seen = [d for d in special if d in CROSS]
    special = [d for d in special if d not in EXEMPT and d not in CROSS]
    ref = {}
    for c in board["cards"]:
        for s in c.get("sources") or []:
            ref.setdefault(s, []).append(c["id"])
    miss = [d for d in special if d not in ref]
    cross_miss = [d for d in cross_seen if d not in ref]
    ghost = [s for s in ref if not (SPEC_DIR / s).is_file()]
    ok(f"W4.1 业务方案 {len(special)} 份全部被卡引用；跨页整改清单 {len(cross_seen)} 份有公共卡承接；非方案文档 {len(exempt_seen)} 份按规则不拆卡",
       len(special) == 6 and len(cross_seen) == 1 and len(exempt_seen) == 3 and not miss and not cross_miss,
       f"miss={miss[:5]} cross_miss={cross_miss[:5]}")
    cross_holders = {c["id"] for c in board["cards"] if c.get("kind") != "node" and CROSS & set(c.get("sources") or [])}
    ok("W4.1b 整改清单只由 B08/V01 承接（不计业务方案、未单独拆业务卡）",
       cross_holders == {"B08", "V01"}, str(sorted(cross_holders)))
    ok("W4.2 卡 sources 引用的文档都存在", not ghost, str(ghost[:5]))
    spec_cards = [c for c in board["cards"] if c.get("kind") != "node"]
    nosrc = [c["id"] for c in spec_cards if not (c.get("sources") or [])]
    ok(f"W4.3 专题卡 {len(spec_cards)} 张都有来源方案", len(spec_cards) >= 12 and not nosrc, f"n={len(spec_cards)} nosrc={nosrc}")
    return miss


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
    print(f"结论：{len(board['cards'])} 卡逐个走导航全部可达（无漏卡/无不可达/无重复），71 份节点方案 + 6 份专题业务方案 + 1 份跨页整改清单逐份比对无缺口（纪律/大纲/需求矩阵 3 份不拆卡）；真实板未被污染。")
    return 0


if __name__ == "__main__":
    sys.exit(main())

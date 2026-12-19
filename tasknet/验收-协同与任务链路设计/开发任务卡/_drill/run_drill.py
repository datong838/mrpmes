#!/usr/bin/env python3
"""开发任务卡导航/门禁演练 + 漏卡模拟（不污染真实 board.json）。

适配 125 卡新板（验收-协同与任务链路设计 20261219：一方案一卡、方案在 方案/ 子目录、
整批拍板、依赖拓扑 H02 → S01 → S02 → 其余四批）。

四部分：
  A. 真实板只读核对：audit 全过；resume/next/suggest 给出下一步（动态计算，不假设全 pending）；未满足依赖的 start 被拦住；真实板只读。
  B. 漏卡与指纹模拟（临时副本，符号链接 方案/ 文档）：
     - 从板里删掉一张卡 + 删其卡片文件 → check_coverage 必须报漏卡与文件缺失；
     - 篡改一份方案文档内容 → 必须报「指纹漂移」；
     - 篡改待拍板记录 → 必须报拍板缺失。
  C. 合成板门禁流转（临时板，真实 gate.py 副本）：
     next → start 依赖拦截 → start 成功 → 未 check 不能 close → check 记录 → close 无证据/假证据/无页面对照被拦 → 真证据 close 成功
     → 失败 verify 不可 close → pause → WIP 上限拦截 → verify 为空不可 close → render 产出 BOARD 行数正确。
  D. 门禁修复回归：`check --phase now` 单阶段通过不可 close（covers_all=false 被拦）；依赖缺失/成环的不可达卡在 next/resume 报警。
"""
from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
CARD_DIR = HERE.parent
SPEC_DIR = CARD_DIR.parent
GATE = CARD_DIR / "gate.py"
COVERAGE = CARD_DIR / "checks" / "check_coverage.py"
TMP_ROOT = HERE / "tmp"

results = []


def run(cmd, cwd=None, timeout=60):
    p = subprocess.run(cmd, cwd=str(cwd) if cwd else None, capture_output=True, text=True, timeout=timeout)
    return p.returncode, (p.stdout or "") + (p.stderr or "")


def check(name, cond, detail=""):
    results.append((name, bool(cond), detail))
    print(f"  [{'PASS' if cond else 'FAIL'}] {name}" + (f" · {detail}" if detail and not cond else ""))
    return bool(cond)


def part_a():
    print("\nA. 真实板只读核对（适配任意进度：不假设全 pending / 首卡 B01）")
    board = json.loads((CARD_DIR / "board.json").read_text(encoding="utf-8"))
    byid = {c["id"]: c for c in board["cards"]}
    status_before = {c["id"]: c["status"] for c in board["cards"]}
    rc, out = run([sys.executable, str(GATE), "audit"], cwd=CARD_DIR)
    check("A1 gate.py audit 全过", rc == 0 and "ALL PASS" in out, out[-300:])
    rc, out = run([sys.executable, str(GATE), "next"], cwd=CARD_DIR)
    lines = [l for l in out.splitlines() if "\t" in l]
    # 动态首选：doable 按 (priority, KIND_ORDER, id) 排；与 gate.py 同规则算期望首卡
    KIND_ORDER = {"governance": 0, "base": 1, "data": 2, "trace": 3, "node": 4, "accept": 5}
    doable = [c for c in board["cards"] if c["status"] in ("pending", "paused")
              and all(byid.get(d, {}).get("status") == "done" for d in c.get("deps") or [])]
    doable.sort(key=lambda c: (c.get("priority", 9), KIND_ORDER.get(c["kind"], 9), c["id"]))
    expect_first = doable[0]["id"] if doable else None
    all_done = expect_first is None and not lines and "0 张可做卡" in out
    check(f"A2 下一步首卡={expect_first}（默认按优先级/卡号，动态计算）",
          (rc == 0 and bool(lines) and lines[0].startswith(expect_first + "\t")) if expect_first else all_done,
          out[:240])
    # 建议首选改用 gate.py suggest 作唯一真源（主干链优先，避免链尾卡插队）
    rc, sg = run([sys.executable, str(GATE), "suggest"], cwd=CARD_DIR)
    suggest_first = sg.split("\t")[0].strip() if rc == 0 and "\t" in sg else None
    check(f"A2b suggest 给出主干首选 {suggest_first}",
          bool(suggest_first) if expect_first else ("无可做卡" in sg or not sg.strip()), sg[:120])
    rc, out = run([sys.executable, str(GATE), "resume"], cwd=CARD_DIR)
    check("A3 resume 给出导航四段", rc == 0 and all(k in out for k in ("最近事件", "进行中（WIP）", "下一步可做的卡", "环境预检概要")))
    check(f"A4 resume 建议动作指向 suggest 首选 {suggest_first}",
          (bool(suggest_first) and f"gate.py plan {suggest_first}" in out) if expect_first
          else ("下一步可做的卡（依赖已全部 done）：" in out and "（无）" in out))
    # 找一张依赖未满足的 pending 卡，验证 start 被依赖门拦住
    blocked = next((c for c in board["cards"] if c["status"] == "pending"
                    and any(byid.get(d, {}).get("status") != "done" for d in c.get("deps") or [])), None)
    if blocked:
        rc, out = run([sys.executable, str(GATE), "start", blocked["id"]], cwd=CARD_DIR)
        miss = next((d for d in blocked["deps"] if byid.get(d, {}).get("status") != "done"), "")
        check(f"A5 start {blocked['id']} 被依赖门拦住（{miss} 未 done）", rc == 1 and "依赖未完成" in out and miss in out, out[:200])
    else:
        check("A5 无依赖未满足卡（全部解锁，跳过拦截断言）", True)
    # A6 试关卡：优先用 blocked（依赖未满足）；无则用任一 pending 卡（中途状态下全部解锁时）
    close_probe = blocked or next((c for c in board["cards"] if c["status"] == "pending"), None)
    if close_probe:
        rc, out = run([sys.executable, str(GATE), "close", close_probe["id"], "--evidence", "x.md"], cwd=CARD_DIR)
        check(f"A6 close 非 in_progress 被拦（用待办卡 {close_probe['id']} 试关）", rc == 1 and "in_progress" in out, out[:200])
    else:
        check("A6 无待办卡可试关（板全 done 终态）", True)
    board2 = json.loads((CARD_DIR / "board.json").read_text(encoding="utf-8"))
    status_after = {c["id"]: c["status"] for c in board2["cards"]}
    check("A7 真实板状态未被演练污染（前后快照一致）", status_before == status_after)
    n_node = sum(1 for c in board["cards"] if c["kind"] == "node")
    check(f"A8 真实板 {len(board['cards'])} 卡（新体系 125：节点 {n_node} + 共性/专项 {len(board['cards'])-n_node}）",
          len(board["cards"]) == 125 and len(board["cards"]) == 125, f"cards={len(board['cards'])} node={n_node}")
    # A9 新体系拓扑锚点：唯一根 H02、二跳 S01、三跳 S02
    h02 = byid.get("H02")
    s01 = byid.get("S01")
    s02 = byid.get("S02")
    check("A9 拓扑锚点：H02 无依赖（唯一根）；S01←H02；S02←S01",
          h02 and not (h02.get("deps") or []) and s01 and s01.get("deps") == ["H02"] and s02 and s02.get("deps") == ["S01"],
          f"H02={h02.get('deps') if h02 else None} S01={s01.get('deps') if s01 else None} S02={s02.get('deps') if s02 else None}")


def make_spec_copy(tag):
    """临时验收专题目录：**逐文件**符号链接 方案/（禁止整目录链接——unlink 会穿透目录 symlink 删真实文件）+ 待拍板清单 + 复制开发任务卡目录。"""
    base = TMP_ROOT / tag
    if base.exists():
        shutil.rmtree(base)
    spec = base / "验收-协同与任务链路设计"
    spec.mkdir(parents=True)
    fake_spec = spec / "方案"
    fake_spec.mkdir()
    for f in (SPEC_DIR / "方案").glob("*.md"):
        os.symlink(f, fake_spec / f.name)
    os.symlink(SPEC_DIR / "待拍板清单-分析法全轮汇总-20261219.md", spec / "待拍板清单-分析法全轮汇总-20261219.md")
    shutil.copytree(CARD_DIR, spec / "开发任务卡", symlinks=True, ignore=shutil.ignore_patterns("tmp", "tmp-walk", "ledger.jsonl"))
    return spec


def part_b():
    print("\nB. 漏卡与指纹模拟（真实 check_coverage.py，临时副本）")
    if TMP_ROOT.exists():
        shutil.rmtree(TMP_ROOT)
    TMP_ROOT.mkdir(parents=True)

    board = json.loads((CARD_DIR / "board.json").read_text(encoding="utf-8"))
    byid = {c["id"]: c for c in board["cards"]}
    # 取真实存在的卡做破坏样本：任一非根 pending 卡 + 其方案文件
    victim = next((c for c in board["cards"] if c["id"] not in ("H02",) and c["status"] == "pending"), None)
    doc_victim = byid.get("H02", {}).get("doc", "")

    # B1 删掉一张卡（板记录 + 卡片文件）→ 漏卡（方案未拆卡）+ 文件核对
    spec = make_spec_copy("b1")
    bp = spec / "开发任务卡" / "board.json"
    b = json.loads(bp.read_text(encoding="utf-8"))
    b["cards"] = [c for c in b["cards"] if c["id"] != victim["id"]]
    bp.write_text(json.dumps(b, ensure_ascii=False), encoding="utf-8")
    rc, out = run([sys.executable, str(spec / "开发任务卡" / "checks" / "check_coverage.py"), "--only", "docs"], cwd=spec / "开发任务卡")
    check(f"B1 删掉 {victim['id']} 卡 → 报漏卡（方案未拆卡）", rc == 1 and "未拆卡" in out, out[:300])
    # B1b 卡片文件缺失（板记录在、文件没了）→ integrity 拦截
    spec = make_spec_copy("b1b")
    (spec / "开发任务卡" / "cards" / f"{victim['id']}.md").unlink()
    rc, out = run([sys.executable, str(spec / "开发任务卡" / "checks" / "check_coverage.py"), "--only", "integrity"], cwd=spec / "开发任务卡")
    check(f"B1b 卡片文件缺失也被 integrity 拦截（{victim['id']}）", rc == 1 and f"{victim['id']} 卡片文件缺失" in out, out[:300])

    # B2 篡改一份方案文档 → 指纹漂移（用真实文件替换 symlink）
    spec = make_spec_copy("b2")
    doc = spec / "方案" / doc_victim
    doc.unlink()
    doc.write_text((SPEC_DIR / "方案" / doc_victim).read_text(encoding="utf-8") + "\n<!-- drill tamper -->\n", encoding="utf-8")
    rc, out = run([sys.executable, str(spec / "开发任务卡" / "checks" / "check_coverage.py"), "--only", "docs"], cwd=spec / "开发任务卡")
    check(f"B2 篡改方案文档（{doc_victim[:30]}…） → 报指纹漂移", rc == 1 and "指纹漂移" in out and doc_victim[:24] in out, out[:300])

    # B2b 方案文件被删 → 「卡引用方案不存在」（卡在、方案没了）
    spec = make_spec_copy("b2b0")
    dvp = spec / "方案" / doc_victim
    dvp.unlink()  # 逐文件 symlink：unlink 只删链接，不碰真实文件
    rc, out = run([sys.executable, str(spec / "开发任务卡" / "checks" / "check_coverage.py"), "--only", "docs"], cwd=spec / "开发任务卡")
    check(f"B2b 方案文件被删 → 报「卡引用方案不存在」（{doc_victim[:24]}…）", rc == 1 and "引用方案不存在" in out, out[:300])

    # B2c 待拍板记录被清空 → 拍板缺失拦截（新体系：未拍板不得拆卡开工）
    spec = make_spec_copy("b2c")
    pb = spec / "待拍板清单-分析法全轮汇总-20261219.md"
    pb.unlink()
    pb.write_text("（拍板记录被演练清空）\n", encoding="utf-8")
    rc, out = run([sys.executable, str(spec / "开发任务卡" / "checks" / "check_coverage.py"), "--only", "q0"], cwd=spec / "开发任务卡")
    check("B2b 拍板记录丢失/未标已拍板 → q0 拦截", rc == 1 and ("拍板" in out and ("缺失" in out or "未含" in out)), out[:300])

    # B3 verify 被掏空 / 只剩 now 基线 → integrity 拦截
    spec = make_spec_copy("b3")
    bp = spec / "开发任务卡" / "board.json"
    b = json.loads(bp.read_text(encoding="utf-8"))
    v1 = next(c for c in b["cards"] if c["id"] == victim["id"])
    v1["verify"] = []
    v2 = next((c for c in b["cards"] if c["id"] not in (victim["id"], "H02")), None)
    if v2 and v2.get("verify"):
        keep_now = [v for v in v2["verify"] if v.get("phase") == "now"]
        v2["verify"] = keep_now or [{"name": "基线", "cmd": "true", "expect": "exit0", "phase": "now"}]
    bp.write_text(json.dumps(b, ensure_ascii=False), encoding="utf-8")
    rc, out = run([sys.executable, str(spec / "开发任务卡" / "checks" / "check_coverage.py"), "--only", "integrity"], cwd=spec / "开发任务卡")
    check(f"B3 verify 为空 → 拦截（{victim['id']}）", rc == 1 and f"{victim['id']} verify 为空" in out, out[:300])
    check(f"B3b 只有 now 无 dev/runtime 验收 → 拦截（{v2['id'] if v2 else '-'}）",
          rc == 1 and v2 and f"{v2['id']} 缺少 dev/runtime 验收项" in out, out[:300])

    # B4 无缺口副本 → 全过（证明失败来自模拟破坏而非脚本本身）
    spec = make_spec_copy("b4")
    rc, out = run([sys.executable, str(spec / "开发任务卡" / "checks" / "check_coverage.py")], cwd=spec / "开发任务卡")
    check("B4 未破坏的副本 → check_coverage 全过", rc == 0 and "ALL PASS" in out, out[-300:])


def synth_board():
    def v(name, cmd, expect="exit0", phase="dev", timeout=15):
        return {"name": name, "cmd": cmd, "expect": expect, "phase": phase, "timeout_sec": timeout}

    cards = [
        {"id": "T1", "kind": "node", "title": "演练卡1（基线通过）", "deps": [], "priority": 0, "status": "pending", "summary": "s",
         "verify": [v("基线", "true", phase="now"), v("验收", "echo ok1", "contains:ok1")]},
        {"id": "T2", "kind": "base", "title": "演练卡2（依赖 T1）", "deps": ["T1"], "priority": 1, "status": "pending", "summary": "s",
         "verify": [v("验收", "echo ok2", "contains:ok2")]},
        {"id": "T3", "kind": "base", "title": "演练卡3（失败验证）", "deps": ["T2"], "priority": 2, "status": "pending", "summary": "s",
         "verify": [v("验收-必失败", "false", "exit0")]},
        {"id": "T4", "kind": "base", "title": "演练卡4（无依赖，WIP 用）", "deps": [], "priority": 3, "status": "pending", "summary": "s",
         "verify": [v("验收", "echo ok4", "contains:ok4")]},
        {"id": "T5", "kind": "base", "title": "演练卡5（verify 为空）", "deps": [], "priority": 4, "status": "pending", "summary": "s",
         "verify": []},
    ]
    return {"meta": {"name": "演练合成板", "project": "mrpmes", "repo_root": str(SPEC_DIR.parent.parent), "wip_limit": 1, "generated_at": "drill"}, "cards": cards}


def part_c():
    print("\nC. 合成板门禁流转（临时 gate.py 副本）")
    base = TMP_ROOT / "c"
    base.mkdir(parents=True, exist_ok=True)
    shutil.copy2(GATE, base / "gate.py")
    (base / "board.json").write_text(json.dumps(synth_board(), ensure_ascii=False, indent=1), encoding="utf-8")
    gate = [sys.executable, str(base / "gate.py")]

    rc, out = run(gate + ["next"], cwd=base)
    ids = [l.split("\t")[0] for l in out.splitlines() if "\t" in l]
    check("C1 next 只列可做卡（T1/T4/T5，T2/T3 依赖未满足）", rc == 0 and ids == ["T1", "T4", "T5"], str(ids))

    rc, out = run(gate + ["start", "T2"], cwd=base)
    check("C2 start T2 被依赖拦截", rc == 1 and "依赖未完成" in out and "T1" in out, out[:160])

    rc, out = run(gate + ["start", "T1"], cwd=base)
    check("C3 start T1 成功", rc == 0 and "start T1" in out)

    rc, out = run(gate + ["start", "T4"], cwd=base)
    check("C4 WIP 上限 1：再 start T4 被拦", rc == 1 and "WIP 上限" in out, out[:160])

    rc, out = run(gate + ["close", "T1", "--evidence", "ev.md"], cwd=base)
    check("C5 未 check 不能 close", rc == 1 and "未运行 check" in out, out[:160])

    rc, out = run(gate + ["check", "T1"], cwd=base)
    check("C6 check T1 全过（2/2）", rc == 0 and "2/2" in out, out[-200:])

    rc, out = run(gate + ["close", "T1"], cwd=base)
    check("C7 close 无证据被拦", rc == 1 and "--evidence" in out, out[:160])

    rc, out = run(gate + ["close", "T1", "--evidence", "missing.md"], cwd=base)
    check("C8 close 假证据被拦", rc == 1 and "证据文件不存在" in out, out[:160])

    # 用户令：节点卡 close 前须对照页面检查数据与功能展示 → 无页面痕迹证据先被拦
    (base / "ev-nopage.md").write_text("drill evidence: code only, no page check\n", encoding="utf-8")
    rc, out = run(gate + ["close", "T1", "--evidence", str(base / "ev-nopage.md")], cwd=base)
    check("C8b 节点卡证据无页面对照痕迹被拦", rc == 1 and "页面对照" in out, out[:200])

    (base / "ev.md").write_text("drill evidence: check T1 2/2 pass; 页面对照：page_probe 实测通过\n", encoding="utf-8")
    rc, out = run(gate + ["close", "T1", "--evidence", str(base / "ev.md")], cwd=base)
    check("C9 真证据 close T1 成功", rc == 0 and "close T1" in out, out[:200])

    rc, out = run(gate + ["next"], cwd=base)
    ids = [l.split("\t")[0] for l in out.splitlines() if "\t" in l]
    check("C10 T1 done 后 T2 解锁", rc == 0 and "T2" in ids and "T1" not in ids, str(ids))

    rc, out = run(gate + ["start", "T2"], cwd=base)
    rc2, out2 = run(gate + ["check", "T2"], cwd=base)
    rc3, out3 = run(gate + ["close", "T2", "--evidence", str(base / "ev.md")], cwd=base)
    check("C11 T2 start→check→close 全通", rc == 0 and rc2 == 0 and rc3 == 0 and ("ok2" in out2 or "1/1" in out2), out3[:160])

    rc, out = run(gate + ["start", "T3"], cwd=base)
    rc2, out2 = run(gate + ["check", "T3"], cwd=base)
    rc3, out3 = run(gate + ["close", "T3", "--evidence", str(base / "ev.md")], cwd=base)
    check("C12 失败 verify：check 退出 1 且 close 被拦", rc == 0 and rc2 == 1 and rc3 == 1 and "未全过" in out3, out2[-160:] + out3[:120])

    board = json.loads((base / "board.json").read_text(encoding="utf-8"))
    t1 = [c for c in board["cards"] if c["id"] == "T1"][0]
    check("C13 板状态落盘：T1 done + 证据路径 + last_check 记录", t1["status"] == "done" and t1["evidence"].endswith("ev.md") and t1["last_check"]["all_pass"] is True)

    rc, out = run(gate + ["pause", "T3", "--reason", "等业务口径"], cwd=base)
    board = json.loads((base / "board.json").read_text(encoding="utf-8"))
    t3 = [c for c in board["cards"] if c["id"] == "T3"][0]
    check("C14 pause T3 记录原因", rc == 0 and t3["status"] == "paused" and t3.get("pause_reason") == "等业务口径", out[:160])

    rc, out = run(gate + ["resume"], cwd=base)
    check("C15 resume 仍在进行中（T4 未启动时）警告暂停卡", "暂停" in out or "paused" in out or "T3" in out, out[:300])

    rc, out = run(gate + ["start", "T5"], cwd=base)
    rc2, out2 = run(gate + ["check", "T5"], cwd=base)
    rc3, out3 = run(gate + ["close", "T5", "--evidence", str(base / "ev.md")], cwd=base)
    check("C16 verify 为空的卡 check 不能通过（防止空验证放行）", rc == 0 and rc2 == 1 and rc3 == 1, out2[-160:] + out3[:120])

    rc, out = run(gate + ["render"], cwd=base)
    bm = (base / "BOARD.md").read_text(encoding="utf-8")
    check("C17 render 产出合成 BOARD（5 行卡表 + 标记）", rc == 0 and "BOARD_TABLE_START" in bm and bm.count("| T") >= 5, out[:160])


def part_d():
    """机制修复回归：单阶段 check 不可绕过 close；不可达卡（依赖缺失/成环）在 next/resume 报警而非静默漏掉。"""
    print("\nD. 门禁修复回归（单阶段 check / 不可达卡）")
    base = TMP_ROOT / "d1"
    base.mkdir(parents=True, exist_ok=True)
    shutil.copy2(GATE, base / "gate.py")
    board = {"meta": {"name": "演练-阶段覆盖", "repo_root": str(base), "wip_limit": 1, "generated_at": "drill"}, "cards": [
        {"id": "P1", "kind": "base", "title": "半验证卡", "deps": [], "priority": 1, "status": "pending", "summary": "s",
         "verify": [{"name": "基线", "cmd": "true", "expect": "exit0", "phase": "now"},
                    {"name": "开发验收-未过", "cmd": "false", "expect": "exit0", "phase": "dev"}]},
    ]}
    (base / "board.json").write_text(json.dumps(board, ensure_ascii=False, indent=1), encoding="utf-8")
    (base / "ev.md").write_text("drill evidence: P1 partial phase test ok; 页面对照 page_probe\n", encoding="utf-8")
    gate = [sys.executable, str(base / "gate.py")]
    run(gate + ["start", "P1"], cwd=base)
    rc, out = run(gate + ["check", "P1", "--phase", "now"], cwd=base)
    check("D1 单阶段 check --phase now 通过但提示不能 close（退出码 1）", rc == 1 and "仅 phase=now" in out and "不能 close" in out, out[-200:])
    rc, out = run(gate + ["close", "P1", "--evidence", str(base / "ev.md")], cwd=base)
    b = json.loads((base / "board.json").read_text(encoding="utf-8"))
    p1 = b["cards"][0]
    check("D2 单阶段 check 后 close 被拦（未全量验证）", rc == 1 and "只覆盖 phase=now" in out and p1["status"] == "in_progress", out[:200])
    check("D3 last_check 记录 covers_all=false 与全量条数", p1["last_check"].get("covers_all") is False and p1["last_check"].get("all_verify") == 2, str(p1.get("last_check", {}))[:160])
    rc, out = run(gate + ["check", "P1"], cwd=base)
    rc2, out2 = run(gate + ["close", "P1", "--evidence", str(base / "ev.md")], cwd=base)
    check("D4 全量 check 有失败项 → close 仍被拦", rc == 1 and rc2 == 1 and "未全过" in out2, out[-160:] + out2[:120])

    base = TMP_ROOT / "d2"
    base.mkdir(parents=True, exist_ok=True)
    shutil.copy2(GATE, base / "gate.py")
    board = {"meta": {"name": "演练-不可达卡", "repo_root": str(base), "wip_limit": 1, "generated_at": "drill"}, "cards": [
        {"id": "A1", "kind": "base", "title": "可达卡", "deps": [], "priority": 1, "status": "pending", "summary": "s",
         "verify": [{"name": "验收", "cmd": "true", "expect": "exit0", "phase": "dev"}]},
        {"id": "A2", "kind": "base", "title": "依赖缺失卡", "deps": ["A1", "ZZ"], "priority": 2, "status": "pending", "summary": "s",
         "verify": [{"name": "验收", "cmd": "true", "expect": "exit0", "phase": "dev"}]},
        {"id": "A3", "kind": "base", "title": "成环卡甲", "deps": ["A4"], "priority": 3, "status": "pending", "summary": "s",
         "verify": [{"name": "验收", "cmd": "true", "expect": "exit0", "phase": "dev"}]},
        {"id": "A4", "kind": "base", "title": "成环卡乙", "deps": ["A3"], "priority": 4, "status": "pending", "summary": "s",
         "verify": [{"name": "验收", "cmd": "true", "expect": "exit0", "phase": "dev"}]},
    ]}
    (base / "board.json").write_text(json.dumps(board, ensure_ascii=False, indent=1), encoding="utf-8")
    gate = [sys.executable, str(base / "gate.py")]
    rc, out = run(gate + ["next"], cwd=base)
    ids = parse_next_ids(out)
    check("D5 next 仍列可达卡 A1，但不可达卡 A2/A3/A4 被点名报警（退出码 1）",
          rc == 1 and ids == ["A1"] and "不可达卡 3 张" in out and all(x in out.split("不可达卡", 1)[1][:200] for x in ("A2", "A3", "A4")), out[:300])
    rc, out = run(gate + ["resume"], cwd=base)
    check("D6 resume 也报告不可达卡（不再静默漏卡）", "不可达卡 3 张" in out and "A3" in out, out[-300:])
    (base / "board.json").write_text(json.dumps({"meta": board["meta"], "cards": board["cards"][:1]}, ensure_ascii=False, indent=1), encoding="utf-8")
    rc, out = run(gate + ["next"], cwd=base)
    check("D7 无不可达卡时 next 恢复退出码 0", rc == 0 and "不可达" not in out, out[:160])


def parse_next_ids(out):
    return [l.split("\t")[0] for l in out.splitlines() if "\t" in l]


def main():
    t0 = time.time()
    try:
        part_a()
        part_b()
        part_c()
        part_d()
    finally:
        if TMP_ROOT.exists():
            shutil.rmtree(TMP_ROOT, ignore_errors=True)
    passed = sum(1 for _, ok, _ in results if ok)
    failed = [r for r in results if not r[1]]
    print(f"\n演练完成：{passed}/{len(results)} 断言通过，耗时 {round(time.time()-t0,1)}s")
    if failed:
        print("失败项：")
        for n, _, d in failed:
            print("  -", n, "|", d[:200])
        return 1
    print("结论：导航机制（依赖门/WIP/检查/关闭/证据）与漏卡/指纹检查均按预期拦截；真实板未被污染。")
    return 0


if __name__ == "__main__":
    sys.exit(main())

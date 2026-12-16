#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
audit_board.py — board 完整性对账：文档 ↔ board 是否 1:1

检查六项：
  A 结构：id 唯一、deps 指向存在、无依赖环
  B 台账：8 条是否都有承载任务（meta.ledger_map）
  C 页覆盖：22 号文档三组 24 页 ↔ board 的 pages 字段，逐组 1:1
  D 7 页：22 号 §四 的 7 页 ↔ DEC-1.pages
  E 验收：除 done/blocked_user 外，每个任务必须有 verify 命令
  F 重复：同一页是否被两个任务同时认领

用法：python3 _drill/audit_board.py
退出码：0 全绿 / 1 有差异
"""
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent
BOARD = HERE / "board.json"
DOC22 = HERE / "06-待拍板" / "22-A方案24页排期方案.md"

fails = []
warns = []


def seg(text, start, end):
    i = text.index(start)
    j = text.index(end) if end else len(text)
    return text[i:j]


def routes(s):
    return set(re.findall(r"/page/[a-z0-9-]+", s))


def main():
    b = json.loads(BOARD.read_text(encoding="utf-8"))
    tasks = b["tasks"]
    by_id = {t["id"]: t for t in tasks}

    # ── A 结构
    ids = [t["id"] for t in tasks]
    if len(ids) != len(set(ids)):
        fails.append(f"A1 id 重复：{[i for i in ids if ids.count(i) > 1]}")
    for t in tasks:
        for d in t.get("deps") or []:
            if d not in by_id:
                fails.append(f"A2 {t['id']} 依赖不存在的 {d}")

    # 环检测
    color = {}

    def dfs(n, stack):
        color[n] = 1
        for d in by_id[n].get("deps") or []:
            if color.get(d) == 1:
                fails.append(f"A3 依赖环：{' -> '.join(stack + [n, d])}")
            elif color.get(d) is None:
                dfs(d, stack + [n])
        color[n] = 2

    for i in ids:
        if color.get(i) is None:
            dfs(i, [])

    # ── B 台账映射
    lm = b["meta"].get("ledger_map") or {}
    expect_ledger = ["D-01", "D-02", "D-03", "D-13①", "D-37", "D-45", "D-66", "R-10"]
    for k in expect_ledger:
        if k not in lm:
            fails.append(f"B1 台账 {k} 没有承载任务")
            continue
        for tid in lm[k]:
            if tid not in by_id:
                fails.append(f"B2 台账 {k} 指向不存在的任务 {tid}")
    extra = [k for k in lm if k not in expect_ledger]
    if extra:
        warns.append(f"B3 ledger_map 有多余条目：{extra}")

    # ── C 24 页三组 1:1
    md = DOC22.read_text(encoding="utf-8")
    groups = {
        "P1-1": routes(seg(md, "### 第 1 组", "### 第 2 组")) & set(),  # 占位，下面重算
    }
    g_table = routes(seg(md, "### 第 1 组", "### 第 2 组"))
    g_journey = routes(seg(md, "### 第 2 组", "### 第 3 组"))
    g_sidebar = routes(seg(md, "### 第 3 组", "## 四、"))

    # 文档三组各 10/10/4，board 拆成 5+5 / 5+5 / 4，按分组比对并集
    doc_table = g_table
    doc_journey = g_journey
    doc_sidebar = g_sidebar

    b_table = set()
    for tid in ("P1-1", "P1-2"):
        b_table |= set(by_id[tid].get("pages") or [])
    b_journey = set()
    for tid in ("P2-1", "P2-2"):
        b_journey |= set(by_id[tid].get("pages") or [])
    b_sidebar = set(by_id["P3"].get("pages") or [])

    for name, doc, brd in (
        ("C1 表格型 10 页", doc_table, b_table),
        ("C2 旅程型 10 页", doc_journey, b_journey),
        ("C3 侧栏 4 页", doc_sidebar, b_sidebar),
    ):
        if doc != brd:
            miss = doc - brd
            more = brd - doc
            fails.append(f"{name} 不一致：文档有 board 无 {sorted(miss)}；board 有文档无 {sorted(more)}")
        print(f"{name}：文档 {len(doc)} / board {len(brd)}"
              + ("  ✅" if doc == brd else "  ❌"))

    # ── D 7 页
    g7 = set("/page/" + x for x in re.findall(r"`([a-z0-9-]+)`", seg(md, "## 四、", "## 五、")))
    b7 = set(by_id["DEC-1"].get("pages") or [])
    if g7 != b7:
        fails.append(f"D1 7 页不一致：文档 {sorted(g7 - b7)} 缺；board 多 {sorted(b7 - g7)}")
    print(f"D 不在 24 页内的 7 页：文档 {len(g7)} / DEC-1 {len(b7)}"
          + ("  ✅" if g7 == b7 else "  ❌"))

    # ── E 验收命令
    for t in tasks:
        if t["status"] in ("done", "blocked_user"):
            continue
        if not (t.get("verify") or []):
            fails.append(f"E1 {t['id']} 没有 verify 命令（无法 check/close）")

    # ── F 页重复认领
    seen = {}
    for t in tasks:
        for p in t.get("pages") or []:
            if p in seen and seen[p] != t["id"]:
                fails.append(f"F1 页 {p} 被 {seen[p]} 和 {t['id']} 同时认领")
            seen[p] = t["id"]

    # ── G 独立基准：验收 CSV 里"业务请求数=0"的 33 候选页，应与 board 的 20+7 完全一致
    import csv
    cand_csv = HERE.parent / "数据契约卡" / "待接线候选-33页.csv"
    # 2026-12-10 修：原来写死 20261209.full.csv，拿过期基准比对必然报假红
    # （board 已更新到 12-10，基准还停在 12-09，差值全部算成 board 的问题）。
    # 改为「取最新的 *.full.csv」——只认 .full：不带 .full 的当日文件会被单页 --filter 跑
    # 覆盖成 1 行（实测 验收-有请求页-20261210.csv 只剩 280B / 1 行），不能当基准。
    _csv_dir = HERE.parent / "数据契约卡"
    _fulls = sorted(_csv_dir.glob("验收-有请求页-*.full.csv"))
    full_csv = _fulls[-1] if _fulls else (_csv_dir / "验收-有请求页-20261209.full.csv")
    if cand_csv.exists() and full_csv.exists():
        cand = {r["页面"] for r in csv.DictReader(open(cand_csv, encoding="utf-8-sig"))}
        calls = {r["页面"]: int((r.get("业务请求数") or "0") or 0)
                 for r in csv.DictReader(open(full_csv, encoding="utf-8-sig"))}
        # 只比对「CSV 里确实有记录的页」：CSV 可能只跑了部分页（--filter），缺失页不等于已接通。
        zero = {p for p in cand if p in calls and calls.get(p, 0) == 0}
        # 2026-12-10 修：b_table/b_journey 是「本轮 A 方案覆盖的页」，任务 done 后它们不再是「待接线」。
        # 不变式改成「未完成任务认领的页 == CSV 里仍零请求的页」，否则接线完的页会一直报 G1 假红。
        pending_pages = set()
        for t in tasks:
            if t.get('status') == 'done':
                continue
            for pg in (t.get('pages') or []):
                pending_pages.add(pg)
        # 显式登记「移出本批但未放弃」的页（用户 20:30 定：不放弃，排最后；先进暂缓清单免得忘）
        for dp in (b.get('meta', {}).get('deferred_pages') or []):
            if dp.get('page'):
                pending_pages.add(dp['page'])
        # 只在「候选 33 页」这个共同集合里比对：board 里有些页不在候选表（新增页/设计页），
        # 拿它们去和候选集的零请求集比必然差集不为空。
        # 2026-12-10 修：还必须限制在「CSV 里确实有记录」的页。
        # 原实现只按 `x in cand` 过滤，导致 CSV 缺失的页（如 /page/actual-observation 不在 415 页映射表内）
        # 被算进 board_pending，然后报「board 有但 CSV 已不是零请求」——这是假红，
        # 与上面「缺失页不等于已接通」的注释自相矛盾。
        board_pending = {x for x in pending_pages if x in cand and x in calls}
        missing_in_csv = sorted(x for x in pending_pages if x in cand and x not in calls)
        if missing_in_csv:
            print(f"    （CSV 无记录、无法判定，不计入差值：{missing_in_csv}）")
        if zero != board_pending:
            fails.append(
                f"G1 与验收数据不一致：CSV 零请求但 board 未登记 {sorted(zero - board_pending)}；"
                f"board 有但 CSV 已不是零请求 {sorted(board_pending - zero)}")
        print(f"G 独立基准（验收 CSV 零请求 {len(zero)} 页 vs board {len(board_pending)} 页）"
              + ("  ✅" if zero == board_pending else "  ❌"))
    else:
        warns.append("G 跳过：找不到数据契约卡里的候选/验收 CSV")

    # ── H 证据路径必须存在（归档后没修引用，这里就会报红）
    repo = Path(b["meta"].get("repo_root") or ".")
    for t in tasks:
        for e in t.get("evidence") or []:
            p = Path(e)
            cands = [p] if p.is_absolute() else [HERE / e, repo / e]
            if not any(c.exists() and c.stat().st_size > 0 for c in cands):
                fails.append(f"H1 {t['id']} 证据不存在或为空：{e}")
    ev_total = sum(len(t.get("evidence") or []) for t in tasks)
    print(f"H 证据存在性：{ev_total} 条引用"
          + ("  ✅" if not any(x.startswith("H1") for x in fails) else "  ❌"))

    # ── I 活档里的未登记待办（防"写在 md 里但没进 board"）
    active = b["meta"].get("active_docs") or []
    i_fail = 0
    for d in active:
        p = HERE / d
        if not p.exists():
            continue
        for i, line in enumerate(p.read_text(encoding="utf-8").splitlines(), 1):
            if re.match(r"\s*-\s*\[\s\]", line):
                fails.append(f"I1 {d}:{i} 有未勾选待办但未登记进 board：{line.strip()[:60]}")
                i_fail += 1
    print(f"I 活档未登记待办：{i_fail} 处" + ("  ✅" if i_fail == 0 else "  ❌"))

    # ── 汇总
    total_pages = len(seen)
    print(f"\nboard 登记页数：{total_pages}（期望 1 样板 + 24 + 7 = 32）")
    print(f"任务数：{len(tasks)}｜台账映射：{len(lm)}/8｜closed_facts：{len(b['meta'].get('closed_facts') or [])}")

    if warns:
        print("\n⚠️ 提醒：")
        for w in warns:
            print("  - " + w)

    if fails:
        print(f"\n❌ 发现 {len(fails)} 处差异：")
        for f in fails:
            print("  - " + f)
        sys.exit(1)

    print("\n✅ 结构对账全绿（A 结构 / B 台账 / C 24 页 / D 7 页 / E 验收 / F 唯一性）")


if __name__ == "__main__":
    main()

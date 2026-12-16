#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""检查 board.json 的 71 张研究卡是否与 00-专题研究大纲.md §7.1/§7.3.1 逐项对齐。

单事实源：大纲 §七 是检查项清单的来源；board 只是执行账。
本脚本只读大纲与 board，不修改任何东西。

用法：
  python3 check_board_71.py            # 对齐检查（71 张卡、字段、依赖、判据）
  python3 check_board_71.py --dump     # 打印解析出的 71 项 JSON（供建板）
  python3 check_board_71.py --require-reports  # 额外要求 71 份报告都在盘且过报告门禁
"""
import argparse
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
BASE = HERE.parent
ROOT = BASE.parent.parent
OUTLINE = BASE / "00-专题研究大纲.md"
BOARD = BASE / "board.json"


def parse_outline():
    lines = OUTLINE.read_text(encoding="utf-8").splitlines()
    items = []
    cur = None  # dict(menu, name, route)
    sec = []

    def flush():
        nonlocal sec, cur
        if cur is None:
            return
        text = "\n".join(sec)
        m = re.search(r"\*\*业务链定位\*\*：\s*([^\n]+)", text)
        loc = m.group(1).strip() if m else ""
        chain_loc = loc.split("→")[0].strip() if "→" in loc else ""
        for ln in sec:
            if not ln.startswith("|"):
                continue
            cells = [c.strip() for c in ln.strip().strip("|").split("|")]
            if not cells or not "".join(cells).strip():
                continue
            if set("".join(cells)) <= set("-: "):
                continue
            if cells[0] in ("#", "项"):
                continue
            if cells[0].startswith("域页"):
                mr = re.search(r"`([^`]+)`", cells[0])
                route = mr.group(1) if mr else ""
                segm = re.search(r"([A-Z]+-\d+)", " ".join(cells[1:]))
                seg = segm.group(1) if segm else ""
                items.append({
                    "kind": "域页", "menu": cur["menu"], "menu_name": cur["name"],
                    "route": route, "node": cur["name"], "seg": seg,
                    "chain": chain_loc, "known": cells[1] if len(cells) > 1 else "",
                })
            elif re.match(r"^\d+$", cells[0]) and len(cells) >= 7:
                route = cells[1].strip("` ")
                node = cells[2]
                segm = re.match(r"\s*([A-Z]+-\d+)(?:（([^）]+)）)?", cells[3])
                seg = segm.group(1) if segm else cells[3]
                seg_name = segm.group(2) if segm and segm.group(2) else ""
                items.append({
                    "kind": "步骤", "menu": cur["menu"], "menu_name": cur["name"],
                    "route": route, "node": node, "seg": seg, "seg_name": seg_name,
                    "chain": cells[4], "known": cells[5],
                })
        sec = []

    for ln in lines:
        m = re.match(r"^####\s+(\d+)\.\s*(.+?)（`([^`]+)`）", ln)
        if m:
            flush()
            cur = {"menu": int(m.group(1)), "name": m.group(2).strip(), "route": m.group(3)}
            continue
        if ln.startswith("### ") and cur is not None:
            flush()
            cur = None
            continue
        if cur is not None:
            sec.append(ln)
    flush()

    # §7.3.1 漏网页段补登记
    i0 = next(i for i, l in enumerate(lines) if l.lstrip("# ").startswith("7.3.1"))
    i1 = next(i for i, l in enumerate(lines[i0 + 1:], i0 + 1)
              if l.startswith("#") and not l.lstrip("# ").startswith("7.3.1"))
    for ln in lines[i0:i1]:
        if not ln.startswith("|"):
            continue
        cells = [c.strip() for c in ln.strip().strip("|").split("|")]
        if cells and re.match(r"^X-\d+$", cells[0]) and len(cells) >= 6:
            items.append({
                "kind": "补登", "menu": 0, "menu_name": "补登",
                "item_id": cells[0], "seg": cells[1], "node": cells[2],
                "route": "（无页签入口）", "chain": cells[3], "known": cells[4],
            })
    return items


def report_name(it, seg_count):
    """报告文件名：`<页段>-<页段名>.md`（单节点页段，如 SAL-02-报价编制与审价.md）；
    共享页段（同一页段多菜单步骤）改用节点名区分：`<页段>-<节点名>.md`；
    补登项加 `X-0n-` 前缀避免与菜单项重名。
    """
    if it["kind"] == "补登":
        base = f"{it['item_id']}-{it['seg']}-{it['node']}"
    elif seg_count.get(it["seg"], 0) == 1 and it.get("seg_name"):
        base = f"{it['seg']}-{it['seg_name']}"
    else:
        base = f"{it['seg']}-{it['node']}"
    base = base.replace("/", "／").replace(" ", "")
    return base + ".md"


def build_items():
    items = parse_outline()
    seg_count = {}
    for it in items:
        seg_count[it["seg"]] = seg_count.get(it["seg"], 0) + 1
    out = []
    for i, it in enumerate(items, 1):
        d = dict(it)
        d["nid"] = f"N{i:02d}"
        d["report"] = report_name(it, seg_count)
        out.append(d)
    return out


def check_board():
    errs = []
    items = build_items()
    if len(items) != 71:
        errs.append(f"大纲解析出 {len(items)} 项，应为 71")
    names = [x["report"] for x in items]
    dup = {n for n in names if names.count(n) > 1}
    if dup:
        errs.append(f"报告文件名重复：{sorted(dup)}")

    if not BOARD.exists():
        errs.append(f"board.json 不存在：{BOARD}")
        return errs, items
    b = json.loads(BOARD.read_text(encoding="utf-8"))
    by_id = {t["id"]: t for t in b.get("tasks", [])}
    n_tasks = [t for t in b.get("tasks", []) if re.match(r"^N\d{2}$", t.get("id", ""))]
    if len(n_tasks) != 71:
        errs.append(f"board 研究卡 N01–N71 数量={len(n_tasks)}，应为 71")

    for i, it in enumerate(items, 1):
        tid = it["nid"]
        t = by_id.get(tid)
        if not t:
            errs.append(f"缺研究卡 {tid}")
            continue
        for f in ("seg", "node", "route", "menu", "kind"):
            want = it.get(f)
            got = t.get(f)
            if want != got:
                errs.append(f"{tid}.{f} 不一致：board={got!r} 大纲={want!r}")
        want_report = f"tasknet/专题-协同与任务链路设计-20261211/{it['report']}"
        if t.get("report") != want_report:
            errs.append(f"{tid}.report 路径不对：{t.get('report')!r} 应为 {want_report!r}")
        vcmds = " ".join(v.get("cmd", "") for v in (t.get("verify") or []))
        if "check_report.py" not in vcmds or f"--task {tid}" not in vcmds:
            errs.append(f"{tid}.verify 缺 check_report.py --task {tid}")
        if "check_readonly.py" not in vcmds:
            errs.append(f"{tid}.verify 缺 check_readonly.py")
        want_deps = ["GOV-04"] if i == 1 else [f"N{i-1:02d}"]
        if (t.get("deps") or []) != want_deps:
            errs.append(f"{tid}.deps={t.get('deps')} 应为 {want_deps}")
        if t.get("status") not in ("pending", "in_progress", "paused", "blocked_user", "done"):
            errs.append(f"{tid}.status 非法：{t.get('status')!r}")
        if not t.get("title"):
            errs.append(f"{tid} 缺 title")
    return errs, items


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dump", action="store_true")
    ap.add_argument("--require-reports", action="store_true")
    args = ap.parse_args()
    items = build_items()
    if args.dump:
        print(json.dumps(items, ensure_ascii=False, indent=1))
        return 0
    errs, items = check_board()
    if args.require_reports:
        sys.path.insert(0, str(HERE))
        import check_report
        for it in items:
            p = BASE / it["report"]
            if not p.exists():
                errs.append(f"{it['nid']} 报告缺失：{it['report']}")
                continue
            e = check_report.check_text(p.read_text(encoding="utf-8"), it["nid"])
            if e:
                errs.append(f"{it['nid']} 报告未过门禁：{'; '.join(e[:3])}")
    if errs:
        print(f"❌ 71 项对齐检查失败（{len(errs)} 条）：")
        for e in errs:
            print("  - " + e)
        return 1
    print(f"✅ 71 项对齐：大纲解析 {len(items)} 项 = board 研究卡 71 张；"
          f"菜单覆盖 {len({x['menu'] for x in items if x['menu']})}/20；"
          f"补登 {sum(1 for x in items if x['kind'] == '补登')}/3；报告名唯一")
    if args.require_reports:
        print("✅ 71 份报告均在盘且过报告门禁")
    return 0


if __name__ == "__main__":
    sys.exit(main())

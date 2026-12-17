#!/usr/bin/env python3
"""开发任务卡门禁：漏卡 / 来源指纹 / 依赖 / verify 完备 / Q0 决策与实施期输入 / Q1 矩阵 / BOARD 同步。

用法（仓库根执行）：
  python3 tasknet/专题-协同与任务链路设计-20261211/开发任务卡/checks/check_coverage.py
  ... --only docs|q0|q1|board|integrity
退出码 0=全过，1=有缺口（逐条打印）。
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
CARD_DIR = HERE.parent
SPEC_DIR = CARD_DIR.parent
REPO = SPEC_DIR.parent.parent
BOARD = CARD_DIR / "board.json"

EXPECT_NODES = 71
EXPECT_DECISIONS = 91
EXPECT_INPUTS = 26
# 非开发业务方案、不拆任务卡的文档：
#   踩坑经验/全局纪律 + 研究大纲/范围说明 + 需求矩阵/研究结论（用户 2026-12-17 指正：
#   都不属于开发业务内容；Q1 需求结论已落各节点卡 q1 字段与底座卡 B01–B04，不单独拆卡）
DOC_NOT_TASK = {"00-研究纪律与执行规程.md", "00-专题研究大纲.md", "Q1-协同需求矩阵.md"}
# 跨页整改清单/线框图规范：不是独立业务方案（71 项逐页整改已入各节点卡），跨页部分由公共卡 B08/V01 承接（用户 2026-12-17 方案 A）
CROSS_CUTTING_DOCS = {"00-全站页面紧凑度与链路节点整改清单-20261216.md"}
EXPECT_BUSINESS_DOCS = 6
EXPECT_CROSS_DOCS = 1


def load_board():
    board = json.loads(BOARD.read_text(encoding="utf-8"))
    cards = board.get("cards", [])
    return board, cards, {c["id"]: c for c in cards}


def sha256_text(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def scan_docs():
    node_docs = {}
    special_docs = []
    cross_docs = []
    for f in sorted(SPEC_DIR.glob("*.md")):
        if f.name.startswith("_"):
            continue
        txt = f.read_text(encoding="utf-8", errors="ignore")
        m = re.search(r"^task:\s*(N\d{2})", txt, re.M)
        if m:
            node_docs[m.group(1)] = f.name
        elif f.name != "BOARD.md" and f.name not in DOC_NOT_TASK:
            if f.name in CROSS_CUTTING_DOCS:
                cross_docs.append(f.name)
            else:
                special_docs.append(f.name)
    return node_docs, special_docs, cross_docs


def check_docs(cards, byid, errs):
    node_docs, special_docs, cross_docs = scan_docs()
    if len(special_docs) != EXPECT_BUSINESS_DOCS:
        errs.append(f"专题级业务方案应为 {EXPECT_BUSINESS_DOCS} 份，实测 {len(special_docs)} 份：{special_docs}")
    if len(cross_docs) != EXPECT_CROSS_DOCS:
        errs.append(f"跨页整改清单/线框图规范应为 {EXPECT_CROSS_DOCS} 份，实测 {len(cross_docs)} 份：{cross_docs}")
    if len(node_docs) != EXPECT_NODES:
        errs.append(f"方案目录节点报告应为 {EXPECT_NODES} 份，实测 {len(node_docs)} 份（task: Nxx 标注）")
    node_cards = {c["id"]: c for c in cards if c.get("kind") == "node"}
    for nid in sorted(set(node_docs) - set(node_cards)):
        errs.append(f"漏卡：节点 {nid}（{node_docs[nid]}）没有 kind=node 的开发任务卡")
    for nid in sorted(set(node_cards) - set(node_docs)):
        errs.append(f"多余卡：节点卡 {nid} 找不到对应方案文档（需 task: {nid} 标注）")
    for nid in sorted(set(node_docs) & set(node_cards)):
        c = node_cards[nid]
        if c.get("doc") != node_docs[nid]:
            errs.append(f"{nid} 卡 doc 字段={c.get('doc')} 与方案文档 {node_docs[nid]} 不一致")
            continue
        cur = sha256_text(SPEC_DIR / node_docs[nid])
        if c.get("doc_sha256") != cur:
            errs.append(f"{nid} 方案文档指纹漂移：{node_docs[nid]}（卡内 {str(c.get('doc_sha256'))[:12]}… 现值 {cur[:12]}…）；方案只读，若确需修订先更新卡片与指纹")
        wire = c.get("wire")
        if wire and not (SPEC_DIR / wire).is_file():
            errs.append(f"{nid} 线框图缺失：{wire}")
    # 专题级业务方案齐全且全部被卡引用
    src_all = set()
    for c in cards:
        src_all.update(c.get("sources") or [])
    for d in special_docs:
        if d not in src_all:
            errs.append(f"漏卡：专题级业务方案 {d} 未被任何任务卡 sources 引用")
    # 跨页整改清单/线框图规范：不计业务方案，但必须由跨页公共卡承接（B08 基线组件 / V01 收口）
    for d in cross_docs:
        if d not in src_all:
            errs.append(f"漏挂：跨页整改清单/线框图规范 {d} 未被任何公共卡 sources 引用（应由 B08/V01 承接）")
        holders = {c["id"] for c in cards if c.get("kind") != "node" and d in (c.get("sources") or [])}
        if holders != {"B08", "V01"}:
            errs.append(f"跨页整改清单 {d} 只应由 B08/V01 承接（不计业务方案），当前非节点卡引用者：{sorted(holders)}")
    for s in sorted(src_all):
        if not (SPEC_DIR / s).is_file():
            errs.append(f"卡片引用的来源文档不存在：{s}")
    return len(node_docs), len(special_docs), len(cross_docs)


def check_integrity(cards, byid, errs):
    ids = [c["id"] for c in cards]
    dup = {i for i in ids if ids.count(i) > 1}
    for i in sorted(dup):
        errs.append(f"卡号重复：{i}")
    for c in cards:
        cid = c["id"]
        card_md = CARD_DIR / "cards" / f"{cid}.md"
        if not card_md.is_file() or card_md.stat().st_size < 200:
            errs.append(f"{cid} 卡片文件缺失或过短：cards/{cid}.md")
        ver = c.get("verify") or []
        if not ver:
            errs.append(f"{cid} verify 为空（每张卡必须有可执行测试验证）")
        phases = set()
        for v in ver:
            for k in ("name", "cmd", "expect"):
                if not v.get(k):
                    errs.append(f"{cid} verify 条目缺字段 {k}：{v}")
            if "…" in v.get("cmd", "") or "<" in v.get("cmd", "") and ">" in v.get("cmd", ""):
                if re.search(r"<[a-zA-Z_\u4e00-\u9fff][^>]*>", v.get("cmd", "")):
                    errs.append(f"{cid} verify 命令含未填占位符：{v.get('cmd')[:80]}")
            phases.add(v.get("phase"))
        if not (phases & {"dev", "runtime"}):
            errs.append(f"{cid} 缺少 dev/runtime 验收项（只有基线回归项不算完成验收）")
        for d in c.get("deps") or []:
            if d == cid:
                errs.append(f"{cid} 依赖自身")
            elif d not in byid:
                errs.append(f"{cid} 依赖不存在的卡 {d}")
    # 反向查：cards/ 里存在但 board.json 未登记的孤儿卡文件
    for f in sorted((CARD_DIR / "cards").glob("*.md")):
        if f.stem not in byid:
            errs.append(f"多余卡文件：cards/{f.name}（board.json 无此卡，疑似删卡未清文件或生成不完整）")
    # 环检测
    state = {}

    def dfs(n, stack):
        state[n] = 1
        for d in byid.get(n, {}).get("deps") or []:
            if d not in byid:
                continue
            if state.get(d) == 1:
                errs.append(f"依赖成环：{' → '.join(stack + [n, d])}")
            elif not state.get(d):
                dfs(d, stack + [n])
        state[n] = 2

    for cid in byid:
        if not state.get(cid):
            dfs(cid, [])


def check_q0(cards, errs):
    q0 = (SPEC_DIR / "Q0-待用户决策.md").read_text(encoding="utf-8")
    body = q0.split("## 实施期业务输入清单")[0]
    all_d = sorted(set(re.findall(r"\bD-\d{2}\b", body)) - {"D-99"})
    nums = sorted(int(x.split("-")[1]) for x in all_d)
    expected = [f"D-{i:02d}" for i in range(1, EXPECT_DECISIONS + 1)]
    if all_d != expected:
        errs.append(f"Q0 决策编号不是连续 D-01..D-{EXPECT_DECISIONS}：实测 {len(all_d)} 条，缺 {sorted(set(expected) - set(all_d))[:8]} 多 {sorted(set(all_d) - set(expected))[:8]}")
    covered = set()
    for c in cards:
        covered.update(c.get("decisions") or [])
    for d in expected:
        if d not in covered:
            errs.append(f"决策未落卡：{d} 未被任何任务卡 decisions 承接")
    stray = sorted(x for x in covered if not re.match(r"^D-\d{2}$", x) or int(x[2:]) < 1 or int(x[2:]) > EXPECT_DECISIONS)
    if stray:
        errs.append(f"卡片 decisions 含非 Q0 决策编号（疑似正文编号误抽）：{stray[:10]}")
    sec = q0.split("## 实施期业务输入清单")
    inputs = re.findall(r"^\|\s*(D-\d{2})\s*\|", sec[1], re.M) if len(sec) > 1 else []
    if len(inputs) != EXPECT_INPUTS:
        errs.append(f"实施期业务输入清单应为 {EXPECT_INPUTS} 条，实测 {len(inputs)} 条")
    for d in inputs:
        if d not in covered:
            errs.append(f"实施期业务输入未落卡：{d}")
    return len(expected), len(inputs)


def expand_row_nodes(cell):
    """展开 Q1 矩阵行内的节点写法：N54/N65、N56–N60、N23'（去掉撇号）→ 集合。"""
    ids = set()
    s = cell.replace("’", "'")
    for m in re.finditer(r"N(\d{2})\s*[–\-~—]\s*(?:N)?(\d{2})", s):
        a, b = int(m.group(1)), int(m.group(2))
        for i in range(min(a, b), max(a, b) + 1):
            ids.add(f"N{i:02d}")
    rest = re.sub(r"N\d{2}\s*[–\-~—]\s*(?:N)?\d{2}", "", s)
    for m in re.finditer(r"N(\d{2})", rest):
        ids.add(f"N{m.group(1)}")
    return ids


def report_q1(path: Path):
    """节点报告 §6 的 Q1 原文答案：是/否；缺失返回 None（兼容「**是**」「同 N55 §6（**是**…）」写法）。"""
    txt = path.read_text(encoding="utf-8", errors="ignore") if path.is_file() else ""
    for line in txt.splitlines():
        if not re.search(r"Q1\s*本节点是否必须走协同", line):
            continue
        m = re.search(r"[：:]\s*(.+)$", line)
        if not m:
            continue
        seg = m.group(1).replace("*", "")
        k = re.search(r"[是否]", seg)
        if k:
            return k.group(0) == "是"
    return None


def check_q1(cards, byid, errs, warns):
    node_cards = [c for c in cards if c.get("kind") == "node"]
    # 1) 卡片 q1 以各节点报告 §6 Q1 原文为源，71/71 逐个核对
    aligned = 0
    for c in node_cards:
        if "q1" not in c:
            errs.append(f"{c['id']} 缺 q1（是否需协同）字段")
            continue
        ans = report_q1(SPEC_DIR / (c.get("doc") or ""))
        if ans is None:
            errs.append(f"{c['id']} 节点报告缺 Q1 答案（Q1 本节点是否必须走协同）")
        elif bool(c["q1"]) != ans:
            errs.append(f"{c['id']} 卡 q1={c['q1']} 与节点报告 §6 Q1 原文（{'是' if ans else '否'}）不一致")
        else:
            aligned += 1
    # 2) Q1 矩阵逐行比对：展开范围/斜杠/撇号；按行首业务码核对行内编号是否与现报告一致
    q1 = (SPEC_DIR / "Q1-协同需求矩阵.md").read_text(encoding="utf-8")
    rows = 0
    referenced = set()
    stale = []
    for line in q1.splitlines():
        if not line.startswith("|"):
            continue
        cells = [x.strip() for x in line.strip().strip("|").split("|")]
        if len(cells) < 2:
            continue
        ids = expand_row_nodes(cells[0])
        if not ids:
            continue
        rows += 1
        yes = ("★" in cells[1]) or cells[1].startswith("是")
        if cells[1].startswith("否"):
            yes = False
        code = cells[0].split()[0] if cells[0].split() else ""
        for nid in sorted(ids):
            referenced.add(nid)
            c = byid.get(nid)
            if not c:
                errs.append(f"Q1 矩阵引用节点 {nid} 无任务卡（行：{cells[0][:32]}）")
                continue
            if bool(c.get("q1")) != yes:
                errs.append(f"Q1 矩阵 {nid}（{'是' if yes else '否'}）与 {nid} 卡 q1={c.get('q1')} 不一致")
            doc = c.get("doc") or ""
            if code and not doc.startswith(code + "-"):
                stale.append((nid, code, doc))
    missing = sorted({c["id"] for c in node_cards} - referenced)
    if rows == 0:
        errs.append("Q1 矩阵未解析到任何节点行")
    if stale:
        warns.append(
            f"Q1 矩阵源文档编号口径漂移 {len(stale)} 行（例：行首 {stale[0][1]} 配号 {stale[0][0]}，实际 {stale[0][0]} 报告为 {stale[0][2]}）；"
            "q1 答案判定以各节点报告 §6 为准；Q1 源文档只读未改"
        )
    if missing:
        warns.append(f"Q1 矩阵未显式引用 {len(missing)} 个节点：{', '.join(missing)}（其 q1 以节点报告 §6 原文为准）")
    yes_n = sum(1 for c in node_cards if c.get("q1"))
    return rows, yes_n, aligned, len(referenced), len(missing), len(stale)


def check_board(cards, errs):
    p = CARD_DIR / "BOARD.md"
    if not p.is_file():
        errs.append("BOARD.md 不存在（先运行 gate.py render）")
        return 0
    txt = p.read_text(encoding="utf-8")
    m = re.search(r"<!-- BOARD_TABLE_START -->(.*?)<!-- BOARD_TABLE_END -->", txt, re.S)
    if not m:
        errs.append("BOARD.md 缺少 BOARD_TABLE 标记")
        return 0
    rows = {}
    for line in m.group(1).splitlines():
        if not line.startswith("|") or line.startswith("| 卡号") or set(line.replace("|", "").strip()) <= {"-", " "}:
            continue
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) < 6:
            continue
        rows[cells[0]] = {"status": cells[4], "verify": cells[5], "deps": cells[3]}
    if len(rows) != len(cards):
        errs.append(f"BOARD.md 行数 {len(rows)} ≠ board.json 卡数 {len(cards)}（需重新 gate.py render）")
    for c in cards:
        r = rows.get(c["id"])
        if not r:
            errs.append(f"BOARD.md 缺卡 {c['id']}")
            continue
        if r["status"] != c.get("status"):
            errs.append(f"BOARD.md {c['id']} 状态 {r['status']} ≠ board.json {c.get('status')}")
        if r["verify"] != str(len(c.get("verify") or [])):
            errs.append(f"BOARD.md {c['id']} verify 数 {r['verify']} ≠ {len(c.get('verify') or [])}")
    return len(rows)



def check_depth(cards, byid, errs):
    """细读深度：read_audit.json 与卡片一致（①–④ 摘录/设计意图/审查复核/数据列表/逐节点验收项）。"""
    p = CARD_DIR / "_build" / "read_audit.json"
    if not p.is_file():
        errs.append("缺少 _build/read_audit.json（先运行 gen_cards.py 完成逐份细读）")
        return 0, 0
    audit = json.loads(p.read_text(encoding="utf-8"))
    node_cards = [c for c in cards if c.get("kind") == "node"]
    done = 0
    for c in node_cards:
        nid = c["id"]
        a = audit.get(nid)
        if not a:
            errs.append(f"{nid} 未在 read_audit.json（未细读方案）")
            continue
        if not a.get("sections_complete"):
            errs.append(f"{nid} 方案 ①–④ 节未抽全：{a.get('sections_read')}")
        if a.get("doc") != c.get("doc") or a.get("doc_sha256") != c.get("doc_sha256"):
            errs.append(f"{nid} read_audit 的文档/指纹与 board.json 不一致（需重跑 gen_cards.py）")
        if a.get("refs_missing"):
            errs.append(f"{nid} 方案引用源码缺失：{a['refs_missing']}")
        if not a.get("wire_exists"):
            errs.append(f"{nid} 线框图不存在")
        if not (a.get("intent") and a.get("review") and a.get("list_fields") == 4):
            errs.append(f"{nid} 细读缺少 设计意图/审查复核/§7 数据列表 之一")
        cp = CARD_DIR / "cards" / f"{nid}.md"
        card_txt = cp.read_text(encoding="utf-8") if cp.is_file() else ""
        for marker in ("方案细读摘录", "数据列表与探查", "页面设计意图", "方案审查与源头复核"):
            if marker not in card_txt:
                errs.append(f"{nid} 卡片缺「{marker}」段（需重跑 gen_cards.py）")
        names = [v.get("name", "") for v in (c.get("verify") or [])]
        if not any("交付-验收证据文件已落盘" in n for n in names):
            errs.append(f"{nid} verify 缺证据文件落盘项")
        if a.get("plan_endpoints_missing") and not any("方案步骤指定端点接入" in n for n in names):
            errs.append(f"{nid} verify 缺方案步骤端点接入项")
        if a.get("residue_tokens") and not any("样张残留清理" in n for n in names):
            errs.append(f"{nid} verify 缺样张残留清理项")
        if a.get("card_lines") != card_txt.count("\n") + 1:
            errs.append(f"{nid} 卡片行数 {card_txt.count(chr(10)) + 1} ≠ read_audit {a.get('card_lines')}（需重跑 gen_cards.py）")
        if a.get("rt_ok") is None:
            errs.append(f"{nid} 缺运行时基线（先运行 checks/run_runtime_baseline.py 再 gen_cards.py）")
        elif "运行时基线（开发前实测" not in card_txt:
            errs.append(f"{nid} 卡片缺「运行时基线」段（需重跑 gen_cards.py）")
        done += 1
    for nid in sorted(set(audit) - {c["id"] for c in node_cards}):
        errs.append(f"read_audit.json 含不存在的节点 {nid}")
    # 专题卡（非节点卡）：special_facts.json 细读摘录 + 实查项必须落卡
    sp = CARD_DIR / "_build" / "special_facts.json"
    spec_cards = [c for c in cards if c.get("kind") != "node"]
    if not sp.is_file():
        errs.append("缺少 _build/special_facts.json（先运行 _build/probe_special.py 完成专题细读）")
    else:
        sf = json.loads(sp.read_text(encoding="utf-8")).get("cards") or {}
        for c in spec_cards:
            f = sf.get(c["id"])
            if not f:
                errs.append(f"{c['id']} 未在 special_facts.json（未细读专题来源方案）")
                continue
            if len(f.get("excerpts") or []) < 2 or len(f.get("checks") or []) < 3:
                errs.append(f"{c['id']} 专题细读不足：excerpts={len(f.get('excerpts') or [])}/checks={len(f.get('checks') or [])}")
            if any("未匹配" in (e.get("body") or "") for e in f.get("excerpts") or []):
                errs.append(f"{c['id']} 存在未匹配的章节摘录")
            txt = (CARD_DIR / "cards" / f"{c['id']}.md").read_text(encoding="utf-8") if (CARD_DIR / "cards" / f"{c['id']}.md").is_file() else ""
            for marker in ("来源方案细读摘录", "系统实查（本轮实测"):
                if marker not in txt:
                    errs.append(f"{c['id']} 卡片缺「{marker}」段（需重跑 gen_cards.py）")
        extra = set(sf) - {c["id"] for c in spec_cards}
        if extra:
            errs.append(f"special_facts.json 含不存在的专题卡：{sorted(extra)}")
    return done, len(node_cards)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", default="all", choices=["all", "docs", "integrity", "depth", "q0", "q1", "board"])
    ap.add_argument("--quiet", action="store_true")
    a = ap.parse_args()
    board, cards, byid = load_board()
    errs = []
    warns = []
    out = []
    if a.only in ("all", "docs"):
        n_docs, n_special, n_cross = check_docs(cards, byid, errs)
        exempt = [d for d in sorted(DOC_NOT_TASK) if (SPEC_DIR / d).is_file()]
        out.append(f"docs: 节点报告 {n_docs}/71，专题级业务方案 {n_special} 份均被引用；"
                   f"跨页整改清单/线框图规范 {n_cross} 份由 B08/V01 承接（非业务方案，不单独拆业务卡）"
                   + (f"（{'、'.join(exempt)} 为全局纪律/研究大纲/需求矩阵，不拆任务卡）" if exempt else ""))
    if a.only in ("all", "integrity"):
        check_integrity(cards, byid, errs)
        out.append(f"integrity: 卡 {len(cards)} 张（节点 {sum(1 for c in cards if c.get('kind')=='node')}，其它 {sum(1 for c in cards if c.get('kind')!='node')}），verify 合计 {sum(len(c.get('verify') or []) for c in cards)} 条")
    if a.only in ("all", "depth"):
        n_done, n_all = check_depth(cards, byid, errs)
        n_spec = sum(1 for c in cards if c.get('kind') != 'node')
        out.append(f"depth: {n_done}/{n_all} 张节点卡完成方案细读（①–④ 摘录 + §7 数据列表 + 设计意图 + ⑥ 审查复核 + 逐节点 dev 验收项 + 运行时基线）；{n_spec} 张专题卡含来源摘录 + 系统实查")
    if a.only in ("all", "q0"):
        nd, ni = check_q0(cards, errs)
        out.append(f"q0: 决策 {nd} 条、实施期业务输入 {ni} 条全部落卡")
    if a.only in ("all", "q1"):
        nq, ny, aligned, nref, nmiss, nstale = check_q1(cards, byid, errs, warns)
        out.append(f"q1: 卡 q1 与节点报告 §6 原文逐个核对 {aligned}/71（★需协同 {ny} 个）；矩阵 {nq} 行展开后显式引用 {nref}/71 节点")
    if a.only in ("all", "board"):
        nr = check_board(cards, errs)
        out.append(f"board: BOARD.md 同步 {nr} 行")
    for line in out:
        print("PASS " + line)
    for w in warns:
        print("WARN " + w)
    if errs:
        print(f"FAIL：{len(errs)} 项缺口")
        for e in errs[:80]:
            print(" - " + e)
        if len(errs) > 80:
            print(f" … 另有 {len(errs)-80} 项")
        return 1
    print("ALL PASS · 无漏卡")
    return 0


if __name__ == "__main__":
    sys.exit(main())

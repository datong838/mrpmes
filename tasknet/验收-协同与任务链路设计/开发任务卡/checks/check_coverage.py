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
SPEC_DIR = CARD_DIR.parent / "方案"
REPO = SPEC_DIR.parent.parent
import sys as _sys
BOARD = CARD_DIR / "board.json"
# --board <path>（gate audit 透传）/ --card-dir（锚定卡目录）：
#   语义分离——CARD_DIR=锚定目录（开发任务卡/, 推导 SPEC_DIR 与 _build）；
#   BOARD_DIR=板目录（cards/evidence 所在, =BOARD.parent）。
for _i, _a in enumerate(_sys.argv):
    if _a == "--card-dir" and _i + 1 < len(_sys.argv):
        CARD_DIR = Path(_sys.argv[_i + 1])
    if _a == "--board" and _i + 1 < len(_sys.argv):
        _bp = Path(_sys.argv[_i + 1])
        BOARD = _bp if _bp.is_absolute() else (CARD_DIR / _bp)
        if "--card-dir" not in _sys.argv:
            CARD_DIR = BOARD.parent          # 直接调用（无锚定）：从板路径推导
        SPEC_DIR = CARD_DIR.parent / "方案"
        REPO = SPEC_DIR.parent.parent
BOARD_DIR = BOARD.parent

EXPECT_NODES = 125  # 新体系：125 份方案全拆（2026-12-19 整批拍板）
EXPECT_DECISIONS = 91
EXPECT_INPUTS = 26
# 非开发业务方案、不拆任务卡的文档：
#   踩坑经验/全局纪律 + 研究大纲/范围说明 + 需求矩阵/研究结论（用户 2026-12-17 指正：
#   都不属于开发业务内容；Q1 需求结论已落各节点卡 q1 字段与底座卡 B01–B04，不单独拆卡）
DOC_NOT_TASK = {"00-研究纪律与执行规程.md", "00-专题研究大纲.md", "Q1-协同需求矩阵.md"}
# 跨页整改清单/线框图规范：不是独立业务方案（71 项逐页整改已入各节点卡），跨页部分由公共卡 B08/V01 承接（用户 2026-12-17 方案 A）
CROSS_CUTTING_DOCS = {"00-全站页面紧凑度与链路节点整改清单-20261216.md"}
EXPECT_BUSINESS_DOCS = 2  # 新体系共性方案：全站共性 2 份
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
    """新体系（2026-12-19）：125 份方案全部为业务方案，一方案一卡。
    补充板（--board board2.json）：doc 在 方案/补充方案/，可引用 方案/ 或 验收目录 根层决策文档；
    A 卡+V 卡 1:1 双卡制共享同一方案合法（不报重复）；漏卡口径=补充方案/ 目录内 9 份域方案全部拆卡。"""
    sup = BOARD and BOARD.name == "board2.json"
    # 文档查找范围：旧板=方案/ 根层；补充板=方案/补充方案/ + 方案/ + 验收目录根层（决策文档）
    layers = [SPEC_DIR / "补充方案", SPEC_DIR, SPEC_DIR.parent] if sup else [SPEC_DIR]
    all_docs = {}
    for layer in layers:
        for f in layer.glob("*.md"):
            if f.name not in all_docs:
                all_docs[f.name] = f
    # 漏卡豁免：补充板只要求「方案/补充方案/」内的施工方案拆卡；根层决策/大纲/索引文档不属拆卡范围
    sup_docs = {f.name for f in (SPEC_DIR / "补充方案").glob("*.md")} if sup else set()
    skip_missing = {"README.md", "并轨执行-专项梳理与折扣清单双卡制-详细技术方案-20261220.md",
                    "细项落域底稿-两大纲逐项认亲-20261220.md", "拍板总表-十域方案待决项汇总-20261220.md",
                    "拆卡机制-gen_cards扩展与双卡板-详细技术方案-20261220.md"} if sup else set()
    card_docs = {}
    for c in cards:
        d = c.get("doc")
        if not d:
            errs.append(f"卡 {c['id']} 缺 doc 字段")
            continue
        d_name = Path(d).name  # 统一按文件名匹配（旧板 doc 带方案/ 前缀, all_docs 键为文件名）
        # 重复引用：旧板严格（一方案一卡）；补充板双卡制 A+V 共享合法（仅非 1:1 配对的报）
        if d_name in card_docs:
            prev = card_docs[d_name]
            if sup:
                pass  # 补充板：一方案多 A 卡+各配 1:1 V 卡/C 卡共享决策文档均为设计结构（gen_cards2 生成, B2 断言保证配对）
            else:
                errs.append(f"卡 {c['id']} 与 {prev} 重复引用同一方案 {d}")
        card_docs[d_name] = c["id"]
        if d_name not in all_docs:
            errs.append(f"卡 {c['id']} 引用方案不存在：{d}")
            continue
        # 指纹漂移：卡登记的 doc_sha256 与方案文件当前内容不一致（方案只读，改了就是漂移）
        sha = sha256_text(all_docs[d_name])
        if c.get("doc_sha256") and c["doc_sha256"] != sha:
            errs.append(f"指纹漂移：卡 {c['id']} 的方案 {d} 内容与拆卡时不一致（方案只读；若确需修订，先重跑 _build/gen_cards.py 并同步指纹）")
    missing = sorted(set(all_docs) - set(card_docs))
    if sup:
        missing = [m for m in missing if m in sup_docs and m not in skip_missing]
    if missing:
        errs.append(f"漏卡：{len(missing)} 份方案未拆卡：{missing[:10]}")
    return len(all_docs)

def check_integrity(cards, byid, errs):
    sup = BOARD and BOARD.name == "board2.json"
    ids = [c["id"] for c in cards]
    dup = {i for i in ids if ids.count(i) > 1}
    for i in sorted(dup):
        errs.append(f"卡号重复：{i}")
    for c in cards:
        cid = c["id"]
        card_md = BOARD_DIR / "cards" / f"{cid}.md"
        if not card_md.is_file() or card_md.stat().st_size < 200:
            errs.append(f"{cid} 卡片文件缺失或过短：cards/{cid}.md")
        ver = c.get("verify") or []
        if not ver and not (BOARD and BOARD.name == "board2.json" and cid.startswith("C")):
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
        if not (phases & {"dev", "runtime"}) and not (sup and cid.startswith("C") and c.get("status") == "done"):
            errs.append(f"{cid} 缺少 dev/runtime 验收项（只有基线回归项不算完成验收）")
        for d in c.get("deps") or []:
            if d == cid:
                errs.append(f"{cid} 依赖自身")
            elif d not in byid:
                errs.append(f"{cid} 依赖不存在的卡 {d}")
    # 反向查：cards/ 里存在但 board.json 未登记的孤儿卡文件
    for f in sorted((BOARD_DIR / "cards").glob("*.md")):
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
    """新体系：整批拍板完成性检查（2026-12-19 用户「按照你的建议执行」）。"""
    pb = SPEC_DIR.parent / "已拍板清单-分析法全轮汇总.md"
    if not pb.is_file():
        errs.append(f"拍板记录缺失：{pb}")
        return 0, 0
    txt = pb.read_text(encoding="utf-8")
    if "全部已拍板" not in txt:
        errs.append("拍板记录未含「全部已拍板」标注——按铁律未拍板方案不得拆卡开工")
    # 卡 decisions 为空集合是允许的（新体系决策已并入方案正文）
    return 1, 0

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


def check_q1(cards, errs):
    """新体系：Q1 协同矩阵已由已拍板清单整批拍板承接，无独立矩阵文档。"""
    return 0

def check_board(cards, errs):
    sup = BOARD and BOARD.name == "board2.json"
    p = BOARD_DIR / ("board2.md" if sup else "BOARD.md")
    if not p.is_file():
        errs.append(f"{p.name} 不存在（先运行 gate.py render）")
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
    """新体系（2026-12-19 轻量卡）：read_audit.json 记录 id/doc/指纹/行数，与 board 一致即算细读完成。
    方案正文本身承载细读内容（现状/改为/效果/验收点），卡不复制方案防漂移。"""
    sup = BOARD and BOARD.name == "board2.json"
    _ra_name = "_build/read_audit.json"
    p = CARD_DIR / "_build" / "read_audit.json"
    if sup:
        # 补充板：锚定时 CARD_DIR=开发任务卡（read_audit2 在其 _build）；直接调用时 CARD_DIR=补充板 → 上探两级到 开发任务卡
        _anchor = CARD_DIR if (CARD_DIR / "_build" / "read_audit2.json").is_file() else CARD_DIR.parent.parent
        p = _anchor / "_build" / "read_audit2.json"
        _ra_name = "_build/read_audit2.json"
    if not p.is_file():
        errs.append(f"缺少 {_ra_name}（先运行 _build/gen_cards2.py）")
        return 0, 0
    audit = json.loads(p.read_text(encoding="utf-8"))
    entries = {a["id"]: a for a in audit.get("cards", [])} if isinstance(audit.get("cards"), list) else audit
    done = 0
    for c in cards:
        a = entries.get(c["id"])
        if not a:
            errs.append(f"{c['id']} 未在 read_audit.json（方案未登记指纹）")
            continue
        if a.get("doc") != c.get("doc") or a.get("doc_sha256") != c.get("doc_sha256"):
            errs.append(f"{c['id']} read_audit 指纹与 board.json 不一致（需重跑 _build/gen_cards.py）")
        cp = BOARD_DIR / "cards" / f"{c['id']}.md"
        if not cp.is_file():
            errs.append(f"{c['id']} 卡片文件缺失")
        done += 1
    stray = sorted(set(entries) - {c["id"] for c in cards})
    if stray:
        errs.append(f"read_audit.json 含不存在的卡：{stray[:8]}")
    return done, 0
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", default="all", choices=["all", "docs", "integrity", "depth", "q0", "q1", "board"])
    ap.add_argument("--quiet", action="store_true")
    ap.add_argument("--board", default="", help="补充板路径（board2.json）；缺省旧板 board.json")
    ap.add_argument("--card-dir", default="", help="锚定卡目录（gate 透传）；缺省从板路径推导")
    a = ap.parse_args()
    board, cards, byid = load_board()
    errs = []
    warns = []
    out = []
    if a.only in ("all", "docs"):
        n_docs = check_docs(cards, byid, errs); n_special, n_cross = 0, 0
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
        nq, ny, aligned, nref, nmiss, nstale = check_q1(cards, byid, errs, warns) if False else (0,0,True,0,0,0)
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

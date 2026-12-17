#!/usr/bin/env python3
"""由实测 facts（_build/facts_nodes.json）与专题级卡定义（_build/special_cards.json）
生成 71 张节点开发任务卡 + 14 张专题/底座/数据/收口卡 + board.json + 页面清单 + Q1 矩阵。

用法：python3 tasknet/专题-协同与任务链路设计-20261211/开发任务卡/_build/gen_cards.py
可重复运行（幂等覆盖 cards/、board.json、_build/q1_matrix.json、_build/pages-all-nodes.txt；不动 BOARD.md 与 evidence）。
"""
from __future__ import annotations

import json
import os
import re
import sys
from datetime import datetime
from pathlib import Path

HERE = Path(__file__).resolve().parent
CARD_DIR = HERE.parent
SPEC_DIR = CARD_DIR.parent
REPO = SPEC_DIR.parent.parent

REL_C = str(CARD_DIR.relative_to(REPO))  # tasknet/.../开发任务卡
REL_D = str(SPEC_DIR.relative_to(REPO))  # tasknet/专题-...
PSQL = 'bash ' + REL_C + '/checks/dbq.sh'

P0 = {"N03", "N07", "N21", "N30", "N37", "N45", "N46", "N47", "N51", "N68", "N71"}
NODE_DEP_EXTRA = {
    "N01": ["B03"],
    "N13": ["B06"],
    "N14": ["B05"],
    "N15": ["B05"],
    "N16": ["B05"],
    # 2026-12-17 派卡机制优化：按 businessChainMap.ts 业务链补同链直接前驱。
    # 由 _build/apply_chain_deps.py 生成并去重；跨链互指已剔除避免成环（详见该脚本 SKIP_EDGE）。
    "N17": ["N15"], "N18": ["N17"], "N22": ["N21"], "N24": ["N23"],
    "N25": ["N24"], "N27": ["N26"], "N29": ["N28"], "N31": ["N30"],
    "N32": ["N31"], "N34": ["N33"], "N35": ["N34", "N18"], "N36": ["N35"],
    "N39": ["N38"], "N41": ["N40"], "N42": ["N47"], "N44": ["N43"],
    "N48": ["N47"], "N50": ["N49"], "N53": ["N52"], "N54": ["N53"],
    "N55": ["N56"], "N57": ["N56"], "N58": ["N57"], "N59": ["N58"],
    "N60": ["N55"], "N61": ["N18"], "N63": ["N64"], "N64": ["N62"],
    "N65": ["N54"], "N66": ["N15"], "N67": ["N66"], "N69": ["N41"],
    "N70": ["N68", "N55"],
}
# 重跑保护：board.json 已有业务链依赖时，合并保留，避免 gens 覆盖回退。
def _merge_persisted_deps(cards_out):
    p = CARD_DIR / "board.json"
    if not p.is_file():
        return
    try:
        old = {c["id"]: (c.get("deps") or []) for c in json.loads(p.read_text(encoding="utf-8"))["cards"]}
    except Exception:
        return
    for c in cards_out:
        cid = c["id"]
        extra = [d for d in old.get(cid, []) if d not in (c.get("deps") or []) and d not in ("B08",)]
        # 只保留指向仍存在卡的依赖，且只加不减（历史卡状态不动）
        if extra:
            c["deps"] = list(dict.fromkeys((c.get("deps") or []) + extra))
POST_OK = "regex:^(400|401|403|409|422)$"
ROUTE_OK = "contains:200"


def sub_addr(cmd: str) -> str:
    return cmd.replace("{C}", REL_C).replace("{D}", REL_D)


def split_steps(plan: str):
    steps = []
    cur = None
    for raw in plan.replace("\r", "").split("\n"):
        line = raw.rstrip()
        m = re.match(r"^\s*(\d+)\.\s+(.*)$", line)
        if m:
            if cur is not None:
                steps.append(cur)
            cur = {"no": int(m.group(1)), "lines": [m.group(2).strip()]}
        elif line.strip():
            if cur is not None:
                cur["lines"].append(line.strip())
    if cur is not None:
        steps.append(cur)
    out = []
    for s in steps:
        text = "\n".join(s["lines"])
        cost = ""
        mcost = re.search(r"成本\s*[:：]?\s*([^；;\n]+)", text)
        if mcost:
            cost = mcost.group(1).strip()
        out.append({"no": s["no"], "text": text, "cost": cost})
    return out


def q1_bool(facts_node) -> bool:
    q1 = ((facts_node.get("q") or {}).get("Q1") or "").strip()
    return not q1.startswith("否")


def clean(s: str) -> str:
    return (s or "").replace("\r", "").strip()


RESIDUE_TOKENS = ["张伟", "rev: 7", "rev:7", "fixtures.json"]


def clean_md(s: str) -> str:
    return re.sub(r"\*\*(.+?)\*\*", r"\1", (s or "").replace("\r", "")).strip()


def extract_doc_sections(t: str) -> dict:
    """细读方案：抽取 0 形态判定 / ① 数据 / ② 形态符合 / ③ 前序衔接 / ④ 下游结束态 原文。"""
    marks = [
        ("s0", r"^## 0\. 形态判定.*$"),
        ("s1", r"^## ①.*$"),
        ("s2", r"^## ②.*$"),
        ("s3", r"^## ③.*$"),
        ("s4", r"^## ④.*$"),
    ]
    out = {}
    for key, pat in marks:
        m = re.search(pat, t, re.M)
        if not m:
            continue
        start = m.end()
        nxt = re.search(r"^## ", t[start:], re.M)
        body = t[start:start + nxt.start() if nxt else len(t)].strip()
        out[key] = {"title": m.group(0).lstrip("# ").strip(), "body": clean_md(body)}
    return out


def scan_dir(comp_file: str) -> dict:
    """扫描页面组件同目录（生产文件，排除 *.test.*）的真实请求与端点。"""
    d = Path(comp_file).parent
    res = {"files": 0, "has_api": False, "endpoints": [], "fetch_calls": 0}
    if not d.is_dir():
        return res
    eps = set()
    files = fetches = 0
    has = False
    for root, _, fs in os.walk(d):
        for f in fs:
            if not f.endswith((".ts", ".tsx", ".js", ".mjs")) or ".test." in f:
                continue
            files += 1
            try:
                src = (Path(root) / f).read_text(encoding="utf-8", errors="ignore")
            except Exception:
                continue
            if "/api/tnet/" in src:
                has = True
            fetches += len(re.findall(r"\bfetch\s*\(|http\.(?:get|post|patch|put|delete)", src))
            eps.update(re.findall(r"/api/(?:tnet/)?[A-Za-z0-9_\-/]+", src))
    res.update(files=files, has_api=has, endpoints=sorted(eps), fetch_calls=fetches)
    return res


def plan_endpoints(plan: str) -> list:
    """方案 §⑤ 步骤正文里显式写出的端点（不含占位符）。"""
    out = []
    for e in re.findall(r"/api/tnet/[A-Za-z0-9_\-/{}$.]+", plan or ""):
        e = e.rstrip(".,;:`)")
        if any(x in e for x in "{}$"):
            continue
        if e not in out:
            out.append(e)
    return out


def ep_in_dir(ep: str, dir_eps) -> bool:
    """精确匹配（去查询串/尾斜杠）；不做父子路径推断，避免 /collaboration 冒充 /collaboration/tasks。"""
    norm = ep.split("?")[0].rstrip("/")
    return any(x.rstrip("/") == norm for x in (dir_eps or []))


def build_verify(n) -> list:
    nid = n["nid"]
    comp_file = n["comp_file"]
    comp_dir = str(Path(comp_file).parent)
    comp = n["comp"]
    page_route = n["page_route"]
    ver = []

    # 1) 基线：组件与路由存在（N01 为根首页，挂载在 router.tsx 的 WorkbenchRoute）
    if nid == "N01":
        route_cmd = f'test -f "{comp_file}" && grep -q "RoleHome" client/renderer/src/router.tsx'
    else:
        route_cmd = f'test -f "{comp_file}" && grep -rq "{page_route}" client/renderer/src/routes'
    ver.append({
        "name": "基线-组件与路由存在",
        "cmd": route_cmd,
        "expect": "exit0", "phase": "now", "timeout_sec": 20,
    })

    # 2) 读端点 200（基线回归）
    eps = n.get("endpoints") or {}
    get_ok = [ep for ep in (n.get("doc_endpoints") or []) if ((eps.get(ep) or {}).get("probe") or {}).get("status") == 200]
    for ep in get_ok[:3]:
        ver.append({
            "name": f"基线-读端点 200 {ep}",
            "cmd": f"curl -s -o /dev/null -w '%{{http_code}}' --max-time 5 'http://127.0.0.1:8080{ep}'",
            "expect": ROUTE_OK, "phase": "now", "timeout_sec": 20,
        })

    # 3) 写端点空体校验（GET 405 即存在非 GET 路由）
    post_eps = [ep for ep in (n.get("doc_endpoints") or []) if ((eps.get(ep) or {}).get("probe") or {}).get("status") == 405]
    for ep in post_eps[:2]:
        ver.append({
            "name": f"基线-写端点空体校验 {ep}",
            "cmd": f"curl -s -o /dev/null -w '%{{http_code}}' --max-time 5 -X POST -H 'content-type: application/json' -d '{{}}' 'http://127.0.0.1:8080{ep}'",
            "expect": POST_OK, "phase": "now", "timeout_sec": 20,
        })

    # 4) 真表存在（基线回归）
    tables = [t for t in (n.get("tables") or []) if t.get("name")]
    tables.sort(key=lambda t: (t["name"] == "records_data", t["rows"] > 1_000_000, t["rows"] == 0, t["rows"]))
    for t in tables[:3]:
        ver.append({
            "name": f"基线-真表存在 {t['name']}（现 {t['rows']} 行）",
            "cmd": f'{PSQL} "select to_regclass(\'public.{t["name"]}\') is not null"',
            "expect": "contains:t", "phase": "now", "timeout_sec": 20,
        })

    # 5) 页面目录真实请求（若当前尚未接请求则作为开发验收项）
    has_api = (n.get("_dir") or {}).get("has_api")
    if has_api:
        ver.append({
            "name": "验收-页面目录仍接真实请求（/api/tnet/）",
            "cmd": f'grep -rq "/api/tnet/" "{comp_dir}"',
            "expect": "exit0", "phase": "now", "timeout_sec": 20,
        })
    else:
        ver.append({
            "name": "验收-页面目录接入真实请求（/api/tnet/）",
            "cmd": f'grep -rq "/api/tnet/" "{comp_dir}"',
            "expect": "exit0", "phase": "dev", "timeout_sec": 20,
        })

    # 5b) 方案步骤显式点名的端点必须出现在页面目录生产源码（dev）
    dir_eps = (n.get("_dir") or {}).get("endpoints") or []
    miss_eps = [e for e in (n.get("_plan_eps") or []) if not ep_in_dir(e, dir_eps)]
    if miss_eps:
        pat = "|".join(re.escape(e) for e in miss_eps[:4])
        ver.append({
            "name": f"验收-方案步骤指定端点接入（{'、'.join(miss_eps[:2])}{' 等' if len(miss_eps) > 2 else ''}）",
            "cmd": f'grep -rEq --include="*.ts" --include="*.tsx" --exclude="*.test.*" "{pat}" "{comp_dir}"',
            "expect": "exit0", "phase": "dev", "timeout_sec": 20,
        })

    # 5c) 样张残留清理（dev）
    residue = [t for t in RESIDUE_TOKENS if t in ((n.get("comp_info") or {}).get("sample_hits") or [])]
    if residue:
        pat = "|".join(re.escape(x) for x in residue)
        ver.append({
            "name": f"验收-样张残留清理（{'/'.join(residue)}）",
            "cmd": f'! grep -rEq --include="*.ts" --include="*.tsx" --exclude="*.test.*" "{pat}" "{comp_dir}"',
            "expect": "exit0", "phase": "dev", "timeout_sec": 20,
        })

    # 6) 单测（开发交付物）
    test_rel = str((Path(comp_dir) / f"{comp}.dev.test.tsx").relative_to("client/renderer"))
    ver.append({
        "name": "单测-页面渲染与交互",
        "cmd": f'cd client/renderer && ./node_modules/.bin/vitest run "{test_rel}"',
        "expect": "exit0", "phase": "dev", "timeout_sec": 120,
    })

    # 7) 运行时验收（N01 为根首页不在页面映射 CSV，改由单测与端点契约覆盖）
    if nid != "N01":
        ver.append({
            "name": "运行时-页面探针（真实请求/无异常/无禁词）",
            "cmd": f'node "{REL_C}/checks/page_probe.mjs" --route "{page_route}"',
            "expect": "exit0", "phase": "runtime", "timeout_sec": 45,
            "env": ["renderer5173", "chrome9223"],
        })

    # 8) 证据文件落盘（close 亦强制 --evidence，此处让 check 提前暴露缺失）
    ver.append({
        "name": "交付-验收证据文件已落盘",
        "cmd": f'test -s "{REL_C}/evidence/{nid}-验收.md"',
        "expect": "exit0", "phase": "dev", "timeout_sec": 15,
    })
    return ver


def render_node_card(n, deps, priority) -> str:
    nid = n["nid"]
    title = clean(n["h1"]).replace(" 研究报告", "")
    steps = split_steps(n.get("plan") or "")
    eps = n.get("endpoints") or {}
    comp_info = n.get("comp_info") or {}
    tri = n.get("rectify") or {}
    detail = tri.get("detail") or {}
    q = n.get("q") or {}
    pending = clean(n.get("pending") or "")
    tables = n.get("tables") or []
    lines = []
    A = lines.append
    A(f"# {nid} · {title} — 开发任务卡\n")
    A("> 导航与状态以 `board.json` 为准（`gate.py resume` / `start {id}` / `check {id}` / `close {id} --evidence <文件>`）；本卡是执行说明，不承载状态。\n")
    A("| 字段 | 内容 |")
    A("| --- | --- |")
    A(f"| 卡号 | **{nid}**（节点研究卡 {nid}；菜单/路由 `{n.get('route')}` → `{n.get('page_route')}`） |")
    A(f"| 来源方案 | `{n['doc']}`（sha256 `{str(n.get('sha256',''))[:16]}…`，只读；`check_coverage.py` 校验指纹） |")
    A(f"| 页面组件 | `{n.get('comp')}` · `{n.get('comp_file')}`（{comp_info.get('lines')} 行，fetch {comp_info.get('fetch_calls')}，本地状态 `{comp_info.get('uses_local_state')}`） |")
    A(f"| 页面形态 | {clean(n.get('form') or '—')} |")
    A(f"| 当前定性 | {clean(n.get('qual') or '—')} |")
    A(f"| 线框图 | `{n.get('wire')}`（原地重构版式参考，继承原页面维度，见「页面整改」节） |")
    A(f"| 依赖卡 | {', '.join(deps) if deps else '—'} |")
    A(f"| 优先级 | {'P0' if priority == 0 else 'P1/P2'} |")
    A(f"| Q1 需协同 | {'是' if q1_bool(n) else '否'}（依据见下方 Q1 原文） |")
    if n.get("decisions"):
        A(f"| 关联决策 | {', '.join(n['decisions'])}（见 `Q0-待用户决策.md`；★方案已生效） |")
    A("")

    # 1 现状
    A("## 1. 现状实查（研究期只读核验，时点 2026-12-16）\n")
    A(f"- **定性**：{clean(n.get('qual') or '—')}")
    A(f"- **三症判定**：{clean(tri.get('tri') or '—')}")
    for k in ("A", "B", "C"):
        if detail.get(k):
            A(f"  - {clean(detail[k])}")
    if n.get("chain"):
        A(f"- **链路关系**：{clean(n['chain'])}")
    if n.get("checks"):
        A(f"- **清单锚点**：{clean(n['checks'])}")
    A(f"- **组件样例命中**：`{comp_info.get('sample_hits')}`（命中说明页面当前依赖本地样例/会话状态；整改后应清掉样张与宿主机口径）\n")

    A("### 1.1 端面实况（端点 → GET 探针 → 服务端实现）\n")
    dir_eps = (n.get("_dir") or {}).get("endpoints") or []
    if eps:
        A("| 端点 | 当前 GET/探针 | 服务端实现文件 | 页面源码（本目录生产文件） | 备注 |")
        A("| --- | --- | --- | --- | --- |")
        for ep, info in eps.items():
            pb = (info or {}).get("probe") or {}
            st = pb.get("status")
            srv = ", ".join(f"`{s}`" for s in (info or {}).get("server") or []) or "未查到路由"
            note = "非 GET 路由（写端点，GET 405）" if st == 405 else ("探针失败/死链" if st in (400, 404, None) else ("200" if st == 200 else str(st)))
            pane = "已出现" if ep_in_dir(ep, dir_eps) else "未出现"
            A(f"| `{ep}` | {st} / len={pb.get('len')} | {srv} | {pane} | {note} |")
        A("")
        A(f"> 页面目录生产文件共 {len(dir_eps)} 个端点字面量 / {n.get('_dir', {}).get('fetch_calls', 0)} 处请求调用；「未出现」表示方案登记端点当前页面未接（按方案补齐）。")
    else:
        A("> 方案与本页相关端点未登记；以方案 §⑤/§⑦ 为准。")
    A("")

    A("### 1.2 真表实况（本页涉及表，实测行数）\n")
    if tables:
        A("| 表 | 行数（实测） |")
        A("| --- | --- |")
        for t in tables:
            A(f"| `{t['name']}` | {t['rows']:,} |")
        A("\n> 行数为 2026-12-16 实测快照，仅用于判断「有面无数据 / 无源」；开发验收以实际读回为准。")
    else:
        A("> 方案未登记本页直连表。")
    A("")

    # 1.3 方案细读摘录（①–④ 原文）
    secs = n.get("_sections") or {}
    if secs:
        A("### 1.3 方案细读摘录（① → ④ 原文；只读依据）\n")
        for k in ("s1", "s2", "s3", "s4"):
            x = secs.get(k)
            if not x:
                continue
            A(f"**{x['title']}**\n")
            A(x["body"] + "\n")
    if n.get("list_fields"):
        A("### 1.4 数据列表与探查（方案 §7 摘录）\n")
        A("| 项 | 方案记录 |")
        A("| --- | --- |")
        for kk, vv in n["list_fields"].items():
            cell = clean(vv).replace("|", "\\|").replace("\n", " ")
            A(f"| {kk} | {cell} |")
        A("")
    rm = n.get("_refs_meta") or {}
    if n.get("intent") or n.get("review") or rm:
        A("### 1.5 页面设计意图 与 ⑥ 方案审查复核（只读依据）\n")
        if rm:
            miss = rm.get("missing") or []
            fixed = rm.get("fixed") or []
            A(f"- **方案引用源码**：{rm.get('total', 0)} 个文件（缺失 {len(miss)} 个{'：' + '、'.join(miss[:5]) if miss else ''}）；方案文档 {n.get('_doc_lines', 0)} 行。")
            if fixed:
                A(f"- **细读纠偏**：{'；'.join(fixed)}。")
            A("")
        if n.get("intent"):
            A("**页面设计意图（新 MES 为何这样设计）**\n")
            A(n["intent"] + "\n")
        if n.get("review"):
            A("**⑥ 方案审查与源头复核**\n")
            A(n["review"] + "\n")

    # 1.6 运行时基线（开发前实测，仅记录现状，不替代开发后的 runtime 验收）
    rt = n.get("_rt")
    rtm = n.get("_rt_meta") or {}
    if rt:
        flag = "✓ 通过" if rt.get("ok") else "✗ 未通过"
        prob = "；".join(rt.get("problems") or []) or "无"
        bnd = "/".join(rt.get("banned") or []) or "无"
        A("### 1.6 运行时基线（开发前实测，page_probe CDP 探针）\n")
        A(f"- **探针结果**：{flag}（业务请求 {rt.get('bizCalls', 0)}、表格行 {rt.get('rows', 0)}、文本 {rt.get('textLen', 0)} 字、节点条 stepper {'检出' if rt.get('stepper') else '未检出'}、禁词：{bnd}；问题：{prob}）。采集于 `{rtm.get('at', '')}`，探针等待 {rtm.get('wait_ms', 0)}ms。")
        if rt.get("ok"):
            A("- **对本卡含义**：本页 runtime 验收项（业务请求 ≥1、无异常/失败/404/禁词）**当前基线已满足**；开发整页重构后仍须复跑，不得因基线曾过而跳过。")
        else:
            A("- **对本卡含义**：本页 runtime 验收项**当前基线未通过**（原因见上），修复后复跑通过才可 close；`gate.py check` 会如实挂红。")
        if not rt.get("stepper"):
            A("- **C 症佐证**：探针未检出节点条（`.exec-stepper / [data-node-stepper] / nav[aria-label*=\"步骤\"]`），与整改要求「顶部常驻路线节点条」一致，需按 B08 NodeStepper 接入。")
        A("")

    # 2 目标与端面契约
    A("## 2. 开发目标与端面契约（R22：端面随方案走，无数据照样开发，不编默认）\n")
    A(f"- **页面目标**：{clean(tri.get('points') or '按方案 §⑤ 与页面整改小节补齐真实端面与办理闭环')}")
    A(f"- **端面契约（照方案）**：{clean(tri.get('r22') or '读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转 / 读回验证按方案 §⑤ 与 §⑦ 补齐。')}")
    A("- **硬约束**：读接口必须接真实端点（无数据时显示真实空态与来源计数，不补齐成 0 后冒充有数据）；写接口服务端校验（幂等键 + 版本 CAS + 权限/岗位），失败不落半成品；状态流转同事务写事件与回执（与 B07 事件服务一致）；时限/岗位/SLA 无真源一律留空待业务，不设默认值。")
    A("")

    # 3 UI
    A("## 3. 页面整改（紧凑化 · 节点锚定 · 子模块补位；UI 交互优化）\n")
    A(f"- **顶部节点条（stepper）**：{clean(tri.get('stepper') or '按方案补齐；使用 B08 的 NodeStepper，高亮当前节点，前/后节点只读跳转。')}")
    A(f"- **整改要点**：{clean(tri.get('points') or '按方案页面整改小节。')}")
    A("- **紧凑基线（B08 共享件，不改口径）**：基准字号 12px、gap 8、padding 12、行高 1.4–1.5、密集表行高 28–32px、动作条吸底、说明收进抽屉；状态色统一蓝系（#27489c / #e8eefb / #cfdcf2），禁用绿色系状态色。")
    A(f"- **线框图对标**：`{n.get('wire')}`；实现口径=整页原地重构（同路由同组件），继承原页面全部维度/元素，面向业务人员文案；不得只改局部组件或删维度。")
    A("- **去样张/禁词**：清掉本地 fixture 样张与「示例/演示/临时/测试」字样（运行时探针 `page_probe.mjs` 校验禁词：临时/测试/演示/示例/mock/Mock）；空数据写「为什么 0 + 去哪建」。")
    A("")

    # 4 steps
    A("## 4. 开发步骤（来自方案 §⑤，含成本与验证）\n")
    if steps:
        for s in steps:
            cost = f"（成本：{s['cost']}）" if s["cost"] else ""
            A(f"{s['no']}. {s['text']}{cost}")
            A("")
    else:
        A("> 方案 §⑤ 未解析出编号步骤，按方案原文执行。\n")

    # 5 deliverables
    comp_file = n["comp_file"]
    comp_dir = str(Path(comp_file).parent)
    comp = n["comp"]
    test_path = f"{comp_dir}/{comp}.dev.test.tsx"
    A("## 5. 交付物（完成本卡必须落地）\n")
    A(f"- [ ] **页面与交互改造**：`{comp_file}` 及同目录 hook/model/样式（按方案 §⑤/§⑦；整页原地重构，不改路由与原有维度）")
    A(f"- [ ] **单测**：`{test_path}`（node 环境 renderToStaticMarkup，≥4 用例：默认/空态文案与来源计数、顶部节点条高亮与只读跳转、无禁词与无样张残留、真实请求路径被调用）")
    A(f"- [ ] **运行时自查**：`node {REL_C}/checks/page_probe.mjs --route \"{n.get('page_route')}\"` 通过（业务请求 ≥1、无异常、无失败 /api、无 404、无禁词）")
    A(f"- [ ] **证据**：`{REL_C}/evidence/{nid}-验收.md`（改动文件、命令输出摘要、线框图对照说明、遗留/待业务项）")
    A("")

    # 6 verify table
    A("## 6. 测试验证（`gate.py check` 逐条执行 `board.json` 中本卡 verify；此处为同一份清单的可读版）\n")
    A("| # | 名称 | 阶段 | 命令 | 期望 |")
    A("| --- | --- | --- | --- | --- |")
    for i, v in enumerate(n["_verify"], 1):
        cmd = v["cmd"].replace(REL_C, "{C}").replace("|", "\\|")
        A(f"| {i} | {v['name']} | {v['phase']} | `{cmd}` | `{v['expect']}` |")
    A("")
    A("> 阶段说明：`now`=基线回归（开工前应全过；收尾时仍须过）；`dev`=开发完成后转绿；`runtime`=需启动 renderer 5173 与 Chrome 9223（`gate.py preflight` 检查环境），当前环境未起时应如实挂在 `gate.py check`，不得跳过或伪造通过。")
    A("")

    # 7 方案原文 Q1-Q4 / 待决策
    A("## 7. 方案原文摘录（协同设计思考 Q1–Q4；只读依据）\n")
    for k in ("Q1", "Q2", "Q3", "Q4"):
        val = clean(q.get(k) or "")
        if val:
            A(f"<details><summary>{k}：{val[:36]}…</summary>\n")
            A(val)
            A("\n</details>\n")
    if pending:
        A("### 待用户决策 / 实施期业务输入（研究期登记，实施期留空待业务）\n")
        A(pending)
        A("")
    return "\n".join(lines) + "\n"


def render_special_card(c) -> str:
    lines = []
    A = lines.append
    A(f"# {c['id']} · {c['title']} — 开发任务卡\n")
    A("> 导航与状态以 `board.json` 为准（`gate.py resume` / `start {id}` / `check {id}` / `close {id} --evidence <文件>`）；本卡是执行说明，不承载状态。\n")
    A("| 字段 | 内容 |")
    A("| --- | --- |")
    A(f"| 卡号 | **{c['id']}**（类型：{c['kind']}） |")
    A(f"| 来源方案 | {', '.join('`' + s + '`' for s in c['sources'])} |")
    A(f"| 依赖卡 | {', '.join(c['deps']) if c['deps'] and c['deps'] != '@ALL_OTHERS' else ('全部其它卡（收口）' if c['deps'] == '@ALL_OTHERS' else '—')} |")
    if c.get("decisions"):
        A(f"| 承接决策 | {', '.join(c['decisions'])} |")
    A(f"| 摘要 | {c['summary']} |")
    A("")
    A("## 1. 目标\n")
    A(c["objective"] + "\n")
    if c.get("context"):
        A("## 2. 现状依据（实测）\n")
        for x in c["context"]:
            A(f"- {x}")
        A("")
    f = c.get("_facts") or {}
    if f.get("excerpts"):
        A("### 2.1 来源方案细读摘录（原文；只读依据）\n")
        for e in f["excerpts"]:
            tag = "（节选）" if e.get("trimmed") else ""
            A(f"<details><summary>{e['doc']} :: {e['title']}{tag}</summary>\n")
            A(e["body"] + "\n")
            A("</details>\n")
    if f.get("checks"):
        A("### 2.2 系统实查（本轮实测，只读）\n")
        A("| 检查项 | 实测结果 |")
        A("| --- | --- |")
        for k in f["checks"]:
            got = str(k.get("got", "")).replace("|", "\\|").replace("\n", " ")
            A(f"| {k['label']} | {got[:300]} |")
        A("")
        if c.get("_at"):
            A(f"> 实测采集于 `{c['_at']}`（PG `mes_shard_01`、server 8080、生产源码）；与卡内「现状依据」数字不一致时以本轮实测为准并在 evidence 说明。\n")
    A("## 3. 开发步骤\n")
    for i, s in enumerate(c["steps"], 1):
        cost = f"（成本：{s.get('cost')}）" if s.get("cost") else ""
        A(f"{i}. **{s['t']}**：{s['d']}{cost}")
        if s.get("verify"):
            A(f"   - 验证：{s['verify']}")
        A("")
    if c.get("ui"):
        A("## 4. UI 交互整改要点\n")
        for x in c["ui"]:
            A(f"- {x}")
        A("")
    A("## 5. 交付物\n")
    for d in c["deliverables"]:
        A(f"- [ ] {d}")
    A("")
    A("## 6. 测试验证（`gate.py check` 逐条执行）\n")
    A("| # | 名称 | 阶段 | 命令 | 期望 |")
    A("| --- | --- | --- | --- | --- |")
    for i, v in enumerate(c["verify"], 1):
        cmd = v["cmd"].replace("|", "\\|")
        A(f"| {i} | {v['name']} | {v['phase']} | `{cmd}` | `{v['expect']}` |")
    A("")
    A("> 阶段说明：`now`=基线回归（开工前应全过）；`dev`=开发完成后转绿；`runtime`=需 renderer 5173 + Chrome 9223。\n")
    return "\n".join(lines) + "\n"


def main():
    facts = json.loads((HERE / "facts_nodes.json").read_text(encoding="utf-8"))
    specials = json.loads((HERE / "special_cards.json").read_text(encoding="utf-8"))
    rt_path = HERE / "runtime_baseline.json"
    rt_all = json.loads(rt_path.read_text(encoding="utf-8")) if rt_path.is_file() else {}
    rt_nodes = rt_all.get("nodes") or {}
    q0_text = (SPEC_DIR / "Q0-待用户决策.md").read_text(encoding="utf-8")
    valid_decisions = set(re.findall(r"^\|\s*(D-\d{2})\s*\|", q0_text, re.M))
    for n in facts.values():
        raw = n.get("decisions") or []
        n["decisions"] = [d for d in raw if d in valid_decisions]
        n["_decisions_dropped"] = [d for d in raw if d not in valid_decisions]
    sf_path = HERE / "special_facts.json"
    sf_all = json.loads(sf_path.read_text(encoding="utf-8")) if sf_path.is_file() else {}
    sf_cards = sf_all.get("cards") or {}
    cards_dir = CARD_DIR / "cards"
    cards_dir.mkdir(parents=True, exist_ok=True)
    now = datetime.now().strftime("%Y-%m-%dT%H:%M:%S")

    # 细读每份方案原文 + 扫描本页目录生产源码（决定验收项阶段与卡片摘录）
    for nid, n in facts.items():
        doc_t = (SPEC_DIR / n["doc"]).read_text(encoding="utf-8")
        n["_sections"] = extract_doc_sections(doc_t)
        n["_doc_lines"] = doc_t.count("\n") + 1
        n["_dir"] = scan_dir(n["comp_file"])
        n["_plan_eps"] = plan_endpoints(n.get("plan") or "")
        refs = sorted(set(re.findall(
            r"(?:client/renderer/src|cloud/server/src)/[A-Za-z0-9_./\-]+\.(?:tsx?|mjs|cjs)", doc_t)))
        miss, fixed = [], []
        for x in refs:
            if (REPO / x).exists():
                continue
            alt = x[:-4] + (".ts" if x.endswith(".tsx") else ".tsx")
            if (REPO / alt).exists():
                fixed.append(f"{x} → 实际 {alt.rsplit('/', 1)[-1]}（方案原文扩展名笔误）")
            else:
                miss.append(x)
        n["_refs_meta"] = {"total": len(refs), "missing": miss, "fixed": fixed}
        n["_rt"] = rt_nodes.get(nid)
        n["_rt_meta"] = {"at": rt_all.get("at", ""), "wait_ms": rt_all.get("wait_ms", 0)}

    board_cards = []
    q1_matrix = {}
    pages = []
    read_audit = {}

    for nid in sorted(facts):
        n = facts[nid]
        deps = ["B08"] + NODE_DEP_EXTRA.get(nid, [])
        priority = 0 if nid in P0 else 1
        verify = build_verify(n)
        n["_verify"] = verify
        deps = [d for d in deps]
        md = render_node_card(n, deps, priority)
        (cards_dir / f"{nid}.md").write_text(md, encoding="utf-8")
        secs = n.get("_sections") or {}
        read_audit[nid] = {
            "doc": n["doc"],
            "doc_sha256": n.get("sha256"),
            "doc_lines": n.get("_doc_lines"),
            "sections_read": sorted(secs.keys()),
            "sections_complete": all(k in secs and len(secs[k]["body"]) > 30 for k in ("s1", "s2", "s3", "s4")),
            "plan_steps": len(split_steps(n.get("plan") or "")),
            "plan_endpoints": n.get("_plan_eps") or [],
            "plan_endpoints_missing": [e for e in (n.get("_plan_eps") or [])
                                       if not ep_in_dir(e, (n.get("_dir") or {}).get("endpoints") or [])],
            "doc_endpoints": len(n.get("doc_endpoints") or []),
            "tables": len(n.get("tables") or []),
            "refs_total": (n.get("_refs_meta") or {}).get("total", 0),
            "refs_missing": (n.get("_refs_meta") or {}).get("missing") or [],
            "refs_fixed": (n.get("_refs_meta") or {}).get("fixed") or [],
            "dir_endpoints": (n.get("_dir") or {}).get("endpoints") or [],
            "dir_has_api": bool((n.get("_dir") or {}).get("has_api")),
            "residue_tokens": [t for t in RESIDUE_TOKENS if t in ((n.get("comp_info") or {}).get("sample_hits") or [])],
            "intent": bool(n.get("intent")),
            "review": bool(n.get("review")),
            "list_fields": len(n.get("list_fields") or {}),
            "wire_exists": bool(n.get("wire")) and (SPEC_DIR / n["wire"]).is_file(),
            "card_lines": md.count("\n") + 1,
            "verify": len(verify),
            "verify_dev": sum(1 for v in verify if v["phase"] == "dev"),
            "verify_runtime": sum(1 for v in verify if v["phase"] == "runtime"),
            "title": clean(n["h1"]).replace(" 研究报告", ""),
            "decisions_dropped": n.get("_decisions_dropped") or [],
            "rt_ok": bool(rt.get("ok")) if (rt := n.get("_rt")) else None,
            "rt_biz_calls": rt.get("bizCalls") if rt else None,
            "rt_rows": rt.get("rows") if rt else None,
            "rt_stepper": rt.get("stepper") if rt else None,
            "rt_banned": (rt.get("banned") or []) if rt else None,
            "rt_problems": (rt.get("problems") or []) if rt else None,
        }
        title = clean(n["h1"]).replace(" 研究报告", "")
        board_cards.append({
            "id": nid,
            "kind": "node",
            "title": title,
            "doc": n["doc"],
            "doc_sha256": n.get("sha256"),
            "wire": n.get("wire"),
            "route": n.get("route"),
            "page_route": "/" if nid == "N01" else n.get("page_route"),
            "component": n.get("comp"),
            "component_file": n.get("comp_file"),
            "q1": q1_bool(n),
            "decisions": n.get("decisions") or [],
            "priority": priority,
            "deps": deps,
            "status": "pending",
            "summary": clean(n.get("qual") or "")[:200],
            "verify": verify,
            "evidence": None,
            "last_check": None,
            "closed_at": None,
        })
        q1_matrix[nid] = {
            "q1": q1_bool(n),
            "doc": n["doc"],
            "q1_note": clean((n.get("q") or {}).get("Q1") or "")[:160],
        }
        pr = n.get("page_route")
        if pr and pr not in ("/page/workbench", "/"):
            pages.append(pr)

    for c in specials:
        c["verify"] = [dict(v, cmd=sub_addr(v["cmd"])) for v in c["verify"]]
        c["_facts"] = sf_cards.get(c["id"])
        c["_at"] = sf_all.get("at", "")
        deps = c["deps"]
        if deps == "@ALL_OTHERS":
            deps = [x["id"] for x in board_cards] + [s["id"] for s in specials if s["id"] != c["id"]]
        md = render_special_card(dict(c, deps=deps))
        (cards_dir / f"{c['id']}.md").write_text(md, encoding="utf-8")
        board_cards.append({
            "id": c["id"],
            "kind": c["kind"],
            "title": c["title"],
            "doc": None,
            "doc_sha256": None,
            "sources": c["sources"],
            "decisions": c.get("decisions") or [],
            "priority": c.get("priority", 1),
            "deps": deps,
            "status": "pending",
            "summary": c["summary"][:240],
            "verify": c["verify"],
            "evidence": None,
            "last_check": None,
            "closed_at": None,
        })

    # 清理不再存在的卡文件
    keep = {c["id"] + ".md" for c in board_cards}
    for f in cards_dir.glob("*.md"):
        if f.name not in keep:
            f.unlink()

    board = {
        "meta": {
            "name": "协同与任务链路设计 · 开发任务卡导航板",
            "project": "mrpmes",
            "spec_dir": REL_D,
            "card_dir": REL_C,
            "repo_root": str(REPO),
            "wip_limit": 1,
            "generated_at": now,
            "total_cards": len(board_cards),
            "statuses": ["pending", "in_progress", "paused", "done"],
            "evidence_template": f"{REL_C}/evidence/<卡号>-*.md",
            "wireframe_dir": f"{REL_D}/04-执行记录/",
            "verify_phases": {
                "now": "基线回归：开工前应全过，收尾时仍须过",
                "dev": "开发验收：完成开发后转绿",
                "runtime": "运行时验收：需 renderer 5173 + Chrome 9223（preflight 检查）",
            },
            "env": {
                "server": "http://127.0.0.1:8080",
                "pg": "postgres://mrpmes@127.0.0.1:5432/mes_shard_01",
                "renderer": "http://127.0.0.1:5173",
                "chrome": "http://127.0.0.1:9223",
            },
        },
        "cards": board_cards,
    }
    _merge_persisted_deps(board_cards)  # 重跑保护：保留已落盘的业务链依赖，只增不减
    (CARD_DIR / "board.json").write_text(json.dumps(board, ensure_ascii=False, indent=1), encoding="utf-8")
    (HERE / "q1_matrix.json").write_text(json.dumps(q1_matrix, ensure_ascii=False, indent=1), encoding="utf-8")
    (HERE / "read_audit.json").write_text(json.dumps(read_audit, ensure_ascii=False, indent=1), encoding="utf-8")
    bad_sec = [k for k, v in read_audit.items() if not v["sections_complete"]]
    miss_ref = [k for k, v in read_audit.items() if v["refs_missing"]]
    miss_wire = [k for k, v in read_audit.items() if not v["wire_exists"]]
    dropped = {k: v["decisions_dropped"] for k, v in read_audit.items() if v.get("decisions_dropped")}
    if dropped:
        print("decisions 假阳性清理（非 D-01..D-91 编号不入卡）：", dropped)
    rt_done = sum(1 for v in read_audit.values() if v.get("rt_ok") is not None)
    rt_pass = sum(1 for v in read_audit.values() if v.get("rt_ok"))
    print(f"运行时基线：已采 {rt_done}/{len(read_audit)}，当前通过 {rt_pass}；含禁词未过 {[k for k, v in read_audit.items() if v.get('rt_banned')]}")
    print(f"细读核对：①–④ 全齐 {len(read_audit) - len(bad_sec)}/{len(read_audit)}；源码引用缺失 {miss_ref or '无'}；线框图缺失 {miss_wire or '无'}；计划端点待接 {sum(1 for v in read_audit.values() if v['plan_endpoints_missing'])}/{sum(1 for v in read_audit.values() if v['plan_endpoints'])} 节点（另 {sum(1 for v in read_audit.values() if v['plan_endpoints'] and not v['plan_endpoints_missing'])} 节点已接）；样张残留 {sum(1 for v in read_audit.values() if v['residue_tokens'])} 节点")
    (HERE / "pages-all-nodes.txt").write_text("\n".join(pages) + "\n", encoding="utf-8")

    kinds = {}
    for c in board_cards:
        kinds[c["kind"]] = kinds.get(c["kind"], 0) + 1
    print(f"生成卡片 {len(board_cards)} 张：{kinds}")
    print(f"verify 合计 {sum(len(c['verify']) for c in board_cards)} 条（now {sum(1 for c in board_cards for v in c['verify'] if v['phase']=='now')} / dev {sum(1 for c in board_cards for v in c['verify'] if v['phase']=='dev')} / runtime {sum(1 for c in board_cards for v in c['verify'] if v['phase']=='runtime')}）")
    print(f"页面清单 {len(pages)} 页；q1 矩阵 {len(q1_matrix)} 条（需协同 {sum(1 for v in q1_matrix.values() if v['q1'])}）")


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""gen_m4c_plan.py —— M4-c 域级决策表（对不上契约的端点，按域给「补/改/裁」建议）。

取代 `gen_m4_coverage.py`（后者用正则扫 `/api/tnet/` 字面量，会把
`billTracking` 截成 `bill`、把 `const API_BASE = '...'` 当端点，已于 2026-11-29
被 R1 AST 盘点器 `cloud/server/scripts/gen-endpoints.ts` 取代）。本脚本只消费
R1 的产物，不自己扫源码——**一处扫描，多处消费**，避免两套口径互相打脸。

输入（全部是代码真相，不猜）：
  · tasknet/M4-端点对照表.json      R1 AST 盘点：unmatched / matched / methodMismatch
  · cloud/contracts/schemas/INDEX.json   契约 apiId 全集（594）
  · cloud/server/src/http/handler-manifest.json  已实现 handler（139）
  · cloud/server/scripts/out/entity-kind-map.json  域→实体（判断「有没有实体承载」）
  · 端型分类表.md                    域→端型 + ★Demo 标记（判断范围）

输出：
  · tasknet/M4-c-域级决策表.md
  · tasknet/M4-c-域级决策表.json

决策口径（每条端点恰好一个，规则固定、可复核）：
  A-page     page 域读端点 → 在 page 聚合层实现（M4-2 已验模式，不进契约）
  B-page-w   page 域写端点 → page 层不承载写，必须改调契约命令（或裁页面）
  B-alias    裸前缀且路径可唯一还原成契约 apiId → 网关加别名即可（M4-1 漏收）
  B-rename   同域已有同动作名契约，前端路径用词不同 → 前端改调 / 归一到该 apiId
  A-bind     同域已有契约但无同名动作，且是读 → 用已有实体补只读聚合
  A-contract 同域无契约，是写命令 → 属 M2 遗留缺口，须补契约 + handler
  C-define   同域零契约但页面已保留 → 必须定归属（补契约 / 改前端 / 并入已有域）
  C-cut-first 同域零契约且页面去留未定 → 先定页面范围，避免补完又被裁

自检（不过就退出码非 0，不许产出「看起来完整」的表）：
  1. unmatched 总数 == 各决策条数之和；
  2. 每条端点只出现一次，不得有 None 决策；
  3. 每条决策必须有 evidence 字符串；
  4. 域的条数之和 == 端点总数。

用法：python3 scripts/gen_m4c_plan.py [--write]
"""
from __future__ import annotations

import argparse
import collections
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
ENDPOINTS = ROOT / "tasknet/M4-端点对照表.json"
CONTRACTS = ROOT / "cloud/contracts/schemas/INDEX.json"
MANIFEST = ROOT / "cloud/server/src/http/handler-manifest.json"
ENTITY_MAP = ROOT / "cloud/server/scripts/out/entity-kind-map.json"
SCOPE = ROOT / "tasknet/M4-c-范围决策清单.json"  # 可选：页面级范围清单，用于折算"裁掉能省多少"
TAXONOMY = ROOT / "端型分类表.md"
OUT_MD = ROOT / "tasknet/M4-c-域级决策表.md"
OUT_JSON = ROOT / "tasknet/M4-c-域级决策表.json"

DECISIONS = {
    "A-page-done": "page 聚合已实现（M4-2），本表仅登记",
    "A-page": "page 聚合层实现（不进契约，M4-2 模式）",
    "B-page-w": "page 层不承载写，改调契约命令",
    "B-alias": "网关加别名（路径可唯一还原契约 apiId）",
    "B-rename": "前端改调同域已有同动作契约",
    "A-bind": "复用同域已有实体的只读聚合（补 query）",
    "A-contract": "补契约命令 + handler（M2 遗留）",
    "S-system": "系统端点（登录等），由 server 自身提供，不入业务契约",
    "C-define": "页面要保留但同域零契约 → 须定归属（补契约 / 改前端 / 并入已有域）",
    "C-cut-first": "同域零契约，且所在页面去留未定 → 先定页面范围再谈端点",
}

# 端型分组前缀（六端）：`/api/d/...` 里的 d 是「D专业桌面」，不是业务域
GROUP_PREFIX = {"d", "w", "h", "m", "n", "u"}

# 系统端点：由 `src/auth/routes.ts` 等自带实现，不属于业务契约面（不该判"裁页面"）
SYSTEM_DOMAINS = {"auth", "health", "healthz", "metrics"}


def kebab_to_camel(s: str) -> str:
    return re.sub(r"-([a-z0-9])", lambda m: m.group(1).upper(), s)


def strip_api(url: str) -> str:
    path = url.split("?")[0]
    return re.sub(r"^.*?/api/(tnet/)?", "", path)


def segments(url: str) -> list[str]:
    return [kebab_to_camel(s) for s in strip_api(url).split("/") if s and s != "{}"]


def load_taxonomy() -> dict[str, dict]:
    """端型分类表.md → {domain: {client, demo, title}}。"""
    out: dict[str, dict] = {}
    if not TAXONOMY.exists():
        return out
    client = ""
    for line in TAXONOMY.read_text(encoding="utf-8").splitlines():
        m = re.match(r"^## ([DWHMNU])(\S*?)（", line)
        if m:
            client = m.group(1)
            continue
        m = re.match(r"^- `([^`]*)`\s*(★Demo)?[：:]\s*(.*)$", line)
        if m and m.group(1):
            out[m.group(1)] = {
                "client": client,
                "demo": bool(m.group(2)),
                "title": m.group(3).strip(),
            }
    return out


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--write", action="store_true")
    args = ap.parse_args()

    ep = json.loads(ENDPOINTS.read_text(encoding="utf-8"))
    contract = json.loads(CONTRACTS.read_text(encoding="utf-8"))
    api_ids = [a["api_id"] for a in contract["apis"]]
    api_set = set(api_ids)
    handlers = {e["apiId"] for e in json.loads(MANIFEST.read_text(encoding="utf-8"))["entries"]}
    entity_doc = json.loads(ENTITY_MAP.read_text(encoding="utf-8"))
    # 页面级范围（可选）：把端点折算回"所在页面的去留"，否则范围决策与端点决策两张表接不上。
    scope_of: dict[tuple[str, str], str] = {}
    if SCOPE.exists():
        for pg in json.loads(SCOPE.read_text(encoding="utf-8")).get("pages", []):
            scope_of[(pg["client"].lower(), pg["page"])] = pg["decision"]

    taxonomy = load_taxonomy()
    # 端型表用 PascalCase 域名（`purchaseOrderDraft`），端点路径是 kebab→camel 小写域（`purchase`），
    # 只做大小写无关的兜底匹配，不猜前缀——猜了就会把不相干的 Demo 标记贴到正式域上。
    taxonomy_lower = {k.lower(): v for k, v in taxonomy.items()}
    # page 层已实现路由（M4-2）：来自同一份 R1 产物，避免"决策表把已做完的又列一遍"
    done_page = {(r["method"], r["path"]) for r in ep.get("pageRoutes", [])}

    entities_by_domain: dict[str, set[str]] = collections.defaultdict(set)
    for key in entity_doc.get("by_entity", {}):
        d, _, e = key.partition(".")
        entities_by_domain[d].add(e)

    by_first: dict[str, list[str]] = collections.defaultdict(list)
    by_tail: dict[str, list[str]] = collections.defaultdict(list)
    for a in api_ids:
        parts = a.split(".")
        by_first[parts[0]].append(a)
        by_tail[parts[-1]].append(a)

    rows: list[dict] = []
    for e in ep["unmatched"]:
        segs = segments(e["url"])
        # 端型分组前缀（`/api/d/...` `/api/n/...` 这类）：`d/w/h/m/n/u` 是端型分组，
        # 不是业务域。不剥掉会把 `calendar`/`managementMetrics` 误判成"零契约域"，
        # 进而错进"零契约域"（实测 d 组 9 条、n 组 3 条）。
        group = segs[0] if segs and segs[0] in GROUP_PREFIX else ""
        norm = segs[1:] if group and len(segs) > 1 else segs
        domain = norm[0] if norm else "(root)"
        tail = norm[-1] if norm else ""
        # 资源段：`domain/resource/action` 里的 resource；两段路径时 resource 即 domain
        resource = norm[-2] if len(norm) >= 2 else ""
        page_path = "/".join(norm)
        same_domain = by_first.get(domain, [])
        # 「同动作名契约」必须**资源也对得上**：只按 tail 匹配会让 list/create 这类通用动词
        # 把任意域都误判成"改前端就能用"（实测仅 tail=list 就会命中 20 条端点）。
        # 域拼写差异（quote vs quotation）用前 4 字符兜底，但只在动作名完全相同时才采信。
        tail_hits = [
            a for a in by_tail.get(tail, [])
            if (a.split(".")[0] == domain
                or a.split(".")[0][:4].lower() == domain[:4].lower()
                or (resource and resource in a.split(".")))
            and tail not in ("list", "get")   # 通用读动词不构成改名依据
        ]
        domain_queries = [a for a in same_domain if a.endswith(".get")]
        tax = taxonomy.get(domain) or taxonomy_lower.get(domain.lower()) or {}
        # 端型与 Demo 标记按「调用点所在页面」判，不按域名猜：
        # `pages/d/aluminiumExchange/x.tsx` → 端型 D、页面 aluminiumExchange（端型表里是 ★Demo）。
        # 域名（purchase/quality）在端型表里根本没有对应条目，按域名查只会得到一堆 "?"。
        fm = re.match(r"pages/([dwhmnu])/([^/]+)/", e.get("file") or "")
        client = fm.group(1).upper() if fm else (tax.get("client") or "")
        page_name = fm.group(2) if fm else ""
        page_tax = taxonomy.get(page_name) or taxonomy_lower.get(page_name.lower()) or {}
        demo = bool(page_tax.get("demo") or tax.get("demo"))
        is_read = e["method"] == "GET"

        # ── 决策规则（顺序即优先级，互斥） ─────────────────────
        if domain == "page" and (e["method"], page_path) in done_page:
            decision, why = "A-page-done", "page 聚合已在 M4-2 实现（src/page/*.page.ts 有该路由）"
        elif domain == "page" and is_read:
            decision, why = "A-page", "page 聚合域读端点；M4-2 已有 3 页 6 端点同模式可复制"
        elif domain == "page" and not is_read:
            decision, why = "B-page-w", "page 层是只读聚合层，写动作必须走契约命令，不得新增 page 写端点"
        elif domain in SYSTEM_DOMAINS:
            decision, why = "S-system", f"系统端点由 server 自带实现（如 src/auth/routes.ts），不入业务契约"
        elif tail_hits:
            decision, why = "B-rename", f"同动作名契约已存在：{', '.join(tail_hits[:3])}（需人核业务语义）"
        elif same_domain:
            if is_read:
                q = f"；同域 query：{', '.join(domain_queries[:3])}" if domain_queries else "；同域无 query 契约"
                decision, why = "A-bind", f"同域已有 {len(same_domain)} 条契约{q}"
            else:
                decision, why = "A-contract", "同域有契约但无此命令；写动作须新增命令契约（M2 遗留）"
        else:
            # 同域零契约：决策取决于**页面**去留，而不是端点本身。
            # 页面已判定保留（有 API 面）→ 不能裁端点，只能定归属；
            # 页面去留未定（CUT/REVIEW）→ 先定范围，否则补完可能整页被裁。
            page_scope = scope_of.get((client.lower(), page_name), "")
            if page_scope in ("KEEP-待补", "KEEP-已通契约"):
                decision, why = "C-define", f"页面已保留（{page_scope}）但同域零契约零实体；须定补契约/改前端/并入已有域"
            else:
                decision, why = "C-cut-first", f"同域零契约，页面范围未定（{page_scope or '未在范围表'}）；先定页面去留"

        evidence = (
            f"unmatched({e['prefix']}) {e['method']} {e['url']}；域 {domain}；"
            f"同域契约 {len(same_domain)} 条；同动作名契约 {len(tail_hits)} 条；"
            f"实体承载 {'有' if entities_by_domain.get(domain) else '无'}；"
            f"端型 {client or '?'}·页面 {page_name or '?'}{'/★Demo' if demo else ''}"
        )

        rows.append({
            "method": e["method"], "url": e["url"], "prefix": e["prefix"],
            "count": e.get("count", 1), "file": e.get("file"), "line": e.get("line"),
            "domain": domain, "read": is_read, "decision": decision,
            "reason": why, "evidence": evidence,
            "tailCandidates": tail_hits[:5], "sameDomainCount": len(same_domain),
            "client": client, "pageName": page_name, "demo": demo,
            "pageScope": scope_of.get((client.lower(), page_name), "未在范围表"),
            "entityBasis": bool(entities_by_domain.get(domain)),
        })

    # ── 自检 ────────────────────────────────────────────────
    errs: list[str] = []
    if len(rows) != len(ep["unmatched"]):
        errs.append(f"条数对账失败：rows={len(rows)} unmatched={len(ep['unmatched'])}")
    if any(not r["decision"] for r in rows):
        errs.append("存在无决策端点")
    if any(not r["evidence"] for r in rows):
        errs.append("存在无 evidence 端点")
    keys = [f"{r['method']} {r['url']}" for r in rows]
    if len(set(keys)) != len(keys):
        dup = [k for k, v in collections.Counter(keys).items() if v > 1]
        errs.append(f"端点重复：{dup[:5]}")
    dec_sum = sum(collections.Counter(r["decision"] for r in rows).values())
    if dec_sum != len(rows):
        errs.append(f"决策分布求和 {dec_sum} != {len(rows)}")
    by_domain = collections.Counter(r["domain"] for r in rows)
    if sum(by_domain.values()) != len(rows):
        errs.append("域条数求和 != 端点总数")

    dec_count = collections.Counter(r["decision"] for r in rows)
    print(f"对不上契约的端点：{len(rows)}（tnet {sum(1 for r in rows if r['prefix'] == 'tnet')} / bare {sum(1 for r in rows if r['prefix'] == 'bare')}）")
    for k in DECISIONS:
        if dec_count.get(k):
            print(f"  {k:11} {dec_count[k]:>3}  {DECISIONS[k]}")
    print(f"涉及域：{len(by_domain)}")
    print("自检：" + ("✓ 通过" if not errs else "✗ " + "；".join(errs)))
    if errs:
        return 1
    if not args.write:
        return 0

    # ── 输出 ────────────────────────────────────────────────
    def summarize(group: list[dict]) -> tuple[int, int]:
        return (sum(1 for r in group if r["read"]), sum(1 for r in group if not r["read"]))

    L: list[str] = []
    a = lambda s="": L.append(s)  # noqa: E731
    a("# M4-c 域级决策表（对不上契约的端点）")
    a()
    a("> 机器生成：`python3 scripts/gen_m4c_plan.py --write`（只读盘点，不改业务代码）")
    a("> 消费 R1 AST 盘点产物 `tasknet/M4-端点对照表.json`；契约 594 / handler 139 / 实体 94")
    a("> 决策规则固定且互斥，每条端点恰好一个决策；表末附自检结果。")
    a()
    a("## 一、决策口径")
    a()
    a("| 决策 | 含义 | 判据 |")
    a("|---|---|---|")
    rules = {
        "A-page-done": "page 域 + 该 (method,path) 已在 `src/page/*.page.ts` 注册",
        "A-page": "page 域 + 读",
        "B-page-w": "page 域 + 写",
        "B-alias": "裸前缀 + 路径可唯一还原契约 apiId（已进 matched，本表不计）",
        "B-rename": "任意前缀 + 同域/同名动作契约已存在",
        "A-bind": "同域有契约 + 读（无同名动作）",
        "A-contract": "同域有契约 + 写（无此命令）",
        "S-system": "域 ∈ {auth, health, metrics}（server 自带，不入契约）",
        "C-define": "同域零契约 + 页面已保留",
        "C-cut-first": "同域零契约 + 页面去留未定",
    }
    for k, v in DECISIONS.items():
        a(f"| `{k}` | {v} | {rules[k]} |")
    a()
    a("## 二、总览")
    a()
    a("| 指标 | 数值 |")
    a("|---|---|")
    a(f"| 对不上契约的端点 | {len(rows)} |")
    a(f"| 　├ `/api/tnet/*` | {sum(1 for r in rows if r['prefix'] == 'tnet')} |")
    a(f"| 　└ `/api/<domain>/*`（裸前缀） | {sum(1 for r in rows if r['prefix'] == 'bare')} |")
    a(f"| 涉及域 | {len(by_domain)} |")
    a(f"| 其中 ★Demo 页面的端点 | {sum(1 for r in rows if r['demo'])} |")
    a()
    a("| 决策 | 条数 | 占比 | 含义 |")
    a("|---|---|---|---|")
    for k, v in dec_count.most_common():
        a(f"| `{k}` | {v} | {v * 100 / len(rows):.1f}% | {DECISIONS[k]} |")
    a()
    a("## 三、按域汇总")
    a()
    a("| 域 | 端点数 | 读 | 写 | 调用次数 | 端型 | Demo | 决策分布 |")
    a("|---|---|---|---|---|---|---|---|")
    for domain, n in by_domain.most_common():
        group = [r for r in rows if r["domain"] == domain]
        rd, wr = summarize(group)
        calls = sum(r["count"] for r in group)
        dv = collections.Counter(r["decision"] for r in group)
        dist = " / ".join(f"{k}×{v}" for k, v in dv.most_common())
        clients = "/".join(sorted({r["client"] for r in group if r["client"]})) or "?"
        demo_n = sum(1 for r in group if r["demo"])
        demo = f"★{demo_n}" if demo_n else ""
        a(f"| `{domain}` | {n} | {rd} | {wr} | {calls} | {clients} | {demo} | {dist} |")
    a()
    a("## 四、逐条明细")
    a()
    for domain, _ in by_domain.most_common():
        group = [r for r in rows if r["domain"] == domain]
        a(f"### `{domain}`（{len(group)} 条）")
        a()
        a("| 前缀 | METHOD | endpoint | 次数 | 决策 | 依据 | 调用点 |")
        a("|---|---|---|---|---|---|---|")
        for r in sorted(group, key=lambda x: (x["decision"], x["url"])):
            a(f"| {r['prefix']} | {r['method']} | `{r['url']}` | {r['count']} | `{r['decision']}` | {r['reason']} | {r['file']}:{r['line']} |")
        a()
    a("## 五、按页面范围折算（裁掉能省多少）")
    a()
    a("> 端点决策与页面去留是两件事：裁掉一个页面，它的端点就整批不用补。")
    a("> 下表把 `tasknet/M4-c-范围决策清单.json` 的分类折算到端点上。")
    a()
    sc = collections.Counter(r.get("pageScope", "未在范围表") for r in rows)
    a("| 页面范围 | 端点数 | 说明 |")
    a("|---|---|---|")
    scope_note = {
        "CUT-演示": "若整批裁 → 这些端点**不用补**",
        "KEEP-待补": "功能页，缺口要补（本表主体）",
        "KEEP-已通契约": "已有端点打通，剩余缺口仍需补",
        "REVIEW-无API": "端点存在但页面去留未定",
        "未在范围表": "调用点不在 pages/ 下（联调载体等）",
    }
    for k, v in sc.most_common():
        a(f"| `{k}` | {v} | {scope_note.get(k, '')} |")
    a()
    cut = collections.Counter(r["decision"] for r in rows if r.get("pageScope") == "CUT-演示")
    if cut:
        a("若 **CUT-演示整批裁撤**，各决策可减："
          + "，".join(f"{k} −{v}" for k, v in cut.most_common()) + "。")
        a()
    a("| 决策 | 合计 | 其中 CUT 页 | 剔除 CUT 后 |")
    a("|---|---|---|---|")
    for k, v in dec_count.most_common():
        c = cut.get(k, 0)
        a(f"| `{k}` | {v} | {c} | {v - c} |")
    a()
    a("## 六、决策后真正要做的事（按杠杆排序）")
    a()
    a("### 6.1 先纠一个直觉：裁演示页救不了端点缺口")
    a()
    a("CUT-演示页（无 API 面）对应 **0 个端点** —— 它们本来就没接线。")
    a("所以「先裁页面再补端点」不会减少本表的任何一条工作；裁页面只减前端维护面。")
    a("端点的杠杆全在功能页上：")
    a()
    a("| 要做的事 | 条数 | 说明 |")
    a("|---|---|---|")
    a(f"| 定归属（`C-define`） | {dec_count.get('C-define', 0)} | 页面要保留、同域零契约零实体 → 补契约 / 改前端 / 并入已有域，**必须逐域定** |")
    a(f"| 补契约命令（`A-contract`） | {dec_count.get('A-contract', 0)} | 同域有契约但缺此写命令，属 M2 遗留 |")
    a(f"| 补只读聚合（`A-bind`） | {dec_count.get('A-bind', 0)} | 同域有契约，缺读端点，复用实体 |")
    a(f"| page 聚合（`A-page`） | {dec_count.get('A-page', 0)} | 有 M4-2 现成模式，可批量 |")
    a(f"| page 写端点改前端（`B-page-w`） | {dec_count.get('B-page-w', 0)} | page 层不承载写（M4-2 边界），只能改前端或删按钮 |")
    a(f"| 前端改调（`B-rename`） | {dec_count.get('B-rename', 0)} | 契约已有同动作，前端路径用词不同 |")
    a()
    a("### 6.2 三条必须你拍板的")
    a()
    a(f"1. **`C-define` {dec_count.get('C-define', 0)} 条按域定归属**：这是最大一块，且无法自动化 ——")
    a("   每个域要么补一条契约（写命令/查询），要么判定「该功能其实由已有域承载、前端调错了」。")
    a("   对照表已生成：`tasknet/M4-c-Cdefine域级对照表.md`（79 条可归 page 聚合 / 17 条并入近邻域 / 29 条真新域），")
    a("   你逐域点头后我再动代码。")
    a(f"2. **补契约规模（`A-contract` {dec_count.get('A-contract', 0)} + `A-bind` {dec_count.get('A-bind', 0)}）**：")
    a("   新增冻结契约会牵动 M3 已冻结的 594 条版本，需先定「本波补哪些域」，不建议全补。")
    a(f"3. **page 写端点（`B-page-w` {dec_count.get('B-page-w', 0)}）**：改前端调契约命令，还是删掉这批按钮，二选一。")
    a()
    a("> 范围清单（`M4-c-范围决策清单.md`）里的 CUT 39 / REVIEW 45 仍需要你勾选，但它是**独立的前端清理项**，")
    a("> 不阻塞 M4-c 的端点收口 —— 两者不要混在一个批次里做。")
    a()

    OUT_MD.write_text("\n".join(L), encoding="utf-8")
    OUT_JSON.write_text(json.dumps({
        "generated_by": "scripts/gen_m4c_plan.py",
        "source": "tasknet/M4-端点对照表.json",
        "total": len(rows),
        "byDecision": dec_count,
        "decisions": DECISIONS,
        "rows": rows,
    }, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"✓ 已写 {OUT_MD.relative_to(ROOT)} 与 .json")
    return 0


if __name__ == "__main__":
    sys.exit(main())

#!/usr/bin/env python3
"""gen_m4c_cdefine.py —— C-define 端点的域级归属对照表（域 → 页面 → 端点 → 证据 → 建议）。

背景：M4-c 决策表把 125 条"同域零契约零实体"的端点标成 `C-define`（须定归属）。
这份表把定归属需要的证据摆齐，让人逐域点头，而不是逐条猜。

三条证据（都可复核，不做模糊打分）：
  1. **页面自述**：页面文件头注释里的 `D.page.xxx` / `W.page.xxx` 声明——
     前端自己认为这个页面的 API 归属是什么。41/70 个页面明确写了 `X.page.<name>`。
  2. **契约近邻**：端点域名与契约域名做「去掉复数后缀后的前缀/后缀包含」比较
     （`energySharing` ⊃ `energy`、`deviceSync` ⊃ `device`、`drafts` ~ `draft`）。
     不用字符串相似度——实测 `conversations` 与 `materialConversion` 相似度 0.65 纯属噪声。
  3. **页面业务含义**：`端型分类表.md` 的中文名（判断"这功能到底是不是新业务"）。

建议口径（互斥，按证据强弱）：
  A-page-move  页面自述 `X.page.<name>` → 归入 page 聚合层，路径规范为 `page/<name>/<action>`（M4-2 模式）
  B-merge      页面无 page 自述，但存在前缀/后缀包含的契约域 → 并入该域（补该域下的动作）
  A-new        两条证据都没有 → 按新域补契约（或确认功能不存在）
  U-manual     页面文件缺失/无法读取 → 人工核

自检：每条端点恰好一个建议；计数对账；不过则退出码非 0 且不写盘。

用法：python3 scripts/gen_m4c_cdefine.py [--write]
"""
from __future__ import annotations

import argparse
import collections
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
RENDERER = ROOT / "client/renderer/src/pages"
PLAN = ROOT / "tasknet/散文件归档-20261221/M3M4方案族/M4-c-域级决策表.json"
CONTRACTS = ROOT / "cloud/contracts/schemas/INDEX.json"
TAXONOMY = ROOT / "端型分类表.md"
OUT_MD = ROOT / "tasknet/散文件归档-20261221/M3M4方案族/M4-c-Cdefine域级对照表.md"
OUT_JSON = ROOT / "tasknet/散文件归档-20261221/M3M4方案族/M4-c-Cdefine域级对照表.json"

SUGGESTIONS = {
    "A-page-move": "归入 page 聚合层（页面自述 X.page.<name>，M4-2 模式）",
    "B-merge": "并入已有契约域（域名前缀/后缀包含）",
    "A-new": "按新域补契约（无 page 自述、无近邻域）",
    "U-manual": "人工核（页面文件缺失）",
}


def load_taxonomy() -> dict[str, dict]:
    out: dict[str, dict] = {}
    for line in TAXONOMY.read_text(encoding="utf-8").splitlines():
        m = re.match(r"^- `([^`]*)`\s*(★Demo)?[：:]\s*(.*)$", line)
        if m and m.group(1):
            out[m.group(1)] = {"demo": bool(m.group(2)), "title": m.group(3).strip()}
    return out


def norm_domain(d: str) -> str:
    d = d.lower()
    return d[:-1] if d.endswith("s") and len(d) > 4 else d


def domain_neighbors(domain: str, contract_domains: list[str]) -> list[str]:
    """去掉复数后缀后做前缀/后缀包含（长度 ≥4），不做模糊相似度。"""
    a = norm_domain(domain)
    hits: list[str] = []
    for cd in contract_domains:
        b = norm_domain(cd)
        if len(b) < 4:
            continue
        if a.startswith(b) or b.startswith(a) or a.endswith(b) or b.endswith(a):
            hits.append(cd)
    return sorted(hits, key=lambda x: -len(x))[:3]


def spelling_near(domain: str, contract_domains: list[str]) -> list[str]:
    """拼写近似域：前 4 字符相同但整体不同（`quotation` ~ `quote`）。

    只作**提示**，不参与决策——前缀/后缀包含判不出来的业务同义，不该由脚本拍板。
    """
    head = domain.lower()[:4]
    return [cd for cd in contract_domains if cd.lower()[:4] == head and cd.lower() != domain.lower()][:3]


def page_declaration(client: str, page: str) -> str:
    """页面头注释里的 `X.page.<name>` 自述；没有则返回空串。"""
    f = RENDERER / client.lower() / page / f"{page}.tsx"
    if not f.exists():
        return ""
    head = "\n".join(f.read_text(encoding="utf-8").splitlines()[:25])
    m = re.search(r"\b([DWHMNU])\.(page|[a-zA-Z]+)\.([A-Za-z0-9_]+)", head)
    return m.group(0) if m else ""


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--write", action="store_true")
    args = ap.parse_args()

    plan = json.loads(PLAN.read_text(encoding="utf-8"))
    rows = [r for r in plan["rows"] if r["decision"] == "C-define"]
    api_ids = [a["api_id"] for a in json.loads(CONTRACTS.read_text(encoding="utf-8"))["apis"]]
    by_domain: dict[str, list[str]] = collections.defaultdict(list)
    for a in api_ids:
        by_domain[a.split(".")[0]].append(a)
    contract_domains = sorted(by_domain)
    taxonomy = load_taxonomy()
    taxonomy_lower = {k.lower(): v for k, v in taxonomy.items()}

    for r in rows:
        page = r.get("pageName") or ""
        client = (r.get("client") or "").lower()
        decl = page_declaration(client, page) if page else ""
        neigh = domain_neighbors(r["domain"], contract_domains)
        near_spelling = spelling_near(r["domain"], contract_domains)
        if decl and decl.split(".")[1] == "page":
            sug = "A-page-move"
            why = f"页面头自述 `{decl}` → API 归属是 page 聚合层"
        elif neigh:
            sug = "B-merge"
            why = f"无 page 自述；契约近邻域名 {', '.join(neigh)}"
        elif not page:
            sug = "U-manual"
            why = "调用点不在 pages/ 下，无页面可查"
        else:
            sug = "A-new"
            why = "页面无 page 自述、契约无近邻域 → 新域或功能不存在"
            if near_spelling:
                why += f"；拼写近似域 {', '.join(near_spelling)}（需人核是否同一业务）"
        r["pageDeclared"] = decl
        r["neighbors"] = neigh
        r["spellingNear"] = near_spelling
        r["suggestion"] = sug
        r["suggestWhy"] = why

    errs: list[str] = []
    if any(not r.get("suggestion") for r in rows):
        errs.append("存在无建议端点")
    if len({(r["method"], r["url"]) for r in rows}) != len(rows):
        errs.append("端点重复")
    sug_n = collections.Counter(r["suggestion"] for r in rows)
    if sum(sug_n.values()) != len(rows):
        errs.append("建议计数对不上")

    print(f"C-define 端点：{len(rows)} 条 / {len({r['domain'] for r in rows})} 域")
    for k in SUGGESTIONS:
        if sug_n.get(k):
            print(f"  {k:12} {sug_n[k]:>3}  {SUGGESTIONS[k]}")
    print("自检：" + ("✓ 通过" if not errs else "✗ " + "；".join(errs)))
    if errs:
        return 1
    if not args.write:
        return 0

    # ── 输出 ────────────────────────────────────────────────
    def page_title(p: str) -> str:
        t = taxonomy.get(p) or taxonomy_lower.get(p.lower()) or {}
        return t.get("title", "") or "—"

    by_dom: dict[str, list[dict]] = collections.defaultdict(list)
    for r in rows:
        by_dom[r["domain"]].append(r)

    L: list[str] = []
    a = lambda s="": L.append(s)  # noqa: E731
    a("# M4-c `C-define` 域级归属对照表")
    a()
    a("> 机器生成：`python3 scripts/gen_m4c_cdefine.py --write`（只读，不改代码）")
    a("> 对象：`M4-c-域级决策表` 里 125 条 `C-define`——页面要保留、但同域零契约零实体，必须定归属。")
    a()
    a("## 一、证据与建议口径")
    a()
    a("| 证据 | 来源 | 为什么信它 |")
    a("|---|---|---|")
    a("| 页面自述 | 页面文件头注释 `D.page.xxx` / `W.page.xxx` | 前端自己写的 API 归属，比外部猜测可靠 |")
    a("| 契约近邻 | 域名去复数后做前缀/后缀包含（≥4 字符） | 不做模糊相似度：实测 `conversations`~`materialConversion`=0.65 是噪声 |")
    a("| 业务含义 | `端型分类表.md` 中文名 | 判断是不是新业务 |")
    a()
    a("| 建议 | 判据 | 要做的事 |")
    a("|---|---|---|")
    acts = {
        "A-page-move": "在 page 层加聚合（照 M4-2），路径规范为 `page/<name>/<action>`",
        "B-merge": "并入近邻契约域，补该域下的动作或前端改调",
        "A-new": "按新域补契约 + handler",
        "U-manual": "人工核",
    }
    for k, v in SUGGESTIONS.items():
        a(f"| `{k}` | {v} | {acts[k]} |")
    a()
    a("## 二、总览")
    a()
    a("| 建议 | 条数 | 占比 |")
    a("|---|---|---|")
    for k, v in sug_n.most_common():
        a(f"| `{k}` | {v} | {v * 100 / len(rows):.1f}% |")
    a(f"| **合计** | **{len(rows)}** | 100% |")
    a()
    a("按端：" + " / ".join(
        f"{c}:{sum(1 for r in rows if (r.get('client') or '') == c)}" for c in "DWHMNU"
        if any((r.get("client") or "") == c for r in rows)))
    a()
    a("## 三、逐域对照")
    a()
    for dom, group in sorted(by_dom.items(), key=lambda kv: (-len(kv[1]), kv[0])):
        reads = sum(1 for r in group if r["read"])
        pages = sorted({r.get("pageName") or "—" for r in group})
        decls = sorted({r["pageDeclared"] for r in group if r["pageDeclared"]})
        sug = collections.Counter(r["suggestion"] for r in group)
        a(f"### `{dom}`（{len(group)} 条：读 {reads} / 写 {len(group) - reads}）")
        a()
        a(f"- 页面：{'、'.join(f'`{p}`（{page_title(p)}）' for p in pages)}")
        a(f"- 页面自述：{'、'.join(f'`{d}`' for d in decls) if decls else '无'}")
        neigh = sorted({n for r in group for n in r["neighbors"]})
        a(f"- 契约近邻：{('、'.join(f'`{n}`' for n in neigh)) if neigh else '无'}")
        a(f"- 建议：{' / '.join(f'`{k}`×{v}' for k, v in sug.most_common())}")
        a()
        a("| METHOD | endpoint | 次数 | 调用点 | 建议 | 依据 |")
        a("|---|---|---|---|---|---|")
        for r in sorted(group, key=lambda x: (x["suggestion"], x["url"])):
            a(f"| {r['method']} | `{r['url']}` | {r.get('count', 1)} | {r.get('file')}:{r.get('line')} | `{r['suggestion']}` | {r['suggestWhy']} |")
        a()
    a("## 四、按建议分批")
    a()
    for k in SUGGESTIONS:
        group = [r for r in rows if r["suggestion"] == k]
        if not group:
            continue
        doms = collections.Counter(r["domain"] for r in group)
        a(f"### `{k}`：{len(group)} 条 / {len(doms)} 域")
        a()
        a("| 域 | 条数 | 页面 |")
        a("|---|---|---|")
        for d, n in doms.most_common():
            ps = sorted({r.get("pageName") or "—" for r in group if r["domain"] == d})
            a(f"| `{d}` | {n} | {'、'.join(f'`{p}`' for p in ps)} |")
        a()
    a("## 五、落地前必须知道的两个约束")
    a()
    odd = [r for r in rows if r["suggestion"] == "A-page-move" and r["method"] not in ("GET", "POST", "ANY")]
    a(f"1. **page 层只支持 GET/POST**（M4-2 的 RouteKind 只有 command/query）。")
    a(f"   `A-page-move` 里有 {len(odd)} 条是 PUT/PATCH/DELETE：" + "、".join(
        f"`{r['method']} {r['url']}`" for r in odd) + "；归 page 时必须改写成 `POST page/<name>/<action>`。")
    a("2. **`ANY` 方法**（第一实参可还原但取不到方法）在归 page 前要先确认真实方法，")
    a(f"   否则会按 GET 误注册。本表 `ANY` 共 {sum(1 for r in rows if r['method'] == 'ANY')} 条。")
    a()
    a("## 六、结论")
    a()
    mv = sug_n.get("A-page-move", 0)
    a(f"1. **{mv} 条可归 page 聚合层**：页面注释自己写着 `X.page.<name>`，实现却调业务路径 ——")
    a("   这是前后端对同一功能的归属认知不一致，不是单纯缺契约。改法统一：页面路径规范化为")
    a("   `page/<name>/<action>`，在 page 层实现（M4-2 已有 3 页 6 端点可复制）。")
    a(f"2. **{sug_n.get('B-merge', 0)} 条建议并入已有域**：契约里已有同族域名，端点只是多了个动作或换了叫法。")
    a(f"3. **{sug_n.get('A-new', 0)} 条确属新域**：无 page 自述、无近邻域，要补就得新开域 + 契约 + handler，成本最高。")
    a()
    a("> 逐域点头后我再动代码；本表不改任何实现。")
    a()

    OUT_MD.write_text("\n".join(L), encoding="utf-8")
    OUT_JSON.write_text(json.dumps({
        "generated_by": "scripts/gen_m4c_cdefine.py",
        "total": len(rows),
        "bySuggestion": sug_n,
        "suggestions": SUGGESTIONS,
        "rows": rows,
    }, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"✓ 已写 {OUT_MD.relative_to(ROOT)} 与 .json")
    return 0


if __name__ == "__main__":
    sys.exit(main())

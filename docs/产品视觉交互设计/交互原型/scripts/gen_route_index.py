#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""生成「路由与组件索引」：解析 App.jsx 的 lazy import / 路由映射，抽取页面首屏中文标题。

输出（与脚本同级的交互原型目录下）：
  路由与组件索引.md    —— 人读：路由 / 中文标题 / 组件 / 源文件 + 按目录分组 + 共享组件清单
  路由与组件索引.json  —— 机器读：q.py page 用它做确定性定位

用法：
  python3 scripts/gen_route_index.py            # 默认写回 交互原型/路由与组件索引.{md,json}
  python3 scripts/gen_route_index.py --check    # 只比对，不写文件；索引过期返回 1

口径：只反映当前原型实现；页内页签/折叠不改路由。
"""
import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent          # .../交互原型
APP = ROOT / "src" / "App.jsx"
OUT_MD = ROOT / "路由与组件索引.md"
OUT_JSON = ROOT / "路由与组件索引.json"


def parse_routes(app_src: str):
    lazy = dict(re.findall(r"const (\w+) = lazy\(\(\) => import\('([^']+)'\)\)", app_src))
    wrap = dict(re.findall(r"(\w+)=\s*\(\)\s*=>\s*<(\w+)", app_src))
    m = re.search(r"\{planning:ProductionPlanIntakeWorkspace,.*?\}\[route\]", app_src, re.S)
    pairs = dict(re.findall(r"'?([a-z0-9-]+)'?\s*:\s*([A-Za-z0-9_]+)", m.group(0))) if m else {}
    for k, v in re.findall(r"route==='([a-z0-9-]+)'\?([A-Za-z0-9_]+)", app_src):
        pairs.setdefault(k, v)
    return lazy, wrap, pairs


def resolve_file(comp, lazy, wrap, depth=0):
    if depth > 2 or not comp:
        return ""
    rel = lazy.get(comp)
    if rel:
        base = ROOT / ("src/" + rel[2:])
        for cand in (base.with_suffix(".jsx"), base.with_suffix(".js"),
                     base / "index.jsx", base / "index.js"):
            if cand.exists():
                return str(cand.relative_to(ROOT))
    inner = wrap.get(comp)
    if inner:
        return resolve_file(inner, lazy, wrap, depth + 1)
    return ""


def page_file(comp, lazy, wrap):
    """路由组件 → 页面文件；若解析到 *Entry.jsx，优先用同目录 *Workspace.jsx（真正写界面的那个）。"""
    rel = resolve_file(comp, lazy, wrap)
    if not rel:
        return "", ""
    entry = rel
    name = os.path.basename(rel)
    if name.endswith("Entry.jsx"):
        sibling = os.path.join(os.path.dirname(rel), name.replace("Entry.jsx", "Workspace.jsx"))
        if os.path.exists(ROOT / sibling):
            return sibling, entry
    return rel, entry


def steps_of(rel_path):
    """页面内的「步骤/区块」：页内分段、折叠块、主区块标题——够导航就行，细节看源码。"""
    if not rel_path:
        return {"tabs": [], "folds": [], "blocks": []}
    text = (ROOT / rel_path).read_text(encoding="utf-8", errors="ignore")
    clean = lambda v: re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", re.sub(r"\{[^{}]*\}", "", v))).strip()

    tabs = []
    m = re.search(r"items=\{\[\s*(\[\s*'[^']+'\s*,\s*'[^']+'\s*\](?:\s*,\s*\[\s*'[^']+'\s*,\s*'[^']+'\s*\])*)\s*\]\}", text)
    if m:
        tabs = re.findall(r"\[\s*'[^']+'\s*,\s*'([^']+)'\s*\]", m.group(1))
    folds = [clean(x) for x in re.findall(r"<summary[^>]*>([^<]{2,30})</summary>", text)]
    blocks = [clean(x) for x in re.findall(r"<h2[^>]*>(.{2,40}?)</h2>", text, re.S)]
    uniq = lambda seq: list(dict.fromkeys([x for x in seq if x]))
    return {"tabs": uniq(tabs)[:6], "folds": uniq(folds)[:6], "blocks": uniq(blocks)[:6]}


def page_title(rel_path):
    if not rel_path:
        return ""
    text = (ROOT / rel_path).read_text(encoding="utf-8", errors="ignore")
    for pat in (r"<h1[^>]*>(.{0,80}?)</h1>", r"<h2[^>]*>(.{0,60}?)</h2>"):
        for m in re.finditer(pat, text, re.S):
            value = re.sub(r"\{[^{}]*\}", "", m.group(1))
            value = re.sub(r"<[^>]+>", "", value)
            value = re.sub(r"\s+", " ", value).strip()
            if re.search(r"[\u4e00-\u9fa5]", value):
                return value
    return ""


def parts_of(rel_path):
    """页面用到的同域子组件（非 shared）：定位到「页面里的哪块组件」用。"""
    if not rel_path:
        return []
    text = (ROOT / rel_path).read_text(encoding="utf-8", errors="ignore")
    found = []
    pattern = r"import\s+(\w+)\s+from\s+['\"]([.][^'\"]+)['\"]"
    for name, rel in re.findall(pattern, text):
        base = os.path.normpath(os.path.join(os.path.dirname(rel_path), rel))
        for cand in (base + ".jsx", base + ".js", base + "/index.jsx"):
            if os.path.exists(ROOT / cand):
                found.append({"name": name, "file": cand})
                break
    seen, out = set(), []
    for item in found:
        if item["name"] in seen:
            continue
        seen.add(item["name"]); out.append(item)
    return out[:10]


TITLES = {}


def load_titles():
    """共用组件页面的路由标题：一个组件渲染多路由时抓不到各自 h1，用覆盖表补齐。"""
    path = ROOT / "路由标题覆盖.json"
    if not path.exists():
        return {}
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return {}


def build():
    global TITLES
    TITLES = load_titles()
    app_src = APP.read_text(encoding="utf-8")
    lazy, wrap, pairs = parse_routes(app_src)
    rows = []
    for route, comp in sorted(pairs.items()):
        rel, entry = page_file(comp, lazy, wrap)
        if not rel:
            rel, entry = resolve_file(comp, lazy, wrap), ""
        rows.append({"route": route, "component": comp, "file": rel, "entry": entry,
                     "title": page_title(rel) or page_title(entry) or TITLES.get(route, ""), "steps": steps_of(rel),
                     "parts": parts_of(rel)})
    return rows


def render_md(rows):
    groups = {}
    for r in rows:
        parts = r["file"].split("/") if r["file"] else []
        key = parts[2] if len(parts) > 2 and parts[1] == "domains" else (parts[1] if len(parts) > 1 else "未解析")
        groups.setdefault(key, []).append(r)
    titled = sum(1 for r in rows if r["title"])
    out = [
        "# 交互原型 · 路由与组件索引",
        "",
        f"> 由 `src/App.jsx` + 页面首屏标题自动生成：**{len(rows)} 个 hash 路由**，{titled} 个抓到中文标题，{len(groups)} 个目录。",
        "> 用法一（人看）：按路由或中文标题定位组件 → 看同目录 CSS → 再看 `src/shared` 共用件。",
        "> 用法二（机器）：`python3 q.py page \"采购报价审核\"` 直接返回路由 / 组件 / 源文件；细分实现再 `q.py plan \"…\" --type frontend_interaction`。",
        "",
        "> 边界：只反映当前原型实现，不等同正式产品结构；页内页签/折叠不改路由。",
        "",
        "## 一、路由总表（中文标题 → 组件 → 源文件）",
        "",
        "| # | 路由（`#hash`） | 页面标题 | 页内步骤 / 区块 | 组件 | 源文件 |",
        "| --- | --- | --- | --- | --- | --- |",
    ]
    for i, r in enumerate(rows, 1):
        st = r.get("steps") or {}
        bits = []
        if st.get("tabs"): bits.append("分段：" + " / ".join(st["tabs"]))
        if st.get("folds"): bits.append("折叠：" + " / ".join(st["folds"][:3]))
        out.append(f'| {i} | `#{r["route"]}` | {r["title"] or "—"} | {"；".join(bits) or "—"} | {r["component"]} | `{r["file"] or "—"}` |')
    out += ["", "## 二、按目录分组", ""]
    for d in sorted(groups):
        out.append(f"### {d}（{len(groups[d])} 个页面）")
        out.append("")
        for r in sorted(groups[d], key=lambda x: x["route"]):
            tabs = (r.get("steps") or {}).get("tabs") or []
            tail = f' · 分段：{" / ".join(tabs)}' if tabs else ''
            out.append(f'- `#{r["route"]}` · {r["title"] or r["component"]}{tail} → `{r["file"] or "—"}`')
        out.append("")
    out += [
        "## 三、共享组件与样式（复用入口）", "", "| 位置 | 作用 |", "| --- | --- |",
        "| `src/shared/PlatformTodo.jsx` | 平台待办卡（`fold` 折叠 / `dense` 紧凑） |",
        "| `src/shared/Pager.jsx` + `pager.css` | 共用分页条（页码跳转、窄屏收敛、26px 高） |",
        "| `src/shared/InPageTabs.jsx` | 页内页签（不改 hash 路由） |",
        "| `src/shared/WorkspaceSession.jsx` | `useWorkspaceState`：会话态（刷新丢失） |",
        "| `src/shared/durableState.js` | `useDurableState`：持久化态（筛选/排序/开关记忆） |",
        "| `src/shared/AiReviewLink.jsx` | AI 核对面板（执行 / 采纳 / 退回 / 转交） |",
        "| `src/shared/DesignReviewTools.jsx` | `DesignTool` / `OriginalFacts` 等评审辅助件 |",
        "| `src/styles.css` | 全局 token（主色 `#27489c`）、表格与密度基线 |",
        "",
        "## 四、页面约定（现行）", "",
        "- 列表 + 详情两栏：**列表 2 : 详情 1**（详情列 `minmax(260px,1fr)` 兜底）；业务工作区沿用 3–4.7 : 1 固定侧栏。",
        "- 长页先折叠：`<details>` 收「办理全程 / 依据 / 例外」，待办卡默认 `dense`。",
        "- 列表每页 10 条，分页条 32px 高。",
        "- 文案纪律：不用「模拟 / 合成」描述业务动作，写实际动作（记录 / 撤销 / 查回执）。",
        "- 表格列宽用 `table-layout:fixed`；窄屏在容器内横滚，页面本身不溢出。",
        "",
        "> 维护：路由或首屏标题改动后重跑本脚本（`python3 scripts/gen_route_index.py`）。",
    ]
    return "\n".join(out) + "\n"


def main():
    rows = build()
    md = render_md(rows)
    payload = json.dumps(rows, ensure_ascii=False, indent=1)
    if "--check" in sys.argv:
        same_md = OUT_MD.exists() and OUT_MD.read_text(encoding="utf-8") == md
        same_json = OUT_JSON.exists() and OUT_JSON.read_text(encoding="utf-8") == payload
        print(f"md={'一致' if same_md else '过期'} json={'一致' if same_json else '过期'} 路由 {len(rows)}")
        return 0 if same_md and same_json else 1
    OUT_MD.write_text(md, encoding="utf-8")
    OUT_JSON.write_text(payload, encoding="utf-8")
    titled = sum(1 for r in rows if r["title"])
    print(f"写入 {OUT_MD.name} / {OUT_JSON.name}：{len(rows)} 路由，{titled} 个中文标题")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

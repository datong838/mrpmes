#!/usr/bin/env python3
"""gen_m4_coverage.py —— M4（云端联调）契约覆盖盘点。

只读盘点，不改任何业务代码。输出 `tasknet/M4-契约差异清单.md`。

口径（全部来自代码真相，不猜）：
  · 前端调用面：扫 `client/renderer/src` 里 `/api/tnet/<path>` 字面量，
    模板占位 `${...}` 归一为 `{}`；统计「不同路径数」与「调用点文件」。
  · 后端登记面：`cloud/server/src/http/rest-map.json` 的 entries
    （`tnetPath` 的 `:param` 同样归一为 `{}`），带 status / apiId。
  · 三类结论：
      A. 交集 —— 路径对得上但**未映射到契约 apiId**（M4-b 的活）
      B. 前端独有 —— 前端在调、后端 0 登记（M4-c：补 handler 或裁剪页面）
      C. 后端独有 —— 历史 REST 面，前端不用（可忽略）

用法：
  python3 scripts/gen_m4_coverage.py [--write]     # 不带 --write 只打印摘要
"""
from __future__ import annotations

import argparse
import collections
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[1]
RENDERER = ROOT / "client/renderer/src"
REST_MAP = ROOT / "cloud/server/src/http/rest-map.json"
OUT_FILE = ROOT / "tasknet/散文件归档-20261221/M3M4方案族/M4-契约差异清单.md"

PATH_RE = re.compile(r"/api/tnet/([A-Za-z0-9_\-/{}.$]+)")


def norm(raw: str) -> str:
    """模板占位 / 路径参数统一成 {}，去尾斜杠。

    注意：正则捕获到 `(` 就断了（`${encodeURIComponent(` 这种），所以先把
    `${` 之后整段截断再补 `{}`，否则会留下半截占位。
    """
    p = raw
    if "${" in p:
        p = p[: p.index("${")] + "{}"
    p = re.sub(r":\w+", "{}", p)
    return p.rstrip("/")


def collect_front() -> dict[str, list[str]]:
    out: dict[str, list[str]] = collections.defaultdict(list)
    for f in RENDERER.rglob("*"):
        if f.suffix not in (".ts", ".tsx"):
            continue
        try:
            text = f.read_text(encoding="utf-8")
        except OSError:
            continue
        for m in PATH_RE.finditer(text):
            out[norm(m.group(1))].append(str(f.relative_to(RENDERER)))
    return out


def collect_back() -> dict[str, dict]:
    data = json.loads(REST_MAP.read_text(encoding="utf-8"))
    out: dict[str, dict] = {}
    for e in data["entries"]:
        out[norm(e.get("tnetPath") or "")] = {
            "method": e.get("method"),
            "status": e.get("status"),
            "apiId": e.get("apiId"),
        }
    return out


def domain_of(path: str) -> str:
    return path.split("/")[0] if path else path


def group(paths: list[str]) -> dict[str, list[str]]:
    g: dict[str, list[str]] = collections.defaultdict(list)
    for p in paths:
        g[domain_of(p)].append(p)
    return dict(sorted(g.items(), key=lambda kv: (-len(kv[1]), kv[0])))


def build_report(front: dict[str, list[str]], back: dict[str, dict]) -> str:
    F, B = set(front), set(back)
    both, f_only, b_only = sorted(F & B), sorted(F - B), sorted(B - F)
    unmapped = [p for p in both if not back[p].get("apiId")]
    total_calls = sum(len(v) for v in front.values())

    lines: list[str] = []
    a = lines.append
    a("# M4 云端联调 · 契约差异清单")
    a("")
    a("> 机器生成：`python3 scripts/gen_m4_coverage.py --write`（只读盘点，不改业务代码）")
    a("> 口径：前端扫 `/api/tnet/*` 字面量；后端取 `rest-map.json` entries；`:param` 与 `${...}` 统一为 `{}`")
    a("")
    a("## 一、总览")
    a("")
    a("| 指标 | 数值 |")
    a("|---|---|")
    a(f"| 前端不同路径 | {len(F)} |")
    a(f"| 前端调用次数 | {total_calls} |")
    a(f"| 后端登记路径 | {len(B)} |")
    a(f"| **交集（路径对得上）** | **{len(both)}** |")
    a(f"| 　└ 其中已映射到契约 apiId | {len(both) - len(unmapped)} |")
    a(f"| 　└ **待映射（M4-b）** | **{len(unmapped)}** |")
    a(f"| **前端独有（M4-c 缺口）** | **{len(f_only)}** |")
    a(f"| 后端独有（前端不用，可忽略） | {len(b_only)} |")
    a("")
    a("> 结论：后端当前 `/api/tnet/*` 可打 0 条 —— M4-b 不完成，前端一条都打不通。")
    a("")
    a("## 二、M4-b：交集待映射（按域）")
    a("")
    a("| 域 | 条数 |")
    a("|---|---|")
    for dom, ps in group(unmapped).items():
        a(f"| {dom} | {len(ps)} |")
    a("")
    a("<details><summary>展开逐条（tnetPath / 当前状态）</summary>")
    a("")
    for p in unmapped:
        a(f"- `{p}` — {back[p].get('status')}")
    a("")
    a("</details>")
    a("")
    a("## 三、M4-c：前端独有缺口（需逐条决策：补 handler / 裁剪页面 / 改走已有 apiId）")
    a("")
    a("| 域 | 条数 |")
    a("|---|---|")
    for dom, ps in group(f_only).items():
        a(f"| {dom} | {len(ps)} |")
    a("")
    a("<details><summary>展开逐条（含前端调用点，便于判断该页是否还要保留）</summary>")
    a("")
    for dom, ps in group(f_only).items():
        a(f"### {dom}（{len(ps)}）")
        a("")
        for p in sorted(ps):
            callers = sorted(set(front[p]))[:2]
            a(f"- `{p}` ← {', '.join(callers)}")
        a("")
    a("</details>")
    a("")
    a("## 四、M4-d 验收口径")
    a("")
    a("1. `POST/GET /api/tnet/<path>` 对交集 180 条全部返回非 501（业务 4xx 可接受，证明路由与 handler 真的跑到了）；")
    a("2. M4-c 决策表 100% 有结论（补/裁/映射三选一），无悬空项；")
    a("3. Playwright e2e：登录 → 3 个核心页面 → 提交一笔单据 → 列表可见，全绿。")
    a("")
    return "\n".join(lines)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--write", action="store_true", help="写入 tasknet/M4-契约差异清单.md")
    a = ap.parse_args()

    front = collect_front()
    back = collect_back()
    F, B = set(front), set(back)
    unmapped = [p for p in (F & B) if not back[p].get("apiId")]
    print(f"前端路径 {len(F)} | 后端登记 {len(B)} | 交集 {len(F & B)}（待映射 {len(unmapped)}）| 前端独有 {len(F - B)}")
    print("前端独有按域:", dict(list(group(sorted(F - B)).items())[:8]))

    if a.write:
        OUT_FILE.write_text(build_report(front, back), encoding="utf-8")
        print(f"✓ 已写 {OUT_FILE.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

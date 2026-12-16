#!/usr/bin/env python3
"""scan-fixtures.py —— 全站扫「空壳 fixture 的消费点」（F8，2026-12-12）

背景：`productionSourcesVisual/executionLifecycleModel.ts:11` 的 fixture 被换成 `{events:[]}` 后，
`initialExecutionLifecycle()` 仍读 `fixture.events.production.reason` → `/page/production` 白屏。
同类写法全站有 23 处空壳 fixture，本脚本把它们与消费点逐一列出并分级。

分级口径（**按 JS 语义判，不按感觉判**）：
  · `{}` / `[]` 上取一层属性**不会抛**（得 undefined）→ `语义真空`：值恒 undefined，
    写在权限判定里就是"永远无权限"，写在字段里就是"字段为 undefined"，不崩但也不对。
  · 再深一层（`fixture.K.X.Y`）、或穿透空键直接调方法（`fixture.K.X.map(...)`）、
    或先取下标再取属性（`fixture.K[0].x`）→ `崩风险`：undefined 上取属性会抛 TypeError。
命中 `?.`（可选链）的一律算已判空，不计入。

用法：python3 scan-fixtures.py [--json]
退出码：0 = 无崩风险；1 = 仍有崩风险（打印位置）。
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

SRC = Path(__file__).resolve().parents[2] / "client" / "renderer" / "src"
if not SRC.is_dir():
    SRC = Path("/Users/ddt/work/projects/aiagent/mrpmes/client/renderer/src")


def top_level_keys(body: str) -> dict[str, str]:
    depth = 0
    cur = ""
    parts = []
    for ch in body:
        if ch in "{[":
            depth += 1
        elif ch in "}]":
            depth -= 1
        if ch == "," and depth == 1:
            parts.append(cur)
            cur = ""
        else:
            cur += ch
    if cur.strip():
        parts.append(cur)
    out = {}
    for p in parts:
        m = re.match(r"[\s{]*([A-Za-z0-9_]+)\s*:\s*(.*)", p, re.S)
        if m:
            out[m.group(1)] = m.group(2).strip()[:24]
    return out


def gutted_fixtures(files: list[Path]) -> list[dict]:
    gut = []
    for p in files:
        t = p.read_text(encoding="utf-8", errors="ignore")
        for m in re.finditer(r"(?:export\s+)?const\s+([A-Za-z0-9_]*[Ff]ixtures?)\s*(?::[^=]{0,80})?=\s*\{", t):
            i = m.end() - 1
            depth = 0
            while i < len(t):
                if t[i] == "{":
                    depth += 1
                elif t[i] == "}":
                    depth -= 1
                    if depth == 0:
                        break
                i += 1
            keys = top_level_keys(t[m.end() - 1 : i + 1])
            empty = {k for k, v in keys.items() if v.replace(" ", "") in ("[]", "{}")}
            if len(keys) >= 3 and empty:
                gut.append(
                    {
                        "file": str(p.relative_to(SRC)),
                        "line": t[: m.start()].count("\n") + 1,
                        "name": m.group(1),
                        "emptyKeys": sorted(empty),
                    }
                )
    return gut


def walk(files: list[Path]) -> list[dict]:
    gut = {g["file"]: g for g in gutted_fixtures(files)}
    sites = []
    for p in files:
        rel = str(p.relative_to(SRC))
        t = p.read_text(encoding="utf-8", errors="ignore")
        for m in re.finditer(r"\b(fixture|[A-Za-z0-9_]*Fixture)((?:\.\??[A-Za-z0-9_]+|\[[^\]]{1,20}\])+)", t):
            chain = m.group(2)
            segs = [s for s in re.split(r"(?=\.)", chain) if s]
            head = re.match(r"\.(\??)([A-Za-z0-9_]+)", segs[0])
            if not head:
                continue
            optional, k1 = head.group(1) == "?", head.group(2)
            call = re.match(r"\s*\(", t[m.end() : m.end() + 16]) is not None
            line = t[: m.start()].count("\n") + 1
            owner = gut.get(rel)
            empty = owner and k1 in owner["emptyKeys"]
            optional = optional or "?." in chain
            risk = ""
            if empty and not optional:
                if len(segs) >= 3 or call:
                    risk = "崩风险"
                else:
                    risk = "语义真空"
            if risk:
                sites.append(
                    {
                        "file": rel,
                        "line": line,
                        "expr": m.group(0)[:80],
                        "keyValue": owner["emptyKeys"],
                        "risk": risk,
                        "ctx": t[max(0, m.start() - 50) : m.end() + 26].replace("\n", " "),
                    }
                )
    # 同 (file,line,expr) 去重
    seen, out = set(), []
    for s in sites:
        k = (s["file"], s["line"], s["expr"])
        if k in seen:
            continue
        seen.add(k)
        out.append(s)
    return out


def main() -> int:
    files = sorted(
        p
        for p in SRC.rglob("*")
        if p.suffix in (".ts", ".tsx") and "node_modules" not in str(p) and not p.name.endswith(".test.ts")
    )
    gut = gutted_fixtures(files)
    sites = walk(files)
    crash = [s for s in sites if s["risk"] == "崩风险"]
    if "--json" in sys.argv:
        print(json.dumps({"gutted": gut, "sites": sites}, ensure_ascii=False, indent=1))
        return 1 if crash else 0
    print(f"空壳 fixture：{len(gut)} 处 / {len({g['file'] for g in gut})} 文件")
    for g in gut:
        print(f"  {g['file']}:{g['line']} {g['name']} 空键={g['emptyKeys']}")
    print(f"\n消费点需判：{len(sites)} 处（崩风险 {len(crash)} / 语义真空 {len(sites) - len(crash)}）")
    for s in sites:
        print(f"  [{s['risk']}] {s['file']}:{s['line']}  {s['expr']}")
    if crash:
        print("\n❌ 仍有崩风险消费点，必须兜底后再收卡")
        return 1
    print("\n✅ 崩风险 0（其余为语义真空：不抛异常但值恒 undefined，已在报告里逐条记明）")
    return 0


if __name__ == "__main__":
    sys.exit(main())

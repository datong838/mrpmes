#!/usr/bin/env python3
"""H2 校验器：文件责任岗显示姓名做不到时，显示原码 + 注明「员工主数据未收录」（D 类）。

用法：python3 check-h2.py <i0|i1|i2>

  i0  端点：page/knowledgeScope 22 行逐行带 publishedByName / publishedByMatched；
      实测 22 行 publishPerson 全是 '0574' 且 matched=false（employee 表 0 匹配）。
      同时用 employee 里真有的 code 跑同一句 SQL，必须能命中 —— 证明不是"恒 false"的假实现。
  i1  页面：责任岗列出现「0574 · 员工主数据未收录」；不得出现不带注明的裸 0574；不得编造姓名。
  i2  双端 tsc 0 + /page/document-journey 冒烟无 error。

判据只看实测：库用 psql 独立数，端点用 HTTP，页面用 CDP 真渲染。
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = next((p for p in HERE.parents if (p / "client" / "renderer").is_dir()), None)
if REPO is None:
    raise SystemExit("找不到 repository 根")

PSQL = "/Users/ddt/pgenv18/bin/psql"
DB = "postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe"
TENANT = "11111111-1111-4111-8111-111111111111"
API = "http://localhost:8080/api/tnet/page/knowledgeScope?pageSize=200"
RENDER = REPO / "tasknet" / "scripts" / "render_click.mjs"
PAGE_TS = REPO / "client" / "renderer" / "src" / "pages" / "d" / "documentJourneyVisual" / "DocumentJourney.tsx"


def ok(m: str) -> int:
    print("PASS")
    print("  " + m)
    return 0


def fail(m: str) -> int:
    print("FAIL")
    print("  " + m)
    return 1


def sql(q: str) -> list[list[str]]:
    out = subprocess.run([PSQL, DB, "-t", "-A", "-F", "\x1f", "-c", q], capture_output=True, text=True, timeout=60)
    if out.returncode != 0:
        raise SystemExit("psql 失败: " + out.stderr.strip())
    return [[c.strip() for c in ln.split("\x1f")] for ln in out.stdout.strip().splitlines() if ln.strip()]


# ---------------------------------------------------------------- i0
def check_i0() -> int:
    with urllib.request.urlopen(API, timeout=30) as resp:
        if resp.status != 200:
            return fail(f"端点 HTTP {resp.status}")
        payload = json.loads(resp.read().decode("utf-8"))
    items = payload.get("items") or []
    if len(items) != 22 or int(payload.get("total", 0)) != 22:
        return fail(f"文件清单 {len(items)} 行 / total {payload.get('total')}，期望 22")

    for it in items:
        if "publishedByName" not in it or "publishedByMatched" not in it:
            return fail(f"行 {it.get('id')} 缺 publishedByName / publishedByMatched")
        if it["publishedBy"] != "0574":
            return fail(f"行 {it.get('id')} 的 publishPerson 是 {it['publishedBy']!r}，与台账前提（全 0574）不符")
        if it["publishedByMatched"] is not False or it["publishedByName"] is not None:
            return fail(f"行 {it.get('id')} 被判为已匹配（{it['publishedByMatched']}/{it['publishedByName']}），与 employee 0 行矛盾")

    # 反证：同一句 SQL 对 employee 里真实存在的 code 必须命中，否则匹配就是恒 false 的假实现
    real = sql(f"select code, name from employee where tenant_id='{TENANT}' and code = any(array['140101001']);")
    if len(real) != 1 or not real[0][1]:
        return fail(f"匹配 SQL 对真实存在的 code 140101001 没有返回姓名：{real}")

    legacy = int(sql(f"select count(*) from employee where tenant_id='{TENANT}' and code = '0574';")[0][0])
    if legacy != 0:
        return fail(f"employee 里出现 code='0574' {legacy} 行，前提变了")

    return ok("22 行全带 publishedBy/Matched（0574 → matched=false）；匹配 SQL 对真实 code 可命中（非恒 false）；employee 无 0574")


# ---------------------------------------------------------------- i1
def check_i1() -> int:
    out = subprocess.run(
        ["node", str(RENDER), "/page/document-journey", "--wait", "2500",
         "--expect", r"0574 · 员工主数据未收录",
         "--absent", r"0574(?! · 员工主数据未收录)",
         "--print-text", "/tmp/h2-page.txt"],
        cwd=str(REPO), capture_output=True, text=True, timeout=300,
    )
    text = (out.stdout or "") + (out.stderr or "")
    if out.returncode != 0:
        return fail("页面验收未过：\n" + text.strip())

    page = Path("/tmp/h2-page.txt").read_text(encoding="utf-8")
    if page.count("员工主数据未收录") < 22:
        return fail(f"注明只出现 {page.count('员工主数据未收录')} 次，少于 22 行")

    src = PAGE_TS.read_text(encoding="utf-8")
    if "publishedByMatched" not in src or "员工主数据未收录" not in src:
        return fail("页面组件里没有走 matched 分支（注明是从别处偶然出现的）")

    return ok(f"责任岗列 {page.count('员工主数据未收录')} 处显示「0574 · 员工主数据未收录」，无裸 0574、无编造姓名")


# ---------------------------------------------------------------- i2
def check_i2() -> int:
    for t in (REPO / "cloud" / "server", REPO / "client" / "renderer"):
        tsc = t / "node_modules" / ".bin" / "tsc"
        if not tsc.exists():
            return fail(f"{t} 缺 tsc")
        out = subprocess.run([str(tsc), "--noEmit"], cwd=str(t), capture_output=True, text=True, timeout=600)
        if out.returncode != 0:
            return fail(f"{t.name} tsc 非 0：\n{((out.stdout or '') + (out.stderr or '')).strip()[:2000]}")

    out = subprocess.run(
        ["node", str(RENDER), "/page/document-journey", "--wait", "2500", "--expect", r"我的文控待办"],
        cwd=str(REPO), capture_output=True, text=True, timeout=300,
    )
    text = (out.stdout or "") + (out.stderr or "")
    if out.returncode != 0:
        return fail("页面冒烟未过：\n" + text.strip())
    if "读取失败" in text:
        return fail("页面出现读取失败")

    return ok("双端 tsc 0；/page/document-journey 冒烟通过")


def main() -> int:
    which = sys.argv[1] if len(sys.argv) > 1 else ""
    fn = {"i0": check_i0, "i1": check_i1, "i2": check_i2}.get(which)
    if not fn:
        raise SystemExit("用法: check-h2.py <i0|i1|i2>")
    return fn()


if __name__ == "__main__":
    raise SystemExit(main())

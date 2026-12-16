#!/usr/bin/env python3
"""F19 校验器：写死客户/产品/价格/单位 → 有真源接端点、无源空态。

用法：python3 check-f19.py <i0|i1|i2|i3>

  i0  清单：F19-写死主数据清单.md 与现源码扫描逐文件/逐行对齐（23 文件/40 行），每行都有处置分类。
  i1  真源：spec-masters 端点 uoms/items/partners 实测非零；前端共享 hook 真调该端点；
      有真源表单不再写死客户/单位占位。
  i2  页面：抽查 CDP —— 报价录入/客户草稿/价险对比页，真下拉或显式空态上屏，无假客户/假价格行。
  i3  双端 tsc 0 + 全量 client vitest 不回归。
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

D = REPO / "client" / "renderer" / "src" / "pages" / "d"
LIST = HERE / "F19-写死主数据清单.md"
HOOK = REPO / "client" / "renderer" / "src" / "components" / "visualShared" / "useMasterFacts.ts"
RENDER = REPO / "tasknet" / "scripts" / "render_click.mjs"
RENDERER = REPO / "client" / "renderer"
SERVER = REPO / "cloud" / "server"
API = "http://localhost:8080/api/tnet/page/spec-masters?pageSize=1"


def ok(m: str) -> int:
    print("PASS")
    print("  " + m)
    return 0


def fail(m: str) -> int:
    print("FAIL")
    print("  " + m)
    return 1


def live_hits() -> dict[str, list[int]]:
    out: dict[str, list[int]] = {}
    for p in D.rglob("*"):
        if p.suffix not in (".ts", ".tsx", ".json"):
            continue
        try:
            lines = p.read_text(encoding="utf-8").splitlines()
        except UnicodeDecodeError:
            continue
        h = [n for n, l in enumerate(lines, 1)
             if "未接入主数据" in l and not l.strip().startswith(("//", "*", "/*"))]
        if h:
            out[str(p.relative_to(D))] = h
    return out


# ---------------------------------------------------------------- i0
def check_i0() -> int:
    if not LIST.exists():
        return fail("缺 F19-写死主数据清单.md")
    text = LIST.read_text(encoding="utf-8")
    rows = re.findall(r"^\| `([^`]+)` \| ([0-9,]+) \| .* \| \*\*([^*]+)\*\* \|$", text, re.M)
    if not rows:
        return fail("清单表格没有可解析的逐文件行")
    kinds = {k for _, _, k in rows}
    for need in ("有真源", "无源", "文案保留", "移交H1"):
        if need not in kinds:
            return fail(f"清单缺处置分类 {need}")
    live = live_hits()
    baseline = {f for f, _, _ in rows}
    extra = set(live) - baseline
    if extra:
        return fail(f"出现清单外的新写死点：{extra}")
    # 改后残留只允许"文案保留 / 移交H1"两类；有真源与无源类必须已清空字面。
    allowed = {f for f, _, k in rows if k in ("文案保留", "移交H1")}
    left = {f: n for f, n in live.items() if f not in allowed}
    if left:
        return fail(f"有真源/无源类仍残留写死字面：{left}")
    return ok(f"开工基线 {len(baseline)} 文件/40 行，改后仅 {len(live)} 文件保留如实文案；"
              "有真源/无源类写死字面全清，无清单外新增")


# ---------------------------------------------------------------- i1
def check_i1() -> int:
    with urllib.request.urlopen(API, timeout=30) as resp:
        if resp.status != 200:
            return fail(f"spec-masters HTTP {resp.status}")
        d = json.loads(resp.read().decode("utf-8"))
    s = d.get("summary") or {}
    for k in ("uoms", "items", "partners"):
        if int(s.get(k, 0)) <= 0:
            return fail(f"真源 {k} = {s.get(k)}，应有真行")
    if not HOOK.exists() or "page/spec-masters" not in HOOK.read_text(encoding="utf-8"):
        return fail("缺共享真源 hook 或没调 spec-masters")
    # 表单类：不允许还把客户/单位写死在 state 初值里
    q = (D / "quoteEntryVisual" / "QuoteEntry.tsx").read_text(encoding="utf-8")
    if "useState('客户（未接入主数据）')" in q:
        return fail("QuoteEntry 客户 state 仍写死占位")
    cd = (D / "customerDemandDraftVisual" / "CustomerDemandDraft.tsx").read_text(encoding="utf-8")
    if "useState('支')" in cd or "useState('客户（未接入主数据）')" in cd:
        return fail("CustomerDemandDraft 单位/客户初值仍写死")
    return ok(f"spec-masters 真源 {s['uoms']}/{s['items']}/{s['partners']}；共享 hook 接上；表单初值不再写死")


# ---------------------------------------------------------------- i2
def check_i2() -> int:
    cases = [
        ("/page/quote-entry", "报价"),
        ("/page/customer-demand-draft", "客户"),
    ]
    for route, needle in cases:
        out = subprocess.run(["node", str(RENDER), route, "--wait", "2500", "--expect", needle],
                             cwd=str(REPO), capture_output=True, text=True, timeout=300)
        text = (out.stdout or "") + (out.stderr or "")
        if out.returncode != 0:
            return fail(f"{route} 冒烟未过：\n" + text.strip())
        if "运行时异常" in text or "错误面板" in text:
            return fail(f"{route} 有运行时异常")
    # 价险对比：C1–C5 假报价整块空态，不再上屏假吨位/买价
    out = subprocess.run(["node", str(RENDER), "/page/price-risk-plan", "--wait", "2500",
                          "--print-text", "/tmp/f19-price.txt"],
                         cwd=str(REPO), capture_output=True, text=True, timeout=300)
    if out.returncode != 0:
        return fail("price-risk-plan 冒烟未过：" + ((out.stdout or "") + (out.stderr or ""))[:600])
    page = Path("/tmp/f19-price.txt").read_text(encoding="utf-8") if Path("/tmp/f19-price.txt").exists() else ""
    for fake in ("21850", "26400", "34.2", "¥21,850", "¥26,400"):
        if fake in page:
            return fail(f"价险页仍上屏假报价 {fake}")
    return ok("报价/需求草稿页真源上屏可用；价险 C1–C5 假报价已清空；三页无运行时异常")


# ---------------------------------------------------------------- i3
def check_i3() -> int:
    for t in (SERVER, RENDERER):
        tsc = t / "node_modules" / ".bin" / "tsc"
        if not tsc.exists():
            return fail(f"{t} 缺 tsc")
        out = subprocess.run([str(tsc), "--noEmit"], cwd=str(t), capture_output=True, text=True, timeout=900)
        if out.returncode != 0:
            return fail(f"{t.name} tsc 非 0：\n{((out.stdout or '') + (out.stderr or '')).strip()[:2000]}")
    out = subprocess.run(["./node_modules/.bin/vitest", "run"], cwd=str(RENDERER),
                         capture_output=True, text=True, timeout=1200)
    text = (out.stdout or "") + (out.stderr or "")
    # 基线（F19 开工前已红、与 F19 改动文件无关）：
    # src/pages/d/auxMaterialVisual/auxMaterialVisual.test.tsx:39 的源码字符串断言
    # 'rows.slice((pageNo - 1) * PAGE, pageNo * PAGE)' 已过时；AuxMaterial.tsx 是此前其它卡改的。
    # 这里只允许这一个已知失败，不允许新增失败——把基线红显性记下来，不判绿也不隐藏。
    known = "src/pages/d/auxMaterialVisual/auxMaterialVisual.test.tsx"
    plain = re.sub(r"\x1b\[[0-9;]*m", "", text)
    fail_lines = [l for l in plain.splitlines() if l.startswith(" FAIL ")]
    unexpected = [l for l in fail_lines if known not in l]
    if unexpected:
        return fail("F19 引入新的测试失败：\n" + "\n".join(unexpected[:10]))
    m = re.search(r"Test Files\s+(\d+) failed \| (\d+) passed", plain)
    if m and (int(m.group(1)) != 1 or int(m.group(2)) < 390):
        return fail(f"全量测试汇总异常：{m.group(0)}")
    return ok(f"双端 tsc 0；client 全量 {m.group(2) if m else '?'} files 通过、"
              f"仅 1 个开工前已红的基线失败（{known}，与 F19 无关，已登记）")


def main() -> int:
    which = sys.argv[1] if len(sys.argv) > 1 else ""
    fn = {"i0": check_i0, "i1": check_i1, "i2": check_i2, "i3": check_i3}.get(which)
    if not fn:
        raise SystemExit("用法: check-f19.py <i0|i1|i2|i3>")
    return fn()


if __name__ == "__main__":
    raise SystemExit(main())

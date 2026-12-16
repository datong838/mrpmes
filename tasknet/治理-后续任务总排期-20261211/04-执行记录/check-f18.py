#!/usr/bin/env python3
"""F18 校验器：结算页四个本地执行沙盘整块降级（执行路径硬阻断、不造财务单）。

用法：python3 check-f18.py <i0|i1|i2|i3>

  i0  静态：salesSettlementVisual 下 synthetic:true 归零；guard 模块在；
      4 个 executeXxx 首句调用守卫；4 个面板常驻显示阻断原因且按钮 disabled；
      fixedTotal 预置的 200.0000/226.0000 假财务历史清零。
  i1  模型：vitest settlementWriteGuard.test.ts 6/6（四个 execute 都拒绝且状态不变）。
  i2  页面：四个面板逐个点开都显示「真库无结算确认写入服务」，结算页无运行时错误。
  i3  同 6/6 + 双端 tsc 0。
"""
from __future__ import annotations

import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = next((p for p in HERE.parents if (p / "client" / "renderer").is_dir()), None)
if REPO is None:
    raise SystemExit("找不到 repository 根")

VIS = REPO / "client" / "renderer" / "src" / "pages" / "d" / "salesSettlementVisual"
RENDER = REPO / "tasknet" / "scripts" / "render_click.mjs"
RENDERER = REPO / "client" / "renderer"
SERVER = REPO / "cloud" / "server"
MODELS = {"fixedTotalCase.ts": "executeFixed", "acceptanceCase.ts": "executeAcceptance",
          "serviceCase.ts": "executeService", "acceptedQuoteCase.ts": "executeAcceptedQuote"}
PANELS = ["FixedTotalCasePanel.tsx", "AcceptanceCasePanel.tsx",
          "ServiceCasePanel.tsx", "AcceptedQuoteCasePanel.tsx"]


def ok(m: str) -> int:
    print("PASS")
    print("  " + m)
    return 0


def fail(m: str) -> int:
    print("FAIL")
    print("  " + m)
    return 1


def run_vitest(rel: str, expect_tests: int) -> tuple[bool, str]:
    out = subprocess.run(["./node_modules/.bin/vitest", "run", rel], cwd=str(RENDERER),
                         capture_output=True, text=True, timeout=600)
    text = (out.stdout or "") + (out.stderr or "")
    if out.returncode != 0:
        return False, text
    m = re.search(r"Tests\s+(\d+) passed \((\d+)\)", text)
    if not m or int(m.group(1)) != expect_tests or int(m.group(2)) != expect_tests:
        return False, "vitest 结果不符：\n" + text
    return True, text


# ---------------------------------------------------------------- i0
def check_i0() -> int:
    total = sum((VIS / f).read_text(encoding="utf-8").count("synthetic:true")
                for f in VIS.iterdir() if f.suffix in (".ts", ".tsx"))
    if total:
        return fail(f"salesSettlementVisual 仍有 {total} 处 synthetic:true")
    guard = VIS / "settlementWriteGuard.ts"
    if not guard.exists() or "assertNoSettlementWrite" not in guard.read_text(encoding="utf-8"):
        return fail("缺结算写入守卫模块")
    for f, fn in MODELS.items():
        src = (VIS / f).read_text(encoding="utf-8")
        if "settlementWriteGuard" not in src:
            return fail(f"{f} 未引入守卫")
        m = re.search(r"export async function " + fn + r"\([^\n]*?\)\{assertNoSettlementWrite\(\);", src)
        if not m:
            return fail(f"{f} 的 {fn} 首句不是硬阻断")
    for f in PANELS:
        src = (VIS / f).read_text(encoding="utf-8")
        if "NO_SETTLEMENT_WRITE" not in src or "settlementWriteGuard" not in src:
            return fail(f"{f} 没有常驻阻断原因")
        if not re.search(r'<button className="button primary" disabled title=\{NO_SETTLEMENT_WRITE\} onClick=\{execute\}>', src):
            return fail(f"{f} 的执行按钮没有 disabled + 原因")
    fx = (VIS / "fixedTotalCase.ts").read_text(encoding="utf-8")
    if "200.0000" in fx or "226.0000" in fx:
        return fail("fixedTotalCase 仍预置假财务历史")
    return ok("synthetic:true 归零；4 execute 首句硬阻断；4 面板常驻原因且按钮 disabled；假财务历史清零")


# ---------------------------------------------------------------- i1
def check_i1() -> int:
    good, text = run_vitest("src/pages/d/salesSettlementVisual/settlementWriteGuard.test.ts", 6)
    if not good:
        return fail("沙盘阻断测试未过：\n" + text.strip()[:2000])
    return ok("settlementWriteGuard.test.ts 6/6：四个 execute 全拒绝、状态不变、无预置假财务行")


# ---------------------------------------------------------------- i2
def check_i2() -> int:
    tabs = ["固定总额订单分批结算", "多接受绑定与原分配释放", "无量服务原接受与释放", "接受报价首次来源确认"]
    for t in tabs:
        out = subprocess.run(
            ["node", str(RENDER), "/page/sales-settlement", "--do", "click:" + t, "--wait", "2200",
             "--expect", r"真库无结算确认写入服务"],
            cwd=str(REPO), capture_output=True, text=True, timeout=300)
        text = (out.stdout or "") + (out.stderr or "")
        if out.returncode != 0:
            return fail(f"面板「{t}」未显示阻断原因：\n" + text.strip())
        if "运行时异常" in text or "错误面板" in text:
            return fail(f"面板「{t}」有运行时异常：\n" + text.strip())
    return ok("四个执行沙盘面板逐个可达，全部显示真库无写入服务，页面无运行时异常")


# ---------------------------------------------------------------- i3
def check_i3() -> int:
    good, text = run_vitest("src/pages/d/salesSettlementVisual/settlementWriteGuard.test.ts", 6)
    if not good:
        return fail("回归测试未过：\n" + text.strip()[:2000])
    for t in (SERVER, RENDERER):
        tsc = t / "node_modules" / ".bin" / "tsc"
        if not tsc.exists():
            return fail(f"{t} 缺 tsc")
        out = subprocess.run([str(tsc), "--noEmit"], cwd=str(t), capture_output=True, text=True, timeout=900)
        if out.returncode != 0:
            return fail(f"{t.name} tsc 非 0：\n{((out.stdout or '') + (out.stderr or '')).strip()[:2000]}")
    return ok("settlementWriteGuard.test.ts 6/6；双端 tsc 0")


def main() -> int:
    which = sys.argv[1] if len(sys.argv) > 1 else ""
    fn = {"i0": check_i0, "i1": check_i1, "i2": check_i2, "i3": check_i3}.get(which)
    if not fn:
        raise SystemExit("用法: check-f18.py <i0|i1|i2|i3>")
    return fn()


if __name__ == "__main__":
    raise SystemExit(main())

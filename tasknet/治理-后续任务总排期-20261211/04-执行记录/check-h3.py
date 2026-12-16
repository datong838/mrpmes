#!/usr/bin/env python3
"""H3 校验器：C5 六条本地改进事项（CASE-P/T/C/X/R/S）整体下架，按 B 类留骨架/空态。

用法：python3 check-h3.py <i0|i1|i2|i3>

  i0  静态：caseFixtures 里 initialCases() 返空、newCase() 结构模板仍在、无 CASE-* 编号；
      caseModel 四类批准全空、无 approvedOriginals、无 CASE-N、15 条命令与 LABELS 齐；
      Workspace 无 CASE_MEASURES / CASE_OWNERS / CASE-*（评论行不计）。
  i1  模型：vitest caseModelEmpty.test.ts 6/6 —— 空集合下 15 个动作全部给明确提示、不生成对象。
  i2  页面：/page/improvement-cases 真渲染 —— 出现「暂无改进事项」与真库 0 行口径，
      不出现 CASE-*、不把无数据说成「当前已撤权」，且仍打 page/improvement-summary 服务。
  i3  F5 回归测试改自建案例后仍 6/6 + 双端 tsc 0。

判据只看实测：静态看剥离注释后的源码，运行时看 vitest，页面看 CDP 真渲染 + 网络记录。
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

VIS = REPO / "client" / "renderer" / "src" / "pages" / "d" / "improvementCasesVisual"
FIXTURES = VIS / "caseFixtures.ts"
MODEL = VIS / "caseModel.ts"
WORKSPACE = VIS / "ImprovementCasesWorkspace.tsx"
RENDER = REPO / "tasknet" / "scripts" / "render_click.mjs"
RENDERER = REPO / "client" / "renderer"
SERVER = REPO / "cloud" / "server"


def ok(m: str) -> int:
    print("PASS")
    print("  " + m)
    return 0


def fail(m: str) -> int:
    print("FAIL")
    print("  " + m)
    return 1


def stripped(path: Path) -> str:
    """去掉整行注释，只看真代码。"""
    out = []
    for line in path.read_text(encoding="utf-8").splitlines():
        s = line.strip()
        if s.startswith("//") or s.startswith("*") or s.startswith("/*"):
            continue
        out.append(line)
    return "\n".join(out)


# ---------------------------------------------------------------- i0
def check_i0() -> int:
    fx = stripped(FIXTURES)
    if not re.search(r"export function initialCases\(\)\{return \{\};\}", fx):
        return fail("caseFixtures 里 initialCases() 不是 return {} —— 还在造案例")
    if not re.search(r"export function newCase\(", fx):
        return fail("caseFixtures 里没有 newCase() 结构模板（register 字段形状会断）")
    if "CASE-" in fx:
        return fail("caseFixtures 非注释代码里仍有 CASE-* 编号：\n" + "\n".join(
            l for l in fx.splitlines() if "CASE-" in l)[:800])
    for bad in ("'CASE-P'", "'CASE-T'", "'CASE-C'", "'CASE-X'", "'CASE-R'", "'CASE-S'"):
        if bad in fx:
            return fail(f"caseFixtures 仍有 {bad}")

    md = stripped(MODEL)
    pat = re.search(r"export const APPROVALS=Object\.freeze\(\{([^}]*\}\)?)", md)
    if not pat:
        return fail("caseModel 找不到 APPROVALS 定义")
    for need in ("publish:Object.freeze({})", "close:null", "cancel:null", "reopen:Object.freeze({})"):
        if need not in md:
            return fail(f"APPROVALS 缺 {need} —— 四类批准没有全部置空")
    if "approvedOriginals" in md:
        return fail("caseModel 仍引用 approvedOriginals（六案例下架后是空对象）")
    if "CASE-N" in md:
        return fail("caseModel 仍在 mint 假事项号 CASE-N")
    if "selected:''" not in md:
        return fail("initialState 仍默认选中某个案例")

    cmds = re.search(r"export const COMMANDS=\[([^\]]*)\]", md)
    labels = re.search(r"export const LABELS=\[([^\]]*)\]", md)
    if not cmds or not labels:
        return fail("找不到 COMMANDS / LABELS")
    nc = len([x for x in cmds.group(1).split(",") if x.strip()])
    nl = len([x for x in labels.group(1).split(",") if x.strip()])
    if nc != 15 or nl != 15:
        return fail(f"办理动作骨架被改：COMMANDS {nc} 条 / LABELS {nl} 条，应为 15/15")

    ws = stripped(WORKSPACE)
    for gone in ("CASE_MEASURES", "CASE_OWNERS", "CASE-"):
        if gone in ws:
            return fail(f"Workspace 非注释代码里仍有 {gone}")
    if "暂无改进事项" not in ws:
        return fail("Workspace 没有「暂无改进事项」空态")

    return ok(f"initialCases() 返空、newCase() 保留；APPROVALS 四类全空、无 approvedOriginals/CASE-N；"
              f"15/15 动作骨架在；Workspace 无旧案例写死表与 CASE-* 编号")


# ---------------------------------------------------------------- i1
def run_vitest(rel: str, expect_tests: int) -> tuple[bool, str]:
    out = subprocess.run(["./node_modules/.bin/vitest", "run", rel], cwd=str(RENDERER),
                         capture_output=True, text=True, timeout=600)
    text = (out.stdout or "") + (out.stderr or "")
    if out.returncode != 0:
        return False, text
    m = re.search(r"Tests\s+(\d+) passed \((\d+)\)", text)
    if not m:
        return False, "解析不到 vitest 结果：\n" + text
    if int(m.group(1)) != expect_tests or int(m.group(2)) != expect_tests:
        return False, f"通过 {m.group(1)}/{m.group(2)}，期望 {expect_tests}/{expect_tests}：\n" + text
    if "failed" in text.split("Tests")[-1]:
        return False, "有失败用例：\n" + text
    return True, text


def check_i1() -> int:
    good, text = run_vitest("src/pages/d/improvementCasesVisual/caseModelEmpty.test.ts", 6)
    if not good:
        return fail("空态模型测试未过：\n" + text.strip()[:2000])
    md = MODEL.read_text(encoding="utf-8")
    if "当前没有选中的改进事项" not in md or "真库暂无改进事项" not in md:
        return fail("模型层缺空态提示文案（测试可能是被别的原因放过的）")
    return ok("caseModelEmpty.test.ts 6/6：空集合下 15 个动作全部给明确提示、不生成对象；visibleCase/nextStep 空态")


# ---------------------------------------------------------------- i2
def check_i2() -> int:
    out = subprocess.run(
        ["node", str(RENDER), "/page/improvement-cases", "--wait", "3000",
         "--expect", r"暂无改进事项",
         "--absent", r"CASE-|当前已撤权</h2>",
         "--print-text", "/tmp/h3-page.txt",
         "--print-net", "/tmp/h3-net.txt"],
        cwd=str(REPO), capture_output=True, text=True, timeout=300,
    )
    text = (out.stdout or "") + (out.stderr or "")
    if out.returncode != 0:
        return fail("页面验收未过：\n" + text.strip())

    page = Path("/tmp/h3-page.txt").read_text(encoding="utf-8")
    if "真库改进事项口径" not in page:
        return fail("页面没有「真库改进事项口径」卡片")
    if "一条改进事项都没有" not in page:
        return fail("真库口径卡没有如实写 0 行：\n" + page[:600])
    if "本页不再预置案例" not in page:
        return fail("空态面板没有说明案例已下架")

    net = Path("/tmp/h3-net.txt").read_text(encoding="utf-8") if Path("/tmp/h3-net.txt").exists() else ""
    if "page/improvement-summary" not in net:
        return fail("页面没有调用 page/improvement-summary（服务未调，空态等于静态）")

    ws = WORKSPACE.read_text(encoding="utf-8")
    if "s.actor==='revoked'?'当前已撤权':'暂无改进事项'" not in ws:
        return fail("Workspace 没有把「已撤权」与「暂无事项」分开")
    if "runAction" not in ws:
        return fail("Workspace 不再接 runAction（动作骨架被删）")

    return ok("页面：真库 0 行口径卡 + 「暂无改进事项」空态 + 调 improvement-summary；无 CASE-*、无「已撤权」冒充")


# ---------------------------------------------------------------- i3
def check_i3() -> int:
    good, text = run_vitest("src/pages/d/improvementCasesVisual/improvementCases.test.ts", 6)
    if not good:
        return fail("F5 回归测试未过：\n" + text.strip()[:2000])
    if "newCase" not in (VIS / "improvementCases.test.ts").read_text(encoding="utf-8"):
        return fail("F5 测试没有用 newCase() 自建案例（还在吃 fixture 预置数据）")

    for t in (SERVER, RENDERER):
        tsc = t / "node_modules" / ".bin" / "tsc"
        if not tsc.exists():
            return fail(f"{t} 缺 tsc")
        out = subprocess.run([str(tsc), "--noEmit"], cwd=str(t), capture_output=True, text=True, timeout=900)
        if out.returncode != 0:
            return fail(f"{t.name} tsc 非 0：\n{((out.stdout or '') + (out.stderr or '')).strip()[:2000]}")

    return ok("F5 回归测试 6/6（改用 newCase 自建案例）；双端 tsc 0")


def main() -> int:
    which = sys.argv[1] if len(sys.argv) > 1 else ""
    fn = {"i0": check_i0, "i1": check_i1, "i2": check_i2, "i3": check_i3}.get(which)
    if not fn:
        raise SystemExit("用法: check-h3.py <i0|i1|i2|i3>")
    return fn()


if __name__ == "__main__":
    raise SystemExit(main())

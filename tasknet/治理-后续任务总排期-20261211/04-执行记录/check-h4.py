#!/usr/bin/env python3
"""H4 校验器：检验标准四案例入口保留、makeCase 造的本地资源数据改空态（B 类）。

用法：python3 check-h4.py <i0|i1|i2|i3>

  i0  静态：4 case / 5 resource / route 骨架在；forms 业务初值清空、无林工/周工/陈工、
      makeCase 无 LOCAL-* 草稿或未知 key、referencePlan 不造 LOCAL-PLAN-v3、
      Workspace 不再写死 HIST-2026 假历史且接 page/inspectionStandards。
  i1  模型：vitest standardsEmpty.test.ts 7/7（四案例 resources 全空、无假编号/人名）。
  i2  页面：/page/inspection-standards 点开「标准发布与检验准备」后四入口在，
      真库口径来自端点（7 检验项类型 / 0 标准 / 1 条检验项结构记录），
      无 HIST-2026 / 虚构人名 / LOCAL-*，网络里必须有 page/inspectionStandards。
  i3  standardsEmpty.test.ts 7/7 + 双端 tsc 0。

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

VIS = REPO / "client" / "renderer" / "src" / "pages" / "d" / "inspectionStandards"
MODEL = VIS / "standardsModel.ts"
WORKSPACE = VIS / "InspectionStandardsWorkspace.tsx"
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
    return "\n".join(l for l in path.read_text(encoding="utf-8").splitlines()
                     if not l.strip().startswith(("//", "*", "/*")))


# ---------------------------------------------------------------- i0
def check_i0() -> int:
    md = stripped(MODEL)

    cm = re.search(r"export const cases = \[(.*?)\];", md, re.S)
    if not cm or len(re.findall(r'\bid:\s*"', cm.group(1))) != 4:
        return fail("cases 不是 4 条（入口骨架被改）")
    for cid in ("normal", "missing", "changed", "unknown"):
        if f'id: "{cid}"' not in cm.group(1):
            return fail(f"cases 缺 {cid} 入口")
    rm = re.search(r"export const resourceDefinitions = \[(.*?)\n\];", md, re.S)
    if not rm or len(re.findall(r'\bid:\s*"', rm.group(1))) != 5:
        return fail("resourceDefinitions 不是 5 条")
    if 'title: "核范围与原来源"' not in md:
        return fail("route 办理骨架被删")

    fm = re.search(r"const forms = \{(.*?)\n\};", md, re.S)
    if not fm:
        return fail("找不到 forms 定义")
    for bad in ("0.90", "陈工", "SOP-2026", "WALL-2026", "2026-10-26T14:00", "无损尺寸采样法"):
        if bad in fm.group(1):
            return fail(f"forms 仍有预置业务数据 {bad}")
    if re.search(r':\s*"[^"\n]+"', fm.group(1)):
        return fail("forms 仍有非空字符串初值：\n" + "\n".join(
            l for l in fm.group(1).splitlines() if re.search(r':\s*"[^"\n]+"', l))[:600])

    if re.search(r"林工|周工|陈工", md):
        return fail("standardsModel 仍有虚构人名（非注释代码）")
    mk = re.search(r"function makeCase\(id\) \{(.*?)\n\}", md, re.S)
    if not mk:
        return fail("找不到 makeCase")
    blk = mk.group(1)
    for bad in ("LOCAL-", "unknown: id ===", 'methodStatus: id ===', 'methodControlVersion: "3"'):
        if bad in blk:
            return fail(f"makeCase 仍预置本机数据 {bad}")
    if "unknown: null" not in blk or 'methodStatus: ""' not in blk:
        return fail("makeCase 的 unknown / methodStatus 没有清空")
    if "LOCAL-PLAN-v3" in md:
        return fail("referencePlan 仍造 LOCAL-PLAN-v3 假既有计划")
    if "真库无已发布标准" not in md:
        return fail("currentStatus 空态文案缺失")
    if "本场景须先核齐客户标准原证据" not in md:
        return fail("missing 场景仍在用确定性断言句")

    ws = stripped(WORKSPACE)
    for bad in ("HIST-2026-INSP-09", "林工", "周工", "陈工", "LOCAL-"):
        if bad in ws:
            return fail(f"Workspace 非注释代码仍有 {bad}")
    if "useInspectionStandardSummary" not in ws or "stdSum.standards" not in ws:
        return fail("Workspace 没有接 page/inspectionStandards 真数（空态变成静态）")

    return ok("4 case / 5 resource / route 骨架在；forms 与 makeCase 零预置业务数据；无虚构人名/假编号；Workspace 接真端点")


# ---------------------------------------------------------------- i1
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


def check_i1() -> int:
    good, text = run_vitest("src/pages/d/inspectionStandards/standardsEmpty.test.ts", 7)
    if not good:
        return fail("空态模型测试未过：\n" + text.strip()[:2000])
    return ok("standardsEmpty.test.ts 7/7：四案例 resources 全空、无假编号/人名、referencePlan 不造假计划")


# ---------------------------------------------------------------- i2
def check_i2() -> int:
    out = subprocess.run(
        ["node", str(RENDER), "/page/inspection-standards",
         "--do", "click:标准发布与检验准备", "--wait", "2500",
         "--expect", r"4 个本地场景",
         "--absent", r"HIST-2026|林工|周工|陈工|LOCAL-",
         "--print-text", "/tmp/h4-page2.txt", "--print-net", "/tmp/h4-net.txt"],
        cwd=str(REPO), capture_output=True, text=True, timeout=300,
    )
    text = (out.stdout or "") + (out.stderr or "")
    if out.returncode != 0:
        return fail("页面验收未过：\n" + text.strip())

    page = Path("/tmp/h4-page2.txt").read_text(encoding="utf-8")
    for needle in ("老库检验项类型 7 个", "检验标准 0 条", "真库检验标准 0 条 / 检验项结构记录 1 条",
                   "编制一版标准，固定到检验任务", "标准来源缺证，保留编制",
                   "准备后来源变化，回原准备", "原开立检验结果未知"):
        if needle not in page:
            return fail(f"页面正文缺「{needle}」")
    if page.count("待编制 · 真库无已发布标准") < 4:
        return fail(f"四案例空态状态只出现 {page.count('待编制 · 真库无已发布标准')} 次（应 ≥4）")

    net = Path("/tmp/h4-net.txt").read_text(encoding="utf-8") if Path("/tmp/h4-net.txt").exists() else ""
    if "page/inspectionStandards" not in net:
        return fail("网络里没有 page/inspectionStandards（真库口径不是端点来的）")

    return ok("四入口可达 + 端点 7 类型/0 标准/1 结构记录上屏；无假历史与虚构人名；服务真调")


# ---------------------------------------------------------------- i3
def check_i3() -> int:
    good, text = run_vitest("src/pages/d/inspectionStandards/standardsEmpty.test.ts", 7)
    if not good:
        return fail("回归测试未过：\n" + text.strip()[:2000])
    for t in (SERVER, RENDERER):
        tsc = t / "node_modules" / ".bin" / "tsc"
        if not tsc.exists():
            return fail(f"{t} 缺 tsc")
        out = subprocess.run([str(tsc), "--noEmit"], cwd=str(t), capture_output=True, text=True, timeout=900)
        if out.returncode != 0:
            return fail(f"{t.name} tsc 非 0：\n{((out.stdout or '') + (out.stderr or '')).strip()[:2000]}")
    return ok("standardsEmpty.test.ts 7/7；双端 tsc 0")


def main() -> int:
    which = sys.argv[1] if len(sys.argv) > 1 else ""
    fn = {"i0": check_i0, "i1": check_i1, "i2": check_i2, "i3": check_i3}.get(which)
    if not fn:
        raise SystemExit("用法: check-h4.py <i0|i1|i2|i3>")
    return fn()


if __name__ == "__main__":
    raise SystemExit(main())

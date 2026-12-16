#!/usr/bin/env python3
"""H5 校验器：检验原值五场景入口保留、人名/假编号/假测量值清空（B 类）。

用法：python3 check-h5.py <i0|i1|i2|i3>

  i0  静态：5 场景 / 5 步路线 / 3 岗位视图骨架在；roles 无虚构人名；
      makeCase 零预置采样/尝试/原观察/保管地点；无 DEMO-* / 0.86/0.94 / OBS-2026。
  i1  模型：vitest inspectionModelEmpty.test.ts 5/5（空态、全动作不造假、办理链只用自填值）。
  i2  页面：/page/inspection 点「查看检验原值、结果选择与实样保管」后五场景标题全在，
      无虚构人名 / DEMO-* / 留样柜上屏。
  i3  inspectionModelEmpty.test.ts 5/5 + 双端 tsc 0。

判据只看实测：静态看剥离注释后的源码，运行时看 vitest，页面看 CDP 真渲染。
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

VIS = REPO / "client" / "renderer" / "src" / "pages" / "d" / "inspectionVisual"
MODEL = VIS / "inspectionModel.ts"
WORKSPACE = VIS / "InspectionWorkspace.tsx"
RENDER = REPO / "tasknet" / "scripts" / "render_click.mjs"
RENDERER = REPO / "client" / "renderer"
SERVER = REPO / "cloud" / "server"
FAKE = re.compile(r"DEMO-|林工|陈工|周工|王工|留样柜|0\.86|0\.94|OBS-2026")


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
    td = re.search(r"export const taskDefinitions = \[(.*?)\n\];", md, re.S)
    if not td or len(re.findall(r'\bid:\s*"', td.group(1))) != 5:
        return fail("taskDefinitions 不是 5 条（场景入口被改）")
    for cid in ("normal", "missing", "unknown", "retest", "changed"):
        if f'id: "{cid}"' not in td.group(1):
            return fail(f"缺场景入口 {cid}")
    wf = re.search(r"export const workflow = \[(.*?)\n\];", md, re.S)
    if not wf or len(re.findall(r'\btitle:\s*"', wf.group(1))) != 5:
        return fail("workflow 办理骨架不是 5 步")
    rl = re.search(r"export const roles = \[(.*?)\];", md, re.S)
    if not rl or len(re.findall(r'\bid:\s*"', rl.group(1))) != 3:
        return fail("岗位视图不是 3 个")
    if FAKE.search(md):
        return fail("inspectionModel 代码仍有：\n" + "\n".join(
            l[:200] for l in md.splitlines() if FAKE.search(l))[:800])

    mk = re.search(r"function makeCase\(id\) \{(.*?)\n\}", md, re.S)
    if not mk:
        return fail("找不到 makeCase")
    blk = mk.group(1)
    for need in ("collection: false", "attempt: null", "observations: []",
                 'keeper: ""', 'location: ""', 'retention: ""', 'draftValue: ""'):
        if need not in blk:
            return fail(f"makeCase 没有清空 {need}")

    ws = stripped(WORKSPACE)
    if FAKE.search(ws):
        return fail("InspectionWorkspace 代码仍有：\n" + "\n".join(
            l[:200] for l in ws.splitlines() if FAKE.search(l))[:800])
    if "first-observation" not in ws or "retest-observation" not in ws:
        return fail("观察编号显示没有改用语义键（还在认 DEMO-OBS-*）")
    return ok("5 场景 / 5 步路线 / 3 岗位骨架在；model 与 Workspace 无虚构人名、DEMO-*、假测量值与假库位")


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
    good, text = run_vitest("src/pages/d/inspectionVisual/inspectionModelEmpty.test.ts", 5)
    if not good:
        return fail("空态模型测试未过：\n" + text.strip()[:2000])
    return ok("inspectionModelEmpty.test.ts 5/5：五案例同源空态、全动作不造假、办理链只用操作者自填值")


# ---------------------------------------------------------------- i2
def check_i2() -> int:
    out = subprocess.run(
        ["node", str(RENDER), "/page/inspection",
         "--do", "click:查看检验原值、结果选择与实样保管", "--wait", "2500",
         "--expect", r"登记一件实样并完成原值记录",
         "--absent", r"林工|陈工|周工|王工|留样柜|DEMO-|OBS-2026",
         "--print-text", "/tmp/h5-page3.txt"],
        cwd=str(REPO), capture_output=True, text=True, timeout=300,
    )
    text = (out.stdout or "") + (out.stderr or "")
    if out.returncode != 0:
        return fail("页面验收未过：\n" + text.strip())
    page = Path("/tmp/h5-page3.txt").read_text(encoding="utf-8")
    titles = ["登记一件实样并完成原值记录", "有失败原值，同时存在缺测", "核原测量尝试的未知效果",
              "比较原测与复测，明确本集选择", "来源版本变化，回完整准备"]
    for t in titles:
        if t not in page:
            return fail(f"五场景里「{t}」没上屏")
    if "当前岗位：采样与保管岗" not in page:
        return fail("责任视图没有显示岗位职能名（可能仍是虚构人名）")
    return ok("五场景标题全部可达上屏；岗位显示职能名；无虚构人名 / DEMO-* / 假库位")


# ---------------------------------------------------------------- i3
def check_i3() -> int:
    good, text = run_vitest("src/pages/d/inspectionVisual/inspectionModelEmpty.test.ts", 5)
    if not good:
        return fail("回归测试未过：\n" + text.strip()[:2000])
    for t in (SERVER, RENDERER):
        tsc = t / "node_modules" / ".bin" / "tsc"
        if not tsc.exists():
            return fail(f"{t} 缺 tsc")
        out = subprocess.run([str(tsc), "--noEmit"], cwd=str(t), capture_output=True, text=True, timeout=900)
        if out.returncode != 0:
            return fail(f"{t.name} tsc 非 0：\n{((out.stdout or '') + (out.stderr or '')).strip()[:2000]}")
    return ok("inspectionModelEmpty.test.ts 5/5；双端 tsc 0")


def main() -> int:
    which = sys.argv[1] if len(sys.argv) > 1 else ""
    fn = {"i0": check_i0, "i1": check_i1, "i2": check_i2, "i3": check_i3}.get(which)
    if not fn:
        raise SystemExit("用法: check-h5.py <i0|i1|i2|i3>")
    return fn()


if __name__ == "__main__":
    raise SystemExit(main())

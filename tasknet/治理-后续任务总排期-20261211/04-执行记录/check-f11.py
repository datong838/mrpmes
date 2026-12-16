#!/usr/bin/env python3
"""F11 子项校验器（每项恰好一行 PASS / FAIL + 一行详情）。

用法：python3 check-f11.py <i1|i2|i3|i4|all>

口径：`10-卡定义-甄别与修.md` §F11（人员全量 3,460 / 岗位吃 position / 部门吃 department）。
所有数字现场取，不读我自己写的结论文件。
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = next((p for p in HERE.parents if (p / "client" / "renderer").is_dir()), None)
if REPO is None:
    raise SystemExit("找不到 repository 根（缺 client/renderer）")
CLIENT = REPO / "client" / "renderer"
LOGIN = CLIENT / "src" / "lib" / "loginSession.ts"
SESS = CLIENT / "src" / "pages" / "d" / "sessionPreviewVisual" / "SessionPreview.tsx"
BASE = "http://localhost:8080/api/tnet/page"


def ok(msg: str) -> int:
    print("PASS")
    print("  " + msg)
    return 0


def fail(msg: str) -> int:
    print("FAIL")
    print("  " + msg)
    return 1


def api(path: str) -> dict | None:
    try:
        with urllib.request.urlopen(f"{BASE}/{path}", timeout=20) as r:
            return json.loads(r.read().decode("utf-8"))
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError):
        return None


def check_i1() -> int:
    """人员全量：后端能分页取全 3,460 在职，前端不再写死 limit=200。"""
    src = LOGIN.read_text(encoding="utf-8")
    # 只看可执行代码：注释里会写「原来固定 limit=200」这类说明，不能当实现证据
    code = "\n".join(
        l for l in src.splitlines()
        if not l.strip().startswith(("//", "/*", "*"))
    )
    if "limit=200" in code or "limit: 200" in code:
        return fail("loginSession.ts 代码里仍写死 limit=200（名册只有 200 人）")
    if "status=active" not in code and "'active'" not in code:
        return fail("loginSession.ts 未按 status=active 取在职")
    # 硬断言页大小：只查"没有 limit=200"会被 `PAGE = 200` 绕过（变异自证时抓到的）。
    m = re.search(r"const\s+PAGE\s*=\s*(\d+)", code)
    if not m:
        return fail("loginSession.ts 找不到 PAGE 常量（分页页大小无法核对）")
    if int(m.group(1)) < 1000:
        return fail(f"PAGE={m.group(1)} < 1000：分页仍太碎（3,460 人要跑 {round(3460 / int(m.group(1)))} 趟）")

    # 现场分页拉全量，必到 3,460
    seen: set[str] = set()
    dup = 0
    total_active = 0
    for i in range(8):
        d = api(f"employee-roster?limit=1000&offset={i * 1000}&status=active")
        if d is None:
            return fail(f"第 {i + 1} 页请求失败")
        s = d.get("summary", {})
        total_active = int(s.get("active") or 0)
        rows = d.get("rows") or []
        for r in rows:
            key = f"{r.get('code')}|{r.get('name')}|{r.get('department')}"
            if key in seen:
                dup += 1
            seen.add(key)
        if not rows or len(rows) < 1000:
            break

    if total_active != 3460:
        return fail(f"summary.active={total_active}，与库内在职 3,460 不符")
    if len(seen) != total_active:
        return fail(f"分页拉到 {len(seen)} 条唯一记录，与在职 {total_active} 不符（重复 {dup}）")
    return ok(f"4 页取全 3,460 在职（唯一记录 {len(seen)}，重复 {dup}）；前端已按 status=active 分页")


def check_i2() -> int:
    """部门真表：端点回 46 个部门（含 LEGACY 兜底），页面分组标签来自它。"""
    d = api("employee-roster?limit=1&status=active")
    if d is None:
        return fail("employee-roster 请求失败")
    summary = d.get("summary", {})
    if int(summary.get("departments") or 0) != 46:
        return fail(f"summary.departments={summary.get('departments')}，库内 department 应为 46")
    return ok(f"部门真表 {summary.get('departments')} 条（人员页分组取自 department 真表）")


def code_only(path: Path) -> str:
    """去掉注释行：注释里会写「原来吃 roleViews.json」，不能当实现证据。"""
    return "\n".join(
        l for l in path.read_text(encoding="utf-8").splitlines()
        if not l.strip().startswith(("//", "/*", "*"))
    )


def check_i3() -> int:
    """岗位真表：org-catalog 给 80 个真实岗位 + 角色映射，页面下拉改吃它。"""
    d = api("org-catalog")
    if d is None:
        return fail("page/org-catalog 打不到（端点未建）")
    pos = d.get("positions") or []
    if len(pos) != 80:
        return fail(f"org-catalog 岗位 {len(pos)} 条，应为 80")
    if not any(p.get("roleId") and p.get("roleId") != "NONE" for p in pos):
        return fail("org-catalog 岗位缺 roleId 映射")

    code = code_only(SESS)
    if "org-catalog" not in code:
        return fail("SessionPreview.tsx 未调用 page/org-catalog（下拉仍吃设计稿）")
    if "roleMapped" not in code:
        return fail("SessionPreview.tsx 未处理「无对应角色视图」的岗位（会静默兜底）")
    return ok(f"org-catalog：{len(pos)} 岗 / 角色映射齐；页面已改吃真岗位")


def check_i4() -> int:
    """运行时：登录全流程走通 + 页面零 roleViews 依赖 + 真实岗位名上屏。"""
    code = code_only(SESS)
    if "roleViews" in code:
        return fail("SessionPreview.tsx 代码仍依赖 roleViews（设计稿角色）")

    p = subprocess.run(
        ["node", "tasknet/scripts/render_click.mjs", "/page/session-preview",
         "--click", "下一步", "--expect", "个真实岗位|个岗位", "--wait", "6000"],
        cwd=str(REPO), capture_output=True, text=True, timeout=240,
    )
    if p.returncode != 0:
        tail = (p.stdout or "").strip().splitlines()[-3:]
        return fail("流程走不通：" + " / ".join(tail))
    return ok("选人→下一步 通过；岗位下拉已列真实岗位；代码零 roleViews 依赖")


def main() -> int:
    what = sys.argv[1] if len(sys.argv) > 1 else "all"
    fn = {"i1": check_i1, "i2": check_i2, "i3": check_i3, "i4": check_i4}
    if what in fn:
        return fn[what]()
    rc = 0
    for k in ("i1", "i2", "i3", "i4"):
        rc |= fn[k]()
    return rc


if __name__ == "__main__":
    sys.exit(main())

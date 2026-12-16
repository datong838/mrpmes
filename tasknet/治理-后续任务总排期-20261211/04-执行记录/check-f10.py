#!/usr/bin/env python3
"""F10 子项校验器（每个子项输出恰好一行 PASS 或 FAIL + 一行详情）。

用法：python3 check-f10.py <i2|i3|all>

口径来源：`04-执行记录/F10-页面字段对齐表.md`（11 区块逐块对齐）。
所有断言都去**现场**取，不读我自己写的结论文件。
"""
from __future__ import annotations

import json
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
# 从脚本位置向上找含 client/renderer 的目录（不写死层级，挪目录不会坏）
REPO = next((p for p in HERE.parents if (p / "client" / "renderer").is_dir()), None)
if REPO is None:
    raise SystemExit("找不到 repository 根（缺 client/renderer）")
CLIENT = REPO / "client" / "renderer"
VIEWS = CLIENT / "src" / "pages" / "d" / "roleHome" / "roleViews.json"
ROLEHOME = CLIENT / "src" / "pages" / "d" / "roleHome" / "roleHome.tsx"
API = "http://localhost:8080/api/tnet/page/role-workbench-summary"


def ok(msg: str) -> int:
    print("PASS")
    print("  " + msg)
    return 0


def fail(msg: str) -> int:
    print("FAIL")
    print("  " + msg)
    return 1


def roles() -> list[dict]:
    return json.loads(VIEWS.read_text(encoding="utf-8"))["roles"]


def fetch(role_id: str) -> dict | None:
    try:
        with urllib.request.urlopen(f"{API}?role={role_id}", timeout=10) as r:
            return json.loads(r.read().decode("utf-8"))
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError):
        return None


def check_i2() -> int:
    """前端换源：样例待办清空 + 页面真的去请求端点（不是静态 import 兜底）。"""
    # ① 25 个角色的 tasks 必须全为空——留着就是静态演示数据
    dirty = [(r["id"], len(r.get("tasks") or [])) for r in roles() if r.get("tasks")]
    if dirty:
        return fail(f"roleViews.json 仍有样例待办：{dirty[:5]}{' …' if len(dirty) > 5 else ''}")

    # ② 页面必须真的发请求（liveClient/ fetch 调用），且指向 F10 建的端点
    src = ROLEHOME.read_text(encoding="utf-8")
    if "role-workbench-summary" not in src:
        return fail("roleHome.tsx 里没有 role-workbench-summary 调用 —— 换源没落地")
    if "useEffect" not in src:
        return fail("roleHome.tsx 没有 useEffect —— 请求不会在挂载/切岗时发出")

    # ③ 指标卡无源时必须显示「—」，不能是 `0 项`（0 意味着"查过确实是 0"）
    if "'—'" not in src and '"—"' not in src:
        return fail("roleHome.tsx 未见「—」占位 —— 无源指标会误显示 0 项")

    # ④ 粗略清点：任何 PDF/单号形态的样例残留都不该在页面组件里写死
    for bad in ("SC-2026", "PH-2026", "XS-2026"):
        if bad in src:
            return fail(f"roleHome.tsx 里仍写死样例单号 {bad}")

    return ok(f"25 角色 tasks 全空；roleHome 已接 role-workbench-summary 并在无源时显示 —")


def check_i3() -> int:
    """运行时验收：25 角色端点全 200、roleId 回显正确；有岗/无岗两类都要能区分。"""
    rs = roles()
    bad: list[str] = []
    with_pos = 0
    without_pos = 0
    total_head = 0
    for r in rs:
        d = fetch(r["id"])
        if d is None:
            bad.append(f"{r['id']}:HTTP失败")
            continue
        if d.get("roleId") != r["id"]:
            bad.append(f"{r['id']}:回显={d.get('roleId')}")
            continue
        if "pendingSupported" not in d:
            bad.append(f"{r['id']}:缺 pendingSupported 字段")
            continue
        if d.get("positionCount", 0) > 0:
            with_pos += 1
        else:
            without_pos += 1
        total_head += int(d.get("headcount") or 0)

    if bad:
        return fail(f"{len(bad)}/{len(rs)} 个角色端点异常：{bad[:6]}")

    # 真库结构必须能复现：O1 定版 73/80 岗可映射 25 角色，映射到的角色才有岗
    if with_pos < 19:
        return fail(f"只有 {with_pos} 个角色有岗位（O1 定版应为 19）—— 映射表可能被削弱")
    if without_pos < 1:
        return fail("所有角色都有岗，与 O1「80 岗只覆盖 19 个角色」不符 —— 疑似兜底填空")

    return ok(
        f"{len(rs)}/25 角色端点全 200；有岗 {with_pos} 个 / 无岗 {without_pos} 个；"
        f"在岗人数合计 {total_head:,}（去重前，同一人可跨岗）"
    )


def main() -> int:
    what = sys.argv[1] if len(sys.argv) > 1 else "all"
    if what == "i2":
        return check_i2()
    if what == "i3":
        return check_i3()
    rc = check_i2()
    rc |= check_i3()
    return rc


if __name__ == "__main__":
    sys.exit(main())

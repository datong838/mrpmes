#!/usr/bin/env python3
"""F15 校验器：检验五场景按 F14 同口径接真数，静态数字改端点读数。

用法：python3 check-f15.py <i0|i1|i2|i3>

  i0  静态：端点补 inspection / inspection_result / inspectionsReal 真数，
      inspectionVisual 两组件接 useInspectionReality，源码里写死的 0 张 / 0 条 / 4,610 / 40.0 / 39.8 归零。
  i1  端点：HTTP page/inspection-samples-reality 的七项计数与 psql 独立 count 逐项对账；
      vitest inspectionReality.test.ts 3/3（loading/error 不兜底 0）。
  i2  页面：默认 physical 面真数上屏且无假实测值；切 legacy 面五场景仍在并显示真库口径；
      网络记录里必须有 page/inspection-samples-reality。
  i3  同 3/3 + 双端 tsc 0。

判据只看实测：静态看源码，端点用 HTTP 与 psql 双算，页面看 CDP 真渲染 + 网络记录。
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
API = "http://localhost:8080/api/tnet/page/inspection-samples-reality"
VIS = REPO / "client" / "renderer" / "src" / "pages" / "d" / "inspectionVisual"
ENDPOINT = REPO / "cloud" / "server" / "src" / "page" / "inspection-samples-reality.page.ts"
HOOK = VIS / "useInspectionReality.ts"
LEGACY = VIS / "InspectionWorkspace.tsx"
PHYSICAL = VIS / "PhysicalMeasurementWorkspace.tsx"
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


def sql(q: str) -> list[str]:
    out = subprocess.run([PSQL, DB, "-t", "-A", "-F", "\x1f", "-c", q], capture_output=True, text=True, timeout=60)
    if out.returncode != 0:
        raise SystemExit("psql 失败: " + out.stderr.strip())
    return [c.strip() for c in out.stdout.strip().split("\x1f")]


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
    ep = ENDPOINT.read_text(encoding="utf-8")
    for need in ("from inspection where tenant_id=$1", "from inspection_result where tenant_id=$1",
                 "inspection_no not like 'LEGACY!_DEFAULT%'", "inspectionsReal: num(s.inspectionsReal, 0)"):
        if need not in ep:
            return fail(f"端点缺 {need}")
    # 真列名坑：id 是 uuid，不能拿来做 like；若有人改回去会 42883
    if re.search(r"inspection\s+where tenant_id=\$1\s*\n?\s*and id not like", ep):
        return fail("端点又用 uuid 列 id 做 like（实测会 42883）")

    if not HOOK.exists():
        return fail("缺 useInspectionReality.ts")
    hk = HOOK.read_text(encoding="utf-8")
    if "page/inspection-samples-reality" not in hk or "loading" not in hk or "error" not in hk:
        return fail("hook 没接端点或缺 loading/error 状态")
    for f in (LEGACY, PHYSICAL):
        src = f.read_text(encoding="utf-8")
        if "useInspectionReality" not in src:
            return fail(f"{f.name} 没有接真数 hook")
    ph = PHYSICAL.read_text(encoding="utf-8")
    for bad in ("真检验单 0 张", "quality_observation 0 条", "4,610", "39.8–40.2",
                "'01':'40.0'", "'02':'40.1'"):
        if bad in ph:
            return fail(f"PhysicalMeasurementWorkspace 仍写死 {bad}")
    lg = LEGACY.read_text(encoding="utf-8")
    if "describeInspectionReality(rz)" not in lg:
        return fail("五场景页没有把端点真数上屏")
    return ok("端点补 inspection/inspection_result/锚点真数；两组件接 hook；写死的 0 张/0 条/4,610/40.0/39.8 全清")


# ---------------------------------------------------------------- i1
def check_i1() -> int:
    with urllib.request.urlopen(API, timeout=30) as resp:
        if resp.status != 200:
            return fail(f"端点 HTTP {resp.status}")
        payload = json.loads(resp.read().decode("utf-8"))
    s = payload.get("summary") or {}
    want = sql(f"""
      select (select count(*)::int from quality_sampling_collection where tenant_id='{TENANT}'),
             (select count(*)::int from quality_sampling_requirement where tenant_id='{TENANT}'),
             (select count(*)::int from quality_observation where tenant_id='{TENANT}'),
             (select count(*)::int from quality_measurement_attempt where tenant_id='{TENANT}'),
             (select count(*)::int from quality_characteristic where tenant_id='{TENANT}'),
             (select count(*)::int from inspection where tenant_id='{TENANT}'),
             (select count(*)::int from inspection_result where tenant_id='{TENANT}'),
             (select count(*)::int from inspection where tenant_id='{TENANT}'
                and inspection_no not like 'LEGACY!_DEFAULT%' escape '!'),
             (select count(*)::int from goods_receipt where tenant_id='{TENANT}'),
             (select count(*)::int from material_lot where tenant_id='{TENANT}')""")[0]
    keys = ["collections", "requirements", "observations", "attempts", "characteristics",
            "inspections", "inspectionResults", "inspectionsReal", "receipts", "lots"]
    for k, v in zip(keys, want):
        if int(s.get(k, -1)) != int(v):
            return fail(f"{k}：端点 {s.get(k)} ≠ psql {v}")
    if int(s.get("inspections", 0)) != 1 or int(s.get("inspectionsReal", -1)) != 0:
        return fail("LEGACY 锚点口径不符：inspection 应 1、inspectionsReal 应 0")

    good, text = run_vitest("src/pages/d/inspectionVisual/inspectionReality.test.ts", 3)
    if not good:
        return fail("真数口径测试未过：\n" + text.strip()[:1500])
    return ok("端点 10 项计数与 psql 独立 count 全对齐；锚点单列；vitest 3/3（loading/error 不兜底 0）")


# ---------------------------------------------------------------- i2
def check_i2() -> int:
    a = subprocess.run(
        ["node", str(RENDER), "/page/inspection", "--wait", "3000",
         "--expect", r"本机对照 3 件（真库观察 0 条）",
         "--absent", r"40\.0 毫米|40\.1 毫米|39\.8–40\.2",
         "--print-net", "/tmp/f15-net.txt"],
        cwd=str(REPO), capture_output=True, text=True, timeout=300)
    if a.returncode != 0:
        return fail("默认 physical 面未过：\n" + ((a.stdout or "") + (a.stderr or "")).strip())

    b = subprocess.run(
        ["node", str(RENDER), "/page/inspection",
         "--do", "click:查看检验原值、结果选择与实样保管", "--wait", "2500",
         "--expect", r"真库：检验单 0 张（另有 1 行迁移锚点）",
         "--print-text", "/tmp/f15-page2.txt"],
        cwd=str(REPO), capture_output=True, text=True, timeout=300)
    if b.returncode != 0:
        return fail("legacy 五场景面未过：\n" + ((b.stdout or "") + (b.stderr or "")).strip())
    page = Path("/tmp/f15-page2.txt").read_text(encoding="utf-8")
    for t in ("登记一件实样并完成原值记录", "有失败原值，同时存在缺测", "核原测量尝试的未知效果",
              "比较原测与复测，明确本集选择", "来源版本变化，回完整准备"):
        if t not in page:
            return fail(f"五场景「{t}」没上屏")

    net = Path("/tmp/f15-net.txt").read_text(encoding="utf-8") if Path("/tmp/f15-net.txt").exists() else ""
    if "page/inspection-samples-reality" not in net:
        return fail("网络无 page/inspection-samples-reality（真数不是端点来的）")
    return ok("physical 面真数上屏且无假实测值；legacy 五场景仍在并显示真库口径；端点真调")


# ---------------------------------------------------------------- i3
def check_i3() -> int:
    good, text = run_vitest("src/pages/d/inspectionVisual/inspectionReality.test.ts", 3)
    if not good:
        return fail("回归测试未过：\n" + text.strip()[:1500])
    for t in (SERVER, RENDERER):
        tsc = t / "node_modules" / ".bin" / "tsc"
        if not tsc.exists():
            return fail(f"{t} 缺 tsc")
        out = subprocess.run([str(tsc), "--noEmit"], cwd=str(t), capture_output=True, text=True, timeout=900)
        if out.returncode != 0:
            return fail(f"{t.name} tsc 非 0：\n{((out.stdout or '') + (out.stderr or '')).strip()[:2000]}")
    return ok("inspectionReality.test.ts 3/3；双端 tsc 0")


def main() -> int:
    which = sys.argv[1] if len(sys.argv) > 1 else ""
    fn = {"i0": check_i0, "i1": check_i1, "i2": check_i2, "i3": check_i3}.get(which)
    if not fn:
        raise SystemExit("用法: check-f15.py <i0|i1|i2|i3>")
    return fn()


if __name__ == "__main__":
    raise SystemExit(main())

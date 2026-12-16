#!/usr/bin/env python3
"""F4 校验器：终端治理「仪表 1 台」是 LEGACY 锚点不是真表。

用法：python3 check-f4.py <i0|i1|i2|i3>

  i0  端点拆口径：page/terminal-governance-summary 返 metersReal=0 / metersAnchor=1 / meters=1，
      且与 psql 独立 filter count 一致
  i1  前端两处口径改实测：页面不出现「仪表 1 台」，出现「表计 0 台」与 LEGACY 锚点说明
  i2  老库设备台账同批确认：pubsbxx 100 / temp_sbxx 82 无 LEGACY 占位行；键名是 sbdm/sbmc（不是 code）
  i3  双端 tsc 0 + 该页冒烟无 error

判据只看实测：库用 psql 独立数，端点用 HTTP，页面用 CDP 真渲染。
"""
from __future__ import annotations

import json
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
API = "http://localhost:8080/api/tnet/page/terminal-governance-summary"
HOOK = REPO / "client" / "renderer" / "src" / "pages" / "d" / "terminalGovernanceVisual" / "useTerminalGovernanceSummary.ts"
WKS = REPO / "client" / "renderer" / "src" / "pages" / "d" / "terminalGovernanceVisual" / "TerminalGovernanceWorkspace.tsx"
RENDER = REPO / "tasknet" / "scripts" / "render_click.mjs"


def ok(m: str) -> int:
    print("PASS")
    print("  " + m)
    return 0


def fail(m: str) -> int:
    print("FAIL")
    print("  " + m)
    return 1


def sql(q: str) -> list[list[str]]:
    out = subprocess.run(
        [PSQL, DB, "-t", "-A", "-F", "\x1f", "-c", q], capture_output=True, text=True, timeout=60,
    )
    if out.returncode != 0:
        raise SystemExit("psql 失败: " + out.stderr.strip())
    return [[c.strip() for c in ln.split("\x1f")] for ln in out.stdout.strip().splitlines() if ln.strip()]


def summary() -> dict:
    with urllib.request.urlopen(API, timeout=30) as resp:
        if resp.status != 200:
            raise SystemExit(f"端点 HTTP {resp.status}")
        return json.loads(resp.read().decode("utf-8"))["summary"]


def render(*args: str, timeout: int = 300) -> tuple[int, str]:
    out = subprocess.run(["node", str(RENDER), *args], cwd=str(REPO), capture_output=True, text=True, timeout=timeout)
    return out.returncode, (out.stdout or "") + (out.stderr or "")


# ---------------------------------------------------------------- i0
def check_i0() -> int:
    s = summary()
    got = (s.get("metersReal"), s.get("metersAnchor"), s.get("meters"))
    if got != (0, 1, 1):
        return fail(f"端点口径不对：metersReal/metersAnchor/meters = {got}，期望 (0, 1, 1)")

    row = sql(
        "select count(*) filter (where code not like 'LEGACY!_DEFAULT%' escape '!'),"
        "       count(*) filter (where code like 'LEGACY!_DEFAULT%' escape '!'),"
        "       count(*) "
        f"from energy_meter where tenant_id='{TENANT}';"
    )[0]
    real, anchor, total = (int(x) for x in row)
    if (real, anchor, total) != (0, 1, 1):
        return fail(f"库独立 filter count = ({real},{anchor},{total})，与端点 {(0,1,1)} 不符")
    if int(s.get("meters", -1)) != total:
        return fail(f"端点 meters={s.get('meters')} 与库总行数 {total} 不符")

    return ok("端点 metersReal=0 / metersAnchor=1 / meters=1，与库 filter count 一致")


# ---------------------------------------------------------------- i1
def check_i1() -> int:
    hook = HOOK.read_text(encoding="utf-8")
    wks = WKS.read_text(encoding="utf-8")
    # 实现里不许再把总数当表计展示（只许出现 metersReal/metersAnchor）
    for name, src in (("hook", hook), ("workspace", wks)):
        for bad in ("real.meters}", "s.meters}", "${fmt(real.meters)", "${fmt(s.meters)"):
            if bad in src:
                return fail(f"{name} 仍在展示总数 metres：{bad}")

    rc, out = render(
        "/page/terminal-governance", "--wait", "2500",
        "--expect", r"表计 0 台",
        "--absent", r"仪表 1 台",
        "--print-text", "/tmp/f4-page.txt",
    )
    if rc != 0:
        return fail("页面验收未过：\n" + out.strip())

    text = Path("/tmp/f4-page.txt").read_text(encoding="utf-8")
    if "LEGACY" not in text and "锚点" not in text and "占位" not in text:
        return fail("页面没有说明那 1 行是 LEGACY 锚点/占位，等于只把 1 改成 0 没解释")

    return ok("页面显示「表计 0 台」，无「仪表 1 台」，且写明了 LEGACY 占位不是表计")


# ---------------------------------------------------------------- i2
def check_i2() -> int:
    for kind, want in (("legacy.full.pubsbxx", 100), ("legacy.full.temp_sbxx", 82)):
        n = int(sql(f"select count(*) from records_data where tenant_id='{TENANT}' and kind='{kind}';")[0][0])
        if n != want:
            return fail(f"{kind} 行数 {n}，期望 {want}")
        legacy = int(sql(
            f"select count(*) from records_data where tenant_id='{TENANT}' and kind='{kind}' "
            "and doc::text ilike '%LEGACY%';"
        )[0][0])
        if legacy:
            return fail(f"{kind} 含 {legacy} 行 LEGACY 占位，须按锚点拆分口径")
        keyed = int(sql(
            f"select count(*) from records_data where tenant_id='{TENANT}' and kind='{kind}' and doc ? 'sbdm';"
        )[0][0])
        if keyed != want:
            return fail(f"{kind} 里带 sbdm 键的只有 {keyed} 行，字段名前提不成立（不许猜键名）")

    return ok("pubsbxx 100 / temp_sbxx 82，LEGACY 占位 0 行；设备代码键是 sbdm（无 code 键）")


# ---------------------------------------------------------------- i3
def check_i3() -> int:
    for t in (REPO / "cloud" / "server", REPO / "client" / "renderer"):
        tsc = t / "node_modules" / ".bin" / "tsc"
        if not tsc.exists():
            return fail(f"{t} 缺 tsc")
        out = subprocess.run([str(tsc), "--noEmit"], cwd=str(t), capture_output=True, text=True, timeout=600)
        if out.returncode != 0:
            return fail(f"{t.name} tsc 非 0：\n{((out.stdout or '') + (out.stderr or '')).strip()[:2000]}")

    rc, out = render("/page/terminal-governance", "--wait", "2500", "--expect", r"终端|设备")
    if rc != 0:
        return fail("页面冒烟未过：\n" + out.strip())
    if "真库读取失败" in out:
        return fail("页面出现「真库读取失败」")

    return ok("双端 tsc 0；/page/terminal-governance 冒烟通过、无读取失败")


def main() -> int:
    which = sys.argv[1] if len(sys.argv) > 1 else ""
    fn = {"i0": check_i0, "i1": check_i1, "i2": check_i2, "i3": check_i3}.get(which)
    if not fn:
        raise SystemExit("用法: check-f4.py <i0|i1|i2|i3>")
    return fn()


if __name__ == "__main__":
    raise SystemExit(main())

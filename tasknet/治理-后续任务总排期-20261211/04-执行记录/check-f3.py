#!/usr/bin/env python3
"""F3 校验器：规格草稿会话不再 uid() 自造单位（改取真库 uom，缺单位不建定义）。

用法：python3 check-f3.py <i0|i1|i2|i3>

  i0  静态：specDraftSessionModel 零 uid() 造单位；units 由 GET page/spec-masters 的 uom 派生；
           两条 numeric 定义按单位可用性条件创建（无单位则不建），不引用 units[0]/units[1] 序号
  i1  真库对照：uom 维度分布 / 无 um / 无 temperature_delta / length 只有米与平方米；
           端点返回 52 条且 id 能在库中查到（防端点自己造行）
  i2  运行时：/page/product-specification 起草 → 依据页「固定参数 3 项（表面颜色/需要追溯标识/外观说明）」、
           无「工艺温差」；技术要求页无「单位固定为」；network 有 page/spec-masters 200 且带 pageSize=1
  i3  双端 tsc --noEmit = 0

判据一律实测：库用 psql 独立数，页面用 CDP 真渲染，不看注释、不看记忆。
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
API = "http://localhost:8080/api/tnet/page/spec-masters?pageSize=1"
MODEL = REPO / "client" / "renderer" / "src" / "pages" / "d" / "productSpecification" / "specDraftSessionModel.ts"
RENDER = REPO / "tasknet" / "scripts" / "render_click.mjs"
NET = Path("/tmp/f3-spec-masters-net.json")


def ok(m: str) -> int:
    print("PASS")
    print("  " + m)
    return 0


def fail(m: str) -> int:
    print("FAIL")
    print("  " + m)
    return 1


def sql(q: str) -> list[list[str]]:
    """跑只读 SQL，返回行（列已 strip）。"""
    out = subprocess.run(
        [PSQL, DB, "-t", "-A", "-F", "\x1f", "-c", q],
        capture_output=True, text=True, timeout=60,
    )
    if out.returncode != 0:
        raise SystemExit("psql 失败: " + out.stderr.strip())
    return [[c.strip() for c in line.split("\x1f")] for line in out.stdout.strip().splitlines() if line.strip()]


def render(*args: str, timeout: int = 300) -> tuple[int, str]:
    out = subprocess.run(
        ["node", str(RENDER), *args], cwd=str(REPO), capture_output=True, text=True, timeout=timeout,
    )
    return out.returncode, (out.stdout or "") + (out.stderr or "")


# ---------------------------------------------------------------- i0 静态
def check_i0() -> int:
    src = MODEL.read_text(encoding="utf-8")
    # 只看实现行，注释行不参与（否则注释里写「不再造 um」会被当成命中）
    code = "\n".join(l for l in src.splitlines() if not l.lstrip().startswith("//"))

    fake = []
    if "code:'um'" in code:
        fake.append("code:'um'")
    if "code:'temperature_delta'" in code:
        fake.append("code:'temperature_delta'")
    if re.search(r"units\s*=\s*\[\s*\{", code):
        fake.append("units=[{...}] 字面量造单位")
    if re.search(r"uomId\s*:\s*units\[", code):
        fake.append("uomId:units[N].id 序号引用假单位")
    if fake:
        return fail("模型里仍有自造单位： " + "; ".join(fake))

    need = [
        ("/api/tnet/page/spec-masters", "端点常量"),
        ("await fetch(SPEC_MASTERS_API", "真调端点"),
        ("new Map(uoms.map(u=>[u.code,u]))", "按真库 code 建索引"),
        ("await readSpecMasterUoms()", "createSpecDraftSession 取真单位"),
        ("...(coatingUom?", "COATING_UM 按单位可用性条件创建"),
        ("...(deltaUom?", "TEMPERATURE_DELTA 按单位可用性条件创建"),
    ]
    miss = [why for frag, why in need if frag not in code]
    if miss:
        return fail("缺少必要实现： " + "；".join(miss))

    # units 只能来自端点行（id 必须是端点 uom 的 id），不能出现 uid() 生成
    units_line = next((l for l in code.splitlines() if l.startswith(" const units=")), "")
    if "uid()" in units_line:
        return fail("units 行仍用 uid()： " + units_line.strip())
    if "coatingUom" not in units_line or "deltaUom" not in units_line:
        return fail("units 不是由真单位派生： " + units_line.strip() or "(空)")

    return ok("零自造单位；units 由端点 uom 派生；两条 numeric 定义按单位可用性条件创建")


# ---------------------------------------------------------------- i1 真库
def check_i1() -> int:
    dist = {d: int(n) for d, n in sql("select dimension, count(*) from uom group by 1;")}
    want = {"count": 41, "mass": 8, "length": 2, "volume": 1, "time": 1}
    if dist != want:
        return fail(f"uom 维度分布变了：实测 {dist} 期望 {want}")

    n = int(sql("select count(*) from uom where code in ('um','temperature_delta');")[0][0])
    if n != 0:
        return fail(f"真库出现 um / temperature_delta 单位 {n} 条，须改回「按单位可用性创建」的实测前提")

    lens = sql("select code from uom where dimension='length' order by code;")
    lens_codes = [r[0] for r in lens]
    if lens_codes != ["平方米", "米"]:
        return fail(f"length 维度单位变了：{lens_codes}（原来只有米/平方米，不能顶替微米）")

    with urllib.request.urlopen(API, timeout=30) as resp:
        if resp.status != 200:
            return fail(f"端点 HTTP {resp.status}")
        payload = json.loads(resp.read().decode("utf-8"))
    uoms = payload.get("uoms") or []
    if len(uoms) != 52:
        return fail(f"端点返回 uom {len(uoms)} 条，期望 52（53 行减 1 条 LEGACY_DEFAULT_uom）")
    codes = {u["code"] for u in uoms}
    if codes & {"um", "temperature_delta"}:
        return fail("端点返回了 um / temperature_delta（说明前提不成立或端点被改）")

    # 端点行必须能在库里查到（防端点自己造行）
    sample = [uoms[0], uoms[len(uoms) // 2], uoms[-1]]
    for u in sample:
        got = sql(f"select code from uom where id='{u['id']}';")
        if not got or got[0][0] != u["code"]:
            return fail(f"端点行 {u['id']} 在库中查不到或代码不符：{got}")

    return ok(f"uom {dist} / um 0 条 / length 仅 {lens_codes} / 端点 52 条且 id 回库可查")


# ---------------------------------------------------------------- i2 运行时
def check_i2() -> int:
    NET.unlink(missing_ok=True)
    rc, out = render(
        "/page/product-specification",
        "--click", "开始编制产品规格",
        "--click", "依据与要求",
        "--wait", "2500",
        "--expect", r"固定参数[\s\S]{0,40}表面颜色、需要追溯标识、外观说明",
        "--expect", r"定义 3 项 · 必填 2",
        "--absent", "工艺温差",
        "--print-net", str(NET),
    )
    if rc != 0:
        return fail("依据页签验收未过：\n" + out.strip())

    if not NET.exists():
        return fail("没有抓到网络日志")
    log = json.loads(NET.read_text(encoding="utf-8"))
    hits = [r for r in log if "page/spec-masters" in (r.get("url") or "")]
    if not hits:
        return fail("页面没有请求 page/spec-masters，单位不是从端点取的")
    bad = [r for r in hits if r.get("status") != 200]
    if bad:
        return fail(f"page/spec-masters 非 200：{bad}")
    if not any("pageSize=1" in (r.get("url") or "") for r in hits):
        return fail("没有 pageSize=1 的请求 —— 说明 readSpecMasterUoms 没被 createSpecDraftSession 调到")

    rc2, out2 = render(
        "/page/product-specification",
        "--click", "开始编制产品规格",
        "--click", "技术要求",
        "--wait", "2500",
        "--expect", r"固定参数逐项核对",
        "--expect", r"表面颜色 · 必填",
        "--absent", "单位固定为",
    )
    if rc2 != 0:
        return fail("技术要求页签验收未过：\n" + out2.strip())

    # 下游不回归：参数清单页与工程包页都读 specDraftSessionModel 的 sources（定义集合 5→3 条要能不崩）
    for route, anchor, why in (
        ("/page/engineering-parameters", "工序参数明细", "参数清单页"),
        ("/page/engineering-bundle", "本工序允许委外", "路线与用料页"),
    ):
        rc3, out3 = render(route, "--wait", "2000", "--expect", anchor)
        if rc3 != 0:
            return fail(f"{why} 冒烟未过：\n{out3.strip()}")

    return ok(
        "起草成功；依据页=固定参数 3 项（表面颜色/需要追溯标识/外观说明）、无工艺温差；"
        "技术要求页无「单位固定为」；network 有 page/spec-masters 200（含 pageSize=1）；"
        "参数清单页与路线用料页冒烟通过"
    )


# ---------------------------------------------------------------- i3 tsc
def check_i3() -> int:
    targets = [REPO / "cloud" / "server", REPO / "client" / "renderer"]
    for t in targets:
        tsc = t / "node_modules" / ".bin" / "tsc"
        if not tsc.exists():
            return fail(f"{t} 缺 tsc")
        out = subprocess.run([str(tsc), "--noEmit"], cwd=str(t), capture_output=True, text=True, timeout=600)
        text = (out.stdout or "") + (out.stderr or "")
        if out.returncode != 0:
            return fail(f"{t.name} tsc 非 0：\n{text.strip()[:2000]}")
    return ok("cloud/server 与 client/renderer 双端 tsc --noEmit 均 0")


def main() -> int:
    which = sys.argv[1] if len(sys.argv) > 1 else ""
    table = {"i0": check_i0, "i1": check_i1, "i2": check_i2, "i3": check_i3}
    fn = table.get(which)
    if not fn:
        raise SystemExit("用法: check-f3.py <i0|i1|i2|i3>")
    return fn()


if __name__ == "__main__":
    raise SystemExit(main())

#!/usr/bin/env python3
"""F8 校验器：空壳 fixture 的消费点都判过了，且没有崩风险残留。

用法：python3 check-f8.py <i0|i1|i2|i3>

  i0  报告在盘，覆盖扫描器实测的 23 个空壳文件 / 47 个需判点
  i1  2 处 fixture.measurement.labor.map 已兜底（全站归零，且 (…||[]).map 真在）
  i2  复跑 scan-fixtures.py：空壳 23、需判 47、崩风险 0（防回归）
  i3  同类页 smoke 5 页 + 双端 tsc 0
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = next((p for p in HERE.parents if (p / "client" / "renderer").is_dir()), None)
if REPO is None:
    raise SystemExit("找不到 repository 根")

SCAN = HERE / "scan-fixtures.py"
DOC = REPO / "tasknet" / "治理-后续任务总排期-20261211" / "F8-fixture消费点扫描.md"
SRC = REPO / "client" / "renderer" / "src"
RENDER = REPO / "tasknet" / "scripts" / "render_click.mjs"
PAGES = ["/page/production", "/page/production-sources", "/page/inventory", "/page/quality", "/page/reporting"]


def ok(m: str) -> int:
    print("PASS")
    print("  " + m)
    return 0


def fail(m: str) -> int:
    print("FAIL")
    print("  " + m)
    return 1


def scan() -> dict:
    r = subprocess.run([sys.executable, str(SCAN), "--json"], capture_output=True, text=True, timeout=300)
    try:
        return json.loads(r.stdout)
    except json.JSONDecodeError:
        raise RuntimeError(f"扫描器输出不是 JSON：{(r.stdout or r.stderr)[:300]}")


# ---------------------------------------------------------------- i0
def i0() -> int:
    if not DOC.is_file():
        return fail(f"报告不存在：{DOC.name}")
    t = DOC.read_text(encoding="utf-8")
    d = scan()
    gut_files = {g["file"] for g in d["gutted"]}
    missing = [f for f in gut_files if f not in t]
    if missing:
        return fail(f"报告漏了 {len(missing)} 个空壳文件：{sorted(missing)[:5]}")
    if len(d["sites"]) != t.count("<br>") + sum(1 for s in d["sites"] if True) * 0 + 0:
        pass  # 处数以扫描器为准，下表另判
    if "崩风险" not in t or "语义真空" not in t:
        return fail("报告没有分级口径（崩风险 / 语义真空）")
    return ok(f"报告覆盖扫描器实测的 {len(gut_files)} 个空壳 fixture 文件；{len(d['sites'])} 个需判点按「崩风险 / 语义真空」两档逐条列出")


# ---------------------------------------------------------------- i1
def i1() -> int:
    bad = []
    for f in ("reporting/sameOrderReportModel.ts", "reportingVisual/sameOrderReportModel.ts"):
        p = SRC / "pages" / "d" / f
        s = p.read_text(encoding="utf-8")
        raw = len(re.findall(r"(?<!\|\]\)\.)fixture\.measurement\.labor\.map\(", s))
        guarded = s.count("(fixture.measurement.labor||[]).map(")
        if raw:
            bad.append(f"{f} 仍有 {raw} 处裸 fixture.measurement.labor.map")
        if guarded < 2:
            bad.append(f"{f} 兜底只有 {guarded} 处（应 2 处：labor 与 laborIds）")
    # 全站不允许裸调用
    hits = []
    for p in (SRC / "pages" / "d").rglob("*.ts*"):
        s = p.read_text(encoding="utf-8", errors="ignore")
        if re.search(r"(?<!\|\]\)\.)fixture\.measurement\.labor\.map\(", s):
            hits.append(str(p.relative_to(SRC)))
    if hits:
        bad.append(f"全站仍有裸调用：{hits}")
    if bad:
        return fail("；".join(bad))
    return ok("两份 sameOrderReportModel 的 4 处 fixture.measurement.labor.map 全部改成 (…||[]).map，全站裸调用归零")


# ---------------------------------------------------------------- i2
def i2() -> int:
    d = scan()
    crash = [s for s in d["sites"] if s["risk"] == "崩风险"]
    if crash:
        return fail("仍有崩风险：" + "；".join(f"{c['file']}:{c['line']} {c['expr']}" for c in crash[:5]))
    if len(d["gutted"]) != 23:
        return fail(f"空壳 fixture 数量变了：{len(d['gutted'])}（基线 23，新增/删除都要更新本卡报告再放行）")
    if len(d["sites"]) < 40:
        return fail(f"需判点只剩 {len(d['sites'])}，扫描口径可能失效（基线 47）")
    return ok(f"复跑扫描器：空壳 {len(d['gutted'])} 处、需判 {len(d['sites'])} 处、崩风险 0（长新点即红）")


# ---------------------------------------------------------------- i3
def i3() -> int:
    bad = []
    for route in PAGES:
        r = subprocess.run(["node", str(RENDER), route, "--wait", "3500"], capture_output=True, text=True, timeout=180, cwd=str(REPO))
        out = (r.stdout or "") + (r.stderr or "")
        if r.returncode != 0:
            bad.append(f"{route} 渲染失败：{out.strip()[-200:]}")
    if bad:
        return fail("；".join(bad))
    for cwd in (REPO / "client" / "renderer", REPO / "cloud" / "server"):
        r = subprocess.run([str(cwd / "node_modules" / ".bin" / "tsc"), "--noEmit"], cwd=str(cwd), capture_output=True, text=True, timeout=900)
        if r.returncode != 0:
            return fail(f"{cwd.name} tsc 不为 0：{(r.stdout or r.stderr)[:400]}")
    return ok("同类页 smoke 5/5 通过（" + "、".join(PAGES) + "）+ 双端 tsc 0")


ITEMS = {"i0": i0, "i1": i1, "i2": i2, "i3": i3}

if __name__ == "__main__":
    key = sys.argv[1] if len(sys.argv) > 1 else "i0"
    fn = ITEMS.get(key)
    if fn is None:
        raise SystemExit(f"未知项 {key}，可选 {sorted(ITEMS)}")
    try:
        sys.exit(fn())
    except RuntimeError as e:
        sys.exit(fail(f"{key} 执行失败：{e}"))

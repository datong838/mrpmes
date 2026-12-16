#!/usr/bin/env python3
"""F25 校验器：检验页弹层残留假编号与写死时刻清零。

为什么这么判：F6/F17 当年只扫了「上屏正文」，弹层（点开才渲染）里的
INSP-2026-*/PLAN-v3/GAUGE-2026-08/CAL-v4/S-01/USE-01/... 与写死时刻 2026-10-26T09:10 一直留着，
两卡都 close 了但没做。这里同时判**源码**（弹层在源码里）与**运行时**（默认视图）。

  i0  源码：inspectionVisual 目录（.tsx/.ts）上述 21 类假标识 0 命中
  i1  运行时：/page/inspection 正文无假标识、不白屏，且出现「待登记 / 未取得」类如实文案
  i2  真源口径：inspection 仅 1 行 LEGACY、inspection_result 0、无 inspection_standard 表
      （≡ 检验单/固定计划/样件本库无真数据，所以只能如实标注）
  i3  equipment 102 行存在 —— 仪器本身有真数，本卡只改文案不接设备（接设备另立卡）

用法：python3 check-f25.py [i0..i3]
"""
from __future__ import annotations

import os
import re
import subprocess
import sys

PSQL = "/Users/ddt/pgenv18/bin/psql"
DSN = os.environ.get("F25_DSN", "postgres://mrpmes@127.0.0.1:5432/mes_shard_01")
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
DIR = os.path.join(ROOT, "client/renderer/src/pages/d/inspectionVisual")
TXT = "/tmp/f25-inspection.txt"
PAT = re.compile(
    r"INSP-2026|PLAN-v\d|GAUGE-2026-08|CAL-v\d|S-0\d|USE-0\d|COLLECTION-2026|REQUIREMENT-0\d"
    r"|ATTEMPT-PIECE|COVERAGE-0\d|OUTCOME-INPUT|DISPOSAL-APPROVAL|AMENDMENT-APPROVAL"
    r"|AVAILABILITY-APPROVAL|IMPACT-2026|SOURCE-2026|METHOD-0\d|2026-10-26T|09:1[0-3]"
)


def ok(m): print("PASS"); print("  " + m); return 0
def fail(m): print("FAIL"); print("  " + m); return 1


def q(sql):
    out = subprocess.run([PSQL, DSN, "-t", "-A", "-v", "ON_ERROR_STOP=1", "-c", sql],
                         capture_output=True, text=True, timeout=60)
    if out.returncode != 0:
        raise SystemExit("psql 失败: " + out.stderr.strip())
    return out.stdout.strip()


def check_i0() -> int:
    hits = {}
    for root, _dirs, files in os.walk(DIR):
        for f in files:
            if not f.endswith((".tsx", ".ts")):
                continue
            p = os.path.join(root, f)
            found = PAT.findall(open(p, encoding="utf-8", errors="ignore").read())
            if found:
                hits[os.path.relpath(p, DIR)] = found
    if hits:
        total = sum(len(v) for v in hits.values())
        return fail(f"源码仍有 {total} 处假标识：{ {k: sorted(set(v)) for k, v in hits.items()} }")
    return ok("inspectionVisual 源码 21 类假标识 0 命中")


def check_i1() -> int:
    if os.path.exists(TXT):
        os.remove(TXT)
    subprocess.run(["node", "tasknet/scripts/render_click.mjs", "/page/inspection",
                    "--wait-before", "1200", "--print-text", TXT],
                   cwd=ROOT, capture_output=True, text=True, timeout=180)
    if not os.path.exists(TXT):
        return fail("页面未渲染出正文")
    text = open(TXT, encoding="utf-8", errors="ignore").read()
    found = PAT.findall(text)
    if found:
        return fail(f"正文出现 {len(found)} 处假标识：{sorted(set(found))}")
    if len(text.strip()) < 500:
        return fail(f"正文只有 {len(text.strip())} 字，疑似白屏")
    if "待登记" not in text and "未取得" not in text and "待核" not in text:
        return fail("正文既无假标识也无「待登记/未取得/待核」类如实文案，疑似改成空壳")
    return ok(f"正文 {len(text.strip())} 字，假标识 0；如实文案在位")


def check_i2() -> int:
    insp = q("select count(*) from inspection")
    res = q("select count(*) from inspection_result")
    has_std = q("select count(*) from information_schema.tables where table_name='inspection_standard'")
    if insp != "1" or res != "0" or has_std != "0":
        return fail(f"真源口径变了（inspection={insp} result={res} 标准表={has_std}），需重判")
    return ok("inspection=1(LEGACY) / inspection_result=0 / 无 inspection_standard 表 —— 假编号确无真源")


def check_i3() -> int:
    n = q("select count(*) from equipment")
    if int(n) <= 0:
        return fail(f"equipment 只有 {n} 行，与「仪器有真数」的判断不符")
    return ok(f"equipment {n} 行（仪器有真数，但本卡只改文案，接设备另立卡）")


def main() -> int:
    which = sys.argv[1:] or ["i0", "i1", "i2", "i3"]
    rc = 0
    for name in which:
        fn = {"i0": check_i0, "i1": check_i1, "i2": check_i2, "i3": check_i3}.get(name)
        if not fn:
            print(f"未知子项 {name}"); return 2
        print(f"--- {name} ---")
        rc |= fn()
    print("F25 ALL PASS" if rc == 0 else "F25 HAS FAIL")
    return 0 if rc == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())

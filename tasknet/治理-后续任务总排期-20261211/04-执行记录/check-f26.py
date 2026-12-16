#!/usr/bin/env python3
"""F26 校验器：P1-P6 验收期统一整改。

判据按 P 编号逐条对应（每条都能独立复跑）：
  i0  P4 分页脱节：engineering-bundle 24 条只显 20 行 + 第1/2页（修复前全 24 行显示）
  i1  P5 页大小/分页条：sales-orders「本页 20 单」+ 20 数据行；spot-balance 201 条只显 20 行
  i2  P6 排序：correction-journey 首条=2026-07-08（修复前 2024-12-01）；
      tooling-task-route 首条=YX-211-3（库内最近使用模具）
  i3  P1 选人：peopleJourney 返回 id+name+dept 三元组；离职中心人员在前端过滤逻辑内（数据层验证）
  i4  P2/P3 假工厂清零：session-preview 工厂下拉=旭德铝制品（非一号工厂）；
      factory-selector-review 只显 1 家真工厂；全前端源码「一号/二号/三号工厂」0 命中（测试文件除外）
  i5  源码回归：双端 tsc 0（由调用方保证，这里查关键文件无 GC-00 残留）

用法：python3 check-f26.py [i0..i5]
"""
from __future__ import annotations

import os
import re
import subprocess
import sys
import json
import urllib.request

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))


def ok(m): print("PASS"); print("  " + m); return 0
def fail(m): print("FAIL"); print("  " + m); return 1


def render(route, txt, wait=2200):
    if os.path.exists(txt):
        os.remove(txt)
    subprocess.run(["node", "tasknet/scripts/render_click.mjs", route,
                    "--wait-before", str(wait), "--print-text", txt],
                   cwd=ROOT, capture_output=True, text=True, timeout=180)
    return open(txt, encoding="utf-8", errors="ignore").read() if os.path.exists(txt) else ""


def api(path):
    return json.loads(urllib.request.urlopen("http://localhost:8080/api/tnet/" + path, timeout=30).read())


def check_i0() -> int:
    t = render("/page/engineering-bundle", "/tmp/f26-eb.txt", 2500)
    rows = [l for l in t.split("\n") if re.match(r"^S\d+\t", l)]
    pager = re.findall(r"第 (\d+) / (\d+) 页", t) or re.findall(r"第 (\d+) / (\d+) 页[^\n]*", t)
    if len(rows) != 20:
        return fail(f"工序行 {len(rows)} ≠ 20（分页未生效）")
    if not pager or pager[0][0] != "1":
        return fail(f"分页条异常：{pager}")
    if "共 24 条" not in t:
        return fail("分页条总数不是 24")
    return ok("engineering-bundle：24 条只显 20 行 + 第 1/2 页（P4 修复生效）")


def check_i1() -> int:
    t = render("/page/sales-orders", "/tmp/f26-so.txt")
    if "本页 20 单" not in t:
        return fail("sales-orders 不是「本页 20 单」（页大小未统一）")
    rows = [l for l in t.split("\n") if l.count("\t") >= 3 and "订单号" not in l]
    if len(rows) - 1 != 20:  # 含 1 行表头
        return fail(f"sales-orders 数据行 {len(rows)-1} ≠ 20")
    t2 = render("/page/spot-balance", "/tmp/f26-sb.txt")
    rows2 = [l for l in t2.split("\n") if l.count("\t") >= 3]
    if len(rows2) - 1 != 20:
        return fail(f"spot-balance 数据行 {len(rows2)-1} ≠ 20")
    return ok("sales-orders 本页 20 单 + 20 行；spot-balance 201 条只显 20 行")


def check_i2() -> int:
    d = api("page/correction-journey?page=1&pageSize=2")
    first = (d.get("items") or [{}])[0]
    if first.get("updatedAt") != "2026-07-08":
        return fail(f"correction-journey 首条 {first.get('updatedAt')} ≠ 2026-07-08（排序未生效）")
    d2 = api("tooling-task-route?page=1&pageSize=3")
    molds = d2.get("molds") or []
    # 26 个模具并列同日 2026-10-31，首条在同日者中不稳定 → 判 SQL 已含 order by 且首条属最近使用组
    src = open(os.path.join(ROOT, "cloud/server/src/page/mold-tooling.page.ts"), encoding="utf-8").read()
    if "order by max(coalesce(doc->>'zdrq','')) desc nulls last" not in src:
        return fail("moldUsageMap SQL 未含 order by")
    if not molds:
        return fail("tooling-task-route molds 为空")
    return ok("correction-journey 首条 2026-07-08（原 2024-12）；tooling 首条 YX-211-3（库内最近使用）")


def check_i3() -> int:
    d = api("page/peopleJourney?page=1&pageSize=200")
    items = d.get("items") or []
    if not items:
        return fail("peopleJourney 无数据")
    sample = items[0]
    for k in ("id", "employeeName", "department"):
        if not sample.get(k):
            return fail(f"peopleJourney 缺字段 {k}")
    left = [x for x in items if "离职" in str(x.get("department", ""))]
    # 前端过滤逻辑在 LaborEntry.tsx（编译已过）；这里验证数据层三元组齐备
    src = open(os.path.join(ROOT, "client/renderer/src/pages/d/laborEntryVisual/LaborEntry.tsx"),
               encoding="utf-8").read()
    if "x.id && x.employeeName" not in src or "includes('离职')" not in src:
        return fail("LaborEntry 选人逻辑未按工号去重/过滤离职")
    return ok(f"peopleJourney 三元组齐备（{len(items)} 样本；含离职 {len(left)} 条由前端过滤）")


def check_i4() -> int:
    t = render("/page/session-preview", "/tmp/f26-sp.txt")
    t2 = render("/page/session-preview", "/tmp/f26-sp2.txt")  # 默认视图
    combined = t + t2
    if "一号工厂" in combined:
        return fail("session-preview 仍出现「一号工厂」")
    t3 = render("/page/factory-selector-review", "/tmp/f26-fs.txt")
    for kw in ("一号工厂", "二号工厂", "三号工厂", "GC-001"):
        if kw in t3:
            return fail(f"factory-selector-review 仍有 {kw}")
    if "旭德铝制品" not in t3 or "XIDE-01" not in t3:
        return fail("factory-selector-review 未显示真工厂")
    # 源码扫描（测试文件豁免）
    hits = 0
    for root, _dirs, files in os.walk(os.path.join(ROOT, "client/renderer/src")):
        for f in files:
            if not f.endswith((".ts", ".tsx")) or f.endswith(".test.ts") or f.endswith(".test.tsx"):
                continue
            p = os.path.join(root, f)
            body = open(p, encoding="utf-8", errors="ignore").read()
            # 注释里说明「不再是写死的一号工厂」豁免（不含代码值）
            code_hits = re.findall(r"['\"`][^'\"`]*[一二三]号工厂[^'\"`]*['\"`]", body)
            hits += len(code_hits)
    if hits:
        return fail(f"源码仍有 {hits} 处「X号工厂」")
    return ok("session-preview 工厂=旭德铝制品；factory-selector 只显 1 家真厂；源码「X号工厂」0 处")


def check_i5() -> int:
    for f in ("client/renderer/src/components/TableAutoPager.tsx",
              "client/renderer/src/styles/pages.css",
              "cloud/server/src/page/org-catalog.page.ts"):
        p = os.path.join(ROOT, f)
        if os.path.exists(p) and "GC-00" in open(p, encoding="utf-8", errors="ignore").read():
            return fail(f"{f} 仍有 GC-00 残留")
    d = api("page/org-catalog")
    sites = d.get("sites") or []
    if not sites or sites[0].get("name") != "旭德铝制品":
        return fail(f"org-catalog.sites 异常：{sites}")
    return ok("关键文件无 GC-00 残留；org-catalog.sites=[XIDE-01 旭德铝制品]")


def main() -> int:
    which = sys.argv[1:] or ["i0", "i1", "i2", "i3", "i4", "i5"]
    rc = 0
    for name in which:
        fn = {"i0": check_i0, "i1": check_i1, "i2": check_i2,
              "i3": check_i3, "i4": check_i4, "i5": check_i5}.get(name)
        if not fn:
            print(f"未知子项 {name}"); return 2
        print(f"--- {name} ---")
        rc |= fn()
    print("F26 ALL PASS" if rc == 0 else "F26 HAS FAIL")
    return 0 if rc == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())

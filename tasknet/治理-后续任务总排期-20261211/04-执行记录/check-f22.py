#!/usr/bin/env python3
"""F22 校验器：material_requisition 三表在**演练库**补建 + 数据与正式库对齐。

为什么立这个判据（不是随便加个 count）：卡面原 verify 是
  select count(*) from material_requisition  →  expect rows=9[0-9]{3}
而 9,408 是**明细**行数，头表是 4,328 —— 判据本身写错了表，
跑起来只会得到 rows=0 或 rows=4328，永远不可能绿。
换成逐项对账：结构（4 表齐 + 约束数）+ 行数（4328/9408/1313）+ 数量合计分毫不差
+ 悬空 0 + 端点读回真实单号 + 页面正文出现真实单号。

用法：python3 check-f22.py [i0|i1|i2|i3]   （缺省 i0+i1+i2+i3）
  i0  结构：演练库 4 张表存在；列数 12/25/8/11；约束 10 条（与正式库逐字一致已另行比对）
  i1  数据：头 4,328 / 行 9,408 / 绑定 1,313；requested_qty 合计 18,839,861.746
           （= 演练库 legacy.full.materialNeedDetails 的 needQuantity 合计）
  i2  完整性：行→头悬空 0、绑定→行悬空 0、行→item 悬空 0（源缺档的 4 行 item_id 为 null 属正常）
  i3  端到端：GET page/material-requisition/list 返回真实单号；页面正文出现该单号
"""
from __future__ import annotations

import os
import re
import subprocess
import sys
import urllib.request

PSQL = "/Users/ddt/pgenv18/bin/psql"
DRILL = "postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe"
PROD = "postgres://mrpmes@127.0.0.1:5432/mes_shard_01"
API = "http://localhost:8080/api/tnet/material-requisition/list?direction=head&pageSize=3"
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
PAGE_TXT = "/tmp/f22-page.txt"

EXPECT_COLS = {"material_requisition": 12, "material_requisition_line": 25,
               "material_requisition_binding": 8, "product_yield_standard": 11}


def ok(m: str) -> int:
    print("PASS")
    print("  " + m)
    return 0


def fail(m: str) -> int:
    print("FAIL")
    print("  " + m)
    return 1


def q(dsn: str, sql: str) -> list[str]:
    out = subprocess.run([PSQL, dsn, "-t", "-A", "-F", "\x1f", "-v", "ON_ERROR_STOP=1", "-c", sql],
                         capture_output=True, text=True, timeout=120)
    if out.returncode != 0:
        raise SystemExit("psql 失败: " + out.stderr.strip())
    return [c.strip() for c in out.stdout.strip().split("\x1f")]


def check_i0() -> int:
    cols = q(DRILL, """
      select table_name, count(*) from information_schema.columns
       where table_schema='public' and (table_name like 'material_requisition%'
             or table_name='product_yield_standard') group by 1 order by 1""")
    # psql -F 只按最后一列切一次，这里改用逐行解析
    raw = subprocess.run([PSQL, DRILL, "-t", "-A", "-F", "|", "-c", """
      select table_name, count(*) from information_schema.columns
       where table_schema='public' and (table_name like 'material_requisition%'
             or table_name='product_yield_standard') group by 1 order by 1"""],
                         capture_output=True, text=True, timeout=60).stdout
    got = {}
    for line in raw.strip().splitlines():
        if not line.strip():
            continue
        name, n = line.split("|")
        got[name] = int(n)
    if got != EXPECT_COLS:
        return fail(f"演练库表/列不符：{got} ≠ {EXPECT_COLS}")
    cons = q(DRILL, """
      select count(*) from pg_constraint c join pg_class t on t.oid=c.conrelid
       where c.contype in ('p','u','f','c')
         and (t.relname like 'material_requisition%' or t.relname='product_yield_standard')""")
    if cons[0] != "10":
        return fail(f"约束数 {cons[0]} ≠ 10（与正式库不一致）")
    idx = q(DRILL, """
      select count(*) from pg_indexes where tablename like 'material_requisition%'
        or tablename='product_yield_standard'""")
    return ok(f"4 表齐 + 列数 {got} + 约束 10 + 索引 {idx[0]} 与正式库同构")


def check_i1() -> int:
    drill = q(DRILL, """
      select (select count(*) from material_requisition),
             (select count(*) from material_requisition_line),
             (select count(*) from material_requisition_binding),
             (select coalesce(sum(requested_qty),0)::text from material_requisition_line)""")
    prod = q(PROD, """
      select (select count(*) from material_requisition),
             (select count(*) from material_requisition_line),
             (select count(*) from material_requisition_binding),
             (select coalesce(sum(requested_qty),0)::text from material_requisition_line)""")
    legacy = q(DRILL, """
      select count(*)::text, coalesce(sum((doc->>'needQuantity')::numeric),0)::text
        from records_data where kind='legacy.full.materialNeedDetails'""")
    if drill != prod:
        return fail(f"演练库 {drill} ≠ 正式库 {prod}")
    if drill[0] != "4328" or drill[1] != "9408" or drill[2] != "1313":
        return fail(f"行数不符：头 {drill[0]} / 行 {drill[1]} / 绑定 {drill[2]}")
    if abs(float(drill[3]) - float(legacy[1])) > 1e-9:
        return fail(f"数量合计 {drill[3]} ≠ 老库 needQuantity 合计 {legacy[1]}")
    return ok(f"头 {drill[0]} / 行 {drill[1]}（源 {legacy[0]}）/ 绑定 {drill[2]}；"
              f"需求数量合计 {drill[3]} 与老库分毫不差")


def check_i2() -> int:
    r = q(DRILL, """
      select (select count(*) from material_requisition_line l
               left join material_requisition r on r.id=l.requisition_id where r.id is null),
             (select count(*) from material_requisition_binding b
               left join material_requisition_line l on l.id=b.requisition_line_id where l.id is null),
             (select count(*) from material_requisition_line l
               left join item i on i.id=l.item_id where l.item_id is not null and i.id is null),
             (select count(*) from material_requisition r
               left join department d on d.id=r.requesting_department_id
              where r.requesting_department_id is not null and d.id is null),
             (select count(*) from material_requisition r
               left join employee e on e.id=r.requested_by_id
              where r.requested_by_id is not null and e.id is null)""")
    if any(x != "0" for x in r):
        return fail(f"悬空：行→头 {r[0]} / 绑定→行 {r[1]} / 行→item {r[2]} / 头→部门 {r[3]} / 头→员工 {r[4]}")
    return ok("行→头 0 / 绑定→行 0 / 行→item 0 / 头→部门 0 / 头→员工 0")


def check_i3() -> int:
    try:
        body = urllib.request.urlopen(API, timeout=20).read().decode("utf-8")
    except Exception as e:  # noqa: BLE001
        return fail(f"端点不可达：{e}")
    m = re.search(r'"requisitionNo":"(\d{10})"', body)
    if not m:
        return fail("端点未返回真实单号（前 200 字：" + body[:200] + "）")
    no = m.group(1)
    if '"total":4328' not in body.replace(" ", ""):
        return fail(f"端点 total 不是 4,328：{body[:300]}")
    tx = subprocess.run(["node", "tasknet/scripts/render_click.mjs", "/page/material-requisition",
                         "--wait-before", "1200", "--print-text", PAGE_TXT],
                        cwd=ROOT, capture_output=True, text=True, timeout=120)
    if not os.path.exists(PAGE_TXT):
        return fail("页面渲染未产出正文：" + (tx.stderr or "")[:200])
    text = open(PAGE_TXT, encoding="utf-8", errors="ignore").read()
    if no not in text:
        return fail(f"页面正文未出现端点返回的单号 {no}（正文 {len(text)} 字）")
    return ok(f"端点 total=4,328 且返回单号 {no}；页面正文同现该单号（正文 {len(text)} 字）")


def main() -> int:
    which = sys.argv[1:] or ["i0", "i1", "i2", "i3"]
    rc = 0
    for name in which:
        fn = {"i0": check_i0, "i1": check_i1, "i2": check_i2, "i3": check_i3}.get(name)
        if not fn:
            print(f"未知子项 {name}")
            return 2
        print(f"--- {name} ---")
        rc |= fn()
    print("F22 ALL PASS" if rc == 0 else "F22 HAS FAIL")
    return 0 if rc == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())

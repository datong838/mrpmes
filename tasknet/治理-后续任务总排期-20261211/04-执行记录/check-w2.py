#!/usr/bin/env python3
"""F23（W2）校验器：route_revision 粒度重构。

为什么这么判（每条都对应探针里实测到的坑）：
  · 只数 route_revision 行数会掩盖「一工序一路线」——所以要求 **真实路线恰好 1,386**（code = 型号#模号）；
  · 删表重建会把 69,322 条作业的引用打断——所以要求 work_operation 悬空 **0**；
  · step_no 过去是源工序序号（step_no=1 只有 1,460 行），所以要求每路线 **1..N 连续**；
  · 端点的 note 里曾写死「16,661」，重构后会变成假话——所以要求端点 note 现读 1,460 且不含 16,661。

用法：python3 check-w2.py [i0..i5]（缺省全跑）
"""
from __future__ import annotations

import json
import os
import subprocess
import sys
import urllib.request

PSQL = "/Users/ddt/pgenv18/bin/psql"
DRILL = os.environ.get("W2_DSN", "postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe")
API = "http://localhost:8080/api/tnet/page/"


def ok(m: str) -> int:
    print("PASS")
    print("  " + m)
    return 0


def fail(m: str) -> int:
    print("FAIL")
    print("  " + m)
    return 1


def q(sql: str) -> list[list[str]]:
    out = subprocess.run([PSQL, DRILL, "-t", "-A", "-F", "\x1f", "-v", "ON_ERROR_STOP=1", "-c", sql],
                         capture_output=True, text=True, timeout=120)
    if out.returncode != 0:
        raise SystemExit("psql 失败: " + out.stderr.strip())
    return [line.split("\x1f") for line in out.stdout.strip().splitlines() if line.strip()]


def check_i0() -> int:
    rows = q("""
      select conname from pg_constraint
       where conrelid='route_revision'::regclass and contype='u' order by 1""")
    names = [r[0] for r in rows]
    if 'route_revision_tenant_id_spec_revision_id_code_revision_no_uq' not in names:
        return fail(f"新唯一键缺失，现有唯一键：{names}")
    if 'route_revision_tenant_id_spec_revision_id_revision_no_uq' in names:
        return fail("旧唯一键 (spec, revision_no) 还在，多路线型号仍然放不下")
    return ok("唯一键已放宽为 (tenant, spec, code, revision_no)，旧键已移除")


def check_i1() -> int:
    rows = q("""
      select
        (select count(*) from route_revision where code ~ '^[^#]+#[^#]+$'),
        (select count(*) from route_revision where code like '%##%'),
        (select count(*) from route_revision where code like '%LEGACY%'),
        (select count(*) from route_revision),
        (select count(*) from records_data where kind='legacy.full.produceComGy')""")[0]
    real, placeholder, anchor, total, comgy = (int(x) for x in rows)
    if real != 1386:
        return fail(f"真实路线 {real} ≠ 1,386")
    if placeholder != 73 or comgy != 74:
        return fail(f"组合工序占位 {placeholder}（源 produceComGy 组合 {comgy}）不符合实测口径")
    if anchor != 1 or total != real + placeholder + anchor:
        return fail(f"路线构成异常：真实 {real} + 占位 {placeholder} + 锚点 {anchor} ≠ 总数 {total}")
    return ok(f"真实路线 {real} + 组合工序占位 {placeholder}（源 {comgy} 组）+ 锚点 {anchor} = {total}")


def check_i2() -> int:
    rows = q("""
      select (select count(*) from route_step),
             (select count(*) from route_step s join route_revision r on r.id=s.route_revision_id
                where r.code ~ '^[^#]+#[^#]+$'),
             (select count(*) from (
                select s.route_revision_id from route_step s join route_revision r on r.id=s.route_revision_id
                 where r.code ~ '^[^#]+#[^#]+$'
                 group by 1 having min(step_no)<>1 or max(step_no)<>count(*)) z)""")[0]
    total, on_real, bad = (int(x) for x in rows)
    if total != 16493 or on_real != 16347:
        return fail(f"工序 {total}（真实路线上 {on_real}）≠ 16,493 / 16,347")
    if bad != 0:
        return fail(f"真实路线上有 {bad} 条路线序号不是 1..N 连续")
    chain = q("""
      select string_agg(coalesce(ot.code,'?') || ':' || s.step_no, ',' order by s.step_no)
      from route_revision r join route_step s on s.route_revision_id=r.id
      left join operation_type ot on ot.id=s.operation_type_id
      where r.code='XD-01-0067#normalPmno'""")[0][0]
    expect = "00:1,37:2,25:3,31:4,1:5,44:6,16:7,15:8,5:9,24:10,4:11,41:12,36:13"
    if chain != expect:
        return fail(f"样例链与源不一致：{chain}")
    return ok(f"工序 {total}（真实路线 {on_real}），序号全 1..N 连续；样例链 XD-01-0067#normalPmno 与源 13 道逐位相同")


def check_i3() -> int:
    rows = q("""
      select
        (select count(*) from work_operation w left join route_step s
            on s.id=w.route_step_id and s.tenant_id=w.tenant_id where s.id is null),
        (select count(*) from work_operation),
        (select count(*) from work_operation w join route_step s on s.id=w.route_step_id
            join route_revision r on r.id=s.route_revision_id where r.code like '%LEGACY%'),
        (select count(*) from bom_line b left join route_step s on s.id=b.route_step_id
            where b.route_step_id is not null and s.id is null),
        (select count(*) from route_dependency d left join route_step s
            on s.id=d.predecessor_step_id where s.id is null)""")[0]
    orphan, wtotal, on_anchor, bom_orphan, dep_orphan = (int(x) for x in rows)
    if orphan or bom_orphan or dep_orphan:
        return fail(f"引用悬空：作业 {orphan} / bom_line {bom_orphan} / route_dependency {dep_orphan}")
    if wtotal != 69322 or on_anchor != 69322:
        return fail(f"作业引用分布异常：总 {wtotal}，挂锚点 {on_anchor}")
    return ok(f"作业 {wtotal} 条全部仍挂在锚点工序上，悬空 0；bom_line / route_dependency 悬空 0")


def check_i4() -> int:
    # 两库的可回填面本来就不同（演练库 production_order.spec_revision_id 全指锚点/空，
    # 正式库有 8,589 张解析到真实规格），所以不按固定数字判，而判「语义完备」：
    #   闭合 + 「还能判定出路线的工单」一个都不许留在锚点。
    rows = q("""
      select
        (select count(*) from production_order o join route_revision r on r.id=o.route_revision_id
           where r.code ~ '^[^#]+#[^#]+$'),
        (select count(*) from production_order o join route_revision r on r.id=o.route_revision_id
           where r.code like '%LEGACY%'),
        (select count(*) from production_order),
        (select count(*) from production_order o
           join route_revision r on r.id=o.route_revision_id and r.code like '%LEGACY%'
           join (select distinct doc->>'wfddbh' wf, doc->>'cpdm' cpdm,
                        coalesce(nullif(doc->>'pmno',''),'normalPmno') pmno
                   from records_data where kind='legacy.full.khddnr') kh on kh.wf=o.order_no
          where exists (select 1 from route_revision rr where rr.code=kh.cpdm||'#'||kh.pmno)),
        (select count(*) from production_order o
           join product_spec_revision pr on pr.id=o.spec_revision_id
           join product_spec ps on ps.id=pr.spec_id
           join route_revision r on r.id=o.route_revision_id and r.code like '%LEGACY%'
           join (select split_part(code,'#',1) wlxh, count(*) n
                   from route_revision where code ~ '^[^#]+#[^#]+$' group by 1) rc
             on rc.wlxh = split_part(ps.code,'#',1) and rc.n = 1
          where ps.code not like 'LEGACY%'),
        (select count(*) from production_order o
           join product_spec_revision pr on pr.id=o.spec_revision_id
           join product_spec ps on ps.id=pr.spec_id
           join route_revision r on r.id=o.route_revision_id and r.code like '%LEGACY%'
           join (select split_part(code,'#',1) wlxh, count(*) n
                   from route_revision where code ~ '^[^#]+#[^#]+$' group by 1) rc
             on rc.wlxh = split_part(ps.code,'#',1) and rc.n > 1
          where ps.code not like 'LEGACY%')""")[0]
    real, anchor, total, missed_wf, missed_spec, multi_no_pmno = (int(x) for x in rows)
    if real + anchor != total:
        return fail(f"工单分类不闭合：真实 {real} + 锚点 {anchor} ≠ {total}")
    if missed_wf or missed_spec:
        return fail(f"还有可判定的工单留在锚点：按订单行 {missed_wf} / 按规格 {missed_spec}")
    if real < 8000:
        return fail(f"回填到真实路线的工单只有 {real}，低于实测下界 8,000")
    return ok(f"工单：真实路线 {real} / 锚点 {anchor} / 合计 {total}；"
              f"可判定却留在锚点的 0 张（多路线型号缺模号的 {multi_no_pmno} 张属如实保留）")


def check_i5() -> int:
    for page, key in (("production-sources-summary", "routeRevisions"),
                      ("engineering-change-summary", "routeRevisions")):
        body = urllib.request.urlopen(API + page, timeout=20).read().decode("utf-8")
        d = json.loads(body)
        n = d["summary"][key]
        note = d.get("note", "")
        if n != 1460:
            return fail(f"{page}.{key}={n} ≠ 1,460")
        if "16,661" in note:
            return fail(f"{page} 的 note 仍写死 16,661")
        if "1,460" not in note:
            return fail(f"{page} 的 note 未反映当前读数 1,460：{note[:120]}")
    return ok("两个统计端点的读数与文案都取当前值（1,460），不再出现写死的 16,661")


def main() -> int:
    which = sys.argv[1:] or ["i0", "i1", "i2", "i3", "i4", "i5"]
    rc = 0
    for name in which:
        fn = {"i0": check_i0, "i1": check_i1, "i2": check_i2,
              "i3": check_i3, "i4": check_i4, "i5": check_i5}.get(name)
        if not fn:
            print(f"未知子项 {name}")
            return 2
        print(f"--- {name} ---")
        rc |= fn()
    print("W2 ALL PASS" if rc == 0 else "W2 HAS FAIL")
    return 0 if rc == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())

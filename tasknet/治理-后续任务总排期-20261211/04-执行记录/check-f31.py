#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""F31 判据：P1 数据层治理（7 真人回填 + 影子/拼接串降级 + ④改判验证）。"""
import os, subprocess, sys

PSQL = "/Users/ddt/pgenv18/bin/psql"
DSN = os.environ.get("F31_DSN", "postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe")
rc = 0
def ok(m): print(f"  ✓ {m}")
def fail(m):
    global rc; rc |= 1; print(f"  ✗ {m}")
def q(sql):
    return subprocess.run([PSQL, DSN, "-At", "-c", sql], capture_output=True, text=True).stdout.strip()

SEVEN = "('161004006','180918004','190320005','190507006','190917007','200224002','230625018')"

def i0():
    print("[i0] ① 7 真人回填（name+department 按 pubygxx）")
    n = q(f"select count(*) from employee where code in {SEVEN} and name<>code and department_id<>(select id from department where code='LEGACY_DEFAULT_department')")
    if n != "7": return fail(f"回填 {n} ≠ 7")
    # 逐人核对真名
    checks = q(f"select count(*) from employee e join records_data r on r.kind='legacy.full.pubygxx' and r.doc->>'ygdm'=e.code where e.code in {SEVEN} and e.name=r.doc->>'ygxm'")
    if checks != "7": return fail(f"名字与 pubygxx 一致 {checks} ≠ 7")
    ok("7 人 name=pubygxx 真名、部门=真部门")

def i1():
    print("[i1] ①连带：5,570 报工归真人（外键不动自动生效）")
    n = q(f"select count(*) from labor_entry l join employee e on e.id=l.employee_id where e.code in {SEVEN}")
    if n != "5570": return fail(f"报工行 {n} ≠ 5,570")
    # 且这些人不再是 LEGACY 部门
    bad = q(f"select count(*) from labor_entry l join employee e on e.id=l.employee_id where e.code in {SEVEN} and e.department_id=(select id from department where code='LEGACY_DEFAULT_department')")
    if bad != "0": return fail(f"仍挂 LEGACY 的报工 {bad} 行")
    ok("5,570 行全部归真部门（范海青-制造一科 2,638 等）")

def i2():
    print("[i2] ②/③ 影子+拼接串降级（LEGACY active=0）")
    a = q("select count(*) from employee where department_id=(select id from department where code='LEGACY_DEFAULT_department') and status='active'")
    if a != "0": return fail(f"LEGACY active {a} ≠ 0")
    left = q("select count(*) from employee where department_id=(select id from department where code='LEGACY_DEFAULT_department') and status='left'")
    if left != "3004": return fail(f"LEGACY left {left} ≠ 3,004")
    # 降级不删行：总行数不变
    total = q("select count(*) from employee")
    if total != "4030": return fail(f"employee 总数 {total} ≠ 4,030（删了行）")
    ok("LEGACY 3,004 全 left、0 active；总行数 4,030 不变（未删行）")

def i3():
    print("[i3] 全库 active 修正后口径")
    a = q("select count(*) from employee where status='active'")
    if a != "456": return fail(f"全库 active {a} ≠ 456")
    ok("全库 active=456（= 4,030 − 570 老离职 − 3,004 兜底，两库一致）")

def i4():
    print("[i4] ④ 改判验证：组合事实已由 labor_entry 承载")
    n = q("""select count(*) from production_report pr
      join records_data r on r.kind='legacy.full.produceFinishDetails' and r.key=pr.origin_event_key
      join labor_entry l on l.report_id=pr.id
      where r.doc->>'workers' like '%,%'""")
    if n == "0": return fail("拼接串报工的 labor_entry 为 0（事实丢失）")
    # shared_labor_group 保持 0（命令态表不灌）
    slg = q("select count(*) from shared_labor_group")
    if slg != "0": return fail(f"shared_labor_group {slg} 行（应为 0——命令态表不伪造灌入）")
    ok(f"拼接串报工已展开 {n} 行 labor_entry（真员工）；shared_labor_group 保持 0（命令态表不伪造）")

for fn in (i0, i1, i2, i3, i4):
    fn()
print("F31 ALL PASS" if rc == 0 else "F31 HAS FAIL")
sys.exit(rc)

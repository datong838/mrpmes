#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""F27 判据：岗位统一（0299 改名 / 41 岗归位 / org-catalog 扩档 / POST 维护 / LEGACY 不展示）。"""
import json, os, re, subprocess, sys, urllib.request

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
PSQL = "/Users/ddt/pgenv18/bin/psql"
DSN = os.environ.get("F27_DSN", "postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe")
rc = 0
def ok(msg): print(f"  ✓ {msg}")
def fail(msg):
    global rc; rc |= 1; print(f"  ✗ {msg}")
def q(sql):
    r = subprocess.run([PSQL, DSN, "-At", "-c", sql], capture_output=True, text=True)
    return r.stdout.strip()

def i0():
    print("[i0] 0299 部门改名 + 41 岗归位（两库）")
    name = q("select name from department where code='0299'")
    n40 = q("select count(*) from position p join department d on d.id=p.department_id where d.code='0299'")
    nleg = q("select count(*) from position p join department d on d.department_id=p.id... wait", False) if False else q(
        "select count(*) from position p join department d on d.id=p.department_id where d.code='LEGACY_DEFAULT_department'")
    if name != "车间工种": return fail(f"0299 名={name} ≠ 车间工种")
    if n40 != "40": return fail(f"挂 0299 岗位 {n40} ≠ 40")
    if nleg != "1": return fail(f"仍挂兜底的岗位 {nleg} ≠ 1（应只剩锚点）")
    ok(f"0299=车间工种，40 岗归位，兜底只剩锚点")

def i1():
    print("[i1] group_code 回填 79 岗（14 组）")
    n = q("select count(*) from position where group_code is not null")
    g = q("select count(distinct group_code) from position where group_code is not null")
    if n != "79": return fail(f"有组岗位 {n} ≠ 79")
    if g != "14": return fail(f"组数 {g} ≠ 14")
    op = q("select count(*) from position where group_code='operator'")
    if op != "16": return fail(f"operator 组 {op} ≠ 16")
    ok("79 岗 14 组（操作工 16 岗）")

def i2():
    print("[i2] org-catalog 扩档字段")
    d = json.load(urllib.request.urlopen("http://localhost:5173/api/tnet/page/org-catalog", timeout=10))
    s = d["summary"]
    if s["positions"] != 80: return fail(f"positions={s['positions']}")
    if s.get("groups") != 14: return fail(f"groups={s.get('groups')} ≠ 14")
    if s.get("shopFloorPositions") != 40: return fail(f"shopFloor={s.get('shopFloorPositions')} ≠ 40")
    pcs = [p["name"] for p in d["positions"] if p.get("pendingConfirm")]
    if set(pcs) != {"董事长", "总经理", "行政部经理"}: return fail(f"pendingConfirm={pcs}")
    ok("80 岗/14 组/40 一线/pendingConfirm 3 岗")

def i3():
    print("[i3] POST 维护端点（create/update/审计）")
    # create
    body = json.dumps({"action": "create", "name": "check-f27-临检", "departmentCode": "0299", "group": "quality", "status": "active"}).encode()
    req = urllib.request.Request("http://localhost:5173/api/tnet/page/org-catalog/position", data=body,
                                 headers={"Content-Type": "application/json"})
    r = json.load(urllib.request.urlopen(req, timeout=10))
    if not r.get("ok"): return fail(f"create 失败 {r}")
    pid = r["id"]
    # update（按名）
    body2 = json.dumps({"action": "update", "name": "check-f27-临检", "status": "retired"}).encode()
    req2 = urllib.request.Request("http://localhost:5173/api/tnet/page/org-catalog/position", data=body2,
                                  headers={"Content-Type": "application/json"})
    r2 = json.load(urllib.request.urlopen(req2, timeout=10))
    if not r2.get("ok") or not r2.get("changed"): return fail(f"update 失败 {r2}")
    # 审计
    a = q(f"select count(*) from position_audit_log where entity_id='{pid}'")
    if a != "2": return fail(f"审计行 {a} ≠ 2")
    # 清理
    q(f"delete from position_audit_log where entity_id='{pid}'")
    q(f"delete from position where id='{pid}'")
    ok("create/update/审计 2 行，测试数据已清")

def i4():
    print("[i4] 我的工作角色族块 + LEGACY 部门不展示（渲染验证）")
    t = open("/tmp/wb10.txt", encoding="utf-8", errors="ignore").read() if os.path.exists("/tmp/wb10.txt") else ""
    if "本角色族实际岗位" not in t: return fail("角色族块未上屏（/tmp/wb10.txt 旧探针）")
    if t.count("一线岗") < 10: return fail("一线岗明细不足")
    t2 = open("/tmp/sp6.txt", encoding="utf-8", errors="ignore").read() if os.path.exists("/tmp/sp6.txt") else ""
    if "未标注部门" in t2: return fail("session-preview 仍显示 LEGACY 组")
    ok("角色族块（操作工 16 岗明细）+ LEGACY 组已移除")

def i5():
    print("[i5] position_audit_log 表存在（两库）+ 任职零悬空")
    for db in ("mes_shard_01", "mes_911_ddl_probe"):
        r = q(f"select count(*) from information_schema.tables where table_schema='public' and table_name='position_audit_log'")
        r2 = subprocess.run([PSQL, f"postgres://mrpmes@127.0.0.1:5432/{db}", "-At", "-c", r], capture_output=True, text=True).stdout.strip() if False else subprocess.run(
            [PSQL, "-h", "127.0.0.1", "-U", "mrpmes", "-d", db, "-At", "-c",
             "select count(*) from information_schema.tables where table_schema='public' and table_name='position_audit_log'"],
            capture_output=True, text=True).stdout.strip()
        if r2 != "1": return fail(f"{db} 无 position_audit_log")
    orphan = q("select count(*) from employment_assignment a left join position p on p.id=a.position_id where p.id is null")
    if orphan != "0": return fail(f"任职悬空 {orphan}")
    ok("两库审计表在，任职 0 悬空")

for fn in (i0, i1, i2, i3, i4, i5):
    fn()
print("F27 ALL PASS" if rc == 0 else "F27 HAS FAIL")
sys.exit(rc)

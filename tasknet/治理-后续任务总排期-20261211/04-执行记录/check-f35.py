#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""F35 · 我的工作按人按岗还原（P11）判据

[i1] my-work 于清松（工号 141012006）：真岗位=模具工/ROLE-12；本角色族在岗=3（只计 active）；
     本人近90天无记录（hasRecords=false）；待办 supported=false 且给原因
[i2] my-work 王瑞华（210901042）：有报工/工时；工序带真实名称（pubgyxx 字典）
[i3] role-workbench-summary?role=ROLE-09：headcount 等于库内 active 去重（不再是含离职的 948）
[i4] ai/review：拿于清松工号 + ROLE-09 → 403 ROLE_MISMATCH；+ ROLE-12 → context.positions=1
[i5] 双端 tsc 0
"""
import json, os, re, subprocess, sys, urllib.request, urllib.error, time, uuid

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
API = "http://localhost:8080/api/tnet"
rc = 0
def ok(m): print("  ✓", m)
def fail(m):
    global rc; rc |= 1; print("  ✗", m)

def get(path):
    with urllib.request.urlopen(API + path, timeout=60) as r:
        return json.load(r)

def post(path, body):
    req = urllib.request.Request(API + path, data=json.dumps(body).encode(),
                                 headers={"Content-Type": "application/json"}, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            return r.status, json.load(r)
    except urllib.error.HTTPError as e:
        try: return e.code, json.load(e)
        except Exception: return e.code, {}

def i1():
    print("[i1] my-work 于清松（无记录场景）")
    d = get("/page/my-work?employeeCode=141012006")
    e = d.get("employee") or {}
    asg = d.get("assignments") or []
    if e.get("code") != "141012006": return fail("员工工号不符")
    if not asg or asg[0].get("name") != "模具工": return fail(f"任职不是模具工: {asg}")
    if asg[0].get("roleId") != "ROLE-12": return fail(f"roleId 不是 ROLE-12: {asg[0].get('roleId')}")
    scope = d.get("positionScope") or {}
    if scope.get("headcount") != 3: return fail(f"本角色族在岗不是 3（active）: {scope.get('headcount')}")
    mw = d.get("myWork") or {}
    if mw.get("hasRecords") is not False: return fail(f"本人不应有记录: {mw}")
    if (d.get("pending") or {}).get("supported") is not False: return fail("待办应为无真源")
    if not (d.get("pending") or {}).get("reason"): return fail("缺待办原因")
    ok(f"模具工/ROLE-12 · 在岗 {scope.get('headcount')} · 无记录 · 待办无源（{d['pending']['reason'][:28]}…）")

def i2():
    print("[i2] my-work 王瑞华（有记录场景）")
    d = get("/page/my-work?employeeCode=210901042")
    mw = d.get("myWork") or {}
    if not mw.get("hasRecords"): return fail("应有报工/工时记录")
    if not (mw.get("reports") or 0) > 0: return fail("报工笔数为 0")
    if not (mw.get("minutes") or 0) > 0: return fail("工时为 0")
    procs = mw.get("processes") or []
    if not procs: return fail("无工序分布")
    named = [p for p in procs if p.get("name")]
    if not named: return fail("工序名称未取到（pubgyxx 未映射）")
    ok(f"报工 {mw['reports']} 笔 / 工时 {mw['minutes']} 分 / 工序 {len(procs)} 项（有名称：{named[0]['name']}）")

def i3():
    print("[i3] 在岗口径只计 active（ROLE-09）")
    d = get("/page/role-workbench-summary?role=ROLE-09")
    hc = d.get("headcount")
    # 与库内 active 去重对照（用 node + pg 现算，避免硬编码期望值）
    js = """
const {Pool}=require('%s/cloud/server/node_modules/pg');
const fs=require('fs');
const s=fs.readFileSync('%s/cloud/server/src/page/role-position-map.ts','utf8');
const ids=[...s.matchAll(/positionId:'([^']+)'[^}]*roleId:'ROLE-09'/g)].map(m=>m[1]);
const pool=new Pool({connectionString:'postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe'});
(async()=>{const r=await pool.query(`select count(distinct a.employee_id)::int n from employment_assignment a join employee e on e.id=a.employee_id and e.status='active' where a.position_id = any($1::uuid[])`,[ids]);console.log(r.rows[0].n);await pool.end();})();
""" % (ROOT, ROOT)
    p = subprocess.run(["node", "-e", js], capture_output=True, text=True, timeout=120)
    try:
        expect = int((p.stdout or "").strip().splitlines()[-1])
    except Exception:
        return fail(f"库内 active 计算失败: {p.stdout[:120]} {p.stderr[:120]}")
    if hc != expect: return fail(f"端点 {hc} ≠ 库内 active 去重 {expect}（可能仍含离职）")
    ok(f"ROLE-09 在岗 {hc} = 库内 active 去重 {expect}")

def i4():
    print("[i4] AI 端点人岗一致闸")
    st, d = post("/ai/review", {"prompt": "核对本人本周工作", "roleId": "ROLE-09",
                                "employeeCode": "141012006", "eventId": "f35-mismatch-" + uuid.uuid4().hex[:8]})
    if st != 403 or d.get("code") != "ROLE_MISMATCH":
        return fail(f"越权未拒: HTTP {st} {d.get('code')}")
    time.sleep(1)
    st2, d2 = post("/ai/review", {"prompt": "核对本人本周工作", "roleId": "ROLE-12",
                                  "employeeCode": "141012006", "eventId": "f35-ok-" + uuid.uuid4().hex[:8]})
    if st2 != 200: return fail(f"正确角色被拒: HTTP {st2} {d2.get('code')} {str(d2.get('message'))[:60]}")
    pos = (d2.get("context") or {}).get("positions")
    if pos != 1: return fail(f"上下文岗位数应为 1（模具工），实际 {pos}")
    ok("越权 403 ROLE_MISMATCH；ROLE-12 通过且 context.positions=1")

def i5():
    print("[i5] 双端 tsc 0")
    for name, cwd in (("client", "client/renderer"), ("cloud", "cloud/server")):
        p = subprocess.run(["npx", "tsc", "--noEmit", "-p", "tsconfig.json"],
                           cwd=os.path.join(ROOT, cwd), capture_output=True, text=True, timeout=600)
        if p.returncode != 0:
            return fail(f"{name} tsc 非 0: {p.stdout[-200:]}")
    ok("双端 tsc 0")

if __name__ == "__main__":
    print("F35 · 我的工作按人按岗还原（P11）")
    i1(); i2(); i3(); i4(); i5()
    print("RESULT:", "PASS" if rc == 0 else "FAIL")
    sys.exit(rc)

#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""F40 · 企业管理（最高权限管理岗）+ 刘海峰兼任

[i1] org-catalog：企业管理存在，roleId=ROLE-25，在岗=1，部门=旭德（不是车间工种）
[i2] 刘海峰(140101001) 有 2 条在职任职：采购科主管(primary) + 企业管理(concurrent)
[i3] 按 ROLE-25 取 my-work：role=企业管理，workTracked=false（办公岗不显示报工块）
[i4] 派工权：企业管理可跨班组派工（开单成功），派完清理；模具工仍 403
[i5] 双端 tsc 0
"""
import json, os, subprocess, sys, urllib.request, urllib.error, uuid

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
        with urllib.request.urlopen(req, timeout=60) as r:
            return r.status, json.load(r)
    except urllib.error.HTTPError as e:
        try: return e.code, json.load(e)
        except Exception: return e.code, {}

def q(s): return "'" + str(s).replace("'", "''") + "'"

def sql(query):
    js = ("const {Pool}=require('%s/cloud/server/node_modules/pg');"
          "const pool=new Pool({connectionString:'postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe'});"
          "(async()=>{const r=await pool.query(%s);console.log(JSON.stringify(r.rows));await pool.end();})();") % (ROOT, json.dumps(query))
    p = subprocess.run(["node", "-e", js], capture_output=True, text=True, timeout=120)
    return json.loads((p.stdout or "[]").strip().splitlines()[-1] or "[]")

def i1():
    print("[i1] 企业管理岗位")
    d = get("/page/org-catalog")
    p = [x for x in d.get("positions", []) if x.get("name") == "企业管理"]
    if not p: return fail("无「企业管理」岗位")
    x = p[0]
    if x.get("roleId") != "ROLE-25": return fail(f"roleId={x.get('roleId')}（应 ROLE-25）")
    if (x.get("headcount") or 0) != 1: return fail(f"在岗 {x.get('headcount')}（应 1）")
    if x.get("department") == "车间工种": return fail("部门仍是车间工种")
    ok(f"roleId=ROLE-25，在岗 {x.get('headcount')}，部门 {x.get('department')}，group {x.get('groupName')}")

def i2():
    print("[i2] 刘海峰任职")
    d = get("/page/my-work?employeeCode=140101001&role=ROLE-25")
    asg = [(a.get("name"), a.get("kind")) for a in (d.get("assignments") or [])]
    if ("企业管理", "concurrent") not in asg: return fail(f"任职不符: {asg}")
    if ("采购科主管", "primary") not in asg: return fail(f"主岗被覆盖: {asg}")
    ok(f"任职 {asg}")

def i3():
    print("[i3] 按 ROLE-25 取到企业管理身份")
    d = get("/page/my-work?employeeCode=140101001&role=ROLE-25")
    r = d.get("role") or {}
    if r.get("roleId") != "ROLE-25" or r.get("positionName") != "企业管理":
        return fail(f"role={r}")
    if r.get("workTracked") is not False: return fail("办公岗不应 workTracked")
    ok(f"role={r.get('roleId')} / {r.get('positionName')}，workTracked=false")

def i4():
    print("[i4] 最高权限可跨班组派工")
    st, d = post("/page/dispatch/create", {
        "dispatchDate": "2026-12-13", "dispatchedBy": "140101001",
        "items": [{"orderNo": "2024080113", "processCode": "00", "assigneeCode": "210901042", "plannedQty": 3}],
    })
    if st != 200: return fail(f"企业管理派工被拒: HTTP {st} {d.get('code')}")
    no = d.get("dispatchNo")
    try:
        st2, d2 = post("/page/dispatch/create", {
            "dispatchDate": "2026-12-13", "dispatchedBy": "141012006",
            "items": [{"orderNo": "2024080113", "processCode": "00", "assigneeCode": "210901042", "plannedQty": 3}],
        })
        if st2 != 403: return fail(f"模具工应被拒，实际 {st2}")
        ok(f"{no} 开单成功；模具工仍 403")
    finally:
        sql("delete from dispatch_order where dispatch_no = " + q(no))

def i5():
    print("[i5] 双端 tsc 0")
    for name, cwd in (("client", "client/renderer"), ("cloud", "cloud/server")):
        p = subprocess.run(["npx", "tsc", "--noEmit", "-p", "tsconfig.json"],
                           cwd=os.path.join(ROOT, cwd), capture_output=True, text=True, timeout=600)
        if p.returncode != 0: return fail(f"{name} tsc 非 0: {p.stdout[-200:]}")
    ok("双端 tsc 0")

if __name__ == "__main__":
    print("F40 · 企业管理（最高权限）")
    i1(); i2(); i3(); i4(); i5()
    print("RESULT:", "PASS" if rc == 0 else "FAIL")
    sys.exit(rc)

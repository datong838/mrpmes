#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""F38 · P12 收尾：计划员岗位 + 派工页 UI + 改派/撤销留痕 + 跨班组拦截 + 派工只对车间一线

[i1] org-catalog 有「计划员」岗位且 roleId=ROLE-06
[i2] 采购科主管(140101001) 的 my-work：pending.relevant=false（页面不显示派工待办）
[i3] 跨班组拦截：制造一科班长派制造三科的人 → 403 CROSS_TEAM_FORBIDDEN
[i4] 同班组派工→改派→撤销，dispatch_event 两条留痕；末尾清理
[i5] 双端 tsc 0
"""
import json, os, subprocess, sys, urllib.request, urllib.error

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

def q(s):
    return "'" + str(s).replace("'", "''") + "'"

def sql(q):
    js = ("const {Pool}=require('%s/cloud/server/node_modules/pg');"
          "const pool=new Pool({connectionString:'postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe'});"
          "(async()=>{const r=await pool.query(%s);console.log(JSON.stringify(r.rows));await pool.end();})();") % (ROOT, json.dumps(q))
    p = subprocess.run(["node", "-e", js], capture_output=True, text=True, timeout=120)
    return json.loads((p.stdout or "[]").strip().splitlines()[-1] or "[]")

def i1():
    print("[i1] 计划员岗位 → ROLE-06，且已挂 2 人（主/备）")
    d = get("/page/org-catalog")
    p = [x for x in d.get("positions", []) if x.get("name") == "计划员"]
    if not p: return fail("org-catalog 无「计划员」岗位")
    if p[0].get("roleId") != "ROLE-06": return fail(f"计划员 roleId={p[0].get('roleId')}（应 ROLE-06）")
    if (p[0].get("headcount") or 0) < 2: return fail(f"计划员在岗仅 {p[0].get('headcount')} 人（应为 2：仇广霞主/杨宇晴备）")
    ok(f"计划员 roleId=ROLE-06，在岗 {p[0].get('headcount')} 人")

    print("[i1b] 兼任计划员的人按该岗登录时可见派工")
    mw = get("/page/my-work?employeeCode=190320005&role=ROLE-06")
    if mw.get("role", {}).get("roleId") != "ROLE-06": return fail("仇广霞按 ROLE-06 取不到计划员身份")
    if mw.get("pending", {}).get("relevant") is not True: return fail("计划员应 relevant=true")
    posts = [(a.get("name"), a.get("kind")) for a in (mw.get("assignments") or [])]
    if not any(n == "计划员" for n, _ in posts): return fail(f"仇广霞无计划员任职: {posts}")
    ok(f"仇广霞任职 {posts}；按 ROLE-06 时 relevant=true")

def i2():
    print("[i2] 采购科主管不显示派工待办")
    d = get("/page/my-work?employeeCode=140101001")
    pend = d.get("pending") or {}
    if pend.get("relevant") is not False:
        return fail(f"relevant={pend.get('relevant')}（采购岗应为 false）")
    if pend.get("todos"):
        return fail("采购岗不应有待办")
    ok(f"relevant=false；role={d.get('role',{}).get('roleId')}")

def i3():
    print("[i3] 跨班组开单拦截")
    st, d = post("/page/dispatch/create", {
        "dispatchDate": "2026-12-13", "dispatchedBy": "141005005",
        "items": [{"orderNo": "2024080113", "processCode": "00", "assigneeCode": "210901042", "plannedQty": 5}],
    })
    if st != 403 or d.get("code") != "CROSS_TEAM_FORBIDDEN":
        return fail(f"未拦跨班组: HTTP {st} {d.get('code')}")
    ok("403 CROSS_TEAM_FORBIDDEN")

def i4():
    print("[i4] 同班组派工 → 改派 → 撤销（留痕）")
    st, d = post("/page/dispatch/create", {
        "dispatchDate": "2026-12-13", "dispatchedBy": "141005005",
        "items": [{"orderNo": "2024080113", "processCode": "00", "assigneeCode": "180918004", "plannedQty": 5}],
    })
    if st != 200: return fail(f"同班组开单失败: HTTP {st} {d.get('code')} {str(d.get('message'))[:50]}")
    no = d.get("dispatchNo")
    try:
        item = sql("select i.id from dispatch_item i join dispatch_order o on o.id=i.dispatch_order_id where o.dispatch_no=%s" % q(no))
        if not item: return fail("开单后查不到明细")
        item_id = item[0]["id"]
        st2, d2 = post("/page/dispatch/reassign", {"itemId": item_id, "toAssigneeCode": "161004006",
                                                   "by": "141005005", "reason": "同班组调整"})
        if st2 != 200: return fail(f"改派失败: HTTP {st2} {d2.get('code')}")
        st3, d3 = post("/page/dispatch/cancel", {"itemId": item_id, "by": "141005005", "reason": "计划变更"})
        if st3 != 200: return fail(f"撤销失败: HTTP {st3} {d3.get('code')}")
        ev = sql("select action from dispatch_event e join dispatch_item i on i.id=e.dispatch_item_id where i.id=%s order by e.created_at" % q(item_id))
        acts = [x["action"] for x in ev]
        if acts != ["reassign", "cancel"]: return fail(f"事件不符: {acts}")
        ok(f"{no}: 改派→撤销，事件 {acts}")
    finally:
        sql("delete from dispatch_order where dispatch_no=%s" % q(no))

def i5():
    print("[i5] 双端 tsc 0")
    for name, cwd in (("client", "client/renderer"), ("cloud", "cloud/server")):
        p = subprocess.run(["npx", "tsc", "--noEmit", "-p", "tsconfig.json"],
                           cwd=os.path.join(ROOT, cwd), capture_output=True, text=True, timeout=600)
        if p.returncode != 0: return fail(f"{name} tsc 非 0: {p.stdout[-200:]}")
    ok("双端 tsc 0")

if __name__ == "__main__":
    print("F38 · P12 收尾")
    i1(); i2(); i3(); i4(); i5()
    print("RESULT:", "PASS" if rc == 0 else "FAIL")
    sys.exit(rc)

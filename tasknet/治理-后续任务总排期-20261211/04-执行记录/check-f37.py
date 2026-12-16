#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""F37 · P12-1/2/3 派工落库 + 派到人待办闭环

[i1] 候选：未交订单∩排产工序，工序带真名，无 1900 脏交期
[i2] 派工权：模具工(于清松)派工 → 403 DISPATCH_FORBIDDEN
[i3] 闭环：班组长(王彦领)派给 王瑞华 → 该人待办出现 → 报完工 → 待办消失（脚本末尾清理测试数据）
[i4] 被派人离职/不存在时拒绝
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

def q(s):
    return "'" + str(s).replace("'", "''") + "'"

def sql(q):
    js = "const {Pool}=require('%s/cloud/server/node_modules/pg');const pool=new Pool({connectionString:'postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe'});(async()=>{const r=await pool.query(%s);console.log(JSON.stringify(r.rows));await pool.end();})();" % (
        ROOT, json.dumps(q))
    p = subprocess.run(["node", "-e", js], capture_output=True, text=True, timeout=120)
    return json.loads((p.stdout or "[]").strip().splitlines()[-1] or "[]")

def i1():
    print("[i1] 候选（未交订单 ∩ 排产工序）")
    d = get("/page/dispatch/candidates?limit=5")
    rows = d.get("rows") or []
    if not rows: return fail("无候选")
    bad_due = [r for r in rows if (r.get("due") or "").startswith("1900")]
    if bad_due: return fail(f"仍有 1900 脏交期: {bad_due[0].get('due')}")
    if not any(p.get("name") for r in rows for p in (r.get("processes") or [])):
        return fail("工序无名称")
    ok(f"{len(rows)} 条候选；示例 {rows[0]['orderNo']} / {rows[0]['productCode']} / "
       f"{len(rows[0]['processes'])} 道工序（{rows[0]['processes'][0]['name']}）")

def i2():
    print("[i2] 派工权（模具工不可派）")
    st, d = post("/page/dispatch/create", {
        "dispatchDate": "2026-12-13", "dispatchedBy": "141012006",
        "items": [{"orderNo": "x", "processCode": "00", "assigneeCode": "210901042"}],
    })
    if st != 403 or d.get("code") != "DISPATCH_FORBIDDEN":
        return fail(f"未拦: HTTP {st} {d.get('code')}")
    ok("403 DISPATCH_FORBIDDEN")

def i3():
    print("[i3] 派工 → 待办 → 完工 闭环")
    # 找班组长
    lead = sql("select e.code from employee e join employment_assignment a on a.employee_id=e.id join position p on p.id=a.position_id where e.status='active' and p.name='制造一科班长' limit 1")
    if not lead: return fail("找不到班组长样本")
    lead_code = lead[0]["code"]
    st, d = post("/page/dispatch/create", {
        "dispatchDate": "2026-12-13", "dispatchedBy": lead_code,
        "items": [{"orderNo": "2024120040", "productCode": "XD-01-0373", "processCode": "00",
                   "assigneeCode": "180918004", "plannedQty": 10, "uom": "支"}],
    })
    if st != 200: return fail(f"派工失败: HTTP {st} {d.get('code')} {str(d.get('message'))[:60]}")
    no = d.get("dispatchNo")
    try:
        td = get("/page/dispatch/my-todo?employeeCode=180918004")
        rows = td.get("rows") or []
        if not rows: return fail("派工后待办未出现")
        item = rows[0]
        if item.get("dispatchNo") != no: return fail("待办不是刚派的那张单")
        st2, d2 = post("/page/dispatch/done", {"itemId": item["id"], "by": "180918004"})
        if st2 != 200: return fail(f"完工失败: HTTP {st2} {d2.get('code')}")
        td2 = get("/page/dispatch/my-todo?employeeCode=180918004")
        if (td2.get("rows") or []): return fail("完工后待办未消失")
        ok(f"{lead_code} 派 {no} → 待办出现（{item['processName']}）→ 完工 → 待办消失")
    finally:
        sql("delete from dispatch_order where dispatch_no = %s" % q(no))

def i4():
    print("[i4] 被派人校验")
    st, d = post("/page/dispatch/create", {
        "dispatchDate": "2026-12-13", "dispatchedBy": "141005005",
        "items": [{"orderNo": "x", "processCode": "00", "assigneeCode": "NO_SUCH_CODE"}],
    })
    if st not in (404, 409) or d.get("code") not in ("EMPLOYEE_NOT_FOUND", "EMPLOYEE_LEFT"):
        return fail(f"未拦不存在的人: HTTP {st} {d.get('code')}")
    ok(f"{st} {d.get('code')}")

def i5():
    print("[i5] 双端 tsc 0")
    for name, cwd in (("client", "client/renderer"), ("cloud", "cloud/server")):
        p = subprocess.run(["npx", "tsc", "--noEmit", "-p", "tsconfig.json"],
                           cwd=os.path.join(ROOT, cwd), capture_output=True, text=True, timeout=600)
        if p.returncode != 0: return fail(f"{name} tsc 非 0: {p.stdout[-200:]}")
    ok("双端 tsc 0")

if __name__ == "__main__":
    print("F37 · P12 派工落库与待办闭环")
    i1(); i2(); i3(); i4(); i5()
    print("RESULT:", "PASS" if rc == 0 else "FAIL")
    sys.exit(rc)

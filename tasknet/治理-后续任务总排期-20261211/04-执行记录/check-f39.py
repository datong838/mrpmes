#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""F39 · AI 核对真干活：按岗位装配可逐行核对的业务事实（P14）

[i1] 采购(ROLE-14)：上下文 factsDetail=true，回答引用真库总量（9,209/688）与真实采购单号
[i2] 计划(ROLE-06)：回答引用未交 5,369 / 有排产 1,345 / 无排产 4,024
[i3] 车间(ROLE-09 王瑞华)：回答引用本人报工 1033 笔 / 594.5 小时（person 级事实）
[i4] 无逐行源的岗位(ROLE-01)：factsDetail=false，回答如实写「未接入」，不编单据
[i5] 双端 tsc 0
"""
import json, os, subprocess, sys, urllib.request, urllib.error, uuid, re

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
API = "http://localhost:8080/api/tnet"
rc = 0
def ok(m): print("  ✓", m)
def fail(m):
    global rc; rc |= 1; print("  ✗", m)

def post(path, body):
    req = urllib.request.Request(API + path, data=json.dumps(body).encode(),
                                 headers={"Content-Type": "application/json"}, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=180) as r:
            return r.status, json.load(r)
    except urllib.error.HTTPError as e:
        try: return e.code, json.load(e)
        except Exception: return e.code, {}

def sql(q):
    js = ("const {Pool}=require('%s/cloud/server/node_modules/pg');"
          "const pool=new Pool({connectionString:'postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe'});"
          "(async()=>{const r=await pool.query(%s);console.log(JSON.stringify(r.rows));await pool.end();})();") % (ROOT, json.dumps(q))
    p = subprocess.run(["node", "-e", js], capture_output=True, text=True, timeout=120)
    return json.loads((p.stdout or "[]").strip().splitlines()[-1] or "[]")

def ask(role, code, prompt):
    st, d = post("/ai/review", {"prompt": prompt, "roleId": role, "employeeCode": code,
                                "eventId": "f39-" + uuid.uuid4().hex[:10]})
    return st, d, (d.get("answer") or ""), (d.get("context") or {})

def i1():
    print("[i1] 采购岗：逐行欠量核对")
    st, d, a, ctx = ask("ROLE-14", "140101001", "核对未收满的采购行，按欠量排序指出最该先催的")
    if st != 200: return fail(f"HTTP {st} {d.get('code')}")
    if not ctx.get("factsDetail"): return fail("factsDetail 应为 true")
    for must in ("9,209", "688"):
        if must not in a: return fail(f"回答缺真数 {must}")
    rows = sql("select doc->>'cgdh' cgdh from records_data where tenant_id='11111111-1111-4111-8111-111111111111' and kind='legacy.full.cljhcgdnr' and coalesce(nullif(doc->>'shsl','')::numeric,0) < coalesce(nullif(doc->>'cgsl','')::numeric,0) order by (coalesce(nullif(doc->>'cgsl','')::numeric,0)-coalesce(nullif(doc->>'shsl','')::numeric,0)) desc limit 8")
    if not rows: return fail("库内取不到未收满样本")
    hits = [r["cgdh"] for r in rows if r["cgdh"] and r["cgdh"] in a]
    if len(hits) < 2: return fail(f"回答引用的真实采购单号不足（命中 {hits}）")
    ok(f"引用 9,209/688 与前 8 行；命中真实单号 {len(hits)} 个（{hits[0]} 等）")

def i2():
    print("[i2] 计划岗：未交/排产覆盖")
    st, d, a, ctx = ask("ROLE-06", "190320005", "核对未交订单的排产覆盖，指出缺口")
    if st != 200: return fail(f"HTTP {st} {d.get('code')}")
    for must in ("5,369", "1,345", "4,024"):
        if must not in a: return fail(f"回答缺真数 {must}")
    ok("引用 5,369 / 1,345 / 4,024")

def i3():
    print("[i3] 车间岗：本人派工 vs 报工")
    st, d, a, ctx = ask("ROLE-09", "210901042", "核对本人派工与报工是否对得上")
    if st != 200: return fail(f"HTTP {st} {d.get('code')}")
    if not ctx.get("factsDetail"): return fail("factsDetail 应为 true（person 级）")
    if "1033" not in a: return fail("回答缺本人报工笔数 1033")
    if not re.search(r"594(\.5)?", a): return fail("回答缺本人工时 594.5")
    ok("引用本人 1033 笔 / 594.5 小时")

def i4():
    print("[i4] 无逐行源岗位：如实写未接入")
    st, d, a, ctx = ask("ROLE-01", "190320005", "核对本人负责的订单与交期")
    if st != 200: return fail(f"HTTP {st} {d.get('code')}")
    if ctx.get("factsDetail"): return fail("ROLE-01 不应有逐行源")
    if "未接入" not in a and "未取得" not in a: return fail("未如实说明未接入")
    ok("如实说明未接入/未取得，未编单据")

def i5():
    print("[i5] 双端 tsc 0")
    for name, cwd in (("client", "client/renderer"), ("cloud", "cloud/server")):
        p = subprocess.run(["npx", "tsc", "--noEmit", "-p", "tsconfig.json"],
                           cwd=os.path.join(ROOT, cwd), capture_output=True, text=True, timeout=600)
        if p.returncode != 0: return fail(f"{name} tsc 非 0: {p.stdout[-200:]}")
    ok("双端 tsc 0")

if __name__ == "__main__":
    print("F39 · AI 核对真干活（按岗位装配业务事实）")
    i1(); i2(); i3(); i4(); i5()
    print("RESULT:", "PASS" if rc == 0 else "FAIL")
    sys.exit(rc)

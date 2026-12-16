#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""F41 · 企业管理岗页面收口（指标真值 / 无意义块不渲染 / 自证句清除 / AI 有跨部门事实）

用户令（2026-12-13）：
  · 任何业务数字即使是对的也要动态取数，不许写死；
  · 对岗位无意义的块整块不渲染；
  · 页面不写「本页不…」「库内无源（5 张派工表 0 行）」这类自证句；
  · AI 辅助核对要真干活（费劲的数据细节核对），不能做样子。

[i1] role-workbench-summary?role=ROLE-25 回 metrics 3 项，且值 = 真库现算
[i2] ROLE-06 / ROLE-14 也回真值指标（未交/无排产/有排产；未收满行/单/供应商）
[i3] ROLE-25 的 AI 事实含逐行跨部门明细（交付/采购/生产三域 + 具体单号）
[i4] 页面（刘海峰 / 企业管理）：有 4,024 与 688 指标；无「生产任务与现场报工」；无「5 张派工表」
[i5] 页面（刘海峰 / 采购科主管）：无「无报工」「不涉及车间派工」「本人当前无派工单」，指标为 688
[i6] 双端 tsc 0
"""
import json, os, re, subprocess, sys, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
API = "http://localhost:8080/api/tnet"
DSN = "postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe"
TENANT = "11111111-1111-4111-8111-111111111111"
rc = 0


def ok(m): print("  ✓", m)
def fail(m):
    global rc
    rc |= 1
    print("  ✗", m)


def get(path):
    with urllib.request.urlopen(API + path, timeout=90) as r:
        return json.load(r)


def q(s): return "'" + str(s).replace("'", "''") + "'"


def sql(query):
    js = ("const {Pool}=require('%s/cloud/server/node_modules/pg');"
          "const pool=new Pool({connectionString:'%s'});"
          "(async()=>{const r=await pool.query(%s);console.log(JSON.stringify(r.rows));await pool.end();})();"
          % (ROOT, DSN, json.dumps(query)))
    p = subprocess.run(["node", "-e", js], capture_output=True, text=True, timeout=180)
    lines = [x for x in (p.stdout or "").strip().splitlines() if x.strip()]
    if not lines:
        raise RuntimeError(f"sql 执行无输出：{(p.stderr or '')[-200:]}")
    return json.loads(lines[-1])


def i1():
    print("[i1] ROLE-25 指标 = 真库现算")
    d = get("/page/role-workbench-summary?role=ROLE-25")
    m = {x["label"]: x["value"] for x in (d.get("metrics") or [])}
    if len(m) != 3:
        return fail(f"metrics 应有 3 项，实际 {m}")
    row = sql("""
      with pend as (
        select btrim(doc->>'wfddbh') as o from records_data
         where tenant_id = %s and kind='legacy.full.khddnr' group by 1
        having coalesce(sum(nullif(doc->>'sjfhsl','')::numeric),0) > 0
           and coalesce(sum(nullif(doc->>'sjfhsl','')::numeric),0) < coalesce(sum(nullif(doc->>'dhsl','')::numeric),0)
      ), sch as (select distinct btrim(doc->>'wfddbh') as o from records_data
                  where tenant_id = %s and kind='legacy.full.khddcpzpgxb')
      select count(*)::int as pend, count(sch.o)::int as with_sch from pend left join sch on sch.o=pend.o
    """ % (q(TENANT), q(TENANT)))[0]
    short = sql("""select count(*)::int as short from records_data
                    where tenant_id=%s and kind='legacy.full.cljhcgdnr'
                      and coalesce(nullif(doc->>'shsl','')::numeric,0) < coalesce(nullif(doc->>'cgsl','')::numeric,0)"""
                % q(TENANT))[0]["short"]
    rep = sql("""select count(*)::int as n from labor_entry l
                   join production_report r on r.id=l.report_id
                  where l.tenant_id=%s and r.business_date >= current_date - interval '90 days'"""
              % q(TENANT))[0]["n"]
    exp = {"未交订单无排产": row["pend"] - row["with_sch"], "采购未收满行": short, "全厂近90天报工": rep}
    if m != exp:
        return fail(f"指标与真库不一致：接口 {m} vs 现算 {exp}")
    ok(f"metrics={m}（= 现算）")


def i2():
    print("[i2] ROLE-06 / ROLE-14 指标")
    m6 = {x["label"]: x["value"] for x in (get("/page/role-workbench-summary?role=ROLE-06").get("metrics") or [])}
    if set(m6) != {"未交订单", "无排产记录", "已有排产工序"}:
        return fail(f"ROLE-06 metrics={m6}")
    if m6["未交订单"] != m6["无排产记录"] + m6["已有排产工序"]:
        return fail(f"ROLE-06 分项与总数不自洽：{m6}")
    m14 = {x["label"]: x["value"] for x in (get("/page/role-workbench-summary?role=ROLE-14").get("metrics") or [])}
    if set(m14) != {"未收满行", "未收满采购单", "未收满供应商"}:
        return fail(f"ROLE-14 metrics={m14}")
    ok(f"ROLE-06={m6}")
    ok(f"ROLE-14={m14}")


def i3():
    print("[i3] ROLE-25 的 AI 事实含跨部门逐行明细")
    p = subprocess.run(["./node_modules/.bin/tsx", "scripts/probe-role-facts.ts"],
                       cwd=os.path.join(ROOT, "cloud/server"), capture_output=True, text=True, timeout=180)
    out = p.stdout or ""
    if "ROLE-25" not in out:
        return fail(f"probe 无输出：{p.stderr[-200:]}")
    seg = out.split("========== ROLE-25")[1].split("==========")[0] if "========== ROLE-25" in out else ""
    need = ["交付端", "采购端", "生产端", "未交订单", "未收满", "报工"]
    miss = [k for k in need if k not in seg]
    if miss:
        return fail(f"缺事实段：{miss}")
    if not re.search(r"订单 \d{8,}", seg) or not re.search(r"采购单 \d{8,}", seg):
        return fail("缺具体单号（订单/采购单）")
    ok("交付/采购/生产三域 + 逐行单号齐备")


def shot(role_id, role_name, code, prefix):
    p = subprocess.run(["node", os.path.join(HERE, "shot-rolehome.mjs"), role_id, role_name, "刘海峰", code, prefix],
                       capture_output=True, text=True, timeout=180)
    if p.returncode != 0:
        fail(f"截图失败 {role_id}: {(p.stderr or p.stdout)[-200:]}")
        return ""
    return open(prefix + ".txt", encoding="utf-8").read()


def i4():
    print("[i4] 页面 · 刘海峰 / 企业管理")
    t = shot("ROLE-25", "企业管理", "140101001", "/tmp/f41-role25")
    if not t:
        return
    for bad in ["生产任务与现场报工", "5 张派工表", "库内无源"]:
        if bad in t:
            return fail(f"仍出现「{bad}」")
    for good in ["4,024", "688", "57,628"]:
        if good not in t:
            return fail(f"缺指标数字 {good}")
    ok("指标真数在页，无意义块与自证句已消失")


def i5():
    print("[i5] 页面 · 刘海峰 / 采购科主管")
    t = shot("ROLE-14", "采购科主管", "140101001", "/tmp/f41-role14")
    if not t:
        return
    for bad in ["无报工", "不涉及车间派工", "本人当前无派工单", "生产任务与现场报工"]:
        if bad in t:
            return fail(f"仍出现「{bad}」")
    if "688" not in t:
        return fail("缺指标数字 688")
    ok("办公岗空话已清除，指标为真数")


def i6():
    print("[i6] 双端 tsc 0")
    for name, cwd in (("client", "client/renderer"), ("cloud", "cloud/server")):
        p = subprocess.run(["npx", "tsc", "--noEmit", "-p", "tsconfig.json"],
                           cwd=os.path.join(ROOT, cwd), capture_output=True, text=True, timeout=900)
        if p.returncode != 0:
            return fail(f"{name} tsc 非 0: {p.stdout[-200:]}")
    ok("双端 tsc 0")


if __name__ == "__main__":
    print("F41 · 企业管理岗页面收口")
    for fn in (i1, i2, i3, i4, i5, i6):
        try:
            fn()
        except Exception as e:
            fail(f"{fn.__name__} 异常: {type(e).__name__}: {e}")
    print("RESULT:", "PASS" if rc == 0 else "FAIL")
    sys.exit(rc)

#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""dispatch-drill.py —— 派工待办能力演练（P15 遗留项 1，2026-12-13 用户问「能演练吗」）

背景：
  dispatch_order/item/event 三表当前 0 行（新表，线上尚未产生派工）。08 班组长 / 09 操作工的
  「派工待办」类规则因此恒为空。空着不等于坏了，但要证明它**接上就能出活**，只能造演练单。

边界（用户对数据真实性极敏感，这里守三条）：
  ① 只写**演练库** mes_911_ddl_probe，不碰 mes_shard_01 线上库；
  ② 单号统一 `DRL-` 前缀，一眼可辨，且可一键清除；
  ③ 跑完立即清理，并核实归零——演练库仍保持"真实业务数据"的纯净。

演练链路（这才是要验证的"能力"）：
  造 3 张 DRL 派工单（日期 4 天前 → 触发「未开工超过 3 天」）
    → ROLE-09（王瑞华/self）应出现 op-todo
    → ROLE-08（车间班长）应出现 team-open-task
    → 报完工 1 条（POST page/dispatch/done）
    → ROLE-09 的 op-todo 应少 1 条、报完工那条消失
    → 清理并核实 0 残留
"""
import json
import subprocess
import sys
import time
import urllib.error
import urllib.request

API = "http://localhost:8080/api/tnet"
DSN = "postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe"
PSQL = "/Users/ddt/pgenv18/bin/psql"
TENANT = "11111111-1111-4111-8111-111111111111"
PREFIX = "DRL-"

rc = 0
def ok(m): print("  ✓", m)
def fail(m):
    global rc
    rc |= 1
    print("  ✗", m)

def sql(query):
    p = subprocess.run([PSQL, DSN, "-Atc", query], capture_output=True, text=True, timeout=60)
    if p.returncode != 0:
        raise RuntimeError(p.stderr.strip()[:300])
    return p.stdout.strip()

def q(s): return "'" + str(s).replace("'", "''") + "'"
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

def items_of(role, code=""):
    d = get(f"/page/role-check-items?role={role}" + (f"&employeeCode={code}" if code else ""))
    return {(it["ruleId"], it["subjectNo"]): it for it in (d.get("items") or [])}, d

def cleanup():
    # 派工明细/事件随派工单级联（0016/0017 建表时外键 on delete cascade）
    sql(f"delete from dispatch_order where dispatch_no like {q(PREFIX + '%')};")

def main():
    print("派工待办能力演练（DRL- 前缀，跑完即清）")
    run_id = sql("insert into ai_drill_run (tenant_id, mode, stage, note) values "
                 f"({q(TENANT)}, 'drill', 'L1', '派工待办能力演练（dispatch_* 造单验证）') returning id;").splitlines()[0].strip()
    print(f"  run_id = {run_id}")

    # ── 0 前置：确认干净 + 记基线
    cleanup()
    before = int(sql("select count(*) from dispatch_order;") or 0)
    dept_before, d0 = items_of("ROLE-08")
    self_before, s0 = items_of("ROLE-09", "210901042")
    print(f"  基线：dispatch_order={before} 行；ROLE-08 items={len(dept_before)}；"
          f"ROLE-09/王瑞华 items={len(self_before)}")
    if ("op-todo" in {k[0] for k in self_before}):
        fail("基线里已有 op-todo（不该有，先查是否残留演练单）")

    # ── 1 造 3 张演练派工单（日期 4 天前，触发 pending>3 天）
    try:
        dup = sql(f"""select id::text from employee where tenant_id={q(TENANT)} and code='210901042';""")
        assigned = [("210901042", "王瑞华", "2", "CNC2", 120),
                    ("T009", "仵荣亮", "68", "装支撑条", 80),
                    ("230302006", "李喜玲", "4", "包装", 60)]
        order_no = sql(f"""select order_no from production_order where tenant_id={q(TENANT)}
                            and order_no not like 'LEGACY%' order by due_at desc limit 1;""")
        dispatched_by = dup
        made = []
        for i, (code, name, pcode, pname, qty) in enumerate(assigned, start=1):
            no = f"{PREFIX}{time.strftime('%Y%m%d')}-{i:02d}"
            emp = sql(f"select id::text from employee where tenant_id={q(TENANT)} and code={q(code)};")
            oid = sql("insert into dispatch_order (tenant_id, dispatch_no, dispatch_date, "
                      f"dispatched_by_employee_id, status, note) values ({q(TENANT)}, {q(no)}, "
                      f"current_date - 4, {q(dispatched_by)}::uuid, 'issued', "
                      f"'P15 能力演练单（跑完即清）') returning id;").splitlines()[0].strip()
            sql("insert into dispatch_item (tenant_id, dispatch_order_id, order_no, process_code, "
                f"process_name, planned_qty, assignee_employee_id, status) values "
                f"({q(TENANT)}, {q(oid)}::uuid, {q(order_no)}, {q(pcode)}, {q(pname)}, {qty}, {q(emp)}::uuid, 'pending');")
            made.append((no, code, name, pname))
        ok(f"造了 {len(made)} 张：{', '.join(m[0] + '/' + m[2] for m in made)}")

        # ── 2 规则应能出活
        after08, d8 = items_of("ROLE-08")
        todo08 = {k: v for k, v in after08.items() if k[0] == "team-open-task"}
        if len(todo08) > len({k for k in dept_before if k[0] == "team-open-task"}):
            ok(f"ROLE-08 出现 team-open-task {len(todo08)} 条（此前 "
               f"{len([k for k in dept_before if k[0]=='team-open-task'])} 条）")
            for v in list(todo08.values())[:3]:
                print(f"       · {v['title']} | {v['metric']}")
        else:
            fail(f"ROLE-08 未出现 team-open-task（items={len(after08)}，checked={d8.get('checkedRules')}）")

        after09, d9 = items_of("ROLE-09", "210901042")
        todo09 = {k: v for k, v in after09.items() if k[0] == "op-todo"}
        if todo09:
            ok(f"ROLE-09/王瑞华 出现 op-todo {len(todo09)} 条")
            for v in list(todo09.values())[:3]:
                print(f"       · {v['title']} | {v['metric']}")
        else:
            fail(f"ROLE-09 未出现 op-todo（items={len(after09)}，checked={d9.get('checkedRules')}）")

        # ── 3 报完工：一条完成后应从待办消失
        item_id = sql(f"""select i.id::text from dispatch_item i join dispatch_order o on o.id=i.dispatch_order_id
                           where o.dispatch_no like {q(PREFIX + '%')} and i.assignee_employee_id in
                             (select id from employee where tenant_id={q(TENANT)} and code='210901042')
                           limit 1;""")
        st, resp = post("/page/dispatch/done", {"itemId": item_id, "by": "210901042"})
        if st != 200:
            fail(f"报完工失败 HTTP {st} {resp}")
        else:
            after_done, _ = items_of("ROLE-09", "210901042")
            left = [k for k in after_done if k[0] == "op-todo"]
            if len(left) < len(todo09):
                ok(f"报完工后 op-todo 由 {len(todo09)} → {len(left)}（闭环生效）")
            else:
                fail(f"报完工后 op-todo 未减少（仍 {len(left)} 条）")
    finally:
        # ── 4 清理 + 核实归零（无论成败都清）
        cleanup()
        left_orders = int(sql(f"select count(*) from dispatch_order where dispatch_no like {q(PREFIX + '%')};") or 0)
        left_items = int(sql(f"select count(*) from dispatch_item i join dispatch_order o on o.id=i.dispatch_order_id "
                             f"where o.dispatch_no like {q(PREFIX + '%')};") or 0)
        total = int(sql("select count(*) from dispatch_order;") or 0)
        if left_orders or left_items or total != before:
            fail(f"清理不彻底：残留单 {left_orders} / 明细 {left_items} / 全表 {total}（基线 {before}）")
        else:
            ok(f"已清理：dispatch_order 回到 {total} 行（基线 {before}），0 残留")

        # 清理后再抽一次，确认待办回落（防"清了还显示"）
        post_clean, _ = items_of("ROLE-09", "210901042")
        if [k for k in post_clean if k[0] == "op-todo"]:
            fail("清理后 ROLE-09 仍显示 op-todo（缓存或级联问题）")
        else:
            ok("清理后 ROLE-09 待办已回落")

    sql("update ai_drill_run set finished_at=now(), cases_total=3, "
        "rules_ok = (select count(*) from ai_drill_case where run_id=" + q(run_id) + "), "
        f"note='派工待办能力演练：造单→出活→报完工→清理' where id={q(run_id)};")
    print("RESULT:", "PASS" if rc == 0 else "FAIL")
    return rc

if __name__ == "__main__":
    sys.exit(main())

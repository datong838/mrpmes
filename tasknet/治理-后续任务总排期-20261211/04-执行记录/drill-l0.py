#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""L0 规则地毯演练（P15 · 2026-12-13 用户定：先跑不调 LLM 的规则层，把"出不了结果"挖干净）

为什么先跑 L0：
  用户担心「小小的代码不健壮导致出不了结果」。90% 的这种故障在 SQL 层（字段名错、类型转换炸、
  空值炸、超时、返回结构不合法），根本不需要调 LLM 就能发现，成本几乎为零。

跑什么：
  25 个角色族 × 每岗全部规则，分两种范围各跑一次：
    ① 不带工号（全厂/存量口径）
    ② 带代表工号（本人口径：车间岗 210901042 王瑞华）
  共 25×2 = 50 次端点调用（内部 40 条规则）。

断言（任一红即 FAIL）：
  [A] HTTP 200 且 JSON 可解析
  [B] status ∈ {ok, empty, nosource}
  [C] ruleErrors 为空（单条规则报错/超时都算红）
  [D] 结构合法：items 每项 12 个必填字段齐全、severity 为数字、id 唯一
  [E] ok 时 items 非空；empty 时 checkedRules>0（不许空列表不解释）
  [F] 无源岗（22）必须 status=nosource 或 empty 且有 noSource 说明
  [G] 单次调用 < 8s（整岗 12 条规则 × 2s 超时上限）

产物：同库不同表
  ai_drill_run  —— 一次运行摘要（mode='drill', stage='L0'）
  ai_drill_case —— 每个角色族一条用例（三态 + 耗时 + 错误）
"""
import json
import os
import subprocess
import sys
import time
import urllib.request
import urllib.error

API = "http://localhost:8080/api/tnet"
DSN = "postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe"
PSQL = "/Users/ddt/pgenv18/bin/psql"
TENANT = "11111111-1111-4111-8111-111111111111"
REP_CODE = "210901042"   # 王瑞华（操作工，9,063 条报工）——本人口径代表
ROLES = [f"ROLE-{i:02d}" for i in range(1, 26)]

rc = 0
def ok(m): print("  ✓", m)
def fail(m):
    global rc
    rc |= 1
    print("  ✗", m)

def get(path):
    with urllib.request.urlopen(API + path, timeout=60) as r:
        return r.status, json.load(r)

def sql(query):
    p = subprocess.run([PSQL, DSN, "-Atc", query], capture_output=True, text=True, timeout=60)
    if p.returncode != 0:
        raise RuntimeError(p.stderr.strip()[:300])
    return p.stdout.strip()

def q(s):
    return "'" + str(s).replace("'", "''") + "'"

REQUIRED = ["id", "ruleId", "title", "domain", "subjectNo", "subjectLabel",
            "metric", "anomaly", "severity", "action", "checks", "sources"]

def main():
    print("L0 规则地毯演练 · 25 岗 × 2 范围")
    started = time.time()
    raw = sql("insert into ai_drill_run (tenant_id, mode, stage, note) values "
              f"({q(TENANT)}, 'drill', 'L0', 'L0 规则地毯（无 LLM）') returning id;")
    run_id = raw.splitlines()[0].strip()   # psql 会附带 "INSERT 0 1"，只取 first line
    print(f"  run_id = {run_id}")

    rules_total = rules_ok = rules_empty = rules_nosource = rules_failed = 0
    cases = 0
    for role in ROLES:
        for scope, param in (("all", ""), ("self", f"&employeeCode={REP_CODE}")):
            url = f"/page/role-check-items?role={role}{param}"
            t0 = time.time()
            try:
                status_code, d = get(url)
            except urllib.error.HTTPError as e:
                fail(f"{role}/{scope} HTTP {e.code}")
                sql("insert into ai_drill_case (run_id, mode, role_id, employee_code, status, error) values "
                    f"({q(run_id)}, 'drill', {q(role)}, {q(REP_CODE if scope=='self' else '')}, 'error', {q('HTTP '+str(e.code))});")
                rules_failed += 1; cases += 1
                continue
            except Exception as e:  # noqa: BLE001
                fail(f"{role}/{scope} 异常 {type(e).__name__}: {e}")
                rules_failed += 1; cases += 1
                continue
            ms = int((time.time() - t0) * 1000)
            cases += 1

            # [A]
            if status_code != 200:
                fail(f"{role}/{scope} 非 200：{status_code}")
                rules_failed += 1
                continue
            st = d.get("status")
            items = d.get("items") or []
            errs = d.get("ruleErrors") or []
            checked = d.get("checkedRules") or 0
            total = d.get("rulesTotal") or 0

            # [B]
            if st not in ("ok", "empty", "nosource"):
                fail(f"{role}/{scope} status 非法：{st}")
                rules_failed += 1
            # [C]
            if errs:
                fail(f"{role}/{scope} 规则报错：{errs}")
                rules_failed += 1
            # [D]
            ids = set()
            bad = []
            for it in items:
                miss = [k for k in REQUIRED if k not in it]
                if miss:
                    bad.append(f"缺字段{miss}")
                if not isinstance(it.get("severity"), (int, float)):
                    bad.append("severity 非数字")
                if it.get("id") in ids:
                    bad.append(f"id 重复 {it.get('id')}")
                ids.add(it.get("id"))
            if bad:
                fail(f"{role}/{scope} 结构问题：{bad[:3]}")
                rules_failed += 1
            # [E]
            if st == "ok" and not items:
                fail(f"{role}/{scope} status=ok 但 items 空")
                rules_failed += 1
            if st == "empty" and checked <= 0:
                fail(f"{role}/{scope} empty 但 checkedRules=0")
                rules_failed += 1
            # [F]
            prof = d.get("profile") or {}
            if role == "ROLE-22" and not (prof.get("noSource") or []):
                fail("ROLE-22 能源无源但没给 noSource 说明")
                rules_failed += 1
            # [G]
            if ms > 8000:
                fail(f"{role}/{scope} 太慢 {ms}ms")
                rules_failed += 1

            if st == "ok":
                rules_ok += 1
            elif st == "empty":
                rules_empty += 1
            else:
                rules_nosource += 1
            rules_total += total

            print(f"    {role}/{scope:<4} {st:<8} items={len(items):<2} "
                  f"checked={checked}/{total} {ms}ms" + (f"  errs={errs}" if errs else ""))
            sql("insert into ai_drill_case (run_id, mode, role_id, employee_code, status, items_count, "
                "checked_rules, elapsed_ms, error) values ("
                f"{q(run_id)}, 'drill', {q(role)}, {q(REP_CODE if scope=='self' else '')}, {q(st)}, "
                f"{len(items)}, {checked}, {ms}, {q(json.dumps(errs, ensure_ascii=False) if errs else '')});")

    elapsed = int((time.time() - started) * 1000)
    sql("update ai_drill_run set finished_at = now(), rules_total = {}, rules_ok = {}, rules_empty = {}, "
        "rules_nosource = {}, rules_failed = {}, cases_total = {}, elapsed_ms = {} where id = {};".format(
            rules_total, rules_ok, rules_empty, rules_nosource, rules_failed, cases, elapsed, q(run_id)))

    print(f"\n汇总：用例 {cases} · ok {rules_ok} / empty {rules_empty} / nosource {rules_nosource} / failed {rules_failed}")
    print(f"      规则累计 {rules_total} 次执行 · 总耗时 {elapsed}ms · run_id={run_id}")
    print("RESULT:", "PASS" if rc == 0 else "FAIL")
    return rc

if __name__ == "__main__":
    sys.exit(main())

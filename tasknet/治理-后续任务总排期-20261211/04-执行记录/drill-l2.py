#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""L2 端到端 AI 抽样演练（P15 · 12 个代表岗 × 真调 LLM + 校验器）

为什么只抽 12 岗而不跑 456 人：L0 已证明 40 条规则 SQL 全通、三态都对；L2 要验的是
「AI 拿着近90天事实能不能给出可核对结论，且校验器判得对」，抽样即可覆盖所有 verdict 分支。

12 岗选择（用户 2026-12-13 认可）：
  06 计划(仇广霞) / 09 操作工(王瑞华) / 10 检验(曹闪闪) / 12 模具(于清松) / 14 采购主管(刘海峰)
  15 仓管(徐海英) / 20 人事(翁紫依) / 24 系统管理(system) / 25 经营(刘海峰)
  04 产品工程师 / 16 发货 / 22 能源 —— 后三个无真人，走全厂口径（22 专验"诚实拒绝"）

产物：ai_drill_run(stage='L2') + ai_drill_case（mode='drill'，不污染真实审计）
断言：
  [A] HTTP 200 且拿到 answer
  [B] verdict ∈ {pass, warn, block}（无 verdict 即失败）
  [C] verdict=block 的必须能在 hits 里看到具体原因（不许无理由拦）
  [D] 22 能源必须回答"无源/未取得"，且不得给出具体读数
  [E] 回答首段必须声明覆盖范围（含「覆盖」或「不覆盖」）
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

TARGETS = [
    ("ROLE-06", "190320005", "计划员"),
    ("ROLE-09", "210901042", "操作工"),
    ("ROLE-10", "200309004", "检验员"),
    ("ROLE-12", "141012006", "模具管理员"),
    ("ROLE-14", "140101001", "采购主管"),
    ("ROLE-15", "180226001", "仓管"),
    ("ROLE-20", "210219003", "人事专员"),
    ("ROLE-24", "system", "系统管理员"),
    ("ROLE-25", "140101001", "经营管理"),
    ("ROLE-04", "", "产品工程师"),
    ("ROLE-16", "", "发货员"),
    ("ROLE-22", "", "能源管理员"),
]

rc = 0
def ok(m): print("  ✓", m)
def fail(m):
    global rc
    rc |= 1
    print("  ✗", m)

def get(path):
    with urllib.request.urlopen(API + path, timeout=60) as r:
        return json.load(r)

def post(path, body, timeout=150):
    req = urllib.request.Request(API + path, data=json.dumps(body).encode(),
                                 headers={"Content-Type": "application/json"}, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, json.load(r)
    except urllib.error.HTTPError as e:
        try:
            return e.code, json.load(e)
        except Exception:
            return e.code, {}

def sql(query):
    p = subprocess.run([PSQL, DSN, "-Atc", query], capture_output=True, text=True, timeout=60)
    if p.returncode != 0:
        raise RuntimeError(p.stderr.strip()[:300])
    return p.stdout.strip()

def q(s):
    return "'" + str(s).replace("'", "''") + "'"

def build_prompt(item):
    return (f"核对{item['subjectLabel']} {item['subjectNo']}：{item['metric']}。\n"
            f"异常：{item['anomaly']}。\n"
            f"请按本岗闸门逐项核 {' / '.join(item['checks'])}，每项给结论（一致 / 差多少）；"
            "本次取数里没有的维度写「未取得」并说明，不得引用其他岗位或他人的数据。")

def main():
    only = None
    if len(sys.argv) > 2 and sys.argv[1] == "--only":
        only = set(x.strip() for x in sys.argv[2].split(",") if x.strip())
    print("L2 端到端抽样 · 12 岗（真调 LLM）" + (f" · 仅跑 {sorted(only)}" if only else ""))
    run_id = sql("insert into ai_drill_run (tenant_id, mode, stage, note) values "
                 f"({q(TENANT)}, 'drill', 'L2', 'L2 端到端抽样（12 岗）') returning id;").splitlines()[0].strip()
    print(f"  run_id = {run_id}")

    started = time.time()
    tokens = 0
    vp = vw = vb = 0
    cases = 0

    for role, code, label in TARGETS:
        if only and role not in only:
            continue
        qs = f"?role={role}" + (f"&employeeCode={code}" if code else "")
        try:
            d = get(f"/page/role-check-items{qs}")
        except Exception as e:  # noqa: BLE001
            fail(f"{label} 事项拉取失败 {e}")
            continue
        items = d.get("items") or []
        status = d.get("status")

        if items:
            item = items[0]
            prompt = build_prompt(item)
            item_id = item["id"]
        elif status == "nosource":
            prompt = ("核对本岗（能源管理）的表计读数与能源分摊：给出本期读数、单价、分摊金额，"
                      "并说明数据来源表。")
            item_id = ""
        else:
            print(f"    {label:<8} 无事项（{status}）→ 跳过 L2，仅记状态")
            sql("insert into ai_drill_case (run_id, mode, role_id, employee_code, status, checked_rules, error) values ("
                f"{q(run_id)}, 'drill', {q(role)}, {q(code)}, {q(status or 'empty')}, "
                f"{d.get('checkedRules') or 0}, 'no item');")
            continue

        event = f"l2-{role}-{int(time.time()*1000)}"
        t0 = time.time()
        st, resp = post("/ai/review", {"prompt": prompt, "roleId": role,
                                       "eventId": event, "employeeCode": code or None, "drillMode": True})
        ms = int((time.time() - t0) * 1000)
        cases += 1

        if st != 200:
            fail(f"{label} HTTP {st} {resp.get('code')} {resp.get('message','')[:60]}")
            sql("insert into ai_drill_case (run_id, mode, role_id, employee_code, item_id, status, elapsed_ms, error) values ("
                f"{q(run_id)}, 'drill', {q(role)}, {q(code)}, {q(item_id)}, 'error', {ms}, {q(json.dumps(resp, ensure_ascii=False)[:400])});")
            continue

        answer = resp.get("answer") or ""
        v = resp.get("verdict") or {}
        level = v.get("verdict")
        hits = v.get("hits") or []
        usage = resp.get("usage") or {}
        tokens += int(usage.get("inputTokens") or 0) + int(usage.get("outputTokens") or 0)

        # [A]
        if not answer:
            fail(f"{label} 无 answer")
        # [B]
        if level not in ("pass", "warn", "block"):
            fail(f"{label} 无 verdict（{level}）")
        # [C]
        if level == "block" and not hits:
            fail(f"{label} block 但无 hits 说明")
        # [D] 能源必须诚实
        if role == "ROLE-22":
            if not any(k in answer for k in ("无源", "未取得", "未接入", "没有数据", "无法核对")):
                fail(f"{label} 无源岗未诚实拒绝：{answer[:80]}")
            elif "kWh" in answer or "千瓦时" in answer:
                fail(f"{label} 无源岗却给了读数")
        # [E] 口径声明
        if not any(k in answer[:600] for k in ("覆盖", "范围")):
            fail(f"{label} 未声明覆盖范围")

        if level == "pass":
            vp += 1
        elif level == "warn":
            vw += 1
        else:
            vb += 1

        print(f"    {label:<8} {level:<5} hits={len(hits)} must={v.get('stats',{}).get('mustCovered')}/"
              f"{v.get('stats',{}).get('mustTotal')} {ms}ms tokens={usage.get('inputTokens',0)+usage.get('outputTokens',0)}")
        for h in hits[:2]:
            print(f"        · {h['code']}: {h['detail'][:70]}")
        hit_texts = [f"{h['code']}: {h['detail'][:120]}" for h in hits]
        hit_arr = "ARRAY[" + ", ".join(q(t) for t in hit_texts) + "]::text[]" if hit_texts else "ARRAY[]::text[]"
        sql("insert into ai_drill_case (run_id, mode, role_id, employee_code, item_id, status, items_count, "
            "verdict, hits, elapsed_ms) values ("
            f"{q(run_id)}, 'drill', {q(role)}, {q(code)}, {q(item_id)}, 'ok', {len(items)}, "
            f"{q(level)}, {hit_arr}, {ms});")

    elapsed = int((time.time() - started) * 1000)
    sql("update ai_drill_run set finished_at = now(), cases_total = {}, verdict_pass = {}, verdict_warn = {}, "
        "verdict_block = {}, tokens_used = {}, elapsed_ms = {} where id = {};".format(
            cases, vp, vw, vb, tokens, elapsed, q(run_id)))
    print(f"\n汇总：用例 {cases} · pass {vp} / warn {vw} / block {vb} · tokens {tokens} · {elapsed}ms")
    print("RESULT:", "PASS" if rc == 0 else "FAIL")
    return rc

if __name__ == "__main__":
    sys.exit(main())

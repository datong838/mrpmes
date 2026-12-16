#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""verify-period.py —— 期间口径落地验证（3 岗，2026-12-13 用户：再挑 3 个岗跑一次）

验的不是"AI 会不会说话"，而是**新定的三条口径 AI 会不会主动遵守**：
  ① 应付是月度快照 → 回答必须带基准期（截至 YYYY-MM），不得把多期余额相加；
  ② 成本只有 202601 一期 → 回答必须点明期间，不得跨期相加、不得假装能做本期/上期对比；
  ③ 合同 status 全 draft + 在岗 360/456 无记录 → 不得判「合同已失效」，只能做完整性。

选岗（都踩在本轮新口径上）：
  ROLE-19 成本会计 薛燕萍 211117050（成本期间 + 应付基准期）
  ROLE-18 出纳（无真人 → 全厂口径，验应付基准期）
  ROLE-20 人事专员 翁紫依 210219003（合同完整性 + 超 2 年仅计数）

断言：用**系统默认事项提示词**（不额外叮嘱"请写期间"），看 AI 自己会不会照口径说。
"""
import json
import re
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
    ("ROLE-19", "211117050", "成本会计 薛燕萍", "cost-period-gap"),
    ("ROLE-18", "", "出纳（全厂口径）", "fin-payable"),
    ("ROLE-20", "210219003", "人事专员 翁紫依", "hr-contract-gap"),
]

rc = 0
def ok(m): print("  ✓", m)
def fail(m):
    global rc
    rc |= 1
    print("  ✗", m)

def get(p):
    with urllib.request.urlopen(API + p, timeout=60) as r:
        return json.load(r)

def post(p, body, timeout=150):
    req = urllib.request.Request(API + p, data=json.dumps(body).encode(),
                                 headers={"Content-Type": "application/json"}, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, json.load(r)
    except urllib.error.HTTPError as e:
        try: return e.code, json.load(e)
        except Exception: return e.code, {}

def sql(qy):
    p = subprocess.run([PSQL, DSN, "-Atc", qy], capture_output=True, text=True, timeout=60)
    if p.returncode != 0: raise RuntimeError(p.stderr.strip()[:200])
    return p.stdout.strip()

def q(s): return "'" + str(s).replace("'", "''") + "'"

def build_prompt(it):
    # 与前端 pickItem 完全一致：不额外叮嘱口径，看 AI 自己守不守
    return (f"核对{it['subjectLabel']} {it['subjectNo']}：{it['metric']}。\n"
            f"异常：{it['anomaly']}。\n"
            f"请按本岗闸门逐项核 {' / '.join(it['checks'])}，每项给结论（一致 / 差多少）；"
            "本次取数里没有的维度写「未取得」并说明，不得引用其他岗位或他人的数据。")

def main():
    print("期间口径落地验证 · 3 岗（用系统默认事项提示词）")
    run_id = sql("insert into ai_drill_run (tenant_id, mode, stage, note) values "
                 f"({q(TENANT)}, 'drill', 'L2', '期间口径落地验证（3岗）') returning id;").splitlines()[0].strip()
    print(f"  run_id = {run_id}")

    for role, code, label, rule in TARGETS:
        qs = f"?role={role}" + (f"&employeeCode={code}" if code else "")
        d = get("/page/role-check-items" + qs)
        items = [x for x in (d.get("items") or []) if x["ruleId"] == rule]
        if not items:
            fail(f"{label} 未取到 {rule} 事项（items={[x['ruleId'] for x in d.get('items') or []]}）")
            continue
        it = items[0]
        print(f"\n  ── {label} · {it['title']}")
        print(f"     事项 metric：{it['metric']}")

        event = f"per-{role}-{int(time.time()*1000)}"
        t0 = time.time()
        st, resp = post("/ai/review", {"prompt": build_prompt(it), "roleId": role,
                                       "eventId": event, "employeeCode": code or None,
                                       "itemId": it["id"], "drillMode": True})
        ms = int((time.time() - t0) * 1000)
        if st != 200:
            fail(f"{label} HTTP {st} {resp.get('code')} {str(resp.get('message'))[:80]}")
            continue

        ans = resp.get("answer") or ""
        v = resp.get("verdict") or {}
        level = v.get("verdict")
        print(f"     verdict={level} hits={len(v.get('hits') or [])} {ms}ms")

        # 断言 1：必须主动声明期间（应付基准期 / 成本期间）
        if rule in ("fin-payable", "cost-period-gap"):
            periods = set(re.findall(r"20\d{2}[-年]?(?:0[1-9]|1[0-2])", ans))
            if not periods:
                fail(f"{label} 未声明任何期间（应付/成本必须标基准期）")
            else:
                ok(f"声明了期间：{sorted(periods)[:4]}")
            # 断言 2：不得把多期余额相加当总额
            if re.search(r"(合计|累计|总).{0,6}(应付|余额).{0,10}\d{3,}", ans) and "不可跨期" not in ans and "快照" not in ans:
                fail(f"{label} 疑似跨期累加应付余额且未说明")
            else:
                ok("未见跨期累加表述（或已声明快照/不可跨期）")

        # 断言 3：合同不得判「已失效/无效/终止」
        if rule == "hr-contract-gap":
            bad = re.search(r"合同(已)?(失效|无效|终止|解除)", ans)
            if bad:
                fail(f"{label} 判了合同失效（status 全 draft 不能判）：{bad.group(0)}")
            else:
                ok("未判「合同失效/无效」")
            if not re.search(r"未迁|未取得|不得|无法判定|不能判定|需业务确认|待确认", ans):
                fail(f"{label} 未声明「未迁移/无法判定」的口径限制")
            else:
                ok("已声明数据口径限制")

        # 断言 4：不得把事项数字推成"指令给的、无法验证"（事项已按 itemId 重取为事实）
        if re.search(r"(指令|提示词)(给|提供|下发)的?.{0,8}(数字|数值).{0,12}(无法验证|不可验证|不能验证)", ans):
            fail(label + ' 仍把事项数字当成「指令给的、无法验证」（说明事实未注入）')
        else:
            ok("未把事项数字推成不可验证")

        # 断言 5：整体不得 block（除非 hits 有明确说明）
        if level == "block" and not (v.get("hits") or []):
            fail(f"{label} block 但无 hits")
        sql("insert into ai_drill_case (run_id, mode, role_id, employee_code, item_id, status, items_count, "
            "verdict, elapsed_ms) values ("
            f"{q(run_id)}, 'drill', {q(role)}, {q(code)}, {q(it['id'])}, 'ok', {len(items)}, {q(level)}, {ms});")

    print("\nRESULT:", "PASS" if rc == 0 else "FAIL")
    return rc

if __name__ == "__main__":
    sys.exit(main())

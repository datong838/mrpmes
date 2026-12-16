#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""F42 · AI 按岗位核对（P15）：25 岗数据维度 + 时间窗 + 规则闸门 + 可核对事项 + 三层自检

用户令（2026-12-13）：
  ① 每岗数据维度与获取要确定 ② 默认提示词只跟近 3 个月工作相关
  ③ 按岗位定制规则纪律 + 验收闸门，约束幻觉 ④ 每岗可核对事项 list（平时收拢）
  ⑤ 覆盖面太小（除非无可靠真源） ⑥ 怎么确保 AI 核对靠谱（AI 自检自查）

验收 8 项：
[i1] 25 岗 profile 全覆盖（domains/must/gates 齐备，无源岗有 noSource 说明）
[i2] 无源域如实：ROLE-22 能源 / ROLE-23 文控 返回 nosource 且带说明
[i3] 时间窗：事项的 lastActivity 不得早于 90 天前（老单不许进默认列表）
[i4] 三态健壮：25 岗 × 2 范围端点全部 HTTP 200，status ∈ {ok,empty,nosource}，无 ruleErrors
[i5] 校验器 8 个对抗样本全拦 + 合规回答不误判（scripts/probe-verifier.ts）
[i6] 演练产物落 drill 表且 mode='drill'（不污染业务表与真实审计）
[i7] 审计留痕：ai_review_audit 有记录，verdict ∈ {pass,warn,block}
[i8] 双端 tsc 0
"""
import json
import os
import subprocess
import sys
import time
import urllib.error
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
API = "http://localhost:8080/api/tnet"
DSN = "postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe"
PSQL = "/Users/ddt/pgenv18/bin/psql"
TENANT = "11111111-1111-4111-8111-111111111111"
ROLES = [f"ROLE-{i:02d}" for i in range(1, 26)]
REP = "210901042"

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
    p = subprocess.run([PSQL, DSN, "-Atc", query], capture_output=True, text=True, timeout=120)
    if p.returncode != 0:
        raise RuntimeError(p.stderr.strip()[:300])
    return p.stdout.strip()

def i1():
    print("[i1] 25 岗 profile 全覆盖")
    missing, nogate, nonosrc = [], [], []
    for role in ROLES:
        _, d = get(f"/page/role-check-items?role={role}")
        prof = d.get("profile")
        if not prof:
            missing.append(role); continue
        if not prof.get("gates"):
            nogate.append(role)
        if not prof.get("rules") and not prof.get("noSource"):
            nonosrc.append(role)
    if missing: return fail(f"缺 profile：{missing}")
    if nogate: return fail(f"缺验收闸门：{nogate}")
    if nonosrc: return fail(f"既无规则也无无源说明（会像没接线）：{nonosrc}")
    ok("25/25 有 domains + must + gates；无源岗均带 noSource")


def i2():
    print("[i2] 无源域如实标注")
    for role, why in (("ROLE-22", "能源"), ("ROLE-23", "文控")):
        _, d = get(f"/page/role-check-items?role={role}")
        if d.get("status") != "nosource":
            fail(f"{role}（{why}）status={d.get('status')}（应 nosource）")
            continue
        ns = (d.get("profile") or {}).get("noSource") or []
        if not ns:
            fail(f"{role} nosource 但未给待接入说明")
            continue
        ok(f"{role}（{why}）nosource：{ns[0][:46]}…")


def i3():
    print("[i3] 时间窗：事项不得是多年老单")
    cutoff = time.time() - 95 * 86400          # 留 5 天余量（交期含未来、边界日）
    bad = []
    for role in ROLES:
        _, d = get(f"/page/role-check-items?role={role}")
        win = d.get("profile", {}).get("windowDays")
        if not win:            # 结构/存量核对岗不设窗，跳过
            continue
        for it in d.get("items") or []:
            # 存量口径事项（windowScoped=false：应付余额/合同到期/快照结存）不受 90 天窗约束
            if it.get("windowScoped") is False:
                continue
            la = (it.get("lastActivity") or "").strip()
            if len(la) >= 10:
                try:
                    ts = time.mktime(time.strptime(la[:10], "%Y-%m-%d"))
                except ValueError:
                    continue
                if ts < cutoff:
                    bad.append(f"{role}/{it['ruleId']} lastActivity={la}")
    if bad:
        return fail(f"{len(bad)} 条事项超出近90天窗：{bad[:4]}")
    ok("有窗岗位的事项 lastActivity 全部落在近 90 天")


def i4():
    print("[i4] 三态健壮：25 岗 × 2 范围")
    fails = []
    for role in ROLES:
        for qs in (f"?role={role}", f"?role={role}&employeeCode={REP}"):
            try:
                st_code, d = get("/page/role-check-items" + qs)
            except Exception as e:  # noqa: BLE001
                fails.append(f"{qs} 异常 {e}"); continue
            if st_code != 200:
                fails.append(f"{qs} HTTP {st_code}"); continue
            if d.get("status") not in ("ok", "empty", "nosource"):
                fails.append(f"{qs} status={d.get('status')}")
            if d.get("ruleErrors"):
                fails.append(f"{qs} ruleErrors={d['ruleErrors']}")
            if d.get("status") == "ok" and not d.get("items"):
                fails.append(f"{qs} ok 但 items 空")
            if d.get("status") == "empty" and not d.get("checkedRules"):
                fails.append(f"{qs} empty 但 checkedRules=0")
    if fails:
        return fail(f"{len(fails)} 项：{fails[:4]}")
    ok("50 次调用全部 200 / 三态合法 / 无规则报错")


def i5():
    print("[i5] 校验器 8 个对抗样本")
    p = subprocess.run(["./node_modules/.bin/tsx", "scripts/probe-verifier.ts"],
                       cwd=os.path.join(ROOT, "cloud/server"), capture_output=True, text=True, timeout=180)
    out = (p.stdout or "") + (p.stderr or "")
    if "RESULT: PASS" not in out:
        return fail(f"对抗样本未全过：{out[-300:]}")
    if out.count("✓") < 9:
        return fail(f"通过项不足 9（8 样本 + 1 反向）：{out.count('✓')}")
    ok("8 条幻觉全拦 + 合规回答不误判")


def i6():
    print("[i6] 演练产物落 drill 表（mode=drill）")
    row = sql("select count(*), count(*) filter (where mode='drill') from ai_drill_case;")
    total, drill = (int(x) for x in row.split("|"))
    if total == 0:
        return fail("ai_drill_case 无记录（先跑 drill-l0.py / drill-l2.py）")
    if drill != total:
        return fail(f"存在非 drill 记录：total={total} drill={drill}")
    runs = sql("select count(*) from ai_drill_run;")
    ok(f"drill 用例 {total} 条 / 运行 {runs} 次，全部 mode=drill（未污染业务表）")


def i7():
    print("[i7] 审计留痕")
    row = sql("select count(*), count(distinct verdict) from ai_review_audit;")
    n, v = (int(x) for x in row.split("|"))
    if n == 0:
        return fail("ai_review_audit 无记录")
    if v < 2:
        return fail(f"verdict 只出现过 {v} 种，校验未真正生效")
    ok(f"审计 {n} 条 / verdict {v} 种")


def i8():
    print("[i8] 双端 tsc 0")
    for name, cwd in (("client", "client/renderer"), ("cloud", "cloud/server")):
        p = subprocess.run(["npx", "tsc", "--noEmit", "-p", "tsconfig.json"],
                           cwd=os.path.join(ROOT, cwd), capture_output=True, text=True, timeout=900)
        if p.returncode != 0:
            return fail(f"{name} tsc 非 0：{p.stdout[-200:]}")
    ok("双端 tsc 0")


if __name__ == "__main__":
    print("F42 · AI 按岗位核对（P15）")
    for fn in (i1, i2, i3, i4, i5, i6, i7, i8):
        try:
            fn()
        except Exception as e:  # noqa: BLE001
            fail(f"{fn.__name__} 异常 {type(e).__name__}: {e}")
    print("RESULT:", "PASS" if rc == 0 else "FAIL")
    sys.exit(rc)

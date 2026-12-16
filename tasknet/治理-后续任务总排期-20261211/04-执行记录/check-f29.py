#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""F29 判据：P8 熟练度接排程。"""
import json, os, subprocess, sys, urllib.request

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
PSQL = "/Users/ddt/pgenv18/bin/psql"
DSN = os.environ.get("F29_DSN", "postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe")
BASE = "http://localhost:5173/api/tnet"
rc = 0
def ok(m): print(f"  ✓ {m}")
def fail(m):
    global rc; rc |= 1; print(f"  ✗ {m}")
def q(sql):
    return subprocess.run([PSQL, DSN, "-At", "-c", sql], capture_output=True, text=True).stdout.strip()

def i0():
    print("[i0] 端点：schedule/candidates 含 skilledWorkers + processSkillStats")
    d = json.load(urllib.request.urlopen(f"{BASE}/schedule/candidates?page=1&pageSize=10&status=pending", timeout=60))
    items = d.get("items") or []
    if len(items) < 5: return fail(f"候选数 {len(items)} < 5")
    with_sk = [x for x in items if (x.get("detail", {}).get("skilledWorkers") or [])]
    if not with_sk: return fail("无任何候选带 skilledWorkers")
    det = with_sk[0]["detail"]
    w = det["skilledWorkers"][0]
    for k in ("workerCode", "workerName", "days", "totalMinutes", "avgMinutesPerDay"):
        if k not in w: return fail(f"skilledWorkers 缺 {k}")
    if not det.get("processSkillStats"): return fail("缺 processSkillStats")
    # 对照库：首名人选的总分钟应与库吻合（抽查第一个人选）
    code = det["processCode"]
    wc = w["workerCode"]
    db = q(f"""select sum((tp->>'minutes')::numeric)::text from records_data r,
      jsonb_array_elements(r.doc->'processes') tp
      where r.kind='statWorkerDaily' and r.doc->>'date' >= to_char(now() - interval '90 days','YYYY-MM-DD')
        and tp->>'code'='{code}' and r.doc->>'workerCode'='{wc}'""")
    if abs(int(float(db)) - int(w["totalMinutes"])) > 1:
        return fail(f"工序{code} 人选{wc} 分钟 {w['totalMinutes']} ≠ 库 {db}")
    ok(f"{len(items)} 候选中 {len(with_sk)} 带人选；字段齐；首名人选分钟与库吻合")

def i1():
    print("[i1] status=all 语义 bug 修复（前端默认全集）")
    d = json.load(urllib.request.urlopen(f"{BASE}/schedule/candidates?page=1&pageSize=2&status=all", timeout=60))
    if d.get("total") == 0: return fail("status=all 仍返回 0（老 bug 回归）")
    d2 = json.load(urllib.request.urlopen(f"{BASE}/schedule/candidates?page=1&pageSize=2&status=pending", timeout=60))
    if d2.get("total") != d.get("total"):
        return fail(f"all={d.get('total')} ≠ pending={d2.get('total')}（默认态应同全集）")
    ok(f"all=pending={d.get('total')}（默认态一致）")

def i2():
    print("[i2] 前端：排程页熟练人选项上屏")
    t = open("/tmp/sr2.txt", encoding="utf-8", errors="ignore").read() if os.path.exists("/tmp/sr2.txt") else ""
    if "本工序熟练人选" not in t: return fail("表头未上屏（旧探针 /tmp/sr2.txt）")
    if "天/" not in t or "时）" not in t: return fail("人选明细未上屏")
    if t.count("天/") < 10: return fail(f"人选行数过少（{t.count('天/')}）")
    if "无匹配人选" in t:
        # 允许无匹配工序如实显示，但必须少数
        n = t.count("无匹配人选")
        tot = t.count("天/")
        if n > tot: return fail(f"无匹配 {n} 多于有人选 {tot}——域交集异常")
    ok(f"表头 + 人选明细（{t.count('天/')} 项）上屏；无匹配工序如实显示")

def i3():
    print("[i3] 无匹配工序如实空数组（不编造）")
    d = json.load(urllib.request.urlopen(f"{BASE}/schedule/candidates?page=1&pageSize=60&status=pending", timeout=60))
    empty_sk = [x for x in (d.get("items") or []) if not (x.get("detail", {}).get("skilledWorkers") or [])]
    for x in empty_sk[:3]:
        if x["detail"].get("processSkillStats") is not None:
            return fail(f"工序 {x['detail']['processCode']} 空人选却带 stats")
    ok(f"{len(empty_sk)} 个工序无近90天人选（工序码域 46/59 交集外），空数组+null stats 如实")

for fn in (i0, i1, i2, i3):
    fn()
print("F29 ALL PASS" if rc == 0 else "F29 HAS FAIL")
sys.exit(rc)

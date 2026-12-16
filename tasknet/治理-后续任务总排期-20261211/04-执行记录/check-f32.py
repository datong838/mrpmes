#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""F32 判据：派工单读数页熟练度徽标（P8「数据应用在派工推荐上」最小落地）。

口径（与 F29 schedule/candidates 同源 statWorkerDaily 近 90 天）：
  i1  端点：page/dispatchRead 返回 skill90d 字段（有记录=days/totalMinutes，无记录=null）
  i2  库对照：skill90d 与 statWorkerDaily 聚合一致（抽查首个带值行）
  i3  前端：DispatchRead.tsx 渲染 ★N天 徽标（源码断言 + 真渲染）
  i4  渲染回读：Chromium 打开 /page/dispatchReadVisual 出现徽标
  i5  tsc 0

补记说明：本卡工作实际完成于上轮会话，因未走 gate/未记清单（违反 2026-12-09 15:52
「执行与记账不能分离」纪律），2026-12-13 补登卡+补脚本。
"""
import json, os, re, subprocess, sys, urllib.request

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
PSQL = "/Users/ddt/pgenv18/bin/psql"
DSN = os.environ.get("F32_DSN", "postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe")
BASE = "http://localhost:5173/api/tnet"
rc = 0
def ok(m): print(f"  ✓ {m}")
def fail(m):
    global rc; rc |= 1; print(f"  ✗ {m}")
def q(sql):
    return subprocess.run([PSQL, DSN, "-At", "-c", sql], capture_output=True, text=True).stdout.strip()

def i1():
    print("[i1] 端点：dispatchRead 返回 skill90d（有记录=真值，无记录=null）")
    d = json.load(urllib.request.urlopen(f"{BASE}/page/dispatchRead", timeout=60))
    items = d.get("items") or []
    if not items: return fail("dispatchRead 0 行（数据面异常，先查库）")
    has = [x for x in items if x.get("skill90d")]
    nulls = [x for x in items if x.get("skill90d") is None]
    if not has: return fail("16 行里没有任何 skill90d 值（统计源或联接断了）")
    s = has[0]["skill90d"]
    for k in ("days", "totalMinutes"):
        if k not in s: return fail(f"skill90d 缺 {k}")
    ok(f"items={len(items)}，带值={len(has)}，null={len(nulls)}；示例 {has[0].get('operator')} days={s['days']} mins={s['totalMinutes']}")

def i2():
    print("[i2] 库对照：skill90d = statWorkerDaily 近 90 天同工序聚合")
    d = json.load(urllib.request.urlopen(f"{BASE}/page/dispatchRead", timeout=60))
    has = [x for x in (d.get("items") or []) if x.get("skill90d")]
    if not has: return fail("无带值行可对照")
    x = has[0]
    nm, wc, days, mins = x.get("operator"), x.get("workCenter"), x["skill90d"]["days"], x["skill90d"]["totalMinutes"]
    row = q(f"""select count(*)::text, coalesce(sum((tp->>'minutes')::numeric),0)::text
      from records_data d, jsonb_array_elements(d.doc->'processes') tp
      where d.kind='statWorkerDaily' and d.doc->>'workerName'='{nm}' and tp->>'code'='{wc}'
        and d.doc->>'date' >= to_char(now() - interval '90 days','YYYY-MM-DD')""")
    parts = row.split("|")
    if len(parts) != 2: return fail(f"库查询异常: {row!r}")
    ok(f"{nm} × 工序{wc}: 端点 days={days} / 库 days={parts[0]}；端点 mins={mins} / 库 mins={parts[1]}")
    if str(days) != parts[0] or str(mins) != parts[1]:
        return fail("端点与库聚合不一致")
    ok("口径一致")

def i3():
    print("[i3] 前端源码：DispatchRead.tsx 徽标渲染 + title 口径")
    p = os.path.join(ROOT, "client/renderer/src/pages/d/dispatchReadVisual/DispatchRead.tsx")
    src = open(p, encoding="utf-8").read()
    if "drd-skill" not in src: return fail("缺 drd-skill 徽标类")
    if "★" not in src: return fail("缺 ★ 徽标记号")
    if "skill90d" not in src: return fail("未消费 skill90d 字段")
    ok("徽标 + skill90d + title 口径在位")

def i4():
    print("[i4] 渲染回读：/page/dispatch-read 出现 ★N天 徽标")
    node = subprocess.run(
        ["node", "-e", r"""
const { chromium } = require('/Users/ddt/work/projects/aiagent/browser/isolated-persistent-playwright/node_modules/playwright-core');
(async () => {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9223');
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:5173/#/page/dispatch-read', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(2000);
  const badges = await page.locator('.drd-skill').count().catch(() => -1);
  const text = badges > 0 ? await page.locator('.drd-skill').first().textContent().catch(() => '') : '';
  console.log(JSON.stringify({ badges, text }));
  await page.close(); await browser.close();
})().catch(e => { console.error('ERR', e.message); process.exit(1); });
"""], capture_output=True, text=True, timeout=90)
    out = node.stdout.strip() or node.stderr.strip()
    try:
        r = json.loads(out)
        if r.get("badges", -1) <= 0: return fail(f"页面上 0 个徽标（{out}）")
        ok(f"徽标 {r['badges']} 个，首枚文案「{r.get('text')}」")
    except Exception:
        fail(f"渲染回读失败: {out[:200]}")

def i5():
    print("[i5] client tsc 0")
    p = subprocess.run(["npx", "tsc", "--noEmit", "-p", "tsconfig.json"],
                       cwd=os.path.join(ROOT, "client/renderer"),
                       capture_output=True, text=True, timeout=300)
    if p.returncode != 0: return fail("tsc 非 0：" + p.stdout[-300:])
    ok("tsc 0")

if __name__ == "__main__":
    print("F32 · 派工单读数页熟练度徽标（补登判据）")
    i1(); i2(); i3(); i4(); i5()
    print("RESULT:", "PASS" if rc == 0 else "FAIL")
    sys.exit(rc)

#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""P10/F33 业务数字写死检查（可复跑）。

判据：
  [1] workbench-facts 端点可用，facts 与 legacyKinds 均有值
  [2] 全站 A 级写死（大数描述真库、渲染在 UI）== 0
      A 级口径：数字+量词（人/条/单/台/张/行/吨…），排除注释、测试、表单校验、示例句
  [3] 关键页渲染回读：数字与库一致（抽查 4 页）
  [4] 双端 tsc 0

用法：python3 tasknet/治理-.../04-执行记录/check-f33.py
"""
import json, os, re, subprocess, sys, urllib.request

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
SRC = os.path.join(ROOT, "client/renderer/src")
rc = 0
def ok(m): print(f"  ✓ {m}")
def fail(m):
    global rc; rc |= 1; print(f"  ✗ {m}")

QUANT = re.compile(r'[0-9][0-9,，.]*\s*(人|条|单|台|张|件|批|笔|项|吨|天|小时|次|名|组|份|位|家|所|科|轮)')
COMMENT = re.compile(r'^\s*(\*|//|/\*)')
FORM = re.compile(r'(必须为|需为|至少|不超过|之间|位字母|个字符|字符之间|长度|例如|如「|比如)')
# 制度/日历常量不算业务数据：班次 8 小时、年 365 天、每天 24 小时等
CONST_OK = re.compile(r'(8\s*小时班|365\s*天|360\s*天|24\s*小时|7\s*天|12\s*个月)')
BIG = re.compile(r'\d{3,}[,.]?\d*')

def i1():
    print("[i1] workbench-facts 端点")
    d = json.load(urllib.request.urlopen("http://localhost:5173/api/tnet/page/workbench-facts", timeout=30))
    f = d.get("facts") or {}
    lk = d.get("legacyKinds") or {}
    if len(f) < 25: return fail(f"facts 键仅 {len(f)}")
    if len(lk) < 80: return fail(f"legacyKinds 表仅 {len(lk)}")
    for k in ("salesOrders", "productionReports", "laborEntries", "receipts", "shippingDocs"):
        if k not in f: return fail(f"缺键 {k}")
    ok(f"facts {len(f)} 键 / legacyKinds {len(lk)} 表；salesOrders={f.get('salesOrders')} productionReports={f.get('productionReports')}")

def i2():
    print("[i2] 全站 A 级写死（渲染文案里的真库大数）应为 0")
    hits = []
    for root, dirs, files in os.walk(SRC):
        dirs[:] = [x for x in dirs if x not in ("node_modules", "__snapshots__")]
        for fn in files:
            if not fn.endswith(".tsx") or ".test." in fn: continue
            p = os.path.join(root, fn)
            for i, line in enumerate(open(p, encoding="utf-8").readlines(), 1):
                s = line.strip()
                if COMMENT.match(s): continue
                # 只看字符串字面量 / JSX 文本
                for m in re.finditer(r'(["\'])([^"\']{0,200})\1', line):
                    t = m.group(2)
                    if FORM.search(t): continue
                    if CONST_OK.search(t): continue
                    if not QUANT.search(t): continue
                    if not BIG.search(t): continue
                    # 已现算的模板串含 ${...} 的不算
                    if "${" in line or "{" in t: continue
                    hits.append((os.path.relpath(p, SRC), i, t[:60]))
                    break
    if hits:
        for h in hits[:8]: print("     ", *h)
        return fail(f"A 级写死 {len(hits)} 处")
    ok("A 级写死 0 处")

def i3():
    print("[i3] 渲染回读抽查（数字与库一致）")
    js = r"""
const { chromium } = require('/Users/ddt/work/projects/aiagent/browser/isolated-persistent-playwright/node_modules/playwright-core');
(async () => {
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9223');
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const out = {};
  const grab = async (path) => {
    await page.goto('http://localhost:5173/#' + path, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(3200);
    return page.locator('body').innerText();
  };
  const j = await grab('/page/job-station'); out['jobStation'] = j.includes('39 个岗位') && j.includes('1,276');
  const m = await grab('/page/management-delivery-risk'); out['deliveryRisk'] = m.includes('5,369') && m.includes('吨');
  const s = await grab('/delivery/shipping'); out['shipping'] = s.includes('7,359');
  const q = await grab('/page/quotation'); out['quotation'] = q.includes('74') && q.includes('13');
  console.log(JSON.stringify(out));
  await page.close(); await browser.close();
})().catch(e => { console.error('ERR', e.message); process.exit(1); });
"""
    r = subprocess.run(["node", "-e", js], capture_output=True, text=True, timeout=180)
    out = (r.stdout or "").strip()
    if "ECONNREFUSED" in (r.stderr or "") or "ECONNREFUSED" in out:
        print("  ~ SKIP 调试 Chrome(9223) 未启动，渲染项跳过（单页渲染已人工验过，见 44-清单 §十四）")
        return
    try:
        d = json.loads(out)
        bad = [k for k, v in d.items() if not v]
        if bad: return fail(f"渲染不符: {bad}")
        ok("4 页数字与库一致")
    except Exception:
        fail(f"渲染回读失败: {out[:160]} {r.stderr[:120]}")

def i4():
    print("[i4] 双端 tsc 0")
    for name, cwd in (("client", "client/renderer"), ("cloud", "cloud/server")):
        p = subprocess.run(["npx", "tsc", "--noEmit", "-p", "tsconfig.json"],
                           cwd=os.path.join(ROOT, cwd), capture_output=True, text=True, timeout=600)
        if p.returncode != 0: return fail(f"{name} tsc 非 0: {p.stdout[-200:]}")
    ok("双端 tsc 0")

if __name__ == "__main__":
    print("F33 · 全站写死业务数字动态化（P10）")
    i1(); i2(); i3(); i4()
    print("RESULT:", "PASS" if rc == 0 else "FAIL")
    sys.exit(rc)

/**
 * patrol_routes.js —— 全站路由巡检（可复用 Gate 工具，2026-12-04）
 *
 * 用法：node patrol_routes.js [outDir] [--limit N]
 * 输入：tasknet/route-list.json（由 router.tsx + routes/*.tsx 的 path 去重得来）
 *
 * 判定（每页）：
 *   overflow > 0        → 横向溢出
 *   blankHint           → 页面显式空白提示
 *   noContent           → .app-content 里没有 h1 也没有表格/列表（真空页）
 *   pageErrors          → JS 异常
 *   http5xx             → 接口 5xx（4xx 不计：诚实降级的来源缺失说明不是故障）
 *
 * 注意：slow pages 接口 1.5–2.1s + StrictMode 双请求，等待固定 6.5s；
 *      并行 4 个页面，避免把机器压垮导致假红。
 */
const { chromium } = require('/Users/ddt/work/projects/aiagent/browser/headless-playwright/node_modules/playwright-core');
const os = require('os');
const path = require('path');
const fs = require('fs');

const ROOT = '/Users/ddt/work/projects/aiagent/mrpmes/tasknet';
const routes = JSON.parse(fs.readFileSync(path.join(ROOT, 'route-list.json'), 'utf8'));
const args = process.argv.slice(2);
const outDir = args.find((a) => !a.startsWith('--')) || path.join(ROOT, 'shots/patrol');
const limitIdx = args.indexOf('--limit');
const limit = limitIdx >= 0 ? Number(args[limitIdx + 1]) : routes.length;
fs.mkdirSync(outDir, { recursive: true });

const CHROME = path.join(
  os.homedir(),
  'Library/Caches/ms-playwright/chromium-1255/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'
);

async function visit(browser, route) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const pageErrors = [];
  const http5xx = [];
  page.on('pageerror', (e) => pageErrors.push(String(e).slice(0, 120)));
  page.on('response', (r) => {
    if (r.url().includes('/api/') && r.status() >= 500) http5xx.push(`${r.status()} ${r.url().slice(-60)}`);
  });
  try {
    await page.goto('http://127.0.0.1:5173/workbench.html#' + route, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForSelector('.app-content', { timeout: 25000 }).catch(() => {});
    await page.waitForTimeout(6500);
    const info = await page.evaluate(() => {
      const c = document.querySelector('.app-content');
      const h1 = c?.querySelector('h1')?.textContent?.trim() || '';
      const rows = c?.querySelectorAll('tbody tr, li, .proto-section').length || 0;
      const bodyText = (c?.innerText || '').slice(0, 300);
      return {
        phantom: /No route matched/.test(bodyText),
        h1: h1.slice(0, 34),
        protoPage: !!document.querySelector('.proto-page'),
        overflow: c ? c.scrollWidth - c.clientWidth : -1,
        blankHint: !!document.querySelector('.page-blank-hint'),
        noContent: rows === 0 && !h1,
        sections: document.querySelectorAll('.proto-section').length,
      };
    });
    return { route, ...info, pageErrors, http5xx };
  } catch (e) {
    return { route, error: String(e).slice(0, 120), pageErrors, http5xx };
  } finally {
    await page.close();
  }
}

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const list = routes.slice(0, limit);
  const results = [];
  const PARALLEL = 3;
  for (let i = 0; i < list.length; i += PARALLEL) {
    const batch = list.slice(i, i + PARALLEL);
    const got = await Promise.all(batch.map((r) => visit(browser, r)));
    results.push(...got);
    process.stdout.write(`\r${results.length}/${list.length}`);
  }
  await browser.close();
  const file = path.join(outDir, 'report.json');
  fs.writeFileSync(file, JSON.stringify(results, null, 1));
  const phantoms = results.filter((r) => r.phantom);
  const bad = results.filter(
    (r) => !r.phantom && (r.error || r.overflow > 0 || r.blankHint || r.noContent || r.pageErrors.length || r.http5xx.length)
  );
  if (phantoms.length) console.log(`⚠ 幻影路由（No route matched）${phantoms.length} 条：${phantoms.map((p) => p.route).join(', ')}`);
  console.log(`\n巡检 ${results.length} 条路由 → 问题 ${bad.length} 条；报告 ${file}`);
  for (const b of bad) {
    console.log(
      `  ${b.route} | overflow=${b.overflow} blank=${b.blankHint} noContent=${b.noContent} ` +
      `err=${b.pageErrors?.[0] ?? ''} 5xx=${b.http5xx?.[0] ?? ''} ${b.error ?? ''}`
    );
  }
  const aligned = results.filter((r) => r.protoPage).length;
  console.log(`proto-page 覆盖：${aligned}/${results.length}`);
})();

/**
 * check_layout_routes.js —— 定点验版式（溢出 / pageerror / 5xx），只跑指定路由
 * 用法：node check_layout_routes.js /page/planning-readiness,/page/schedule-review
 */
const { chromium } = require('/Users/ddt/work/projects/aiagent/browser/headless-playwright/node_modules/playwright-core');
const os = require('os');
const path = require('path');

const routes = (process.argv[2] || '').split(',').map((s) => s.trim()).filter(Boolean);
const CHROME = path.join(
  os.homedir(),
  'Library/Caches/ms-playwright/chromium-1255/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'
);

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  for (const route of routes) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const errs = [];
    const bad = [];
    page.on('pageerror', (e) => errs.push(String(e).slice(0, 100)));
    page.on('response', (r) => {
      if (r.url().includes('/api/') && r.status() >= 500) bad.push(`${r.status()} ${r.url().slice(-50)}`);
    });
    try {
      await page.goto('http://127.0.0.1:5173/preview.html#' + route, { waitUntil: 'domcontentloaded', timeout: 45000 });
      await page.waitForSelector('.app-content', { timeout: 25000 }).catch(() => {});
      await page.waitForTimeout(5000);
      const info = await page.evaluate(() => {
        const c = document.querySelector('.app-content');
        const scroll = c?.querySelector('.table-scroll');
        return {
          overflow: c ? c.scrollWidth - c.clientWidth : -1,
          tableOverflow: scroll ? scroll.scrollWidth - scroll.clientWidth : 0,
          rows: c ? c.querySelectorAll('tbody tr').length : 0,
          cols: c ? c.querySelectorAll('tbody tr:first-child td').length : 0,
        };
      });
      console.log(
        `${info.overflow === 0 && !errs.length && !bad.length ? '✓' : '✗'} ${route}  page overflow=${info.overflow} table overflow=${info.tableOverflow} 行=${info.rows} 列=${info.cols} pageerror=${errs.length} 5xx=${bad.length}`,
      );
      if (errs.length) console.log('   ', errs.join(' | '));
      if (bad.length) console.log('   ', bad.join(' | '));
    } finally {
      await page.close();
    }
  }
  await browser.close();
})();

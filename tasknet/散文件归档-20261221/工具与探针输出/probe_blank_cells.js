/**
 * probe_blank_cells.js —— 表格里的「整格空白」（2026-12-05）
 *
 * 口径：缺字段应显示「—」或「来源缺失」，**不能留纯空白**——
 * 纯空白让人分不清是 0、是空字符串、还是字段根本没对上来。
 *
 * 判定（每页每张表）：统计 tbody 里「文字为空且没有任何可视子元素（img/svg/button/input/a）」的 td，
 * 按列名汇总。输出 pages → columns[{title, blank, total}]。
 *
 * 只读，只发 GET。
 * 用法：node probe_blank_cells.js [--routes=/a,/b]
 */
const { chromium } = require('/Users/ddt/work/projects/aiagent/browser/headless-playwright/node_modules/playwright-core');
const os = require('os');
const path = require('path');
const fs = require('fs');

const ROOT = '/Users/ddt/work/projects/aiagent/mrpmes/tasknet';
const allRoutes = JSON.parse(fs.readFileSync(path.join(ROOT, 'route-list.json'), 'utf8'));
const routesArg = (process.argv.find((a) => a.startsWith('--routes=')) || '').slice('--routes='.length);
const routes = routesArg ? routesArg.split(',').map((s) => s.trim()).filter(Boolean) : allRoutes;
const outFile = path.join(ROOT, 'probe-blank-cells.json');

const CHROME = path.join(
  os.homedir(),
  'Library/Caches/ms-playwright/chromium-1255/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'
);

async function visit(browser, route) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  try {
    await page.goto('http://127.0.0.1:5173/preview.html#' + route, {
      waitUntil: 'domcontentloaded',
      timeout: 45000,
    });
    await page.waitForSelector('.app-content', { timeout: 25000 }).catch(() => {});
    await page.waitForTimeout(5000);
    const info = await page.evaluate(() => {
      const tables = Array.from(document.querySelectorAll('.app-content table'));
      const out = [];
      for (const t of tables) {
        const heads = Array.from(t.querySelectorAll('thead th')).map((h) => (h.textContent || '').trim());
        const bodyRows = Array.from(t.querySelectorAll('tbody tr')).filter((r) => r.children.length >= 2);
        if (!bodyRows.length) continue;
        const cols = heads.map((h, i) => ({ title: h || `第${i + 1}列`, blank: 0, total: 0 }));
        for (const tr of bodyRows) {
          const cells = Array.from(tr.children);
          cells.forEach((td, i) => {
            const col = cols[i];
            if (!col) return;
            col.total += 1;
            const text = (td.textContent || '').trim();
            // 装饰性单元格（如分布条形图 aria-hidden）不算空白：数值在相邻列里
            const decorative = !!td.querySelector('[aria-hidden="true"]');
            const hasVisual = decorative || !!td.querySelector('img, svg, button, input, select, a');
            if (!text && !hasVisual) col.blank += 1;
          });
        }
        const bad = cols.filter((c) => c.blank > 0);
        if (bad.length) out.push({ heads: heads.slice(0, 12), rows: bodyRows.length, cols: bad });
      }
      return out;
    });
    return { route, tables: info };
  } catch (e) {
    return { route, error: String(e).slice(0, 120) };
  } finally {
    await page.close();
  }
}

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const out = [];
  let idx = 0;
  const CONC = 4;
  async function worker() {
    while (idx < routes.length) {
      const i = idx++;
      const r = await visit(browser, routes[i]);
      out[i] = r;
    }
  }
  await Promise.all(Array.from({ length: CONC }, worker));
  await browser.close();

  fs.writeFileSync(outFile, JSON.stringify(out, null, 1));
  const hit = out.filter((r) => r.tables && r.tables.length);
  let cells = 0;
  for (const r of hit) for (const t of r.tables) for (const c of t.cols) cells += c.blank;
  console.log(`\n有纯空白单元格的页：${hit.length} / ${routes.length}，空白格合计 ${cells}`);
  for (const r of hit) {
    const parts = [];
    for (const t of r.tables) for (const c of t.cols) parts.push(`${c.title}(${c.blank}/${c.total})`);
    console.log(`  ${r.route}  ${parts.join('  ')}`);
  }
  console.log(`\n输出：${outFile}`);
})();

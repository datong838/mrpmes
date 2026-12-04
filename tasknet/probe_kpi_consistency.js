/**
 * probe_kpi_consistency.js —— 跨页数字一致性巡检（2026-12-04 N16）
 *
 * 抓每页 `.proto-status` 里的 (label, value) 以及每个卡片的 (title, meta)，
 * 按 label / title 归组，供离线比同一指标在不同页面是否给出不同数字。
 * 只读，只发 GET。
 *
 * 用法：node probe_kpi_consistency.js [--from 0 --to 189]
 */
const { chromium } = require('/Users/ddt/work/projects/aiagent/browser/headless-playwright/node_modules/playwright-core');
const os = require('os');
const path = require('path');
const fs = require('fs');

const ROOT = '/Users/ddt/work/projects/aiagent/mrpmes/tasknet';
const routes = JSON.parse(fs.readFileSync(path.join(ROOT, 'route-list.json'), 'utf8'));
const argv = process.argv.slice(2);
const argOf = (k, d) => {
  const i = argv.indexOf(k);
  return i >= 0 ? Number(argv[i + 1]) : d;
};
const from = argOf('--from', 0);
const to = argOf('--to', routes.length);
const OUT = path.join(ROOT, 'shots/kpi');
fs.mkdirSync(OUT, { recursive: true });

const CHROME = path.join(
  os.homedir(),
  'Library/Caches/ms-playwright/chromium-1255/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'
);

async function visit(browser, route) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  try {
    await page.goto('http://127.0.0.1:5173/preview.html#' + route, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForSelector('.app-content', { timeout: 25000 }).catch(() => {});
    await page.waitForTimeout(5200);
    const data = await page.evaluate(() => {
      const strip = (s) => (s || '').replace(/\s+/g, ' ').trim();
      const kpis = [];
      document.querySelectorAll('.status-line > span').forEach((el) => {
        // 结构：<span><i class="dot"/>标签 值</span>
        const txt = strip(el.textContent);
        const m = txt.match(/^(.+?)\s+([\d.,\-—]+.*)$/);
        if (m) kpis.push({ label: m[1].trim(), value: m[2].trim() });
        else if (txt) kpis.push({ label: txt, value: '' });
      });
      const sections = [];
      document.querySelectorAll('.proto-section .section-heading').forEach((h) => {
        const title = strip(h.querySelector('h2')?.textContent);
        const meta = strip(h.querySelector('span')?.textContent);
        if (title) sections.push({ title, meta });
      });
      return { kpis, sections };
    });
    return { route, ...data };
  } catch (e) {
    return { route, error: String(e).slice(0, 100), kpis: [], sections: [] };
  } finally {
    await page.close();
  }
}

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const list = routes.slice(from, to);
  const results = [];
  const P = 4;
  for (let i = 0; i < list.length; i += P) {
    const got = await Promise.all(list.slice(i, i + P).map((r) => visit(browser, r)));
    results.push(...got);
    process.stdout.write(`\r${results.length}/${list.length}`);
  }
  await browser.close();
  const file = path.join(OUT, `kpi-${from}-${to}.json`);
  fs.writeFileSync(file, JSON.stringify(results, null, 1));
  const withKpi = results.filter((r) => r.kpis.length > 0);
  console.log(`\n${results.length} 页；有 KPI 条的 ${withKpi.length} 页；报告 ${file}`);
})();

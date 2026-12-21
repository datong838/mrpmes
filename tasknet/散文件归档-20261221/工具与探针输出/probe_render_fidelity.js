/**
 * probe_render_fidelity.js —— 渲染保真度巡检（2026-12-04 N13）
 *
 * 逐页对照「接口给了多少条」vs「页面真渲染了多少行」，抓两类缺陷：
 *   A. API_HAS_DATA_PAGE_EMPTY —— 接口 items.length>0，但表格 0 行（或只有空态行）
 *   B. EMPTY_COLUMN            —— 某列在所有行里都是 ''/'—'/'-'（通常=字段名对不上）
 * 只读，只发 GET。
 *
 * 用法：node probe_render_fidelity.js [--from 0 --to 95]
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
const OUT = path.join(ROOT, 'shots/render-fidelity');
fs.mkdirSync(OUT, { recursive: true });

const CHROME = path.join(
  os.homedir(),
  'Library/Caches/ms-playwright/chromium-1255/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'
);

const EMPTY_TOKENS = ['', '—', '-', '--', '暂无', '无', 'n/a', 'null', 'undefined'];

function countItems(json) {
  if (Array.isArray(json)) return json.length;
  if (json && typeof json === 'object') {
    for (const k of ['items', 'records', 'rows', 'list', 'data', 'groups', 'tasks']) {
      if (Array.isArray(json[k])) return json[k].length;
    }
    if (typeof json.total === 'number') return json.total;
  }
  return 0;
}

async function visit(browser, route) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const apiStats = new Map(); // url -> count
  page.on('response', async (res) => {
    try {
      if (res.request().method() !== 'GET') return;
      if (!res.url().includes('/api/')) return;
      if (!(res.headers()['content-type'] || '').includes('json')) return;
      if (res.status() >= 400) return;
      const body = await res.json().catch(() => null);
      if (body === null) return;
      const n = countItems(body);
      const key = res.url().replace(/^https?:\/\/[^/]+/, '');
      apiStats.set(key, Math.max(apiStats.get(key) ?? 0, n));
    } catch {
      /* 响应体读不到就跳过，不误报 */
    }
  });
  try {
    await page.goto('http://127.0.0.1:5173/preview.html#' + route, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForSelector('.app-content', { timeout: 25000 }).catch(() => {});
    await page.waitForTimeout(5500);

    const dom = await page.evaluate(() => {
      const EMPTY = ['', '—', '-', '--', '暂无', '无', 'n/a', 'null', 'undefined'];
      const tables = [...document.querySelectorAll('.app-content table')];
      const withHead = tables.filter((t) => t.querySelector('thead'));
      const t = withHead.find((x) => x.querySelectorAll('tbody tr').length > 1) || withHead[0] || null;
      let rows = [];
      let heads = [];
      if (t) {
        heads = [...t.querySelectorAll('thead th')].map((th) => th.textContent.trim());
        rows = [...t.querySelectorAll('tbody tr')]
          .map((tr) => [...tr.querySelectorAll('td')].map((td) => td.textContent.trim()))
          .filter((cells) => {
            // 过滤「暂无数据」这类空态行（整行只有一格）
            if (cells.length <= 1) return false;
            const joined = cells.join('').toLowerCase();
            return !EMPTY.some((tok) => tok && joined === tok.repeat(cells.length));
          });
      }
      const li = document.querySelectorAll('.app-content li').length;
      return { heads, rows, rowCount: rows.length, liCount: li, tableCount: withHead.length };
    });

    // 2026-12-04 修正：区分「真空白 ''」与「占位符 —/-」。页面显示 — 是诚实占位，不算缺陷。
    const colBlank = dom.heads.map((h, i) => {
      if (dom.rows.length === 0) return 0;
      return dom.rows.filter((r) => (r[i] ?? '').trim() === '').length / dom.rows.length;
    });

    const apiMax = [...apiStats.values()].reduce((a, b) => Math.max(a, b), 0);
    const apiUrls = [...apiStats.entries()].filter(([, n]) => n > 0).map(([u, n]) => `${n} ${u}`).slice(0, 3);

    let verdict = 'OK';
    if (apiMax > 0 && dom.rowCount === 0 && dom.liCount === 0) verdict = 'API_HAS_DATA_PAGE_EMPTY';
    else if (apiMax > 0 && dom.rowCount === 0 && dom.liCount > 0) verdict = 'LIST_OK'; // 用 li 渲染，正常
    else if (apiMax === 0 && dom.rowCount === 0 && dom.tableCount > 0) verdict = 'BOTH_EMPTY';
    else if (dom.rowCount === 0 && dom.tableCount === 0) verdict = 'NO_TABLE';

    const emptyCols = dom.heads
      .map((h, i) => ({ col: h, ratio: colBlank[i] }))
      .filter((c) => c.ratio === 1 && dom.rowCount >= 3)
      .map((c) => c.col);

    return {
      route,
      verdict,
      apiMax,
      apiUrls,
      rowCount: dom.rowCount,
      liCount: dom.liCount,
      tableCount: dom.tableCount,
      emptyCols,
    };
  } catch (e) {
    return { route, verdict: 'ERR', error: String(e).slice(0, 110) };
  } finally {
    await page.close();
  }
}

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const list = routes.slice(from, to);
  const results = [];
  const P = 3;
  for (let i = 0; i < list.length; i += P) {
    const got = await Promise.all(list.slice(i, i + P).map((r) => visit(browser, r)));
    results.push(...got);
    process.stdout.write(`\r${results.length}/${list.length}`);
  }
  await browser.close();
  const file = path.join(OUT, `report-${from}-${to}.json`);
  fs.writeFileSync(file, JSON.stringify(results, null, 1));

  const bad = results.filter((r) => r.verdict === 'API_HAS_DATA_PAGE_EMPTY' || r.verdict === 'ERR');
  const colIssues = results.filter((r) => (r.emptyCols || []).length > 0);
  console.log(`\n${results.length} 页 → 接口有数据但页面空 ${bad.length} 页；整列真空白 ${colIssues.length} 页`);
  for (const b of bad) console.log(`  ${b.verdict} ${b.route}  apiMax=${b.apiMax} rows=${b.rowCount} li=${b.liCount}  ${b.error ?? ''}`);
  for (const c of colIssues) console.log(`  空列 ${c.route}  「${c.emptyCols.join('/')}」 rows=${c.rowCount}`);
  console.log(`报告：${file}`);
})();

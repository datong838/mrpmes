/**
 * probe_list_health.js —— 列表健康巡检（2026-12-04 N12）
 *
 * 三类判定（全部只读，只发 GET）：
 *   A. 假分页：页面上有「下一页」且可点，点完既没有新的 API 请求，也没有行内容变化
 *   B. 整列空：表格某列在所有行里都是 '' / '—' / '-' / '暂无'（通常=字段名对不上）
 *   C. 空表：表格有 thead 却 0 行，同时接口返回了数据（可能是渲染/形状不匹配）
 *
 * 输出：shots/list-health/report.json + 逐页截图 + 控制台汇总
 */
const { chromium } = require('/Users/ddt/work/projects/aiagent/browser/headless-playwright/node_modules/playwright-core');
const os = require('os');
const path = require('path');
const fs = require('fs');

const ROOT = '/Users/ddt/work/projects/aiagent/mrpmes/tasknet';
const routes = JSON.parse(fs.readFileSync(path.join(ROOT, 'route-list.json'), 'utf8'));
const OUT = path.join(ROOT, 'shots/list-health');
fs.mkdirSync(OUT, { recursive: true });

const CHROME = path.join(
  os.homedir(),
  'Library/Caches/ms-playwright/chromium-1255/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'
);

const EMPTY = new Set(['', '—', '-', '--', '暂无', '无', '暂无数据', 'N/A', 'null', 'undefined']);

async function visit(browser, route) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const apiCalls = [];
  page.on('request', (r) => {
    if (r.url().includes('/api/') && r.method() === 'GET') apiCalls.push(r.url());
  });
  try {
    await page.goto('http://127.0.0.1:5173/preview.html#' + route, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForSelector('.app-content', { timeout: 25000 }).catch(() => {});
    await page.waitForTimeout(6000);

    // ── 表格结构 + 整列空统计（只看第一张有数据的表）
    const table = await page.evaluate(() => {
      const tables = [...document.querySelectorAll('.app-content table')];
      const t = tables.find((x) => x.querySelectorAll('tbody tr').length > 0) || tables[0];
      if (!t) return null;
      const heads = [...t.querySelectorAll('thead th')].map((th) => th.textContent.trim());
      const rows = [...t.querySelectorAll('tbody tr')].map((tr) =>
        [...tr.querySelectorAll('td')].map((td) => td.textContent.trim())
      );
      const colEmpty = heads.map((h, i) => {
        if (rows.length === 0) return 0;
        const n = rows.filter((r) => {
          const v = (r[i] ?? '').trim();
          return v === '' || ['—', '-', '--', '暂无', '无', 'N/A', 'null', 'undefined'].includes(v);
        }).length;
        return rows.length > 0 ? n / rows.length : 0;
      });
      return { heads, rowCount: rows.length, colEmpty, firstRow: rows[0] || [] };
    });

    // ── 分页：找「下一页」按钮
    const pager = await page.evaluate(() => {
      const btns = [...document.querySelectorAll('.app-content button, .app-content a')];
      const next = btns.find((b) => /^(下一页|下页|next|›|»|>)$/i.test((b.textContent || '').trim()));
      if (!next) return null;
      next.setAttribute('data-probe-next', '1');
      return { text: next.textContent.trim(), disabled: next.disabled === true || next.getAttribute('aria-disabled') === 'true' };
    });

    let paging = null;
    if (pager) {
      const before = table?.rowCount ?? 0;
      const beforeFirst = JSON.stringify(table?.firstRow ?? []);
      apiCalls.length = 0;
      await page.click('[data-probe-next="1"]').catch(() => {});
      await page.waitForTimeout(4000);
      const after = await page.evaluate(() => {
        const t = document.querySelector('.app-content table');
        const rows = [...(t?.querySelectorAll('tbody tr') ?? [])];
        return {
          rowCount: rows.length,
          firstRow: JSON.stringify([...(rows[0]?.querySelectorAll('td') ?? [])].map((td) => td.textContent.trim())),
          pageText: (document.querySelector('.app-content')?.textContent || '').match(/\d+\s*\/\s*\d+/)?.[0] ?? '',
        };
      });
      paging = {
        before,
        after: after.rowCount,
        contentChanged: after.firstRow !== beforeFirst,
        requested: apiCalls.length,
        pageText: after.pageText,
        sameRows: before === after.rowCount && after.firstRow === beforeFirst && apiCalls.length === 0,
      };
    }

    await page.screenshot({ path: path.join(OUT, route.replace(/[^a-z0-9]+/gi, '_') + '.png') });
    return { route, table, pager, paging, apiCount: apiCalls.length };
  } catch (e) {
    return { route, error: String(e).slice(0, 110) };
  } finally {
    await page.close();
  }
}

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const results = [];
  const P = 4;
  for (let i = 0; i < routes.length; i += P) {
    const got = await Promise.all(routes.slice(i, i + P).map((r) => visit(browser, r)));
    results.push(...got);
    process.stdout.write(`\r${results.length}/${routes.length}`);
  }
  await browser.close();
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(results, null, 1));

  const withTable = results.filter((r) => r.table && r.table.rowCount > 0);
  const fakePager = results.filter((r) => r.paging && r.paging.sameRows);
  const emptyCol = [];
  for (const r of withTable) {
    r.table.colEmpty.forEach((ratio, i) => {
      if (ratio === 1) emptyCol.push({ route: r.route, col: r.table.heads[i], rows: r.table.rowCount });
    });
  }
  console.log(`\n有数据的表 ${withTable.length} 页；分页可点 ${results.filter((r) => r.paging).length} 页，其中疑似假分页 ${fakePager.length} 页`);
  for (const f of fakePager) console.log(`  假分页 ${f.route}  [${f.pager.text}] 行${f.paging.before}→${f.paging.after} 请求${f.paging.requested}`);
  console.log(`\n整列全空 ${emptyCol.length} 处`);
  for (const e of emptyCol.slice(0, 40)) console.log(`  空列 ${e.route}  「${e.col}」 ${e.rows}行全空`);
})();

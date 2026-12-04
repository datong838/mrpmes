/**
 * probe_pager.js —— 分页/筛选边界行为巡检（2026-12-04 N17）
 *
 * 对每个有「下一页」的分页页面依次验证：
 *   ① 第 1 页点「下一页」：是否发了新请求、page 参数是否变成 2、首行内容是否变化
 *   ② 再点「上一页」：是否回到原首行
 *   ③ 筛选保留：输入关键字查询后翻页，请求里 keyword 是否还在（条件不被翻页丢掉）
 * 只点按钮，只发 GET，不写数据。
 *
 * 用法：node probe_pager.js [--from 0 --to 189]
 */
const { chromium } = require('/Users/ddt/work/projects/aiagent/browser/headless-playwright/node_modules/playwright-core');
const os = require('os');
const path = require('path');
const fs = require('fs');

const ROOT = '/Users/ddt/work/projects/aiagent/mrpmes/tasknet';
const ARGV0 = process.argv.slice(2);
const listIdx = ARGV0.indexOf('--list');
const routes = JSON.parse(
  fs.readFileSync(path.join(ROOT, listIdx >= 0 ? ARGV0[listIdx + 1] : 'route-list.json'), 'utf8'),
);
const argv = process.argv.slice(2);
const argOf = (k, d) => {
  const i = argv.indexOf(k);
  return i >= 0 ? Number(argv[i + 1]) : d;
};
const from = argOf('--from', 0);
const to = argOf('--to', routes.length);
const OUT = path.join(ROOT, 'shots/pager');
fs.mkdirSync(OUT, { recursive: true });

const CHROME = path.join(
  os.homedir(),
  'Library/Caches/ms-playwright/chromium-1255/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'
);

const NEXT = /^(下一页|下页|next|›|»|>|Next)$/i;
const PREV = /^(上一页|上页|prev|‹|«|<|Prev)$/i;

function pageParamOf(url) {
  try {
    const u = new URL(url);
    for (const k of ['page', 'pageNo', 'pageNum', 'current']) {
      if (u.searchParams.has(k)) return Number(u.searchParams.get(k));
    }
  } catch { /* ignore */ }
  return null;
}

async function visit(browser, route) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
  const calls = [];
  page.on('request', (r) => {
    if (r.method() === 'GET' && r.url().includes('/api/')) calls.push(r.url());
  });
  try {
    await page.goto('http://127.0.0.1:5173/preview.html#' + route, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForSelector('.app-content', { timeout: 25000 }).catch(() => {});
    await page.waitForTimeout(5800);

    const snapshot = async () =>
      page.evaluate(() => {
        const t = document.querySelector('.app-content table');
        const rows = [...(t?.querySelectorAll('tbody tr') ?? [])].filter((r) => r.querySelectorAll('td').length > 1);
        const first = rows[0] ? [...rows[0].querySelectorAll('td')].map((td) => td.textContent.trim()).join('|') : '';
        return { rows: rows.length, first };
      });

    const btns = await page.evaluate(
      ({ next, prev }) => {
        const list = [...document.querySelectorAll('.app-content button, .app-content a')];
        const n = list.find((b) => new RegExp(next, 'i').test((b.textContent || '').trim()));
        const p = list.find((b) => new RegExp(prev, 'i').test((b.textContent || '').trim()));
        if (n) n.setAttribute('data-probe-next', '1');
        if (p) p.setAttribute('data-probe-prev', '1');
        return { hasNext: !!n, nextDisabled: n ? n.disabled === true : null, hasPrev: !!p };
      },
      { next: NEXT.source, prev: PREV.source },
    );
    if (!btns.hasNext) return { route, verdict: 'NO_PAGER' };
    if (btns.nextDisabled) return { route, verdict: 'SINGLE_PAGE' };

    const before = await snapshot();
    calls.length = 0;
    await page.click('[data-probe-next="1"]').catch(() => {});
    await page.waitForTimeout(2800);
    const after = await snapshot();
    const pageAfter = calls.map(pageParamOf).filter((n) => n !== null).pop() ?? null;

    let verdict = 'OK';
    if (calls.length === 0 && after.first === before.first) verdict = 'FAKE_NO_REQUEST';
    else if (pageAfter !== null && pageAfter < 2) verdict = 'PAGE_PARAM_STUCK';
    else if (after.first === before.first && after.rows === before.rows) verdict = 'SAME_CONTENT';

    // 上一页回退
    let back = null;
    if (btns.hasPrev) {
      calls.length = 0;
      await page.click('[data-probe-prev="1"]').catch(() => {});
      await page.waitForTimeout(2600);
      const backSnap = await snapshot();
      back = { restored: backSnap.first === before.first, first: backSnap.first.slice(0, 40) };
    }

    // 筛选后翻页是否保留条件
    let filterKeep = null;
    const kwInput = await page.$('.app-content input[type="text"], .app-content input:not([type])');
    if (kwInput) {
      await kwInput.fill('XD');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(2200);
      const kwCall = calls.find((u) => /keyword=X|keyword=XD|q=XD/.test(u)) ?? null;
      if (kwCall) {
        calls.length = 0;
        await page.click('[data-probe-next="1"]').catch(() => {});
        await page.waitForTimeout(2400);
        filterKeep = calls.some((u) => /keyword=XD|q=XD/.test(u));
      }
    }

    return {
      route,
      verdict,
      rowsBefore: before.rows,
      rowsAfter: after.rows,
      firstChanged: after.first !== before.first,
      requested: calls.length,
      pageAfter,
      back,
      filterKeep,
    };
  } catch (e) {
    return { route, verdict: 'ERR', error: String(e).slice(0, 100) };
  } finally {
    await page.close();
  }
}

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const list = routes.slice(from, to);
  const results = [];
  const P = 2;
  for (let i = 0; i < list.length; i += P) {
    const got = await Promise.all(list.slice(i, i + P).map((r) => visit(browser, r)));
    results.push(...got);
    process.stdout.write(`\r${results.length}/${list.length}`);
  }
  await browser.close();
  const file = path.join(OUT, `pager-${from}-${to}.json`);
  fs.writeFileSync(file, JSON.stringify(results, null, 1));

  const counted = (v) => results.filter((r) => r.verdict === v).length;
  console.log(`\n${results.length} 页 → 有分页 ${results.length - counted('NO_PAGER')}；单页禁用 ${counted('SINGLE_PAGE')}`);
  const bad = results.filter((r) => ['FAKE_NO_REQUEST', 'PAGE_PARAM_STUCK', 'SAME_CONTENT', 'ERR'].includes(r.verdict));
  console.log(`问题 ${bad.length} 页：`);
  for (const b of bad) console.log(`  ${b.verdict} ${b.route}  rows ${b.rowsBefore}→${b.rowsAfter} page=${b.pageAfter} req=${b.requested} ${b.error ?? ''}`);
  const filterLost = results.filter((r) => r.filterKeep === false);
  console.log(`筛选条件翻页丢失 ${filterLost.length} 页：${filterLost.map((r) => r.route).join(', ')}`);
  console.log(`报告 ${file}`);
})();

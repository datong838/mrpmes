/**
 * probe_empty_state.js —— 空态文案语义探针（2026-12-05）
 *
 * 目的：找出「页面显示『暂无数据』，但其实不是没数据」的页。
 *   - 接口 404/501（后端根本没这个契约）→ 说「暂无数据」是撒谎
 *   - 接口 200 但返回空 → 真无数据，说「暂无数据」正确
 *   - 需要先选条件（页面有 select/日期 input 且列表为空）→ 应说「请先选择条件」
 *
 * 用法：node probe_empty_state.js [outFile] [--limit N]
 * 输出：tasknet/probe-empty-state.json
 */
const { chromium } = require('/Users/ddt/work/projects/aiagent/browser/headless-playwright/node_modules/playwright-core');
const os = require('os');
const path = require('path');
const fs = require('fs');

const ROOT = '/Users/ddt/work/projects/aiagent/mrpmes/tasknet';
const allRoutes = JSON.parse(fs.readFileSync(path.join(ROOT, 'route-list.json'), 'utf8'));
// --routes=/a,/b 只跑指定路由（改完页面定点复验用）
const routesArg = (process.argv.find((a) => a.startsWith('--routes=')) || '').slice('--routes='.length);
const routes = routesArg ? routesArg.split(',').map((s) => s.trim()).filter(Boolean) : allRoutes;
const args = process.argv.slice(2);
const outFile = args.find((a) => !a.startsWith('--')) || path.join(ROOT, 'probe-empty-state.json');
const limitIdx = args.indexOf('--limit');
const limit = limitIdx >= 0 ? Number(args[limitIdx + 1]) : routes.length;

const CHROME = path.join(
  os.homedir(),
  'Library/Caches/ms-playwright/chromium-1255/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'
);

const EMPTY_RE = /暂无|没有可显示|无可显示|无数据|空列表/;

async function visit(browser, route) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const api = [];
  const apiAll = [];
  page.on('response', (r) => {
    const u = r.url();
    if (!u.includes('/api/')) return;
    const st = r.status();
    let p = '';
    try {
      p = new URL(u).pathname;
    } catch {
      p = u;
    }
    apiAll.push({ status: st, path: p.slice(0, 90) });
    if (st >= 400) api.push({ status: st, path: p.slice(0, 90) });
  });
  try {
    await page.goto('http://127.0.0.1:5173/preview.html#' + route, {
      waitUntil: 'domcontentloaded',
      timeout: 45000,
    });
    await page.waitForSelector('.app-content', { timeout: 25000 }).catch(() => {});
    await page.waitForTimeout(6000);
    const info = await page.evaluate(() => {
      const c = document.querySelector('.app-content');
      if (!c) return { ok: false };
      const text = c.innerText || '';
      const lines = text
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      // 空白提示分为五种「说法」，判定要用「说法」而不是「有没有字」
      const KINDS = [
        ['idle', /尚未查询|尚未搜索|请先.{0,16}(查询|选择|输入)/],
        ['gap', /来源缺失|未提供|未接入|暂不支持|后端当前只提供/],
        ['forbidden', /无权查看|无权限/],
        ['failed', /查询失败|加载失败/],
        ['empty', /暂无|没有可显示|无可显示|无数据|空列表/],
      ];
      const kinds = [];
      for (const [k, re] of KINDS) {
        const hit = lines.find((l) => re.test(l));
        if (hit) kinds.push({ kind: k, text: hit.slice(0, 120) });
      }
      const emptyText = kinds.filter((k) => k.kind === 'empty').map((k) => k.text).join(' | ');
      const idleText = kinds.filter((k) => k.kind === 'idle').map((k) => k.text).join(' | ');
      const failText = kinds
        .filter((k) => k.kind === 'gap' || k.kind === 'forbidden' || k.kind === 'failed')
        .map((k) => k.text)
        .join(' | ');
      // 真实数据行 = 不含任何一种空白说法的 tbody 行
      const hintRe = new RegExp(KINDS.map(([, re]) => re.source).join('|'));
      // 真实数据行：至少两格（空白提示行是单格 colSpan），且整行不是在说「暂无/尚未查询」
      // 真实数据行只看「是不是一格」：空白提示行都是单格 colSpan，
      // 不能再用文案过滤——数据行里出现「无数据」这种单元格值是合法的。
      const dataRows = Array.from(c.querySelectorAll('tbody tr')).filter(
        (tr) => tr.children.length >= 2,
      ).length;
      // 后端枚举码直接漏到页面上（如 unknown / in_progress / no_data），人看不懂
      const ENUM_RE =
        /\b(unknown|in_progress|no_data|not_started|pending|blocked|partial|ready|active|inactive|draft|submitted|approved|rejected|accepted|confirmed|verified|generated|published|released|archived|staged|validating|applied|retired|obsolete|settled|calculated|online|offline|open|closed|done|completed|cancelled|canceled|failed|success|running|queued|measured|measuring|received|dispatched|quoted|adopted|answered)\b/;
      const enumLeak = lines.filter((l) => ENUM_RE.test(l) && l.length <= 60).slice(0, 3);
      // 去掉所有空白提示行后剩下的正文（用来判断「真的什么都没有」还是「卡片式内容」）
      const restLines = lines.filter((l) => !hintRe.test(l));
      const cardCount =
        c.querySelectorAll('li, .proto-card, [class*="card"], [class*="tile"], [class*="item"]').length;
      return {
        ok: true,
        h1: (c.querySelector('h1')?.textContent || '').trim().slice(0, 34),
        enumLeak,
        restChars: restLines.join(' ').length,
        sample: restLines.slice(0, 6).join(' / ').slice(0, 140),
        cards: cardCount,
        kinds: kinds.map((k) => k.kind),
        emptyText: emptyText.slice(0, 160),
        idleText: idleText.slice(0, 160),
        failText: failText.slice(0, 160),
        rows: dataRows,
        sections: c.querySelectorAll('.proto-section').length,
        selects: c.querySelectorAll('select').length,
        dateInputs: c.querySelectorAll('input[type="date"], input[type="month"]').length,
        blankHint: !!document.querySelector('.page-blank-hint'),
        tableCount: c.querySelectorAll('table').length,
      };
    });
    if (!info.ok) return { route, error: 'no .app-content' };

    const has404 = api.some((a) => a.status === 404 || a.status === 501);
    const has5xx = api.some((a) => a.status >= 500);
    const okCalls = apiAll.filter((a) => a.status === 200).length;
    const has = (k) => info.kinds.includes(k);
    const noData = info.rows === 0;

    let verdict = 'HAS_DATA';
    if (noData) {
      if (has404 && has('empty')) verdict = 'MISLEADING'; // 后端缺契约却说「暂无」
      else if (has5xx && has('empty')) verdict = 'MISLEADING_5XX';
      else if (has404 || has5xx) verdict = 'HONEST_GAP'; // 4xx/5xx 但说了「来源缺失/查询失败」
      else if (okCalls === 0) {
        if (has('empty')) verdict = 'FALSE_EMPTY'; // 一次查询都没发就报「暂无」→ 红
        else if (has('idle')) verdict = 'IDLE_OK'; // 明确说「尚未查询」
        else verdict = (info.restChars || 0) >= 200 ? 'CONTENT' : 'NO_TEXT';
      } else if (has('empty')) verdict = 'TRUE_EMPTY';
      else if (has('idle')) verdict = 'IDLE_OK';
      else verdict = (info.restChars || 0) >= 200 ? 'CONTENT' : 'NO_TEXT';
    }
    return {
      route,
      verdict,
      h1: info.h1,
      kinds: info.kinds,
      emptyText: info.emptyText,
      idleText: info.idleText,
      failText: info.failText,
      rows: info.rows,
      enumLeak: info.enumLeak,
      restChars: info.restChars,
      sample: info.sample,
      cards: info.cards,
      sections: info.sections,
      selects: info.selects,
      dateInputs: info.dateInputs,
      blankHint: info.blankHint,
      apiCalls: apiAll.length,
      apiOk: okCalls,
      api4xx: api.filter((a) => a.status < 500),
      api5xx: api.filter((a) => a.status >= 500),
    };
  } catch (e) {
    return { route, error: String(e).slice(0, 120) };
  } finally {
    await page.close();
  }
}

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const out = [];
  const queue = routes.slice(0, limit);
  const CONC = 4;
  let idx = 0;
  async function worker() {
    while (idx < queue.length) {
      const i = idx++;
      const r = await visit(browser, queue[i]);
      out[i] = r;
      if (r.verdict === 'MISLEADING' || r.verdict === 'MISLEADING_5XX' || r.verdict === 'FALSE_EMPTY') {
        console.log(`✗ ${r.route}  [${r.verdict}]  api=${r.apiCalls}/ok${r.apiOk}  ${r.emptyText || r.idleText}`);
      }
    }
  }
  await Promise.all(Array.from({ length: CONC }, worker));
  await browser.close();

  fs.writeFileSync(outFile, JSON.stringify(out, null, 1));
  const by = {};
  for (const r of out) by[r.verdict || 'ERR'] = (by[r.verdict || 'ERR'] || 0) + 1;
  console.log('\n=== 汇总 ===');
  for (const [k, v] of Object.entries(by).sort((a, b) => b[1] - a[1])) console.log(`${k}\t${v}`);

  // ---- Gate：只有这三类算红 ----
  // 1) MISLEADING  接口 404/501 却说「暂无数据」
  // 2) ERROR       接口 5xx 却说「暂无数据」
  // 3) FALSE_EMPTY 一次成功的查询都没有（apiOk=0），却已经写出「暂无…」
  const reds = out.filter(
    (r) => r.verdict === 'MISLEADING' || r.verdict === 'MISLEADING_5XX' || r.verdict === 'FALSE_EMPTY',
  );
  if (reds.length > 0) {
    console.log('\n=== 红：空态撒谎 ===');
    for (const r of reds) {
      console.log(`✗ ${r.route}  [${r.verdict}]  api=${r.apiCalls}/ok${r.apiOk}  → ${r.emptyText || '(无空态文案)'}`);
    }
  } else {
    console.log('\n=== 红：0 条（没有页面在没查/查挂的情况下说「暂无」） ===');
  }
  console.log(`\n输出：${outFile}`);
  if (process.argv.includes('--check')) process.exit(reds.length > 0 ? 1 : 0);
})();

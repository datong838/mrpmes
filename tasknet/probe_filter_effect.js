/**
 * probe_filter_effect.js —— 下拉筛选器是不是真的接线（2026-12-05）
 *
 * 判定（对每页取第一个可见下拉框，依次试最多 3 个可选项）：
 *   SENT          选中后发出的 /api 请求里带上了这个值（后端在筛）
 *   REFETCH       选中后确实重新请求了，但值没出现在 URL/body（可能参数名映射，需人看）
 *   FRONT_FILTER  没有请求，但页面内容变了（前端过滤，也算生效）
 *   DEAD          既没请求、内容也没变 —— **筛选器没接线**（红）
 *   NO_SELECT     页面上没有 >=2 项的下拉框
 *
 * 只读：selectOption + 点「查询/筛选」按钮，不发写请求。
 * 用法：node probe_filter_effect.js [--limit N] [--routes=/a,/b]
 */
const { chromium } = require('/Users/ddt/work/projects/aiagent/browser/headless-playwright/node_modules/playwright-core');
const os = require('os');
const path = require('path');
const fs = require('fs');

const ROOT = '/Users/ddt/work/projects/aiagent/mrpmes/tasknet';
const allRoutes = JSON.parse(fs.readFileSync(path.join(ROOT, 'route-list.json'), 'utf8'));
const routesArg = (process.argv.find((a) => a.startsWith('--routes=')) || '').slice('--routes='.length);
const routes = routesArg ? routesArg.split(',').map((s) => s.trim()).filter(Boolean) : allRoutes;
const limitIdx = process.argv.indexOf('--limit');
const limit = limitIdx >= 0 ? Number(process.argv[limitIdx + 1]) : routes.length;
const outFile = path.join(ROOT, 'probe-filter-effect.json');

/**
 * 已知「不是筛选器」的下拉：它们属于录入表单的字段，选它本来就不该发请求。
 * 探针按 class/「全部」选项这两个特征挑筛选器，挑到这几页会自然红；
 * 这里显式登记，避免以后每跑一次都要人肉排除。
 */
const KNOWN_FORM_SELECTS = {
  '/finance/customer-credit': { id: 'cc-cust', why: '「登记授信额度」表单里的客户字段，填表用' },
  '/order/delivery-risk': { id: 'd-level', why: '「交付风险草稿」表单里的等级字段' },
  '/page/tooling-task-route': { id: '任务类型', why: '「创建借还任务」表单里的任务类型字段' },
  '/page/task-search': { id: '范围', why: '搜索范围，属前端过滤；未搜索时无行可过滤' },
};

const CHROME = path.join(
  os.homedir(),
  'Library/Caches/ms-playwright/chromium-1255/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'
);

const snap = () =>
  JSON.stringify({
    rows: document.querySelectorAll('.app-content tbody tr').length,
    first: (document.querySelector('.app-content tbody tr')?.innerText || '').slice(0, 80),
    status: (document.querySelector('.app-content .status-line')?.innerText || '').slice(0, 120),
    cards: document.querySelectorAll('.app-content li').length,
  });

async function visit(browser, route) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const reqs = [];
  page.on('request', (r) => {
    if (!r.url().includes('/api/')) return;
    reqs.push({ url: r.url(), body: (r.postData() || '').slice(0, 300), t: Date.now() });
  });
  try {
    await page.goto('http://127.0.0.1:5173/preview.html#' + route, {
      waitUntil: 'domcontentloaded',
      timeout: 45000,
    });
    await page.waitForSelector('.app-content', { timeout: 25000 }).catch(() => {});
    await page.waitForTimeout(5000);

    const target = await page.evaluate(() => {
      // 只认「筛选器」：在筛选条/工具条里，或者有「全部/不限」这种选项。
      // 表单里的字段下拉（任务类型/客户/等级…）不算筛选器，选它本来就该什么都不发生。
      const score = (s) => {
        let sc = 0;
        if (s.closest('[class*="filter"],[class*="toolbar"],[class*="Filter"],[class*="Toolbar"]')) sc += 2;
        if (
          Array.from(s.options).some(
            (o) => /^(全部|所有|不限)/.test((o.textContent || '').trim()) || ['', 'all', 'ALL'].includes(o.value),
          )
        )
          sc += 2;
        return sc;
      };
      const sels = Array.from(document.querySelectorAll('.app-content select'))
        .filter((s) => {
          const r = s.getBoundingClientRect();
          return r.width > 30 && r.height > 8 && s.options.length > 1;
        })
        .map((s) => ({ s, sc: score(s) }))
        .filter((x) => x.sc > 0)
        .sort((a, b) => b.sc - a.sc);
      if (!sels.length) return null;
      const s = sels[0].s;
      s.setAttribute('data-probe-select', '1');
      return {
        label: s.getAttribute('aria-label') || s.id || s.name || 'select',
        current: s.value,
        options: Array.from(s.options).map((o) => ({ value: o.value, label: (o.textContent || '').trim() })),
      };
    });
    if (!target) return { route, state: 'NO_SELECT' };

    const before = await page.evaluate(snap);
    const tried = [];
    const candidates = target.options.filter((o) => o.value !== target.current).slice(0, 3);
    for (const cand of candidates) {
      const t0 = Date.now();
      try {
        await page.selectOption('[data-probe-select]', cand.value);
      } catch {
        tried.push({ value: cand.value, result: 'SELECT_FAILED' });
        continue;
      }
      await page.waitForTimeout(1300);
      let fired = reqs.filter((r) => r.t >= t0);
      if (!fired.length) {
        await page.evaluate(() => {
          const btns = Array.from(document.querySelectorAll('.app-content button'));
          const b = btns.find((x) => /查询|筛选|应用|搜索|刷新/.test(x.textContent || '') && !x.disabled);
          if (b) b.click();
        });
        await page.waitForTimeout(1800);
        fired = reqs.filter((r) => r.t >= t0);
      }
      const after = await page.evaluate(snap);
      const enc = encodeURIComponent(cand.value);
      const withValue = fired.filter(
        (r) => (cand.value && (r.url.includes(enc) || r.url.includes(cand.value) || r.body.includes(cand.value))) ||
          (cand.value && r.body.includes(enc)),
      );
      let result;
      if (withValue.length > 0) result = 'SENT';
      else if (fired.length > 0) result = 'REFETCH';
      else if (after !== before) result = 'FRONT_FILTER';
      else result = 'DEAD';
      tried.push({ value: cand.value, label: cand.label, result });
      if (result === 'SENT' || result === 'FRONT_FILTER' || result === 'REFETCH') break;
    }
    const known = KNOWN_FORM_SELECTS[route];
    const allDead = tried.length > 0 && tried.every((t) => t.result === 'DEAD');
    return { route, label: target.label, before, tried, ...(allDead && known ? { formField: known.why } : {}) };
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
  const CONC = 3;
  let idx = 0;
  async function worker() {
    while (idx < queue.length) {
      const i = idx++;
      const r = await visit(browser, queue[i]);
      out[i] = r;
      if (r.tried && r.tried.every((t) => t.result === 'DEAD')) console.log(`✗ DEAD ${r.route}  (${r.label})`);
    }
  }
  await Promise.all(Array.from({ length: CONC }, worker));
  await browser.close();

  const finalState = (r) => {
    if (r.state) return r.state;
    if (r.error) return 'ERR';
    if (r.formField) return 'FORM_FIELD';
    const t = r.tried || [];
    if (t.some((x) => x.result === 'SENT')) return 'SENT';
    if (t.some((x) => x.result === 'REFETCH')) return 'REFETCH';
    if (t.some((x) => x.result === 'FRONT_FILTER')) return 'FRONT_FILTER';
    if (t.length && t.every((x) => x.result === 'DEAD')) return 'DEAD';
    return 'OTHER';
  };
  const by = {};
  for (const r of out) by[finalState(r)] = (by[finalState(r)] || 0) + 1;
  fs.writeFileSync(outFile, JSON.stringify(out, null, 1));
  console.log('\n=== 汇总 ===');
  for (const [k, v] of Object.entries(by).sort((a, b) => b[1] - a[1])) console.log(`${k}\t${v}`);
  const dead = out.filter((r) => finalState(r) === 'DEAD');
  const formFields = out.filter((r) => finalState(r) === 'FORM_FIELD');
  if (formFields.length) {
    console.log(`\n已知表单字段下拉（不算红）：${formFields.length}`);
    for (const r of formFields) console.log(`  · ${r.route}  ${r.label} —— ${r.formField}`);
  }
  console.log(`\n红（下拉框完全没反应）：${dead.length}`);
  for (const r of dead) console.log(`  ✗ ${r.route}  ${r.label}`);
  console.log(`\n输出：${outFile}`);
})();

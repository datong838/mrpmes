/**
 * probe_search_effect.js —— 搜索框是否真的接后端（2026-12-04 N11-b）
 *
 * 判定逻辑（每页）：
 *   1. 找到第一个可见文本输入框（placeholder/aria-label 含 搜索/查询/按/编号/编码/名称）
 *   2. 输入一个必然查不到的值 `ZZQQ不存在的关键字`
 *   3. 回车 + 点附近「搜索/查询」按钮
 *   4. 收网：任一 /api 请求的 URL 或 body 里出现该关键字 → SENT（后端在查）
 *            列表行数变 0                                → FILTERED（前端过滤，也算生效）
 *            两者皆无                                     → DEAD（搜索框没接线）
 *
 * 注意：只读操作，不发写请求。
 */
const { chromium } = require('/Users/ddt/work/projects/aiagent/browser/headless-playwright/node_modules/playwright-core');
const os = require('os');
const path = require('path');
const fs = require('fs');

const ROOT = '/Users/ddt/work/projects/aiagent/mrpmes/tasknet';
const routes = JSON.parse(fs.readFileSync(path.join(ROOT, 'route-list.json'), 'utf8'));
const OUT = path.join(ROOT, 'shots/search-probe');
fs.mkdirSync(OUT, { recursive: true });
const KW = 'ZZQQ不存在关键字';

const CHROME = path.join(
  os.homedir(),
  'Library/Caches/ms-playwright/chromium-1255/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'
);

async function visit(browser, route) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const hits = [];
  page.on('request', (r) => {
    if (!r.url().includes('/api/')) return;
    const body = r.postData() || '';
    if (r.url().includes(encodeURIComponent(KW)) || r.url().includes(KW) || body.includes(KW)) hits.push(r.url().slice(-70));
  });
  try {
    await page.goto('http://127.0.0.1:5173/preview.html#' + route, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForSelector('.app-content', { timeout: 25000 }).catch(() => {});
    await page.waitForTimeout(5000);

    const target = await page.evaluate(() => {
      const inputs = [...document.querySelectorAll('.app-content input')];
      const ok = inputs.find((i) => {
        const type = (i.getAttribute('type') || 'text').toLowerCase();
        if (!['text', 'search', ''].includes(type)) return false;
        const hint = `${i.placeholder || ''}${i.getAttribute('aria-label') || ''}`;
        if (!/搜索|查询|按|编号|编码|名称/.test(hint)) return false;
        const r = i.getBoundingClientRect();
        return r.width > 30 && r.height > 10;
      });
      if (!ok) return null;
      ok.setAttribute('data-probe-target', '1');
      return ok.placeholder || ok.getAttribute('aria-label') || 'input';
    });
    if (!target) return { route, state: 'NO_INPUT' };

    const before = await page.evaluate(() => document.querySelectorAll('.app-content tbody tr').length);

    const box = await page.$('[data-probe-target="1"]');
    await box.click({ clickCount: 3 }).catch(() => {});
    await box.fill(KW).catch(() => {});
    await box.press('Enter').catch(() => {});
    await page.waitForTimeout(500);

    // 再试一下「搜索/查询」按钮
    await page.evaluate(() => {
      const btns = [...document.querySelectorAll('.app-content button')];
      const b = btns.find((x) => /^(搜索|查询|查找|筛选)$/.test((x.textContent || '').trim()));
      if (b) b.click();
    });
    await page.waitForTimeout(3500);

    const after = await page.evaluate(() => document.querySelectorAll('.app-content tbody tr').length);
    const emptyText = await page.evaluate(() => {
      const t = document.querySelector('.app-content');
      return /暂无|没有|无匹配|未找到/.test(t?.textContent?.slice(0, 4000) || '');
    });

    let state = 'DEAD';
    if (hits.length > 0) state = 'SENT';
    else if (after === 0 && before > 0) state = 'FILTERED';
    else if (emptyText && before > 0) state = 'FILTERED';

    await page.screenshot({ path: path.join(OUT, route.replace(/[^a-z0-9]+/gi, '_') + '.png') });
    return { route, state, target, before, after, hits: hits.slice(0, 2), emptyText };
  } catch (e) {
    return { route, state: 'ERR', error: String(e).slice(0, 100) };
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
  const withInput = results.filter((r) => r.state !== 'NO_INPUT');
  const dead = withInput.filter((r) => r.state === 'DEAD' || r.state === 'ERR');
  console.log(`\n有搜索框的页面 ${withInput.length} 个；疑似没接线 ${dead.length} 个`);
  for (const d of dead) console.log(`  ${d.state} ${d.route}  [${d.target}] before=${d.before} after=${d.after}`);
  const byState = withInput.reduce((a, r) => ((a[r.state] = (a[r.state] || 0) + 1), a), {});
  console.log('状态分布:', JSON.stringify(byState));
})();

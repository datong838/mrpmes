/**
 * verify_write_guards.js —— 写入口诚实降级验证（2026-12-04 N11 批）
 *
 * 目的：证明这些页面在「后端没有写接口」时的行为是**明确说明 + 不可提交**，
 *      而不是点下去发一个 405 请求。检测项：
 *        1) 是否有 405 / METHOD_NOT_ALLOWED 网络请求（应为 0）
 *        2) 来源缺失说明是否渲染（data-testid 命中）
 *        3) 提交按钮是否 disabled（应为 true）
 *        4) 横向溢出 / pageerror / 空白
 */
const { chromium } = require('/Users/ddt/work/projects/aiagent/browser/headless-playwright/node_modules/playwright-core');
const os = require('os');
const path = require('path');
const fs = require('fs');

const OUT = '/Users/ddt/work/projects/aiagent/mrpmes/tasknet/shots/n11';
fs.mkdirSync(OUT, { recursive: true });

const CHROME = path.join(
  os.homedir(),
  'Library/Caches/ms-playwright/chromium-1255/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'
);

const CASES = [
  { name: 'dispatch-commitments', route: '/page/dispatch-commitments', note: 'commitment-write-unavailable', btn: '.commitment-form button[type=submit]' },
  { name: 'job-system', route: '/page/job-system', note: 'job-write-unavailable', btn: 'form[data-testid=job-form] button[type=submit]' },
  { name: 'payable-import', route: '/page/payable-import', note: 'payable-write-unavailable', btn: '[data-testid=btn-submit]' },
  { name: 'design-overview', route: '/page/design-overview', note: 'design-overview-write-unavailable', btn: '.design-overview__form button[type=submit]' },
  { name: 'design-states', route: '/page/design-states', note: 'design-states-write-unavailable', btn: '.design-states-page__form button[type=submit]' },
  { name: 'purchase-demand-allocation', route: '/page/purchase-demand-allocation', note: 'quotes-source-missing', btn: null },
  { name: 'product-specification', route: '/page/product-specification', note: 'spec-write-unavailable', btn: '[data-testid=spec-form] button[type=submit]' },
  { name: 'tooling-task-route', route: '/page/tooling-task-route', note: 'tooling-task-write-unavailable', btn: 'form[data-testid=create-form] button[type=submit]' },
  { name: 'mold-retirement', route: '/page/mold-retirement', note: 'mold-reevaluate-unavailable', btn: null },
  { name: 'bank-account', route: '/finance/bank-account', note: 'bank-account-write-unavailable', btn: '.bank-account-page form button[type=submit]' },
  { name: 'admin-task-route', route: '/page/admin-task-route', note: 'task-route-delete-unavailable', btn: null },
  { name: 'mobile-cash-handoff', route: '/page/mobile-cash-handoff', note: 'cash-handoff-create-unavailable', btn: '[data-testid=submit-button]' },
];

(async () => {
  const b = await chromium.launch({ executablePath: CHROME, headless: true });
  const report = [];
  for (const c of CASES) {
    const page = await b.newPage({ viewport: { width: 1440, height: 1000 } });
    const pageErrors = [];
    const badHttp = [];
    page.on('pageerror', (e) => pageErrors.push(String(e).slice(0, 120)));
    page.on('response', (r) => {
      if (r.url().includes('/api/') && r.status() >= 400) badHttp.push(`${r.status()} ${r.request().method()} ${r.url().replace('http://127.0.0.1:5173', '')}`);
    });
    await page.goto('http://127.0.0.1:5173/preview.html#' + c.route, { waitUntil: 'domcontentloaded', timeout: 40000 });
    await page.waitForSelector('.app-content', { timeout: 25000 }).catch(() => {});
    await page.waitForTimeout(6000); // 接口 1.5–2.1s + StrictMode 双请求，7s 更稳
    const info = await page.evaluate((sel) => {
      const content = document.querySelector('.app-content');
      const note = document.querySelector(`[data-testid="${sel.note}"]`);
      return {
        h1: document.querySelector('.app-content h1')?.textContent?.trim().slice(0, 30) || '',
        noteText: note ? note.textContent.trim().slice(0, 60) : null,
        overflow: content ? content.scrollWidth - content.clientWidth : -1,
        blank: !!document.querySelector('.page-blank-hint'),
      };
    }, c);
    let btnDisabled = null;
    if (c.btn) {
      btnDisabled = await page.evaluate((s) => {
        const el = document.querySelector(s);
        return el ? el.disabled === true : 'missing';
      }, c.btn);
    }
    await page.screenshot({ path: path.join(OUT, `${c.name}.png`), fullPage: false });
    report.push({ ...c, note: undefined, ...info, noteText: info.noteText, btnDisabled, pageErrors, badHttp });
    await page.close();
  }
  await b.close();
  console.log(JSON.stringify(report, null, 1));
  const bad = report.filter((r) => !r.noteText || r.overflow > 0 || r.pageErrors.length || r.badHttp.length || r.btnDisabled === false || r.btnDisabled === 'missing');
  console.log(bad.length === 0 ? `\n✅ ${report.length} 页全部通过：说明可见 / 按钮禁用 / 零 4xx写请求 / 零溢出 / 零 pageerror` : `\n❌ ${bad.length} 页有问题：` + bad.map((b) => b.name).join(', '));
})();

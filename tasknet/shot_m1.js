const { chromium } = require('/Users/ddt/work/projects/aiagent/browser/headless-playwright/node_modules/playwright-core');
const os = require('os');
const path = require('path');
const fs = require('fs');

const OUT = '/Users/ddt/work/projects/aiagent/mrpmes/tasknet/shots/m1';
fs.mkdirSync(OUT, { recursive: true });
const CHROME = path.join(
  os.homedir(),
  'Library/Caches/ms-playwright/chromium-1255/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'
);
const ROUTES = [
  ['shop-material-pick', '/more/shop-material-pick'],
  ['shop-material-use', '/more/shop-material-use'],
  ['shift-handoff', '/more/shift-handoff'],
  ['shift-task-progress', '/more/shift-task-progress'],
];

(async () => {
  const b = await chromium.launch({ executablePath: CHROME, headless: true });
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  for (const [name, route] of ROUTES) {
    const errs = [];
    p.on('pageerror', (e) => errs.push(String(e).slice(0, 100)));
    await p.goto('http://127.0.0.1:5173/preview.html#' + route, {
      waitUntil: 'domcontentloaded',
      timeout: 30000,
    });
    await p.waitForSelector('.app-content', { timeout: 20000 }).catch(() => {});
    await p.waitForTimeout(1500);
    const info = await p.evaluate(() => {
      const c = document.querySelector('.app-content');
      return {
        h1: document.querySelector('.app-content h1')?.textContent.trim().slice(0, 30) || '',
        sections: [...document.querySelectorAll('.proto-section .section-heading h2')].map((e) =>
          e.textContent.trim()
        ),
        eyebrow: document.querySelector('.proto-page .eyebrow')?.textContent.trim() || '',
        overflow: c ? c.scrollWidth - c.clientWidth : -1,
        blank: !!document.querySelector('.page-blank-hint'),
        failed: !!document.querySelector('.route-error'),
      };
    });
    const shot = path.join(OUT, name + '.png');
    await p.screenshot({ path: shot, fullPage: true });
    console.log(
      route,
      '| eyebrow=' + info.eyebrow,
      '| sections=' + JSON.stringify(info.sections),
      '| overflow=' + info.overflow,
      '| blank=' + info.blank,
      '| failed=' + info.failed,
      '| errs=' + JSON.stringify(errs),
      '| shot=' + shot
    );
  }
  await b.close();
})();

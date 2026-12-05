/**
 * probe_dead_columns.js —— 「整列没有真数据」的列盘点（2026-12-05）
 *
 * 口径：一列里**每一个格子都是占位符**（'' / — / - / 暂无 / 来源缺失 / N/A / null / undefined），
 * 这一列就没有传达任何信息。视觉稿里有、后端没字段时就是这种形态，本质是契约缺口。
 *
 * 这不是「缺陷」——按「缺字段显示 —，不补 0」的口径，显示 — 是对的；
 * 但整列都是 — 说明**这一列在当前后端能力下永远不会有值**，需要单独列出来给后端补。
 *
 * 输出：tasknet/probe-dead-columns.json
 *   [{ route, section, column, rows, dist: { '—': 20, '来源缺失': 3 } }]
 *
 * 只读，只发 GET。用法：node probe_dead_columns.js [--routes=/a,/b] [--min-rows 3]
 */
const { chromium } = require('/Users/ddt/work/projects/aiagent/browser/headless-playwright/node_modules/playwright-core');
const os = require('os');
const path = require('path');
const fs = require('fs');

const ROOT = '/Users/ddt/work/projects/aiagent/mrpmes/tasknet';
const allRoutes = JSON.parse(fs.readFileSync(path.join(ROOT, 'route-list.json'), 'utf8'));
const routesArg = (process.argv.find((a) => a.startsWith('--routes=')) || '').slice('--routes='.length);
const routes = routesArg ? routesArg.split(',').map((s) => s.trim()).filter(Boolean) : allRoutes;
const minIdx = process.argv.indexOf('--min-rows');
const MIN_ROWS = minIdx >= 0 ? Number(process.argv[minIdx + 1]) : 3;
// 定点复验不要覆盖全量基线：--routes 时写到 partial 文件
const outFile = path.join(ROOT, routesArg ? 'probe-dead-columns.partial.json' : 'probe-dead-columns.json');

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
    return await page.evaluate(() => {
      const PLACEHOLDER = new Set(['', '—', '-', '–', '暂无', '来源缺失', 'N/A', 'n/a', 'null', 'undefined']);
      const out = [];
      // 一次遍历所有表（.proto-section 与 section 会嵌套，遍历两次会重复计数）
      for (const t of Array.from(document.querySelectorAll('.app-content table'))) {
        const sec = t.closest('.proto-section') || t.closest('section');
        const sectionTitle = (sec?.querySelector('h2, h3, .proto-section__title')?.textContent || '').trim().slice(0, 30);
        const heads = Array.from(t.querySelectorAll('thead th')).map((h) => (h.textContent || '').trim());
        const rows = Array.from(t.querySelectorAll('tbody tr')).filter((r) => r.children.length >= 2);
        if (!rows.length) continue;
        const cols = heads.map((h, i) => ({ column: h || `第${i + 1}列`, dist: {}, n: 0, dead: true }));
        for (const tr of rows) {
          Array.from(tr.children).forEach((td, i) => {
            const c = cols[i];
            if (!c) return;
            c.n += 1;
            // 格子里有控件/图标（按钮、输入框、链接、图表）就算「有内容」，不是死列
            // 装饰性单元格（分布条形图 aria-hidden，数值在相邻列）不算死列
            const visual =
              !!td.querySelector('[aria-hidden="true"]') ||
              !!td.querySelector('input, select, textarea, button, a, img, svg');
            const raw = (td.textContent || '').trim();
            const key = visual || !PLACEHOLDER.has(raw) ? '(有值)' : raw || '(空)';
            c.dist[key] = (c.dist[key] || 0) + 1;
            if (key === '(有值)') c.dead = false;
          });
        }
        for (const c of cols) {
          if (!c.dead || c.n === 0) continue;
          // 表头里已经标明「老库无」「无：派生量」「评审后才有」的列，是**确认无源**，
          // 不算后端欠账（否则同一批列会每轮重复出现在待办里）。
          const noSource =
            /（老库无）|（无[：:]|评审后才有|审核后才有|评估后才有|无退役流程表|老系统无|仅异形材有|老库几乎无|94%为0|多数无|91%为空|需求未回写|需录设计寿命|多数未填|老库无岗位表|按工序无|领料单无|源发货单未导入|老库无炉号|老表无|调整后才有|完工明细无订单号|主数据未录|仅型材行有|需求未绑单|无校验结果/.test(c.column) ||
            /\(老库无\)|\(无[：:]/.test(c.column);
          out.push({ section: sectionTitle, column: c.column, rows: c.n, dist: c.dist, noSource });
        }
      }
      return out;
    });
  } catch (e) {
    return { error: String(e).slice(0, 120) };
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
      out[i] = Array.isArray(r) ? { route: routes[i], cols: r } : { route: routes[i], error: r.error };
    }
  }
  await Promise.all(Array.from({ length: CONC }, worker));
  await browser.close();

  const flat = [];
  const noSource = [];
  for (const r of out) {
    for (const c of r.cols || []) {
      if (c.rows < MIN_ROWS) continue;
      if (c.noSource) noSource.push({ route: r.route, ...c });
      else flat.push({ route: r.route, ...c });
    }
  }
  fs.writeFileSync(outFile, JSON.stringify(out, null, 1));

  console.log(`\n=== 整列无真数据的列（样本行数 ≥ ${MIN_ROWS}）===`);
  const byRoute = {};
  for (const f of flat) (byRoute[f.route] = byRoute[f.route] || []).push(f);
  const routesHit = Object.keys(byRoute);
  for (const r of routesHit) {
    const list = byRoute[r].map((c) => `${c.column}(${c.rows}行)`).join('、');
    console.log(`  ${r}  ${list}`);
  }
  console.log(`\n合计（真欠账）：${routesHit.length} 页 / ${flat.length} 列`);
  const nsRoutes = [...new Set(noSource.map((c) => c.route))];
  if (noSource.length) {
    console.log(`确认无源（表头已标注、不算欠账）：${noSource.length} 列 / ${nsRoutes.length} 页`);
    for (const r of nsRoutes) {
      console.log(`  ${r}  ${noSource.filter((c) => c.route === r).map((c) => c.column).join('、')}`);
    }
  }
  console.log(`输出：${outFile}`);
  const lowSample = [];
  for (const r of out) for (const c of r.cols || []) if (c.rows < MIN_ROWS) lowSample.push(r.route);
  if (lowSample.length) console.log(`（样本 < ${MIN_ROWS} 行的另有 ${lowSample.length} 列，未计入）`);
})();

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
const pagesIdx = process.argv.indexOf('--pages');
// 最多翻几页采样。默认 4：既能跨过「倒序首页全空」的前几页，又不至于把 189 页跑成半小时。
const MAX_PAGES = pagesIdx >= 0 ? Math.max(1, Number(process.argv[pagesIdx + 1])) : 4;
// 定点复验不要覆盖全量基线：--routes 时写到 partial 文件
const outFile = path.join(ROOT, routesArg ? 'probe-dead-columns.partial.json' : 'probe-dead-columns.json');

const CHROME = path.join(
  os.homedir(),
  'Library/Caches/ms-playwright/chromium-1255/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'
);

/**
 * 采一次「当前页」的列统计。返回 [{ section, column, n, dist }]，dist 的键是
 * '(有值)' 或占位符原值（'—' / '来源缺失' / '(空)' …）。
 */
async function snapCols(page) {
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
      const cols = heads.map((h, i) => ({ column: h || `第${i + 1}列`, dist: {}, n: 0 }));
      for (const tr of rows) {
        Array.from(tr.children).forEach((td, i) => {
          const c = cols[i];
          if (!c) return;
          c.n += 1;
          // 带控件/图标的格子算「有内容」；装饰性单元格（分布条形图 aria-hidden，数值在相邻列）也算
          const visual =
            !!td.querySelector('[aria-hidden="true"]') ||
            !!td.querySelector('input, select, textarea, button, a, img, svg');
          const raw = (td.textContent || '').trim();
          const key = visual || !PLACEHOLDER.has(raw) ? '(有值)' : raw || '(空)';
          c.dist[key] = (c.dist[key] || 0) + 1;
        });
      }
      for (const c of cols) if (c.n > 0) out.push({ section: sectionTitle, ...c });
    }
    return out;
  });
}

/**
 * 点「下一页」。用于修正「只看首页」的采样假阳性：
 * 按期间/日期**倒序**的页面，首页往往全是「未来空期间」，真正有数据的行在后面几页。
 * 只认 Pager 组件的「下一页」按钮（button.pager-step，文案「下一页」），已禁用就停。
 */
async function clickNext(page) {
  return await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('.app-content .pager button.pager-step'));
    const btn = btns.find((b) => (b.textContent || '').trim() === '下一页');
    if (!btn || btn.disabled) return false;
    btn.click();
    return true;
  });
}

/**
 * 有些列恒为占位符是「**语义上就该没有**」，但表头加括注会把宽表撑得更宽（13 列的表格 + 6 个字 = 多溢 106px）。
 * 这类改在页面口径段里说明，探针在这里登记，仍然算「确认无源」不计入欠账。
 */
const KNOWN_NO_SOURCE = {
  '/stock/receipts': { 退货: '老库入库明细无退货标志，入库来源 rkly 值域只有 01（1万行），历史上无退货入库单' },
  // 2026-12-05 P2 上线页的「正确空态」：数据结构上就有这个字段，只是还没有人录入/老库无源
  '/finance/bill-tracking': {
    最近跟进: '跟进是本系统新能力（billFollowUp 台账）——还没人跟过，所以全空；跟一单这列就有值',
  },
  '/logistics/transport-handoff': {
    司机: '老库发货单没有司机字段（jsrdm 是接收人代码），页面显示「来源缺失」',
  },
};

async function visit(browser, route) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  try {
    await page.goto('http://127.0.0.1:5173/preview.html#' + route, {
      waitUntil: 'domcontentloaded',
      timeout: 45000,
    });
    await page.waitForSelector('.app-content', { timeout: 25000 }).catch(() => {});
    await page.waitForTimeout(5000);

    // 翻页采样：最多 MAX_PAGES 页，按 (section, 列名) 累加。停在「没有下一页」或翻不动时。
    const merged = new Map();
    let pages = 0;
    for (let i = 0; i < MAX_PAGES; i += 1) {
      const cols = await snapCols(page);
      pages += 1;
      for (const c of cols) {
        const key = `${c.section}||${c.column}`;
        const cur = merged.get(key) || { section: c.section, column: c.column, n: 0, dist: {} };
        cur.n += c.n;
        for (const [k, v] of Object.entries(c.dist)) cur.dist[k] = (cur.dist[k] || 0) + v;
        merged.set(key, cur);
      }
      if (i === MAX_PAGES - 1) break;
      const moved = await clickNext(page);
      if (!moved) break;
      await page.waitForTimeout(1600);
    }

    const out = [];
    for (const c of merged.values()) {
      const dead = !Object.keys(c.dist).includes('(有值)');
      if (!dead) continue;
      // 表头已标「（老库无）/（评审后才有）/（源发货单未导入）」等：确认无源，不算后端欠账。
      const noSource =
        /（老库无）|（无[：:]|评审后才有|审核后才有|评估后才有|无退役流程表|老系统无|仅异形材有|老库几乎无|94%为0|多数无|91%为空|需求未回写|需录设计寿命|多数未填|老库无岗位表|按工序无|领料单无|源发货单未导入|老库无炉号|老表无|老库无此标志|字段老库未启用|调整后才有|完工明细无订单号|主数据未录|仅型材行有|需求未绑单|无校验结果/.test(c.column) ||
        /\(老库无\)|\(无[：:]/.test(c.column);
      const byMap = KNOWN_NO_SOURCE[route] && Object.prototype.hasOwnProperty.call(KNOWN_NO_SOURCE[route], c.column);
      out.push({ section: c.section, column: c.column, rows: c.n, dist: c.dist, noSource: noSource || byMap });
    }
    return { cols: out, pages };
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
      out[i] = r && r.error ? { route: routes[i], error: r.error } : { route: routes[i], cols: r.cols, pages: r.pages };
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

#!/usr/bin/env node
/**
 * 125卡落实折扣批量巡检（新方式）：headless Chrome + CDP，逐路由双宽截图落盘 + 断言。
 * 起因：51卡验收自认「CDP 9223 未运行→双宽截图未做」；原「先改后人工回头审核」不起作用。
 * 新机制：每卡改动后由本脚本跑「路由级硬断言」，失败即红，卡号写进报告；截图作为副产物落盘 evidence/。
 * 用法：node tasknet/验收-协同与任务链路设计/巡检-落实折扣批-20261220.mjs [卡片过滤前缀]
 */
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';

const ROOT = '/Users/ddt/work/projects/aiagent/mrpmes';
const EV = `${ROOT}/tasknet/验收-协同与任务链路设计/开发任务卡/evidence`;
const OUT = `${ROOT}/tasknet/验收-协同与任务链路设计/执行/落实折扣巡检-20261220`;
mkdirSync(OUT, { recursive: true });

// S-1/S-2/S-3 三处系统性折扣 + A-1 关键卡的路由级断言（先立这批，后续卡逐批加）
const CHECKS = [
  // S-3 主链第一站断链：选中需求后本岗办理区要有对象数据
  { id: 'S3-demand', card: 'X21', route: '/page/customer-demand', viewport: [1440, 900],
    steps: [
      ['wait', '[data-testid="demand-objectline"], .cdemand-objectline', 4000],
      ['eval', `(() => { const el = document.querySelector('.cdemand-objectline, [data-testid="demand-objectline"]');
        const t = el ? el.textContent : '';
        // 断言：默认选中行后对象条不得是「先在『需求列表』选一条需求」且 picked 组详情不为空占位
        const ok = !/先在「需求列表」选一条/.test(t) && !/先在『需求列表』选一条/.test(t) && t.includes('·');
        // S-2 附带：cdemand-facts 里的 picked 数据（老接口回读）——组详情为空会显示「未选择订单」类占位
        const facts = document.querySelector('.cdemand-facts')?.textContent || '';
        const pickedOk = !/未选订单时不显示数量|未选择订单：来源键/.test(facts);
        return { ok: ok && pickedOk, text: t.slice(0, 90), facts: facts.slice(0, 60) }; })()`],
    ],
    shot: 'S3-demand-1440' },
  // S-4 客户确认记录块：行键前缀 khdd: 被全局文案兜底删除 → 悬空冒号「当前需求行 :2024080018#1」（删词留洞）
  { id: 'S4-confirm', card: 'X07', route: '/page/customer-demand', viewport: [1440, 900],
    steps: [
      ['eval', `(() => { const btn = [...document.querySelectorAll('button')].find(b => /核对资料与办理全程/.test(b.textContent)); if (btn) btn.click(); return true; })()`],
      ['wait', '[data-testid="customer-confirm-records"]', 4000],
      ['eval', `(() => { const b = document.querySelector('[data-testid="customer-confirm-records"]');
        const head = b?.querySelector('.ui-panel-head span')?.textContent || '';
        const row = b?.querySelector('tbody tr')?.textContent || '';
        const hasData = /当前需求行/.test(head) && row.length > 30;
        const colonHole = /^当前需求行\\s*[:：]/.test(head.trim()) || /当前需求行\\s*[:：]\\s*[\\d#]/.test(head);
        return { ok: hasData && !colonHole, head: head.slice(0, 60), colonHole }; })()`],
    ],
    shot: 'S4-confirm-1440' },
  // S-2 三页 AI 空壳：注册键后「执行核对」按钮必须出现（改前 return null 无按钮）
  { id: 'S2-subcontract', baseline: true, card: 'P56', route: '/page/subcontracting', viewport: [1440, 900],
    steps: [
      ['wait', 'details.subcontract-ai', 4000],
      ['click', 'details.subcontract-ai summary'],
      ['eval', `(() => { const d = document.querySelector('details.subcontract-ai');
        const btn = [...(d?.querySelectorAll('button') || [])].find(b => /执行核对|开始核对/.test(b.textContent));
        const ta = d?.querySelector('textarea');
        return { ok: !!(btn && ta), hasBtn: !!btn, hasTextarea: !!ta }; })()`],
    ],
    shot: 'S2-subcontract-1440' },
  { id: 'S2-conversion', baseline: true, card: 'P57', route: '/page/material-conversion', viewport: [1440, 900],
    steps: [
      ['wait', 'details.conversion-ai', 4000],
      ['click', 'details.conversion-ai summary'],
      ['eval', `(() => { const d = document.querySelector('details.conversion-ai');
        const btn = [...(d?.querySelectorAll('button') || [])].find(b => /执行核对|开始核对/.test(b.textContent));
        const ta = d?.querySelector('textarea');
        return { ok: !!(btn && ta), hasBtn: !!btn, hasTextarea: !!ta }; })()`],
    ],
    shot: 'S2-conversion-1440' },
  { id: 'S2-po', baseline: true, card: 'P58', route: '/page/purchase-order', viewport: [1440, 900],
    steps: [
      ['wait', 'details.po-ai', 4000],
      ['click', 'details.po-ai summary'],
      ['eval', `(() => { const d = document.querySelector('details.po-ai');
        const btn = [...(d?.querySelectorAll('button') || [])].find(b => /执行核对|开始核对/.test(b.textContent));
        const ta = d?.querySelector('textarea');
        return { ok: !!(btn && ta), hasBtn: !!btn, hasTextarea: !!ta }; })()`],
    ],
    shot: 'S2-po-1440' },
  // ── G004 断言组扩展（2026-12-21）：R38 归域 / R40 页签切换 / C1 状态字典 ──
  { id: 'R38-procurement', card: 'G004', route: '/page/procurement', viewport: [1440, 900],
    steps: [
      ['wait', '.sidebar .nav-item', 4000],
      ['eval', `(() => { const a = document.querySelectorAll('.sidebar .nav-item.active').length; return { ok: a > 0, n: a }; })()`],
    ],
    shot: 'R38-procurement-1440' },
  { id: 'R38-quote-review', card: 'G004', baseline: true, route: '/page/quote-review', viewport: [1440, 900],
    steps: [
      ['wait', '.sidebar .nav-item', 4000],
      ['eval', `(() => { const a = document.querySelectorAll('.sidebar .nav-item.active').length; return { ok: a > 0, n: a }; })()`],
    ],
    shot: 'R38-quote-review-1440' },
  { id: 'R38-all-cust', card: 'N106', route: '/page/customer-demand-draft', viewport: [1440, 900],
    steps: [
      ['wait', '.sidebar .nav-item, nav .nav-item', 4000],
      ['eval', `(() => { const a = document.querySelectorAll('.nav-item.active').length; return { ok: a > 0, n: a }; })()`],
    ],
    shot: 'R38-all-cust-1440' },
  { id: 'R38-all-eng', card: 'N106', route: '/page/engineering-change', viewport: [1440, 900],
    steps: [
      ['wait', '.sidebar .nav-item, nav .nav-item', 4000],
      ['eval', `(() => { const a = document.querySelectorAll('.nav-item.active').length; return { ok: a > 0, n: a }; })()`],
    ],
    shot: 'R38-all-eng-1440' },
  { id: 'R38-all-pln', card: 'N106', route: '/page/shift-task-progress', viewport: [1440, 900],
    steps: [
      ['wait', '.sidebar .nav-item, nav .nav-item', 4000],
      ['eval', `(() => { const a = document.querySelectorAll('.nav-item.active').length; return { ok: a > 0, n: a }; })()`],
    ],
    shot: 'R38-all-pln-1440' },
  { id: 'R38-all-buy', card: 'N106', route: '/page/purchase-request', viewport: [1440, 900],
    steps: [
      ['wait', '.sidebar .nav-item, nav .nav-item', 4000],
      ['eval', `(() => { const a = document.querySelectorAll('.nav-item.active').length; return { ok: a > 0, n: a }; })()`],
    ],
    shot: 'R38-all-buy-1440' },
  { id: 'R38-all-wh', card: 'N106', route: '/page/transport-delivery', viewport: [1440, 900],
    steps: [
      ['wait', '.sidebar .nav-item, nav .nav-item', 4000],
      ['eval', `(() => { const a = document.querySelectorAll('.nav-item.active').length; return { ok: a > 0, n: a }; })()`],
    ],
    shot: 'R38-all-wh-1440' },
  { id: 'R38-all-prod', card: 'N106', route: '/page/shop-start-check', viewport: [1440, 900],
    steps: [
      ['wait', '.sidebar .nav-item, nav .nav-item', 4000],
      ['eval', `(() => { const a = document.querySelectorAll('.nav-item.active').length; return { ok: a > 0, n: a }; })()`],
    ],
    shot: 'R38-all-prod-1440' },
  { id: 'R38-all-qlt', card: 'N106', route: '/page/inspection-samples', viewport: [1440, 900],
    steps: [
      ['wait', '.sidebar .nav-item, nav .nav-item', 4000],
      ['eval', `(() => { const a = document.querySelectorAll('.nav-item.active').length; return { ok: a > 0, n: a }; })()`],
    ],
    shot: 'R38-all-qlt-1440' },
  { id: 'R38-all-eq', card: 'N106', route: '/page/meter-replacement', viewport: [1440, 900],
    steps: [
      ['wait', '.sidebar .nav-item, nav .nav-item', 4000],
      ['eval', `(() => { const a = document.querySelectorAll('.nav-item.active').length; return { ok: a > 0, n: a }; })()`],
    ],
    shot: 'R38-all-eq-1440' },
  { id: 'R38-all-mold', card: 'N106', route: '/page/mold-retirement', viewport: [1440, 900],
    steps: [
      ['wait', '.sidebar .nav-item, nav .nav-item', 4000],
      ['eval', `(() => { const a = document.querySelectorAll('.nav-item.active').length; return { ok: a > 0, n: a }; })()`],
    ],
    shot: 'R38-all-mold-1440' },
  { id: 'R38-all-hr', card: 'N106', route: '/page/people-journey', viewport: [1440, 900],
    steps: [
      ['wait', '.sidebar .nav-item, nav .nav-item', 4000],
      ['eval', `(() => { const a = document.querySelectorAll('.nav-item.active').length; return { ok: a > 0, n: a }; })()`],
    ],
    shot: 'R38-all-hr-1440' },
  { id: 'R38-all-fin', card: 'N106', route: '/page/invoice-history', viewport: [1440, 900],
    steps: [
      ['wait', '.sidebar .nav-item, nav .nav-item', 4000],
      ['eval', `(() => { const a = document.querySelectorAll('.nav-item.active').length; return { ok: a > 0, n: a }; })()`],
    ],
    shot: 'R38-all-fin-1440' },
  { id: 'R38-all-doc', card: 'N106', route: '/page/knowledge-task', viewport: [1440, 900],
    steps: [
      ['wait', '.sidebar .nav-item, nav .nav-item', 4000],
      ['eval', `(() => { const a = document.querySelectorAll('.nav-item.active').length; return { ok: a > 0, n: a }; })()`],
    ],
    shot: 'R38-all-doc-1440' },
  { id: 'R38-all-rpt', card: 'N106', route: '/page/quick-stats', viewport: [1440, 900],
    steps: [
      ['wait', '.sidebar .nav-item, nav .nav-item', 4000],
      ['eval', `(() => { const a = document.querySelectorAll('.nav-item.active').length; return { ok: a > 0, n: a }; })()`],
    ],
    shot: 'R38-all-rpt-1440' },
  { id: 'R38-all-wkb', card: 'N106', route: '/page/messages', viewport: [1440, 900],
    steps: [
      ['wait', '.sidebar .nav-item, nav .nav-item', 4000],
      ['eval', `(() => { const a = document.querySelectorAll('.nav-item.active').length; return { ok: a > 0, n: a }; })()`],
    ],
    shot: 'R38-all-wkb-1440' },
  { id: 'R40-inspection', card: 'G004', baseline: true, route: '/page/inspection-standards', viewport: [1440, 900],
    steps: [
      ['wait', '.compact-tabs [role=tab]', 4000],
      ['eval', `(() => { const tabs = document.querySelectorAll('[role=tab]'); if (tabs[2]) tabs[2].click(); return true; })()`],
      ['wait', '.compact-tabs [role=tab]', 1500],
      ['eval', `(() => { const tab = document.querySelector('[role=tab][aria-selected="true"]'); const top = tab ? Math.round(tab.getBoundingClientRect().top) : 999; const chain = document.querySelector('.bcn-current'); return { ok: top >= -60 && top <= 0 && !!chain, top }; })()`],
    ],
    shot: 'R40-inspection-1440' },
  { id: 'C1-moldusage', card: 'G004', baseline: true, route: '/page/mold-usage', viewport: [1440, 900],
    steps: [
      ['wait', '.mud-title, .mud-item, [class*=mold]', 4500],
      ['eval', `(() => { const t = document.body.innerText; const raw = (t.match(/状态未明（代码 [0-9]+）/g) || []).length; const biz = (t.match(/待试模验收|正常使用|申请报废|已报废|试样|排产/g) || []).length; return { ok: raw === 0, raw, biz }; })()`],
    ],
    shot: 'C1-moldusage-1440' },

];

async function main() {
  // 过滤：--cards G001,G003（精确卡号列表）或位置参数（卡号前缀）
  const argv = process.argv.slice(2);
  const cardsIdx = argv.indexOf('--cards');
  let checks;
  if (cardsIdx > -1 && argv[cardsIdx + 1]) {
    const ids = new Set(argv[cardsIdx + 1].split(',').map(x => x.trim()).filter(Boolean));
    checks = CHECKS.filter(c => ids.has(c.card));
  } else {
    const filter = argv[0] || '';
    checks = CHECKS.filter(c => !filter || c.card.startsWith(filter));
  }
  const CDP = 'http://127.0.0.1:9223';
  const results = [];
  for (const c of checks) {
    const r = { id: c.id, card: c.card, route: c.route, ok: false, baseline: !!c.baseline, detail: '', err: '' };
    try {
      // 新开 tab（Chrome 111+ 要求 PUT）
      const tb = await (await fetch(`${CDP}/json/new?about:blank`, { method: 'PUT' })).json();
      const ws = new WebSocket(tb.webSocketDebuggerUrl);
      await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; setTimeout(rej, 3000); });
      let seq = 0; const pending = new Map();
      const send = (method, params = {}) => new Promise((res, rej) => {
        const id = ++seq; pending.set(id, { res, rej });
        ws.send(JSON.stringify({ id, method, params }));
        setTimeout(() => { if (pending.has(id)) { pending.delete(id); rej(new Error(method + ' timeout')); } }, 8000);
      });
      ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); } };
      await send('Page.enable'); await send('Runtime.enable');
      await send('Emulation.setDeviceMetricsOverride', { width: c.viewport[0], height: c.viewport[1], deviceScaleFactor: 1, mobile: false });
      await send('Page.navigate', { url: `http://127.0.0.1:5173${c.route}` });
      await new Promise(r => setTimeout(r, 2500)); // 等首屏渲染
      for (const st of c.steps) {
        if (st[0] === 'wait') { await send('Runtime.evaluate', { expression: `new Promise(r=>{const t0=Date.now();const f=()=>{document.querySelector('${st[1]}')?r(true):(Date.now()-t0>${st[2]}?r(false):setTimeout(f,200))};f()})`, awaitPromise: true }); }
        if (st[0] === 'click') { await send('Runtime.evaluate', { expression: `document.querySelector('${st[1]}')?.click(); true` }); await new Promise(r => setTimeout(r, 600)); }
        if (st[0] === 'eval') { const v = await send('Runtime.evaluate', { expression: st[1], returnByValue: true }); r.detail = JSON.stringify(v.result?.value); if (v.result?.value?.ok === false) { r.err = 'assert failed'; } }
      }
      r.ok = !r.err;
      // 截图
      const img = await send('Page.captureScreenshot', { format: 'png' });
      if (img?.data) writeFileSync(`${OUT}/${c.shot}.png`, Buffer.from(img.data, 'base64'));
      // 关 tab
      await fetch(`${CDP}/json/close/${tb.id}`);
      ws.close();
    } catch (e) { r.err = String(e.message || e); }
    results.push(r);
    console.log(`${r.ok ? '✓' : '✗'} [${r.card}] ${r.id} ${r.err || ''} ${r.detail || ''}`);
  }
  const fail = results.filter(r => !r.ok && !r.baseline);
  const baselineWait = results.filter(r => !r.ok && r.baseline);
  writeFileSync(`${OUT}/report.json`, JSON.stringify({ time: new Date().toISOString(), total: results.length, fail: fail.length, baselineWait: baselineWait.length, results }, null, 1));
  console.log(`\n合计 ${results.length} 项 / 失败 ${fail.length} 项 / 基线等待 ${baselineWait.length} 项 → ${OUT}/report.json`);
  process.exit(fail.length ? 1 : 0);
}
main().catch(e => { console.error('FATAL', e); process.exit(2); });

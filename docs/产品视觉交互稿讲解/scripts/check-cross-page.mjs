#!/usr/bin/env node
/**
 * 跨页同号核对：同一个单据号（如 SH-2026-016 / XS-2026-018）在不同页面是不是同一个数。
 *
 * 为什么需要它：逐集对页只能保证"这一集讲的这一页没问题"，
 * 保证不了"同一张单在别的页上还是这个数"。收货页 8 吨、待定价队列 7.6 吨这类矛盾，
 * 就是客户同时打开两页才发现的（台账 109/115/120）。
 *
 * 用法：
 *   node scripts/check-cross-page.mjs                 # 抓全站再比（约 10 分钟）
 *   node scripts/check-cross-page.mjs --only=shipping,report-preview
 *   node scripts/check-cross-page.mjs --reuse         # 复用上次抓取（改了页面要先重抓）
 *   node scripts/check-cross-page.mjs --dump=/tmp/mesprobe/all
 *
 * 退出码：有"未判读的同单位不同值"即 1，便于封版前当门禁。
 * 语义不同（到货/暂收、合计/分批、计划/实报）的写在 scripts/cross-page-accept.json 里豁免，并注明理由。
 */
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CSV = path.join(ROOT, '00-总览/04-页面到段映射.csv');
const ARG = (k, d) => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const DUMP = ARG('dump', path.join(os.tmpdir(), 'mesprobe', 'cross-page'));
const REUSE = process.argv.includes('--reuse');
const ONLY = (ARG('only', '') || '').split(',').filter(Boolean);
const BASE = ARG('base', 'http://127.0.0.1:4178/');

// 已判读清单：同一单号不同值、但业务上属于不同口径（到货/暂收、合计/分批、计划/实报）
const ACCEPT_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), 'cross-page-accept.json');
let ACCEPT = {};
try { ACCEPT = JSON.parse(fs.readFileSync(ACCEPT_FILE, 'utf8')); } catch { /* 没有清单就不豁免 */ }
delete ACCEPT._说明;

const ID_RE = /\b([A-Z]{2,4}-20\d{2}-\d{3,5}(?:-\d{1,3})?)\b/g;
const QTY_RE = /(-?\d[\d,]*(?:\.\d+)?)\s*(千克|公斤|kg|KG|吨|t\b|支|件|卷|米|m\b|个|套|台|张|人|小时|元|㎡|平方)/g;

function routesFromCsv() {
  const rows = fs.readFileSync(CSV, 'utf8').trim().split('\n').slice(1);
  const all = rows.map((l) => l.split(',')[0].trim()).filter(Boolean);
  return ONLY.length ? all.filter((r) => ONLY.includes(r)) : all;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function crawl(routes) {
  const PORT = 13952;
  const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  spawn(CHROME, ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
    `--remote-debugging-port=${PORT}`, `--user-data-dir=${path.join(os.tmpdir(), `cp_${Date.now()}`)}`,
    '--window-size=1440,1000', '--no-first-run', 'about:blank'], {stdio: 'ignore'});
  for (let i = 0; i < 80; i++) {
    try { if ((await fetch(`http://127.0.0.1:${PORT}/json/version`)).ok) break; } catch {}
    await sleep(300);
  }
  const tab = await (await fetch(`http://127.0.0.1:${PORT}/json/new?${encodeURIComponent(BASE)}`, {method: 'PUT'})).json();
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, {once: true}));
  let id = 0; const waiting = new Map();
  ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); } });
  const send = (method, params = {}) => new Promise((res) => { const i = ++id; waiting.set(i, res); ws.send(JSON.stringify({id: i, method, params})); });
  const ev = async (expression) => (await send('Runtime.evaluate', {expression, returnByValue: true, awaitPromise: true})).result?.result?.value;
  await send('Page.enable'); await send('Runtime.enable');
  await sleep(1200);
  fs.mkdirSync(DUMP, {recursive: true});
  for (const r of routes) {
    try {
      await send('Page.navigate', {url: `${BASE}#${r}`});
      await sleep(1500);
      const txt = await ev(`(() => { const m = document.querySelector('main') || document.body; return (m.innerText || ''); })()`);
      fs.writeFileSync(path.join(DUMP, `${r}.txt`), txt || '');
    } catch { fs.writeFileSync(path.join(DUMP, `${r}.txt`), ''); }
  }
  ws.close();
  console.log(`已抓 ${routes.length} 页 → ${DUMP}`);
}

function compare() {
  const files = fs.readdirSync(DUMP).filter((f) => f.endsWith('.txt'));
  const byId = new Map();
  for (const f of files) {
    const page = f.replace(/\.txt$/, '');
    for (const line of fs.readFileSync(path.join(DUMP, f), 'utf8').split('\n')) {
      const ids = [...new Set([...line.matchAll(ID_RE)].map((m) => m[1]))];
      if (!ids.length) continue;
      const pairs = [...new Set([...line.matchAll(QTY_RE)].map((m) => `${m[1].replace(/,/g, '')}${m[2].trim()}`))];
      for (const eid of ids) {
        if (!byId.has(eid)) byId.set(eid, []);
        byId.get(eid).push({page, pairs, line: line.replace(/\s+/g, ' ').trim().slice(0, 150)});
      }
    }
  }
  const conflicts = [];
  for (const [eid, hits] of byId) {
    const pageQty = new Map();
    for (const h of hits) {
      if (!h.pairs.length) continue;
      if (!pageQty.has(h.page)) pageQty.set(h.page, new Set());
      h.pairs.forEach((p) => pageQty.get(h.page).add(p));
    }
    if (pageQty.size < 2) continue;
    const unitVals = new Map();
    for (const [pg, set] of pageQty) for (const p of set) {
      const m = p.match(/^(-?[\d.]+)(.+)$/);
      if (!m) continue;
      if (!unitVals.has(m[2])) unitVals.set(m[2], new Map());
      if (!unitVals.get(m[2]).has(pg)) unitVals.get(m[2]).set(pg, new Set());
      unitVals.get(m[2]).get(pg).add(m[1]);
    }
    const bad = [];
    for (const [unit, pgMap] of unitVals) {
      if (pgMap.size < 2) continue;
      if (new Set([...pgMap.values()].flatMap((s) => [...s])).size > 1) bad.push({unit, pgMap});
    }
    if (bad.length) conflicts.push({eid, bad, hits});
  }
  const known = conflicts.filter((c) => ACCEPT[c.eid]);
  const fresh = conflicts.filter((c) => !ACCEPT[c.eid]);
  console.log(`页面 ${files.length}｜跨页复用的单据号 ${[...byId].filter(([, h]) => new Set(h.map((x) => x.page)).size >= 2).length}｜疑点 ${conflicts.length}（已判读 ${known.length} / 新问题 ${fresh.length}）\n`);
  for (const c of known) console.log(`✓ 已判读 ${c.eid}：${ACCEPT[c.eid]}`);
  if (known.length) console.log('');
  for (const c of fresh) {
    console.log(`### ${c.eid}`);
    for (const {unit, pgMap} of c.bad) {
      console.log(`  [${unit}] ` + [...pgMap].map(([pg, v]) => `${pg}=${[...v].join('/')}`).join('  '));
    }
    for (const pg of [...new Set(c.hits.map((h) => h.page))]) {
      const h = c.hits.find((x) => x.page === pg);
      console.log(`   · ${pg}: ${h.line}`);
    }
    console.log('');
  }
  console.log('判读：合计与分批（20 = 12+8）、到货与实收（8,000 / 7,600）、计划与实报（100 / 60）属于语义不同，不算冲突；');
  console.log('      同一口径给出两个值（如同一张收货单既 1,000 又 7,600 千克）才是要修的。');
  return fresh.length;
}

if (!REUSE) await crawl(routesFromCsv());
const n = compare();
process.exit(n ? 1 : 0);

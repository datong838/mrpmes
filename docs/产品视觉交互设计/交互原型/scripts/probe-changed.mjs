#!/usr/bin/env node
/**
 * 批内抽查：只开"这一批改过的页面"，不全量跑 378。
 *
 * 规矩（用户 2026-11-21 定）：改动攒成一批，**批内只探改动页，批末跑一次全量**；
 * 根节点/共用组件/路由表这类全局改动，直接跑全量（`../产品视觉交互稿讲解` 里的 crawl 探针）。
 *
 * 用法（在 交互原型/ 下，dev server 需已起）：
 *   node scripts/probe-changed.mjs                 # 工作区未提交的改动
 *   node scripts/probe-changed.mjs --base=HEAD~3   # 最近三次提交 + 工作区
 *   node scripts/probe-changed.mjs --base=main --url=http://127.0.0.1:4178/
 *
 * 判据与全量巡检一致：有 h1、正文 ≥400 字、控制台 0 报错。
 */
import {execSync, spawn} from 'node:child_process';
import {readFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => {
  const hit = process.argv.find((a) => a.startsWith(`--${k}=`));
  return hit ? hit.slice(k.length + 3) : d;
};
const BASE = arg('base', 'HEAD');
const BASE_URL = arg('url', 'http://127.0.0.1:4178/');
const PORT = Number(arg('port', '13907'));
const CHROME = process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// 1) 这一批改了哪些文件（已提交的 + 工作区未提交的）
function changedFiles() {
  const out = new Set();
  const run = (cmd) => {
    try {
      return execSync(cmd, {cwd: ROOT, encoding: 'utf8'}).trim();
    } catch {
      return '';
    }
  };
  for (const line of run(`git diff --name-only ${BASE}`).split('\n')) if (line) out.add(line);
  for (const line of run('git ls-files --others --exclude-standard').split('\n')) if (line) out.add(line);
  return [...out].filter((f) => /\.(jsx?|tsx?)$/.test(f));
}

// git 给的是仓库根相对路径，索引里是 src/ 相对路径，这里统一成后者
const toSrc = (f) => {
  const i = f.indexOf('src/');
  return i >= 0 ? f.slice(i) : f;
};
const files = changedFiles().map(toSrc).filter((f) => f.startsWith('src/'));
if (!files.length) {
  console.log(`本批无源码改动（base=${BASE}）。若改了页面样式/数据文件，可加 --base=<rev> 或直接跑全量。`);
  process.exit(0);
}

// 2) 全局改动 → 抽查没有意义，直接提示跑全量
const GLOBAL = ['src/App.jsx', 'src/main.jsx', 'src/shared/', 'src/styles/', 'src/index.css'];
const globalHits = files.filter((f) => GLOBAL.some((g) => f.startsWith(g) || f === g));
if (globalHits.length) {
  console.log('⚠️ 本批含全局改动，抽查覆盖不到所有页面，请直接跑全量巡检：');
  for (const f of globalHits) console.log('   ·', f);
  process.exit(2);
}

// 3) 文件 → 路由
const idx = JSON.parse(readFileSync(path.join(ROOT, '路由与组件索引.json'), 'utf8'));
const set = new Set(files);
let routes = idx.filter((x) => set.has(String(x.file)) || set.has(String(x.entry)));
let orphan = files.filter((f) => !idx.some((x) => x.file === f || x.entry === f));

// 非路由文件（共用数据/片段）→ 反查引用它的页面，一起探
const cache = new Map();
const readPage = (f) => {
  if (!cache.has(f)) {
    try { cache.set(f, readFileSync(path.join(ROOT, f), 'utf8')); } catch { cache.set(f, ''); }
  }
  return cache.get(f);
};
const importers = [];
for (const o of orphan) {
  const stem = path.basename(o).replace(/\.(jsx?|tsx?)$/, '');
  const hits = idx.filter((x) => x.file && x.file !== o && new RegExp(`[/'"]${stem}(\.jsx?)?['"\n]`).test(readPage(String(x.file))));
  if (hits.length) importers.push({orphan: o, hits});
}
for (const {hits} of importers) {
  for (const h of hits) if (!routes.some((r) => r.route === h.route)) routes = [...routes, h];
}
orphan = orphan.filter((o) => !importers.some((x) => x.orphan === o));

console.log(`本批源码改动 ${files.length} 个文件 → 命中 ${routes.length} 条路由（base=${BASE}）`);
for (const f of files) console.log('   ·', f);
for (const {orphan: o, hits} of importers) {
  console.log(`   ~ ${o} 被 ${hits.length} 个页面引用：${hits.map((h) => '#' + h.route).join(' ')}`);
}
if (orphan.length) {
  console.log('   未挂路由且无人引用（可能是死文件，顺便看一眼）：');
  for (const f of orphan) console.log('     -', f);
}
if (!routes.length) {
  console.log('没有可探的路由，结束。');
  process.exit(0);
}

// 4) 逐条打开
const chrome = spawn(CHROME, ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
  `--remote-debugging-port=${PORT}`, `--user-data-dir=/tmp/mesprobe/profile_probe_${Date.now()}`,
  '--window-size=1440,1000', '--no-first-run', 'about:blank'], {stdio: 'ignore'});
for (let i = 0; i < 80; i++) {
  try { if ((await fetch(`http://127.0.0.1:${PORT}/json/version`)).ok) break; } catch {}
  await sleep(300);
}
const tab = await (await fetch(`http://127.0.0.1:${PORT}/json/new?${encodeURIComponent(BASE_URL)}`, {method: 'PUT'})).json();
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r, {once: true}));
let id = 0;
const waiting = new Map();
let errs = [];
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.method === 'Runtime.exceptionThrown') errs.push((m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text || '').slice(0, 140));
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errs.push('ERR:' + m.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 140));
  if (m.id && waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); }
});
const send = (method, params = {}) => new Promise((res) => { const i = ++id; waiting.set(i, res); ws.send(JSON.stringify({id: i, method, params})); });
const ev = async (expression) => (await send('Runtime.evaluate', {expression, returnByValue: true, awaitPromise: true})).result?.result?.value;
await send('Page.enable');
await send('Runtime.enable');
await sleep(1800);

const rows = [];
for (const r of routes) {
  errs = [];
  await send('Page.navigate', {url: `${BASE_URL}#${r.route}`});
  await sleep(900);
  const v = await ev("(()=>{const h1=[...document.querySelectorAll('h1')].map(e=>e.textContent.trim());const t=(document.body.innerText||'').replace(/\\s+/g,' ').trim();return {h1,len:t.length}})()");
  const bad = [];
  if (!v?.h1?.length) bad.push('无 h1');
  if (v?.h1?.length > 1) bad.push(`多 h1×${v.h1.length}`);
  if ((v?.len || 0) < 400) bad.push(`正文仅 ${v?.len || 0} 字`);
  if (errs.length) bad.push(`报错 ${errs.length}`);
  rows.push({route: r.route, title: r.title, len: v?.len || 0, bad, err: [...new Set(errs)]});
}

const failed = rows.filter((x) => x.bad.length);
console.log(`\n抽查结果：${rows.length - failed.length}/${rows.length} 通过`);
for (const x of rows) {
  console.log(`  ${x.bad.length ? '✗' : '✓'} #${x.route} ${x.title || ''} · ${x.len} 字${x.bad.length ? ' · ' + x.bad.join(' / ') : ''}`);
  for (const e of x.err) console.log('      ', e);
}
chrome.kill();
process.exit(failed.length ? 1 : 0);

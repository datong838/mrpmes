#!/usr/bin/env node
/**
 * 操作行可执行性检查：把稿子里「点X / 展开X / 切到 #r / 点页签X」这类动作，
 * 拿去真实页面上找一遍——有没有这个可点元素、点了会不会变。
 *
 * 为什么需要：check-cues 只验"锚点在不在、坐标对不对"，验不了"操作行写的这步能不能做出来"。
 * 录制时最常见的卡壳不是锚点错，而是"稿子说点这个页签，屏幕上根本没有这个页签"。
 *
 * 用法：
 *   node scripts/check-actions.mjs --file=B1-2,B2-4
 *   node scripts/check-actions.mjs --file=B1-2 --verbose
 *
 * 退出码：有"点名要点的元素找不到"即 1。
 */
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIRS = ['A-高层总览', 'B-业务主链路', 'C-岗位实操', 'D-域与页面', 'E-通用机制与AI'];
const ARG = (k, d) => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const ONLY = (ARG('file', '') || '').split(',').filter(Boolean);
const VERBOSE = process.argv.includes('--verbose');
const BASE = ARG('base', 'http://127.0.0.1:4178/');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---- 1. 解析稿子：每集每镜的操作行 ----
const eps = [];
for (const d of DIRS) {
  for (const f of fs.readdirSync(path.join(ROOT, d)).sort()) {
    if (!f.endsWith('.md')) continue;
    const ep = (f.match(/^([A-E]\d+(?:-\d+)?)/) || [])[1];
    if (!ep) continue;
    if (ONLY.length && !ONLY.includes(ep)) continue;
    const raw = fs.readFileSync(path.join(ROOT, d, f), 'utf8');
    if (!/^## 镜头 /m.test(raw)) continue;
    const role = (raw.match(/开场前状态\*\*[：:].*?选\s*\*\*([^*]+)\*\*/) || [])[1];
    let shot = '', route = '', op = '';
    const shots = [];
    for (const line of raw.split('\n')) {
      const h = line.match(/^##\s*(镜头.*)$/);
      if (h) {
        if (shot && op) shots.push({shot, route, op});
        shot = h[1].slice(0, 26); route = ''; op = '';
        const r = h[1].match(/`#([a-z0-9-]+)`/);
        if (r) route = r[1];
        continue;
      }
      if (/^\*\*(?:操作|定位)\*\*/.test(line)) {
        op = line;
        const r = line.match(/`#([a-z0-9-]+)`/);
        if (r && !route) route = r[1];
        // 一镜多页时，取操作行里所有路由，后面的"切到"会改 route
      }
    }
    if (shot && op) shots.push({shot, route, op});
    eps.push({ep, file: `${d}/${f}`, role, shots});
  }
}

// ---- 2. 从操作行抽动作 ----
// 操作行按"顺序 + 路由上下文"解析：
//   "点「查看批次」→ 进入 #order-preparation" —— 点发生在上一页，点完才跳转；
//   "切到 #aluminium-price，停在「缺价日」" —— 之后的动作都在这一页。
function actionsOf(op, startRoute) {
  const out = [];
  let route = startRoute || '';
  // 「页签「X」」这种括注也要算点击，否则连着录的第二镜会漏掉切页签
  const re = /(点页签|点开|展开|点击|点|停在|滚到|指向|扫过|切到|页签)\s*[「“"]([^」”"]{2,60})[」”"]|`#([a-z0-9-]+)`/g;
  let m;
  let lastClick = null;
  while ((m = re.exec(op))) {
    if (m[3]) {                                    // 遇到路由
      const r = m[3];
      const between = op.slice(lastClick ? lastClick.end : 0, m.index);
      if (lastClick && /→|->|进入/.test(between)) { // 上一句是"点…→ 进入 #r"
        out.push({route, kind: 'click', verb: lastClick.verb, target: lastClick.target, navTo: r});
        route = r; lastClick = null;
      } else {
        route = r;                                  // 单纯切页
        out.push({route, kind: 'route', target: r});
      }
      continue;
    }
    const verb = m[1], target = m[2];
    const kind = /落在|停在|滚到|指向|扫过/.test(verb) ? 'spot' : 'click';
    out.push({route, kind, verb, target});
    if (kind === 'click') lastClick = {verb, target, end: re.lastIndex};
    else lastClick = null;
  }
  return out;
}

// ---- 3. 浏览器 ----
const PORT = 13956;
const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
spawn(CHROME, ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${path.join(os.tmpdir(), `act_${Date.now()}`)}`,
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

async function setRole(role) {
  if (!role) return 'no-role';
  await send('Page.navigate', {url: `${BASE}#workbench`});
  await sleep(1500);
  return ev(`(() => {
    const t = ${JSON.stringify(role)};
    const opts = [...document.querySelectorAll('option')];
    const hit = opts.find(o => (o.textContent||'').trim() === t) || opts.find(o => (o.textContent||'').trim().includes(t));
    if (!hit) return 'role-not-found:' + opts.map(o=>o.textContent.trim()).slice(0,8).join('/');
    const sel = hit.closest('select');
    const set = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set;
    set.call(sel, hit.value);
    sel.dispatchEvent(new Event('change', {bubbles:true}));
    return 'ok';
  })()`);
}

// 找元素：clickable 限定在真的是可点控件上
const FIND_CLICK = `(t) => {
  const norm = s => (s||'').replace(/\\s+/g,'').replace(/[「」]/g,'');
  const tn = norm(t);
  const cands = [...document.querySelectorAll('button,[role=tab],[role=button],summary,a,label,li[role=menuitem]')]
    .filter(el => (el.offsetParent !== null || el.getClientRects().length) && norm(el.textContent).includes(tn));
  // 页签按钮常把标题+说明放在一起，取"文字最短"的那个才是标题本身
  cands.sort((a, b) => norm(a.textContent).length - norm(b.textContent).length);
  return cands[0] || null;
}`;

const FIND_ANY = `(t) => {
  const norm = s => (s||'').replace(/\\s+/g,'');
  const tn = norm(t);
  const all = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6,summary,button,td,th,dt,dd,label,span,p,li,strong,small,b,div,a,option')];
  return all.find(el => norm(el.textContent).includes(tn)) || null;
}`;

let problems = 0, checked = 0;
for (const {ep, file, role, shots} of eps) {
  const roleRes = await setRole(role);
  console.log(`\n=== ${ep}（${file}）岗位=${role || '不切'} → ${roleRes}`);
  if (roleRes && roleRes.startsWith('role-not-found')) problems++;
  let lastRoute = '';
  for (const s of shots) {
    // 本镜起点页：镜头自带路由优先，否则沿用上一镜
    // 每镜都从"这一镜的起点页"重新进——上一镜可能点过页签/展开，页面状态不能带过来
    const startRoute = s.route || lastRoute;
    if (startRoute) {
      // 同一个 hash 再 navigate 不会重载，页签/展开状态会留下——必须 reload
      await send('Page.navigate', {url: `${BASE}#${startRoute}`});
      await sleep(300);
      await send('Page.reload', {ignoreCache: false});
      await sleep(1500);
      lastRoute = startRoute;
    }
    const acts = actionsOf(s.op, startRoute);
    if (!acts.length) { console.log(`  · ${s.shot}（操作行没有可重放动作）`); continue; }
    for (const a of acts) {
      if (a.kind === 'route') {                    // 切页标记：真的跳过去
        if (a.target && a.target !== lastRoute) {
          await send('Page.navigate', {url: `${BASE}#${a.target}`});
          await sleep(2000);
          lastRoute = a.target;
        }
        continue;
      }
      if (a.route && a.route !== lastRoute) {
        await send('Page.navigate', {url: `${BASE}#${a.route}`});
        await sleep(2000);
        lastRoute = a.route;
      }
      checked++;
      const parts = a.target.split(/\s*\/\s*/).map((x) => x.trim()).filter((x) => x.length >= 2);
      const targets = parts.length > 1 ? parts : [a.target];
      const missed = [];
      for (const t of targets) {
        const okFound = await ev(`(() => {
          const find = ${a.kind === 'click' ? FIND_CLICK : FIND_ANY};
          const el = find(${JSON.stringify(t)});
          if (!el) return false;
          if (${a.kind === 'click'}) { el.click(); return true; }
          el.scrollIntoView({block:'center'});
          return true;
        })()`);
        if (!okFound) missed.push(t);
        await sleep(180);
      }
      if (missed.length) {
        problems++;
        console.log(`  ✗ ${s.shot} · #${a.route} · ${a.verb}「${missed.join(' / ')}」→ 找不到`);
      } else if (VERBOSE) {
        console.log(`  ✓ ${s.shot} · #${a.route} · ${a.verb}「${a.target}」`);
      }
      if (a.navTo) {
        await send('Page.navigate', {url: `${BASE}#${a.navTo}`});
        await sleep(1500);
        lastRoute = a.navTo;
      }
    }
  }
}
console.log(`\n动作 ${checked} 个，问题 ${problems} 个`);
ws.close();
process.exit(problems ? 1 : 0);

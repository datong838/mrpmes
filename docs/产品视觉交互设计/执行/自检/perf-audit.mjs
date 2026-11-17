// 首屏性能体检：量「首屏要下多少 JS、多久出 h1」。
// 为什么要单独一把尺子：开发态（Vite 按需编译）和生产态差一个数量级，
// 而真正会拖慢客户的是**生产产物的传输量**。2026-11-17 就是靠它发现
// 工程包 3.5MB JSON 被打进主包，任何页面首屏都要先下。
//
// 用法：
//   node perf-audit.mjs                                  # 量开发服务 4178
//   BASE=http://127.0.0.1:9417 node perf-audit.mjs        # 量某个生产预览
//   SLOW=1 node perf-audit.mjs                            # 模拟 1.6Mbps / 150ms 慢网
//   R=workbench,subcontracting node perf-audit.mjs        # 指定路由
//
// 量生产产物前先构建并起静态服务，例如：
//   ./node_modules/.bin/vite build --outDir /tmp/build-perf --emptyOutDir
//   cd /tmp/build-perf && python3 -m http.server 9417
import {spawn} from 'node:child_process';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = Number(process.env.PORT || 9418);
const BASE = process.env.BASE || 'http://127.0.0.1:4178';
const SLOW = process.env.SLOW === '1';
const routes = (process.env.R || 'workbench,subcontracting,production-sources,inspection-standards').split(',');

const udd = mkdtempSync(join(tmpdir(), 'chrome-perf-'));
const chrome = spawn(CH, ['--headless=new', '--no-sandbox', '--disable-setuid-sandbox', '--disable-crash-reporter',
  '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${PORT}`, `--user-data-dir=${udd}`, '--window-size=1440,900', 'about:blank'], {stdio: 'ignore'});
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, id = 0; const pending = new Map();
const send = (m, p = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, {res, rej}); ws.send(JSON.stringify({id: i, method: m, params: p})); });
const ev = async e => {
  const r = await send('Runtime.evaluate', {expression: e, returnByValue: true, awaitPromise: true});
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 200));
  return r.result?.value;
};

(async () => {
  for (let i = 0; i < 60; i++) {
    try { const l = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); const p = l.find(t => t.type === 'page'); if (p?.webSocketDebuggerUrl) { ws = new WebSocket(p.webSocketDebuggerUrl); break; } } catch {}
    await sleep(250);
  }
  await new Promise(r => ws.addEventListener('open', r, {once: true}));
  ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { const {res, rej} = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result); } });
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
  // 关缓存：同一 profile 连续跑同一页时，第二次命中缓存会让 transferSize 失真（数字忽大忽小）。
  await send('Network.setCacheDisabled', {cacheDisabled: true});

  console.log(`\n目标 ${BASE}${SLOW ? '（限速 1.6Mbps / 150ms）' : ''}\n`);
  console.log('路由'.padEnd(26), '首屏 h1'.padStart(9), 'JS 体积'.padStart(10), 'JS 请求'.padStart(8), 'DCL'.padStart(8));
  const rows = [];
  for (const route of routes) {
    if (SLOW) await send('Network.emulateNetworkConditions', {offline: false, latency: 150, downloadThroughput: 200 * 1024 / 8, uploadThroughput: 50 * 1024 / 8});
    else await send('Network.emulateNetworkConditions', {offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1});
    await send('Page.navigate', {url: 'about:blank'});
    await sleep(150);
    const t0 = Date.now();
    await send('Page.navigate', {url: `${BASE}/#${route}`});
    let ms = 0;
    for (let i = 0; i < 200; i++) {
      await sleep(150);
      const h1 = await ev(`document.querySelector('h1')?.innerText||''`).catch(() => '');
      if (h1) { ms = Date.now() - t0; break; }
    }
    // h1 出现只代表首屏可读，懒加载的 chunk 可能还在下；必须在网络稳定后再统计，
    // 否则同一页两次能差 3 倍（2026-11-17 踩过：inspection-standards 一会儿 364KB 一会儿 3468KB）。
    let last = -1, stable = 0;
    for (let i = 0; i < 40; i++) {
      await sleep(200);
      const n = await ev(`performance.getEntriesByType('resource').filter(r=>r.name.endsWith('.js')).length`).catch(() => last);
      if (n === last && n > 0) { stable++; if (stable >= 3) break; } else { stable = 0; }
      last = n;
    }
    const stat = await ev(`(()=>{const rs=performance.getEntriesByType('resource').filter(r=>r.name.endsWith('.js'));
      const n=performance.getEntriesByType('navigation')[0]||{};
      return {kb:Math.round(rs.reduce((a,b)=>a+(b.transferSize||b.encodedBodySize||0),0)/1024),count:rs.length,dcl:Math.round(n.domContentLoadedEventEnd||0)};})()`);
    rows.push({route, ms, ...stat});
    console.log(route.padEnd(26), (ms ? ms + 'ms' : '超时').padStart(9), `${stat.kb}KB`.padStart(10), String(stat.count).padStart(8), `${stat.dcl}ms`.padStart(8));
  }
  const worst = rows.reduce((a, b) => (b.ms > a.ms ? b : a), rows[0]);
  const heaviest = rows.reduce((a, b) => (b.kb > a.kb ? b : a), rows[0]);
  console.log(`\n最慢 #${worst.route} ${worst.ms}ms ｜ 最重 #${heaviest.route} ${heaviest.kb}KB`);
  console.log('判读：主包（所有页面共同承担的那部分）看 #workbench；某页特别重说明该页自己的依赖没拆开。');
  console.log('口径：数值是浏览器实际传输字节（transferSize）。本地 python http.server 不压缩，看到的是原始体积；');
  console.log('      线上带 gzip 后通常只有 1/3～1/5（例：methodTask 2575KB → gzip 398KB）。要对齐线上就先给预览服加压缩再量。');
  ws.close(); chrome.kill(); process.exit(0);
})();

import {spawn} from 'node:child_process';
import {mkdtempSync, readFileSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const routes = JSON.parse(readFileSync(join(here, 'routes.json'), 'utf8'));
const only = process.env.ROUTE;
const list = only ? only.split(',') : routes;
const PORT = Number(process.env.PORT || 9880);
const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const udd = mkdtempSync(join(tmpdir(), 'chrome-q72-'));
const chrome = spawn(CH, ['--headless=new', '--no-sandbox', '--disable-setuid-sandbox', '--disable-crash-reporter', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${PORT}`, `--user-data-dir=${udd}`, '--window-size=1440,900', 'about:blank'], {stdio: 'ignore'});
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, id = 0; const pending = new Map(); const errors = [];
const send = (m, p = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, {res, rej}); ws.send(JSON.stringify({id: i, method: m, params: p})); });
async function connect() {
  for (let i = 0; i < 60; i++) {
    try { const l = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); const p = l.find(t => t.type === 'page'); if (p?.webSocketDebuggerUrl) return p.webSocketDebuggerUrl; } catch {}
    await sleep(250);
  }
  throw new Error('CDP 未就绪');
}
ws = new WebSocket(await connect());
await new Promise(r => ws.addEventListener('open', r, {once: true}));
ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { const {res, rej} = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result); } if (m.method === 'Runtime.exceptionThrown') errors.push(String(m.params?.exceptionDetails?.exception?.description || '').slice(0, 120)); });
await send('Page.enable'); await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', {width: 1440, height: 900, deviceScaleFactor: 1, mobile: false});
const ev = async e => (await send('Runtime.evaluate', {expression: e, returnByValue: true, awaitPromise: true})).result?.value;

await send('Page.navigate', {url: 'http://127.0.0.1:4178/?v=' + Date.now()});
await sleep(1200);
await ev(`localStorage.setItem('mes-login-v1', JSON.stringify({person:'张工',factory:'一号工厂',role:'ROLE-06',roleName:'计划员'}))`);

// 判据：页面上有 AI 输出区块（真 AI 结论），却没有采纳/退回/转交入口
const PROBE = String.raw`(()=>{
  const main=document.querySelector('main')||document.body;
  const text=(main.innerText||'').replace(/\s+/g,' ');
  const aiBlock=main.querySelectorAll('.ai-block, .ai-review-task, .rhom-ai, .ai-role-review, .cdemand-ai, .wsreview').length;
  const decide=main.querySelectorAll('.ai-review-decide, .ai-review-undo, .cdemand-ai-decision').length;
  const aiWord=/AI (助手|核对|建议|审阅)/.test(text);
  const sugHead=main.querySelectorAll('.ai-sug-head').length;
  const conclusion=main.querySelectorAll('.ai-sug-head, .cdemand-ai-result, .ai-review-task').length;
  const gap=conclusion>0 && decide===0;
  return {aiBlock, decide, aiWord, sugHead, conclusion, gap, hasAI: aiBlock>0 || aiWord || sugHead>0, h1:(document.querySelector('h1')?.textContent||'').trim().slice(0,24)};
})()`;

const report = [];
for (const r of list) {
  await send('Page.navigate', {url: `http://127.0.0.1:4178/?v=${Date.now()}#${r}`});
  for (let i = 0; i < 25; i++) {
    const ready = await ev(`(()=>{const m=document.querySelector('main');return !!m&&((m.innerText||'').trim().length>150);})()`).catch(() => false);
    if (ready) break;
    await sleep(200);
  }
  for (let i = 0; i < 20; i++) {
    const loading = await ev(`(()=>{const m=document.querySelector('main');return !!m&&(m.textContent||'').includes('正在打开工作区');})()`).catch(() => false);
    if (!loading) break;
    await sleep(200);
  }
  await sleep(450);
  let d = null;
  for (let i = 0; i < 3; i++) { try { d = await ev(PROBE); if (d) break; } catch {} await sleep(200); }
  if (!d) { console.log('SKIP', r); continue; }
  const gap = d.gap;
  report.push({route: r, ...d, gap});
  if (gap) console.log(`AI无处置 | ${r.padEnd(34)} aiBlock=${d.aiBlock} sugHead=${d.sugHead} aiWord=${d.aiWord}  ${d.h1}`);
}

writeFileSync(process.env.OUT || '/tmp/q72-ai.json', JSON.stringify(report, null, 1));
console.log('\n汇总', JSON.stringify({routes: report.length, withAI: report.filter(x => x.hasAI).length, gap: report.filter(x => x.gap).length}));
ws.close(); chrome.kill(); process.exit(0);

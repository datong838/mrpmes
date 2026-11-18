import {spawn} from 'node:child_process';
import {mkdtempSync, readFileSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const routes = JSON.parse(readFileSync(join(here, 'routes.json'), 'utf8'));
const only = process.env.ROUTE;
const list = only ? only.split(',') : routes;
const PORT = Number(process.env.PORT || 9710);
const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const udd = mkdtempSync(join(tmpdir(), 'chrome-q66-'));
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

// 登录态
await send('Page.navigate', {url: 'http://127.0.0.1:4178/?v=' + Date.now()});
await sleep(1200);
await ev(`localStorage.setItem('mes-login-v1', JSON.stringify({person:'张工',factory:'一号工厂',role:'ROLE-06',roleName:'计划员'}))`);

const PROBE = String.raw`(()=>{
  const main=document.querySelector('main')||document.body;
  const propsOf=el=>{
    const k=Object.keys(el).find(x=>x.startsWith('__reactProps$')||x.startsWith('__reactEventHandlers$'));
    return k?el[k]:null;
  };
  const dead=[]; let buttons=0, links=0, deadLinks=0;
  for(const el of main.querySelectorAll('button')){
    if(el.disabled) continue;
    buttons++;
    const p=propsOf(el);
    const has=p&&(p.onClick||p.onPointerDown||p.onPointerUp||p.onMouseDown||p.onSubmit);
    if(!has&&!el.closest('label')&&el.type!=='submit'){
      dead.push((el.getAttribute('aria-label')||el.textContent||'').replace(/\s+/g,' ').trim().slice(0,18)||'(无文字)');
    }
  }
  for(const a of main.querySelectorAll('a')){
    links++;
    // 只统计“像操作按钮”的链接：有 href 但点了不跳（href="#" 或空）
    const h=a.getAttribute('href');
    if(!h||h==='#'||h==='javascript:;') deadLinks++;
  }
  const text=(main.innerText||'').replace(/\s+/g,' ');
  // 有“待办/待处理”语义却一个可点按钮都没有
  const todoWords=/待办理|待处理|待核对|待审批|待确认|卡在|下一步/.test(text);
  // 只有「AI 已出结论文本」才算缺口；业务里正常出现的“建议”二字不报（2026-11-19 修正误报）
  const conclusion=main.querySelectorAll('.ai-sug-head, .cdemand-ai-result').length;
  const adoptWords=conclusion>0;
  const adoptBtn=main.querySelectorAll('.ai-review-decide, .ai-review-undo, .cdemand-ai-decision').length>0;
  return {dead, buttons, links, deadLinks, todoWords, adoptWords, adoptBtn, h1:(document.querySelector('h1')?.textContent||'').trim()};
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
  const issues = [];
  if (d.dead.length) issues.push(`deadBtn=${d.dead.length}`);
  if (d.deadWords) {}
  if (d.todoWords && d.buttons === 0) issues.push('todoNoButton');
  if (d.adoptWords && !d.adoptBtn) issues.push('adoptNoButton');
  if (d.deadLinks) issues.push(`hashLink=${d.deadLinks}`);
  report.push({route: r, ...d, issues});
  if (issues.length) console.log(`${String(issues.length).padStart(2)} | ${r.padEnd(32)} ${issues.join(' ')}  ${d.dead.slice(0, 5).join(' / ')}`);
}

writeFileSync(process.env.OUT || '/tmp/q66-interaction.json', JSON.stringify(report, null, 1));
const sum = {routes: report.length, deadRoutes: report.filter(x => x.dead.length).length, deadTotal: report.reduce((n, x) => n + x.dead.length, 0), todoNoBtn: report.filter(x => x.todoWords && x.buttons === 0).length, adoptNoBtn: report.filter(x => x.adoptWords && !x.adoptBtn).length, hashLink: report.filter(x => x.deadLinks).length};
console.log('\n汇总', JSON.stringify(sum));
ws.close(); chrome.kill(); process.exit(0);

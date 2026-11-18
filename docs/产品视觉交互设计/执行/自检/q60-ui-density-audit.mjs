// Q60 界面口径自检：品牌名、厂长显示名、业务链定位字号、客户需求列表密度。
// 判据只量渲染后的真实 DOM：改回旧文案或把列表放松成松排，都会在这里报红。
import {spawn} from 'node:child_process';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = Number(process.env.PORT || 9488);
const udd = mkdtempSync(join(tmpdir(), 'chrome-q60-audit-'));
const chrome = spawn(CH, ['--headless=new', '--no-sandbox', '--disable-setuid-sandbox', '--disable-crash-reporter', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${PORT}`, `--user-data-dir=${udd}`, '--window-size=1440,900', 'about:blank'], {stdio: 'ignore'});
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, id = 0; const pending = new Map(); const errors = [];
const send = (m, p = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, {res, rej}); ws.send(JSON.stringify({id: i, method: m, params: p})); });
const ev = async expression => {
  const r = await send('Runtime.evaluate', {expression, returnByValue: true, awaitPromise: true});
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 200));
  return r.result?.value;
};
async function connect() {
  for (let i = 0; i < 60; i++) {
    try { const l = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); const p = l.find(t => t.type === 'page'); if (p?.webSocketDebuggerUrl) return p.webSocketDebuggerUrl; } catch {}
    await sleep(250);
  }
  throw new Error('CDP 未就绪');
}
let pass = 0, fail = 0;
const check = (name, ok, detail = '') => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  ' + detail : ''}`); };

ws = new WebSocket(await connect());
await new Promise(r => ws.addEventListener('open', r, {once: true}));
ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { const {res, rej} = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result); } if (m.method === 'Runtime.exceptionThrown') errors.push(String(m.params?.exceptionDetails?.exception?.description || '').slice(0, 120)); });
await send('Page.enable'); await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', {width: 1440, height: 900, deviceScaleFactor: 1, mobile: false});

await send('Page.navigate', {url: 'http://127.0.0.1:4178/#workbench'});
await sleep(1200);
await ev(`localStorage.setItem('mes-login-v1', JSON.stringify({person:'刘大海',factory:'一号工厂',role:'ROLE-25',roleName:'厂长/经营管理'}));localStorage.setItem('mes-visual-nav','expanded')`);
await send('Page.reload', {ignoreCache: true});
await sleep(1500);
const head = await ev(`({brand:document.querySelector('.brand strong')?.textContent||'',top:document.querySelector('.account-text strong')?.textContent||'',body:(document.querySelector('main')?.innerText||''),tag:document.querySelector('.bcn-locator-card .bcn-group-tag')&&getComputedStyle(document.querySelector('.bcn-locator-card .bcn-group-tag')).fontSize,title:document.querySelector('.bcn-chain-title')&&getComputedStyle(document.querySelector('.bcn-chain-title')).fontSize,foot:document.querySelector('.bcn-locator-foot')&&getComputedStyle(document.querySelector('.bcn-locator-foot')).fontSize})`);
check('B1 左上角品牌为旭德智造MES', head.brand === '旭德智造MES', head.brand);
check('B2 顶栏为刘大海且正文不再重复姓名短文案', head.top === '刘大海' && !head.body.includes('刘大海(厂长) · 一号工厂'), `${head.top} / short=${head.body.includes('刘大海(厂长) · 一号工厂')}`);
check('B3 旧厂长姓名不再出现在页面', !head.body.includes('徐海'));
check('B4 业务链定位字号与正文协调', parseFloat(head.tag) >= 12 && parseFloat(head.title) >= 12 && parseFloat(head.foot) >= 11, `${head.tag}/${head.title}/${head.foot}`);

await send('Page.navigate', {url: 'http://127.0.0.1:4178/#customer-demand'});
await sleep(1600);
const list = await ev(`(()=>{const w=document.querySelector('.ui-dense-list'),t=w?.querySelector('.cdemand-demand-table'),row=t?.querySelector('tbody tr'),th=t?.querySelector('thead th');const selected=t?.querySelector('button[aria-pressed="true"]');return w&&t&&row?{h:Math.round(w.getBoundingClientRect().height),client:w.clientHeight,vh:innerHeight,rowH:Math.round(row.getBoundingClientRect().height),rows:t.querySelectorAll('tbody tr').length,sticky:getComputedStyle(th).position,selected:getComputedStyle(selected).backgroundColor,demoText:w.parentElement.parentElement.innerText.includes('XQ-2026-030')}:null})()`);
check('B5 列表高度接近一屏', list && list.h >= list.vh * 0.78 && list.h <= list.vh * 0.95, list ? `${list.h}/${list.vh}` : '无列表');
check('B6 单行压到 36px 以内', list && list.rowH <= 36, list ? `${list.rowH}px` : '无行');
check('B7 保留 3 条原记录且表头吸顶', list && list.rows === 3 && list.demoText && list.sticky === 'sticky', list ? `${list.rows} 条 / ${list.sticky}` : '无记录');
const capacity = await ev(`(()=>{const w=document.querySelector('.ui-dense-list'),tb=w.querySelector('tbody'),row=tb.querySelector('tr');for(let i=0;i<17;i++)tb.appendChild(row.cloneNode(true));const total=w.querySelector('thead').getBoundingClientRect().height+20*row.getBoundingClientRect().height;return {total:Math.round(total),client:w.clientHeight}})()`);
check('B8 20 条记录可一屏读完', capacity.total <= capacity.client, `${capacity.total} <= ${capacity.client}`);
check('B9 无运行时异常', errors.length === 0, errors.slice(0, 2).join(' / '));

chrome.kill();
console.log(`\n---- ${pass}/${pass + fail} 通过 ----`);
process.exit(fail ? 1 : 0);

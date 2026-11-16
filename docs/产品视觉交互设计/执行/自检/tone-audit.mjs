// 全站色调自检：逐路由统计「青绿/浅绿」上色元素，确认产品蓝灰基调不被局部主题打断。
// 判定口径：只统计真实渲染且有面积的元素；颜色按 HSL 判定，避免只认几个固定色值。
import {spawn} from 'node:child_process';
import {mkdtempSync, readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9396;
const here = dirname(fileURLToPath(import.meta.url));
const routes = JSON.parse(readFileSync(join(here, 'routes.json'), 'utf8'));
const LIMIT = Number(process.env.LIMIT || routes.length);
const only = process.env.ROUTE;
const list = only ? [only] : routes.slice(0, LIMIT);
const BASE = process.env.BASE || 'http://127.0.0.1:4178';

const udd = mkdtempSync(join(tmpdir(), 'chrome-toneaudit-'));
const chrome = spawn(CH, ['--headless=new', '--no-sandbox', '--disable-setuid-sandbox', '--disable-crash-reporter',
  '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${PORT}`, `--user-data-dir=${udd}`, '--window-size=1440,900', 'about:blank'], {stdio: 'ignore'});
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, id = 0; const pending = new Map(); const errors = [];
const send = (m, p = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, {res, rej}); ws.send(JSON.stringify({id: i, method: m, params: p})); });
const ev = async e => { const r = await send('Runtime.evaluate', {expression: e, returnByValue: true, awaitPromise: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 200)); return r.result?.value; };
async function connect() {
  for (let i = 0; i < 60; i++) {
    try { const l = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); const p = l.find(t => t.type === 'page'); if (p?.webSocketDebuggerUrl) return p.webSocketDebuggerUrl; } catch {}
    await sleep(250);
  }
  throw new Error('CDP 未就绪');
}
ws = new WebSocket(await connect());
await new Promise(r => ws.addEventListener('open', r, {once: true}));
ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { const {res, rej} = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result); }
  if (m.method === 'Runtime.exceptionThrown') errors.push(String(m.params?.exceptionDetails?.exception?.description || '').slice(0, 100)); });
await send('Page.enable'); await send('Runtime.enable');

// 先建立登录态，否则所有路由都会停在登录页，量不到真实页面。
await send('Page.navigate', {url: `${BASE}/?v=${Date.now()}`});
await sleep(1200);
await ev(`localStorage.setItem('mes-login-v1', JSON.stringify({person:'张工',factory:'一号工厂',role:'ROLE-06',roleName:'计划员'}));'ok'`);

const PROBE = `(()=>{
  const hsl=c=>{const m=/rgba?\\(([\\d.]+),\\s*([\\d.]+),\\s*([\\d.]+)(?:,\\s*([\\d.]+))?\\)/.exec(c||'');if(!m)return null;
    const r=+m[1]/255,g=+m[2]/255,b=+m[3]/255,a=m[4]===undefined?1:+m[4];
    const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn,l=(mx+mn)/2;
    if(!d)return {h:0,s:0,l,a};
    let h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4; h*=60; if(h<0)h+=360;
    const s=d/(1-Math.abs(2*l-1)); return {h,s,l,a};};
  // 青绿判定：色相 95–200，且饱和度足够（排除近中性灰）
  const green=(c,kind)=>{const x=hsl(c);if(!x||x.a<0.06)return 0;if(x.s<0.09)return 0;
    if(x.h<95||x.h>200)return 0;
    if(kind==='bg')return x.l>=0.80&&x.l<=1?1:0;
    if(kind==='border')return x.l>=0.55&&x.l<1?1:0;
    return x.l<0.62?1:0;};
  const scope=document.querySelector('main')||document.body;
  const sp=new Set(['SCRIPT','STYLE','PATH','DEFS','svg']);
  let bg=0,bd=0,fg=0,success=0; const ex=[];
  for(const el of scope.querySelectorAll('*')){
    if(sp.has(el.tagName))continue;
    const r=el.getBoundingClientRect(); if(r.width<24||r.height<10)continue;
    const cs=getComputedStyle(el); if(cs.visibility==='hidden'||cs.display==='none'||+cs.opacity===0)continue;
    const name=(el.className&&typeof el.className==='string')?'.'+el.className.trim().split(/\\s+/).slice(0,2).join('.'):el.tagName.toLowerCase();
    if(green(cs.backgroundColor,'bg')){bg++;if(ex.length<8)ex.push(['bg',name,cs.backgroundColor]);}
    const bw=Math.max(parseFloat(cs.borderTopWidth),parseFloat(cs.borderLeftWidth),parseFloat(cs.borderRightWidth),parseFloat(cs.borderBottomWidth));
    if(bw>0&&(green(cs.borderTopColor,'border')||green(cs.borderLeftColor,'border'))){bd++;if(ex.length<8)ex.push(['bd',name,cs.borderLeftColor]);}
    // 语义成功绿（--success #16835b 及其状态小字）不算跑调，单独计数
    const sem=cs.color.split(' ').join('')==='rgb(22,131,91)';
    if(el.childElementCount===0&&el.textContent.trim()&&!sem&&green(cs.color,'fg')){fg++;if(ex.length<8)ex.push(['fg',name,cs.color]);}
    if(el.childElementCount===0&&el.textContent.trim()&&sem)success++;
  }
  return {bg,bd,fg,success,total:bg+bd+fg,ex};
})()`;

let fails = 0; const rows = [];
for (const r of list) {
  await send('Page.navigate', {url: `${BASE}/?v=${Date.now()}#${r}`});
  // 等页面真正渲染出内容再量（Vite 冷启动 + React 首帧），最多 6 秒
  for (let i = 0; i < 30; i++) {
    const ready = await ev(`(()=>{const m=document.querySelector('main');return !!m && (m.innerText||'').trim().length>160;})()`).catch(e => { if (process.env.DEBUG) console.log('READY ERR', String(e).slice(0, 200)); return false; });
    if (ready) break;
    await sleep(200);
  }
  await sleep(700); // Vite 按模块注入样式，等样式表落地后再量
  let d; for (let i = 0; i < 3; i++) { try { d = await ev(PROBE); if (d) break; } catch (e) { if (process.env.DEBUG) console.log('PROBE ERR', String(e).slice(0, 300)); } await sleep(300); }
  d = d || {bg: 0, bd: 0, fg: 0, total: 0, ex: []};
  rows.push([r, d]);
  if (d.total > 0) { fails++; console.log(`GREEN ${String(d.total).padStart(3)}  bg=${d.bg} bd=${d.bd} fg=${d.fg}  ${r}  ${JSON.stringify(d.ex.slice(0, 3))}`); }
}
rows.sort((a, b) => b[1].total - a[1].total);
console.log(`\n路由 ${list.length} ｜ 有青绿元素的路由 ${fails} ｜ 元素合计 ${rows.reduce((n, x) => n + x[1].total, 0)}`);
console.log('最重 10 条：');
for (const [r, d] of rows.slice(0, 10)) console.log(`  ${String(d.total).padStart(4)} ${r} (bg ${d.bg} / bd ${d.bd} / fg ${d.fg})`);
if (errors.length) console.log('页面异常：', [...new Set(errors)].slice(0, 5));
ws.close(); chrome.kill();
process.exit(fails ? 1 : 0);

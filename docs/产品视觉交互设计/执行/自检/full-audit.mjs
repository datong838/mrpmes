// 全量自检：347 路由逐页量「渲染后」的真实情况——配色跑调、禁词、空块、溢出、
// 低对比、AI 块标题缺范围、断链、无名称按钮、异常。只输出问题，不判定好坏由人复核。
import {spawn} from 'node:child_process';
import {mkdtempSync, readFileSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = Number(process.env.PORT || 9405);
const here = dirname(fileURLToPath(import.meta.url));
const routes = JSON.parse(readFileSync(join(here, 'routes.json'), 'utf8'));
const only = process.env.ROUTE;
const list = only ? only.split(',') : (process.env.LIMIT ? routes.slice(0, Number(process.env.LIMIT)) : routes);
const BASE = process.env.BASE || 'http://127.0.0.1:4178';

const udd = mkdtempSync(join(tmpdir(), 'chrome-full-'));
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
  if (m.method === 'Runtime.exceptionThrown') errors.push(String(m.params?.exceptionDetails?.exception?.description || '').slice(0, 120)); });
await send('Page.enable'); await send('Runtime.enable');
const W = Number(process.env.WIDTH || 1440), H = Number(process.env.HEIGHT || 900);
await send('Emulation.setDeviceMetricsOverride', {width: W, height: H, deviceScaleFactor: 1, mobile: W < 600});

// 探针：String.raw 保留反斜杠，避免模板字符串吃转义
const PROBE = String.raw`(()=>{
  const parse=c=>{const s=String(c||'');const m=s.match(/[\d.]+/g);if(!m)return null;
    const k=/^color\(/.test(s)?255:1;const a=m.length>3?+m[3]:1;
    return {r:+m[0]*k,g:+m[1]*k,b:+m[2]*k,a};};
  const lum=p=>{const f=v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);};return 0.2126*f(p.r)+0.7152*f(p.g)+0.0722*f(p.b);};
  const ratio=(a,b)=>{const l1=lum(a),l2=lum(b);return (Math.max(l1,l2)+0.05)/(Math.min(l1,l2)+0.05);};
  const effBg=el=>{let n=el;while(n){const c=parse(getComputedStyle(n).backgroundColor);if(c&&c.a>0.5)return c;n=n.parentElement;}return {r:255,g:255,b:255,a:1};};
  const hueOf=c=>{const p=parse(c);if(!p)return null;let r=p.r/255,g=p.g/255,b=p.b/255;
    const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn,l=(mx+mn)/2;
    if(!d)return {h:0,s:0,l,a:p.a};
    let h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;if(h<0)h+=360;
    return {h,s:d/(1-Math.abs(2*l-1)),l,a:p.a};};
  const green=c=>{const x=hueOf(c);if(!x||x.a<0.06||x.s<0.09)return false;return x.h>=95&&x.h<=200;};

  const main=document.querySelector('main')||document.body;
  const text=(main.innerText||'').replace(/\s+/g,' ');
  const out={h1:(document.querySelector('h1')?.textContent||'').trim(),textLen:text.length};

  // 1 青绿跑调
  let bg=0,bd=0,fg=0;const gex=[];
  // 2 低对比
  let low=0;const lex=[];
  // 3 空 surface
  let empty=0;const eex=[];
  // 4 无名按钮
  let btn=0;const bex=[];
  const sp=new Set(['SCRIPT','STYLE','PATH','DEFS','svg']);
  for(const el of main.querySelectorAll('*')){
    if(sp.has(el.tagName))continue;
    const r=el.getBoundingClientRect();
    if(r.width<24||r.height<10)continue;
    const cs=getComputedStyle(el);
    if(cs.visibility==='hidden'||cs.display==='none'||+cs.opacity===0)continue;
    const name=(el.className&&typeof el.className==='string')?'.'+el.className.trim().split(/\s+/).slice(0,2).join('.'):el.tagName.toLowerCase();
    // 语义成功态（已完成/已通过）小标签用产品 --success 绿，不算跑调
    const semEl=/(done|success|is-ok|passed|complete|verified)/i.test(String(el.className||'')+' '+(el.closest('[class]')?.className||''));
    if(green(cs.backgroundColor)&&!semEl){bg++;if(gex.length<6)gex.push([name,cs.backgroundColor,Math.round(r.width)+'x'+Math.round(r.height)]);}
    const bw=Math.max(parseFloat(cs.borderTopWidth)||0,parseFloat(cs.borderLeftWidth)||0,parseFloat(cs.borderRightWidth)||0,parseFloat(cs.borderBottomWidth)||0);
    if(bw>0&&!semEl&&(green(cs.borderTopColor)||green(cs.borderLeftColor))){bd++;if(gex.length<4)gex.push([name+':bd',cs.borderLeftColor]);}
    if(el.childElementCount===0&&el.textContent.trim()){
      if(green(cs.color)&&cs.color.split(' ').join('')!=='rgb(22,131,91)'){fg++;if(gex.length<4)gex.push([name+':fg',cs.color]);}
      const fs=parseFloat(cs.fontSize)||12;
      let hasImg=false;for(let n=el;n&&hasImg===false;n=n.parentElement){if(getComputedStyle(n).backgroundImage!=='none')hasImg=true;}
      const disabled=el.closest('[disabled]')!==null;
      if(fs>=11&&!hasImg&&!disabled){
        const cr=ratio(parse(cs.color)||{r:0,g:0,b:0},effBg(el));
        if(cr<2.6){low++;if(lex.length<5)lex.push([name,Math.round(cr*100)/100,cs.color,fs,el.textContent.trim().slice(0,18)]);}
      }
    }
    const hasParts=el.querySelector('input,select,textarea,table,button,img')!==null;
    const hiddenAncestor=(()=>{for(let n=el;n;n=n.parentElement){const d=getComputedStyle(n).display;if(d==='none')return true;}return false;})();
    const bare=(el.textContent||'').trim().length<6&&el.querySelectorAll('*').length<3&&!hasParts;
    if(/\bsurface\b/.test(String(el.className||''))&&bare&&!hiddenAncestor&&el.getBoundingClientRect().height>60){empty++;if(eex.length<4)eex.push([name,Math.round(r.height)]);}
    if(el.tagName==='BUTTON'){
      const label=(el.getAttribute('aria-label')||el.textContent||'').trim();
      if(!label&&!el.querySelector('svg')&&!el.querySelector('img')){btn++;if(bex.length<4)bex.push(name);}
    }
  }

  // 5 禁词（界面自称，不是业务词）
  // 只查「说明自己在做原型」的自称；'测试' 在设备/质量域是真实业务词（测试映射），不整词查
  const badWords=['测试数据','测试用','仅供测试','演示','样例','示例','合成示意','未采纳','评审案例','评审资料','评审原型','交互评审','视觉评审'];
  const hits={};
  for(const w of badWords){let i=text.indexOf(w),n=0,sample='';while(i>=0&&n<3){sample=sample+'…'+text.slice(Math.max(0,i-14),i+16);n++;i=text.indexOf(w,i+1);}if(n)hits[w]={n,sample:sample.slice(0,120)};}

  // 6 占位/异常字符
  const junk=[];
  for(const w of ['undefined','NaN','[object Object]','null ','undefined ']) if(text.includes(w)) junk.push(w);

  // 7 AI 块标题缺范围
  const aiNoScope=[...document.querySelectorAll('.ai-block>summary, details>summary')].map(s=>s.textContent.trim()).filter(t=>t.startsWith('AI 辅助核对')&&!t.includes('·'));

  // 8 链接
  const links=[...new Set([...main.querySelectorAll('a[href^="#"]')].map(a=>a.getAttribute('href').slice(1)))].filter(Boolean);

  // 9 页面高度/溢出
  const overflow=document.documentElement.scrollWidth-window.innerWidth;
  const sections=main.querySelectorAll('section,.surface').length;

  return {h1:out.h1,textLen:out.textLen,green:{bg,bd,fg,total:bg+bd+fg,ex:gex},low:{n:low,ex:lex},empty:{n:empty,ex:eex},btn:{n:btn,ex:bex},words:hits,junk,aiNoScope,links,overflow,sections};
})()`;

// 登录态
await send('Page.navigate', {url: `${BASE}/?v=${Date.now()}`});
await sleep(1200);
await ev(`localStorage.setItem('mes-login-v1', JSON.stringify({person:'张工',factory:'一号工厂',role:'ROLE-06',roleName:'计划员'}));'ok'`);

const routeSet = new Set(routes);
const report = [];
for (const r of list) {
  await send('Page.navigate', {url: `${BASE}/?v=${Date.now()}#${r}`});
  for (let i = 0; i < 25; i++) {
    const ready = await ev(`(()=>{const m=document.querySelector('main');return !!m&&((m.textContent||'').trim().length>150||(m.innerText||'').trim().length>150);})()`).catch(() => false);
    if (ready) break;
    await sleep(200);
  }
  // 懒加载工作区在模块到位前显示「正在打开工作区」过渡态，壳层文字早就超 150 字，
  // 只按字数判就绪会把它当成品，量出「无 h1」的假问题（2026-11-17 分包页踩过）。
  // 做法是就绪后再补等：出现过渡态就最多再等 4 秒，不影响其它页面。
  for (let i = 0; i < 20; i++) {
    const stillLoading = await ev(`(()=>{const m=document.querySelector('main');return !!m && (m.textContent||'').includes('正在打开工作区');})()`).catch(() => false);
    if (!stillLoading) break;
    await sleep(200);
  }
  await sleep(650);
  let d = null;
  for (let i = 0; i < 3; i++) { try { d = await ev(PROBE); if (d) break; } catch (e) { if (process.env.DEBUG) console.log('ERR', r, String(e).slice(0, 160)); } await sleep(250); }
  if (!d) { console.log('SKIP', r); continue; }
  // 480 档全量跑时偶发「无 h1」：懒加载 chunk 没到位，首探只拿到壳层。
  // 单页复跑三次都正常，说明是时序不是页面缺标题；这里补等一次再探，避免把误报写进报告。
  if (!d.h1) {
    await sleep(1200);
    const retry = await ev(PROBE).catch(() => null);
    if (retry && retry.h1) d = retry;
  }
  const deadLinks = (d.links || []).filter(h => !routeSet.has(h.split('?')[0]) && !h.includes('/'));
  const issues = [];
  if (d.green.total) issues.push(`green=${d.green.total}`);
  if (d.low.n) issues.push(`contrast=${d.low.n}`);
  if (d.empty.n) issues.push(`empty=${d.empty.n}`);
  if (d.btn.n) issues.push(`btnNoName=${d.btn.n}`);
  if (Object.keys(d.words).length) issues.push('words=' + Object.keys(d.words).join('|'));
  if (d.junk.length) issues.push('junk=' + d.junk.join('|'));
  if (d.aiNoScope.length) issues.push('aiNoScope=' + d.aiNoScope.length);
  if (deadLinks.length) issues.push('deadLink=' + deadLinks.slice(0, 3).join(','));
  if (d.overflow > 1) issues.push('overflow=' + d.overflow);
  if (!d.h1) issues.push('noH1');
  report.push({route: r, ...d, deadLinks, issues});
  if (issues.length) console.log(`${String(issues.length).padStart(2)} | ${r.padEnd(34)} ${issues.join(' ')}`);
}

writeFileSync('/tmp/full-audit.json', JSON.stringify(report, null, 1));
const agg = {};
for (const it of report) for (const s of it.issues) { const k = s.split('=')[0]; agg[k] = (agg[k] || 0) + 1; }
console.log('\n路由', report.length, '｜ 有问题路由', report.filter(x => x.issues.length).length);
console.log('问题分布', agg);
if (errors.length) console.log('页面异常', [...new Set(errors)].slice(0, 4));
ws.close(); chrome.kill();
process.exit(0);

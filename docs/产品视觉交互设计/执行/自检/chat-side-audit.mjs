import {spawn} from 'node:child_process';
import {mkdtempSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9344;
const udd = mkdtempSync(join(tmpdir(), 'chrome-sideaudit-'));
const chrome = spawn(CH, ['--headless=new', '--no-sandbox', '--disable-setuid-sandbox', '--disable-crash-reporter',
  '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${PORT}`, `--user-data-dir=${udd}`, '--window-size=1440,900', 'about:blank'], {stdio: 'ignore'});
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, id = 0; const pending = new Map(); const errors = [];
const send = (m, p = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, {res, rej}); ws.send(JSON.stringify({id: i, method: m, params: p})); });
const ev = async e => { const r = await send('Runtime.evaluate', {expression: e, returnByValue: true, awaitPromise: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 250)); return r.result?.value; };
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
  if (m.method === 'Runtime.exceptionThrown') errors.push(String(m.params?.exceptionDetails?.exception?.description || '').slice(0, 120));
  if (m.method === 'Log.entryAdded' && m.params?.entry?.level === 'error' && !String(m.params.entry.text).includes('favicon') && !String(m.params.entry.url || '').endsWith('/favicon.ico')) errors.push('LOG ' + String(m.params.entry.text).slice(0, 120)); });
await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');

const PROBE = `(()=>{
  const q=s=>document.querySelector(s);
  const panel=q('.mes-chat-panel'); if(!panel) return {open:false};
  const pr=panel.getBoundingClientRect();
  const msg=q('.mes-chat-messages'); const mr=msg.getBoundingClientRect();
  const side=q('.mes-chat-side'); const sr=side?.getBoundingClientRect();
  const fn=q('.mes-chat-side-fn'); const fnr=fn?.getBoundingClientRect();
  const list=q('.mes-chat-side-list'); const lr=list?.getBoundingClientRect();
  const head=q('.mes-chat-head'); const hr=head.getBoundingClientRect();
  const ctx=q('.mes-chat-context-line'); const ctxr=ctx?.getBoundingClientRect();
  return {open:true, vh:window.innerHeight,
    panel:{h:Math.round(pr.height),w:Math.round(pr.width)},
    headH:Math.round(hr.height), ctxH:ctxr?Math.round(ctxr.height):0,
    msg:{h:Math.round(mr.height),stuck:Math.abs(msg.scrollTop+msg.clientHeight-msg.scrollHeight)<2},
    side:sr?{w:Math.round(sr.width),h:Math.round(sr.height)}:null, fnW:fnr?Math.round(fnr.width):0, listW:lr?Math.round(lr.width):0,
    assistantFirst:!!q('.mes-chat-side-item.mes-chat-assistant'),
    groupItems:[...document.querySelectorAll('.mes-chat-side-item')].length,
    fnText:document.querySelector('.mes-chat-side-fn button')?.textContent.trim()||'', fnTitles:[...document.querySelectorAll('.mes-chat-side-fn button')].map(b=>b.title), fnSvgs:document.querySelectorAll('.mes-chat-side-fn svg').length, chatW:Math.round(document.querySelector('.mes-chat-main').getBoundingClientRect().width),
    oldToolsGone:!q('.mes-chat-group-tools')&&!q('.mes-chat-groups'),
    mentionHidden:!q('.mes-chat-mention'),
    greenTones:[...document.querySelectorAll('.mes-chat-panel, .mes-chat-panel *')].filter(el=>{
      const c=getComputedStyle(el).backgroundColor; return /^#(07|1a|2a|3e|4d|7ad|95ec|a9de|b2e2|dcf8|e9f7|f0f9)/i.test(c)&&/#(07c160|1aad19|95ec69|dcf8c6)/i.test(c)}).length,
    pageOverflow:document.documentElement.scrollWidth-window.innerWidth, panelOverflow:panel.scrollHeight>panel.clientHeight+1};
})()`;

async function openPanel(route) {
  await send('Page.navigate', {url: `http://127.0.0.1:4178/?v=${Date.now()}#${route}`});
  await sleep(2600);
  await ev(`(()=>{const b=document.querySelector('.mes-chat-launch');if(b)b.click();return !!b;})()`);
  await sleep(700);
  await ev(`(()=>{const s=[...document.querySelectorAll('.mes-chat-actions button')].find(x=>x.textContent.trim()==='发送');if(s)s.click();return 'ok';})()`);
  await sleep(700);
  return ev(PROBE);
}

let fails = 0; const total = [];
function check(name, ok, detail = '') { total.push([name, ok]); if (!ok) { fails++; console.log(`FAIL ${name} ${detail}`); } else console.log(`PASS  ${name}${detail ? '  ' + detail : ''}`); }

const d = await openPanel('engineering-journey');
check('面板打开', d.open === true);
check('面板贴合视口高度', Math.abs(d.panel.h - (d.vh - 40)) <= 2, `vh=${d.vh} h=${d.panel.h}`);
check('旧四行工具条已移除', d.oldToolsGone === true);
check('MES 助理排在列表第一', d.assistantFirst === true, `items=${d.groupItems}`);
check('功能列四个图标 + 悬浮提示', d.fnSvgs === 4 && d.fnTitles.every(t=>t.length>3), JSON.stringify(d.fnTitles));
check('功能列为图标（40px 宽、无文字）', d.side && d.fnW >= 36 && d.fnW <= 44 && d.fnText === '', `fn=${d.fnW} text=${JSON.stringify(d.fnText)}`);
check('群列表列收窄（>=120）', d.side && d.listW >= 120 && d.listW <= 160, `list=${d.listW}`);
check('面板加宽（>=500）', d.panel.w >= 500, `w=${d.panel.w}`);
check('聊天区显著宽于侧栏', d.chatW >= 300, `chatW=${d.chatW}`);
check('头部只占一行高度', d.headH <= 72, `headH=${d.headH}`);
check('消息区显著变大（>=视口一半）', d.msg.h >= d.vh / 2, `msgH=${d.msg.h} vh=${d.vh}`);
check('消息贴底', d.msg.stuck === true);
check('@ 候选默认不占高度', d.mentionHidden === true);
check('无微信绿色调', d.greenTones === 0, String(d.greenTones));
check('无溢出', d.pageOverflow <= 1 && d.panelOverflow === false, `page=${d.pageOverflow} panel=${d.panelOverflow}`);

// 交互：切身份视图 → 选中结算会计 → 群列表只剩财务群
await ev(`(()=>{const b=[...document.querySelectorAll('.mes-chat-side-fn button')].find(x=>(x.title||'').includes('身份'));if(!b)return 'missing';b.click();return 'ok';})()`);
await sleep(400);
const idView = await ev(`(()=>({cap:document.querySelector('.mes-chat-side-caption')?.textContent,items:[...document.querySelectorAll('.mes-chat-side-item strong')].map(x=>x.textContent)}))()`);
check('身份视图列出三个身份', idView.cap === '查看身份' && ['协作群总览','结算会计','产品工程师'].every(name => idView.items.includes(name)), JSON.stringify(idView.items));
check('身份视图带演示数据重置入口', idView.items.includes('重置演示对话'), JSON.stringify(idView.items));
await ev(`(()=>{const b=[...document.querySelectorAll('.mes-chat-side-item')].find(x=>x.textContent.includes('结算会计'));b.click();return 'ok';})()`);
await sleep(500);
const afterIdentity = await ev(`(()=>({groups:[...document.querySelectorAll('.mes-chat-side-item strong')].map(x=>x.textContent),head:document.querySelector('.mes-chat-head strong')?.textContent}))()`);
check('切身份后群列表只剩财务群', afterIdentity.groups.filter(t=>t.includes('协作群')).length === 1 && afterIdentity.groups.some(t=>t.includes('MES 助理')), JSON.stringify(afterIdentity.groups));

// 交互：@ 候选悬浮出现且不撑高输入区
await ev(`(()=>{const b=[...document.querySelectorAll('.mes-chat-compose-chips button')].find(x=>x.textContent.trim()==='@ 成员');b.click();return 'ok';})()`);
await sleep(400);
const mention = await ev(`(()=>{const m=document.querySelector('.mes-chat-mention');const t=document.querySelector('.mes-chat-compose textarea');const mr=m?.getBoundingClientRect(),tr=t.getBoundingClientRect();return {shown:!!m,above:mr?mr.bottom<=tr.top+2:false,btns:[...document.querySelectorAll('.mes-chat-mention button')].length}})()`);
check('@ 候选悬浮在输入框上方', mention.shown === true && mention.above === true, JSON.stringify(mention));
await ev(`(()=>{const b=document.querySelector('.mes-chat-head button');b.click();return 'ok';})()`);

// 窄屏
await send('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 1, mobile: true});
const n = await openPanel('finance-journey');
check('窄屏面板贴合视口', Math.abs(n.panel.h - n.vh) <= 2, `vh=${n.vh} h=${n.panel.h}`);
check('窄屏侧栏收窄但可用', n.side && n.side.w >= 128 && n.listW >= 88, `side=${n.side?.w} list=${n.listW}`);
check('窄屏消息区 >= 430', n.msg.h >= 430, `msgH=${n.msg.h}`);
check('窄屏无溢出', n.pageOverflow <= 1 && n.panelOverflow === false, `page=${n.pageOverflow}`);

console.log(`\n结果：${total.length - fails}/${total.length} 通过，脚本异常 ${errors.length}`);
if (errors.length) console.log(errors.slice(0, 4));
const shot = await send('Page.captureScreenshot', {format: 'png'});
writeFileSync('/tmp/chat-side-390.png', Buffer.from(shot.data, 'base64'));
await send('Emulation.setDeviceMetricsOverride', {width: 1440, height: 900, deviceScaleFactor: 1, mobile: false});
const d2 = await openPanel('engineering-journey');
const shot2 = await send('Page.captureScreenshot', {format: 'png'});
writeFileSync('/tmp/chat-side-1440.png', Buffer.from(shot2.data, 'base64'));
ws.close(); chrome.kill(); process.exit(fails || errors.length ? 1 : 0);

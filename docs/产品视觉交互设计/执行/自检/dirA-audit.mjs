import {spawn} from 'node:child_process';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9369;
const udd = mkdtempSync(join(tmpdir(), 'chrome-dira-'));
const chrome = spawn(CH, ['--headless=new', '--no-sandbox', '--disable-setuid-sandbox', '--disable-crash-reporter',
  '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${PORT}`, `--user-data-dir=${udd}`, '--window-size=1440,900', 'about:blank'], {stdio: 'ignore'});
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, id = 0; const pending = new Map(); const errors = [];
const send = (m, p = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, {res, rej}); ws.send(JSON.stringify({id: i, method: m, params: p})); });
const ev = async e => { const r = await send('Runtime.evaluate', {expression: e, returnByValue: true, awaitPromise: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 250)); return r.result?.value; };
(async () => {
  for (let i = 0; i < 60; i++) {
    try { const l = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); const p = l.find(t => t.type === 'page'); if (p?.webSocketDebuggerUrl) { ws = new WebSocket(p.webSocketDebuggerUrl); break; } } catch {}
    await sleep(250);
  }
  await new Promise(r => ws.addEventListener('open', r, {once: true}));
  ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { const {res, rej} = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result); }
    if (m.method === 'Runtime.exceptionThrown') errors.push(String(m.params?.exceptionDetails?.exception?.description || '').slice(0, 150)); });
  await send('Page.enable'); await send('Runtime.enable');

  let fails = 0; const total = [];
  const check = (n, ok, d = '') => { total.push(n); if (!ok) { fails++; console.log(`FAIL ${n} ${d}`); } else console.log(`PASS  ${n}${d ? '  ' + d : ''}`); };
  const input = v => ev(`(()=>{const t=document.getElementById('mes-chat-input');const s=Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype,'value').set;s.call(t,${JSON.stringify(v)});t.dispatchEvent(new Event('input',{bubbles:true}));return true})()`);
  const doSend = () => ev(`(()=>{const b=document.querySelector('.mes-chat-inline-send');if(b&&!b.disabled)b.click();return b?.disabled;})()`);
  const tail = () => ev(`(()=>{const list=[...document.querySelectorAll('.mes-chat-message')].map(m=>({who:m.classList.contains('is-own')?'me':'bot',text:(m.querySelector('.mes-chat-bubble p')?.textContent||'').slice(0,400),typing:!!m.querySelector('.mes-chat-typing'),files:[...m.querySelectorAll('.mes-chat-bubble-files .mes-chat-attachment-chip')].map(c=>c.textContent.trim().slice(0,44))}));return list.slice(-2);})()`);

  await send('Page.navigate', {url: `http://127.0.0.1:4178/?v=${Date.now()}#finance-journey`});
  await sleep(3000);
  await ev(`document.querySelector('.mes-chat-launch')?.click()`);
  await sleep(600);

  // S1 对账差异列表（文件产出）
  await input('@MES助理 帮我把11月和客户对账 差异列表出来');
  await doSend();
  await sleep(5800);
  let t1 = await tail();
  check('S1 对账差异·完整结论', t1.some(m => m.text.includes('差异 3 笔') && m.text.includes('252.72')), JSON.stringify(t1.map(m => m.text.slice(0, 30))));
  check('S1 文件产出', t1.some(m => m.files.some(f => f.includes('对账差异清单'))), JSON.stringify(t1.flatMap(m => m.files)));

  // S2 批次追溯（直答）
  await input('@MES助理 帮我追溯一下批次 FG-2026-031');
  await doSend();
  await sleep(5800);
  let t2 = await tail();
  check('S2 追溯·五段链完整', t2.some(m => m.text.includes('来料') && m.text.includes('签收') && m.text.includes('无断点')), t2.map(m => m.text.slice(0, 26)).join(' | '));

  // S3 敞口快照
  await input('@MES助理 给我一个铝价敞口快照');
  await doSend();
  await sleep(5800);
  let t3 = await tail();
  check('S3 敞口·数字完整', t3.some(m => m.text.includes('46 吨') && m.text.includes('+3 吨')), t3.map(m => m.text.slice(0, 26)).join(' | '));

  // S4 原有预设（退款）不被小微功能劫持
  await input('@MES助理 退款了吗？');
  await doSend();
  await sleep(5800);
  let t4 = await tail();
  check('S4 原预设退款仍正常', t4.some(m => m.text.includes('退款') && (m.text.includes('TK-2026-051') || m.text.includes('已退款'))), t4.map(m => m.text.slice(0, 26)).join(' | '));

  console.log(`\n结果：${total.length - fails}/${total.length}，异常 ${errors.length}`);
  if (errors.length) console.log(errors.slice(0, 3));
  ws.close(); chrome.kill(); process.exit(fails || errors.length ? 1 : 0);
})();

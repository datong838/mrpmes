import {spawn} from 'node:child_process';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9357;
const udd = mkdtempSync(join(tmpdir(), 'chrome-staged-'));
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

  await send('Page.navigate', {url: `http://127.0.0.1:4178/?v=${Date.now()}#engineering-journey`});
  await sleep(2800);
  await ev(`document.querySelector('.mes-chat-launch')?.click()`);
  await sleep(700);

  let fails = 0; const total = [];
  const check = (n, ok, d = '') => { total.push(n); if (!ok) { fails++; console.log(`FAIL ${n} ${d}`); } else console.log(`PASS  ${n}${d ? '  ' + d : ''}`); };
  const input = v => ev(`(()=>{
    const t=document.getElementById('mes-chat-input');
    const setter=Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype,'value').set;
    setter.call(t,${JSON.stringify(v)});
    t.dispatchEvent(new Event('input',{bubbles:true}));
    return true;})()`);
  const doSend = () => ev(`(()=>{const b=document.querySelector('.mes-chat-inline-send');if(b&&!b.disabled)b.click();return b?.disabled;})()`);
  const tail = () => ev(`(()=>{
    const list=[...document.querySelectorAll('.mes-chat-message')].map(m=>({
      who:m.classList.contains('is-own')?'me':'bot',
      text:(m.querySelector('.mes-chat-bubble p')?.textContent||'').slice(0,60),
      typing:!!m.querySelector('.mes-chat-typing'),
      files:[...m.querySelectorAll('.mes-chat-bubble-files .mes-chat-attachment-chip')].map(c=>c.textContent.trim().slice(0,40)),
      folder:m.querySelector('.mes-chat-result-folder span')?.textContent||null,
      taskcard:!!m.querySelector('.mes-chat-taskcard')}));
    return list.slice(-3);})()`);

  // ===== 场景1：预设问题（工程群 图纸任务）→ M1 → 2s 调研 → 3s 任务卡结果
  await input('@MES助理 帮我办理图纸升版');
  await doSend();
  await sleep(600);
  const afterSend = await tail();
  check('S1 M1 立即承接', afterSend.some(m => m.who === 'bot' && m.text.startsWith('收到')), JSON.stringify(afterSend.map(m => m.text.slice(0, 18))));
  await sleep(1200);
  const mid = await tail();
  check('S1 2s 内尚在调研（未出结果）', !mid.some(m => m.taskcard), JSON.stringify(mid.map(m => m.text.slice(0, 20))));
  await sleep(1300);
  const researching = await tail();
  check('S1 调研指示出现（打字态）', researching.some(m => m.typing), JSON.stringify(researching.map(m => m.text.slice(0, 20))));
  await sleep(3200);
  const done = await tail();
  check('S1 任务卡结果产出', done.some(m => m.taskcard && !m.typing), JSON.stringify(done.map(m => m.text.slice(0, 20))));

  // ===== 场景2：非预设问题 → M1 → 2s 反问 → 随答 → 3s 结果（工程群=文件产出）
  await input('@MES助理 这个产品的表面处理怎么做');
  await doSend();
  await sleep(2600);
  const asked = await tail();
  check('S2 反问出现', asked.some(m => m.who === 'bot' && m.text.includes('确认一下')), JSON.stringify(asked.map(m => m.text.slice(0, 24))));
  await input('就按阳极氧化来');
  await doSend();
  await sleep(3400);
  const answered = await tail();
  check('S2 随答后 3s 出结果（含文件产出）', answered.some(m => m.who === 'bot' && m.files.length > 0), JSON.stringify(answered.map(m => ({t: m.text.slice(0, 22), f: m.files}))));

  // ===== 场景3：预设 仓储群目录产出（需切群并到 warehouse-journey 页）
  await ev(`(()=>{const b=[...document.querySelectorAll('.mes-chat-side-item')].find(x=>x.textContent.includes('仓储协作群'));if(b)b.click();return 'ok';})()`);
  await send('Page.navigate', {url: `http://127.0.0.1:4178/?v=${Date.now()}#warehouse-journey`});
  await sleep(2600);
  await ev(`document.querySelector('.mes-chat-launch')?.click()`);
  await sleep(500);
  await input('@MES助理 发货和运输情况怎么样');
  await doSend();
  await sleep(5600);
  const wh = await tail();
  check('S3 目录形态产出', wh.some(m => m.who === 'bot' && m.folder && m.folder.includes('FG-2026-031')), JSON.stringify(wh.map(m => ({t: m.text.slice(0, 20), fo: m.folder}))));

  console.log(`\n结果：${total.length - fails}/${total.length}，异常 ${errors.length}`);
  if (errors.length) console.log(errors.slice(0, 3));
  ws.close(); chrome.kill(); process.exit(fails || errors.length ? 1 : 0);
})();

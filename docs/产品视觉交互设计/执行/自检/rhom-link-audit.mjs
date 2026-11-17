import {spawn} from 'node:child_process';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9363;
const udd = mkdtempSync(join(tmpdir(), 'chrome-rhom-'));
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

  await send('Page.navigate', {url: `http://127.0.0.1:4178/?v=${Date.now()}#workbench`});
  await sleep(3200);
  for (let i = 0; i < 12; i++) { if (await ev(`!!document.querySelector('.rhom-ai')`) ) break; await sleep(350); }
  const summary = await ev(`document.querySelector('.rhom-ai summary')?.textContent||''`);
  check('AI 核对块标题干净', summary.includes('AI 辅助核对') && !summary.includes('示意'), summary);
  await ev(`(()=>{const s=document.querySelector('.rhom-ai summary');if(s)s.click();return 'ok';})()`);
  await sleep(400);
  const sample = await ev(`(()=>{const s=[...document.querySelectorAll('.rhom-ai details summary')].find(x=>x.textContent.includes('核对记录'));if(s){s.click();return 'opened';}return 'missing';})()`);
  await sleep(300);
  check('核对记录可展开', sample === 'opened', sample);
  const status = await ev(`[...document.querySelectorAll('.rhom-ai .ai-review-line>span, .rhom-ai .ai-review-line b')].map(x=>x.textContent.trim()).join('|')`);
  check('结构化含 AI 已生成状态', status.includes('AI 已生成'), status.slice(0, 60));
  // 点「交责任岗核对」
  const clicked = await ev(`(()=>{const b=[...document.querySelectorAll('.ai-review-decide .is-handoff')].find(x=>/转交/.test(x.textContent));if(b){b.click();return 'ok';}return 'missing';})()`);
  await sleep(1000);
  check('交办按钮存在', clicked === 'ok', clicked);
  const chat = await ev(`(()=>{
    const panel=document.querySelector('.mes-chat-panel');
    if(!panel) return {open:false};
    const review=document.querySelector('.mes-chat-aireview');
    return {open:true,
      group:document.querySelector('.mes-chat-head strong')?.textContent,
      hasReview:!!review,
      title:review?.querySelector('header strong')?.textContent,
      cols:review?[...review.querySelectorAll('.ai-review-line>span')].map(x=>x.textContent):[],
      choice:document.querySelector('.ai-review-decide small')?.textContent};
  })()`);
  check('协同对话自动打开并切到生产群', chat.open && chat.group && chat.group.includes('生产'), String(chat.group));
  check('群里生成 AI 核对任务（结构化）', chat.hasReview && chat.cols.join(',') === '单据原文,处理状态', JSON.stringify({t: chat.title, c: chat.cols}));
  check('页面选择状态回显（写明交办到哪个群）', /(协作群|协同对话)/.test(chat.choice||''), String(chat.choice));

  // 14 个新挂载工作区抽查两个
  for (const [route, marker] of [['period-close', '期间结账页'], ['master-imports', '主数据导入页']]) {
    await send('Page.navigate', {url: `http://127.0.0.1:4178/?v=${Date.now()}#${route}`});
    await sleep(3000);
    await ev(`(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.includes('恢复设计资料查阅条件'));if(b)b.click();return 'ok';})()`);
    await sleep(700);
    const has = await ev(`!!document.querySelector('.ai-review-task')`);
    check(`${marker} 含联动选择件`, has === true, route);
  }

  console.log(`\n结果：${total.length - fails}/${total.length}，异常 ${errors.length}`);
  if (errors.length) console.log(errors.slice(0, 3));
  ws.close(); chrome.kill(); process.exit(fails || errors.length ? 1 : 0);
})();

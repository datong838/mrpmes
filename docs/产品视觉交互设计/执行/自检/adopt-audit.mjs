import {spawn} from 'node:child_process';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9371;
const udd = mkdtempSync(join(tmpdir(), 'chrome-adopt-'));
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
  ws.addEventListener('message', e => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { const {res, rej} = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result); }
    if (m.method === 'Runtime.exceptionThrown') errors.push(String(m.params?.exceptionDetails?.exception?.description || '').slice(0, 150));
  });
  await send('Page.enable'); await send('Runtime.enable');
  await send('Log.enable');

  let fails = 0; const total = [];
  const check = (n, ok, d = '') => { total.push(n); if (!ok) { fails++; console.log(`FAIL ${n} ${d}`); } else console.log(`PASS  ${n}${d ? '  ' + d : ''}`); };

  await send('Page.navigate', {url: `http://127.0.0.1:4178/?v=${Date.now()}#workbench`});
  await sleep(3200);
  for (let i = 0; i < 12; i++) { if (await ev(`!!document.querySelector('.rhom-ai')`)) break; await sleep(350); }
  await ev(`(()=>{const s=document.querySelector('.rhom-ai summary');if(s)s.click();return 'ok';})()`);
  await sleep(400);
  await ev(`(()=>{const s=[...document.querySelectorAll('.rhom-ai details summary')].find(x=>x.textContent.includes('核对记录'));if(s)s.click();return 'ok';})()`);
  await sleep(350);

  // 卡存在与初始状态
  const card = await ev(`(()=>{
    const c=document.querySelector('.rhom-ai .ai-review-task');
    if(!c) return {missing:true};
    return {
      title:c.querySelector('header strong')?.textContent||'',
      role:c.querySelector('header small')?.textContent||'',
      state:c.querySelector('.ai-review-line.is-state b')?.textContent||'',
      src:c.querySelector('.ai-review-line:not(.is-state)')?.textContent||'',
      buttons:[...c.querySelectorAll('.ai-review-decide button')].map(b=>b.textContent.trim()),
      heads:!!c.querySelector('.ai-sug-head'), points:c.querySelectorAll('.ai-sug-list li').length,
      advice:!!c.querySelector('.ai-sug-advice')
    };
  })()`);
  check('岗位卡渲染为共享任务卡', !card.missing && card.title.includes('AI 核对任务'), JSON.stringify(card).slice(0, 90));
  check('初始状态为待责任岗采纳', card.state === 'AI 已生成 · 待责任岗采纳', card.state);
  check('采纳/退回两个动作可点', card.buttons.includes('采纳并回写') && card.buttons.includes('退回修改'), JSON.stringify(card.buttons));
  check('结构化三层仍在（结论+要点+建议）', card.heads && card.points >= 2 && card.advice, `points=${card.points}`);

  // 采纳
  await ev(`(()=>{const b=[...document.querySelectorAll('.rhom-ai .ai-review-decide button')].find(x=>x.textContent.trim()==='采纳并回写');b.click();return 'ok';})()`);
  await sleep(400);
  const adopted = await ev(`(()=>{
    const c=document.querySelector('.rhom-ai .ai-review-task');
    return {state:c.querySelector('.ai-review-line.is-state b')?.textContent||'',
      gone:!c.querySelector('.ai-review-decide'),
      undo:c.querySelector('.ai-review-undo')?.textContent||'',
      cls:c.querySelector('.ai-review-line.is-state')?.className||''};
  })()`);
  check('采纳后状态写明采纳人/时刻/回写', /^已采纳 · 计划员 · \d{2}\/\d{2} \d{2}:\d{2} · 已回写业务记录$/.test(adopted.state), adopted.state);
  check('采纳后动作区收起并留撤销入口', adopted.gone && adopted.undo.includes('撤销'), adopted.undo);
  check('采纳后状态行不再用待办语义', !adopted.state.includes('待责任岗采纳'), adopted.state);

  // 撤销回退
  await ev(`(()=>{const b=document.querySelector('.rhom-ai .ai-review-undo');if(b)b.click();return 'ok';})()`);
  await sleep(350);
  const undone = await ev(`(()=>{const c=document.querySelector('.rhom-ai .ai-review-task');return {state:c.querySelector('.ai-review-line.is-state b')?.textContent||'',buttons:[...c.querySelectorAll('.ai-review-decide button')].map(b=>b.textContent.trim())};})()`);
  check('撤销可回到待采纳', undone.state === 'AI 已生成 · 待责任岗采纳' && undone.buttons.includes('采纳并回写'), undone.state);

  // 退回
  await ev(`(()=>{const b=[...document.querySelectorAll('.rhom-ai .ai-review-decide button')].find(x=>x.textContent.trim()==='退回修改');b.click();return 'ok';})()`);
  await sleep(350);
  const rejected = await ev(`document.querySelector('.rhom-ai .ai-review-line.is-state b')?.textContent||''`);
  check('退回后状态写明待补资料', rejected.includes('已退回修改') && rejected.includes('待补资料后重核'), rejected);

  // 退回后先撤销，回到可决策状态再交办
  await ev(`(()=>{const b=document.querySelector('.rhom-ai .ai-review-undo');if(b)b.click();return 'ok';})()`);
  await sleep(350);
  // 交办 → 协同对话任务卡 → 在群里采纳
  const handoff = await ev(`(()=>{const b=[...document.querySelectorAll('.ai-review-decide .is-handoff')].find(x=>/转交/.test(x.textContent));if(!b)return 'missing';b.click();return 'ok';})()`);
  await sleep(1200);
  const chat = await ev(`(()=>{
    const card=document.querySelector('.mes-chat-panel .mes-chat-aireview');
    if(!card) return {missing:true, open:!!document.querySelector('.mes-chat-panel')};
    return {open:true, title:card.querySelector('header strong')?.textContent||'',
      state:card.querySelector('.ai-review-line.is-state b')?.textContent||'',
      buttons:[...card.querySelectorAll('.ai-review-decide button')].map(b=>b.textContent.trim()),
      points:card.querySelectorAll('.ai-sug-list li').length};
  })()`);
  check('交办后在协同对话生成同款任务卡', !chat.missing && chat.title.includes('AI 核对任务'), JSON.stringify(chat).slice(0, 90));
  check('群里也有采纳/退回动作', Array.isArray(chat.buttons) && chat.buttons.includes('采纳并回写'), JSON.stringify(chat.buttons));
  const chatAdopt = await ev(`(()=>{const b=document.querySelector('.mes-chat-panel .mes-chat-aireview .ai-review-decide .is-adopt');if(!b)return 'missing';b.click();return 'ok';})()`);
  await sleep(400);
  const chatState = await ev(`document.querySelector('.mes-chat-panel .mes-chat-aireview .ai-review-line.is-state b')?.textContent||''`);
  check('群里采纳后状态同步回写', chatAdopt === 'ok' && chatState.startsWith('已采纳 ·'), chatState);

  // 窄屏：按钮不溢出、可点
  await send('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 1, mobile: true});
  await sleep(900);
  const narrow = await ev(`(()=>{
    const c=document.querySelector('.mes-chat-panel .mes-chat-aireview');
    const overflow=document.documentElement.scrollWidth-window.innerWidth;
    const btn=c?.querySelector('.ai-review-undo');
    return {overflow, w:c?Math.round(c.getBoundingClientRect().width):0, undo:btn?Math.round(btn.getBoundingClientRect().width):0,
      chatOverflow:(()=>{const m=document.querySelector('.mes-chat-messages');return m?m.scrollWidth-m.clientWidth:0})()};
  })()`);
  check('390 下任务卡不撑破面板', narrow.w > 0 && narrow.w <= 390 && narrow.chatOverflow <= 1, JSON.stringify(narrow));
  await send('Emulation.clearDeviceMetricsOverride');

  check('无脚本异常', errors.length === 0, errors.slice(0, 2).join(' | '));
  console.log(`\n结果 ${total.length - fails}/${total.length} 通过${fails ? ' ｜失败 ' + fails : ''}`);
  ws.close(); chrome.kill(); process.exit(fails ? 1 : 0);
})();

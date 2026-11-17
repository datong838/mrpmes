import {spawn} from 'node:child_process';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9368;
const udd = mkdtempSync(join(tmpdir(), 'chrome-dirb-'));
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
  for (let i = 0; i < 12; i++) { if (await ev(`!!document.querySelector('.ai-role-review')`)) break; await sleep(350); }

  // 1) 提示词多行可编辑且预填具体指令（计划员 ROLE-06 默认）
  const prompt = await ev(`document.querySelector('.ai-review-prompt')?.value||''`);
  check('提示词预填计划员具体指令', prompt.includes('XS-2026-018') && prompt.includes('8 吨') && prompt.length > 40, prompt.slice(0, 50));
  const editable = await ev(`(()=>{const t=document.querySelector('.ai-review-prompt');if(!t)return false;const s=Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype,'value').set;s.call(t,t.value+' 追加核对模具窗口。');t.dispatchEvent(new Event('input',{bubbles:true}));return t.value.includes('追加核对')})()`);
  check('提示词可编辑', editable === true);

  // 2) 执行核对 → 打字态 → 完整回答
  await ev(`document.querySelector('.ai-review-run')?.click()`);
  const busy = await ev(`document.querySelector('.ai-review-run')?.textContent||''`);
  check('执行核对进入 AI 核对中', busy.includes('核对中'), busy);
  await sleep(1800);
  const result = await ev(`({
    answer:[document.querySelector('.ai-sug-head')?.textContent||'',...[...document.querySelectorAll('.ai-sug-list li')].map(x=>x.textContent),document.querySelector('.ai-sug-advice')?.textContent||''].join(' | '),
    summary:document.querySelector('.ai-review-result summary')?.textContent||'',
    dts:[...document.querySelectorAll('.ai-review-task .ai-review-line>span')].map(x=>x.textContent),
    sugg:document.querySelector('.ai-sug-list li')?.textContent||''
  })`);
  check('生成完整回答（含单号/数字/下一步）', result.answer.length > 80 && (/\d/.test(result.answer)), result.answer.slice(0, 60));
  check('结构化分层齐全（结论/要点/建议）', result.dts.join(',') === '单据原文,处理状态' && !!result.answer, result.dts.join(',') + ' | ' + String(result.answer).slice(0, 40));
  check('核对建议为具体内容（非空话）', result.sugg.length > 12 && !result.sugg.includes('尚未') && !result.sugg.includes('先核岗位职责'), result.sugg.slice(0, 44));

  // 3) 换岗位（销售业务员）剧本切换
  await ev(`(()=>{const sel=document.querySelector('select[aria-label="岗位视图"]');const s=Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype,'value').set;s.call(sel,'ROLE-01');sel.dispatchEvent(new Event('change',{bubbles:true}));return 'ok'})()`);
  await sleep(900);
  const p2 = await ev(`document.querySelector('.ai-review-prompt')?.value||''`);
  check('切岗位后剧本切换（销售业务员）', p2.includes('XS-2026-018') && p2.includes('报价') && !p2.includes('台班'), p2.slice(0, 46));

  // 4) 交办联动仍通
  await ev(`document.querySelector('.ai-review-run')?.click()`);
  await sleep(1800);
  await ev(`(()=>{const b=[...document.querySelectorAll('.ai-review-decide .is-handoff')].find(x=>/转交/.test(x.textContent));if(b)b.click();return 'ok'})()`);
  await sleep(900);
  const chat = await ev(`({open:!!document.querySelector('.mes-chat-panel'),review:!!document.querySelector('.mes-chat-aireview'),sug:document.querySelector('.mes-chat-aireview .ai-sug-list li')?.textContent||''})`);
  check('交办后群里核对任务含具体建议', chat.open && chat.review && chat.sug.length > 8 && !chat.sug.includes('尚未'), chat.sug.slice(0, 46));

  // 5) 客户需求页的 AI 助手必须可编辑、可执行（原来只有死文本，客户指出「不算交互稿」）
  await send('Page.navigate', {url: `http://127.0.0.1:4178/?v=${Date.now()}#customer-demand`});
  await sleep(3000);
  await ev(`(()=>{const d=document.querySelector('.cdemand-ai');if(d)d.open=true;return 'ok'})()`);
  await sleep(600);
  const aiPromptBox = await ev(`(()=>{const t=document.querySelector('.cdemand-ai .ai-review-prompt');return {has:!!t,value:t?t.value.slice(0,24):'',run:!!document.querySelector('.cdemand-ai .ai-review-run')};})()`);
  check('客户需求 AI 助手提示词可编辑', aiPromptBox.has && aiPromptBox.run && aiPromptBox.value.length > 8, JSON.stringify(aiPromptBox));
  await ev(`document.querySelector('.cdemand-ai .ai-review-run')?.click()`);
  await sleep(1800);
  const aiRes = await ev(`(()=>{const r=document.querySelector('.cdemand-ai-result');return r?r.innerText.replace(/\\n/g,' '):'';})()`);
  check('执行核对后出结构化结果并标示例', /①/.test(aiRes) && /②/.test(aiRes) && /建议/.test(aiRes) && /示例/.test(aiRes), aiRes.slice(0, 90));

  console.log(`\n结果：${total.length - fails}/${total.length}，异常 ${errors.length}`);
  if (errors.length) console.log(errors.slice(0, 3));
  ws.close(); chrome.kill(); process.exit(fails || errors.length ? 1 : 0);
})();

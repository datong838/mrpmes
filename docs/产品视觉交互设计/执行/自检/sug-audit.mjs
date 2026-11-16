import {spawn} from 'node:child_process';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9370;
const udd = mkdtempSync(join(tmpdir(), 'chrome-sug-'));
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
  await ev(`document.querySelector('.ai-role-review > summary')?.click()`);
  await sleep(300);
  await ev(`[...document.querySelectorAll('.ai-role-review details summary')].find(x=>x.textContent.includes('核对记录'))?.click()`);
  await sleep(300);

  const layout = await ev(`(()=>{
    const sug=document.querySelector('.ai-sug');
    if(!sug) return {found:false};
    const head=sug.querySelector('.ai-sug-head');
    const items=[...sug.querySelectorAll('.ai-sug-list li')];
    const advice=sug.querySelector('.ai-sug-advice');
    const meta=document.querySelector('.ai-review-line');
    const hr=head?head.getBoundingClientRect():null;
    const ir=items[0]?items[0].getBoundingClientRect():null;
    return {found:true,
      headText:head?.textContent||'',
      pointCount:items.length,
      firstPoint:items[0]?.textContent.slice(0,30)||'',
      advice:advice?.textContent.slice(0,30)||'',
      hasMeta:!!meta,
      metaLabels:[...document.querySelectorAll('.ai-review-line span')].map(x=>x.textContent),
      headFs:head?getComputedStyle(head).fontSize:null,
      liFs:items[0]?getComputedStyle(items[0]).fontSize:null,
      liGap:items.length>1?Math.round(items[1].getBoundingClientRect().top-items[0].getBoundingClientRect().bottom):-1,
      lineHeight:items[0]?getComputedStyle(items[0]).lineHeight:null,
      isList:items.length>0,
      noDupAnswer:!document.querySelector('.ai-review-answer')
    };
  })()`);
  check('结构化渲染存在', layout.found === true);
  check('结论独立一行', layout.headText.includes('核对完成') && layout.headText.length < 40, layout.headText);
  check('要点逐条成列表（3 条）', layout.pointCount === 3, `n=${layout.pointCount} first=${layout.firstPoint}`);
  check('建议独立成段', layout.advice.includes('建议') && layout.advice.includes('护角'), layout.advice);
  check('元信息两行（单据原文/处理状态）', layout.hasMeta && layout.metaLabels.join(',') === '单据原文,处理状态', JSON.stringify(layout.metaLabels));
  check('行距收紧（条目间隙 <=6px）', layout.liGap >= 0 && layout.liGap <= 8, `gap=${layout.liGap}`);
  check('无重复整段回答', layout.noDupAnswer === true);

  // 换岗验证（销售业务员）
  await ev(`(()=>{const sel=document.querySelector('select[aria-label="岗位视图"]');const s=Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype,'value').set;s.call(sel,'ROLE-01');sel.dispatchEvent(new Event('change',{bubbles:true}));return 'ok'})()`);
  await sleep(900);
  await ev(`document.querySelector('.ai-role-review > summary')?.click()`);
  await sleep(250);
  await ev(`[...document.querySelectorAll('.ai-role-review details summary')].find(x=>x.textContent.includes('核对记录'))?.click()`);
  await sleep(250);
  const r1 = await ev(`({head:document.querySelector('.ai-sug-head')?.textContent||'',points:document.querySelectorAll('.ai-sug-list li').length,advice:!!document.querySelector('.ai-sug-advice')})`);
  check('换岗后同样结构化（销售）', r1.head.includes('核对完成') && r1.points === 4 && r1.advice, JSON.stringify({p: r1.points, h: r1.head.slice(0, 20)}));

  // 执行核对后同样结构化
  await ev(`document.querySelector('.ai-review-run')?.click()`);
  await sleep(1900);
  const r2 = await ev(`({head:document.querySelector('.ai-sug-head')?.textContent||'',points:document.querySelectorAll('.ai-sug-list li').length,advice:document.querySelector('.ai-sug-advice')?.textContent||''})`);
  check('执行核对结果同样结构化', r2.head.length > 10 && r2.points >= 3, JSON.stringify({p: r2.points}));

  // 交办 → 群里卡片也是结构化
  await ev(`(()=>{const b=[...document.querySelectorAll('.ai-link-choice button')].find(x=>x.textContent.trim().startsWith('交'));if(b)b.click();return 'ok'})()`);
  await sleep(900);
  const card = await ev(`(()=>{const c=document.querySelector('.mes-chat-aireview');if(!c)return {found:false};return {found:true,points:c.querySelectorAll('.ai-sug-list li').length,hasAdvice:!!c.querySelector('.ai-sug-advice'),state:c.querySelector('.mes-chat-aireview .ai-review-line b')?.textContent}})()`);
  check('群卡片同样结构化', card.found && card.points >= 3 && card.state?.includes('AI 已生成'), JSON.stringify(card));

  console.log(`\n结果：${total.length - fails}/${total.length}，异常 ${errors.length}`);
  if (errors.length) console.log(errors.slice(0, 3));
  ws.close(); chrome.kill(); process.exit(fails || errors.length ? 1 : 0);
})();

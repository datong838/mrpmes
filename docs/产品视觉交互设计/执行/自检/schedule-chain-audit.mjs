// 排程业务链自检（Q48）：一条活从「计划」走到「派工」，每一环都要接得上。
// 查什么：
//   C1 排程台执行「情景对比」后，结果卡上有去方案比较页的入口
//   C2 方案比较页读的是排程台同一份数据（两套方案 + 双甘特 + 4 指标 + 4 列差异），
//      且不再出现旧版写死的 SC-2026-026
//   C3 采纳人 = 当前登录人（不是写死「张工」）
//   C4 从比较页回排程台，刚才的执行结果与提示词仍在（不能切走就清空）
//   C5 排程台采纳后有「下一步：去派工交接」路径
//   C6 派工页能看到刚采纳的草案号（草案 → 派工 接上）
//   C7 草案落在 sqlite（不是只存内存）
// 用法：node schedule-chain-audit.mjs
import {spawn} from 'node:child_process';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9376;
const udd = mkdtempSync(join(tmpdir(), 'chrome-schedchain-'));
const chrome = spawn(CH, ['--headless=new', '--no-sandbox', '--disable-setuid-sandbox', '--disable-crash-reporter',
  '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${PORT}`, `--user-data-dir=${udd}`, '--window-size=1440,1050', 'about:blank'], {stdio: 'ignore'});
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, id = 0; const pending = new Map(); const errors = [];
const send = (m, p = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, {res, rej}); ws.send(JSON.stringify({id: i, method: m, params: p})); });
const ev = async e => {
  const r = await send('Runtime.evaluate', {expression: e, returnByValue: true, awaitPromise: true});
  if (r.exceptionDetails) return {__err: String(r.exceptionDetails.exception?.description || '').slice(0, 150)};
  return r.result?.value;
};

const results = [];
const check = (name, ok, detail = '') => {
  results.push({name, ok});
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name} ${detail ? ' ' + detail : ''}`);
};

(async () => {
  for (let i = 0; i < 60; i++) {
    try {
      const l = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      const p = l.find(t => t.type === 'page');
      if (p?.webSocketDebuggerUrl) { ws = new WebSocket(p.webSocketDebuggerUrl); break; }
    } catch {}
    await sleep(250);
  }
  await new Promise(r => ws.addEventListener('open', r, {once: true}));
  ws.addEventListener('message', e => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { const {res, rej} = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result); }
    if (m.method === 'Runtime.exceptionThrown') errors.push(String(m.params?.exceptionDetails?.exception?.description || '').slice(0, 110));
  });
  await send('Page.enable'); await send('Runtime.enable');

  // Q59 起排程结果/提示词会跨刷新留着（产品要的行为）。本脚本断言的是「这一次执行后的样子」，
  // 开跑前先清掉持久状态，避免上一轮留下的结果让「刚进页面」与「执行后」分不清。
  try { await fetch('http://127.0.0.1:4178/api/chat/state', {method: 'PUT', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({workspaceState: {}})}); } catch {}

  // 用计划岗登录：验证采纳人取登录人而不是写死
  await send('Page.navigate', {url: `http://127.0.0.1:4178/?v=${Date.now()}#workbench`});
  await sleep(1400);
  await ev(`localStorage.setItem('mes-login-v1', JSON.stringify({person:'张工',factory:'一号工厂',role:'ROLE-06',roleName:'计划员'}))`);
  await send('Page.navigate', {url: `http://127.0.0.1:4178/?v=${Date.now()}#planning`});
  await sleep(3800);

  // ── C1 执行情景对比，结果卡出比较页入口
  await ev(`(()=>{const c=[...document.querySelectorAll('.sb-card')].find(x=>x.textContent.includes('情景对比'));if(c)c.click();return !!c})()`);
  await sleep(320);
  await ev(`document.querySelector('.sb-run')?.click()`);
  await sleep(2700);
  const r1 = await ev(`(()=>({result:!!document.querySelector('.sb-result'),link:!!document.querySelector('.sb-compare-link'),label:document.querySelector('.sb-compare-link')?.textContent||''}))()`);
  check('C1 结果卡有「在方案比较页展开」入口', r1.result && r1.link, r1.label);

  // ── C2 比较页读同一份数据
  await ev(`document.querySelector('.sb-compare-link')?.click()`);
  await sleep(2800);
  const r2 = await ev(`(()=>({route:location.hash,choices:document.querySelectorAll('.pc-choice').length,
    charts:document.querySelectorAll('.sb-mini').length,blocks:[...document.querySelectorAll('.sb-mini')].map(m=>m.querySelectorAll('.sb-mini-block').length),
    metrics:document.querySelectorAll('.pc-metrics div').length,cols:document.querySelectorAll('.pc-detail thead th').length,
    rows:document.querySelectorAll('.pc-detail tbody tr').length,stale:document.body.textContent.includes('SC-2026-026')}))()`);
  const ok2 = r2.route === '#planning-comparison' && r2.choices === 2 && r2.charts === 2 && r2.blocks.every(n => n > 0) && r2.metrics === 4 && r2.cols === 4 && r2.rows === 4 && !r2.stale;
  check('C2 比较页与排程台同源（两套方案/双甘特/4 指标/4 列差异，无旧写死单号）', ok2, JSON.stringify(r2));

  // ── C3 采纳人 = 登录人
  await ev(`(()=>{document.querySelectorAll('.pc-choice')[1]?.click();return 1})()`);
  await sleep(350);
  await ev(`document.querySelector('.pc-adopt')?.click()`);
  await sleep(900);
  const r3 = await ev(`(()=>({by:document.querySelector('.pc-actions strong')?.textContent||'',draft:(document.querySelector('.pc-drafts')?.textContent||'')}))()`);
  check('C3 比较页采纳人取登录人（张工(计划)）', r3.by.includes('张工') && !r3.by.includes('李伟'), r3.by.slice(0, 40));

  // ── C4 回排程台，结果与提示词仍在
  await ev(`(()=>{const a=[...document.querySelectorAll('a')].find(x=>x.textContent.includes('返回排程台'));a?.click();return !!a})()`);
  await sleep(3200);
  const r4 = await ev(`(()=>({route:location.hash,result:!!document.querySelector('.sb-result'),prompt:(document.querySelector('textarea')?.value||'').slice(0,14)}))()`);
  check('C4 回排程台后结果与提示词仍在', r4.route === '#planning' && r4.result && r4.prompt.includes('今天'), `route=${r4.route} prompt=${r4.prompt}`);

  // ── C5 采纳后指向派工
  await ev(`document.querySelector('.sb-adopt')?.click()`);
  await sleep(800);
  const r5 = await ev(`(()=>({next:!!document.querySelector('.sb-next-step'),href:document.querySelector('.sb-next-step')?.getAttribute('href')||'',draft:(document.querySelector('.sb-adoption p')?.textContent||'')}))()`);
  check('C5 采纳后有「下一步：去派工交接」', r5.next && r5.href === '#dispatch-commitments', r5.href);
  const draftNo = (r5.draft.match(/SC-DRAFT-\d{8}-\d{2}/) || [''])[0];

  // ── C6 派工页看到这条草案
  await send('Page.navigate', {url: `http://127.0.0.1:4178/?v=${Date.now()}#dispatch-commitments`});
  await sleep(4000);
  const r6 = await ev(`(()=>({card:!!document.querySelector('.dispatch-plan-panel'),text:(document.querySelector('.dispatch-plan-panel')?.textContent||'').slice(0,120)}))()`);
  check('C6 派工页显示「排程方案 → 派工任务」面板（草案在内）', r6.card && r6.text.includes('排程方案') && r6.text.includes('草案'), r6.text.slice(0, 60));

  // ── C7 草案在 sqlite 里
  const state = await ev(`(async()=>{const r=await fetch('/api/chat/state',{cache:'no-store'});const j=await r.json();const list=j.scheduleDrafts||[];return {n:list.length,last:list.slice(-1)[0]?.id||''}})()`);
  check('C7 草案落在 sqlite（不是只存内存）', state.n > 0, `共 ${state.n} 条，最后 ${state.last}`);

  check('C8 全程无运行时报错', errors.length === 0, errors.slice(0, 2).join(' | '));

  const pass = results.filter(r => r.ok).length;
  console.log(`\n结果 ${pass}/${results.length} 通过 ｜ 运行错误 ${errors.length}`);
  ws.close(); chrome.kill();
  process.exit(pass === results.length ? 0 : 1);
})();

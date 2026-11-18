// 方案状态链自检（Q49）：同一条排程方案从草案走到派工任务。
// 查什么：
//   P0 面板默认两条样例：一条「已通过」、一条「草案」
//   P1 草案只能提交评审，不能直接生成派工任务
//   P2 提交评审 → 评审中，出现「评审通过」「退回草案」
//   P3 退回草案 → 回到草案态（可再次提交）
//   P4 评审通过 → 已通过，出现「生成派工任务」
//   P5 生成派工任务 → 已派工 + 3 条 PT 任务 + 事件 4 条
//   P6 已通过的样例（SC-20261117-01）可直接生成派工任务
//   P7 刷新后状态与任务仍在（落盘，不是只存内存）
// 用法：node plan-flow-audit.mjs
import {spawn} from 'node:child_process';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9378;
const udd = mkdtempSync(join(tmpdir(), 'chrome-planflow-'));
const chrome = spawn(CH, ['--headless=new', '--no-sandbox', '--disable-setuid-sandbox', '--disable-crash-reporter',
  '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${PORT}`, `--user-data-dir=${udd}`, '--window-size=1440,1100', 'about:blank'], {stdio: 'ignore'});
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, id = 0; const pending = new Map(); const errors = [];
const send = (m, p = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, {res, rej}); ws.send(JSON.stringify({id: i, method: m, params: p})); });
const ev = async e => {
  const r = await send('Runtime.evaluate', {expression: e, returnByValue: true, awaitPromise: true});
  if (r.exceptionDetails) return {__err: String(r.exceptionDetails.exception?.description || '').slice(0, 150)};
  return r.result?.value;
};
const results = [];
const check = (name, ok, detail = '') => { results.push({name, ok}); console.log(`${ok ? 'PASS' : 'FAIL'} ${name} ${detail ? ' ' + detail : ''}`); };

// 取某条方案的 DOM 摘要
const planOf = id => ev(`(()=>{const li=[...document.querySelectorAll('.dispatch-plan')].find(x=>x.textContent.includes('${id}'));if(!li)return null;return {badge:li.querySelector('.dispatch-plan-badge')?.textContent||'',buttons:[...li.querySelectorAll('.dispatch-plan-actions button')].map(b=>b.textContent.trim()),done:li.querySelector('.dispatch-plan-done')?.textContent||'',tasks:[...li.querySelectorAll('.dispatch-plan-tasks tbody tr')].map(t=>t.children[0]?.textContent||''),events:li.querySelectorAll('.dispatch-plan-events li').length}})()`);
const clickIn = async (id, label) => {
  const r = await ev(`(()=>{const li=[...document.querySelectorAll('.dispatch-plan')].find(x=>x.textContent.includes('${id}'));if(!li)return 'no-li';const b=[...li.querySelectorAll('button')].find(x=>x.textContent.includes('${label}'));if(!b)return 'no-btn';b.click();return 'ok'})()`);
  await sleep(650);
  return r;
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

  // 每次从干净状态起跑：只留一条草案，其余清空（可重复运行）
  await send('Page.navigate', {url: `http://127.0.0.1:4178/?v=${Date.now()}#workbench`});
  await sleep(1400);
  await ev(`(async()=>{const now=new Date().toISOString();await fetch('/api/chat/state',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({scheduleDrafts:[{id:'SC-DRAFT-20261118-90',at:now,templateId:'P3',title:'情景对比（交期 vs 换型）',headline:'方案 A 比方案 B 多 2 次换模、但早 1 天完工；两套都能保交期。',owner:'计划员出两案 → 生产主管选',status:'draft',events:[{at:now,type:'adopted',by:'张工(计划)',note:'采纳方案 A'}]}]})});return 1})()`);
  await ev(`localStorage.setItem('mes-login-v1', JSON.stringify({person:'张工',factory:'一号工厂',role:'ROLE-06',roleName:'计划员'}))`);
  await send('Page.navigate', {url: `http://127.0.0.1:4178/?v=${Date.now()}#dispatch-commitments`});
  await sleep(4200);

  // ── P0 两条样例并存
  const first = await ev(`(()=>({n:document.querySelectorAll('.dispatch-plan').length,badges:[...document.querySelectorAll('.dispatch-plan-badge')].map(b=>b.textContent)}))()`);
  check('P0 两条方案并存（一条已通过、一条草案）', first.n === 2 && first.badges.includes('已通过') && first.badges.includes('草案'), JSON.stringify(first));

  // ── P1 草案不能直接派工
  const draft = await planOf('SC-DRAFT-20261118-90');
  check('P1 草案只有「提交评审」，没有「生成派工任务」', draft && draft.buttons.includes('提交评审') && !draft.buttons.some(b => b.includes('生成派工')), JSON.stringify(draft?.buttons));

  // ── P2 提交评审
  await clickIn('SC-DRAFT-20261118-90', '提交评审');
  const reviewing = await planOf('SC-DRAFT-20261118-90');
  check('P2 提交后进入「评审中」，出现评审通过与退回', reviewing.badge === '评审中' && reviewing.buttons.includes('评审通过') && reviewing.buttons.includes('退回草案'), JSON.stringify(reviewing));

  // ── P3 退回草案
  await clickIn('SC-DRAFT-20261118-90', '退回草案');
  const back = await planOf('SC-DRAFT-20261118-90');
  check('P3 退回后回到「草案」态', back.badge === '草案' && back.buttons.includes('提交评审'), JSON.stringify(back));

  // ── P4 再提交并评审通过
  await clickIn('SC-DRAFT-20261118-90', '提交评审');
  await clickIn('SC-DRAFT-20261118-90', '评审通过');
  const approved = await planOf('SC-DRAFT-20261118-90');
  check('P4 评审通过后变「已通过」，出现生成派工任务', approved.badge === '已通过' && approved.buttons.some(b => b.includes('生成派工任务')), JSON.stringify(approved));

  // ── P5 生成派工任务
  await clickIn('SC-DRAFT-20261118-90', '生成派工任务');
  await sleep(600);
  const dispatched = await planOf('SC-DRAFT-20261118-90');
  check('P5 生成 3 条 PT 任务，事件累计 5 条', dispatched.badge === '已派工' && dispatched.tasks.length === 3 && dispatched.tasks.every(t => /^PT-\d{8}-\d{2}$/.test(t)) && dispatched.events >= 5, JSON.stringify({badge: dispatched.badge, tasks: dispatched.tasks, events: dispatched.events}));

  // ── P6 已通过的样例可直接派工
  const seedBefore = await planOf('SC-20261117-01');
  const seedClick = await clickIn('SC-20261117-01', '生成派工任务');
  const seedAfter = await planOf('SC-20261117-01');
  check('P6 已通过样例可直接生成派工任务', seedBefore.badge === '已通过' && seedClick === 'ok' && seedAfter.badge === '已派工' && seedAfter.tasks.length === 3, `${seedBefore.badge} → ${seedAfter.badge}`);

  // ── P7 刷新后仍在
  await send('Page.navigate', {url: `http://127.0.0.1:4178/?v=${Date.now()}#dispatch-commitments`});
  await sleep(4000);
  const after = await ev(`(()=>[...document.querySelectorAll('.dispatch-plan')].map(x=>({id:x.querySelector('strong')?.textContent,badge:x.querySelector('.dispatch-plan-badge')?.textContent,tasks:x.querySelectorAll('.dispatch-plan-tasks tbody tr').length})))()`);
  const both = after.filter(item => item.badge === '已派工' && item.tasks === 3).length;
  check('P7 刷新后两条都已派工且任务仍在', both === 2, JSON.stringify(after));

  check('P8 全程无运行时报错', errors.length === 0, errors.slice(0, 2).join(' | '));

  const pass = results.filter(r => r.ok).length;
  console.log(`\n结果 ${pass}/${results.length} 通过 ｜ 运行错误 ${errors.length}`);
  ws.close(); chrome.kill();
  process.exit(pass === results.length ? 0 : 1);
})();

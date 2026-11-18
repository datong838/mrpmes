// 岗位口径自检（Q47）：25 个岗位的身份卡数字必须与待办表同源。
// 查什么：
//   M1 每岗三个数字块都在，且都 >0（有 0 项桶说明口径定义写错了）
//   M2 每岗「本次核对哪一项」下拉项数 = 该岗待办条数，且按 kind 分组
//   M3 点数字 → 切到待办 tab、筛出的行数 = 数字本身（核心：三处读同一个桶）
//   M4 换下拉 → 提示词跟着换成那一单（单号、数量、环节、下一岗都在）
//   M5 全程无运行时报错
// 用法：node role-metrics-audit.mjs
import {spawn} from 'node:child_process';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9374;
const udd = mkdtempSync(join(tmpdir(), 'chrome-rolemetrics-'));
const chrome = spawn(CH, ['--headless=new', '--no-sandbox', '--disable-setuid-sandbox', '--disable-crash-reporter',
  '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${PORT}`, `--user-data-dir=${udd}`, '--window-size=1440,1000', 'about:blank'], {stdio: 'ignore'});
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
    if (m.method === 'Runtime.exceptionThrown') errors.push(String(m.params?.exceptionDetails?.exception?.description || '').slice(0, 120));
  });
  await send('Page.enable'); await send('Runtime.enable');

  await send('Page.navigate', {url: `http://127.0.0.1:4178/?v=${Date.now()}#workbench`});
  await sleep(1600);
  const roles = await ev(`(async()=>{const r=await fetch('/src/domains/roleTaskHome/roleViews.json?t='+Date.now());const j=await r.json();return j.roles.map(x=>({id:x.id,name:x.name,n:(x.tasks||[]).length,kinds:[...new Set((x.tasks||[]).map(t=>t.kind))]}))})()`);
  check('M0 取到 25 个岗位', Array.isArray(roles) && roles.length === 25, `roles=${roles?.length}`);

  const badCard = [], badPick = [], badFilter = [], badPrompt = [];

  for (const role of roles) {
    await ev(`localStorage.setItem('mes-login-v1', JSON.stringify({person:'口径自检',factory:'一号工厂',role:'${role.id}',roleName:'${role.name}'}))`);
    await send('Page.navigate', {url: `http://127.0.0.1:4178/?v=${Date.now()}#workbench`});
    await sleep(2300);

    const card = await ev(`(()=>{
      const b=[...document.querySelectorAll('.role-home-metric')];
      return {n:b.length, h1:!!document.querySelector('h1'),
        items:b.map(x=>({label:(x.querySelector('span')?.textContent||'').trim(), count:parseInt((x.querySelector('strong')?.textContent||'0'),10), note:(x.querySelector('small')?.textContent||'').trim()})),
        sel:!!document.querySelector('.ai-review-task-pick select'),
        opts:document.querySelectorAll('.ai-review-task-pick option').length,
        groups:[...document.querySelectorAll('.ai-review-task-pick optgroup')].map(g=>g.label)};
    })()`);
    if (card.__err || !card.h1) { badCard.push(`${role.id}(异常/白屏)`); continue; }
    if (card.n !== 3) badCard.push(`${role.id}(${card.n} 个)`);
    if (card.items.some(i => !(i.count > 0))) badCard.push(`${role.id}(有 0 项)`);
    if (card.items.some(i => !i.note)) badCard.push(`${role.id}(缺口径小字)`);
    if (!card.sel || card.opts !== role.n) badPick.push(`${role.id}(下拉 ${card.opts}/${role.n})`);
    if (card.groups.length !== new Set(role.kinds).size) badPick.push(`${role.id}(分组 ${card.groups.length}/${new Set(role.kinds).size})`);

    // 点第一个数字 → 行数应等于该数字
    const target = card.items[0];
    await ev(`(()=>{document.querySelectorAll('.role-home-metric')[0]?.click();return 1})()`);
    await sleep(550);
    const filtered = await ev(`(()=>({rows:document.querySelectorAll('.role-home-role-tasks tbody tr').length, chip:document.querySelector('.role-home-bucket-chip')?.textContent||'', tab:[...document.querySelectorAll('.role-home-modes button')].find(b=>b.getAttribute('aria-pressed')==='true')?.textContent||''}))()`);
    if (filtered.rows !== target.count) badFilter.push(`${role.id}(${target.label} 显示 ${filtered.rows} 行/数字 ${target.count})`);
    if (!filtered.chip.includes(target.label)) badFilter.push(`${role.id}(提示条未写口径)`);
    if (!filtered.tab.includes('待办')) badFilter.push(`${role.id}(没切到待办 tab)`);

    // 换下拉到第二项 → 提示词带该单号
    if (role.n > 1) {
      const second = await ev(`(()=>{const s=document.querySelector('.ai-review-task-pick select');if(!s)return '';const v=s.options[1]?.value||'';s.value=v;s.dispatchEvent(new Event('change',{bubbles:true}));return v})()`);
      await sleep(500);
      const prompt = await ev(`(()=>{const t=[...document.querySelectorAll('textarea')].map(x=>x.value).find(v=>v.includes('核对 '));return t||''})()`);
      if (!second || !String(prompt).includes(second)) badPrompt.push(`${role.id}(选 ${second || '空'} 提示词没跟上)`);
    }
    process.stdout.write('.');
  }

  console.log('');
  check('M1 25 岗都有 3 个口径数字、值非 0、小字写清怎么算', badCard.length === 0, badCard.slice(0, 6).join(' '));  check('M2 下拉项数 = 待办条数，且按业务对象分组', badPick.length === 0, badPick.slice(0, 6).join(' '));
  check('M3 点数字 → 待办 tab，筛出行数 = 数字', badFilter.length === 0, badFilter.slice(0, 6).join(' '));
  check('M4 换下拉 → 提示词换成那一单', badPrompt.length === 0, badPrompt.slice(0, 6).join(' '));
  check('M5 全程无运行时报错', errors.length === 0, errors.slice(0, 2).join(' | '));

  // M6 换岗位要清筛选：旧岗的桶（本岗待报价）在新岗没有对应事项，不清会把列表筛成 0 行。
  await ev(`localStorage.setItem('mes-login-v1', JSON.stringify({person:'口径自检',factory:'一号工厂',role:'ROLE-01',roleName:'销售业务员'}))`);
  await send('Page.navigate', {url: `http://127.0.0.1:4178/?v=${Date.now()}#workbench`});
  await sleep(2600);
  await ev(`(()=>{document.querySelectorAll('.role-home-metric')[0]?.click();return 1})()`);
  await sleep(600);
  const filteredRows = await ev(`document.querySelectorAll('.role-home-role-tasks tbody tr').length`);
  await ev(`(()=>{const s=[...document.querySelectorAll('select')].find(x=>x.getAttribute('aria-label')==='岗位视图');if(!s)return 0;s.value='ROLE-06';s.dispatchEvent(new Event('change',{bubbles:true}));return 1})()`);
  await sleep(900);
  const afterSwitch = await ev(`(()=>({rows:document.querySelectorAll('.role-home-role-tasks tbody tr').length,chip:!!document.querySelector('.role-home-bucket-chip')}))()`);
  check('M6 换岗位后筛选清空、列表回到全部', filteredRows > 0 && afterSwitch.rows === 3 && !afterSwitch.chip, `切换前 ${filteredRows} 行 → 切换后 ${afterSwitch.rows} 行，提示条 ${afterSwitch.chip ? '仍在' : '已清'}`);

  const pass = results.filter(r => r.ok).length;
  console.log(`\n结果 ${pass}/${results.length} 通过 ｜ 运行错误 ${errors.length}`);
  ws.close(); chrome.kill();
  process.exit(pass === results.length ? 0 : 1);
})();

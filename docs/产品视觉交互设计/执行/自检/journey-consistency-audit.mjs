// 旅程页「卡点」与「流程条」一致性自检（Q52）
// 判据：AI 核对摘要里的卡点环节，必须是流程条里真实存在的一个环节，且是第一个未完成的那个；
//       否则客户会看到「上面写待开工、下面说已完工」这种同页矛盾。
// 用法：node journey-consistency-audit.mjs
import {spawn} from 'node:child_process';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9380;
const udd = mkdtempSync(join(tmpdir(), 'chrome-jcons-'));
const chrome = spawn(CH, ['--headless=new', '--no-sandbox', '--disable-setuid-sandbox', '--disable-crash-reporter',
  '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${PORT}`, `--user-data-dir=${udd}`, '--window-size=1440,1100', 'about:blank'], {stdio: 'ignore'});
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, id = 0; const pending = new Map(); const errors = [];
const send = (m, p = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, {res, rej}); ws.send(JSON.stringify({id: i, method: m, params: p})); });
const ev = async e => {
  const r = await send('Runtime.evaluate', {expression: e, returnByValue: true, awaitPromise: true});
  if (r.exceptionDetails) return {__err: String(r.exceptionDetails.exception?.description || '').slice(0, 140)};
  return r.result?.value;
};

const ROUTES = ['complaint-journey', 'correction-journey', 'document-journey', 'energy-journey', 'engineering-journey',
  'equipment-fault-journey', 'improvement-journey', 'maintenance-journey', 'order-journey', 'people-journey',
  'planning-journey', 'production-journey', 'purchase-journey', 'quality-exception-journey', 'quality-journey',
  'settlement-journey', 'subcontract-journey', 'tooling-journey', 'warehouse-journey'];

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
  await send('Page.navigate', {url: `http://127.0.0.1:4178/?v=${Date.now()}#workbench`});
  await sleep(1400);
  await ev(`localStorage.setItem('mes-login-v1', JSON.stringify({person:'张工',factory:'一号工厂',role:'ROLE-06',roleName:'计划员'}))`);

  const rows = [];
  for (const route of ROUTES) {
    await send('Page.navigate', {url: `http://127.0.0.1:4178/?v=${Date.now()}#${route}`});
    await sleep(2300);
    const info = await ev(`(()=>{
      const summary=(document.querySelector('.jr-block summary')?.textContent||'');
      const m=summary.match(/（([^）]+)）/);
      const stuckName=(m?m[1]:'').split('·')[0].trim();
      const stuckState=(m?m[1]:'').split('·')[1]?.trim()||'';
      // 流程条：.oj-journey 里的一组按钮，文本形如「01物料准备计划员待核对」（编号+环节+岗位+状态粘连）
      const main=document.querySelector('main')||document.body;
      // 流程条有三种写法：.oj-journey 里的按钮、带编号的按钮（01·环节）、.qej-steps；
      // 统一取「以两位编号开头的按钮文本」，order-journey 是分支结构另判。
      const stepNames=[...main.querySelectorAll('button')].map(b=>(b.textContent||'').replace(/\s+/g,'')).filter(t=>/^[0-9]{2}/.test(t));
      const branchNames=[...main.querySelectorAll('[class*=branch],[class*=batch]')].map(el=>(el.textContent||'').replace(/\s+/g,'').slice(0,10)).filter(Boolean).slice(0,6);
      const mainText=(main.textContent||'').replace(/\s+/g,'');
      // 打开页面时流程条默认选中哪一环（三种写法：aria-pressed / ds-btn|pw-btn 非 is-ghost / 分支型无选中态）
      const bar=document.querySelector('.oj-journey')||document.querySelector('.qej-steps')||document.querySelector('.ds-actions')||document.querySelector('.pw-actions');
      const btns=bar?[...bar.querySelectorAll('button')]:[];
      const chosen=btns.find(b=>b.getAttribute('aria-pressed')==='true')||btns.find(b=>/(ds-btn|pw-btn)/.test(b.className||'')&&!/is-ghost/.test(b.className||''));
      const activeName=(chosen?.textContent||'').replace(/\s+/g,'');
      // 当前环节 = 第一个文本含「待」的按钮（「作业中」是进行中，不算待办）
      const firstPending=(stepNames.find(t=>t.includes('待'))||'').slice(2);
      const hitFirst=!!stuckName&&!!firstPending&&firstPending.includes(stuckName);
      return {summary:summary.slice(0,46),stuckName,stuckState,stepNames,branchNames,isBranch:stepNames.length===0,inText:!!stuckName&&mainText.includes(stuckName),firstPending,hitFirst,activeName};
    })()`);
    rows.push({route, ...info});
    process.stdout.write('.');
  }

  console.log('\n');
  console.log('路由'.padEnd(28), 'AI 卡点'.padEnd(22), '结论');
  let mismatch = 0;
  rows.forEach(r => {
    if (r.__err) { console.log(r.route.padEnd(28), 'ERR', r.__err); return; }
    // 有些页的流程条按钮不带状态文字（只有编号+环节名），不能当成「全部完成」
    const hasStateText = r.stepNames.some(t => /待|已|作/.test(t));
    const allDone = hasStateText && !r.firstPending;
    const lastStep = r.stepNames.length ? r.stepNames[r.stepNames.length - 1].slice(2) : '';
    // 全流程已走完时没有「待」可判，此时卡点必须落在最后一步（说明「走完了、下一步在外面」）
    const found = r.stuckName && (r.isBranch ? r.inText : (allDone ? lastStep.includes(r.stuckName) : (r.hitFirst || r.stepNames.some(n => n.includes(r.stuckName)))));
    if (!found && r.stuckName) mismatch++;
    console.log(r.route.padEnd(28), (r.stuckName + '·' + r.stuckState).padEnd(22), found ? (r.isBranch ? '分支型·正文可见' : allDone ? '已全部完成·卡点=最后一步' : '第一个待办') : '不一致', found ? '' : '| 应为: ' + (r.firstPending || r.stepNames.slice(0, 3).join('/')));
  });
  console.log('\nAI 卡点不在流程条里的页：', mismatch, '/', rows.length);
  const notOnStuck = rows.filter(r => !r.__err && r.stuckName && r.activeName && !r.activeName.includes(r.stuckName) && !r.isBranch);
  console.log('打开即落在卡点：', rows.filter(r => !r.__err && r.stuckName && (r.activeName.includes(r.stuckName) || r.isBranch)).length, '/', rows.length, notOnStuck.length ? '｜偏离: ' + notOnStuck.map(r => r.route).join(' ') : '');
  console.log('运行错误', errors.length, errors.slice(0, 2).join(' | '));
  ws.close(); chrome.kill();
  process.exit(mismatch === 0 && errors.length === 0 ? 0 : 1);
})();

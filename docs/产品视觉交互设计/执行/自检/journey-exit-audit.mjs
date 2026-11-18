// 旅程页「进入…」出口自检（Q58）
// 判据：
//   E1 有示例单号的旅程页，点办理入口后落地页必须出现交接条，写明这张单号，并给「返回跟进页」
//   E2 交接条只能有两种结论：本页已定位这张单 / 本工作区没有这张单的资料——不允许默不作声地换单
//   E3 没有示例单号的旅程页（支撑/异常类），不出现「已定位」这种假结论
//   E4 全程无运行时报错
// 用法：node journey-exit-audit.mjs（需 4178 dev server）
import {spawn} from 'node:child_process';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9388;
const BASE = 'http://127.0.0.1:4178/';
const udd = mkdtempSync(join(tmpdir(), 'chrome-jexit-'));
const chrome = spawn(CH, ['--headless=new', '--no-sandbox', '--disable-setuid-sandbox', '--disable-crash-reporter',
  '--disable-gpu', '--hide-scrollbars', '--remote-debugging-port=' + PORT, '--user-data-dir=' + udd,
  '--window-size=1440,1000', 'about:blank'], {stdio: 'ignore'});
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, id = 0; const pending = new Map(); const errors = [];
const send = (m, p = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, {res, rej}); ws.send(JSON.stringify({id: i, method: m, params: p})); });
const ev = async e => {
  const r = await send('Runtime.evaluate', {expression: e, returnByValue: true, awaitPromise: true});
  if (r.exceptionDetails) return {__err: String(r.exceptionDetails.exception?.description || '').slice(0, 200)};
  return r.result?.value;
};
let fails = 0; const total = [];
const check = (name, ok, detail = '') => {
  total.push(name);
  if (ok) console.log('PASS  ' + name + (detail ? '  ' + detail : ''));
  else { fails++; console.log('FAIL  ' + name + '  ' + detail); }
};

// 有示例单号的页（与 shared/journeyStuck.js 的 scope 对齐）
const WITH_DOC = {
  'order-journey': 'XS-2026-018', 'engineering-journey': 'XQ-2026-028', 'planning-journey': 'SC-2026-101',
  'production-journey': 'SC-2026-026', 'quality-journey': 'JY-2026-036', 'warehouse-journey': 'FG-2026-031',
  'settlement-journey': 'JS-2026-018', 'purchase-journey': 'CG-2026-026', 'subcontract-journey': 'WW-2026-018',
  'tooling-journey': 'MJ-2026-031', 'complaint-journey': 'KS-2026-018', 'correction-journey': 'BG-2026-018',
  'document-journey': 'WJ-2026-008', 'people-journey': 'PR-2026-010',
};
const NO_DOC = ['quality-exception-journey', 'maintenance-journey', 'equipment-fault-journey', 'energy-journey', 'improvement-journey'];

(async () => {
  for (let i = 0; i < 60; i++) {
    try {
      const list = await (await fetch('http://127.0.0.1:' + PORT + '/json/list')).json();
      const page = list.find(t => t.type === 'page');
      if (page?.webSocketDebuggerUrl) { ws = new WebSocket(page.webSocketDebuggerUrl); break; }
    } catch {}
    await sleep(250);
  }
  await new Promise(r => ws.addEventListener('open', r, {once: true}));
  ws.addEventListener('message', e => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { const {res, rej} = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result); }
    if (m.method === 'Runtime.exceptionThrown') errors.push(String(m.params?.exceptionDetails?.exception?.description || '').slice(0, 150));
  });
  await send('Page.enable'); await send('Runtime.enable');
  await send('Page.navigate', {url: BASE + '#workbench'});
  await sleep(1500);
  await ev('localStorage.setItem("mes-login-v1", JSON.stringify({person:"张工",factory:"一号工厂",role:"ROLE-06",roleName:"计划员"}))');

  // 给候选打标记再按标记点，避免「列表下标」与「当时 DOM 顺序」错位（踩过：点到了别处的链接）
  const CANDIDATES = '(()=>{'
    + 'const route=location.hash.slice(1);'
    + 'const main=document.querySelector("main");if(!main)return [];'
    + 'document.querySelectorAll("[data-jexit]").forEach(el=>el.removeAttribute("data-jexit"));'
    + 'const ok=el=>{const h=el.getAttribute&&el.getAttribute("href");'
    + 'if(el.tagName==="A"&&(!h||h==="#"||h==="#"+route))return false;'
    + 'if(el.closest(".bcn-special-card")||el.closest(".bcn-chain-track")||el.closest(".journey-downstream")||el.closest(".oj-next")||el.closest(".breadcrumbs")||el.closest(".task-context")||el.closest(".oj-journey"))return false;'
    + 'return true;};'
    + 'const all=[...main.querySelectorAll("a[href^=\\"#\\"], button")].filter(ok);'
    + 'const score=el=>{const c=String(el.className||"")+" "+String((el.parentElement&&el.parentElement.className)||"");let n=0;'
    + 'if(/oj-detail/.test(c))n+=5;if(/qj-actions|qj-primary/.test(c))n+=4;if(/detail|actions|foot/i.test(c))n+=2;'
    + 'if(/primary/.test(String(el.className||"")))n+=2;return n;};'
    + 'const picked=all.map(el=>({el,score:score(el)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,6);'
    + 'return picked.map((x,i)=>{x.el.setAttribute("data-jexit",String(i));return {index:i,label:String(x.el.textContent||"").trim().slice(0,18)}});'
    + '})()';

  const rows = [];
  // 每页出口形态不同（.oj-detail 里的链接、.qj-actions 里的主按钮、表格行里的「打开」…），
  // 所以不猜选择器：按优先级逐个试，点完看两件事——hash 变了没有、有没有交接条。
  // 变了但没条，说明点到了别处的链接，退回来试下一个，直到找到真正的环节出口。
  const visit = async (route, wantBar) => {
    const attempts = [];
    for (let round = 0; round < 6; round++) {
      await ev('window.location.hash="' + route + '"');
      await sleep(1600);
      const list = await ev(CANDIDATES);
      if (!Array.isArray(list) || !list.length) return {clicked: null, dest: null, attempts};
      const pageDocs = await ev('(()=>{const t=document.querySelector("main")?.innerText||"";return [...new Set(t.match(/[A-Z]{2,3}-\\d{4}-\\d{3}/g)||[])]})()');
      const item = list[round];
      if (!item) break;
      await ev('(()=>{const el=document.querySelector(\'[data-jexit="' + item.index + '"]\');if(el)el.click();return el?1:0})()');
      await sleep(1600);
      const dest = await ev('(()=>{const bar=document.querySelector(".task-context.is-role-task");'
        + 'return {hash:location.hash,bar:bar?bar.innerText.replace(/\\s+/g," ").trim():"",'
        + 'unmatched:!!document.querySelector(".task-context.is-role-task.is-unmatched")}})()');
      attempts.push(item.label + '→' + dest.hash);
      if (dest.hash === '#' + route) continue;
      if (dest.bar) return {clicked: item, dest, attempts, pageDocs};
      if (!wantBar) return {clicked: item, dest, attempts};
    }
    return {clicked: null, dest: null, attempts};
  };

  for (const [route, doc] of Object.entries(WITH_DOC)) {
    const {clicked, dest, pageDocs} = await visit(route, true);
    const bar = dest?.bar || '';
    const barDoc = (bar.match(/[A-Z]{2,3}-\d{4}-\d{3}/) || [])[0] || '';
    // 判据不是「等于配置里那张」，而是「这条单确实来自刚才那一页」——
    // 从相关单据行跳过去时，带的应该是那一行的单号，不是卡点那张。
    const fromPage = !!barDoc && Array.isArray(pageDocs) && pageDocs.includes(barDoc);
    const okBar = !!bar && fromPage && bar.includes('返回跟进页') && (bar.includes('已定位') || bar.includes('没有'));
    rows.push({route, doc: barDoc || doc, label: clicked?.label || '没有可点的环节出口', to: dest?.hash || '', verdict: okBar ? (dest.unmatched ? '如实说明不在本工作区' : '已定位') : '缺失'});
    check('E1 ' + route + ' 出口带交接条', okBar, (clicked?.label || '没有可点的环节出口') + ' → ' + (dest?.hash || '') + ' | ' + (barDoc || '无单号') + ' | ' + bar.slice(0, 44));
  }
  for (const route of NO_DOC) {
    const {dest} = await visit(route, false);
    const bar = dest?.bar || '';
    const claims = bar.includes('已定位');
    rows.push({route, doc: '（无示例单号）', label: '', to: dest?.hash || '', verdict: claims ? '假结论' : '无交接条或未宣称定位'});
    check('E3 ' + route + ' 不出现假的「已定位」', !claims, bar.slice(0, 50) || '无交接条');
  }

  console.log('\n--- 出口对照 ---');
  rows.forEach(r => console.log([r.route.padEnd(26), r.doc.padEnd(14), (r.to || '').padEnd(22), r.verdict].join(' ')));
  const located = rows.filter(r => r.verdict === '已定位').length;
  const honest = rows.filter(r => r.verdict === '如实说明不在本工作区').length;
  console.log('已定位 ' + located + ' · 如实说明不在本工作区 ' + honest + ' · 缺失 ' + rows.filter(r => r.verdict === '缺失').length);

  const jsErrors = errors.filter(text => text && !/ResizeObserver/.test(text));
  check('E4 无运行时报错', jsErrors.length === 0, jsErrors.slice(0, 2).join(' | '));

  console.log('\n---- ' + (total.length - fails) + '/' + total.length + ' 通过 ----');
  try { chrome.kill(); } catch {}
  process.exit(fails ? 1 : 0);
})();

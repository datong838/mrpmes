// 岗位/工作区「AI 核对采纳」留档自检（Q56）
// 判据：
//   D1 工作台岗位卡初始为待责任岗采纳
//   D2 采纳后状态写「已采纳 · 岗位 · 时刻 · 已回写业务记录」
//   D3 去别的页面再回工作台，仍显示已采纳（原来随组件卸载丢）
//   D4 刷新后仍在，且本机留档键存在
//   D5 换一张单是另一件事：换单后为待采纳，采纳后再换回该单仍是已采纳
//   D6 撤销后回到待采纳，本机键被清掉
//   D7 6 个工作区页各自采纳后逐页回访仍已采纳，且彼此不串
//   D8 全程无运行时报错
// 用法：node review-decision-audit.mjs（需 4178 dev server）
import {spawn} from 'node:child_process';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9386;
const BASE = 'http://127.0.0.1:4178/';
const KEY_PREFIX = 'mes-review-decision-v1:';
const udd = mkdtempSync(join(tmpdir(), 'chrome-rdec-'));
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

// 打开工作台的岗位核对块（默认收起，要先点两下 summary）
const openRoleCard = async () => {
  await ev('(()=>{const s=document.querySelector(".rhom-ai summary");if(s&&!s.parentElement.open)s.click();return 1})()');
  await sleep(350);
  await ev('(()=>{const s=[...document.querySelectorAll(".rhom-ai details summary")].find(x=>x.textContent.includes("核对记录"));if(s&&!s.parentElement.open)s.click();return 1})()');
  await sleep(350);
};
const roleState = () => ev('document.querySelector(".rhom-ai .ai-review-task .ai-review-line.is-state b")?.textContent || ""');
const adopt = () => ev('(()=>{const b=[...document.querySelectorAll(".ai-review-decide button")].find(x=>x.textContent.trim()==="采纳并回写");if(!b)return "no-button";b.click();return "ok"})()');
const undo = () => ev('(()=>{const b=document.querySelector(".ai-review-undo");if(!b)return "no-undo";b.click();return "ok"})()');
const pick = async value => {
  await ev('(()=>{const s=document.querySelector(".ai-review-task-pick select");if(!s)return "";s.value=' + JSON.stringify(value) + ';s.dispatchEvent(new Event("change",{bubbles:true}));return s.value})()');
  await sleep(500);
  await openRoleCard();
};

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
  await sleep(1600);
  await ev('localStorage.setItem("mes-login-v1", JSON.stringify({person:"张工",factory:"一号工厂",role:"ROLE-06",roleName:"计划员"}))');
  await send('Page.reload');
  await sleep(2400);

  await openRoleCard();
  const initial = await roleState();
  check('D1 岗位卡初始为待责任岗采纳', initial === 'AI 已生成 · 待责任岗采纳', initial);

  await adopt();
  await sleep(400);
  const adopted = await roleState();
  check('D2 采纳后写明岗位、时刻与回写', /^已采纳 · 计划员 · \d{2}\/\d{2} \d{2}:\d{2} · 已回写业务记录$/.test(adopted), adopted);

  // D3 切页再回
  await ev('window.location.hash="sales-orders"');
  await sleep(1700);
  await ev('window.location.hash="workbench"');
  await sleep(1900);
  await openRoleCard();
  const backState = await roleState();
  check('D3 去别的页面再回来仍是已采纳', backState === adopted, backState);

  // D4 刷新
  await send('Page.reload');
  await sleep(2400);
  await openRoleCard();
  const reloadState = await roleState();
  const keys = await ev('Object.keys(localStorage).filter(k=>k.indexOf("' + KEY_PREFIX + '")===0)');
  check('D4 刷新后仍已采纳且本机有留档', reloadState === adopted && Array.isArray(keys) && keys.length >= 1, reloadState + ' | ' + JSON.stringify(keys));

  // D5 换单是另一件事
  const options = await ev('[...(document.querySelectorAll(".ai-review-task-pick select")[0]?.options||[])].map(o=>o.value).filter(Boolean)');
  if (Array.isArray(options) && options.length >= 2) {
    await pick(options[0]);
    const docOne = await roleState();
    await adopt();
    await sleep(400);
    const docOneAdopted = await roleState();
    await pick(options[1]);
    const docTwo = await roleState();
    await pick(options[0]);
    const docOneBack = await roleState();
    check('D5 换单按「岗位+单据」分开留档', docOne === 'AI 已生成 · 待责任岗采纳' && /^已采纳/.test(docOneAdopted) && docTwo === 'AI 已生成 · 待责任岗采纳' && docOneBack === docOneAdopted,
      '单1首次=' + docOne.slice(0, 10) + ' 单1采纳后=' + docOneAdopted.slice(0, 12) + ' 单2=' + docTwo.slice(0, 10) + ' 回单1=' + docOneBack.slice(0, 12));
    // 清掉刚采纳的那条，避免影响后续撤销断言
    await undo();
    await sleep(300);
  } else {
    check('D5 换单按「岗位+单据」分开留档', false, '下拉没有两个可选项');
  }

  // D6 撤销（回到不带单的那条）
  await ev('window.location.hash="workbench"');
  await sleep(1200);
  await send('Page.reload');
  await sleep(2300);
  await openRoleCard();
  const beforeUndo = await roleState();
  await undo();
  await sleep(350);
  const afterUndo = await roleState();
  const keysAfterUndo = await ev('Object.keys(localStorage).filter(k=>k.indexOf("' + KEY_PREFIX + '")===0)');
  check('D6 撤销回到待采纳且清掉本机留档', /^已采纳/.test(beforeUndo) && afterUndo === 'AI 已生成 · 待责任岗采纳' && Array.isArray(keysAfterUndo) && keysAfterUndo.length === 0,
    beforeUndo.slice(0, 12) + ' → ' + afterUndo + ' | 剩余键 ' + JSON.stringify(keysAfterUndo));

  // D7 六个工作区页各自留档、互不串
  const WS_ROUTES = ['costing', 'sales-handoff', 'actual-observation', 'master-imports', 'engineering-change', 'improvement-cases'];
  const adoptedStates = {};
  for (const route of WS_ROUTES) {
    await ev('window.location.hash="' + route + '"');
    await sleep(2100);
    const before = await ev('document.querySelector(".ai-review-task .ai-review-line.is-state b")?.textContent || ""');
    await adopt();
    await sleep(400);
    adoptedStates[route] = {before, after: await ev('document.querySelector(".ai-review-task .ai-review-line.is-state b")?.textContent || ""')};
  }
  const allAdopted = WS_ROUTES.every(route => adoptedStates[route].before === 'AI 已生成 · 待责任岗采纳' && /^已采纳 · /.test(adoptedStates[route].after));
  const revisits = [];
  for (const route of WS_ROUTES) {
    await ev('window.location.hash="' + route + '"');
    await sleep(2000);
    revisits.push(await ev('document.querySelector(".ai-review-task .ai-review-line.is-state b")?.textContent || ""'));
  }
  const allKept = WS_ROUTES.every((route, index) => revisits[index] === adoptedStates[route].after);
  check('D7 六个工作区页采纳后回访仍已采纳且不串', allAdopted && allKept,
    allAdopted ? '回访 6/6 一致' : JSON.stringify(adoptedStates).slice(0, 160));

  const jsErrors = errors.filter(text => text && !/ResizeObserver/.test(text));
  check('D8 无运行时报错', jsErrors.length === 0, jsErrors.slice(0, 2).join(' | '));

  console.log('\n---- ' + (total.length - fails) + '/' + total.length + ' 通过 ----');
  try { chrome.kill(); } catch {}
  process.exit(fails ? 1 : 0);
})();

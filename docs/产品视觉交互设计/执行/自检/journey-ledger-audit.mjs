// 旅程页「AI 核对采纳台账」自检（Q55）
// 判据：
//   L1 19 个旅程页都有核对块，且都带台账面板（说了有台账就要真有）
//   L2 采纳后：提示带时间与采纳人、摘要出现「台账 N 条」、本机 key 写入
//   L3 切到另一条链：指令与结果必须换成新页的，不能留着上一页的（原来串台）
//   L4 台账跨页可见：能查到上一页那条，并给「去这一页」
//   L5 刷新后仍显示「已采纳」（原来只在组件 state 里，刷新即丢）
//   L6 同一页重复采纳只更新一条，不堆多条
//   L7 撤销后：台账清零、key 清空、回该页不再显示已采纳
//   L8 窄屏 390：台账行不横向溢出
// 用法：node journey-ledger-audit.mjs（需 4178 dev server）
import {spawn} from 'node:child_process';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9384;
const BASE = 'http://127.0.0.1:4178/';
const KEY = 'mes-journey-review-ledger-v1';
const udd = mkdtempSync(join(tmpdir(), 'chrome-jledger-'));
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

const ROUTES = ['complaint-journey', 'correction-journey', 'document-journey', 'energy-journey', 'engineering-journey',
  'equipment-fault-journey', 'improvement-journey', 'maintenance-journey', 'order-journey', 'people-journey',
  'planning-journey', 'production-journey', 'purchase-journey', 'quality-exception-journey', 'quality-journey',
  'settlement-journey', 'subcontract-journey', 'tooling-journey', 'warehouse-journey'];

let fails = 0; const total = [];
const check = (name, ok, detail = '') => {
  total.push(name);
  if (ok) console.log('PASS  ' + name + (detail ? '  ' + detail : ''));
  else { fails++; console.log('FAIL  ' + name + '  ' + detail); }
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
  await sleep(1500);
  await ev('localStorage.setItem("mes-login-v1", JSON.stringify({person:"张工",factory:"一号工厂",role:"ROLE-06",roleName:"计划员"})); localStorage.removeItem("' + KEY + '")');

  // L1 19 页都有核对块 + 台账面板
  const missing = [];
  for (const route of ROUTES) {
    await send('Page.navigate', {url: BASE + '#/noop'});
    await sleep(60);
    await ev('window.location.hash="' + route + '"');
    await sleep(1500);
    const has = await ev('(()=>{const block=document.querySelector(".jr-block"); if(!block) return "no-block"; return document.querySelector(".jr-ledger") ? "ok" : "no-ledger"})()');
    if (has !== 'ok') missing.push(route + ':' + has);
  }
  check('L1 19 页核对块与台账面板齐全', missing.length === 0, missing.length ? missing.join(' ') : '19/19');

  // 从订单链开始：采纳一条
  await send('Page.navigate', {url: BASE + '#order-journey'});
  await sleep(1800);
  const orderNumberBefore = await ev('document.querySelector("main")?.textContent?.includes("XS-2026-018")');
  await ev('document.querySelector(".jr-block").open=true; document.querySelector(".jr-run").click()');
  await sleep(1300);
  check('L2a 执行核对出四段结论', await ev('!!document.querySelector(".jr-result")'));
  await ev('document.querySelector(".jr-adopt").click()');
  await sleep(400);
  const adoptedText = await ev('document.querySelector(".jr-adopted")?.textContent || ""');
  check('L2b 采纳提示带时间与采纳人', /已采纳/.test(adoptedText) && /\d\d-\d\d \d\d:\d\d/.test(adoptedText) && adoptedText.includes('张工(计划)'), adoptedText.slice(0, 70));
  const summaryText = await ev('document.querySelector(".jr-block>summary")?.textContent || ""');
  check('L2c 摘要显示台账条数', /台账 1 条/.test(summaryText), summaryText.slice(0, 60));
  const storeRaw = await ev('localStorage.getItem("' + KEY + '") || ""');
  let storeList = [];
  try { storeList = JSON.parse(storeRaw); } catch {}
  check('L2d 本机台账已写入', storeList.length === 1 && storeList[0].route === 'order-journey' && storeList[0].step === '首批少交', '条数 ' + storeList.length);
  check('L2e 采纳不改单据（页面单号仍在）', orderNumberBefore === true && await ev('document.querySelector("main")?.textContent?.includes("XS-2026-018")') === true);

  // L6 同一页重复采纳只更新一条
  await ev('document.querySelector(".jr-rerun").click()');
  await sleep(1300);
  await ev('document.querySelector(".jr-adopt").click()');
  await sleep(400);
  const afterRepeat = await ev('JSON.parse(localStorage.getItem("' + KEY + '")||"[]").length');
  const repeatText = await ev('document.querySelector(".jr-adopted")?.textContent || ""');
  check('L6 重复采纳只更新一条', afterRepeat === 1 && /已更新/.test(repeatText), '条数 ' + afterRepeat);

  // L3 切页不串台
  await ev('window.location.hash="quality-journey"');
  await sleep(1700);
  const qualityPrompt = await ev('document.querySelector(".jr-prompt textarea")?.value || ""');
  const qualitySummary = await ev('document.querySelector(".jr-block>summary")?.textContent || ""');
  const residual = await ev('document.querySelector(".jr-result")?.textContent || ""');
  check('L3a 切页后指令换成新链', qualityPrompt.includes('来料质量链') && qualityPrompt.includes('JY-2026-036'), qualityPrompt.slice(0, 26));
  check('L3b 切页后不残留上一页结论', residual === '' && /检验记录/.test(qualitySummary), residual ? residual.slice(0, 24) : '无残留');

  // L4 台账跨页可见
  await ev('document.querySelector(".jr-ledger").open=true');
  await sleep(200);
  const rows = await ev('document.querySelectorAll(".jr-ledger li").length');
  const firstRow = await ev('document.querySelector(".jr-ledger li")?.textContent || ""');
  const link = await ev('document.querySelector(".jr-ledger li a")?.getAttribute("href") || ""');
  check('L4a 台账跨页列出上一页那条', rows === 1 && firstRow.includes('订单交付链') && firstRow.includes('首批少交'), '行数 ' + rows);
  check('L4b 台账给出「去这一页」', link === '#order-journey', link);

  // L5 刷新后仍在
  await send('Page.reload');
  await sleep(1900);
  const afterReload = await ev('document.querySelector(".jr-adopted")?.textContent || ""');
  const ledgerAfterReload = await ev('document.querySelectorAll(".jr-ledger li").length');
  check('L5 刷新后台账与摘要仍在', ledgerAfterReload === 1 && /台账 1 条/.test(await ev('document.querySelector(".jr-block>summary")?.textContent || ""')), '行数 ' + ledgerAfterReload);

  // 回订单链应仍显示已采纳（同一页的记录还在）
  await ev('window.location.hash="order-journey"');
  await sleep(1700);
  const backAdopted = await ev('document.querySelector(".jr-adopted")?.textContent || ""');
  check('L5b 回原页仍显示已采纳（文案为台账留档而非刚采纳）', /已采纳|已更新/.test(backAdopted), backAdopted.slice(0, 44));

  // L7 撤销
  await ev('document.querySelector(".jr-adopted .jr-undo").click()');
  await sleep(400);
  const afterUndo = await ev('localStorage.getItem("' + KEY + '") || "[]"');
  const undoRows = await ev('document.querySelectorAll(".jr-ledger li").length');
  const undoPanel = await ev('document.querySelector(".jr-ledger-empty")?.textContent || ""');
  check('L7a 撤销后台账清零', undoRows === 0 && JSON.parse(afterUndo || '[]').length === 0, '行数 ' + undoRows);
  check('L7b 撤销后不再显示已采纳且给出空台账说明', (await ev('!!document.querySelector(".jr-adopted")')) === false && undoPanel.includes('还没有采纳过'), undoPanel.slice(0, 20));

  // L8 窄屏不溢出
  await ev('document.querySelector(".jr-block").open=true; document.querySelector(".jr-run").click()');
  await sleep(1300);
  await ev('document.querySelector(".jr-adopt").click()');
  await sleep(300);
  await send('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 2, mobile: true});
  await sleep(600);
  await ev('document.querySelector(".jr-ledger").open=true');
  await sleep(300);
  const overflow = await ev('(()=>{const doc=document.documentElement; const row=document.querySelector(".jr-ledger li"); return {page: doc.scrollWidth - doc.clientWidth, row: row ? row.scrollWidth - row.clientWidth : -1}})()');
  check('L8 390 窄屏不横向溢出', !!overflow && overflow.page <= 1 && overflow.row <= 1, JSON.stringify(overflow));

  const jsErrors = errors.filter(text => text && !/ResizeObserver/.test(text));
  check('L9 无运行时报错', jsErrors.length === 0, jsErrors.slice(0, 2).join(' | '));

  console.log('\n---- ' + (total.length - fails) + '/' + total.length + ' 通过 ----');
  try { chrome.kill(); } catch {}
  process.exit(fails ? 1 : 0);
})();

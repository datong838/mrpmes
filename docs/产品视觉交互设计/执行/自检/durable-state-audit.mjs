// 跨刷新、跨重启的状态自检（Q59）
// 判据：
//   D1 #planning 选模板执行排程 → 出结果卡
//   D2 刷新后结果卡与提示词还在（原来是会话内存，刷新即回「暂无结果」）
//   D3 采纳 → 显示草案号；刷新后仍显示已采纳
//   D4 数据确实在磁盘：直接读 .data/chat.sqlite，workspaceState 有 sb-result/sb-adoption、scheduleDrafts 有该草案
//      （写进文件才叫「系统重启后还在」，只写 localStorage 不算）
//   D5 清掉浏览器本地后重新加载 → 仍能从 sqlite 拉回结果（模拟换浏览器/重启后首屏）
//   D6 派工：对已通过方案生成派工任务 → 刷新后任务仍在，且任务写在草案里
//   D7 全程无运行时报错
// 用法：node durable-state-audit.mjs（需 4178 dev server）
import {spawn} from 'node:child_process';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';

const require = createRequire(import.meta.url);
const here = dirname(fileURLToPath(import.meta.url));
const DB_FILE = join(here, '..', '..', '交互原型', '.data', 'chat.sqlite');

const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9390;
const BASE = 'http://127.0.0.1:4178/';
const udd = mkdtempSync(join(tmpdir(), 'chrome-durable-'));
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
const until = async (expr, ms = 9000) => {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const value = await ev(expr);
    if (value) return value;
    await sleep(250);
  }
  return null;
};
// 直接读磁盘：这是「系统重启后还在」的唯一证据
const readDb = key => {
  try {
    const {DatabaseSync} = require('node:sqlite');
    const db = new DatabaseSync(DB_FILE);
    const row = db.prepare('SELECT value FROM chat_state WHERE key = ?').get(key);
    db.close();
    return row ? JSON.parse(row.value) : null;
  } catch {
    return null;
  }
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

  // 清一次，从干净状态开始（草案与持久状态一起清，避免上一轮残留影响断言）
  await fetch(BASE + 'api/chat/reset', {method: 'POST'}).catch(() => null);
  await send('Page.navigate', {url: BASE + '#planning'});
  await sleep(2000);
  await ev('localStorage.setItem("mes-login-v1", JSON.stringify({person:"张工",factory:"一号工厂",role:"ROLE-06",roleName:"计划员"}))');
  await send('Page.reload');
  await sleep(2600);

  // D1 选模板 → 执行排程
  await ev('document.querySelectorAll(".sb-card")[1]?.click()');
  await sleep(500);
  const promptBefore = await ev('document.querySelector("#schedule-prompt")?.value || ""');
  await ev('document.querySelector(".sb-run")?.click()');
  const gotResult = await until('!!document.querySelector(".sb-result")', 9000);
  const headline = await ev('document.querySelector(".sb-headline")?.textContent || ""');
  check('D1 选模板执行排程出结果卡', !!gotResult && headline.length > 4, headline.slice(0, 40));

  // D2 刷新后仍在
  await send('Page.reload');
  await sleep(2800);
  const afterReload = await ev('document.querySelector(".sb-headline")?.textContent || ""');
  const promptAfter = await ev('document.querySelector("#schedule-prompt")?.value || ""');
  check('D2 刷新后结果卡与提示词仍在', afterReload === headline && promptAfter === promptBefore && promptBefore.length > 8,
    (afterReload === headline ? '结果一致' : '结果丢了') + ' / ' + (promptAfter === promptBefore ? '提示词一致' : '提示词丢了'));

  // D3 采纳 → 草案号；刷新后仍显示
  await ev('document.querySelector(".sb-adopt")?.click()');
  await sleep(600);
  const adoptedText = await ev('document.querySelector(".sb-adoption.is-adopted")?.textContent || ""');
  await send('Page.reload');
  await sleep(2800);
  const adoptedAfterReload = await ev('document.querySelector(".sb-adoption.is-adopted")?.textContent || ""');
  check('D3 采纳后刷新仍显示已采纳与草案号', !!adoptedText && adoptedAfterReload === adoptedText && /SC-DRAFT-/.test(adoptedAfterReload),
    adoptedAfterReload.slice(0, 50) || '没显示');

  // D4 数据在磁盘
  const stored = readDb('workspaceState');
  const draftsOnDisk = readDb('scheduleDrafts');
  const hasResult = !!(stored && stored['sb-result'] && stored['sb-result'].headline);
  const hasAdoption = !!(stored && stored['sb-adoption'] && stored['sb-adoption'].state === 'adopted');
  const draftIdOnDisk = (Array.isArray(draftsOnDisk) ? draftsOnDisk : []).map(item => item.id).find(id => /SC-DRAFT-/.test(id)) || '';
  check('D4 结果与采纳写进 sqlite 文件（重启后还在）', hasResult && hasAdoption && !!draftIdOnDisk,
    'workspaceState=' + (hasResult ? 'ok' : '缺') + ' 草案=' + (draftIdOnDisk || '缺'));

  // D5 清掉浏览器本地后重新加载：只能从 sqlite 拉回
  await ev('localStorage.removeItem("mes-workspace-state-v1")');
  await send('Page.reload');
  await sleep(3000);
  const fromDb = await ev('document.querySelector(".sb-headline")?.textContent || ""');
  check('D5 清本地后仍能从 sqlite 恢复结果（换浏览器/重启首屏）', fromDb === headline, fromDb ? fromDb.slice(0, 34) : '没恢复');

  // D6 派工任务：生成 → 刷新 → 仍在 → 写在草案里
  await ev('window.location.hash="dispatch-commitments"');
  await sleep(2600);
  const planCount = await ev('document.querySelectorAll(".dispatch-plan-panel .plan-item, .dispatch-plan-panel article").length');
  await ev('(()=>{const b=[...document.querySelectorAll(".dispatch-plan-panel button")].find(x=>x.textContent.includes("生成派工任务"));if(b){b.click();return "ok"}return "none"})()');
  await sleep(900);
  const tasksBefore = await ev('(()=>{const t=document.body.innerText;return (t.match(/PT-\\d{8}-\\d{2}/g)||[]).length})()');
  await send('Page.reload');
  await sleep(2800);
  const tasksAfter = await ev('(()=>{const t=document.body.innerText;return (t.match(/PT-\\d{8}-\\d{2}/g)||[]).length})()');
  const draftsNow = readDb('scheduleDrafts');
  const dispatched = (Array.isArray(draftsNow) ? draftsNow : []).find(item => item.status === 'dispatched');
  check('D6 派工任务刷新后仍在且写进草案', tasksBefore > 0 && tasksAfter === tasksBefore && !!dispatched && (dispatched.tasks || []).length > 0,
    '面板条目 ' + (planCount ?? '?') + ' · 任务 ' + tasksBefore + '→' + tasksAfter + ' · 落盘 ' + ((dispatched?.tasks || []).length || 0));

  const jsErrors = errors.filter(text => text && !/ResizeObserver/.test(text));
  check('D7 无运行时报错', jsErrors.length === 0, jsErrors.slice(0, 2).join(' | '));

  console.log('\n---- ' + (total.length - fails) + '/' + total.length + ' 通过 ----');
  try { chrome.kill(); } catch {}
  process.exit(fails ? 1 : 0);
})();

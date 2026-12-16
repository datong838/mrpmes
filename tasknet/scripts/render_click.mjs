// render_click.mjs — 可交互的真实渲染验收（点一下再判断）
//
// 为什么需要它：render_check.sh 只能看「打开页面时」的默认视图。客户需求页的待办清单在第二个页签里、
// 办理结果面板要点按钮才出现——静态截图永远看不到，之前的验收就只能验到「没崩」。
// 这个脚本用 CDP（Node 22 自带 WebSocket）先点一次，再取正文与截图。
//
// 用法：
//   node tasknet/scripts/render_click.mjs /page/customer-demand \
//        --click "订单未派工" --expect "未派工 [0-9]+|共 [0-9]+ 组" [--shot /tmp/x.png] [--wait 2500]
//
// 退出码：0 通过；1 不通过（会打印原因）。

import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const args = process.argv.slice(2);
const route = args[0];
if (!route || route.startsWith('--')) {
  console.error('用法: node render_click.mjs <route> [--click 文本] [--expect 正则] [--shot 路径] [--wait ms]');
  process.exit(2);
}
const pick = (name, def = '') => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : def;
};
// 支持多次 --click（按顺序点）：例如先切页签、再点一行、再切回另一个页签
const clickTexts = args.reduce((acc, a, i) => (a === '--click' && args[i + 1] ? acc.concat(args[i + 1]) : acc), []);
// 点击之后再做的下拉选择（切页签后才有那个 select 的页面用）
const lateSelects = args.reduce((acc, a, i) => (a === '--select-late' && args[i + 1] ? acc.concat(args[i + 1]) : acc), []);
// --select "标签文本|选项文本"：把某个 label 里的 select 选成指定选项（下拉无法用点击模拟）
// --do "click:文本" / "select:标签|选项" / "type:标签|值"：按 argv 顺序执行
const doSpecs = args.reduce((acc, a, i) => (a === '--do' && args[i + 1] ? acc.concat(args[i + 1]) : acc), []);
const selectSpecs = args.reduce((acc, a, i) => (a === '--select' && args[i + 1] ? acc.concat(args[i + 1]) : acc), []);
// --type "占位符或标签|要输入的值"：给 input/textarea 赋值（React 受控组件需走原生 setter + input 事件）
const typeSpecs = args.reduce((acc, a, i) => (a === '--type' && args[i + 1] ? acc.concat(args[i + 1]) : acc), []);
const clickText = clickTexts[0] || '';
const expect = pick('expect');
const waitFor = pick('wait-for');   // 等页面上出现这个正则再判定（数据异步回来的页面必用）
const printText = pick('print-text');
const printNet = pick('print-net');   // 记录本页发出的 /api/ 请求（URL+状态），供 417 页结案审计用
const absent = pick('absent');   // 页面上**不许**出现的正则（用来钉住已清掉的假数据）
const shot = pick('shot', `/tmp/mes-render/click${route.replace(/[^a-z0-9]+/gi, '_')}.png`);
const waitMs = Number(pick('wait', '2500'));
const waitBefore = Number(pick('wait-before', '0'));   // 点击前先等异步数据（列表类页面必用）
const base = pick('base', 'http://localhost:5173');
const url = `${base}/#${route}`;
const port = 9300 + Math.floor(Math.random() * 400);
const profile = `/tmp/mes-click-${process.pid}`;

if (!existsSync(CHROME)) { console.error(`找不到 Chrome: ${CHROME}`); process.exit(2); }
mkdirSync('/tmp/mes-render', { recursive: true });

const fail = (msg) => { console.log(`  ❌ ${msg}`); cleanup(); process.exit(1); };
let chrome = null;
function cleanup() {
  try { chrome?.kill('SIGKILL'); } catch {}
  try { rmSync(profile, { recursive: true, force: true }); } catch {}
}

chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
  '--hide-scrollbars', '--window-size=1440,1600', '--no-first-run',
  '--remote-debugging-port=' + port, '--remote-debugging-address=127.0.0.1',
  '--user-data-dir=' + profile, 'about:blank',
], { stdio: 'ignore' });

// 等调试端口
let wsUrl = '';
for (let i = 0; i < 60; i++) {
  await sleep(250);
  try {
    const r = await fetch(`http://127.0.0.1:${port}/json/version`);
    if (r.ok) { wsUrl = (await r.json()).webSocketDebuggerUrl; break; }
  } catch {}
}
if (!wsUrl) fail('Chrome 调试端口未就绪');

const ws = new WebSocket(wsUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

let seq = 0;
const netLog = [];
const pending = new Map();
ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.method === 'Network.responseReceived') {
    const r = msg.params?.response;
    if (r && /\/api\//.test(r.url || '')) netLog.push({ url: r.url, status: r.status, mime: r.mimeType || '' });
  }
  if (msg.id && pending.has(msg.id)) {
    const { res, rej } = pending.get(msg.id);
    pending.delete(msg.id);
    msg.error ? rej(new Error(JSON.stringify(msg.error))) : res(msg.result);
  }
};
const send = (method, params = {}, sessionId) => new Promise((res, rej) => {
  const id = ++seq;
  pending.set(id, { res, rej });
  ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
});

const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
const ev = async (expression, awaitPromise = false) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise, returnByValue: true }, sessionId);
  if (r.exceptionDetails) {
    const msg = r.exceptionDetails.exception?.description || r.exceptionDetails.text || '未知异常';
    throw new Error('页面内 JS 执行失败：' + msg.split('\n')[0] + '\n表达式片段：' + expression.slice(0, 160));
  }
  return r;
};

await send('Page.enable', {}, sessionId);
await send('Runtime.enable', {}, sessionId);
if (printNet) await send('Network.enable', {}, sessionId);
// 调试用：在新文档里先埋异常收集器，命中「本页暂时打不开」时能带出原因
await send('Page.addScriptToEvaluateOnNewDocument', {source: "window.__errs=[];addEventListener('error',e=>window.__errs.push(String(e.message||e.error)));addEventListener('unhandledrejection',e=>window.__errs.push('REJECT '+String(e.reason)));"}, sessionId).catch(()=>{});
// 调试用：把未捕获异常与 console.error 收集起来，命中「本页暂时打不开」时输出原因
const pageErrors = [];
send('Runtime.evaluate', {expression: `(()=>{window.__errs=[];window.addEventListener('error',e=>window.__errs.push(String(e.message||e.error)));window.addEventListener('unhandledrejection',e=>window.__errs.push('REJECT '+String(e.reason)));return 1})()`, returnByValue: true}, sessionId).catch(()=>{});
await send('Page.navigate', { url }, sessionId);
await sleep(1200);

// 等 React 挂载（出现 .rp 或 main 有文字）
for (let i = 0; i < 40; i++) {
  const r = await ev('document.body.innerText.trim().length');
  if ((r.result?.value ?? 0) > 120) break;
  await sleep(250);
}

if (waitBefore > 0) await sleep(waitBefore);

const applySelect = async (spec) => {
  const [labelWant, optWant] = spec.split('|');
  const done = await ev(`(() => {
    const lw = ${JSON.stringify(labelWant ?? '')}, ow = ${JSON.stringify(optWant ?? '')};
    const vis = (n) => n.offsetParent !== null || n.getClientRects().length > 0;
    const labels = [...document.querySelectorAll('label')].filter(n => vis(n) && (n.innerText || '').includes(lw));
    const host = labels.find(n => n.querySelector('select'));
    const sel = host ? host.querySelector('select') : null;
    if (!sel) return 'NO_SELECT';
    const opt = [...sel.options].find(o => (o.textContent || '').trim() === ow) || [...sel.options].find(o => (o.textContent || '').includes(ow));
    if (!opt) return 'NO_OPTION:' + [...sel.options].map(o => o.textContent.trim()).join('/');
    const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set;
    setter.call(sel, opt.value);
    sel.dispatchEvent(new Event('input', { bubbles: true }));
    sel.dispatchEvent(new Event('change', { bubbles: true }));
    return 'SELECTED:' + opt.textContent.trim();
  })()`);
  const v = done.result?.value ?? '';
  if (v.startsWith('NO_SELECT') || v.startsWith('NO_OPTION')) fail('下拉选择失败「' + spec + '」：' + v);
  console.log('  · 已选择：' + v.replace('SELECTED:', ''));
  await sleep(400);
};

for (const spec of selectSpecs) await applySelect(spec);

const applyType = async (spec) => {
  const [findWant, val] = spec.split('|');
  const done = await ev(`(() => {
    const fw = ${JSON.stringify(findWant ?? '')}, v = ${JSON.stringify(val ?? '')};
    const vis = (n) => n.offsetParent !== null || n.getClientRects().length > 0;
    const fields = [...document.querySelectorAll('input, textarea')].filter(vis);
    const hit = fields.find(n => (n.placeholder || '') === fw) || fields.find(n => (n.placeholder || '').includes(fw))
      || fields.find(n => (n.closest('label')?.innerText || '').includes(fw));
    if (!hit) return 'NO_FIELD';
    const proto = hit.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
    setter.call(hit, v);
    hit.dispatchEvent(new Event('input', { bubbles: true }));
    hit.dispatchEvent(new Event('change', { bubbles: true }));
    return 'TYPED:' + (hit.placeholder || hit.tagName);
  })()`);
  const v = done.result?.value ?? '';
  if (v === 'NO_FIELD') fail('找不到可输入的框「' + findWant + '」');
  console.log('  · 已输入：' + v.replace('TYPED:', '') + ' ← ' + (val ?? ''));
  await sleep(400);
};

for (const spec of typeSpecs) await applyType(spec);

const doClick = async (clickText) => {
  // NOTE: 注入页面执行的函数体里只允许 ASCII 注释，且不能有裸换行/反引号（会把模板打断）
  const clicked = await ev(`(() => {
    const want = ${JSON.stringify(clickText)};
    const vis = (n) => n.offsetParent !== null || n.getClientRects().length > 0;
    const cand = [...document.querySelectorAll('button, [role="tab"], a, summary, label, td, li')]
      .filter(n => vis(n) && (n.innerText || '').trim());
    const rank = (n) => (n.tagName === 'BUTTON' || n.getAttribute('role') === 'tab') ? 0 : 1;
    const exact = cand.filter(n => (n.innerText || '').trim() === want).sort((a, b) => rank(a) - rank(b));
    // partial match: pick the LONGEST text that contains want, so task button beats group chip
    const partial = cand.filter(n => (n.innerText || '').includes(want))
      .sort((a, b) => (b.innerText || '').trim().length - (a.innerText || '').trim().length || rank(a) - rank(b));
    const hit = exact[0] || partial[0];
    if (!hit) return 'NOT_FOUND';
    hit.scrollIntoView({ block: 'center' });
    hit.click();
    return 'CLICKED:' + hit.tagName + ':' + (hit.innerText || '').trim().slice(0, 20);
  })()`);
  const v = clicked.result?.value ?? '';
  if (v === 'NOT_FOUND') {
    const all = await ev('[...document.querySelectorAll("button")].filter(b=>b.offsetParent!==null).map(b=>b.innerText.trim()).filter(Boolean).slice(0,40).join(" | ")');
    fail('找不到可点击的可见元素「' + clickText + '」；可见按钮有：' + (all.result?.value ?? ''));
  }
  console.log('  · 已点击：' + v.replace('CLICKED:', ''));
  await sleep(Math.max(700, Math.round(waitMs / 2)));
};

for (const clickText of clickTexts) await doClick(clickText);

for (const spec of lateSelects) await applySelect(spec);

// --do "click:下一步" --do "select:岗位|操作工" --do "click:进入工作台"
// 按 argv 顺序执行动作。原来的 --click/--select 是"先做完所有 select 再做所有 click"，
// 表达不了「第一步选人 → 点下一步 → 第二步选岗位 → 点进入」这种真实流程（2026-12-12 F11 需要）。
for (const step of doSpecs) {
  const sep = step.indexOf(':');
  if (sep < 0) fail('--do 需要 "动作:参数" 形式，收到 ' + step);
  const kind = step.slice(0, sep);
  const arg = step.slice(sep + 1);
  if (kind === 'click') await doClick(arg);
  else if (kind === 'select') await applySelect(arg);
  else if (kind === 'type') await applyType(arg);
  else fail('未知 --do 动作：' + kind);
}

// 等异步数据回来：① 出现 --wait-for 的正则 ② 没有「加载中/读取中」字样 ③ 正文长度稳定
let lastLen = -1;
for (let i = 0; i < 40; i++) {
  const t = (await ev('document.body.innerText')).result?.value ?? '';
  const busy = /加载中|正在读取|读取中/.test(t);
  const matched = !waitFor || new RegExp(waitFor).test(t);
  if (!busy && matched && t.length === lastLen) break;
  lastLen = t.length;
  await sleep(400);
}

const text = (await ev('document.body.innerText')).result?.value ?? '';
const crash = /本页暂时打不开|is not defined|Cannot read propert|Minified React error/.test(text);
const jsErr = await ev('window.__err || ""');
if (crash) {
  const errs = await ev('JSON.stringify((window.__errs||[]).slice(0,3))').catch(() => null);
  const detail = errs?.result?.value || '';
  fail(`页面出现错误面板：${(text.match(/本页暂时打不开[^\n]*/) || [text.slice(0, 120)])[0]}${detail && detail !== '[]' ? ' ｜ 运行时异常：' + detail : ''}`);
}
if (jsErr.result?.value) fail(`页面 JS 报错：${jsErr.result.value}`);

// 路由没命中 = 页面根本没渲染。此时 --absent 必然"通过"、正文也可能 >200 字（404 有标题和说明），
// 是最容易骗过判据的假绿。2026-12-12 F10 实测：/page/role-home 是 404，--absent 照样报 ✅。
const notFound = await ev('!!document.querySelector(\'[data-testid="not-found"]\')');
if (notFound.result?.value === true) {
  const hit = (text.match(/No route matched:[^\n]*/) || [])[0] || '';
  fail(`路由未命中（404 页），本页未渲染：${hit} —— --absent/--expect 在这种页上无意义`);
}

if (printNet) {
  writeFileSync(printNet, JSON.stringify(netLog, null, 1));
  console.log(`  · 网络请求 ${netLog.length} 条已写入 ${printNet}`);
}

if (printText) {
  const { writeFileSync: wf } = await import('node:fs');
  wf(printText, text);
  console.log('  · 正文已写入 ' + printText);
}

const len = text.trim().length;
if (len < 200) fail(`正文仅 ${len} 字，近似白屏`);
console.log(`  ✅ 渲染正文 ${len} 字`);

if (expect) {
  const re = new RegExp(expect);
  const m = text.match(re);
  if (!m) fail(`没命中 /${expect}/`);
  console.log(`  ✅ 命中 /${expect}/ → 「${m[0]}」`);
}

if (absent) {
  const re2 = new RegExp(absent);
  const hit = text.match(re2);
  if (hit) fail(`页面上仍出现 /${absent}/ → 「${hit[0]}」`);
  console.log(`  ✅ 页面不含 /${absent}/`);
}

const cap = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true }, sessionId);
writeFileSync(shot, Buffer.from(cap.data, 'base64'));
console.log(`  ✅ 截图 ${shot}（${Math.round(Buffer.from(cap.data, 'base64').length / 1024)} KB）`);
console.log('  结论：通过');
cleanup();
process.exit(0);

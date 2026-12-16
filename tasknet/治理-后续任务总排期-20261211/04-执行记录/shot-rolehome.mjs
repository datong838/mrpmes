/**
 * shot-rolehome.mjs —— 「我的工作」页面取文本/截图（CDP，复用隔离调试 Chrome 9223）
 *
 * 用法：node shot-rolehome.mjs <roleId> <岗位名> <员工姓名> <工号> <输出前缀>
 * 例：  node shot-rolehome.mjs ROLE-25 企业管理 刘海峰 140101001 /tmp/rh25
 *
 * 产出：<前缀>.png（整页截图）+ <前缀>.txt（body.innerText，供断言用）
 * 依赖：调试 Chrome 已在 9223 常驻（cloud/server/scripts/start-debug-chrome.sh），
 *       vite 在 5173。登录态用 localStorage `mes-login-v1` 注入，不改任何真实会话。
 */
import http from 'node:http';
import fs from 'node:fs';

const CDP_HOST = '127.0.0.1', CDP_PORT = 9223, BASE = 'http://localhost:5173';

function httpJson(method, path) {
  return new Promise((res, rej) => {
    const req = http.request({ host: CDP_HOST, port: CDP_PORT, path, method, headers: { 'Content-Type': 'application/json' } }, (r) => {
      let b = ''; r.on('data', (d) => (b += d)); r.on('end', () => { try { res(JSON.parse(b)); } catch { res(b); } });
    });
    req.on('error', rej); req.end();
  });
}

const [, , roleId = 'ROLE-25', roleName = '企业管理', person = '刘海峰', code = '140101001', outPrefix = '/tmp/rolehome'] = process.argv;
const LOGIN = { person, factory: '旭德铝制品', role: roleId, roleName, employeeCode: code };

const tg = await httpJson('PUT', '/json/new?' + encodeURIComponent(BASE + '/'));
if (!tg || !tg.webSocketDebuggerUrl) { console.error('CDP 不可用：请先启动调试 Chrome（9223）'); process.exit(2); }

const ws = new WebSocket(tg.webSocketDebuggerUrl);
let id = 0; const pending = new Map();
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); } });
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });

try {
  await new Promise((res, rej) => { ws.addEventListener('open', res); setTimeout(() => rej(new Error('ws timeout')), 8000); });
  await send('Page.enable'); await send('Runtime.enable');
  await send('Runtime.evaluate', { expression: `localStorage.setItem('mes-login-v1', ${JSON.stringify(JSON.stringify(LOGIN))})` });
  await send('Page.navigate', { url: BASE + '/#/' });
  await new Promise((r) => setTimeout(r, 3800));
  await send('Runtime.evaluate', { expression: 'window.scrollTo(0,0)' });
  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
  if (shot?.data) fs.writeFileSync(`${outPrefix}.png`, Buffer.from(shot.data, 'base64'));
  const txt = await send('Runtime.evaluate', { expression: 'document.body.innerText', returnByValue: true });
  fs.writeFileSync(`${outPrefix}.txt`, String(txt?.result?.value ?? ''));
  console.log('saved', `${outPrefix}.png`, `${outPrefix}.txt`);
} finally {
  httpJson('GET', '/json/close/' + tg.id).catch(() => {});
  try { ws.close(); } catch { /* ignore */ }
}

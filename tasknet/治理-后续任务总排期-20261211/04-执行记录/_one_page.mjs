import http from 'node:http';
import fs from 'node:fs';
const CDP = 'http://127.0.0.1:9223', BASE = 'http://localhost:5173';
const route = process.argv[2] || '/', out = process.argv[3] || '/tmp/one.txt';
const LOGIN = { person: '仇广霞', factory: '旭德铝制品', role: 'ROLE-06', roleName: '计划员', employeeCode: '190320005' };
const j = (m, p) => new Promise((res, rej) => {
  const req = http.request(CDP + p, { method: m, headers: { 'Content-Type': 'application/json' } }, r => {
    let b = ''; r.on('data', d => b += d); r.on('end', () => { try { res(JSON.parse(b)); } catch { res(b); } });
  }); req.on('error', rej); req.end();
});
const tg = await j('PUT', '/json/new?' + encodeURIComponent(BASE + '/'));
const ws = new WebSocket(tg.webSocketDebuggerUrl);
let id = 0; const pend = new Map();
ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m.result); pend.delete(m.id); } });
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async x => (await send('Runtime.evaluate', { expression: x, returnByValue: true }))?.result?.value;
await new Promise((res, rej) => { ws.addEventListener('open', res); setTimeout(() => rej(new Error('ws')), 8000); });
await send('Page.enable'); await send('Runtime.enable');
await ev(`localStorage.setItem('mes-login-v1', ${JSON.stringify(JSON.stringify(LOGIN))})`);
await send('Page.navigate', { url: BASE + '/#' + route });
await new Promise(r => setTimeout(r, 2600));
await ev("document.querySelectorAll('details').forEach(d=>d.open=true)");
await new Promise(r => setTimeout(r, 400));
fs.writeFileSync(out, String(await ev('document.body.innerText') || ''));
await j('GET', '/json/close/' + tg.id).catch(() => {});
ws.close();

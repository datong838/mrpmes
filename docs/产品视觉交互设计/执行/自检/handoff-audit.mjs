// 三向交接专项自检（客户复审第 6 条）
// 发起方 @ 同事 → 定向落到该岗位协作群 → 接收方看到提醒与原话题 → 回执写回原话题 → 换回发起方能看见。
// 交接记录必须跨「换登录人 = 整页重建」存活，这一条是本脚本的核心断言。
import {spawn} from 'node:child_process';
import {mkdtempSync} from 'node:fs';
import {createRequire} from 'node:module';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const require = createRequire(import.meta.url);
const SQLITE = join(import.meta.dirname, '..', '..', '交互原型', '.data', 'chat.sqlite');
// 直接读 sqlite 文件：光看 localStorage 不能证明「落盘」，这是本轮的关键证物。
const readSqlite = key => {
  try {
    const {DatabaseSync} = require('node:sqlite');
    const db = new DatabaseSync(SQLITE, {readOnly: true});
    const row = db.prepare('SELECT value FROM chat_state WHERE key = ?').get(key);
    db.close();
    return row ? JSON.parse(row.value) : null;
  } catch {
    return null;
  }
};

const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9371;
const udd = mkdtempSync(join(tmpdir(), 'chrome-handoff-'));
const chrome = spawn(CH, ['--headless=new', '--no-sandbox', '--disable-setuid-sandbox', '--disable-crash-reporter',
  '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${PORT}`, `--user-data-dir=${udd}`, '--window-size=1440,900', 'about:blank'], {stdio: 'ignore'});
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, id = 0; const pending = new Map(); const errors = [];
const send = (m, p = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, {res, rej}); ws.send(JSON.stringify({id: i, method: m, params: p})); });
const ev = async e => { const r = await send('Runtime.evaluate', {expression: e, returnByValue: true, awaitPromise: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 250)); return r.result?.value; };

(async () => {
  for (let i = 0; i < 60; i++) {
    try { const l = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); const p = l.find(t => t.type === 'page'); if (p?.webSocketDebuggerUrl) { ws = new WebSocket(p.webSocketDebuggerUrl); break; } } catch {}
    await sleep(250);
  }
  await new Promise(r => ws.addEventListener('open', r, {once: true}));
  ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { const {res, rej} = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result); }
    if (m.method === 'Runtime.exceptionThrown') errors.push(String(m.params?.exceptionDetails?.exception?.description || '').slice(0, 150)); });
  await send('Page.enable'); await send('Runtime.enable');

  let fails = 0; const check = (n, ok, d = '') => { if (!ok) { fails++; console.log(`FAIL ${n} ${d}`); } else console.log(`PASS  ${n}${d ? '  ' + d : ''}`); };
  const input = v => ev(`(()=>{const t=document.getElementById('mes-chat-input');if(!t)return false;const s=Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype,'value').set;s.call(t,${JSON.stringify(v)});t.dispatchEvent(new Event('input',{bubbles:true}));return true})()`);
  const doSend = () => ev(`(()=>{const b=document.querySelector('.mes-chat-inline-send');if(b&&!b.disabled)b.click();return !!b})()`);
  const openChat = async () => { await ev(`(()=>{const l=document.querySelector('.mes-chat-launch');if(l)l.click();return true})()`); await sleep(600); };
  const login = async (person, role, roleName) => {
    await ev(`localStorage.setItem('mes-login-v1',JSON.stringify({person:${JSON.stringify(person)},factory:'一号工厂',role:${JSON.stringify(role)},roleName:${JSON.stringify(roleName)}}))`);
    await send('Page.navigate', {url: `http://127.0.0.1:4178/?v=${Date.now()}#sales-journey`});
    await sleep(3200);
  };
  const readStore = () => ev(`(()=>{try{return JSON.parse(localStorage.getItem('mes-chat-handoffs-v1')||'[]')}catch(e){return 'BAD'}})()`);

  // ── 起点：清空上一轮（sqlite + 浏览器本地），李伟(销售) 登录 ──
  await fetch('http://127.0.0.1:4178/api/chat/reset', {method: 'POST'}).catch(() => null);
  await send('Page.navigate', {url: `http://127.0.0.1:4178/?v=${Date.now()}#sales-journey`});
  await sleep(3000);
  await ev(`localStorage.removeItem('mes-chat-handoffs-v1');localStorage.removeItem('mes-chat-messages-v1')`);
  await login('李伟', 'ROLE-01', '销售业务员');
  await openChat();
  const inSales = await ev(`(()=>{const h=document.querySelector('.mes-chat-head strong')?.textContent||'';return h})()`);
  check('H0 销售身份进入销售协作群', inSales.includes('销售协作群'), inSales);

  // ── 1. 发起方 @ 跨群同事（张工属于生产协作群，不在销售群） ──
  await input('@张工 第二批 8 吨的排产请核对一下，确认后我这边再发运');
  await doSend();
  await sleep(900);
  const notice = await ev(`(()=>[...document.querySelectorAll('.mes-chat-bubble p')].map(p=>p.textContent).filter(t=>t.includes('已交接给')).slice(-1)[0]||'')()`);
  check('H1 发起方看到交接去向（点名协作群）', notice.includes('张工(计划)') && notice.includes('生产协作群'), (notice || '').slice(0, 70));
  const store1 = await readStore();
  const record = Array.isArray(store1) ? store1.find(item => item.to === '张工') : null;
  check('H2 交接记录落盘且定向到生产协作群', !!record && record.group === 'production' && record.scope === 'cross', JSON.stringify(record && {to: record.to, group: record.group, scope: record.scope}));
  check('H3 手打 @张工（不带岗位后缀）也算提及', !!record, record ? '已识别' : '未识别');
  await sleep(1200);
  const sqliteHandoffs = readSqlite('handoffs');
  const inSqlite = Array.isArray(sqliteHandoffs) ? sqliteHandoffs.find(item => item.to === '张工') : null;
  check('H3b 交接记录写入 sqlite 文件', !!inSqlite && inSqlite.group === 'production', inSqlite ? 'chat.sqlite 已有记录' : `未读到 ${SQLITE}`);

  // ── 2. 换登录人：张工（整页重建，交接记录必须还在） ──
  await login('张工', 'ROLE-06', '计划员');
  await openChat();
  const inbox = await ev(`(()=>{const box=document.querySelector('.mes-chat-inbox');return box?box.textContent.replace(/\\s+/g,' ').trim():''})()`);
  check('H4 换登录人 + 刷新后提醒仍在', inbox.includes('@ 你的交接'), (inbox || '').slice(0, 60));

  // ── 3. 点「去处理」→ 落到生产协作群，看到原话题 ──
  await ev(`(()=>{const b=document.querySelector('.mes-chat-inbox button');if(b)b.click();return !!b})()`);
  await sleep(700);
  const landed = await ev(`(()=>({head:document.querySelector('.mes-chat-head strong')?.textContent||'',src:[...document.querySelectorAll('.mes-chat-message small')].some(s=>s.textContent.includes('交接原话题')),box:!!document.querySelector('.mes-chat-receipt-box')}))()`);
  check('H5 一键落到接收方协作群', landed.head.includes('生产协作群'), landed.head);
  check('H6 接收方看到原话题（带来源群）', landed.src, String(landed.src));
  check('H7 原话题下有回执入口', landed.box, String(landed.box));

  // ── 4. 回执写回原话题 ──
  await ev(`(()=>{const i=document.querySelector('.mes-chat-receipt-box input');if(!i)return false;const s=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set;s.call(i,'排产已核，W48 两个台班顺延到 W49，不影响交付');i.dispatchEvent(new Event('input',{bubbles:true}));return true})()`);
  await ev(`(()=>{const b=document.querySelector('.mes-chat-receipt-send');if(b)b.click();return !!b})()`);
  await sleep(800);
  const afterReceipt = await ev(`(()=>({msg:[...document.querySelectorAll('.mes-chat-message')].some(m=>m.textContent.includes('W48 两个台班顺延')),inbox:!!document.querySelector('.mes-chat-inbox')}))()`);
  check('H8 回执出现在原话题下', afterReceipt.msg, String(afterReceipt.msg));
  check('H9 回执后提醒条自动消失', !afterReceipt.inbox, afterReceipt.inbox ? '提醒条还在' : '已消失');
  const store2 = await readStore();
  const done = Array.isArray(store2) ? store2.find(item => item.to === '张工') : null;
  check('H10 回执状态落盘', !!done && done.replied === true && String(done.replyText).includes('W48'), JSON.stringify(done && {replied: done.replied}));
  await sleep(1200);
  const sqliteAfter = readSqlite('handoffs');
  const sqliteDone = Array.isArray(sqliteAfter) ? sqliteAfter.find(item => item.to === '张工') : null;
  check('H10b 回执写回 sqlite 文件', !!sqliteDone && sqliteDone.replied === true, sqliteDone ? 'chat.sqlite replied=true' : '未读到回执');
  const sqliteMessages = readSqlite('messages');
  const sqliteChat = sqliteMessages && sqliteMessages.production ? JSON.stringify(sqliteMessages.production) : '';
  check('H10c 群聊消息本身也在 sqlite 里', sqliteChat.includes('W48 两个台班顺延'), sqliteChat ? `生产群 ${sqliteMessages.production.length} 条` : '未读到消息');

  // ── 5. 换回发起方：能看到回执 ──
  await login('李伟', 'ROLE-01', '销售业务员');
  await openChat();
  const backToSales = await ev(`(()=>document.querySelector('.mes-chat-head strong')?.textContent||'')()`);
  check('H11 换回销售身份仍在销售协作群', backToSales.includes('销售协作群'), backToSales);
  // 手动切到生产协作群看回执
  await ev(`(()=>{const items=[...document.querySelectorAll('.mes-chat-side-item')];const t=items.find(b=>b.textContent.includes('生产协作群'));if(t)t.click();return !!t})()`);
  await sleep(700);
  const receiptSeen = await ev(`(()=>[...document.querySelectorAll('.mes-chat-bubble p')].filter(p=>p.textContent.startsWith('排产已核')).length)()`);
  check('H12 发起方在生产群看到对方回执（只一条）', receiptSeen === 1, `命中 ${receiptSeen} 条`);

  // ── 6. 无关角色：王芳进生产群，不应看到这条交接的原话题 ──
  await login('王芳', 'ROLE-02', '客服跟单');
  await openChat();
  await ev(`(()=>{const items=[...document.querySelectorAll('.mes-chat-side-item')];const t=items.find(b=>b.textContent.includes('生产协作群'));if(t)t.click();return !!t})()`);
  await sleep(800);
  const outsider = await ev(`(()=>({src:[...document.querySelectorAll('.mes-chat-message small')].some(s=>s.textContent.includes('交接原话题')),inbox:!!document.querySelector('.mes-chat-inbox')}))()`);
  check('H13 无关角色看不到他人原话题', !outsider.src, String(outsider.src));
  check('H14 无关角色没有待回执提醒', !outsider.inbox, String(outsider.inbox));

  check('H15 无运行时报错', errors.length === 0, errors.slice(0, 2).join(' | '));
  console.log(`\n--- 三向交接 ---\n失败项合计 ${fails}`);
  ws.close(); chrome.kill();
  process.exit(fails ? 1 : 0);
})().catch(async error => { console.log('脚本异常', error.message); chrome.kill(); process.exit(2); });

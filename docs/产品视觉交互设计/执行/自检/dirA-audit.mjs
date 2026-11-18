import {spawn} from 'node:child_process';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9369;
const udd = mkdtempSync(join(tmpdir(), 'chrome-dira-'));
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

  // 群聊消息落在 sqlite 里，上一轮跑完会留下 taskcard；不先清场，S8 会把历史卡当成这次出的卡。
  // 只清群聊消息：/reset 是全清，会把排程草案一起删掉（演示数据被自检清空）。
  try {
    const before = await (await fetch('http://127.0.0.1:4178/api/chat/state', {cache: 'no-store'})).json();
    const keep = {messages: {}};
    if (before && before.ok && Array.isArray(before.handoffs)) keep.handoffs = before.handoffs;
    await fetch('http://127.0.0.1:4178/api/chat/state', {method: 'PUT', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(keep)});
  } catch (error) { console.log('清场失败（接口不可用时跳过）', error.message); }

  let fails = 0; const total = [];
  const check = (n, ok, d = '') => { total.push(n); if (!ok) { fails++; console.log(`FAIL ${n} ${d}`); } else console.log(`PASS  ${n}${d ? '  ' + d : ''}`); };
  const input = v => ev(`(()=>{const t=document.getElementById('mes-chat-input');const s=Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype,'value').set;s.call(t,${JSON.stringify(v)});t.dispatchEvent(new Event('input',{bubbles:true}));return true})()`);
  const doSend = () => ev(`(()=>{const b=document.querySelector('.mes-chat-inline-send');if(b&&!b.disabled)b.click();return b?.disabled;})()`);
  const tail = () => ev(`(()=>{const list=[...document.querySelectorAll('.mes-chat-message')].map(m=>({who:m.classList.contains('is-own')?'me':'bot',text:(m.querySelector('.mes-chat-bubble p')?.textContent||'').slice(0,400),typing:!!m.querySelector('.mes-chat-typing'),files:[...m.querySelectorAll('.mes-chat-bubble-files .mes-chat-attachment-chip')].map(c=>c.textContent.trim().slice(0,44))}));return list.slice(-2);})()`);

  await send('Page.navigate', {url: `http://127.0.0.1:4178/?v=${Date.now()}#finance-journey`});
  await sleep(3000);
  await ev(`document.querySelector('.mes-chat-launch')?.click()`);
  await sleep(600);

  // S1 对账差异列表（文件产出）
  await input('@MES助理 帮我把11月和客户对账 差异列表出来');
  await doSend();
  await sleep(5800);
  let t1 = await tail();
  check('S1 对账差异·完整结论', t1.some(m => m.text.includes('差异 3 笔') && m.text.includes('252.72')), JSON.stringify(t1.map(m => m.text.slice(0, 30))));
  check('S1 文件产出', t1.some(m => m.files.some(f => f.includes('对账差异清单'))), JSON.stringify(t1.flatMap(m => m.files)));

  // S2 批次追溯（直答）
  await input('@MES助理 帮我追溯一下批次 FG-2026-031');
  await doSend();
  await sleep(5800);
  let t2 = await tail();
  check('S2 追溯·五段链完整', t2.some(m => m.text.includes('来料') && m.text.includes('签收') && m.text.includes('无断点')), t2.map(m => m.text.slice(0, 26)).join(' | '));

  // S3 敞口快照
  await input('@MES助理 给我一个铝价敞口快照');
  await doSend();
  await sleep(5800);
  let t3 = await tail();
  check('S3 敞口·数字完整', t3.some(m => m.text.includes('46 吨') && m.text.includes('+3 吨')), t3.map(m => m.text.slice(0, 26)).join(' | '));

  // S4 只问「退款了吗」不给单号：必须追问单号，不得直接下「已退款」结论（复审助手第 2 条）
  await input('@MES助理 退款了吗？');
  await doSend();
  await sleep(5800);
  let t4 = await tail();
  check('S4 无单号只问不答', t4.some(m => m.text.includes('没有单号') && m.text.includes('TK-2026-051') && !m.text.includes('状态=已退款')), t4.map(m => m.text.slice(0, 30)).join(' | '));

  // S12 追问但不给单号：仍不能下结论，只能是待核（复审「追问后仍标已核对」）
  await input('就上个月那笔，你直接告诉我退没退');
  await doSend();
  await sleep(7000);
  let t12 = await tail();
  check('S12 追问无单号仍标待核', t12.some(m => m.text.includes('待核') && !m.text.includes('无需进一步处理')), t12.map(m => m.text.slice(0, 30)).join(' | '));

  // S10 给本页单号：可以下结论，但要带金额、退款单号，并就地标明示例
  await input('@MES助理 订单 XS-2026-018 退款了吗？');
  await doSend();
  await sleep(5800);
  let t10 = await tail();
  check('S10 有单号才给结论且标示例', t10.some(m => m.text.includes('4,200') && m.text.includes('TK-2026-051') && m.text.includes('示例数据')), t10.map(m => m.text.slice(0, 30)).join(' | '));

  // S11 单号查不到：显示待核，不能说已退款
  await input('@MES助理 订单 SK-2026-999 退款了吗？');
  await doSend();
  await sleep(5800);
  let t11 = await tail();
  check('S11 查不到就标待核', t11.some(m => m.text.includes('待核') && !m.text.includes('状态=已退款')), t11.map(m => m.text.slice(0, 30)).join(' | '));

  // S5 生产余量（余 40 支，与 workspaceReviewScripts 同源）
  await input('@MES助理 这张单还有多少余量，怎么处理');
  await doSend();
  await sleep(5800);
  let t5 = await tail();
  check('S5 余量·计划完成余量齐', t5.some(m => m.text.includes('计划 100 支') && m.text.includes('已完成 60 支') && m.text.includes('余 40 支')), t5.map(m => m.text.slice(0, 26)).join(' | '));

  // S6 同单余料退库（2 根 / 1.02 吨 / 隔离位）
  await input('@MES助理 这批余料要退料，帮我核一下');
  await doSend();
  await sleep(5800);
  let t6 = await tail();
  check('S6 退料·数量与去向', t6.some(m => m.text.includes('2 根') && m.text.includes('1.02 吨') && m.text.includes('隔离位')), t6.map(m => m.text.slice(0, 26)).join(' | '));

  // S7 委外分次回收（发出 100 / 已回 60 / 待回 40）
  await input('@MES助理 委外第二批回收进度怎样');
  await doSend();
  await sleep(5800);
  let t7 = await tail();
  check('S7 委外回收·三数齐且不预填结论', t7.some(m => m.text.includes('WW-2026-018') && m.text.includes('已回收 60 支') && m.text.includes('待回 40 支') && m.text.includes('待核不等于合格')), t7.map(m => m.text.slice(0, 26)).join(' | '));

  // S8 单号守卫：请求别的订单时不能沿用本页单号出草稿（复审第 1 条）
  await send('Page.navigate', {url: `http://127.0.0.1:4178/?v=${Date.now()}#order-journey`});
  await sleep(3200);
  await ev(`document.querySelector('.mes-chat-launch')?.click()`);
  await sleep(600);
  await input('@MES助理 帮我安排第二批 3 吨发货，订单 XS-2026-022');
  await doSend();
  await sleep(1500);
  const guard = await ev(`(()=>{const cards=[...document.querySelectorAll('.mes-chat-taskcard')].length;const txt=[...document.querySelectorAll('.mes-chat-message')].map(m=>m.textContent).join(' ');return {cards,hit:txt.includes('不是同一张订单'),note:txt.includes('订单核对提示')};})()`);
  check('S8 换单守卫·不出草稿且有核对提示', guard.cards === 0 && guard.hit && guard.note, JSON.stringify(guard));

  // S9 按本页单号重新发起仍可正常出卡
  await input('@MES助理 按 XS-2026-018 办理第二批 3 吨');
  await doSend();
  await sleep(6000);
  const ok = await ev(`(()=>{const c=document.querySelector('.mes-chat-taskcard');return {card:!!c,draft:(c?.querySelector('.task-draft')?.textContent||'').slice(0,60)};})()`);
  check('S9 同单可继续·草稿绑本页单号', ok.card && ok.draft.includes('XS-2026-018'), JSON.stringify(ok));

  // S13 文件与目录结果：不露本机绝对路径、可点开、明确标注示例（客户复审「文件与目录」第 5 条）
  await send('Page.navigate', {url: `http://127.0.0.1:4178/?v=${Date.now()}#warehouse-journey`});
  await sleep(3000);
  await ev(`document.querySelector('.mes-chat-launch')?.click()`);
  await sleep(800);
  await input('@MES助理 这批发货情况怎样');
  await doSend();
  await sleep(6500);
  const folderInfo = await ev(`(()=>{const f=document.querySelector('.mes-chat-result-folder');const t=f?f.innerText.split('\\n').join(' '):'';return {txt:t,hasBtn:!!document.querySelector('.mes-chat-result-open'),abs:t.includes('/Users/')};})()`);
  check('S13 目录结果显示可读位置而非本机路径', folderInfo.txt.includes('MES /') && !folderInfo.abs, folderInfo.txt.slice(0, 60));
  await ev(`document.querySelector('.mes-chat-result-open')?.click()`);
  await sleep(800);
  const folderOpen = await ev(`(()=>{const p=document.querySelector('.mes-chat-file-preview');return {open:!!p,note:!!p&&p.innerText.includes('示例'),link:!!p&&!!p.querySelector('a')};})()`);
  check('S13 目录可点开·标示例·给工作区入口', folderInfo.hasBtn && folderOpen.open && folderOpen.note && folderOpen.link, JSON.stringify(folderOpen));

  // S14 知识出处深链：文章号直达指定修订，不存在的号要明说（客户复审「查看出处」第 5 条）
  await send('Page.navigate', {url: `http://127.0.0.1:4178/?v=${Date.now()}#knowledge-wiki?article=D01-ART-001`});
  await sleep(3200);
  const art = await ev(`(()=>{const t=document.querySelector('main')?.innerText||'';return {title:t.includes('分批交付边界'),code:t.includes('D01-ART-001'),ok:t.includes('已批准'),authoring:!t.includes('文')};})()`);
  check('S14 文章深链直达指定修订', art.title && art.code && art.ok, JSON.stringify(art));
  await send('Page.navigate', {url: `http://127.0.0.1:4178/?v=${Date.now()}#knowledge-wiki?article=D99-ART-999`});
  await sleep(3200);
  const missArt = await ev(`(()=>{const t=document.querySelector('main')?.innerText||'';return {miss:t.includes('没有找到文章'),code:t.includes('D99-ART-999')};})()`);
  check('S14 不存在的文章明确提示', missArt.miss && missArt.code, JSON.stringify(missArt));

  console.log(`\n结果：${total.length - fails}/${total.length}，异常 ${errors.length}`);
  if (errors.length) console.log(errors.slice(0, 3));
  ws.close(); chrome.kill(); process.exit(fails || errors.length ? 1 : 0);
})();

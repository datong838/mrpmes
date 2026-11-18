// 排程台专项自检（Q38）
// 覆盖：两个视角的数据一致性、8 张模板、提示词回填与可编辑、执行分阶段、结果四件套、采纳/退回/撤销、窄屏不溢出。
import {spawn} from 'node:child_process';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9388;
const udd = mkdtempSync(join(tmpdir(), 'chrome-sched-'));
const chrome = spawn(CH, ['--headless=new', '--no-sandbox', '--disable-setuid-sandbox', '--disable-crash-reporter',
  '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${PORT}`, `--user-data-dir=${udd}`, '--window-size=1440,1000', 'about:blank'], {stdio: 'ignore'});
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, id = 0; const pending = new Map(); const errors = [];
const send = (m, p = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, {res, rej}); ws.send(JSON.stringify({id: i, method: m, params: p})); });
const ev = async e => { const r = await send('Runtime.evaluate', {expression: e, returnByValue: true, awaitPromise: true}); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 220)); return r.result?.value; };

(async () => {
  for (let i = 0; i < 60; i++) {
    try { const l = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); const p = l.find(t => t.type === 'page'); if (p?.webSocketDebuggerUrl) { ws = new WebSocket(p.webSocketDebuggerUrl); break; } } catch {}
    await sleep(250);
  }
  await new Promise(r => ws.addEventListener('open', r, {once: true}));
  ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { const {res, rej} = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result); }
    if (m.method === 'Runtime.exceptionThrown') errors.push(String(m.params?.exceptionDetails?.exception?.description || '').slice(0, 160)); });
  await send('Page.enable'); await send('Runtime.enable');

  // 自检之间会互相影响：别的脚本会把草案改成「已派工」，导致「采纳后落盘」「刷新后仍在」偶发失败。
  // 开跑前把草案重置成一条基线，让断言可重复。
  // Q59 起「上一次的排程结果/提示词」也会跨刷新留着（这是产品要的行为），
  // 所以 S13/S14 这类「首次进入」的断言必须先把 workspaceState 清空，否则能看到上一次的模板与提示词。
  try {
    await fetch('http://127.0.0.1:4178/api/chat/state', {method: 'PUT', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({workspaceState: {}, scheduleDrafts: [{id: 'SC-DRAFT-20261118-88', at: new Date().toISOString(), templateId: 'N1', title: '基线草案（自检起点）', headline: '自检基线，不代表业务结论。', status: 'draft', events: []}]})});
  } catch (error) { console.log('基线重置失败（接口不可用时跳过）', error.message); }

  let fails = 0; const check = (n, ok, d = '') => { if (!ok) { fails++; console.log(`FAIL ${n} ${d}`); } else console.log(`PASS  ${n}${d ? '  ' + d : ''}`); };

  await send('Page.navigate', {url: `http://127.0.0.1:4178/?v=${Date.now()}#workbench`});
  await sleep(1800);
  await ev(`localStorage.setItem('mes-login-v1', JSON.stringify({person:'张工',factory:'一号工厂',role:'ROLE-06',roleName:'计划员'}))`);
  await send('Page.navigate', {url: `http://127.0.0.1:4178/?v=${Date.now()}#planning`});
  await sleep(3600);

  // ── 1. 结构 ──
  const shell = await ev(`(()=>({has:!!document.querySelector('.sb'),h1:document.querySelector('h1')?.textContent||'',h2:document.querySelector('.sb-head h2')?.textContent||'',rows:document.querySelectorAll('.sb-grow').length,blocks:document.querySelectorAll('.sb-block').length}))()`);
  check('S1 #planning 有排程台', shell.has, shell.h1);
  check('S2 标题是「今天怎么排」而不是「排程接收」', shell.h2.includes('今天怎么排'), shell.h2);
  check('S3 总览三行（三条线）', shell.rows === 3, `rows=${shell.rows}`);
  check('S4 今日共 11 个任务块（4+3+4）', shell.blocks === 11, `blocks=${shell.blocks}`);

  // ── 2. 甘特位置 ──
  const geo = await ev(`(()=>{const line=document.querySelector('.sb-nowline');const lr=line?line.getBoundingClientRect():null;const track=document.querySelector('.sb-gtrack')?.getBoundingClientRect();return {left:lr&&track?Math.round((lr.x-track.x)/track.width*1000)/10:null,blocks:[...document.querySelectorAll('.sb-block')].map(b=>{const r=b.getBoundingClientRect();const t=b.parentElement.getBoundingClientRect();return {left:Math.round((r.x-t.x)/t.width*100),w:Math.round(r.width/t.width*100)}})}})()`);
  check('S5 当前时刻竖线在 37.5%（14:00）', Math.abs(geo.left - 37.5) < 1.5, `left=${geo.left}%`);
  check('S6 任务块按时间比例落在轨道内', geo.blocks.every(b => b.left >= -1 && b.left + b.w <= 101), JSON.stringify(geo.blocks.slice(0, 3)));

  // ── 3. 按车间视角 ──
  await ev(`(()=>{const b=[...document.querySelectorAll('.sb-views button')].find(x=>x.textContent.includes('按车间'));if(b)b.click();return !!b})()`);
  await sleep(450);
  const lineView = await ev(`(()=>({head:document.querySelector('.sb-line-pick button[aria-selected=true]')?.textContent||'',rows:document.querySelectorAll('.sb-line-view tbody tr').length,load:document.querySelectorAll('.sb-line-facts strong')[1]?.textContent||''}))()`);
  check('S7 按车间默认 1# 挤压线', lineView.head.includes('EX-01'), lineView.head);
  check('S8 明细表 4 行（4 个任务）', lineView.rows === 4, `rows=${lineView.rows}`);
  check('S9 负荷与数据一致（13 小时 / 两班 16 小时）', lineView.load.includes('13 小时') && lineView.load.includes('16 小时'), lineView.load);
  await ev(`(()=>{const b=[...document.querySelectorAll('.sb-line-pick button')].find(x=>x.textContent.includes('EX-03'));if(b)b.click();return !!b})()`);
  await sleep(400);
  const line3 = await ev(`(()=>({head:document.querySelector('.sb-line-pick button[aria-selected=true]')?.textContent||'',rows:document.querySelectorAll('.sb-line-view tbody tr').length,waiting:[...document.querySelectorAll('.sb-line-view td')].some(td=>td.textContent.includes('等料'))}))()`);
  check('S10 切到 3# 线数据跟着变（含等料）', line3.head.includes('EX-03') && line3.waiting, `${line3.head} rows=${line3.rows}`);

  // ── 3.5 按班组师傅（Q39）──
  await ev(`(()=>{const b=[...document.querySelectorAll('.sb-views button')].find(x=>x.textContent.includes('班组'));if(b)b.click();return !!b})()`);
  await sleep(450);
  const crewA = await ev(`(()=>({rows:document.querySelectorAll('.sb-crew-row').length,loads:[...document.querySelectorAll('.sb-crew-load strong')].map(x=>x.textContent),states:[...document.querySelectorAll('.sb-crew-load small')].map(x=>x.textContent),skills:document.querySelectorAll('.sb-skill-tag').length,hint:document.querySelector('.sb-crew-hint')?.textContent||'',win:document.querySelector('.sb-crew-window')?.textContent||''}))()`);
  check('S10a 按班组视角列出 3 名在岗人员', crewA.rows === 3, `rows=${crewA.rows}`);
  check('S10b 每人显示「已排 / 当班可用」工时', crewA.loads.length === 3 && crewA.loads.every(t => t.includes('/ 8 小时')), JSON.stringify(crewA.loads));
  check('S10c 负荷状态分档（正常 / 满负荷 / 有余量）', crewA.states.every(t => ['正常','满负荷','有余量','超载'].includes(t)), JSON.stringify(crewA.states));
  check('S10d 技能矩阵 3 人 × 3 台机 = 9 格', crewA.skills === 9, `cells=${crewA.skills}`);
  check('S10e 给出顶岗提示（谁请假谁顶不了）', crewA.hint.includes('顶岗提示') && crewA.hint.includes('请假'), crewA.hint.slice(0, 26));
  check('S10f 标明当班窗口与每人可用工时', crewA.win.includes('08:00–16:00') && crewA.win.includes('8 小时'), crewA.win);
  await ev(`(()=>{const b=[...document.querySelectorAll('.sb-line-pick button')].find(x=>x.textContent.includes('乙班'));if(b)b.click();return !!b})()`);
  await sleep(420);
  const crewB = await ev(`(()=>({win:document.querySelector('.sb-crew-window')?.textContent||'',loads:[...document.querySelectorAll('.sb-crew-load strong')].map(x=>x.textContent)}))()`);
  check('S10g 切班组后窗口与负荷一起变', crewB.win.includes('16:00–24:00') && JSON.stringify(crewB.loads) !== JSON.stringify(crewA.loads), `${crewB.win.slice(0, 22)} ${JSON.stringify(crewB.loads)}`);

  // ── 4. 模板与提示词 ──
  const cards = await ev(`(()=>({n:document.querySelectorAll('.sb-card').length,titles:[...document.querySelectorAll('.sb-card strong')].map(x=>x.textContent)}))()`);
  check('S11 30 张场景模板（与总表一致）', cards.n === 30, cards.titles.join('、'));
  check('S12 覆盖预排/请假/交接班/撤单四类高频场景', ['预排','请假','交接班','撤单'].every(word => cards.titles.some(t => t.includes(word))), '');
  const beforePrompt = await ev(`document.getElementById('schedule-prompt')?.value||''`);
  check('S13 未选模板时输入框为空', beforePrompt === '', beforePrompt.slice(0, 20));
  check('S14 未选模板时执行按钮不可点', await ev(`document.querySelector('.sb-run')?.disabled===true`), '');

  await ev(`(()=>{const b=[...document.querySelectorAll('.sb-card')].find(x=>x.textContent.includes('设备故障'));if(b)b.click();return !!b})()`);
  await sleep(400);
  const filled = await ev(`(()=>({v:document.getElementById('schedule-prompt')?.value||'',focus:document.activeElement?.id||''}))()`);
  check('S15 选中模板后提示词自动填入', filled.v.includes('停机') && filled.v.includes('XS-2026-018'), filled.v.slice(0, 40));
  check('S16 提示词里保留待补槽位与自动带出的设备', filled.v.includes('[填停机时间]') && filled.v.includes('{设备}'), '');
  check('S17 选中后焦点落在输入框（可直接改）', filled.focus === 'schedule-prompt', filled.focus);

  // 改提示词（模拟用户补上时间）
  await ev(`(()=>{const t=document.getElementById('schedule-prompt');const s=Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype,'value').set;s.call(t,t.value.replace('{设备}','EX-01').replace('[填停机时间]','14:00').replace('[填恢复时间]','18:00'));t.dispatchEvent(new Event('input',{bubbles:true}));return true})()`);
  await sleep(300);
  const edited = await ev(`document.getElementById('schedule-prompt')?.value||''`);
  check('S18 提示词可手改（槽位已被替换）', edited.includes('EX-01') && edited.includes('14:00') && !edited.includes('[填停机时间]'), '');

  // ── 5. 执行与结果 ──
  await ev(`document.querySelector('.sb-run')?.click()`);
  await sleep(700);
  const thinking = await ev(`(()=>({on:!!document.querySelector('.sb-thinking'),disabled:document.querySelector('.sb-run')?.disabled}))()`);
  check('S19 执行后先出「正在排」过程', thinking.on && thinking.disabled, JSON.stringify(thinking));
  await sleep(2200);
  const result = await ev(`(()=>({head:document.querySelector('.sb-headline')?.textContent||'',cols:[...document.querySelectorAll('.sb-result thead th')].map(x=>x.textContent),rows:document.querySelectorAll('.sb-result tbody tr').length,cells:[...document.querySelectorAll('.sb-result tbody tr')].map(tr=>tr.children.length),impact:document.querySelector('.sb-impact')?.textContent||'',based:document.querySelector('.sb-based')?.textContent||'',owner:document.querySelector('.sb-owner')?.textContent||'',buttons:[...document.querySelectorAll('.sb-actions button')].map(x=>x.textContent),metrics:[...document.querySelectorAll('.sb-metrics div')].map(d=>d.textContent.trim()),charts:document.querySelectorAll('.sb-chart-block').length,blocks:[...document.querySelectorAll('.sb-chart-block')].map(b=>b.querySelectorAll('.sb-mini-block').length)}))()`);
  check('S20 结果有结论句', result.head.length > 15, result.head.slice(0, 30));
  check('S21 四个指标卡都有标签和数值', result.metrics.length === 4 && result.metrics.every(item => item.length > 3), JSON.stringify(result.metrics));
  check('S22 调整前 / 调整后两张甘特', result.charts === 2, `charts=${result.charts}`);
  check('S23 甘特块数：调整前 5 / 调整后 6', result.blocks[0] === 5 && result.blocks[1] === 6, JSON.stringify(result.blocks));
  check('S24 逐单明细 4 行且列数对齐', result.rows === 4 && result.cells.every(n => n === result.cols.length), `cols=${result.cols.length} cells=${JSON.stringify(result.cells)}`);
  check('S25 结果含影响面、依据、责任岗', result.impact.includes('影响面') && result.based.includes('依据') && result.owner.includes('责任岗'), result.owner.slice(0, 24));
  check('S26 三个动作按钮齐全', result.buttons.length === 3 && result.buttons[0].includes('采纳'), result.buttons.join(' / '));

  // ── 6. 采纳 / 撤销 / 退回 ──
  await ev(`document.querySelector('.sb-adopt')?.click()`);
  await sleep(400);
  const adopted = await ev(`(()=>({text:document.querySelector('.sb-adoption.is-adopted')?.textContent||'',hasButtons:!!document.querySelector('.sb-actions')}))()`);
  check('S27 采纳后写明草案号且不下派工', adopted.text.includes('SC-DRAFT-') && adopted.text.includes('没有下派工'), adopted.text.slice(0, 40));
  check('S28 采纳后三个动作按钮收起', !adopted.hasButtons, '');
  await ev(`(()=>{const b=[...document.querySelectorAll('.sb-adoption button')].find(x=>x.textContent.includes('撤销'));if(b)b.click();return !!b})()`);
  await sleep(350);
  check('S29 撤销后回到可采纳状态', await ev(`!!document.querySelector('.sb-actions') && !document.querySelector('.sb-adoption')`), '');

  await ev(`(()=>{const b=[...document.querySelectorAll('.sb-actions button')].find(x=>x.textContent.includes('退回'));if(b)b.click();return !!b})()`);
  await sleep(350);
  const returned = await ev(`document.querySelector('.sb-adoption.is-returned')?.textContent||''`);
  check('S30 退回后状态明确且未写入记录', returned.includes('已退回') && returned.includes('没有写入'), returned.slice(0, 30));

  // ── 6.5 8 张模板逐个跑：每张都必须出指标 / 双甘特 / 对齐的明细 / 责任岗 ──
  const titles = await ev(`[...document.querySelectorAll('.sb-card strong')].map(x=>x.textContent)`);
  let badTemplates = 0; const templateDetail = [];
  for (let i = 0; i < titles.length; i++) {
    await ev(`(()=>{const c=document.querySelectorAll('.sb-card')[${i}];if(c)c.click();return !!c})()`);
    await sleep(260);
    await ev(`document.querySelector('.sb-run')?.click()`);
    await sleep(2400);
    const shape = await ev(`(()=>{const m=[...document.querySelectorAll('.sb-metrics div')];const ch=[...document.querySelectorAll('.sb-chart-block')];const th=[...document.querySelectorAll('.sb-result thead th')].length;const trs=[...document.querySelectorAll('.sb-result tbody tr')];return {metrics:m.length,charts:ch.length,blocks:ch.map(b=>b.querySelectorAll('.sb-mini-block').length),cols:th,rows:trs.length,aligned:trs.length>0&&trs.every(tr=>tr.children.length===th),owner:(document.querySelector('.sb-owner')?.textContent||'').includes('责任岗'),intent:(document.querySelector('.sb-intent-tag')?.textContent||''),intentLines:document.querySelectorAll('.sb-intent-cols li').length}})()`);
    const ok = shape.metrics === 4 && shape.charts === 2 && shape.blocks.length === 2 && shape.blocks.every(n => n > 0) && shape.cols >= 3 && shape.aligned && shape.owner && shape.intent && shape.intentLines >= 4;
    if (!ok) { badTemplates++; templateDetail.push(`${titles[i]}(指标${shape.metrics}/图${shape.charts}/列${shape.cols}行${shape.rows}/对齐${shape.aligned}/责任岗${shape.owner}/意图${shape.intent||'无'})`); }
  }
  check('S31 30 张模板都出指标 + 双甘特 + 对齐明细 + 责任岗 + 排程意图', badTemplates === 0, badTemplates ? templateDetail.join(' ') : `30 张全通过`);

  // ── 6.6b 多方案对比：换型合并这张带 A/B/C 三套排法 ──
  await ev(`(()=>{const c=[...document.querySelectorAll('.sb-card')].find(x=>x.textContent.includes('换型合并'));if(c)c.click();return !!c})()`);
  await sleep(280);
  await ev(`document.querySelector('.sb-run')?.click()`);
  await sleep(2500);
  const alts = await ev(`(()=>({tag:document.querySelector('.sb-intent-tag')?.textContent||'',cards:document.querySelectorAll('.sb-alt').length,on:document.querySelectorAll('.sb-alt.is-on').length,costs:[...document.querySelectorAll('.sb-alt-cost')].map(x=>x.textContent).join(' ') || ''}))()`);
  check('S31g 换型合并给出 A/B/C 三套排法', alts.cards === 3, `cards=${alts.cards}`);
  check('S31h 每套都写明代价，且标出当前这套', alts.on === 1 && alts.costs.includes('代价'), alts.costs.slice(0, 30));
  check('S31i 排程意图写明（换型最少）', alts.tag.includes('换型'), alts.tag);

  // ── 6.6 采纳后通报到协作群（Q39）：通报带草案号，并定向交接给班组长 ──
  await ev(`(()=>{const c=[...document.querySelectorAll('.sb-card')].find(x=>x.textContent.includes('设备故障'));if(c)c.click();return !!c})()`);
  await sleep(300);
  await ev(`document.querySelector('.sb-run')?.click()`);
  await sleep(2600);
  await ev(`document.querySelector('.sb-adopt')?.click()`);
  await sleep(450);
  check('S31a 采纳后出现「通报到生产协作群」', await ev(`!!document.querySelector('.sb-notify')`), '');
  await ev(`document.querySelector('.sb-notify')?.click()`);
  await sleep(1000);
  const chat = await ev(`(()=>({panel:!!document.querySelector('.mes-chat-panel'),head:document.querySelector('.mes-chat-head strong')?.textContent||'',text:[...document.querySelectorAll('.mes-chat-bubble p')].map(p=>p.textContent).join(' '),notified:document.querySelector('.sb-notified')?.textContent||''}))()`);
  check('S31b 通报打开生产协作群且带草案号', chat.panel && chat.head.includes('生产协作群') && chat.text.includes('排程通报') && chat.text.includes('SC-DRAFT-'), chat.head);
  check('S31c 通报同时定向给班组长并留回执入口', chat.text.includes('已定向给') && chat.text.includes('回执'), '');
  check('S31d 采纳区显示已通报', chat.notified.includes('已通报'), chat.notified.slice(0, 22));
  const draftInfo = await ev(`(()=>({rows:document.querySelectorAll('.sb-drafts tbody tr').length,ids:[...document.querySelectorAll('.sb-drafts tbody tr td:first-child')].map(x=>x.textContent),note:document.querySelector('.sb-drafts .sb-section-head span')?.textContent||''}))()`);
  check('S31e 采纳后草案写入列表且编号合规', draftInfo.rows >= 1 && draftInfo.ids.every(id => /^SC-DRAFT-\d{8}-\d{2}$/.test(id)), JSON.stringify(draftInfo.ids));
  check('S31f 草案标明存于本机 sqlite（不是只存内存）', draftInfo.note.includes('sqlite'), draftInfo.note.slice(0, 34));
  await ev(`(()=>{const b=[...document.querySelectorAll('.mes-chat-head button')].pop();if(b)b.click();return !!b})()`);
  await sleep(400);

  // ── 7. 窄屏 ──
  // 窄屏测甘特前先切回今日总览：前面停在「按车间」时甘特不在 DOM 里。
  await ev(`(()=>{const b=[...document.querySelectorAll('.sb-views button')].find(x=>x.textContent.includes('今日总览'));if(b)b.click();return !!b})()`);
  await sleep(400);
  await send('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 1, mobile: true});
  await sleep(900);
  const narrow = await ev(`(()=>{const el=document.querySelector('.sb');const scroll=document.querySelector('.sb-scroll');return {pageOverflow:document.documentElement.scrollWidth-innerWidth,sbOverflow:el?el.scrollWidth-el.clientWidth:null,canScroll:scroll?scroll.scrollWidth>scroll.clientWidth:false,cards:document.querySelectorAll('.sb-card').length}})()`);
  check('S32 390 无整页溢出', narrow.pageOverflow <= 1, `overflow=${narrow.pageOverflow}`);
  check('S33 390 甘特改为容器内横向滚动', narrow.canScroll === true, `scrollable=${narrow.canScroll}`);
  check('S34 390 模板卡仍在', narrow.cards === 30, `cards=${narrow.cards}`);

  // ── 8. 整页重载后草案还在（sqlite 真落盘）──
  await send('Emulation.clearDeviceMetricsOverride');
  await send('Page.navigate', {url: `http://127.0.0.1:4178/?v=${Date.now()}#planning`});
  await sleep(3500);
  const reloaded = await ev(`(()=>({rows:document.querySelectorAll('.sb-drafts tbody tr').length,note:document.querySelector('.sb-drafts .sb-section-head span')?.textContent||''}))()`);
  check('S35 刷新后草案仍在（不是只存在内存）', reloaded.rows >= 1 && reloaded.note.includes('sqlite'), `rows=${reloaded.rows} ${reloaded.note.slice(0, 22)}`);

  check('S36 无运行时报错', errors.length === 0, errors.slice(0, 2).join(' | '));
  console.log(`\n--- 排程台 ---\n失败项合计 ${fails}`);
  ws.close(); chrome.kill();
  process.exit(fails ? 1 : 0);
})().catch(async error => { console.log('脚本异常', error.message); chrome.kill(); process.exit(2); });

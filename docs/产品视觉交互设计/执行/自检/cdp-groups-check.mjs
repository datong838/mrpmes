import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const udd = mkdtempSync(join(tmpdir(), 'cdp-groups-'));
const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--disable-setuid-sandbox', '--disable-crash-reporter',
  '--disable-gpu', '--hide-scrollbars', `--user-data-dir=${udd}`,
  '--remote-debugging-port=9335', '--window-size=1440,900', 'about:blank'
], { stdio: 'ignore' });

const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws;
const results = [];
const errors = [];
const check = (name, ok, detail) => { results.push({ name, ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${detail}`); };

try {
  let target = null;
  for (let i = 0; i < 30; i++) {
    try {
      const list = await (await fetch('http://127.0.0.1:9335/json/list')).json();
      target = list.find(t => t.type === 'page');
      if (target) break;
    } catch {}
    await sleep(300);
  }
  if (!target) throw new Error('CDP page target not available');
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });

  let seq = 0;
  const pending = new Map();
  ws.onmessage = ev => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? reject(new Error(JSON.stringify(msg.error))) : resolve(msg.result);
      return;
    }
    if (msg.method === 'Runtime.exceptionThrown') errors.push('EXCEPTION ' + (msg.params?.exceptionDetails?.text || ''));
    if (msg.method === 'Log.entryAdded' && msg.params?.entry?.level === 'error') errors.push('LOG ' + msg.params.entry.text);
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++seq;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
  const evalJs = async expression => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.value;

  await send('Runtime.enable');
  await send('Log.enable');
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: `http://127.0.0.1:4178/?v=${Date.now()}#sales-orders` });
  await sleep(1200);
  for (let i = 0; i < 10; i++) {
    if (await evalJs("!!document.querySelector('h1')")) break;
    await sleep(350);
  }

  const layout = `(()=>{const a=document.querySelector('.bcn-flow'),b=document.querySelector('.bcn-locator-card'),row=document.querySelector('.bcn-flow-row');const lab=document.querySelector('.bcn-flow-label'),steps=document.querySelector('.bcn-steps');const ar=a?.getBoundingClientRect(),br=b?.getBoundingClientRect(),lr=lab?.getBoundingClientRect(),sr=steps?.getBoundingClientRect();return {a:!!a,b:!!b,sameParent:a?.parentElement===b?.parentElement,gap:ar&&br?Math.round(br.top-ar.bottom):-1,sameRow:lr&&sr?Math.round(Math.abs(lr.top-sr.top)):99,bgA:a?getComputedStyle(a).backgroundColor:'',bgB:b?getComputedStyle(b).backgroundColor:'',aSteps:document.querySelectorAll('.bcn-step').length,bNodes:document.querySelectorAll('.bcn-chain-node').length,tabs:document.querySelectorAll('.workspace-sections').length,title:document.querySelector('h1')?.textContent||'',h1Top:Math.round(document.querySelector('h1')?.getBoundingClientRect().top||-1),pageOverflow:Math.round(document.documentElement.scrollWidth-document.documentElement.clientWidth),flowOverflow:a?Math.round(a.scrollWidth-a.clientWidth):0};})()`;

  let d = await evalJs(layout);
  check('A/B 两张独立卡片同层', d.a && d.b && d.sameParent, `A=${d.a} B=${d.b} sameParent=${d.sameParent}`);
  check('两卡之间有可见间距', d.gap >= 8, `gap=${d.gap}px`);
  check('A 底色与 B 底色不同', d.bgA !== d.bgB, `A=${d.bgA} B=${d.bgB}`);
  check('A 标题块与步骤条同一行', d.sameRow <= 8, `top差=${d.sameRow}px`);
  check('A 六步 / B 六节点 / 页签条 0', d.aSteps === 6 && d.bNodes === 6 && d.tabs === 0, `A=${d.aSteps} B=${d.bNodes} tabs=${d.tabs}`);
  check('业务标题进入首屏且无横向溢出', d.h1Top > 0 && d.h1Top < 460 && d.pageOverflow <= 1 && d.flowOverflow <= 1, `h1Top=${d.h1Top} page=${d.pageOverflow} flow=${d.flowOverflow}`);
  check('A 卡片无旧进度重复', (await evalJs("document.querySelectorAll('.bcn-progress').length")) === 0, '进度只在标题 meta 一处');

  const aBefore = await evalJs("document.querySelector('.bcn-step.is-own .bcn-step-title')?.textContent");
  await evalJs("document.querySelectorAll('.bcn-view-switch button')[0].click()");
  await sleep(350);
  let trunk = await evalJs("({nodes:document.querySelectorAll('.bcn-chain-node').length,steps:document.querySelectorAll('.bcn-step').length,pos:document.querySelector('.bcn-locator-position')?.textContent,own:document.querySelector('.bcn-step.is-own .bcn-step-title')?.textContent,foot:document.querySelector('.bcn-locator-foot')?.textContent,secondNode:document.querySelectorAll('.bcn-chain-node')[1]?.querySelector('.bcn-chain-title')?.textContent,navLabels:[...document.querySelectorAll('.bcn-triplet-action')].map(x=>x.textContent),outcomeHref:document.querySelector('.bcn-triplet-card.is-outcome')?.getAttribute('href'),nextHref:document.querySelector('.bcn-nav-btn.is-primary')?.getAttribute('href'),flag:document.querySelector('.bcn-chain-node.is-current .bcn-chain-flag')?.textContent})");
  check('切 B 全局主干：B 变 15 段、A 六步不动', trunk.nodes === 15 && trunk.steps === 6 && trunk.own === aBefore, `B=${trunk.nodes} A=${trunk.steps} own=${trunk.own} pos=${trunk.pos}`);
  check('三段式带推进标签，结果卡＝下一步入口', trunk.navLabels[0] === '← 上一步' && trunk.navLabels[2] === '下一步 →' && trunk.outcomeHref === trunk.nextHref, `labels=${trunk.navLabels.join('/')} outcome=${trunk.outcomeHref} next=${trunk.nextHref}`);
  check('B 高亮节点可见「本段」标记', trunk.flag === '本段', `flag=${trunk.flag}`);
  await evalJs("document.querySelectorAll('.bcn-view-switch button')[1].click()");
  await sleep(350);
  let back = await evalJs("({nodes:document.querySelectorAll('.bcn-chain-node').length,foot:document.querySelector('.bcn-locator-foot')?.textContent})");
  check('切回本域业务链：B 回 6 段', back.nodes === 6, `B=${back.nodes}`);
  check('B 上下游取自当前视角节点', Boolean(trunk.secondNode) && trunk.foot.includes('本域主干段') && trunk.foot.includes('上游') && back.foot.includes('本页所在段') && back.foot.includes('上游') && back.foot.includes('下游'), `主干第二节点=${trunk.secondNode} ｜ 主干=${trunk.foot} ｜ 本页所在链=${back.foot}`);

  const nextHref = await evalJs("document.querySelector('.bcn-nav-btn.is-primary')?.getAttribute('href')");
  await evalJs("document.querySelector('.bcn-nav-btn.is-primary').click()");
  await sleep(1300);
  let advanced = await evalJs("({hash:location.hash,own:document.querySelector('.bcn-step.is-own .bcn-step-title')?.textContent,meta:document.querySelector('.bcn-flow-meta')?.textContent,b:!!document.querySelector('.bcn-locator-card'),bNodes:document.querySelectorAll('.bcn-chain-node').length})");
  check('A 下一步推进本域流程，B 不受影响', advanced.hash === nextHref && advanced.own === '订单变更与余量' && advanced.b && advanced.bNodes === 6, `hash=${advanced.hash} own=${advanced.own} meta=${advanced.meta} B=${advanced.bNodes}`);

  // 高亮段是 span 不可点；取最后一个「可点击」节点验证跨段跳转与两组重建。
  const jumpHref = await evalJs("[...document.querySelectorAll('.bcn-chain-node')].filter(n=>n.tagName==='A').pop()?.getAttribute('href')");
  await evalJs("[...document.querySelectorAll('.bcn-chain-node')].filter(n=>n.tagName==='A').pop().click()");
  await sleep(1300);
  let jumped = await evalJs("({hash:location.hash,own:document.querySelector('.bcn-step.is-own .bcn-step-title')?.textContent,aSteps:document.querySelectorAll('.bcn-step').length,b:!!document.querySelector('.bcn-locator-card'),bCur:document.querySelector('.bcn-chain-node.is-current')?.textContent||''})");
  check('B 节点跨段跳岗后两组按新段重建', jumped.hash === jumpHref && jumped.b && jumped.aSteps === 6 && jumped.bCur.includes('本段'), `hash=${jumped.hash} href=${jumpHref} own=${jumped.own} A=${jumped.aSteps} Bcur=${jumped.bCur.slice(0,24)}`);

  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await send('Page.navigate', { url: `http://127.0.0.1:4178/?v=${Date.now()}#sales-orders` });
  await sleep(1300);
  for (let i = 0; i < 10; i++) { if (await evalJs("!!document.querySelector('h1')")) break; await sleep(350); }
  let narrow = await evalJs(`(()=>{const a=document.querySelector('.bcn-flow'),act=document.querySelector('.bcn-flow-actions'),b=document.querySelector('.bcn-locator-card');const ar=a?.getBoundingClientRect(),cr=act?.getBoundingClientRect(),br=b?.getBoundingClientRect();return {a:!!a,b:!!b,actionsInside:ar&&cr?cr.right<=ar.right+1:false,gap:ar&&br?Math.round(br.top-ar.bottom):-1,pageOverflow:Math.round(document.documentElement.scrollWidth-document.documentElement.clientWidth),h1Top:Math.round(document.querySelector('h1')?.getBoundingClientRect().top||-1),tripletRows:document.querySelectorAll('.bcn-triplet-card').length,actions:[...document.querySelectorAll('.bcn-triplet-action')].map(x=>({t:x.textContent,w:Math.round(x.getBoundingClientRect().width),right:Math.round(x.getBoundingClientRect().right)})),cardRight:Math.round(document.querySelector('.bcn-flow')?.getBoundingClientRect().right||0)};})()`);
  check('390 窄屏：按钮组完整、两卡仍分离、无整页溢出', narrow.a && narrow.b && narrow.actionsInside && narrow.gap >= 8 && narrow.pageOverflow <= 1, JSON.stringify({a:narrow.a,b:narrow.b,actionsInside:narrow.actionsInside,gap:narrow.gap,pageOverflow:narrow.pageOverflow,h1Top:narrow.h1Top}));
  check('390 窄屏：三段式推进标签仍可见', narrow.actions.length === 3 && narrow.actions.every(x => x.w > 0 && x.right <= narrow.cardRight + 1), JSON.stringify(narrow.actions));

  const realErrors = errors.filter(e => !e.includes('404'));
  check('无脚本异常', realErrors.length === 0, `全部 ${errors.length} 条，其中非 404：${realErrors.slice(0, 3).join(' | ')}`);
  console.log(`\n结果：${results.filter(r => r.ok).length}/${results.length} 通过`);
} catch (e) {
  console.error('CHECK ERROR', e.message);
} finally {
  try { ws?.close(); } catch {}
  chrome.kill('SIGTERM');
}

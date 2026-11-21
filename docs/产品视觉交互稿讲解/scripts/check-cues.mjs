#!/usr/bin/env node
/**
 * 音画同步校验：把稿子里的「同步表」逐条搬到页面上验一遍。
 *
 * 稿子约定（每镜头 **操作** 定路由，**同步表** 定"口播第几句时鼠标指哪"）：
 *
 *   **操作**：切到 `#customer-reconciliation`，鼠标停在「客户合计」…
 *   **同步表**：
 *   | 时间 | 口播（念到这一句时） | 鼠标指到 | 锚点 |
 *   |---|---|---|---|
 *   | 0:00 | 这是财务每月最耗时间的一屏 | 右上角合计 | 〔客户合计〕 |
 *
 * 锚点用 〔…〕 包住页面上的**可见文字**（标签、按钮、表头、单元格文字都行）。
 * 脚本会：打开该路由 → 找这块文字 → 滚到视口中间 → 把指针移到它的中心 → 截图（--shots）。
 *
 * 用法：
 *   node scripts/check-cues.mjs                     # 全量（A–E 所有同步表）
 *   node scripts/check-cues.mjs --file=B5-1 --shots  # 只验一集，并存截图
 *   node scripts/check-cues.mjs --file=B5-1 --shot-dir=/tmp/cues
 */
import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE_URL = (process.argv.find((a) => a.startsWith('--url=')) || '--url=http://127.0.0.1:4178/').slice(6);
const FILE_FILTERS = process.argv.filter((a) => a.startsWith('--file=')).flatMap((a) => a.slice(7).split(',')).filter(Boolean);
const SHOTS = process.argv.includes('--shots');
const SHOT_DIR = (process.argv.find((a) => a.startsWith('--shot-dir=')) || '--shot-dir=/tmp/mesprobe/cues').slice(11);
const PORT = Number((process.argv.find((a) => a.startsWith('--port=')) || '--port=13917').slice(7));
const ROLE = (process.argv.find((a) => a.startsWith('--role=')) || '').slice(7);   // 先切岗位，再验（C 线必须）
const CHROME = process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const DIRS = ['A-高层总览', 'B-业务主链路', 'C-岗位实操', 'D-域与页面', 'E-通用机制与AI'];

// 1) 解析：每个"## 镜头"块里的路由 + 同步表行
const cues = [];
for (const d of DIRS) {
  const dir = path.join(ROOT, d);
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.md')) continue;
    if (FILE_FILTERS.length && !FILE_FILTERS.some((s) => `${d}/${f}`.includes(s))) continue;
    const raw = fs.readFileSync(path.join(dir, f), 'utf8');
    const lines = raw.split('\n');
    let episode = f.replace(/\.md$/, '');
    // 从「开场前状态：登录「王磊（销售业务员）」」里取岗位，用于自动切岗
    const roleLine = (raw.split('\n').slice(0, 15).find((l) => l.includes('开场前状态')) || '');
    // 取「登录「王磊（销售业务员）」」或「岗位视图」选 **客服跟单** 里的岗位名
    let episodeRole = '';
    {
      const named = [...roleLine.matchAll(/[「『"]([^」』"]+)[」』"]/g)].map((m) => m[1])
        .filter((x) => !/岗位视图|我的工作|专业工作区/.test(x));
      let cand = named.length ? named[named.length - 1] : '';
      if (!cand) {
        const picked = roleLine.match(/选\s*\*{0,2}([^\s，。*）)]+)/);
        cand = picked ? picked[1] : '';
      }
      const inner = cand.match(/[（(]([^）)]+)[）)]/);
      episodeRole = inner ? inner[1] : cand;
    }
    let shot = '';        // 当前镜头标题
    let route = '';       // 当前镜头路由
    let inTable = false;
    lines.forEach((line, i) => {
      const h = line.match(/^##\s*(镜头.*)$/);
      if (h) {
        shot = h[1].slice(0, 26); inTable = false;
        const rh = h[1].match(/`#([a-z0-9-]+)`/);          // 标题里就写了路由（A 线常用）
        if (rh) route = rh[1];
        return;
      }
      const op = line.match(/^\*\*(?:操作|定位)\*\*.*?`#([a-z0-9-]+)`/);
      if (op) { route = op[1]; return; }
      if (/^\*\*同步表\*\*/.test(line)) { inTable = true; return; }
      if (inTable) {
        if (!line.trim()) return;                       // 表内空行不算结束
        if (!line.trim().startsWith('|')) { inTable = false; return; }
        if (/^\|\s*-{2,}/.test(line) || /\|\s*时间\s*\|/.test(line)) return;
        const anchor = line.match(/〔([^〕]+)〕/);
        if (!anchor) return;
        const cols = line.split('|').map((c) => c.trim());
        // 一行里写了 `#路由` 就用它（一个镜头跨两页时用）
        const rowRoute = (line.match(/`#([a-z0-9-]+)`/) || [])[1];
        const isVisual = /^画面|^【画面】/.test(anchor[1].trim());   // 概念集：画面元素，不在页面里
        cues.push({
          visual: isVisual, role: episodeRole,
          episode, shot, route: isVisual ? '' : (rowRoute || route), line: i + 1,
          time: cols[1] || '', say: (cols[2] || '').slice(0, 40), where: cols[3] || '',
          anchor: anchor[1].trim(),
        });
      }
    });
  }
}

if (!cues.length) {
  console.log('没有找到同步表。写法见脚本头部注释（**同步表** + 〔锚点〕）。');
  process.exit(0);
}
const visualCues = cues.filter((c) => c.visual);
const noRoute = cues.filter((c) => !c.route && !c.visual);
if (noRoute.length) {
  console.log(`⚠️ ${noRoute.length} 条同步行所在镜头没有 \`#路由\`，无法定位：`);
  for (const c of noRoute.slice(0, 6)) console.log(`   ${c.episode} L${c.line} ${c.shot}`);
}

// 2) 起浏览器
if (SHOTS) fs.mkdirSync(SHOT_DIR, {recursive: true});
const chrome = spawn(CHROME, ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
  `--remote-debugging-port=${PORT}`, `--user-data-dir=/tmp/mesprobe/pcue_${Date.now()}`,
  '--window-size=1440,1000', '--no-first-run', 'about:blank'], {stdio: 'ignore'});
for (let i = 0; i < 80; i++) {
  try { if ((await fetch(`http://127.0.0.1:${PORT}/json/version`)).ok) break; } catch {}
  await sleep(300);
}
const tab = await (await fetch(`http://127.0.0.1:${PORT}/json/new?${encodeURIComponent(BASE_URL)}`, {method: 'PUT'})).json();
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r, {once: true}));
let id = 0;
const waiting = new Map();
let errs = [];
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.method === 'Runtime.exceptionThrown') errs.push('EXC');
  if (m.id && waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); }
});
const send = (method, params = {}) => new Promise((res) => { const i = ++id; waiting.set(i, res); ws.send(JSON.stringify({id: i, method, params})); });
const ev = async (expression) => (await send('Runtime.evaluate', {expression, returnByValue: true, awaitPromise: true})).result?.result?.value;
await send('Page.enable');
await send('Runtime.enable');
await sleep(1600);

// 切岗位：工作台「岗位视图」是下拉框（option），设 value 再派发 change
const ROLE_ALIAS = {'班组': '班组长', '收货员/仓管': '收货员/仓管', '财务主管': '财务主管/成本会计'};
let curRole = '';
async function switchRole(role) {
  role = ROLE_ALIAS[role] || role;
  if (!role || role === curRole) return;
  await send('Page.navigate', {url: `${BASE_URL}#workbench`});
  await sleep(1300);
  const picked = await ev(`(() => {
    const t = ${JSON.stringify(role)};
    const opts = [...document.querySelectorAll('option')].filter((o) => (o.textContent || '').trim() === t);
    if (!opts.length) return {ok: false, why: '没有这个岗位选项'};
    const sel = opts[0].closest('select');
    const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set;
    setter.call(sel, opts[0].value);
    sel.dispatchEvent(new Event('change', {bubbles: true}));
    return {ok: true, value: opts[0].value};
  })()`);
  await sleep(900);
  if (picked?.ok) curRole = role;
  console.log(`切岗：${role} ${picked?.ok ? '→ ' + picked.value : '（' + (picked?.why || '失败') + '）'}`);
}
if (ROLE) await switchRole(ROLE);

// 3) 逐条验
const byEp = new Map();
for (const c of cues) {
  if (!c.route) continue;
  if (!byEp.has(c.episode)) byEp.set(c.episode, {role: c.role, routes: new Map()});
  const ep = byEp.get(c.episode);
  if (!ep.routes.has(c.route)) ep.routes.set(c.route, []);
  ep.routes.get(c.route).push(c);
}
const byRoute = {size: new Set(cues.filter((c) => c.route).map((c) => c.route)).size};

const results = [];
for (const [epName, ep] of byEp) {
  if (!ROLE) await switchRole(ep.role);            // 自动按集切岗；命令行给了 --role 就固定用它
  for (const [route, list] of ep.routes) {
  await send('Page.navigate', {url: `${BASE_URL}#${route}`});
  await sleep(1700);
  for (const c of list) {
    const probe = {
      anchor: c.anchor,
    };
    // 找元素并滚到视口中间；每步都按文字现查（滚动可能触发重渲染，缓存节点会失效）
    const FIND = (extra = '') => `(() => {
      const t = ${JSON.stringify(c.anchor)};
      const all = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6,summary,button,td,th,dt,dd,label,span,p,li,strong,small,b,div,a,select,option,figcaption,header,section')];
      const norm = (x) => (x.textContent || '').replace(/\\s+/g, ' ').trim();
      let cands = all.filter((e) => norm(e) === t);
      if (!cands.length) cands = all.filter((e) => norm(e).startsWith(t));
      if (!cands.length) cands = all.filter((e) => norm(e).includes(t));
      if (!cands.length) return {ok: false, why: '页面上没有这段文字'};
      // 只保留有实际盒子的（隐藏节点/0 宽度会让"命中"变成看不见）
      const boxed = cands.filter((e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1; });
      if (boxed.length) cands = boxed;
      cands.sort((a, b) => (norm(a).length - norm(b).length) || (a.getBoundingClientRect().width * a.getBoundingClientRect().height - b.getBoundingClientRect().width * b.getBoundingClientRect().height));
      let el = cands[0];
      if (el.tagName === 'OPTION') el = el.closest('select') || el;
      ${extra}
      const rc = el.getBoundingClientRect();
      // 比视口还高的区块（长表/整段）不可能整体进视口：只要与视口有重叠就算可见，坐标取可见部分中心
      const vTop = Math.max(rc.top, 0), vBottom = Math.min(rc.bottom, innerHeight);
      const visH = vBottom - vTop;
      const vis = rc.width > 2 && visH > 4 && rc.right > 0 && rc.left < innerWidth;
      return {ok: vis, why: vis ? '' : '不在视口内', x: Math.round(Math.max(rc.left, 0) + Math.min(rc.width, innerWidth) / 2), y: Math.round((vTop + vBottom) / 2), text: norm(el).slice(0, 24), tag: el.tagName, w: Math.round(rc.width), h: Math.round(rc.height), n: cands.length, boxedN: (typeof boxed !== 'undefined' ? boxed.length : -1)};
    })()`;

    // 1) 滚进视口；若只找到隐藏节点（列表还没渲染），等一会再查
    let found = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      found = await ev(FIND("el.scrollIntoView({block: 'center', inline: 'center', behavior: 'instant'});"));
      if (found?.ok || (found?.boxedN ?? 0) > 0 || !found) break;
      await sleep(600);
    }

    // 1b) 页签兜底：D 线大量内容在非默认页签里，找不到就逐个切页签再找
    if (!found?.ok && !found?.boxedN) {
      const tabs = await ev("(() => [...document.querySelectorAll('[role=tab]')].map((t, i) => ({i, text: (t.textContent || '').trim(), sel: t.getAttribute('aria-selected')})))()");
      for (const tb of tabs || []) {
        if (tb.sel === 'true') continue;
        await ev(`(() => { const t = [...document.querySelectorAll('[role=tab]')][${tb.i}]; if (t) t.click(); })()`);
        await sleep(450);
        found = await ev(FIND("el.scrollIntoView({block: 'center', inline: 'center', behavior: 'instant'});"));
        if (found?.ok) { console.log(`   页签兜底：切到「${tb.text}」`); break; }
      }
    }
    // 1c) 子工作区兜底：工程/模具/设备等页面，内容在「进入…工作区」之后才出现
    if (!found?.ok && !found?.boxedN) {
      const entries = await ev("(() => [...document.querySelectorAll('button')].map((b, i) => ({i, text: (b.textContent || '').trim()})).filter((x) => /^(进入.{0,12}工作区|开始编制|查看并填写|打开.{0,12})/.test(x.text)))()");
      for (const en of entries || []) {
        await ev(`(() => { const b = [...document.querySelectorAll('button')][${en.i}]; if (b) b.click(); })()`);
        await sleep(700);
        found = await ev(FIND("el.scrollIntoView({block: 'center', inline: 'center', behavior: 'instant'});"));
        if (found?.ok) { console.log(`   子工作区兜底：点「${en.text}」`); break; }
      }
    }
    // 1d) 折叠兜底：AI 条、说明块都是 <details>，内容不展开就不在 DOM 文本里
    if (!found?.ok && !found?.boxedN) {
      const opened = await ev("(() => { const ds = [...document.querySelectorAll('details')].filter((d) => !d.open); for (const d of ds) d.open = true; return ds.length; })()");
      if (opened) {
        await sleep(450);
        found = await ev(FIND("el.scrollIntoView({block: 'center', inline: 'center', behavior: 'instant'});"));
        if (found?.ok) console.log(`   折叠兜底：展开 ${opened} 个折叠块`);
      }
    }
    await sleep(240);
    // 2) 现查一次；仍偏就滚最近的可滚祖先（或 window）
    let r = await ev(FIND(""));
    if (r && !r.ok) {
      await ev(FIND(`{
        // 强制瞬时滚动：smooth 会动画，量到的是中间态
        const r0 = el.getBoundingClientRect();
        const abs = r0.top + (window.scrollY || document.documentElement.scrollTop || 0);
        const target = Math.max(0, abs - innerHeight / 2 + r0.height / 2);
        window.scrollTo({top: target, behavior: 'instant'});
        let p = el.parentElement;
        while (p) {
          const cs = getComputedStyle(p);
          if (/(auto|scroll)/.test(cs.overflowY) && p.scrollHeight > p.clientHeight + 4) { p.scrollTop += r0.top - innerHeight / 2 + r0.height / 2; break; }
          p = p.parentElement;
        }
      }`));
      await sleep(240);
      r = await ev(FIND(''));
    }
    if (!r?.ok && found && !found.ok) r = found;   // 保留"没有这段文字"这类原因

    if (r?.ok) {
      await send('Input.dispatchMouseEvent', {type: 'mouseMoved', x: r.x, y: r.y, button: 'none'});
      await sleep(120);
      if (SHOTS) {
        // 在指针位置画一个环，证明"指的就是这一格"
        await ev(`(() => {
          const d = document.createElement('div');
          d.id = '__cue_ring__';
          d.style.cssText = 'position:fixed;left:${r.x - 16}px;top:${r.y - 16}px;width:32px;height:32px;border:2px solid #e0483d;border-radius:50%;z-index:99999;pointer-events:none;box-shadow:0 0 0 1px rgba(255,255,255,.9) inset';
          document.body.appendChild(d);
        })()`);
        const shot = await send('Page.captureScreenshot', {format: 'png'});
        const name = `${c.episode}-L${c.line}-${c.anchor.replace(/[\\/:*?"<>|\s]/g, '_').slice(0, 16)}.png`;
        fs.writeFileSync(path.join(SHOT_DIR, name), Buffer.from(shot.result.data, 'base64'));
        await ev("document.getElementById('__cue_ring__')?.remove()");
        probe.shot = path.join(SHOT_DIR, name);
      }
    }
    if (process.env.CUE_DEBUG && !r?.ok) console.log('DEBUG', c.anchor, 'found=', JSON.stringify(found), 'r=', JSON.stringify(r));
    results.push({...c, ...r, probe});
  }
  }
}

// 4) 报告
const fail = results.filter((x) => !x.ok);
console.log(`同步点：${results.length} 条，命中 ${results.length - fail.length}，未命中 ${fail.length}（${byRoute.size} 个路由）`);
if (visualCues.length) {
  console.log(`画面点（概念集，不进页面）：${visualCues.length} 条，按集计：`);
  const byEp = new Map();
  for (const v of visualCues) byEp.set(v.episode, (byEp.get(v.episode) || 0) + 1);
  for (const [k, n] of byEp) console.log(`   · ${k}：${n}`);
}
console.log('');
let cur = '';
for (const x of results) {
  if (x.episode !== cur) { cur = x.episode; console.log(`\n${x.episode}`); }
  const pos = x.ok ? `(${x.x},${x.y}) ${x.w}×${x.h}` : (x.why || '未命中');
  console.log(`  ${x.ok ? '✓' : '✗'} L${x.line} 〔${x.anchor}〕 ${x.ok ? '→ ' + x.text + ' ' : ''}${pos}`);
}
if (fail.length) {
  console.log('\n改法：锚点必须是页面上**看得见的那几个字**（标签/表头/按钮/单元格原文），不是你的意译。');
  process.exit(1);
}
chrome.kill();
process.exit(0);

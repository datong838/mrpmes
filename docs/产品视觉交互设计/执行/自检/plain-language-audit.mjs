// 大白话自检：347 路由逐页扫「界面上真正显示出来的」技术黑话与无动词标题。
// 只输出清单和计数，不判定好坏——哪些该改由人复核（同 ai-order-probe.mjs 的口径）。
//
// 为什么不用静态 grep：同样的词有一部分只出现在数据契约/JSON 投影里（不该动），
// 只有渲染后 main 里的文字才是客户看得见的部分。
//
// 用法：
//   node plain-language-audit.mjs            # 全量 347 路由，输出 TOP 25
//   node plain-language-audit.mjs --top 50
//   ROUTE=customer-demand node plain-language-audit.mjs   # 只看某页
import {spawn} from 'node:child_process';
import {mkdtempSync, readFileSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = Number(process.env.PORT || 9407);
const here = dirname(fileURLToPath(import.meta.url));
const routes = JSON.parse(readFileSync(join(here, 'routes.json'), 'utf8'));
const only = process.env.ROUTE;
const list = only ? only.split(',') : (process.env.LIMIT ? routes.slice(0, Number(process.env.LIMIT)) : routes);
const BASE = process.env.BASE || 'http://127.0.0.1:4178';
const topN = Number((process.argv.find(a => a.startsWith('--top')) || '--top=25').split('=')[1] || 25);

// 黑话词表：偏开发/资深业务才懂的词。业务名词（台账、批次、单据）不算。
// 改文案时把词换成人话，再跑一遍这个脚本看有没有降到预期。
// 硬黑话：只有开发/资深业务才懂，客户看不懂就必须改（改完应归零）
const JARGON = [
  // 内部黑话（客户看不懂就必须改，目标归零）
  '正反腿', '净量', '净余量', '净剩余', '样张', '四表', '原键', '接续',
  '幂等', '物化', '权源', '承继', '登记簿', '单据级', '受权原件', '三向',
  '冻结修订', '依赖快照', '来源稳定键', '具名', '首生', '同父', '原父',
  '双CAS', '投影', '载荷', '收敛', '落库', '断言', '准据', '同源',
  '断链', '栅栏', '漂移', '原子性', '终态', '拓扑', '幂',
];
// 建议改：业务里常见但不亲切的词，按语境解释即可，不要求归零
const SOFT = ['口径', '快照', '转正'];
// 无动词标题：标题里没有这些动词，通常就没说清"要做什么"
// 抽象名词：标题里出现这些，说明写的是概念不是动作（如「辨明意图与身份」）
const ABSTRACT = ['意图', '承接', '治理', '边界', '机制', '维度', '语义', '权益', '口径', '来源', '属性', '分类', '细则', '约定'];
const VERBS = ['核对', '确认', '维护', '检查', '起草', '编制', '办理', '查看', '处理', '登记', '导入', '审批', '发布', '采纳', '退回', '转', '查', '填', '录', '审'];

const udd = mkdtempSync(join(tmpdir(), 'chrome-plain-'));
const chrome = spawn(CH, ['--headless=new', '--no-sandbox', '--disable-setuid-sandbox', '--disable-crash-reporter',
  '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${PORT}`, `--user-data-dir=${udd}`, '--window-size=1440,900', 'about:blank'], {stdio: 'ignore'});
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, id = 0; const pending = new Map(); const errors = [];
const send = (m, p = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, {res, rej}); ws.send(JSON.stringify({id: i, method: m, params: p})); });
const ev = async e => {
  const r = await send('Runtime.evaluate', {expression: e, returnByValue: true, awaitPromise: true});
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 200));
  return r.result?.value;
};

(async () => {
  for (let i = 0; i < 60; i++) {
    try { const l = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); const p = l.find(t => t.type === 'page'); if (p?.webSocketDebuggerUrl) { ws = new WebSocket(p.webSocketDebuggerUrl); break; } } catch {}
    await sleep(250);
  }
  await new Promise(r => ws.addEventListener('open', r, {once: true}));
  ws.addEventListener('message', e => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { const {res, rej} = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result); }
    if (m.method === 'Runtime.exceptionThrown') errors.push(String(m.params?.exceptionDetails?.exception?.description || '').slice(0, 120));
  });
  await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');

  const results = [];
  for (const route of list) {
    await send('Page.navigate', {url: `${BASE}/?v=${Date.now()}#${route}`});
    await sleep(1500);
    const page = await ev(`(()=>{
      const main = document.querySelector('main');
      if(!main) return {text:'',heads:[]};
      const text = main.innerText || '';
      const heads = [...main.querySelectorAll('h2,h3')].slice(0, 30).map(n => (n.innerText||'').trim()).filter(Boolean);
      return {text, heads};
    })()`);
    const hits = {};
    let total = 0;
    for (const term of JARGON) {
      const c = page.text.split(term).length - 1;
      if (c) { hits[term] = c; total += c; }
    }
    const soft = {};
    let softTotal = 0;
    for (const term of SOFT) {
      const c = page.text.split(term).length - 1;
      if (c) { soft[term] = c; softTotal += c; }
    }
    // 无动词的小标题（2-12 字的中文短语，且不含任何动作词）
    const vague = page.heads.filter(h => /^[\u4e00-\u9fa5]{2,14}$/.test(h) && !VERBS.some(v => h.includes(v)));
    const abstract = page.heads.filter(h => /^[\u4e00-\u9fa5]{2,16}$/.test(h) && ABSTRACT.some(w => h.includes(w)));
    results.push({route, total, hits, soft, softTotal, vague: [...new Set(vague)].slice(0, 4), abstract: [...new Set(abstract)].slice(0, 4)});
  }

  results.sort((a, b) => b.total - a.total);
  const grand = results.reduce((s, r) => s + r.total, 0);
  const dirty = results.filter(r => r.total > 0).length;
  const softGrand = results.reduce((s, r) => s + r.softTotal, 0);
  const softDirty = results.filter(r => r.softTotal > 0).length;
  console.log(`\n扫描 ${results.length} 路由 ｜ 硬黑话：${dirty} 页 / ${grand} 处 ｜ 建议改：${softDirty} 页 / ${softGrand} 处\n`);
  console.log(`--- 命中最多的 ${Math.min(topN, results.length)} 页 ---`);
  for (const r of results.slice(0, topN)) {
    if (!r.total) break;
    console.log(`${String(r.total).padStart(3)}  #${r.route.padEnd(34)} ${JSON.stringify(r.hits)}`);
    if (r.vague.length) console.log(`     无动词标题：${r.vague.join('、')}`);
  }
  const termTotal = {};
  results.forEach(r => Object.entries(r.hits).forEach(([k, v]) => { termTotal[k] = (termTotal[k] || 0) + v; }));
  const abst = results.filter(r => (r.abstract||[]).length).sort((a,b)=>b.abstract.length-a.abstract.length);
  if (abst.length) {
    console.log('\n--- 看不出做什么的标题 ---');
    abst.slice(0, 20).forEach(r => console.log(`#${r.route.padEnd(32)} ${r.abstract.join(' / ')}`));
    console.log(`共 ${abst.length} 页有抽象标题`);
  }
  console.log('\n--- 按词统计 ---');
  Object.entries(termTotal).sort((a, b) => b[1] - a[1]).forEach(([k, v]) => console.log(`${String(v).padStart(4)}  ${k}`));
  const softSorted = [...results].filter(r => r.softTotal > 0).sort((a, b) => b.softTotal - a.softTotal);
  if (softSorted.length) {
    console.log('\n--- 建议改（业务常用词，按语境解释即可）---');
    softSorted.slice(0, 12).forEach(r => console.log(`${String(r.softTotal).padStart(3)}  #${r.route.padEnd(34)} ${JSON.stringify(r.soft)}`));
  }
  writeFileSync(join(here, 'plain-language-report.json'), JSON.stringify(results, null, 2));
  console.log('\n明细已写入 plain-language-report.json');
  if (errors.length) console.log('脚本异常', errors.length, errors.slice(0, 3));
  ws.close(); chrome.kill();
  process.exit(0);
})();

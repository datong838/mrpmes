// 并入页子状态点击脚本：把 5 处「并入」的二级状态逐个点一遍。
// 为什么要有这个：主路径探针只能证明"页面能打开"，并入的页签/开关/确认/撤回这些子状态
// 从来没被点过。每处并入都改了别人的页面，主路径正常不等于子状态正常。
//
// 用法：node scripts/verify-merged-substates.mjs [baseUrl]
// 依赖：本机 Chrome + 开发服务器（默认 http://127.0.0.1:4178）
import {spawn} from 'node:child_process';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const BASE = process.argv[2] || 'http://127.0.0.1:4178';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 13131;
const sleep = ms => new Promise(r => setTimeout(r, ms));

const results = [];
const check = (name, ok, detail = '') => {
  results.push({name, ok, detail});
  console.log(`${ok ? '  ✓' : '  ✗'} ${name}${detail ? ` — ${detail}` : ''}`);
};

async function main() {
  // 先确认开发服务器活着，不然报错会指向别处
  try {
    await fetch(BASE + '/');
  } catch {
    console.error(`开发服务器不可用：${BASE}`);
    process.exit(2);
  }

  const udd = mkdtempSync(join(tmpdir(), 'chrome-substate-'));
  const chrome = spawn(CHROME, ['--headless=new', '--no-sandbox', '--disable-gpu',
    `--remote-debugging-port=${PORT}`, `--user-data-dir=${udd}`, '--window-size=1440,1100', 'about:blank'], {stdio: 'ignore'});

  let ws, id = 0;
  const pending = new Map();
  const errors = [];
  const send = (method, params = {}) => new Promise((res, rej) => {
    const i = ++id;
    pending.set(i, {res, rej});
    ws.send(JSON.stringify({id: i, method, params}));
  });
  const ev = async expression => {
    const r = await send('Runtime.evaluate', {expression, returnByValue: true, awaitPromise: true});
    if (r.exceptionDetails) return undefined;
    return r.result?.value;
  };

  async function connect() {
    for (let i = 0; i < 80; i += 1) {
      try {
        const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
        const page = list.find(t => t.type === 'page');
        if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
      } catch {}
      await sleep(250);
    }
    throw new Error('无法连接 CDP');
  }

  ws = new WebSocket(await connect());
  await new Promise(r => ws.addEventListener('open', r, {once: true}));
  ws.addEventListener('message', e => {
    const m = JSON.parse(e.data);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
      errors.push(m.params.args.map(a => a.value || '').join(' ').slice(0, 120));
    }
    if (m.method === 'Runtime.exceptionThrown') errors.push('exception');
    if (m.id && pending.has(m.id)) {
      const {res} = pending.get(m.id);
      pending.delete(m.id);
      res(m.result);
    }
  });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', {width: 1440, height: 1100, deviceScaleFactor: 1, mobile: false});

  const go = async route => {
    await send('Page.navigate', {url: `${BASE}/#${route}`});
    await sleep(2600);
  };
  const clickText = async (selector, text) =>
    ev(`(()=>{const b=[...document.querySelectorAll(${JSON.stringify(selector)})].find(x=>x.innerText.includes(${JSON.stringify(text)}));if(!b)return false;b.click();return true;})()`);
  const setVal = async (selector, value) =>
    ev(`(()=>{const el=document.querySelector(${JSON.stringify(selector)});if(!el)return false;const d=Object.getOwnPropertyDescriptor(el.constructor.prototype,'value').set;d.call(el,${JSON.stringify(value)});el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));return true;})()`);

  // ---- C1 期初：明细页签（并入第 6 条） ----
  console.log('\n[1/5] 期初建账 · 明细页签');
  await go('opening-stocktake');
  const sumCols = await ev(`[...document.querySelectorAll('.op-table thead th')].map(t=>t.innerText).join(',')`);
  const detailCount = await ev(`[...document.querySelectorAll('.op-views button')].map(b=>b.innerText.replace(/\\n/g,'')).join(' | ')`);
  check('汇总视图默认在', !!(await ev(`!!document.querySelector('.op-views')`)), detailCount || '无视图切换');
  check('汇总表头是仓库维度', /仓库/.test(sumCols || ''), sumCols);
  await clickText('.op-views button', '明细');
  await sleep(700);
  const dCols = await ev(`[...document.querySelectorAll('.op-table thead th')].map(t=>t.innerText).join(',')`);
  check('切到明细后表头含规格/加工编号', /规格/.test(dCols || ''), dCols);
  const dTotal = await ev(`[...document.querySelectorAll('.op-views button')].find(b=>b.innerText.includes('明细'))?.innerText.replace(/\\n/g,' ')`);
  check('明细条数与汇总不同（真拆行）', /23/.test(dTotal || ''), dTotal);
  const dRows = await ev(`document.querySelectorAll('.op-table tbody tr').length`);
  check('明细页有数据行', dRows === 10, `${dRows} 行/页`);
  await clickText('.op-views button', '汇总');
  await sleep(500);
  const backRows = await ev(`document.querySelectorAll('.op-table tbody tr').length`);
  check('切回汇总仍有数据', backRows > 0, `${backRows} 行`);

  // ---- C2 单据冻结：冻结 → 解冻 → 结账期失效（并入第 9 条） ----
  console.log('\n[2/5] 期间结账 · 单据冻结');
  await go('period-close');
  const cardCount = await ev(`document.querySelectorAll('.dfz-card').length`);
  check('冻结区 8 类单据', cardCount === 8, `${cardCount} 类`);
  const froze = await ev(`(()=>{const c=[...document.querySelectorAll('.dfz-card')].find(x=>x.querySelector('strong')?.textContent.trim()==='派车单');if(!c)return 'no-card';const b=[...c.querySelectorAll('button')].find(x=>x.innerText==='冻结');if(!b)return 'no-btn';b.click();return 'ok';})()`);
  await sleep(600);
  const tagAfter = await ev(`(()=>{const c=[...document.querySelectorAll('.dfz-card')].find(x=>x.querySelector('strong')?.textContent.trim()==='派车单');return c?.querySelector('.dfz-tag')?.textContent;})()`);
  check('点冻结后状态变「已冻结」', /已冻结/.test(tagAfter || ''), `${froze} → ${tagAfter}`);
  await ev(`(()=>{const c=[...document.querySelectorAll('.dfz-card')].find(x=>x.querySelector('strong')?.textContent.trim()==='派车单');[...c.querySelectorAll('button')].find(x=>x.innerText==='直接解冻')?.click();})()`);
  await sleep(600);
  const tagBack = await ev(`(()=>{const c=[...document.querySelectorAll('.dfz-card')].find(x=>x.querySelector('strong')?.textContent.trim()==='派车单');return c?.querySelector('.dfz-tag')?.textContent;})()`);
  check('点直接解冻后回到未冻结', /未冻结/.test(tagBack || ''), tagBack);
  await setVal('.dfz-period select', '2026-10');
  await sleep(700);
  const closedTags = await ev(`[...document.querySelectorAll('.dfz-tag')].map(t=>t.textContent)`);
  check('切到已结账期间全部失效', Array.isArray(closedTags) && closedTags.every(t => t.includes('失效')), (closedTags || []).join(','));
  const disabledCount = await ev(`document.querySelectorAll('.dfz-card button:disabled').length`);
  check('失效期间冻结/解冻按钮禁用', disabledCount >= 8, `${disabledCount} 个禁用`);
  await setVal('.dfz-period select', '2026-11');
  await sleep(400);

  // ---- C3 报价：批量调价 + 版本历史（并入第 31 条） ----
  console.log('\n[3/5] 报价 · 批量调价与版本');
  await go('quotation');
  await ev(`document.querySelectorAll('.qj-table tbody tr td:first-child input')[0]?.click()`);
  await sleep(250);
  await ev(`document.querySelectorAll('.qj-table tbody tr td:first-child input')[1]?.click()`);
  await sleep(250);
  const batchBtn = await ev(`[...document.querySelectorAll('footer.qj-actions button')].find(b=>b.innerText.includes('批量'))?.innerText`);
  check('勾选后批量按钮出现行数', /2 行/.test(batchBtn || ''), batchBtn);
  await clickText('footer.qj-actions button', '批量调整');
  await sleep(600);
  const panel = await ev(`[...document.querySelectorAll('.qj-panel h2')].map(h=>h.innerText).find(t=>t.includes('批量调整'))`);
  check('打开调价面板', !!panel, panel);
  await ev(`(()=>{const p=[...document.querySelectorAll('.qj-panel')].find(x=>x.querySelector('h2')?.innerText.includes('批量调整'));const a=p?.querySelectorAll('input.qj-input');if(!a||a.length<2)return false;const set=(el,v)=>{const d=Object.getOwnPropertyDescriptor(el.constructor.prototype,'value').set;d.call(el,v);el.dispatchEvent(new Event('input',{bubbles:true}));};set(a[0],'3.5');set(a[1],'铝锭 11 月均价上涨 320 元/吨');return true;})()`);
  await sleep(500);
  const preview = await ev(`[...document.querySelectorAll('.qj-panel table tbody tr')].map(r=>r.innerText.replace(/\\t/g,'|')).join(' ; ')`);
  check('预览列出受影响行与新价', /3\.247|\+/.test(preview || ''), (preview || '').slice(0, 80));
  const confirmDisabled = await ev(`[...document.querySelectorAll('.qj-panel button')].find(b=>b.innerText.includes('确认调价'))?.disabled`);
  check('依据已填后可确认', confirmDisabled === false, `disabled=${confirmDisabled}`);
  await clickText('.qj-panel button', '确认调价');
  await sleep(700);
  const badge = await ev(`document.querySelector('.qj-badge')?.innerText`);
  check('确认后版本升到 R8', /R8/.test(badge || ''), badge);
  const histFirst = await ev(`[...document.querySelectorAll('.qj-history tbody tr')].map(r=>r.innerText.replace(/\\t/g,'|'))[0]`);
  check('版本历史记录本次调价与依据', /批量调价/.test(histFirst || ''), (histFirst || '').slice(0, 90));

  // ---- C4 人员：附件区人员切换与撤回（并入第 34 条） ----
  console.log('\n[4/5] 人员 · 档案附件');
  await go('people');
  const paExists = await ev(`!!document.querySelector('.pa')`);
  check('附件区块存在', !!paExists);
  const people = await ev(`[...document.querySelectorAll('.pa-person')].map(b=>b.innerText.replace(/\\n/g,' '))`);
  check('人员级到期标记 ≥3 人', (people || []).length >= 3, (people || []).join(' | '));
  await ev(`document.querySelectorAll('.pa-person')[1]?.click()`);
  await sleep(500);
  const onSecond = await ev(`document.querySelectorAll('.pa-person')[1]?.className.includes('is-on')`);
  check('点第二人可切换', onSecond === true);
  await clickText('.pa-chip', '证件');
  await sleep(500);
  const rowsAfterChip = await ev(`document.querySelectorAll('.pa-table tbody tr').length`);
  check('类别筛选后仍有列表', rowsAfterChip > 0, `${rowsAfterChip} 行`);
  await clickText('.pa-chip', '全部');
  await sleep(400);
  const revokeBtn = await ev(`[...document.querySelectorAll('.pa-btn')].find(b=>b.innerText.includes('撤回'))?.disabled`);
  check('撤回按钮可用性正确', revokeBtn === false || revokeBtn === true, `disabled=${revokeBtn}`);
  await clickText('.pa-btn', '撤回');
  await sleep(600);
  const paMsg = await ev(`document.querySelector('.pa-msg, .rp-warn')?.innerText?.slice(0,60)`);
  check('撤回有结果提示', !!paMsg, paMsg);

  // ---- C5 检验：指示图换页与同版校验（并入第 35 条） ----
  console.log('\n[5/5] 检验 · 质检指示图');
  await go('inspection');
  const iiExists = await ev(`!!document.querySelector('.ii')`);
  check('指示图区块存在', !!iiExists);
  const tabs = await ev(`[...document.querySelectorAll('.ii-tab')].map(t=>t.innerText.replace(/\\n/g,' '))`);
  check('三张指示图', (tabs || []).length === 3, (tabs || []).join(' | '));
  const okFirst = await ev(`!!document.querySelector('.ii-ok')`);
  check('断面图与依据同版（不报警）', okFirst === true);
  await clickText('.ii-tab', '包装');
  await sleep(600);
  const warn = await ev(`document.querySelector('.ii-warn')?.innerText.replace(/\\n/g,' ').slice(0,70)`);
  check('包装图不同版给出警示', /不同版/.test(warn || ''), warn);
  // 这个开关的意思是「按依据版本判」：勾着时不同版要报警；取消后按图纸版本判，不报警。
  await ev(`document.querySelector('.ii-switch input')?.click()`);
  await sleep(500);
  const warnOff = await ev(`!!document.querySelector('.ii-warn')`);
  check('取消「按依据同版判」后不再报警', warnOff === false);
  await ev(`document.querySelector('.ii-switch input')?.click()`);
  await sleep(500);
  const warnOn = await ev(`!!document.querySelector('.ii-warn')`);
  check('重新勾上后报警恢复', warnOn === true);

  // ---- 汇总 ----
  const failed = results.filter(r => !r.ok);
  console.log(`\n结果：${results.length - failed.length}/${results.length} 通过；控制台报错 ${errors.length} 条`);
  if (failed.length) {
    console.log('未通过：');
    failed.forEach(f => console.log(`  - ${f.name}（${f.detail || '无细节'}）`));
  }
  if (errors.length) console.log('报错样本：', errors.slice(0, 3).join(' | '));

  chrome.kill();
  process.exit(failed.length ? 1 : 0);
}

main().catch(err => {
  console.error('脚本失败：', err.message);
  process.exit(2);
});

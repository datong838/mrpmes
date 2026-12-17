#!/usr/bin/env node
// 页面运行时探针（单页）：接 Chrome DevTools Protocol（无扩展），打开页面并读取真实 /api 请求、异常、禁词与 DOM 概况。
// 用法：
//   node 开发任务卡/checks/page_probe.mjs --route "/page/quotation" [--base http://127.0.0.1:5173] [--chromePort 9223]
//        [--min-calls 1] [--wait 4500] [--json]
// 通过条件（任一不满足 exit 1）：无运行异常、无失败 /api 请求、非 404 页、无禁词、业务 /api 2xx 请求数 >= min-calls。
// 环境依赖：renderer(5173) 与 Chrome 远程调试(9223) 均在运行；未运行时报「环境未就绪」并 exit 2。
import { writeSync } from 'node:fs';
const argv = process.argv.slice(2);
const arg = (n, d) => {
  const i = argv.findIndex((a) => a === '--' + n || a.startsWith('--' + n + '='));
  if (i < 0) return d;
  const hit = argv[i];
  if (hit.includes('=')) return hit.split('=').slice(1).join('=');
  const next = argv[i + 1];
  return next === undefined || next.startsWith('--') ? true : next;
};
const ROUTE = arg('route', '');
const BASE = String(arg('base', 'http://127.0.0.1:5173')).replace(/\/$/, '');
const CHROME = `http://127.0.0.1:${arg('chromePort', '9223')}`;
const MIN_CALLS = Number(arg('min-calls', '1'));
const WAIT = Number(arg('wait', '4500'));
const JSON_OUT = Boolean(arg('json', false));
const BANNED = ['临时', '测试', '演示', '示例', 'mock', 'Mock'];
// 业务域正式术语豁免：这些词在对应页面是业务名词（线框图/方案/页面标题即含），
// 不是「临时样张/占位」禁词。按路由精确豁免，其它页面与卡验收口径不变。
const BANNED_EXEMPT = {
  '/page/correction-recovery': ['临时'], // 「临时占用」= ADM03 正式恢复域名词，页面标题/页签/下拉均含
  '/page/equipment-qualification': ['测试'], // 「实际测试」「测试映射」= EQ03 验收术语（按原检查规范记录实际测试），非占位样张
  '/page/terminal-governance': ['临时'], // 「临时设备」= ADM02 legacyDevicesTemp 业务字段（设备台账 100 台/临时设备 82 台），非占位词
};

function emit(obj) {
  writeSync(1, JSON.stringify(obj) + '\n');
}

function finish(code, payload) {
  if (JSON_OUT) emit(payload);
  process.exit(code);
}

async function main() {
  if (!ROUTE) {
    console.error('缺少 --route');
    process.exit(2);
  }
  // 环境预检
  for (const [name, url] of [['renderer', BASE], ['chrome', `${CHROME}/json/version`]]) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(2500) });
      if (!r.ok && name === 'chrome') throw new Error(`HTTP ${r.status}`);
    } catch (e) {
      const msg = `环境未就绪：${name} 不可达（${url}）：${e.message}`;
      if (JSON_OUT) emit({ ok: false, envMissing: name, message: msg });
      else console.error(msg);
      process.exit(2);
    }
  }
  const url = `${BASE}/#${ROUTE}`;
  let target;
  {
    const res = await fetch(`${CHROME}/json/new?${encodeURIComponent(url)}`, { method: 'PUT' });
    if (!res.ok) finish(2, { ok: false, message: `new target failed HTTP ${res.status}` });
    target = await res.json();
  }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  const pending = new Map();
  let seq = 0;
  const send = (method, params = {}) =>
    new Promise((resolve) => {
      const id = ++seq;
      pending.set(id, resolve);
      ws.send(JSON.stringify({ id, method, params }));
    });
  const api200 = [];
  const apiFailed = [];
  const exceptions = [];
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = () => reject(new Error('websocket error'));
  });
  ws.onmessage = (ev) => {
    let msg;
    try { msg = JSON.parse(ev.data); } catch { return; }
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    }
    if (msg.method === 'Runtime.exceptionThrown') {
      const d = msg.params.exceptionDetails || {};
      exceptions.push((d.exception && (d.exception.description || d.exception.value)) || d.text || 'exception');
    }
    if (msg.method === 'Network.responseReceived') {
      const u = msg.params.response.url || '';
      if (!u.includes('/api/')) return;
      const p = u.replace(BASE, '').replace('http://127.0.0.1:8080', '');
      const st = msg.params.response.status;
      if (st >= 200 && st < 300) api200.push(p);
      else apiFailed.push(`${st} ${p}`);
    }
  };
  await send('Runtime.enable');
  await send('Network.enable');
  await new Promise((r) => setTimeout(r, WAIT));
  let info = {};
  try {
    const probe = await send('Runtime.evaluate', {
      expression: `(() => {
        const txt = document.body ? (document.body.innerText || '') : '';
        return {
          len: txt.length,
          rows: document.querySelectorAll('tbody tr').length,
          notFound: !!document.querySelector('[data-testid="not-found"]'),
          stepper: !!document.querySelector('.exec-stepper, [data-node-stepper], nav[aria-label*="步骤"]'),
          title: (document.title || '').slice(0, 120),
          text: txt.slice(0, 20000),
        };
      })()`,
      returnByValue: true,
    });
    info = (probe.result && probe.result.result && probe.result.result.value) || {};
  } catch (e) {
    exceptions.push('evaluate failed: ' + e.message);
  }
  try { ws.close(); } catch {}
  await fetch(`${CHROME}/json/close/${target.id}`).catch(() => {});
  // 排除全局身份引导请求（顶栏 whoami / 员工总数 / im / chat）
  const biz = api200.filter(
    (u) =>
      !/\/api\/(chat|im)\//.test(u) &&
      !/\/api\/auth\//.test(u) &&
      !/\/api\/tnet\/page\/peopleJourney\?pageSize=1$/.test(u),
  );
  const text = String(info.text || '');
  const exempt = BANNED_EXEMPT[ROUTE] || [];
  const banned = BANNED.filter((w) => !exempt.includes(w) && text.includes(w));
  const problems = [];
  if (exceptions.length) problems.push(`运行异常 ${exceptions.length} 条`);
  if (apiFailed.length) problems.push(`失败请求 ${apiFailed.length} 条`);
  if (info.notFound) problems.push('落到 404 页');
  if (banned.length) problems.push(`出现禁词 ${banned.join('/')}`);
  if (biz.length < MIN_CALLS) problems.push(`业务请求 ${biz.length} < ${MIN_CALLS}`);
  const result = {
    ok: problems.length === 0,
    route: ROUTE,
    url,
    bizCalls: biz.length,
    calls: biz.slice(0, 12),
    failed: apiFailed.slice(0, 8),
    exceptions: exceptions.slice(0, 4),
    textLen: info.len || 0,
    rows: info.rows || 0,
    stepper: !!info.stepper,
    notFound: !!info.notFound,
    banned,
    problems,
  };
  if (!JSON_OUT) {
    const flag = result.ok ? '✓' : '✗';
    console.log(
      `${flag} ${ROUTE} calls=${result.bizCalls} rows=${result.rows} len=${result.textLen} stepper=${result.stepper ? 'Y' : 'N'}` +
        (problems.length ? ` | ${problems.join('；')}` : ''),
    );
    if (apiFailed.length) console.log('  fail:', apiFailed.slice(0, 5).join(' | '));
    if (exceptions.length) console.log('  ex:', String(exceptions[0]).slice(0, 240));
  }
  if (JSON_OUT) emit(result);
  process.exit(result.ok ? 0 : 1);
}

main().catch((e) => {
  const msg = `探针异常：${e && e.message ? e.message : e}`;
  if (JSON_OUT) emit({ ok: false, message: msg });
  else console.error(msg);
  process.exit(2);
});

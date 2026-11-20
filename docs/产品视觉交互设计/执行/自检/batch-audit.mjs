#!/usr/bin/env node
// 347 路由全量自检的批次驱动器 —— 替代手写 while 循环 + `| tail -3`
//
// 解决的三个痛点：
//   1. 看不到进度：原写法 `node full-audit.mjs | tail -3` 中 tail 会缓冲到进程退出才输出，
//      整批 5~6 分钟界面全静默。这里用 stdio=inherit 逐批实时透传，并在每批前后打印进度行。
//   2. 重复劳动：同一批 full/narrow 被反复跑了 3 轮。这里用 .audit-state.json 按
//      「视口 + 批次 + 代码签名」去重，代码没改就跳过；改了才重跑。
//   3. 遗留进程：每个单元同步串行，full-audit.mjs 自带 chrome.kill()；脚本额外在启动时
//      清理本脚本端口段(默认 10500+)的残留 CDP，绝不碰 4178 或系统 node。
//
// 用法：
//   node batch-audit.mjs                    # full+narrow 全跑，自动去重
//   node batch-audit.mjs --view full        # 只跑宽屏
//   node batch-audit.mjs --view narrow      # 只跑窄屏(390x844)
//   node batch-audit.mjs --only 4           # 只跑第 4 批
//   node batch-audit.mjs --force            # 忽略去重，强制重跑
//   node batch-audit.mjs --dry              # 只预览将跑什么，不执行
//   node batch-audit.mjs --batches 8        # 改分批数
//   BASE=http://127.0.0.1:4178 node batch-audit.mjs
//
// 注意：调用本脚本时【不要】再接 `| tail`，否则进度行又被缓冲，前功尽弃。

import {spawnSync} from 'node:child_process';
import {readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync, unlinkSync, readdirSync, statSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';

const here = dirname(fileURLToPath(import.meta.url));
const AUDIT = join(here, 'full-audit.mjs');
const ROUTES = join(here, 'routes.json');
const STATE = join(here, '.audit-state.json');
const REPORT_DIR = join(here, 'reports');
const RAW = '/tmp/full-audit.json';
const MRPMES = (() => {
  try { return spawnSync('git', ['-C', here, 'rev-parse', '--show-toplevel'], {encoding: 'utf8'}).stdout.trim() || dirname(dirname(here)); }
  catch { return dirname(dirname(here)); }
})(); // .../mrpmes（仓库根，不是 docs 目录）
const SRC_REL = 'docs/产品视觉交互设计/交互原型/src';
const BASE = process.env.BASE || 'http://127.0.0.1:4178';

// ---------- 参数 ----------
const argv = process.argv.slice(2);
const val = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const opt = {
  view: val('--view', 'both'),
  batches: Number(val('--batches', 6)),
  only: val('--only', null) ? Number(val('--only', null)) : null,
  force: argv.includes('--force'),
  dry: argv.includes('--dry'),
  portBase: Number(val('--port-base', 10500)),
  timeoutMs: Number(val('--timeout', 600000)),
  cleanOnly: argv.includes('--clean'),
};
if (!['full', 'narrow', 'both'].includes(opt.view)) die('--view 只能是 full | narrow | both');
const views = opt.view === 'both' ? ['full', 'narrow'] : [opt.view];

function die(msg) { console.error('✗ ' + msg); process.exit(1); }
function now() { const d = new Date(); return d.toLocaleString('zh-CN', {hour12: false}); }
function log(s) { console.log(s); }

// ---------- 代码签名：路由表 + 原型源码改动状态 ----------
function codeSignature() {
  // 按「源码内容」签名，而不是 git status：
  //   - 改了代码      → 签名变，相关批次重跑（正确）
  //   - 只是 commit   → 签名不变，不会因为提交又白跑一轮
  //   - 改完又改回来  → 签名回到原值，已通过的批次直接复用
  let routesHash = '';
  try { routesHash = createHash('sha1').update(readFileSync(ROUTES)).digest('hex').slice(0, 10); }
  catch { die('缺少 ' + ROUTES); }
  const files = [];
  const walk = d => {
    for (const name of readdirSync(d)) {
      const p = join(d, name);
      const st = statSync(p);
      if (st.isDirectory()) walk(p);
      else if (/\.(jsx?|mjs|css|json)$/.test(name)) files.push(p);
    }
  };
  try { walk(join(MRPMES, SRC_REL)); } catch { die('找不到源码目录 ' + SRC_REL); }
  files.sort();
  const h = createHash('sha1');
  for (const f of files) { h.update(f.slice(MRPMES.length)); h.update('\0'); h.update(readFileSync(f)); h.update('\0'); }
  const sig = createHash('sha1').update(routesHash + '|' + h.digest('hex')).digest('hex').slice(0, 10);
  let changed = 0;
  try {
    const r = spawnSync('git', ['-C', MRPMES, 'status', '--porcelain', '--', SRC_REL], {encoding: 'utf8'});
    changed = (r.stdout || '').split('\n').filter(Boolean).length;
  } catch {}
  return {sig, changed, files: files.length};
}

// ---------- 分批 ----------
const routes = JSON.parse(readFileSync(ROUTES, 'utf8'));
function chunk(arr, n) {
  const out = [], size = Math.ceil(arr.length / n);
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}
const batches = chunk(routes, opt.batches);

// ---------- 状态 ----------
let state = {};
if (existsSync(STATE)) {
  try { state = JSON.parse(readFileSync(STATE, 'utf8')); } catch { state = {}; }
}

// ---------- 残留 CDP 清理（仅本脚本端口段） ----------
function cleanupOwnPorts() {
  const lastPort = opt.portBase + opt.batches + 2;
  const r = spawnSync('lsof', ['-nP', '-iTCP-' + opt.portBase + '-' + lastPort, '-sTCP:LISTEN', '-t'], {encoding: 'utf8'});
  const pids = (r.stdout || '').trim().split('\n').filter(Boolean);
  for (const pid of pids) {
    if (pid === String(process.pid)) continue;
    try { process.kill(Number(pid), 'SIGTERM'); log('  · 清理残留 CDP pid=' + pid); } catch {}
  }
  return pids.length;
}

// ---------- 主流程 ----------
const {sig, changed, files} = codeSignature();
if (!existsSync(REPORT_DIR)) mkdirSync(REPORT_DIR, {recursive: true});

log('═'.repeat(72));
log(`批次自检 ${now()}  路由=${routes.length}  分批=${opt.batches}  视口=${views.join('+')}  sig=${sig}  源码文件=${files}  未提交改动=${changed}  BASE=${BASE}`);
log('═'.repeat(72));

if (opt.cleanOnly) {
  const n = cleanupOwnPorts();
  log(`清理完成：端口段 ${opt.portBase}+ 残留 ${n} 个。未触碰 4178 及系统进程。`);
  process.exit(0);
}

const cleared = cleanupOwnPorts();
if (cleared) log(`· 已清理本端口段残留 ${cleared} 个`);

let run = 0, skip = 0, fail = 0;
const plan = [];
for (const view of views) {
  for (let bi = 1; bi <= batches.length; bi++) {
    if (opt.only && bi !== opt.only) continue;
    const key = `${view}#${bi}`;
    const prev = state[key];
    const done = prev && prev.sig === sig && prev.ok && existsSync(prev.report || '');
    if (done && !opt.force) { skip++; plan.push(`${key} 跳过(已通过)`); continue; }
    plan.push(`${key} 待跑(${batches[bi - 1].length} 路由)`);
  }
}
if (opt.dry) { log('\n【dry-run】将执行：'); plan.forEach(p => log('  ' + p)); log(`\n合计 跑=${plan.filter(x=>x.includes('待跑')).length} 跳过=${skip}`); process.exit(0); }

let port = opt.portBase;
for (const view of views) {
  const dims = view === 'narrow' ? {W: '390', H: '844'} : {W: '1440', H: '900'};
  for (let bi = 1; bi <= batches.length; bi++) {
    if (opt.only && bi !== opt.only) continue;
    const key = `${view}#${bi}`;
    const prev = state[key];
    if (prev && prev.sig === sig && prev.ok && existsSync(prev.report || '') && !opt.force) {
      log(`\n[跳过] ${key}  代码签名未变且上次通过 → ${prev.report}`);
      skip++; continue;
    }

    const portCur = port++;
    const report = join(REPORT_DIR, `${view}-b${bi}.json`);
    const rs = batches[bi - 1];
    log(`\n${'─'.repeat(68)}`);
    log(`[开始] ${key}  ${now()}  ${rs.length} 路由  port=${portCur}  ${dims.W}x${dims.H}`);
    log(`       routes[${bi}]: ${rs.slice(0, 3).join(', ')} ... ${rs.slice(-2).join(', ')}`);
    log('─'.repeat(68));

    // 每次跑前删掉旧 RAW，避免上一次结果被误读
    try { if (existsSync(RAW)) unlinkSync(RAW); } catch {}

    const env = {...process.env, BASE, PORT: String(portCur), ROUTE: rs.join(','), WIDTH: dims.W, HEIGHT: dims.H};
    const r = spawnSync(process.execPath, [AUDIT], {env, stdio: 'inherit', timeout: opt.timeoutMs});

    if (r.error || r.status !== 0 || !existsSync(RAW)) {
      log(`[失败] ${key}  exit=${r.status} ${r.error ? r.error.message : ''}`);
      state[key] = {sig, ok: false, ts: Date.now(), err: String(r.error || r.status)};
      fail++;
      continue;
    }

    copyFileSync(RAW, report);
    let issues = '?', bad = '?';
    try {
      const data = JSON.parse(readFileSync(report, 'utf8'));
      bad = data.filter(x => x.issues && x.issues.length).length;
      issues = data.reduce((a, x) => a + (x.issues ? x.issues.length : 0), 0);
    } catch {}
    state[key] = {sig, ok: true, ts: Date.now(), report, routes: rs.length, bad, issues};
    writeFileSync(STATE, JSON.stringify(state, null, 1));
    run++;
    log(`[完成] ${key}  ${now()}  问题路由=${bad} 问题项=${issues}  → ${report}`);
  }
}
writeFileSync(STATE, JSON.stringify(state, null, 1));

log('\n' + '═'.repeat(72));
log(`汇总 ${now()}  本次跑=${run} 跳过=${skip} 失败=${fail}  sig=${sig}`);
for (const view of views) {
  const doneKeys = Object.keys(state).filter(k => k.startsWith(view + '#') && state[k].sig === sig && state[k].ok);
  log(`  ${view}: ${doneKeys.length}/${batches.length} 批已通过`);
}
log('报告目录: ' + REPORT_DIR);
log('═'.repeat(72));
process.exit(fail ? 1 : 0);

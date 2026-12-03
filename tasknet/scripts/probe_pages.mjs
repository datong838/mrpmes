/**
 * 页面可挂载性诊断：把「366 个页面 / 307 个可渲染组件」逐个对着真服务探活，
 * 产出 911-页面可挂载性诊断.csv —— 每页一行：组件名、首个接口路径、HTTP 状态、结论。
 *
 *   node tasknet/scripts/probe_pages.mjs [--base http://127.0.0.1:8080]
 *
 * 结论口径（不猜）：
 *   可挂载  接口 200（有真数据或合法空集）
 *   需参数  400（缺必填查询参数）
 *   未实现  404（后端无此路由）
 *   鉴权    401/403
 *   待建组件 页面文件只有服务层导出、无可渲染组件
 */
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.argv.includes('--base')
  ? process.argv[process.argv.indexOf('--base') + 1]
  : 'http://127.0.0.1:8080';
const TENANT = process.env.DEV_TENANT_ID || '11111111-1111-4111-8111-111111111111';
const SRC = path.resolve(import.meta.dirname, '../../client/renderer/src');
const OUT = path.resolve(import.meta.dirname, '..', '911-页面可挂载性诊断.csv');

function walk(dir, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, acc);
    else if (e.name.endsWith('.tsx') && !e.name.includes('.test.')) acc.push(p);
  }
  return acc;
}

const files = walk(path.join(SRC, 'pages'));
const rows = [];
for (const f of files) {
  const s = fs.readFileSync(f, 'utf8');
  const rel = path.relative(SRC, f).replace(/\.tsx$/, '').replace(/\\/g, '/');
  const comps = [
    ...s.matchAll(/export function ([A-Z]\w+)\s*\([^)]*\)\s*:\s*(?:JSX\.Element|React\.\w+|ReactElement)/g),
  ].map((m) => m[1]).filter((c) => !c.startsWith('create') && !c.endsWith('Api') && !c.endsWith('Error'));
  // 只取 /api/tnet 或 /api/... 的第一条真实路径（跳过模板变量）
  const paths = [...s.matchAll(/['"`](\/api\/[^'"`]*)['"`]/g)]
    .map((m) => m[1])
    .filter((p) => !p.includes('${'))
    .filter((p) => !/submit|complete|retry|review|create|draft|follow/.test(p));
  const api = paths[0] || '';
  rows.push({ rel, comp: comps[0] || '', api });
}

async function probe(api) {
  if (!api) return { status: '', verdict: '待建组件（无组件或无接口）' };
  const url = BASE + api + (api.includes('?') ? '&' : '?') + 'limit=1';
  try {
    const res = await fetch(url, { headers: { 'X-Dev-Tenant-Id': TENANT, Accept: 'application/json' } });
    const st = res.status;
    const verdict =
      st === 200 ? '可挂载' : st === 400 ? '需参数' : st === 404 ? '未实现' : st === 401 || st === 403 ? '鉴权' : `其他(${st})`;
    return { status: st, verdict };
  } catch (e) {
    return { status: 'ERR', verdict: '服务不可达' };
  }
}

const out = [];
const BATCH = 8;
for (let i = 0; i < rows.length; i += BATCH) {
  const chunk = rows.slice(i, i + BATCH);
  const res = await Promise.all(chunk.map(async (r) => ({ ...r, ...(await probe(r.api)) })));
  out.push(...res);
  if (i % 80 === 0) process.stdout.write(`  探活 ${i}/${rows.length}\r`);
}

const order = { 可挂载: 0, 需参数: 1, 未实现: 2, 鉴权: 3 };
out.sort((a, b) => (order[a.verdict] ?? 9) - (order[b.verdict] ?? 9) || a.rel.localeCompare(b.rel));
const lines = ['页面文件,组件名,首个接口,HTTP状态,结论'];
for (const r of out) lines.push([r.rel, r.comp, r.api, r.status, r.verdict].map((x) => `"${x}"`).join(','));
fs.writeFileSync(OUT, '\uFEFF' + lines.join('\n') + '\n');

const tally = {};
for (const r of out) tally[r.verdict] = (tally[r.verdict] || 0) + 1;
console.log('\n页面总数', out.length, '｜', JSON.stringify(tally));
console.log('→', OUT);

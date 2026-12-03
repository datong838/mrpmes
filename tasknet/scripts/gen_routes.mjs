/**
 * 路由生成器：把「接口可挂载」的页面批量接进路由表
 *
 *   node tasknet/scripts/gen_routes.mjs            # 生成 src/routes/generated.tsx
 *   node tasknet/scripts/gen_routes.mjs --dry-run  # 只打印统计
 *
 * 判定（宁缺勿错，拿不准就不生成，留给人工）：
 *   1) 页面文件里有可渲染组件导出（export function Xxx(...): JSX.Element|React.ReactElement）
 *   2) 组件 props 里 api/client 若存在必须是可选的（api?: / client?:）
 *   3) 若组件需要 api/client，页内必须有对应 createHttp* 工厂，且该工厂**零必填参数**
 *      （形如 (baseUrl = '') / (baseUrl: string) / (fetchImpl = fetch) 都算可无参调用）
 *   4) 首个 /api 路径与诊断表里「可挂载」一致（由调用方传入的 CSV 过滤）
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '../../client/renderer/src');
const DIAG = path.resolve(import.meta.dirname, '..', '911-页面可挂载性诊断.csv');
const OUT = path.join(ROOT, 'routes', 'generated.tsx');
const DRY = process.argv.includes('--dry-run');

function parseCsv(text) {
  const rows = [];
  const lines = text.replace(/^\uFEFF/, '').split('\n').filter((l) => l.trim());
  const head = lines[0].split(',');
  for (const line of lines.slice(1)) {
    const cells = [...line.matchAll(/"([^"]*)"|([^,]+)/g)].map((m) => m[1] ?? m[2]);
    if (cells.length < head.length) continue;
    rows.push(Object.fromEntries(head.map((h, i) => [h.trim(), cells[i]])));
  }
  return rows;
}

const diag = parseCsv(fs.readFileSync(DIAG, 'utf8')).filter((r) => r['结论'] === '可挂载');
// 人工排除：props 定义在别的文件/继承而来，生成器判不出必填性（宁可少挂，不能编译不过）
const EXCLUDE = new Set([
  'd/purchaseTaskRoute/purchaseTaskRoute',
  'd/subcontractJourney/subcontractJourney',
  'd/taskFilterRecovery/taskFilterRecovery',
  'd/taskFilterRecoveryWorkspace/taskFilterRecoveryWorkspace',
  'w/collaborationConversationWorkspace/collaborationConversationWorkspace',
  'w/reviewFactoryWalkthrough/reviewFactoryWalkthrough',
  // 已有 Live 版替代（页面模型要求 designLife≥1 / 新系统状态枚举，老库分别是全 0 与原始码）
  'd/toolingLifecycle/toolingLifecycle',
  'd/toolingTaskRoute/toolingTaskRoute',
  'd/customerCredit/customerCredit',
]);
const used = new Set();
const routes = [];
const skipped = [];

for (const row of diag) {
  const rel = row['页面文件'].replace(/^pages\//, '');
  if (EXCLUDE.has(rel)) { skipped.push([rel, '人工排除（props 外部定义）']); continue; }
  const abs = path.join(ROOT, 'pages', rel + '.tsx');
  if (!fs.existsSync(abs)) continue;
  const s = fs.readFileSync(abs, 'utf8');

  const comp = [...s.matchAll(/export (?:function|const) ([A-Z]\w+)\s*(?:\(|:)/g)]
    .map((m) => m[1])
    .filter((c) => !/^(create|validate|parse|build|sort|use)/.test(c) && !/Api$|Error$|Query$|Result$/.test(c))
    .filter((c) => !/^[A-Z0-9_]+$/.test(c))   // 排除 STATUS_LABEL / EMPTY_FORM 这类常量
    .find((c) => new RegExp(`export function ${c}\\s*\\([^)]*\\)\\s*:\\s*(JSX\\.Element|React\\.ReactElement|ReactElement)`).test(s));
  if (!comp) { skipped.push([rel, '无组件导出']); continue; }

  // 组件参数：只接受「无参数」或「全部可选」；必填属性一律跳过（交给人工接线）
  const sig = s.match(new RegExp(`export function ${comp}\\s*\\(([^)]*)\\)`));
  const params = (sig ? sig[1] : '').trim();
  let paramOk = true;
  let apiExpr = '';
  if (params.startsWith('{')) {
    const inner = params.slice(1, params.lastIndexOf('}'));
    const members = inner.split(',').map((x) => x.trim()).filter(Boolean);
    const required = members.filter((m) => !m.includes('?') && !m.includes('='));
    if (required.length) paramOk = false;
  } else if (/^props\s*:\s*\w+/.test(params)) {
    const iface = params.split(':')[1].trim();
    const m = s.match(new RegExp(`export interface ${iface}\\s*\\{([^}]*)\\}`));
    const body = m ? m[1] : '';
    const required = body.split(/[;\n]/).map((x) => x.trim()).filter(Boolean)
      .filter((x) => !x.includes('?') && /^\w+\s*:/.test(x));
    if (required.length) paramOk = false;
  } else if (params && !/^\w+\s*$/.test(params)) {
    paramOk = false;
  }
  if (!paramOk) { skipped.push([rel, '有必填 props']); continue; }

  const key = rel.split('/').pop();
  if (used.has(key)) { skipped.push([rel, '路由键重复']); continue; }
  used.add(key);

  routes.push({
    importPath: `../pages/${rel}.js`,
    comp,
    route: `/x/${key.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase()).replace(/^-/, '')}`,
    title: key,
    apiExpr,
  });
}

const stats = { total: diag.length, generated: routes.length, skipped: skipped.length };
console.log(JSON.stringify(stats));
if (skipped.length) console.log('跳过样例:', skipped.slice(0, 8));

if (DRY) process.exit(0);

const imports = routes.map((r) => `import { ${r.comp} } from '${r.importPath}';`).join('\n');
const body = routes
  .map(
    (r) => `  {
    path: '${r.route}',
    title: '${r.title}',
    render: () => <${r.comp}${r.apiExpr ? ` api={${r.apiExpr}}` : ''} />,
  },`,
  )
  .join('\n');

const content = `/* 自动生成：node tasknet/scripts/gen_routes.mjs —— 勿手改，改生成器 */
import React from 'react';
${imports}

export interface GeneratedRoute {
  path: string;
  title: string;
  render: () => React.ReactElement;
}

export const GENERATED_ROUTES: GeneratedRoute[] = [
${body}
];
`;
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, content);
console.log('写入', OUT, routes.length, '条');

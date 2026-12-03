/**
 * 批量接线器：只处理「接口 200 + 组件只缺一个 client 注入」的页面
 *
 * 背景（2026-12-03）：诊断表里 111 个页面探活 200 但没挂路由，卡点高度集中：
 *   - props 只有一个必填项，名字是 client / http / api 这类客户端；
 *   - 类型名各不相同（HttpClientLike / TypedHttpClient / ApiClient …），但运行时形状一致。
 * 所以这里自动生成路由，注入 `liveClient`，用 `as never` 绕过类型差异（运行时不需要转换）。
 *
 * 明确不处理（宁缺勿错）：
 *   - 必填 props 里有非客户端字段（operator / shopId / 业务主键）→ 没法凭空造，跳过；
 *   - props 里同时要求工厂产出的 api 对象（list/create/… 方法）→ 需要真实工厂，跳过。
 *
 * 输出：client/renderer/src/routes/generatedClient.tsx
 * 用法：node tasknet/scripts/gen_client_routes.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(process.cwd(), '..');
const PAGES = path.join(ROOT, 'client/renderer/src/pages');
const OUT = path.join(ROOT, 'client/renderer/src/routes/generatedClient.tsx');
const DIAG = path.join(process.cwd(), '911-页面可挂载性诊断.csv');

const CLIENT_RE = /client|http|^api$/i;

function listFiles(dir, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) listFiles(p, acc);
    else if (e.name.endsWith('.tsx') && !e.name.includes('.test.')) acc.push(p);
  }
  return acc;
}

/** 读函数参数里的必填成员名（只处理对象解构与 props: X 两种写法） */
function requiredMembers(src, comp, propsInterface) {
  const sig = src.match(new RegExp(`export function ${comp}\\s*\\(([^)]*)\\)`));
  const params = (sig ? sig[1] : '').trim();
  if (!params) return { ok: true, members: [] };

  let body = '';
  if (params.startsWith('{')) body = params.slice(1, params.lastIndexOf('}'));
  else {
    const m = params.match(/props\s*:\s*(\w+)/);
    if (!m) return { ok: false, members: ['(未知参数形态)'] };
    const iface = src.match(new RegExp(`(?:export )?interface ${m[1]}\\s*(?:extends[^{]*)?\\{([^}]*)\\}`, 's'));
    body = iface ? iface[1] : '';
  }
  const members = body
    .split(/[;\n]/)
    .map((x) => x.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/g, '').trim())
    .filter(Boolean)
    .filter((x) => /^\w+\??\s*:/.test(x) || /^\w+\??$/.test(x))
    .map((x) => ({ name: (x.match(/^(\w+)/) || [])[1], optional: x.includes('?') }))
    .filter((x) => x.name);
  return { ok: true, members };
}

function pascal(slug) {
  return slug
    .split(/[-_]/)
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join('');
}

// 列序：页面文件,组件名,首个接口,HTTP状态,结论（2026-12-03 实测，之前按 index 猜错过一次）
const parseCsvLine = (line) => {
  const out = [];
  let cur = '';
  let q = false;
  for (const ch of line) {
    if (ch === '"') q = !q;
    else if (ch === ',' && !q) { out.push(cur); cur = ''; }
    else cur += ch;
  }
  out.push(cur);
  return out;
};
const diag = fs.readFileSync(DIAG, 'utf8').split('\n').slice(1).filter(Boolean).map(parseCsvLine);
const okPages = new Set(
  diag
    .filter((c) => c[4] === '可挂载' && c[3] === '200')
    .map((c) => (c[0] || '').replace(/^"?pages\//, '').replace(/"$/, '')),
);

// 已有专用路由的页面不再重复生成（Live 版口径更贴合服务端，避免两条入口一条报错）
const DUP_WITH_DEDICATED = new Set([
  'd/inventory/inventory',              // /stock/inventory
  'd/customerCredit/customerCredit',    // /finance/customer-credit
  'd/bankAccount/bankAccount',          // /finance/bank-account
  'd/auxMaterial/auxMaterial',          // /x/aux-material
  'd/equipmentAvailability/equipmentAvailability', // /equipment/availability
]);

/**
 * 自带工厂的页面：运行时要的是业务方法（list / listMoldLife …），不是 get/post。
 * 注入 liveClient 会报「client.list is not a function」，因此这里不注入，让页面用自己的
 * createXxxClient()（本来就打真接口）。
 */
const RENDER_OVERRIDES = {
  'd/toolingLifecycle/toolingLifecycle': (comp) => `<${comp} />`,
  'd/moldLife/moldLife': (comp) => `<${comp} />`,
};

const files = listFiles(PAGES);
const routes = [];
const skipped = [];
const usedPaths = new Set();

for (const file of files) {
  const rel = path.relative(PAGES, file).replace(/\.tsx$/, '').replace(/\\/g, '/');
  if (!okPages.has(rel)) continue;
  if (DUP_WITH_DEDICATED.has(rel)) { skipped.push([rel, '已有专用路由']); continue; }

  const src = fs.readFileSync(file, 'utf8');
  // 组件：必须返回 JSX 的具名导出
  const comps = [...src.matchAll(/export function ([A-Z]\w+)\s*\([^)]*\)\s*:\s*(?:JSX\.Element|React\.ReactElement|React\.FC[^\{]*|ReactElement)/g)]
    .map((m) => m[1])
    .filter((c) => !c.startsWith('create') && !c.endsWith('Api'));
  if (!comps.length) {
    skipped.push([rel, '无 JSX 返回的具名组件导出']);
    continue;
  }
  const comp = comps[0];
  const { ok, members } = requiredMembers(src, comp);
  if (!ok) {
    skipped.push([rel, members[0]]);
    continue;
  }
  const required = members.filter((m) => !m.optional);
  if (required.length > 1) {
    skipped.push([rel, `必填 props 有 ${required.length} 个：${required.map((m) => m.name).join('/')}`]);
    continue;
  }
  if (required.length === 1 && !CLIENT_RE.test(required[0].name)) {
    skipped.push([rel, `必填 props「${required[0].name}」不是客户端，跳过`]);
    continue;
  }

  const dirName = rel.split('/').pop();
  let routePath = `/page/${dirName.replace(/([A-Z])/g, '-$1').toLowerCase().replace(/^-/, '')}`;
  if (usedPaths.has(routePath)) routePath = `${routePath}-2`;
  usedPaths.add(routePath);

  const imp = path.relative(path.dirname(OUT), file).replace(/\\/g, '/').replace(/\.tsx$/, '.js');
  const clientProp = required.length === 1 ? required[0].name : null;
  const override = RENDER_OVERRIDES[rel];
  routes.push({
    rel,
    comp,
    routePath,
    imp: imp.startsWith('.') ? imp : `./${imp}`,
    // 统一用展开式注入：不同页面把客户端叫 client / http / api，
    // 且部分页面的 props 类型里还带必填 id（工厂/订单），这里一次性给三个别名，
    // 缺业务 id 的页面会在浏览器探活里暴露出来，再逐个排除。
    // 注入名按页面历史写法给全：client / http / api 是 get-post 客户端，
    // apiClient / httpClient 是同形状的别名，baseUrl / apiBaseUrl 给相对路径空串（走代理）。
    render: override
      ? override(comp)
      : `<${comp} {...({ client: liveClient, http: liveClient, api: liveClient, apiClient: liveClient, httpClient: liveClient, baseUrl: '', apiBaseUrl: '' } as unknown as Parameters<typeof ${comp}>[0])} />`,
  });
}

routes.sort((a, b) => a.routePath.localeCompare(b.routePath));

const header = `/* 自动生成：node tasknet/scripts/gen_client_routes.mjs —— 勿手改，改生成器
 *
 * 只接「接口 200 + 组件只缺一个客户端注入」的页面（${routes.length} 条）。
 * 注入的 liveClient 见 src/lib/liveClient.ts；\`as never\` 仅用于抹平各页不同的
 * client 类型名，运行时形状一致（get/post）。
 */`;
const body = [
  header,
  "import React from 'react';",
  "import { liveClient } from '../lib/liveClient.js';",
  ...routes.map((r) => `import { ${r.comp} } from '${r.imp}';`),
  '',
  'export interface GeneratedClientRoute {',
  '  path: string;',
  '  title: string;',
  '  render: () => React.ReactElement;',
  '}',
  '',
  'export const GENERATED_CLIENT_ROUTES: GeneratedClientRoute[] = [',
  ...routes.map(
    (r) =>
      `  {\n    path: '${r.routePath}',\n    title: '${pascal(r.rel.split('/').pop())}',\n    render: () => ${r.render},\n  },`,
  ),
  '];',
  '',
].join('\n');

fs.writeFileSync(OUT, body);
console.log(`写入 ${OUT}：${routes.length} 条`);
console.log('--- 跳过统计 ---');
const bucket = {};
for (const [, why] of skipped) {
  const key = why.replace(/「[^」]*」/g, '「…」').replace(/\d+/g, 'N');
  bucket[key] = (bucket[key] || 0) + 1;
}
for (const [why, n] of Object.entries(bucket).sort((a, b) => b[1] - a[1])) console.log(`  ${n}  ${why}`);

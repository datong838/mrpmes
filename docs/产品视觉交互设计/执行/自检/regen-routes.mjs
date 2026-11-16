// 重生成静态核对用的路由清单：routes.json（全部路由）与 parent-route-map.json（路由→一级域）。
// 数据来源：App.jsx 的 href / route=== 判断 / parentRoute 分组数组 + workspaceFlowData.js 的页签与一级域。
// 路由有增减（新增页面、改 hash、加页签）后必须重跑，否则 ui-audit-static2 会漏检。
import { readFileSync, writeFileSync } from 'node:fs';

const app = readFileSync(new URL('../../交互原型/src/App.jsx', import.meta.url), 'utf8');
const raw = readFileSync(new URL('../../交互原型/src/shared/workspaceFlowData.js', import.meta.url), 'utf8');

const sliceObject = (marker, open, close) => {
  const start = raw.indexOf(marker);
  const begin = raw.indexOf(open, start);
  let depth = 0;
  for (let i = begin; i < raw.length; i += 1) {
    if (raw[i] === open) depth += 1;
    else if (raw[i] === close) {
      depth -= 1;
      if (depth === 0) return JSON.parse(raw.slice(begin, i + 1));
    }
  }
  throw new Error(`未能解析 ${marker}`);
};

const navigation = sliceObject('export const navigation', '[', ']');
const domainPaths = sliceObject('export const domainPaths', '{', '}');

const unique = list => [...new Set(list)];
const hrefRoutes = unique([...app.matchAll(/href="#([\w-]+)"/g)].map(m => m[1]));
const branchRoutes = unique([...app.matchAll(/route===\s*'([\w-]+)'/g)].map(m => m[1]));
const parentLine = app.split('\n').find(line => line.includes('const parentRoute=')) || '';
const parentGroups = [...parentLine.matchAll(/\[([^\]]+)\]\.includes\(route\)\?'([^']+)'/g)];
const parentMap = {};
for (const [, body, domain] of parentGroups) {
  for (const route of body.matchAll(/'([\w-]+)'/g)) parentMap[route[1]] = domain;
}
const tabRoutes = unique(Object.values(domainPaths).flatMap(def => def.steps.map(step => step.route)));
const domainRoutes = navigation.map(item => item.id);

const routes = unique([...hrefRoutes, ...branchRoutes, ...Object.keys(parentMap), ...tabRoutes, ...domainRoutes]).sort();

writeFileSync(new URL('./routes.json', import.meta.url), JSON.stringify(routes, null, 0));
writeFileSync(new URL('./parent-route-map.json', import.meta.url), JSON.stringify(parentMap, null, 0));
console.log(`routes ${routes.length}（页签 ${tabRoutes.length} / 一级域 ${domainRoutes.length}）｜parentMap ${Object.keys(parentMap).length}`);

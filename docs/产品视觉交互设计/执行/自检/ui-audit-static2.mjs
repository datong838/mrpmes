import { readFileSync } from 'node:fs';
import { buildChainNavigation } from '../../交互原型/src/shared/businessChainNavigation.js';
import { domainForWorkspace, mainChain } from '../../交互原型/src/shared/businessChainMap.js';
import { navigation, domainPaths } from '../../交互原型/src/shared/workspaceFlowData.js';
import { representativeTabByPageId, pageIdFor, domainHomeAliases } from '../../交互原型/src/shared/workspacePageMap.js';

const routes = JSON.parse(readFileSync(new URL('./routes.json', import.meta.url), 'utf8'));
const parentMap = JSON.parse(readFileSync(new URL('./parent-route-map.json', import.meta.url), 'utf8'));
const navIds = new Set(navigation.map(n => n.id));
const knownHrefs = new Set([...routes.map(r => '#' + r)]);
const issues = [];
const add = (route, code, detail) => issues.push({ route, code, detail });
const kinds = { tab: 0, 'domain-special': 0, standalone: 0 };

for (const route of routes) {
  const parentRoute = parentMap[route] || null;
  const domainId = navIds.has(parentRoute || route) ? (parentRoute || route) : 'workbench';
  const nav = buildChainNavigation(route, parentRoute);
  const loc = nav.locator;
  kinds[nav.pageKind]++;
  const isTab = nav.pageKind === 'tab';

  // 统一规则 1：只有页签页有「本页办理」，且高亮链接就是当前页。
  if (isTab) {
    const own = nav.steps[nav.currentIndex];
    if (!own || !own.isOwn || own.state !== '本页办理') add(route, 'TAB_NO_OWN', `idx=${nav.currentIndex}`);
    if (own && own.href !== `#${route}`) add(route, 'TAB_OWN_HREF', `${own.href} vs #${route}`);
    if (own && pageIdFor(domainId, own.route) !== loc.anchor) add(route, 'TAB_ANCHOR_MISMATCH', `${pageIdFor(domainId, own.route)} vs ${loc.anchor}`);
    if (loc.anchorKind !== 'page') add(route, 'TAB_ANCHOR_KIND', loc.anchorKind);
    // 上一步 / 下一步必须来自相邻页签
    const prev = nav.steps[nav.currentIndex - 1], next = nav.steps[nav.currentIndex + 1];
    if (prev && !nav.triplet.trigger.title.includes(prev.title)) add(route, 'TRIPLET_TRIGGER', '');
    if (next && !nav.triplet.outcome.title.includes(next.title)) add(route, 'TRIPLET_OUTCOME', '');
    if (!next && !nav.triplet.outcome.title.includes('链末')) add(route, 'TRIPLET_END', '');
  } else {
    if (nav.currentIndex !== -1 || nav.steps.some(s => s.isOwn)) add(route, 'SPECIAL_FAKE_OWN', `idx=${nav.currentIndex}`);
    if (!nav.entryHref || !knownHrefs.has(nav.entryHref)) add(route, 'SPECIAL_ENTRY_BAD', nav.entryHref);
    if (nav.steps.some(s => s.state === '本页办理')) add(route, 'SPECIAL_FAKE_STATE', '');
  }

  // 统一规则 2：域首页别名只登记在两个真实同页的域，且别名页签必须存在。
  if (domainHomeAliases[route]) {
    const alias = domainHomeAliases[route];
    if (!domainPaths[route]?.steps.some(s => s.route === alias)) add(route, 'ALIAS_MISSING_TAB', alias);
    if (nav.pageKind !== 'tab') add(route, 'ALIAS_NOT_TAB', '');
  }

  // 统一规则 3：B 节点链接唯一、指向真实页面、域名标注正确；主干视图始终有衔接高亮。
  for (const [view, nodes] of [['chain', loc.nodes], ['trunk', loc.trunk.nodes]]) {
    const hrefs = nodes.map(x => x.href);
    if (hrefs.length - new Set(hrefs).size) add(route, `${view.toUpperCase()}_DUP_HREF`, String(hrefs.length - new Set(hrefs).size));
    for (const node of nodes) {
      const expected = representativeTabByPageId[node.pageId] ? '#' + representativeTabByPageId[node.pageId] : '#' + domainForWorkspace(node.pageId);
      if (node.href !== expected) add(route, `${view.toUpperCase()}_HREF`, `${node.pageId}:${node.href}≠${expected}`);
      if (!knownHrefs.has(node.href)) add(route, `${view.toUpperCase()}_HREF_UNKNOWN`, node.href);
      if (node.domain !== domainForWorkspace(node.pageId)) add(route, `${view.toUpperCase()}_DOMAIN`, node.pageId);
      if (node.scope !== (node.domain === domainId ? '本域页签' : '跨工作区')) add(route, `${view.toUpperCase()}_SCOPE`, node.pageId);
    }
  }
  if (!loc.trunk.anchor) add(route, 'TRUNK_NO_ANCHOR', '');
  if (!loc.trunk.nodes.some(n => n.pageId === loc.trunk.anchor)) add(route, 'TRUNK_ANCHOR_MISSING', '');
  if (loc.trunk.nodes.length !== mainChain.pages.length) add(route, 'TRUNK_COUNT', String(loc.trunk.nodes.length));
  if (loc.trunk.relation !== (loc.trunk.inTrunk ? '本页段' : '衔接段')) add(route, 'TRUNK_RELATION', loc.trunk.relation);
  if (!navIds.has(nav.domain.id)) add(route, 'UNKNOWN_DOMAIN', nav.domain.id);
  if (!isTab && nav.domain.id !== (navIds.has(parentRoute || route) ? domainId : 'workbench')) add(route, 'SPECIAL_DOMAIN', nav.domain.id);
}

console.log('路由总数', routes.length, JSON.stringify(kinds));
const byCode = {};
for (const x of issues) (byCode[x.code] ||= []).push(x);
console.log('\n--- 问题分类 ---');
for (const [code, list] of Object.entries(byCode).sort((a, b) => b[1].length - a[1].length))
  console.log(`${code.padEnd(24)} ${String(list.length).padStart(4)}  例：${list.slice(0, 3).map(x => x.route + '(' + x.detail.slice(0, 40) + ')').join(' | ')}`);
console.log('\n失败项合计', issues.length, '｜受影响路由', new Set(issues.map(x => x.route)).size);
if (issues.length) process.exitCode = 1;

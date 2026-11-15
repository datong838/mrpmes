// 工作区顶部流程导航的数据装配层：只搬运既有正文、链路、动作与阶段数据，不生成业务结论。
// 链路定位来自 business-chain-map.js，域内步骤来自 domain-path-data.js，
// 阶段刻度来自 design.js 的 experiences，动作名与读取根来自现行 product.json。
import { chainLocator, workspaceShortTitles, mainChain } from './business-chain-map';
import { paths } from './domain-path-data';
import { experiences, domains, actionName } from './design';

const domainOf = pageId => domains.find(item => item[0] === pageId.split('-')[0]) || domains[0];
// 不同域的页面职责字段名不同，按现行字段逐项取值，不补写结论。
export function dutyText(duty, keys) {
  return keys.map(key => duty?.[key]).filter(Boolean).join('；');
}
const pageStructure = duty => dutyText(duty, ['页面结构', '主要面板']);
const pageBoundary = duty => dutyText(duty, ['未齐依赖及禁止推断', '岗位与状态边界', '分权与事实边界', '边界和欠缺', '待补读取或契约', '待补契约或投影']);
const pageHandoff = duty => dutyText(duty, ['状态与交接', '岗位与状态边界', '分权与事实边界', '边界和欠缺']);

// 相关路径按「本工作区步骤占比、路径聚焦度」排序，保证先看到本岗为主的业务路径。
function relatedScenes(pageId) {
  const found = [];
  Object.entries(paths).forEach(([group, scenes]) => {
    scenes.forEach((scene, order) => {
      const own = scene.steps.filter(step => step[1] === pageId).length;
      if (!own) return;
      found.push({ scene, group, order, own, total: scene.steps.length });
    });
  });
  // 先选带上下游交接的路径（能看清前岗交什么、本岗交到哪），再按本岗聚焦度排序。
  const crosses = item => item.own < item.total ? 0 : 1;
  found.sort((a, b) => crosses(a) - crosses(b) || (b.own / b.total) - (a.own / a.total) || b.own - a.own || a.total - b.total || a.order - b.order);
  const seen = new Set();
  return found.filter(item => {
    if (seen.has(item.scene.name)) return false;
    seen.add(item.scene.name);
    return true;
  }).slice(0, 4);
}

// 少数工作区没有已登记的专门路径：用本页已登记的准确人工动作 + 阶段刻度构成步骤，仍不新增业务文案。
function fallbackScene(pageId, product, locator) {
  const page = product?.pages.find(item => item.pageId === pageId);
  const buttonActions = (page?.actualActions || [])
    .filter(item => item.exposedAsButton && ['interactive_main', 'interactive_subtask'].includes(item.caller))
    .map(item => product?.actions.find(action => action.unit === item.unit))
    .filter(Boolean);
  const steps = buttonActions.slice(0, 5).map(action => [actionName(action), pageId, action.code, action.av]);
  const stages = experiences[pageId]?.slice(1) || [];
  stages.forEach(stage => {
    if (steps.length >= 5) return;
    if (!steps.some(step => step[0] === stage)) steps.push([stage, pageId]);
  });
  return {
    key: `${pageId}-registered-actions`,
    name: `${workspaceShortTitles[pageId] || pageId} · 本页已登记办理顺序`,
    group: 'page-actions',
    steps,
    edges: [],
    branch: pageBoundary(page?.duty) || page?.domainSpecificReview || '',
    back: pageHandoff(page?.duty) || locator.chain.desc,
    registeredOnPage: true
  };
}

function readRoots(pageId, product) {
  const page = product?.pages.find(item => item.pageId === pageId);
  if (!page) return '';
  const roots = page.roots?.length ? page.roots : [...new Set((page.fields || []).map(field => field.table).filter(Boolean))].slice(0, 2);
  return roots.join('、');
}

function buildSteps(scene, pageId, product) {
  const first = scene.steps.findIndex(step => step[1] === pageId);
  const last = scene.steps.map(step => step[1]).lastIndexOf(pageId);
  return scene.steps.map(([title, stepPageId, code, av], index) => {
    const domain = domainOf(stepPageId);
    const page = product?.pages.find(item => item.pageId === stepPageId);
    return {
      index: index + 1,
      stage: title,
      pageId: stepPageId,
      pageName: page?.name || workspaceShortTitles[stepPageId] || stepPageId,
      shortTitle: workspaceShortTitles[stepPageId] || stepPageId,
      domain: { id: domain[0], name: domain[1], color: domain[2] },
      code: code || '',
      av: av || '',
      roots: readRoots(stepPageId, product),
      handoffAfter: scene.edges?.[index] || '',
      state: index < first ? '上游' : index >= first && index <= last ? '本岗办理' : '下游',
      isOwn: stepPageId === pageId
    };
  });
}

// 三段式沿用老系统「触发条件 → 业务流 → 目标」的列法，逐项取自路径交接、链路与页面职责原文。
export function buildTriplet(nav, scene) {
  const own = scene.steps.filter(step => step.isOwn);
  const firstOwn = scene.steps.findIndex(step => step.isOwn);
  const lastOwn = scene.steps.map(step => step.isOwn).lastIndexOf(true);
  const before = firstOwn > 0 ? scene.steps[firstOwn - 1] : null;
  const after = lastOwn < scene.steps.length - 1 ? scene.steps[lastOwn + 1] : null;
  const triggerHandoff = firstOwn > 0 ? (scene.edges?.[firstOwn - 1] || '') : '';
  const outcomeHandoff = lastOwn < scene.steps.length - 1 ? (scene.edges?.[lastOwn] || '') : '';
  const duty = nav.duty || {};
  const triggerTitle = before
    ? `${before.stage} · ${before.shortTitle}`
    : nav.locator.previous
      ? `${nav.locator.previous.title} · ${nav.locator.previous.pageId}`
      : nav.domain.desc;
  const triggerDetail = triggerHandoff || nav.locator.previous?.handoff || pageStructure(duty) || nav.locator.chain.desc;
  const outcomeTitle = after
    ? `${after.stage} · ${after.shortTitle}`
    : nav.locator.next
      ? `${nav.locator.next.title} · ${nav.locator.next.pageId}`
      : pageHandoff(duty) || scene.back;
  const outcomeDetail = outcomeHandoff || scene.back || nav.locator.chain.desc;
  // 同一张卡内不重复同一段职责原文。
  const distinct = (boundary, title, detail) => boundary && boundary !== title && boundary !== detail && !boundary.includes(detail) && !detail.includes(boundary) ? boundary : '';
  return {
    trigger: { title: triggerTitle, detail: triggerDetail, boundary: distinct(pageBoundary(duty), triggerTitle, triggerDetail) },
    action: {
      title: `${nav.pageName} · ${own.length} 个办理步骤`,
      detail: own.map(step => step.stage).join(' → '),
      boundary: distinct(pageStructure(duty), `${nav.pageName} · ${own.length} 个办理步骤`, own.map(step => step.stage).join(' → '))
    },
    outcome: { title: outcomeTitle, detail: outcomeDetail, boundary: distinct(pageHandoff(duty), outcomeTitle, outcomeDetail) }
  };
}

export function workspaceFlowNavigation(pageId, product) {
  const page = product?.pages.find(item => item.pageId === pageId);
  const domain = domainOf(pageId);
  const locator = chainLocator(pageId);
  const related = relatedScenes(pageId);
  const scenes = (related.length ? related : [{ scene: fallbackScene(pageId, product, locator), group: 'page-actions', own: 1, total: 1 }])
    .map((item, index) => ({
      key: `${item.group}-${index}-${item.scene.name}`,
      name: item.scene.name,
      group: item.group,
      steps: buildSteps(item.scene, pageId, product),
      edges: item.scene.edges || [],
      branch: item.scene.branch || '',
      back: item.scene.back || '',
      reference: item.scene.reference || null,
      referenceNote: item.scene.referenceNote || '',
      registeredOnPage: !!item.scene.registeredOnPage
    }));
  return {
    pageId,
    pageName: page?.name || workspaceShortTitles[pageId] || pageId,
    shortTitle: workspaceShortTitles[pageId] || pageId,
    domain: { id: domain[0], name: domain[1], color: domain[2], desc: domain[3] },
    duty: page?.duty || {},
    locator,
    trunk: { nodes: locator.trunk.nodes, chain: mainChain, inTrunk: locator.trunk.inTrunk, position: locator.trunk.position },
    scenes,
    stages: experiences[pageId]?.slice(1) || [],
    relatedChainNames: locator.relatedChains.map(chain => chain.name)
  };
}

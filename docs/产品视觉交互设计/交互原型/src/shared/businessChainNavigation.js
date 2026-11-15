// 业务链路导航装配：所有文案只取自本原型现行的一级导航说明、域内页签说明、
// 交接词与项目已登记的业务链路定义；这里只做顺序与位置派生，不生成业务结论。
import { chainLocator } from './businessChainMap.js';
import { navigation, domainPaths } from './workspaceFlowData.js';
import { workspaceDutyBriefs } from './workspaceDutyBriefs.js';

const domainOf = id => navigation.find(item => item.id === id) || navigation[0];
const firstSentence = text => (text || '').split(/[；。]/)[0].trim();
const lastSentence = text => {
  const parts = (text || '').split(/[；。]/).map(part => part.trim()).filter(Boolean);
  return parts.length > 1 ? parts.slice(1).join('；') : '';
};

export function buildChainNavigation(route, parentRoute) {
  const domainId = parentRoute || route;
  const domain = domainOf(domainId);
  const locator = chainLocator(domainId, route);
  const pathDef = domainPaths[domainId];
  const fromTabs = !!pathDef && pathDef.steps.length >= 2;

  const steps = fromTabs
    ? pathDef.steps.map((step, index) => ({
        position: index + 1,
        route: step.route,
        href: `#${step.route}`,
        title: step.title,
        detail: step.hint || domain.description,
        boundary: lastSentence(step.hint || '') || step.hint || '',
        handoff: step.handoff || '',
        layer: pathDef.label
      }))
    : locator.nodes.map((node, index) => {
        // 每个链节点用该工作区自己已登记的页面结构/准确动作/交接边界，避免整条链重复同一句说明。
        const brief = workspaceDutyBriefs[node.pageId] || {};
        return {
          position: index + 1,
          pageId: node.pageId,
          route: node.href.slice(1),
          href: node.href,
          title: brief.name || node.title,
          detail: brief.detail || locator.chain.desc,
          boundary: brief.boundary || node.handoff,
          handoff: node.handoff,
          layer: brief.role || locator.chain.name
        };
      });

  // 精确命中页签时高亮该页；未直接列为页签的旅程页 / 任务页，按本域在链上的锚点
  // 定位到对应环节，仍给出完整前后顺序，不把未知页面伪装成某个具体步骤。
  const exactIndex = steps.findIndex(step => step.route === route);
  const anchorNode = locator.nodes.find(node => node.pageId === locator.anchor);
  const anchorRoute = anchorNode?.href.slice(1) || '';
  // 多个工作区可能落在同一个一级域，按工作区编号优先定位，避免落到同域的前序节点。
  const anchorStep = steps.findIndex(step => step.pageId === locator.anchor
    || (!step.pageId && step.route === anchorRoute));
  const chainIndex = Math.max(0, locator.nodes.indexOf(anchorNode));
  const currentIndex = exactIndex >= 0 ? exactIndex
    : anchorStep >= 0 ? anchorStep
      : Math.min(chainIndex, steps.length - 1);
  const current = currentIndex >= 0 ? steps[currentIndex] : null;
  const before = currentIndex > 0 ? steps[currentIndex - 1] : null;
  const after = currentIndex >= 0 && currentIndex < steps.length - 1 ? steps[currentIndex + 1] : null;

  const stepsWithState = steps.map((step, index) => ({
    ...step,
    isOwn: index === currentIndex,
    state: index < currentIndex ? '前序已办' : index === currentIndex ? '本页办理' : '后续待办'
  }));

  // 事件 → 业务 → 结果三段式只属于 A 本域办理流程：前序 / 本步 / 后续都取自本域步骤，
  // 不引用跨域链路定位的节点或交接词，避免 A 的互动把用户带到 B 的跨工作区节点上。
  const trigger = {
    title: before ? `前序 · ${before.title}` : `${domain.name} · 起点`,
    detail: before ? firstSentence(before.detail) : firstSentence(domain.description),
    boundary: before ? (before.boundary || firstSentence(before.detail)) : firstSentence(domain.description)
  };
  const action = {
    title: current ? current.title : `${domain.name} · 当前办理`,
    detail: current ? firstSentence(current.detail) : firstSentence(domain.description),
    boundary: current ? (current.boundary || current.detail) : firstSentence(domain.description)
  };
  const outcome = {
    title: after ? `下一环节 · ${after.title}` : `${pathDef?.label || locator.chain.name} · 链末`,
    detail: after ? firstSentence(after.detail) : firstSentence(domain.description),
    boundary: after ? (after.boundary || firstSentence(after.detail)) : firstSentence(domain.description)
  };

  return {
    route,
    domain,
    locator,
    fromTabs,
    sourceLabel: fromTabs ? pathDef.label : locator.chain.name,
    steps: stepsWithState,
    currentIndex,
    currentLabel: `${current?.title || domain.name}${exactIndex >= 0 ? '' : ' · 本域接续环节'}`,
    ownCount: current ? 1 : 0,
    triplet: { trigger, action, outcome },
    notes: [
      { label: '分支与阻断', text: current?.boundary || firstSentence(domain.description) },
      { label: '下一责任', text: after ? `${after.title} · ${after.handoff || firstSentence(after.detail)}` : locator.next ? `${locator.next.title} · ${locator.next.handoff}` : locator.chain.desc }
    ]
  };
}

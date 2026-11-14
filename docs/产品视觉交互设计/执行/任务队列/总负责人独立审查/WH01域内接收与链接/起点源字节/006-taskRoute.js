// URL carries an opaque local task key only. Business sources stay in the app session.
export const recoveryTaskKey = 'recovery-five';
export const recoverySteps = [
  { id: 'recover', title: '从原关闭恢复', owner: '余量责任岗', route: 'production-remainder', note: '核原关闭额度和独立批准，恢复5支为新意图；旧关闭20和余量30保留。' },
  { id: 'prepare', title: '冻结并比较新候选', owner: '生产计划', route: 'task-route', note: '读取实际新意图及当前完整来源，再冻结、仿真；准备不生成派工批准。' },
  { id: 'release', title: '独立审核后采纳3＋2', owner: '排程执行岗', route: 'task-route', note: '一次选择两项真实候选，共用同一5支额度，只更新一次容量版本。' },
  { id: 'read', title: '查看实际新安排', owner: '派工接力岗', route: 'task-route', note: '按真实发布明细读取两项新安排，已读不代表开工。' },
  { id: 'start', title: '现场重核后开始', owner: '实际作业员工', route: 'task-route', note: '核本项新安排的全部当前资源、资格和证据；先开始3支不表示2支也开始。' },
];
export function readTaskRoute(hash) {
  const raw = (hash || '').replace(/^#/, '');
  const [routePart, query = ''] = raw.split('?');
  const params = new URLSearchParams(query);
  const taskValues = params.getAll('task');
  const taskRequested = taskValues.length > 0;
  const taskKey = taskValues.length === 1 && taskValues[0] === recoveryTaskKey ? recoveryTaskKey : null;
  const route = routePart || 'workbench';
  const supported = ['task-route', 'production-remainder', 'recovery-scheduling', 'recovery-execution'].includes(route);
  return { route, taskKey, taskRequested, taskUnavailable: taskRequested && (!taskKey || !supported) };
}
export function taskHref(route = 'task-route') {
  return `#${route}?task=${recoveryTaskKey}`;
}

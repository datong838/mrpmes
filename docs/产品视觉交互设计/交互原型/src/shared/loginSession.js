// 登录态（仅本机浏览器记忆，用于「首次进入先登录、已登录直接进工作台」的演示闭环）。
// 不是真实账号体系：不存密码、不做鉴权，只记录所选人员/工厂/岗位，刷新后仍保持。
export const ENTERPRISE = '旭德智造';
export const people = ['张工', '李明', '王芳', '陈杰'];
export const DEFAULT_LOGIN = {person: '张工', factory: '一号工厂', role: 'ROLE-06', roleName: '计划员'};

const KEY = 'mes-login-v1';

export function readLogin() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const value = JSON.parse(raw);
    if (!value || !value.person) return null;
    return {...DEFAULT_LOGIN, ...value};
  } catch {
    return null;
  }
}

export function writeLogin(record) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify({...DEFAULT_LOGIN, ...record}));
  } catch {
    /* 隐私模式等不可写时退化为本次会话内有效 */
  }
  return {...DEFAULT_LOGIN, ...record};
}

export function clearLogin() {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

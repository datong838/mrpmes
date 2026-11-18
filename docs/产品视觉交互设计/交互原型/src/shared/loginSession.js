// 登录态（仅本机浏览器记忆，用于「首次进入先登录、已登录直接进工作台」的演示闭环）。
// 不是真实账号体系：不存密码、不做鉴权，只记录所选人员/工厂/岗位，刷新后仍保持。
export const ENTERPRISE = '旭德智造';

// 人员按岗位归属：25 个岗位至少各有一位在岗人员，生产一线等岗位可多人（一岗多人）。
// 岗位本身是纯岗位清单，不拼人名；人员显示「姓名(岗位简称)」，例如 张工(计划)、李伟(销售)。
export const staff = [
  {name: '李伟', role: 'ROLE-01', roleName: '销售业务员', short: '销售'},
  {name: '王芳', role: 'ROLE-02', roleName: '客服跟单', short: '跟单'},
  {name: '陈静', role: 'ROLE-03', roleName: '销售主管', short: '销售主管'},
  {name: '刘洋', role: 'ROLE-04', roleName: '产品工程师', short: '产品工程'},
  {name: '赵磊', role: 'ROLE-05', roleName: '工艺负责人', short: '工艺'},
  {name: '张工', role: 'ROLE-06', roleName: '计划员', short: '计划'},
  {name: '孙强', role: 'ROLE-07', roleName: '生产主管', short: '生产主管'},
  {name: '周敏', role: 'ROLE-08', roleName: '班组长', short: '班组'},
  {name: '马涛', role: 'ROLE-08', roleName: '班组长', short: '班组'},
  {name: '吴涛', role: 'ROLE-09', roleName: '操作工', short: '操作'},
  {name: '李海', role: 'ROLE-09', roleName: '操作工', short: '操作'},
  {name: '郑洁', role: 'ROLE-10', roleName: '检验员/化验员', short: '检验'},
  {name: '余敏', role: 'ROLE-10', roleName: '检验员/化验员', short: '检验'},
  {name: '冯雪', role: 'ROLE-11', roleName: '质量负责人', short: '质量'},
  {name: '何军', role: 'ROLE-12', roleName: '模具管理员', short: '模具'},
  {name: '许亮', role: 'ROLE-13', roleName: '采购员', short: '采购'},
  {name: '邓超', role: 'ROLE-14', roleName: '采购主管/委外协调', short: '委外'},
  {name: '曹颖', role: 'ROLE-15', roleName: '收货员/仓管', short: '仓管'},
  {name: '彭飞', role: 'ROLE-16', roleName: '发货员/物流调度', short: '发货'},
  {name: '苏晴', role: 'ROLE-17', roleName: '结算会计', short: '结算'},
  {name: '卢佳', role: 'ROLE-18', roleName: '出纳', short: '出纳'},
  {name: '蒋楠', role: 'ROLE-19', roleName: '财务主管/成本会计', short: '成本'},
  {name: '韩梅', role: 'ROLE-20', roleName: '人事/薪资专员', short: '人事'},
  {name: '谢刚', role: 'ROLE-21', roleName: '维修员/设备主管', short: '设备'},
  {name: '罗琳', role: 'ROLE-22', roleName: '能源管理员', short: '能源'},
  {name: '高翔', role: 'ROLE-23', roleName: '文控员/审阅人', short: '文控'},
  {name: '唐宇', role: 'ROLE-24', roleName: '系统管理员', short: '系统'},
  {name: '刘大海', role: 'ROLE-25', roleName: '厂长/经营管理', short: '厂长'}
];

export const people = staff.map(item => item.name);
export const DEFAULT_LOGIN = {person: '张工', factory: '一号工厂', role: 'ROLE-06', roleName: '计划员'};

export function staffOf(name) {
  return staff.find(item => item.name === name) || null;
}

export function staffByRole(roleId) {
  return staff.find(item => item.role === roleId) || null;
}

// 显示用：姓名(岗位简称)。查不到人员时原样返回，避免出现 undefined(undefined)。
export function staffLabel(name) {
  const item = staffOf(name);
  return item ? `${item.name}(${item.short})` : (name || '');
}

// 岗位下拉里显示「岗位名 · 在岗人员」，让一岗一人能被直接看到。
export function roleLabel(roleId, roleName) {
  const item = staffByRole(roleId);
  return item ? `${roleName} · ${item.name}` : roleName;
}

const KEY = 'mes-login-v1';

export function readLogin() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const value = JSON.parse(raw);
    if (!value || !value.person) return null;
    // 旧记录里可能还是上一版人员/岗位对不上的组合：按岗位找在岗人员，找不到再退回默认。
    const merged = {...DEFAULT_LOGIN, ...value};
    if (!staffOf(merged.person)) {
      const holder = staffByRole(merged.role) || staffByRole(DEFAULT_LOGIN.role);
      if (holder) merged.person = holder.name;
    }
    // 岗位是纯岗位清单，一岗可多人；人可以在别的岗位代岗，所以不按人硬改岗位。
    return merged;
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

// 排程草案的存储：和群聊共用同一个 sqlite 接口（/api/chat/state），但占独立 key。
// 目的：采纳后的草案刷新还在，客户能说「上周排的那版还在」。
// 接口不可用（静态托管）时退回浏览器本地存储；两条都不可用就只在本次会话内存里。
const API_STATE = '/api/chat/state';
const KEY = 'scheduleDrafts';
const LOCAL = 'mes-schedule-drafts-v1';

const readLocal = () => {
  try {
    const raw = window.localStorage.getItem(LOCAL);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.filter(item => item && item.id) : [];
  } catch {
    return [];
  }
};
const writeLocal = list => {
  try {
    window.localStorage.setItem(LOCAL, JSON.stringify(list));
  } catch {
    /* 隐私模式等不可写，本次会话内仍可用 */
  }
};

export async function loadScheduleDrafts() {
  const local = readLocal();
  try {
    const response = await fetch(API_STATE, {cache: 'no-store'});
    if (response.ok) {
      const data = await response.json();
      if (data && data.ok) {
        const remote = Array.isArray(data[KEY]) ? data[KEY] : null;
        return {list: remote && remote.length ? remote : local, source: remote && remote.length ? 'sqlite' : local.length ? 'local' : 'sqlite'};
      }
    }
  } catch {
    /* 静态托管：正常降级 */
  }
  return {list: local, source: 'local'};
}

export function saveScheduleDrafts(list) {
  const clean = (Array.isArray(list) ? list : []).filter(item => item && item.id).slice(-40);
  writeLocal(clean);
  fetch(API_STATE, {
    method: 'PUT',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({[KEY]: clean})
  }).catch(() => { /* 接口不可用时只留本地 */ });
  return clean;
}

// 草案号按当天序号生成：SC-DRAFT-20261118-01、-02……
export const makeDraftId = existing => {
  const now = new Date();
  const day = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  const prefix = `SC-DRAFT-${day}-`;
  const todayCount = (existing || []).filter(item => String(item.id).startsWith(prefix)).length;
  return `${prefix}${String(todayCount + 1).padStart(2, '0')}`;
};

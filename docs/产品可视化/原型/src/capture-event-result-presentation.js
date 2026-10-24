import definition from './capture-event-result-definition.json';
const stable=value=>JSON.stringify(value,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
export function captureEventResultPlan(guide){if(!guide||['unit','av','code','selection','actionSource','rootSource','fields'].some(k=>stable(guide[k])!==stable(definition[k]))||guide.businessSection||stable(guide.branches||[])!==stable(definition.branches||[]))return null;return {title:'后台来源捕获：收到、准入和待核分别看',role:'获准来源采集服务',fields:definition.fields,exposedAsButton:false,actualResultRead:false};}
export const captureEventResultLabel=f=>({eventId:'真实来源事件身份',captureId:'本次真实捕获记录',captureVersion:'实际捕获业务版本',state:'本次真实捕获处置'})[typeof f==='string'?f:f.name]||'';

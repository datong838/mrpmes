import context from './import-result-directory-context.json';
const stable=value=>JSON.stringify(value,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
export function importResultDirectoryContext(guide){return guide&&Object.keys(context.guard).every(k=>stable(guide[k])===stable(context.guard[k]))?context.delta:null;}

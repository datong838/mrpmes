// Trusted producers pass their private state, selected by their actual owner
// registry. This passive snapshot grants no authority and never calls a reader.
export function captureEngineeringPassiveState(p){
 if(!p)return null;const shallow=x=>x&&typeof x==='object'?Object.entries(x):null,entries=Object.entries(p).map(([key,value])=>({key,value,kind:value instanceof Map?'map':value instanceof Set?'set':'value',items:value instanceof Map?[...value].map(([k,v])=>[k,v,shallow(v)]):value instanceof Set?[...value]:shallow(value)}));
 const same=(v,items)=>items===null||Object.keys(v).length===items.length&&items.every(([k,x])=>v[k]===x);
 return ()=>{if(Object.keys(p).length!==entries.length)return false;for(const x of entries){const v=p[x.key];if(v!==x.value)return false;if(x.kind==='map'){if(v.size!==x.items.length)return false;for(const[k,value,fields]of x.items)if(v.get(k)!==value||!same(value,fields))return false;}else if(x.kind==='set'){if(v.size!==x.items.length||x.items.some(k=>!v.has(k)))return false;}else if(!same(v,x.items))return false;}return true;};
}

import {captureLocalEngineeringMaterialFence} from './localEngineeringMaterials.js';
// Only trusted producers call this with their private owner, selected by their
// own reader WeakMap. Returned predicates read passive private state only.
// A caller-created predicate is never an accepted input to the lifecycle.
export function captureEngineeringProviderFence(p,extra=[]){
 if(!p)return null;const material=captureLocalEngineeringMaterialFence(p.materialReader);if(!material||extra.some(x=>typeof x!=='function'))return null;
 const shallow=x=>x&&typeof x==='object'?[x,Object.entries(x)]:[x,null],entries=Object.entries(p).map(([key,value])=>({key,value,kind:value instanceof Map?'map':value instanceof Set?'set':'value',items:value instanceof Map?[...value].map(([k,v])=>[k,v,shallow(v)[1]]):value instanceof Set?[...value]:shallow(value)[1]}));
 const sameShallow=(value,items)=>items===null||Object.keys(value).length===items.length&&items.every(([k,v])=>value[k]===v);
 return ()=>{if(!material()||extra.some(f=>!f())||Object.keys(p).length!==entries.length)return false;for(const x of entries){const value=p[x.key];if(value!==x.value)return false;if(x.kind==='map'){if(value.size!==x.items.length)return false;for(const[k,v,fields]of x.items)if(value.get(k)!==v||!sameShallow(v,fields))return false;}else if(x.kind==='set'){if(value.size!==x.items.length||x.items.some(k=>!value.has(k)))return false;}else if(!sameShallow(value,x.items))return false;}return true;};
}

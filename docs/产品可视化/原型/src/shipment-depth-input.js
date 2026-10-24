import pins from './shipment-depth-input-sources.json';
export {pins as shipmentDepthInputSources};
const stable=x=>JSON.stringify(x,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
const equal=(a,b)=>stable(a)===stable(b);
export function shipmentDepthInputDefinition({form,modelSource,branch}={}){
 if(!form||!equal(form,pins.form)||!equal(modelSource,pins.modelSource)||!branch||branch.kind!=='depth-limit')return null;
 return pins.entries.find(e=>equal(e.marker,branch))||null;
}
export function shipmentDepthInputBinding(definition,prefix){
 if(!definition||!pins.entries.some(e=>equal(e,definition))||typeof prefix!=='string'||! /^(?:row(?:0|[1-9][0-9]*):)+$/.test(prefix))return null;
 const indices=[...prefix.matchAll(/row([0-9]+):/g)].map(x=>Number(x[1]));
 if(indices.length!==definition.rowBounds.length||indices.some((n,i)=>!Number.isSafeInteger(n)||n<0||n>=definition.rowBounds[i].maxItems))return null;
 return {prefix,indices,rows:indices.map(n=>n+1),keys:definition.leafPaths.map(path=>prefix+path)};
}
export function shipmentDepthInputPlan({form,modelSource,branch,prefix,values={},onChange,FieldTreeComponent,BranchesComponent}={}){
 const definition=shipmentDepthInputDefinition({form,modelSource,branch});if(!definition)return null;
 const binding=shipmentDepthInputBinding(definition,prefix);
 const flat=values&&typeof values==='object'&&!Array.isArray(values),ready=Boolean(binding&&flat&&typeof onChange==='function'&&typeof FieldTreeComponent==='function'&&typeof BranchesComponent==='function');
 return {definition,binding,prefix,editable:ready,reason:!binding?'当前未绑定符合原两层数组范围的具体行；保留原深层来源说明':!flat?'原试填容器不可作为明细对象；保留原值':!ready?'原字段控件尚未接入；继续阅读准确原节点':null,recorded:flat&&binding?Object.fromEntries(binding.keys.filter(k=>Object.hasOwn(values,k)).map(k=>[k,values[k]])):{},actualSourceRead:false,businessValidated:false};
}
export function shipmentDepthInputChange(plan,key,value,onChange){
 if(!plan?.editable||typeof onChange!=='function'||!shipmentDepthInputBinding(plan.definition,plan.prefix)?.keys.includes(key)||!(typeof value==='string'||value===undefined))return false;
 onChange(key,value);return true;
}
export function shipmentDepthInputSource(definition,source,field=null){
 if(typeof source!=='function'||!pins.entries.some(e=>equal(e,definition))||field&&!definition.fields.some(f=>equal(f,field)))return false;
 source({title:definition.title+' · 准确原定义',reference:field?field.source:definition.marker.source,content:{definitionOnly:true,unit:pins.form.unit,av:pins.form.av,code:pins.form.code,path:field?field.path:definition.marker.at,schema:field?field.constraints:definition.rawSchema,actualSourceRead:false,completeBusinessValidated:false}});return true;
}

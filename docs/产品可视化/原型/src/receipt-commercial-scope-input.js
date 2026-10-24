import pins from './receipt-commercial-scope-input-sources.json';
export {pins as receiptCommercialScopeSources};
const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
const equal=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const parse=v=>{try{return JSON.parse(v)}catch{return v}};
const base='payload.lines[].';
export const receiptCommercialGroups=[
 {id:'receipt',title:'原收货行与本次行键',paths:['receiptLine','clientLineKey'],note:'对应真实已收货行；商业确认不再次收货或扣加库存。'},
 {id:'scope',title:'已有范围或新建子份额',paths:['pricingScope.kind','pricingScope.scope','pricingScope.parent','pricingScope.clientScopeKey'],note:'已有范围须真实存在；新建子份额仍须真实父范围，或确证已入账原行的物理根。本地选择不证明来源。'},
 {id:'previous',title:'本范围前版',paths:['pricingScope.previousScopeRevision'],note:'已有范围必须明确给原同范围前版或允许的明确空值；未填不代表首价，父范围也不等同此前版。'},
 {id:'classification',title:'确认分类与来源绑定',paths:['pricingScope.bucket','pricingScope.confirmation','pricingScope.sourceBindingId'],note:'已确认份额需要真实确认与绑定；未确认份额要求确认引用明确为空，绑定仍按原允许范围保留，不能擅自清空。'},
 {id:'quantity',title:'子范围量、计价量与计价单位',paths:['pricingScope.scopeQuantity','pricedQuantity','priceUom'],note:'三者职责分列；不擅自判等量或同单位。范围余量、量纲转换、价税政策与真实头链尚未读取。'},
];
const matches=(path,short)=>path===base+short||path.startsWith(base+short+'.');
export function receiptCommercialScopePlan({form,modelSource,values={}}={}){
 if(!form||!equal(modelSource,pins.modelSource)||!['unit','av','code','selection','rootSource','fields','branches'].every(k=>equal(form[k],pins.form[k])))return null;
 if(['selectedDeltas','overlayFields','semanticDelta'].some(k=>Array.isArray(form[k])?form[k].length:form[k]&&typeof form[k]==='object'?Object.keys(form[k]).length:Boolean(form[k])))return null;
 const maximum=pins.form.fields.find(f=>f.path==='payload.lines')?.constraints.maxItems;if(!Number.isSafeInteger(maximum)||maximum<1)return null;
 const outside=[],indices=[];
 for(const key of Object.keys(values)){const m=key.match(/^row([^:]*):payload\.lines\[\](?:\.|$)/);if(!m)continue;const text=m[1],n=Number(text),reason=!/^(?:0|[1-9]\d*)$/.test(text)?'行索引格式不规范':!Number.isSafeInteger(n)?'行索引超过安全整数范围':n>=maximum?'超过原明细上限 '+maximum+' 行':null;if(reason)outside.push({key,value:values[key],reason});else indices.push(n)}
 const rows=[...new Set(indices)].sort((a,b)=>a-b).map(index=>{
  const prefix='row'+index+':'+base,rowRoot=prefix.slice(0,-1),raw=Object.fromEntries(Object.entries(values).filter(([key])=>key===rowRoot||key.startsWith(prefix))),get=path=>values[prefix+path],has=path=>own(values,prefix+path),hasChildren=path=>Object.keys(raw).some(k=>k.startsWith(prefix+path+'.'));
  const route=parse(get('pricingScope.kind')),bucket=parse(get('pricingScope.bucket')),checks=[];
  const empty=v=>v===undefined||v==='';const isNull=v=>v===null||v==='null';
  const requireRef=(path,label)=>{for(const leaf of ['id','contentSchemaRevisionId','contentDigest'])if(empty(get(path+'.'+leaf)))checks.push(label+'尚缺原引用的'+({id:'身份',contentSchemaRevisionId:'内容结构修订',contentDigest:'内容摘要'}[leaf]))};
  if(route==='existing_scope'){
   requireRef('pricingScope.scope','已有范围');
   if(!has('pricingScope.previousScopeRevision')&&!hasChildren('pricingScope.previousScopeRevision'))checks.push('本范围前版尚未明确选择；不当作首价');
   else if(isNull(get('pricingScope.previousScopeRevision'))){if(hasChildren('pricingScope.previousScopeRevision'))checks.push('前版明确为空但仍有旧引用子字段；原值保留，请核封闭条件')}
   else requireRef('pricingScope.previousScopeRevision','本范围前版');
   if(['clientScopeKey','parent','bucket','confirmation','sourceBindingId','scopeQuantity'].some(x=>has('pricingScope.'+x)||hasChildren('pricingScope.'+x)))checks.push('已有范围路线仍留新子份额字段；原值保留，不视为相容');
  }else if(route==='new_part'){
   if(empty(get('pricingScope.clientScopeKey')))checks.push('新子份额尚缺本次范围行键');
   const parent=parse(get('pricingScope.parent.kind'));if(parent==='existing')requireRef('pricingScope.parent.scope','真实父范围');else if(parent==='physical_root_from_posted_receipt'){if(hasChildren('pricingScope.parent.scope'))checks.push('确证原行物理根路线仍留已有父范围引用；不自动清理')}else checks.push('新子份额尚未选择原父范围路线');
   if(bucket==='confirmed'){requireRef('pricingScope.confirmation','真实确认份额');if(empty(get('pricingScope.sourceBindingId'))||isNull(get('pricingScope.sourceBindingId')))checks.push('已确认份额尚缺非空真实来源绑定');if(isNull(get('pricingScope.confirmation')))checks.push('已确认份额不能以明确空值代真实确认')}
   else if(bucket==='unconfirmed'){if(!has('pricingScope.confirmation')||!isNull(get('pricingScope.confirmation')))checks.push('未确认份额须显式确认引用为空，缺项不代空值');if(hasChildren('pricingScope.confirmation'))checks.push('未确认份额仍有旧确认引用子字段；原值保留');if(!has('pricingScope.sourceBindingId')||empty(get('pricingScope.sourceBindingId')))checks.push('来源绑定仍须显式给原引用或原允许空值，不自动清空')}
   else checks.push('新子份额尚未明确确认分类');
   for(const path of ['scopeQuantity.value','scopeQuantity.uomId'])if(empty(get('pricingScope.'+path)))checks.push('子范围量或原单位尚未试填');
   if(typeof get('pricingScope.scopeQuantity.value')==='string'&&/^0(?:\.0+)?$/.test(get('pricingScope.scopeQuantity.value')))checks.push('子范围量原条件排除零；不以零代缺量');
   if(hasChildren('pricingScope.scope')||has('pricingScope.previousScopeRevision')||hasChildren('pricingScope.previousScopeRevision'))checks.push('新子份额路线仍留已有范围或前版字段；原值保留');
  }else checks.push('尚未明确已有范围或新子份额路线；不根据引用猜选');
  const containers=[{key:rowRoot,path:base.slice(0,-1)},{key:prefix+'pricingScope',path:base+'pricingScope'}].filter(x=>own(values,x.key)).map(x=>({...x,value:values[x.key],field:pins.form.fields.find(f=>f.path===x.path)}));
  if(containers.length)checks.push('本行或计价范围容器另有原值；子字段声明不证明容器相容或有效');
  const routeTitle=route==='existing_scope'?'本行子字段声明已有计价范围':route==='new_part'?'本行子字段声明新建计价子份额':'本行计价范围路线待明确';
  return {index,raw,containers,checks,routeTitle,groups:receiptCommercialGroups.map(g=>({...g,values:Object.entries(raw).filter(([key])=>g.paths.some(p=>matches(key.slice(key.indexOf(':')+1),p))),sources:pins.positions.filter(f=>g.paths.some(p=>matches(f.path,p))||(g.id==='scope'&&f.path===base+'pricingScope'))}))};
 });
 for(const key of ['clientLineKey','pricingScope.clientScopeKey']){const seen=new Map();for(const row of rows){const value=values['row'+row.index+':'+base+key];if(value===undefined||value===null||value==='')continue;if(seen.has(value)){row.checks.push('与其它行存在重复'+(key==='clientLineKey'?'本次确认行键':'新子范围行键')+'；不合并原行');seen.get(value).checks.push('其它行重复使用本行行键；全部原行保留')}else seen.set(value,row)}}
 const rootContainers=['payload','payload.lines'].filter(path=>own(values,path)).map(path=>({key:path,path,value:values[path],field:pins.form.fields.find(f=>f.path===path)}));
 return {rows,outside,maximum,rootContainers,actualSourceRead:false,businessValidated:false,valuesChanged:false};
}
export function receiptCommercialScopeSource(field,source){if(typeof source!=='function'||![...pins.positions,...pins.form.fields.filter(f=>['payload','payload.lines','payload.lines[]'].includes(f.path))].some(f=>equal(f,field)))return false;source({title:'商业确认范围准确输入定义',reference:field.source,content:{definitionOnly:true,unit:pins.form.unit,av:pins.form.av,code:pins.form.code,path:field.path,constraints:field.constraints,actualBusinessSourceRead:false}});return true;}

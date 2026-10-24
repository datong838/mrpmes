import pins from './receipt-actual-source-input-sources.json';
export {pins as receiptActualSourceInputSources};
const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
const equal=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
export const receiptActualInputGroups=[
 {id:'receipt',title:'原已收货行',paths:['receiptLine'],note:'本次确认沿已有实物，不再次登记到货。收货头与行归属、真实已收和未确认余额尚未读取。'},
 {id:'purchase',title:'采购来源与数量修订',paths:['sourceBindingId','purchaseOrderLine','quantityRevision'],note:'绑定、采购行与固定数量修订须真实同父且仍适用；单有标识、读取版本或摘要不能证明。'},
 {id:'quantity',title:'本次确认量与单位',paths:['confirmedQuantity','quantityEvidenceRevisionIds','clientLineKey'],note:'确认正量对应本次采购责任；证据、实际原单位和可承接余额仍待服务核，不以输入量推新增库存。'},
 {id:'parent',title:'父计价范围',paths:['parentPricingScope'],note:'已有父范围与从确证已入账原行建立物理根分别核；不能用当前余额补造根。'},
 {id:'inheritance',title:'子份额价格安排',paths:['priceInheritance'],note:'待补价不复制父价；受准继承仍须真实父价、政策、影响快照和独立批准。本卡不认定批准有效。'},
];
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
export function receiptActualSourceInputPlan({form,modelSource,values={}}={}){
 const f=pins.form;
 if(!form||!equal(modelSource,pins.modelSource)||['selectedDeltas','overlayFields','semanticDelta'].some(k=>Array.isArray(form[k])?form[k].length:form[k]&&typeof form[k]==='object'?Object.keys(form[k]).length:Boolean(form[k])))return null;
 if(!['unit','av','code','selection','rootSource','fields','branches'].every(k=>equal(form[k],f[k])))return null;
 const maximum=f.fields.find(x=>x.path==='payload.lines')?.constraints.maxItems;
 if(!Number.isSafeInteger(maximum)||maximum<1)return null;
 const outside=[],validIndices=[];
 for(const key of Object.keys(values)){
  const match=key.match(/^row([^:]*):payload\.lines\[\](?:\.|$)/);if(!match)continue;
  const text=match[1],index=Number(text);
  const reason=!/^(?:0|[1-9]\d*)$/.test(text)?'行索引格式不规范（含前导零或非整数形式）':!Number.isSafeInteger(index)?'行索引超出安全整数范围':index>=maximum?'超出原明细上限 '+maximum+' 行':null;
  if(reason)outside.push({key,value:values[key],indexText:text,reason});else validIndices.push(index);
 }
 const indices=[...new Set(validIndices)].sort((a,b)=>a-b);
 const get=(i,path)=>values['row'+i+':payload.lines[].'+path];
 const rows=indices.map(index=>{
  const raw=Object.fromEntries(Object.entries(values).filter(([k])=>k.startsWith('row'+index+':payload.lines[].')));
  const checks=[];
  for(const path of ['receiptLine.id','receiptLine.expectedVersion','sourceBindingId','purchaseOrderLine.id','purchaseOrderLine.expectedVersion','quantityRevision.id','quantityRevision.contentSchemaRevisionId','quantityRevision.contentDigest','confirmedQuantity.value','confirmedQuantity.uomId','clientLineKey'])if(!own(values,'row'+index+':payload.lines[].'+path)||get(index,path)===''||get(index,path)===undefined)checks.push('待补本行输入：'+path);
  const qty=get(index,'confirmedQuantity.value');if(qty===null||qty==='null')checks.push('确认量不能以明确空值代真实正量');if(typeof qty==='string'&&/^0(?:\.0+)?$/.test(qty))checks.push('本次确认量须为正量，零不代待核');
  const parent=get(index,'parentPricingScope.kind'),inheritance=get(index,'priceInheritance.kind');
  const parse=v=>{try{return JSON.parse(v)}catch{return v}};
  const pk=parse(parent),ik=parse(inheritance);
  if(pk==='existing'&&!get(index,'parentPricingScope.scope.id'))checks.push('已有父范围尚缺原范围引用');
  if(pk==='physical_root_from_posted_receipt'&&Object.keys(raw).some(k=>k.includes('.parentPricingScope.scope.')&&raw[k]!==undefined&&raw[k]!==''))checks.push('从原已入账行建立根的分支仍留有已有父范围试填；保留原值，请核原封闭条件');
  if(ik==='approved_parent_price_copy')for(const p of ['sourcePriceRevision.id','sourcePriceRevision.contentSchemaRevisionId','sourcePriceRevision.contentDigest','inheritancePolicyRevisionId','impactSnapshotId','approvalRef'])if(!get(index,'priceInheritance.'+p))checks.push('受准继承尚缺原引用：'+p);
  if(ik==='pending_price'&&Object.keys(raw).some(k=>k.includes('.priceInheritance.')&&!k.endsWith('.kind')&&raw[k]!==undefined&&raw[k]!==''))checks.push('待补价分支仍有继承试填残留；本卡不清值，请核原封闭条件');
  return {index,raw,checks,groups:receiptActualInputGroups.map(g=>({...g,values:Object.entries(raw).filter(([key])=>g.paths.some(p=>key.slice(key.indexOf(':')+1)==='payload.lines[].'+p||key.slice(key.indexOf(':')+1).startsWith('payload.lines[].'+p+'.')||key.slice(key.indexOf(':')+1).startsWith('payload.lines[].'+p+'['))),sources:pins.positions.filter(p=>g.paths.some(x=>p.path==='payload.lines[].'+x||p.path.startsWith('payload.lines[].'+x+'.')||p.path.startsWith('payload.lines[].'+x+'[')))}))};
 });
 const seen=new Map();for(const r of rows){const k=get(r.index,'clientLineKey');if(k!==undefined&&k!==null&&k!==''){if(seen.has(k)){r.checks.push('本次行键与第'+(seen.get(k)+1)+'行重复；不合并或删除原行');rows.find(x=>x.index===seen.get(k)).checks.push('本次行键在其它行重复；原行均保留')}else seen.set(k,r.index)}}
 return {rows,outside,maximum,header:pins.positions.filter(p=>['payload.receipt.id','payload.receipt.expectedVersion','payload.confirmationPolicyRevisionId'].includes(p.path)).map(p=>({...p,value:values[p.path]})),actualSourceRead:false,businessValidated:false,valuesChanged:false};
}
export function receiptActualInputSource(field,source){if(typeof source!=='function'||!pins.positions.some(p=>equal(p,field)))return false;source({title:'实收确认准确输入定义',reference:field.source,content:{definitionOnly:true,unit:pins.form.unit,av:pins.form.av,code:pins.form.code,path:field.path,constraints:field.constraints,actualBusinessSourceRead:false}});return true;}

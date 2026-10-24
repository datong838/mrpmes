const sourcePath='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/warehouse479/contracts/39-business-and-actual-result.bundle.schema.json';
const sourceHash='36ddab6948ccd7e606ceee2460a2b3452cd39f7e5c7bbe49a308013a24baa362';
const sourcePointer='/$defs/business.AV458-c25bfb8b68cd0428abe5';
const pathOf=f=>String(f.path||'').replace(/^(?:row\d+:)*/,'').replace(/^request\./,'');
export function isReturnDispositionField(f){return f.source?.path===sourcePath&&f.source?.sha256===sourceHash&&(f.source?.pointer===sourcePointer||f.source?.pointer?.startsWith(sourcePointer+'/'));}
export function isReturnDispositionForm(form){return form?.code==='return.dispose'&&form.fields?.some(f=>pathOf(f)==='payload.purpose'&&isReturnDispositionField(f));}
export const returnDispositionPurposes={rework:'返工',restricted_use:'受限使用',scrap:'废品去向'};
export function returnDispositionPurpose(values){const raw=values['payload.purpose'];try{const value=JSON.parse(raw);return typeof value==='string'&&Object.hasOwn(returnDispositionPurposes,value)?value:''}catch{return typeof raw==='string'&&Object.hasOwn(returnDispositionPurposes,raw)?raw:''}}
export function returnDispositionLabel(f){
 if(!isReturnDispositionField(f))return '';
 const names={
  'payload.salesReturn':'原已实收退货单','payload.salesReturn.id':'原实退单标识','payload.salesReturn.expectedVersion':'原实退单读取版本',
  'payload.returnLines':'本次处置的原实退行','payload.returnLines[].id':'原已实退行标识','payload.returnLines[].expectedVersion':'原实退行读取版本','payload.returnLines[].quantity':'本行处置量',
  'payload.dispositionDecision':'已批准质量处置决定','payload.dispositionDecision.id':'原质量决定标识','payload.dispositionDecision.expectedVersion':'原质量决定读取版本',
  'payload.quantity':'本次处置合计','payload.destinationLocationId':'本次实际去向库位','payload.purpose':'本次受控去向','payload.customerId':'受限使用获准客户'
 };return names[pathOf(f)]||'';
}
export function returnDispositionHint(f){
 if(!isReturnDispositionField(f))return '';
 return ({
  'payload.salesReturn':'引用真实已隔离接收的原退货单；批准许可或客户说已寄回，不能替代实际实收。',
  'payload.returnLines':'只选原单真实已实退且本次可处置的分量；本次处置不再次收货或消费退货授权。',
  'payload.dispositionDecision':'核同一实物和数量的真实已批准决定及当前效力；编辑去向不改变或代签原决定。',
  'payload.quantity':'合计与所选原行处置量须同单位核对，不能把原实退量再加一遍；具体额度与已处置分量另核。',
  'payload.destinationLocationId':'选择与原批准去向相符的真实库位；废品库位不表示已经物理销毁。',
  'payload.purpose':'受限使用必须指定获准客户；返工和废品去向不能携带受限客户。切换会清除本次不再适用的客户试填，其它字段保留。',
  'payload.customerId':'只适用于受限使用，须与原批准决定的客户及用途相符；不授普通发运或其它客户使用资格。'
 })[pathOf(f)]||'';
}
export function returnDispositionOption(f,value){return isReturnDispositionField(f)&&pathOf(f)==='payload.purpose'?returnDispositionPurposes[value]||'':'';}
export function returnDispositionRows(form,values){
 if(!isReturnDispositionForm(form))return form.fields;
 const restricted=returnDispositionPurpose(values)==='restricted_use';
 return form.fields.filter(f=>!isReturnDispositionField(f)||pathOf(f)!=='payload.customerId'||restricted).map(f=>isReturnDispositionField(f)&&pathOf(f)==='payload.customerId'?{...f,required:true,presentationRequiredReason:'仅受限使用分支必填'}:f);
}
export function returnDispositionTrialChanges(form,values,key,value){
 const changes=[{key,value}];
 if(isReturnDispositionForm(form)&&key==='payload.purpose'&&returnDispositionPurpose({...values,[key]:value})!=='restricted_use'&&Object.hasOwn(values,'payload.customerId'))changes.push({key:'payload.customerId',value:undefined});
 return changes;
}
export function returnDispositionStaleCustomer(values){return returnDispositionPurpose(values)!=='restricted_use'&&Object.hasOwn(values,'payload.customerId')&&values['payload.customerId']!==undefined&&values['payload.customerId']!=='';}

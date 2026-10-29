// Six exact native489 definition inputs selected by current516. Input decoding
// only: UUID shape, approvalRef and contentDigest do not establish actual parents,
// independent approval, a Dataset publication, or output authority.
import {freeze} from '../payrollCalculation/payrollExact.mjs';
import {dateOnly} from '../peopleQualifications/peopleModel.js';
export const payrollReportDefinitionNativeVersion='u21-core.1.native464.source139.487';
const commands=freeze({"dataset.createDraft":{"unitKey":"UNIT515-8676b0d2dcf408e10da3ba2c","actionVariantKey":"AV458-429d540620d520c2ffb6","nativeSchemaUri":"urn:mrpmes:native489:fork:c5c4f802087b1a2158032665"},"dataset.reviseDraft":{"unitKey":"UNIT515-f4466c598e16af9b25b8f233","actionVariantKey":"AV458-71b1b67e36b1de391ad0","nativeSchemaUri":"urn:mrpmes:native489:fork:56303f090f8bd6d61e35a2cd"},"dataset.publish":{"unitKey":"UNIT515-317d824a5ad50d8e2f3f6aa4","actionVariantKey":"AV458-08a51514a3d456f66c6d","nativeSchemaUri":"urn:mrpmes:native489:fork:76fed4ff65bb0df837a9d30f"},"template.createDraft":{"unitKey":"UNIT515-77978dc221afcd14c06fadb7","actionVariantKey":"AV458-ee2b4496e2fe4af9a820","nativeSchemaUri":"urn:mrpmes:native489:fork:2d9f6fd07080be534a426113"},"template.reviseDraft":{"unitKey":"UNIT515-9c6843c26dd507f1fe922886","actionVariantKey":"AV458-48b9fc7d414f44d3bcab","nativeSchemaUri":"urn:mrpmes:native489:fork:7aeefb7ce0d8b5305e07f533"},"template.publish":{"unitKey":"UNIT515-efbc259a3c704ad7d7bf6703","actionVariantKey":"AV458-7dd9500d15fba4c706d8","nativeSchemaUri":"urn:mrpmes:native489:fork:6f44cbc4c1938482952f4360"}});
export const payrollReportDefinitionCommands=Object.freeze(Object.keys(commands));
function snapshot(x,parents=new Set()){
 if(x===null||typeof x==='string'||typeof x==='boolean'||typeof x==='number'&&Number.isFinite(x))return x;
 if(!x||typeof x!=='object'||parents.has(x))throw Error('定义输入须无循环的JSON值');
 const array=Array.isArray(x),descriptors=Object.getOwnPropertyDescriptors(x),keys=Reflect.ownKeys(x);
 if(!array&&Object.getPrototypeOf(x)!==Object.prototype||keys.some(k=>typeof k!=='string'))throw Error('定义输入须普通JSON对象');
 if(array&&(keys.length!==x.length+1||keys.some(k=>k!=='length'&&(!/^(?:0|[1-9][0-9]*)$/.test(k)||Number(k)>=x.length))))throw Error('定义数组拒绝空洞和附加键');
 parents.add(x);const out=array?[]:{};
 for(const k of keys){if(array&&k==='length')continue;const d=descriptors[k];if(!('value'in d)||!d.enumerable)throw Error('定义输入拒绝访问器或隐藏属性');Object.defineProperty(out,k,{value:snapshot(d.value,parents),enumerable:true,writable:true,configurable:true});}
 parents.delete(x);return out;
}
function keys(o,required,optional=[]){
 if(!o||Array.isArray(o)||Object.getPrototypeOf(o)!==Object.prototype||required.some(k=>!Object.hasOwn(o,k))||Object.keys(o).some(k=>!required.includes(k)&&!optional.includes(k)))throw Error('定义输入字段集合不符');
}
const full=(pattern,s)=>typeof s==='string'&&pattern.exec(s)?.[0]===s;
function text(v,max=2000){if(typeof v!=='string'||[...v].length<1||[...v].length>max)throw Error('定义文本长度不符');}
function uuid(v){if(!full(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,v))throw Error('须完整UUID');}
function sha(v){if(!full(/^[0-9a-f]{64}$/,v))throw Error('须完整规范sha256');}
function versioned(o){keys(o,['id','expectedVersion']);uuid(o.id);if(!full(/^[1-9][0-9]{0,18}$/,o.expectedVersion)||BigInt(o.expectedVersion)>9223372036854775807n)throw Error('须准确正BIGINT版本字符串');}
function columns(list){
 if(!Array.isArray(list)||list.length<1||list.length>500)throw Error('定义列须1至500列');const names=new Set();
 for(const c of list){keys(c,['name','title','valueType','nullable','fieldPurpose'],['precision','scale','uomId','currencyCode']);text(c.name);text(c.title);
  if(names.has(c.name))throw Error('定义列代码不能重复');names.add(c.name);
  if(!['text','integer','decimal','date','timestamp','boolean','uuid'].includes(c.valueType)||typeof c.nullable!=='boolean'||!['operations','quality','pricing','payroll','finance','personal'].includes(c.fieldPurpose))throw Error('定义列类型、空值或目的不符');
  if(Object.hasOwn(c,'precision')&&(!Number.isInteger(c.precision)||c.precision<1||c.precision>38)||Object.hasOwn(c,'scale')&&(!Number.isInteger(c.scale)||c.scale<0||c.scale>18))throw Error('定义精度范围不符');
  if(c.valueType==='decimal'&&(!Object.hasOwn(c,'precision')||!Object.hasOwn(c,'scale')||c.scale>c.precision))throw Error('decimal须完整precision及scale且scale不超precision');
  if(Object.hasOwn(c,'uomId'))uuid(c.uomId);if(Object.hasOwn(c,'currencyCode')&&!full(/^[A-Z]{3}$/,c.currencyCode))throw Error('须完整币种代码');
 }
}
export function decodePayrollReportDefinitionCandidate(commandCode,input){
 if(typeof commandCode!=='string'||!Object.hasOwn(commands,commandCode))throw Error('须六个准确数据集或模板命令');
 const n=snapshot(input),publish=commandCode.endsWith('.publish'),revise=commandCode.endsWith('.reviseDraft'),dataset=commandCode.startsWith('dataset.');
 keys(n,['schemaVersion','idempotencyKey','businessDate','reason','payload',...(publish?['approvalRef']:[])],publish?['dependencySnapshotId']:['approvalRef','dependencySnapshotId']);
 if(n.schemaVersion!==payrollReportDefinitionNativeVersion)throw Error('原生定义Schema版本不符');text(n.idempotencyKey,128);text(n.reason);
 if(typeof n.businessDate!=='string'||n.businessDate.length!==10||!dateOnly(n.businessDate))throw Error('须完整真实业务日期');
 for(const k of ['approvalRef','dependencySnapshotId'])if(Object.hasOwn(n,k))uuid(n[k]);
 const p=n.payload;
 if(dataset){
  keys(p,publish?['datasetRevision','resolverKey','columns','parameterContractRevisionId','accessPolicyRevisionId','contentDigest']:['resolverKey','columns','parameterContractRevisionId','accessPolicyRevisionId','code','name','resolverManifestRevisionId',...(revise?['draft']:[])],publish?[]:['existingIdentity']);
  text(p.resolverKey);columns(p.columns);uuid(p.parameterContractRevisionId);uuid(p.accessPolicyRevisionId);
  if(publish){versioned(p.datasetRevision);sha(p.contentDigest);}else{uuid(p.resolverManifestRevisionId);text(p.code);text(p.name);}
 }else{
  keys(p,publish?['templateKind','datasetRevision','documentRevisionId','layoutContractRevisionId','contentDigest']:['templateKind','datasetRevision','documentRevisionId','layoutContractRevisionId','code','name',...(revise?['draft']:[])],publish?['reportRevision','labelRevision']:['existingIdentity']);
  if(!['report','label'].includes(p.templateKind))throw Error('须准确模板种类');versioned(p.datasetRevision);uuid(p.documentRevisionId);uuid(p.layoutContractRevisionId);
  if(publish){const chosen=p.templateKind==='report'?'reportRevision':'labelRevision',other=p.templateKind==='report'?'labelRevision':'reportRevision';if(!Object.hasOwn(p,chosen)||Object.hasOwn(p,other))throw Error('模板发布业务版须与种类一致且恰一');versioned(p[chosen]);sha(p.contentDigest);}else{text(p.code);text(p.name);}
 }
 if(revise)versioned(p.draft);if(Object.hasOwn(p,'existingIdentity'))versioned(p.existingIdentity);
 const result=freeze({commandCode,...commands[commandCode],nativeRequest:n,validationScope:'native_input_shape_and_selected516_semantics_only',actualParentsResolved:false,independentApprovalVerified:false,formalDatasetIssued:false,formalTemplateIssued:false,doesNotGrantExecution:true});
 return result;
}

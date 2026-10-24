const path='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/warehouse479/contracts/39-business-and-actual-result.bundle.schema.json';
const hash='36ddab6948ccd7e606ceee2460a2b3452cd39f7e5c7bbe49a308013a24baa362';
const pointer='/$defs/business.AV458-a8e541af78d7fcfc1f8e/';
const scoped=f=>f.source?.path===path&&f.source?.sha256===hash&&f.source?.pointer?.startsWith(pointer);
export function returnReceiptLabel(f){
 if(!scoped(f))return '';
 const p=f.path.replace(/^(?:row\d+:)*/,'');
 if(p==='payload.lines[].reasonCode')return '本行退货原因';
 if(p.endsWith('.qualityResolution.reasonCode'))return '原权利待核原因';
 if(p==='payload.lines[].qualityResolution')return '本行原质量权利归属';
 if(p==='payload.lines[].physicalSelection')return '本行实际退回的物理分量';
 if(p==='payload.lines[].quantitySources'||p==='payload.lines[].quantitySources[]')return '本行签收数量来源';
 if(p.endsWith('.physicalSelection.units[].observationDocumentRevisionId'))return '本标签实际观察证据';
 if(p.endsWith('.physicalSelection.units[].selectedNativeQuantity'))return '本标签原单位实量';
 if(p.endsWith('.physicalSelection.units[].tagNamespace'))return '标签原命名范围';
 if(p.endsWith('.physicalSelection.units[].tagCode'))return '原真实标签编码';
 if(p.endsWith('.physicalSelection.units'))return '真实标签单元明细';
 if(p.endsWith('.physicalSelection.units[].selection'))return '本标签的准确物理范围';
 const leaf=p.split('.').pop();
 return ({sourceBucket:'本次退回的原签收类别',acknowledgement:'原真实签收证据',refusalAcknowledgement:'原拒收证据或有据未签依据',qualityResolution:'退回物原质量权利归属'})[leaf]||'';
}
export function returnReceiptOption(f,value){
 if(!scoped(f))return '';
 const p=f.path.replace(/^(?:row\d+:)*/,'');
 if(p.endsWith('.sourceBucket'))return ({accepted:'已签收来源退回',unreceived:'有据未签/拒收来源退回'})[value]||'';
 if(p.endsWith('.qualityResolution.mode'))return ({pending:'原权利待核，仍隔离',resolve:'核齐原权利归属，仍核用途与限制'})[value]||'';
 if(p.endsWith('.qualityResolution.reasonCode'))return ({origin_trace_incomplete:'原质量谱系不完整',physical_identity_ambiguous:'实物身份尚未核清',source_evidence_missing:'原来源证据缺失'})[value]||'';
 if(p.endsWith('.kind'))return ({identity_selection:'真实标签与物理分段选择',verified_fungible_allocation:'按已准同质分配依据',full_unit:'完整实物单元',physical_segment:'有据物理分段'})[value]||'';
 return '';
}
export function returnReceiptBranchTitle(branch,variant){
 for(const f of variant.fields||[]){const c=f.constraints||{};if(Object.hasOwn(c,'const')){const label=returnReceiptOption(f,c.const);if(label)return label;}}
 return '';
}

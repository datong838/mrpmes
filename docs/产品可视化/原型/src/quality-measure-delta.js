const nativePath='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/native489/contracts/future139.entry.bundle.schema.json';
const nativeHash='aa431decc89abee23b765bf43c376747dc5678e321169757c3a8aec96532179c';
const deltaPath='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview515/P2-生产现场质量63/63准确入口业务分支事务岗位与159承载目录515.json';
const deltaHash='16d712d4131aa8a195186a1667e3b5984a3ff06abb74dd67c9fc727a96c542e7';
export function qualityMeasureOption(field,value){
 const s=field?.source;if(s?.path!==nativePath||s.sha256!==nativeHash||!s.pointer?.startsWith('/$defs/8c21342d3e6d3a919d4ba699/properties/payload/'))return '';
 return ({'payload.measureStatus':{planned:'计划中（尚无实际完成）',completed:'已实际完成（仍核原时点与证据）'},'payload.measureType':{containment:'遏制措施',correction:'纠正措施',preventive:'预防措施'}})[field.path]?.[value]||'';
}
export function qualityMeasureDeltaMatches(form){
 const s=form?.rootSource,d=form?.semanticDelta;
 return Boolean(form?.unit==='UNIT515-bf5d856cfe2cdbec729e0b46'&&form.av==='AV460-e61f013a29cdaad577c2'&&form.code==='qualityCase.submitMeasure'&&s?.path===nativePath&&s.sha256===nativeHash&&s.pointer==='/$defs/8c21342d3e6d3a919d4ba699'&&d?.id==='D515-P2-01'&&d.unitKey===form.unit&&d.actionVariantKey===form.av&&d.source?.path===deltaPath&&d.source.sha256===deltaHash&&d.source.pointer==='/necessaryBusinessDelta');
}
export function qualityMeasureTrialPresentation(form,key,value){
 if(!qualityMeasureDeltaMatches(form))return null;
 const label=({'semantic.existingMeasureMode':'本次措施身份分支','semantic.measureId':'本case既有原措施身份','semantic.measureVersion':'原措施实际预期版本','semantic.completedAt':'真实完成时刻或明确空值'})[key];
 if(!label)return null;
 return {label,valueText:key==='semantic.existingMeasureMode'?({new:'新增措施意图（原引用应为空）',existing:'完成/修订本case既有原措施'})[value]:undefined};
}
export function qualityMeasureCompletionReview(form,values){
 if(!qualityMeasureDeltaMatches(form))return null;
 const rawStatus=values['payload.measureStatus'];let status=rawStatus;try{status=JSON.parse(rawStatus)}catch{}
 const time=values['semantic.completedAt'],present=Object.hasOwn(values,'semantic.completedAt')&&time!==undefined,explicitNull=present&&time===null;
 const version=values['semantic.measureVersion'],versionShape=typeof version==='string'&&/^[1-9][0-9]{0,18}$/.test(version)&&BigInt(version)<=9223372036854775807n;
 return {status,mode:values['semantic.existingMeasureMode']||'',time,present,explicitNull,versionShape,offsetText:typeof time==='string'&&/T.*(?:Z|[+-][0-9]{2}:[0-9]{2})$/.test(time),timeMessage:status==='planned'?(explicitNull?'本次已试填明确空值，未声称实际完成。':'计划状态要求明确空值；当前旧值保留，尚未满足这一项。'):status==='completed'?(explicitNull?'已完成状态不能用NULL作实际完成时刻。':'须核真实发生时刻与完整证据；有时区文字也不自证完成。'):'先核措施状态，再分别核计划空值或真实完成时点。'};
}

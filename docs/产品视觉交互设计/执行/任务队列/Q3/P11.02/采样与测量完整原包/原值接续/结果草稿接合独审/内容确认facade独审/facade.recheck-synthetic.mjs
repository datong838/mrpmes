import {types} from 'node:util';
import * as P from './syntheticConfirmationSources.mjs';
import * as D from './syntheticConfirmationSources.mjs';
import {parseBirthJSON,encodeBirthJSON} from '../../../离线候选/本地出生内容/physicalBirthCodec.mjs';

const must=(ok,message)=>{if(!ok)throw Error(message);};
const copy=x=>structuredClone(x);
const freeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
function field(object,key){
  if(!object||typeof object!=='object'||types.isProxy(object))return undefined;
  const d=Object.getOwnPropertyDescriptor(object,key);
  return d&&Object.hasOwn(d,'value')?d.value:undefined;
}
// Pure byte comparison only; caller data does not gain source authority.
export function missingConfirmationContentMatches(expected,original){
  if(!expected?.bytes)return false;
  const bytes=encodeBirthJSON(original.body);
  return bytes.digest===expected.digest&&bytes.canonicalText===expected.bytes&&original.bodyDigest===expected.digest&&original.bodyBytes===expected.bytes;
}
// A transport confirmation adapter, not a new declaration writer or policy.
// Its first expected body stays private across unknown responses and retries.
export function createMissingConfirmationFacade(controller,{physicalReader,source}){
  const expectations=new Map();let lastAttempt=null;
  function capture(command){
    if(field(command,'type')!=='declareMissing')return;
    const key=field(command,'key'),json=field(command,'json');
    if(typeof key!=='string'||typeof json!=='string')return;
    lastAttempt={key,json,variant:null};
    const input=parseBirthJSON(json);
    must(input&&typeof input==='object'&&!Array.isArray(input)&&Object.keys(input).length===6&&['pieceId','reasonCode','reason','attemptedAt','clientObservationKey','sampleNo'].every(k=>Object.hasOwn(input,k)),'exact missing declaration request required');
    const variant=encodeBirthJSON(input).canonicalText;lastAttempt.variant=variant;
    let variants=expectations.get(key);
    if(!variants){variants=new Map();expectations.set(key,variants);}
    const prior=variants.get(variant);
    if(prior)lastAttempt.json=prior.json; // Keep first raw input, including formatting.
    else variants.set(variant,{json,bytes:null,digest:null});
    const p=P.readMeasurementPhysicalContext(physicalReader);P.verifyMeasurementPhysicalContext(physicalReader,p);
    const c=D.readResultDeclarationContext(source.readers.declare_missing,'declare_missing');
    must(c.tenantId===p.tenantId&&c.siteId===p.siteId&&c.inspectionId===p.inspectionId&&c.attemptId===p.attemptId,'missing responsibility source belongs to another physical root');
    const f=p.facts.find(f=>f.pieceId===input.pieceId);must(f,'actual original sample required');
    const item={characteristicId:f.coverage[0].requirement.characteristicId,reasonCode:input.reasonCode,reason:input.reason,attemptedAt:input.attemptedAt,scope:'sample',sampleNo:input.sampleNo,clientObservationKey:input.clientObservationKey,valueOrigin:{kind:'manual_entry'},actualResponsibleEmployeeId:c.identity.body.employeeId,responsibleRoleId:c.role.id,unmeasuredOrigins:f.coverage.map(o=>({kind:'linked',criterionSourceId:o.criterionSourceId,sampleUseId:o.sampleUseId,attemptCoverageId:o.attemptCoverageId,pieceOutcomeId:f.pieceOutcomeId}))};
    const body={tenantId:p.tenantId,siteId:p.siteId,inspectionId:p.inspectionId,attemptId:p.attemptId,policyOriginalId:c.policy.id,declaredByIdentityId:c.identity.id,roleOriginalId:c.role.id,item};
    D.verifyResultDeclarationContext(source.readers.declare_missing,c);P.verifyMeasurementPhysicalContext(physicalReader,p);
    const encoded=encodeBirthJSON(body);
    if(prior?.bytes){
      must(encoded.digest===prior.digest&&encoded.canonicalText===prior.bytes,'submitted physical/responsibility projection changed; do not redispatch this original request');
      return;
    }
    variants.set(variant,{json:prior?.json??json,body:freeze(body),bytes:encoded.canonicalText,digest:encoded.digest});
  }
  function decorate(view){
    if(view?.readable!==true)return view;
    const directory=D.readResultDeclarationDirectory(source.readers.read_result_declarations);
    const resolve=key=>{
      const original=directory.missingOriginals.find(x=>x.receipt.key===key);
      if(!original)return {key,state:'not_found',contentMatches:false};
      const variants=expectations.get(key);
      const expected=lastAttempt?.key===key?variants?.get(lastAttempt.variant):[...(variants?.values()??[])].find(x=>x.digest===original.bodyDigest);
      if(!expected?.bytes)return {key,state:'content_unverified',contentMatches:false};
      const matches=missingConfirmationContentMatches(expected,original);
      return matches?{key,state:'completed',contentMatches:true,inputId:original.id,receiptId:original.receipt.id,bodyDigest:original.bodyDigest}:{key,state:'content_conflict',contentMatches:false};
    };
    const next=copy(view);
    next.declarationLookup=lastAttempt?resolve(lastAttempt.key):null;
    next.submittedDeclarationDraft=lastAttempt?{key:lastAttempt.key,json:lastAttempt.json,submittedDraftNotReceipt:true}:null;
    const last=next.lastDeclaration?resolve(next.lastDeclaration.key):null;
    next.lastDeclaration=last?.state==='completed'?last:null;
    if(next.declarationLookup?.state==='content_conflict')next.notice='原键已有不同内容的声明。本次内容没有被该原件证明；保留原稿并核原件，不另建一次或改写旧记录。';
    return freeze(next);
  }
  function read(){try{return decorate(controller.read());}catch{return freeze({readable:false,restricted:true,notice:'声明原内容当前不可核。保留原键与原稿，恢复真实来源后继续。'});}}
  function dispatch(command){
    try{capture(command);}catch{return{ok:false,error:'confirmation_unavailable',view:read()};}
    const reply=controller.dispatch(command);
    try{return {...reply,view:decorate(reply.view)};}catch{return {ok:false,error:'source_unavailable',view:read()};}
  }
  return Object.freeze({read,dispatch});
}

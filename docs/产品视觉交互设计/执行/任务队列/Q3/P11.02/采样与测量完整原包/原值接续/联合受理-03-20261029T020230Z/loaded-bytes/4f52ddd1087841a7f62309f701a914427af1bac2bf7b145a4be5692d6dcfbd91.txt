import {randomUUID} from 'node:crypto';
import {types} from 'node:util';
import catalog from './准确合同读核/原值接续六角色全文.json' with {type:'json'};
import {encodeOriginalValueDraft} from './originalValueDraftCodec.mjs';
import {validateSchema} from './originalValueSchema.mjs';
import {encodeBirthJSON,normalizeBirthInstant} from '../离线候选/本地出生内容/physicalBirthCodec.mjs';
import * as P from './measurementPhysicalReader.v3.mjs';

const V='LOCAL.P11.02.result-declaration-source.1';
const states=new WeakMap(),tokens=new WeakMap(),frames=new WeakMap();
const must=(ok,message)=>{if(!ok)throw Error(message);};
const clone=x=>structuredClone(x);
const freeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const uuid=x=>typeof x==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(x);
const text=(x,max)=>typeof x==='string'&&[...x].length>0&&[...x].length<=max;
function instant(x){must(typeof x==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z$/.test(x)&&normalizeBirthInstant(x)===x,'exact calendar UTC6 required');return x;}
function data(x,depth=0){
  must(depth<70,'source data depth exceeded');
  if(x===null||['string','boolean'].includes(typeof x))return;
  if(typeof x==='number'){must(Number.isSafeInteger(x),'safe integer data required');return;}
  must(x&&typeof x==='object'&&!types.isProxy(x),'direct data required');
  if(Array.isArray(x)){
    must(Reflect.ownKeys(x).length===x.length+1,'dense plain array required');
    for(let i=0;i<x.length;i++){const d=Object.getOwnPropertyDescriptor(x,String(i));must(d&&Object.hasOwn(d,'value')&&d.enumerable,'dense data array required');data(d.value,depth+1);}
    return;
  }
  must(Object.getPrototypeOf(x)===Object.prototype,'plain source data required');
  for(const k of Reflect.ownKeys(x)){const d=Object.getOwnPropertyDescriptor(x,k);must(typeof k==='string'&&d.enumerable&&Object.hasOwn(d,'value'),'data descriptors only');data(d.value,depth+1);}
}
function closed(x,required,optional=[]){data(x);must(x&&typeof x==='object'&&!Array.isArray(x)&&required.every(k=>Object.hasOwn(x,k))&&Object.keys(x).every(k=>required.includes(k)||optional.includes(k)),'closed declared fields required: '+required.join(','));}
const unique=xs=>Array.isArray(xs)&&xs.length>0&&xs.length<=1000&&new Set(xs).size===xs.length&&xs.every(uuid);
const schemaURI=role=>'urn:local:mrpmes:p11-02:result-declaration-source.1:'+role;
const str={type:'string',minLength:1,maxLength:2000},id={type:'string',format:'uuid'};
const object=(role,properties)=>({$schema:'https://json-schema.org/draft/2020-12/schema',$id:schemaURI(role),type:'object',additionalProperties:false,required:Object.keys(properties),properties});
const missingRoot=catalog.roots.filter(r=>r.path.endsWith('/modern_missing.item.schema.json'));
must(missingRoot.length===1,'exact missing role required');
export const resultDeclarationSchemas=freeze({
  identity:object('identity',{tenantId:id,siteId:id,accountId:id,employeeId:id,personId:id,displayName:str,validFrom:str,validUntil:str,evidenceStatement:str}),
  role:object('role',{tenantId:id,siteId:id,code:str,name:str,statement:str}),
  policy:object('policy',{tenantId:id,siteId:id,inspectionId:id,attemptId:id,authorIdentityId:id,reviewerIdentityId:id,inspectorIdentityIds:{type:'array',items:id},readerIdentityIds:{type:'array',items:id},missingAssignments:{type:'array',items:object('assignment',{identityId:id,roleId:id,qualificationStatement:str})},validFrom:str,validUntil:str,statement:str}),
  missing:object('missing',{tenantId:id,siteId:id,inspectionId:id,attemptId:id,policyOriginalId:id,declaredByIdentityId:id,roleOriginalId:id,item:missingRoot[0].node}),
  policy_review:object('policy_review',{policyOriginalId:id,reviewerIdentityId:id,reason:str}),
  purpose_grant:object('purpose_grant',{tenantId:id,siteId:id,policyOriginalId:id,identityOriginalId:id,accountId:id,employeeId:id,personId:id,purpose:{enum:['read_result_declarations','declare_missing','inspect_result_draft']},roleId:{anyOf:[id,{type:'null'}]},validFrom:str,validUntil:str,epoch:{type:'integer',minimum:0}})
});
export const resultDeclarationBoundary=freeze({version:V,newLOCALIdentityAndResponsibilityPolicy:true,enterpriseIAM:false,full161Qualification:false,inspectionSubmitAllowed:false,resultSetSubmitted:false,qualityReleaseAllowed:false,SQL:false,global139:false,sourceGuardAndBodyAdoptionComplete:false});
function state(authority){const s=states.get(authority);must(s,'actual declaration source authority required');return s;}
function currentPhysical(s){
  const p=P.readMeasurementPhysicalContext(s.physicalReader);P.verifyMeasurementPhysicalContext(s.physicalReader,p);
  must(p.birthCommandKey===s.birthKey&&p.inspectionId===s.inspectionId&&p.attemptId===s.attemptId&&p.tenantId===s.tenantId&&p.siteId===s.siteId,'declaration source physical parent changed');
  return p;
}
function scope(s,b){must(b.tenantId===s.tenantId&&b.siteId===s.siteId,'declaration source tenant/site mismatch');}
function document(s,role,body,key,actorIdentityId=null){
  const e=encodeBirthJSON(body),receipt=freeze({id:randomUUID(),key,observedAt:s.now,actorIdentityId,formalCommandReceipt:false});
  const d=freeze({id:randomUUID(),role,contentSchemaRevisionId:s.schemaOriginals[role]?.id??null,schemaURI:schemaURI(role),schemaRegistrationStatus:s.schemaOriginals[role]?'registered_LOCAL_schema':'explicit_LOCAL_bootstrap_observation',body:clone(body),bodyBytes:e.canonicalText,bodyDigest:e.digest,byteLength:e.byteLength,receipt,boundary:resultDeclarationBoundary});
  s.documents.push(d);return d;
}
function command(s,key,request,run){
  must(text(key,128),'stable source command key required');const digest=encodeBirthJSON(request).digest,old=s.commands.get(key);
  if(old){must(old.digest===digest,'original declaration key cannot change request');return old.result;}
  const result=run();s.commands.set(key,{digest,result});return result;
}
function identity(s,identityId){const d=s.identities.get(identityId);must(d,'registered LOCAL identity original required');return d;}
function identityCurrent(s,identityId){const d=identity(s,identityId);must(d.body.validFrom<=s.now&&s.now<d.body.validUntil,'identity observation outside finite window');return d;}
function policyCurrent(s){
  must(s.readAllowed&&s.policy&&s.policyState==='approved'&&s.policy.body.validFrom<=s.now&&s.now<s.policy.body.validUntil,'current independent LOCAL policy/read window unavailable');
  must(s.schemaState==='active_local','actual LOCAL declaration Schemas inactive');
  P.verifyMeasurementPhysicalHistoricalAccess(s.physicalReader,s.baselineHistory);return s.policy;
}
function token(token,purpose){
  const t=tokens.get(token);must(t&&t.purpose===purpose,'exact LOCAL declaration purpose required');
  const s=t.s,p=policyCurrent(s);must(t.epoch===s.epoch&&t.policyId===p.id&&s.now<t.validUntil,'stale/revoked declaration purpose token');
  if(purpose!=='read_result_declarations')must(s.issueAllowed,'new result declaration purpose unavailable');
  identityCurrent(s,t.identityId);return t;
}
export function createResultDeclarationAuthority(request){
  must(request&&typeof request==='object'&&!types.isProxy(request)&&Object.getPrototypeOf(request)===Object.prototype&&Reflect.ownKeys(request).length===2,'direct physical binding request required');
  for(const key of ['physicalReader','observedAt']){const d=Object.getOwnPropertyDescriptor(request,key);must(d&&d.enumerable&&Object.hasOwn(d,'value'),'own physical reader/clock data required');}
  const {physicalReader,observedAt}=request;
  instant(observedAt);const p=P.readMeasurementPhysicalContext(physicalReader);P.verifyMeasurementPhysicalContext(physicalReader,p);
  const authority=Object.freeze(Object.create(null));
  const baselineHistory=P.captureMeasurementPhysicalHistoricalProof(physicalReader,p);
  states.set(authority,{physicalReader,baselinePhysical:p,baselineHistory,birthKey:p.birthCommandKey,tenantId:p.tenantId,siteId:p.siteId,inspectionId:p.inspectionId,attemptId:p.attemptId,now:observedAt,identities:new Map(),roles:new Map(),documents:[],commands:new Map(),schemaOriginals:{},schemaHistory:[],schemaState:'undeclared',schemaVersion:'0',schemaAuthor:null,policy:null,policyState:'absent',policyReview:null,epoch:0,readAllowed:true,issueAllowed:true,missing:new Map()});
  return freeze({authority,boundary:resultDeclarationBoundary});
}
// Bootstrap captures explicit synthetic identity observations; it does not grant
// any existing MES duty, method purpose, result submission or release.
export function registerResultDeclarationIdentity(authority,request){
  closed(request,['key','body']);const s=state(authority),b=request.body;
  closed(b,['tenantId','siteId','accountId','employeeId','personId','displayName','validFrom','validUntil','evidenceStatement']);scope(s,b);
  must([b.accountId,b.employeeId,b.personId].every(uuid)&&text(b.displayName,200)&&text(b.evidenceStatement,2000),'explicit LOCAL account/employee/person/name/evidence required');
  instant(b.validFrom);instant(b.validUntil);must(b.validFrom<=s.now&&s.now<b.validUntil,'finite current identity observation required');
  return command(s,request.key,request,()=>{
    must(![...s.identities.values()].some(d=>d.body.accountId===b.accountId||d.body.employeeId===b.employeeId),'identity reference already registered; no retarget');
    const d=document(s,'identity',b,request.key);s.identities.set(d.id,d);return d;
  });
}
export function registerResultResponsibilityRole(authority,request){
  closed(request,['key','body']);const s=state(authority),b=request.body;closed(b,['tenantId','siteId','code','name','statement']);scope(s,b);
  must(text(b.code,64)&&text(b.name,200)&&text(b.statement,2000),'explicit new LOCAL role definition required');
  return command(s,request.key,request,()=>{must(![...s.roles.values()].some(d=>d.body.code===b.code),'role code immutable');const d=document(s,'role',b,request.key);s.roles.set(d.id,d);return d;});
}
export function transitionResultDeclarationSchemas(authority,request){
  closed(request,['key','actorIdentityId','action','expectedVersion']);const s=state(authority),actor=identityCurrent(s,request.actorIdentityId);
  return command(s,request.key,request,()=>{
    must(request.expectedVersion===s.schemaVersion,'declaration Schema CAS changed');
    const next={undeclared:'declare',declared:'check',checked:'activate'};must(next[s.schemaState]===request.action,'declaration Schema exact lifecycle required');
    if(request.action==='declare'){
      s.schemaAuthor=actor.body.personId;
      for(const [role,schema]of Object.entries(resultDeclarationSchemas)){
        const e=encodeBirthJSON(schema);s.schemaOriginals[role]=freeze({id:randomUUID(),role,schema:clone(schema),schemaBytes:e.canonicalText,schemaDigest:e.digest,byteLength:e.byteLength});
      }
    }else {
      must(actor.body.personId!==s.schemaAuthor,'Schema reviewer must be a different observed natural person');
      if(request.action==='check')for(const schema of Object.values(resultDeclarationSchemas)){
        const checked=validateSchema(schema,{});
        must(!checked.errors.some(e=>e.keyword==='schema-or-value-admission'),'all registered LOCAL Schema vocabulary must be supported');
      }
    }
    s.schemaVersion=String(BigInt(s.schemaVersion)+1n);s.schemaState={declare:'declared',check:'checked',activate:'active_local'}[request.action];
    const event=freeze({action:request.action,version:s.schemaVersion,actorIdentityId:actor.id,observedAt:s.now,schemaDigests:Object.fromEntries(Object.entries(s.schemaOriginals).map(([role,x])=>[role,x.schemaDigest]))});s.schemaHistory.push(event);return event;
  });
}
export function declareResultPreparationPolicy(authority,request){
  closed(request,['key','body']);const s=state(authority),b=request.body;
  closed(b,['tenantId','siteId','inspectionId','attemptId','authorIdentityId','reviewerIdentityId','inspectorIdentityIds','readerIdentityIds','missingAssignments','validFrom','validUntil','statement']);scope(s,b);
  must(s.schemaState==='active_local','active LOCAL policy registry required');
  must(b.inspectionId===s.inspectionId&&b.attemptId===s.attemptId,'policy must bind this actual inspection/attempt');
  const author=identityCurrent(s,b.authorIdentityId),reviewer=identityCurrent(s,b.reviewerIdentityId);
  must(author.body.personId!==reviewer.body.personId,'policy independent natural person review required');
  must(unique(b.inspectorIdentityIds)&&unique(b.readerIdentityIds),'explicit inspector/reader membership required');
  [...b.inspectorIdentityIds,...b.readerIdentityIds].forEach(x=>identityCurrent(s,x));
  must(Array.isArray(b.missingAssignments)&&b.missingAssignments.length>0&&b.missingAssignments.length<=1000,'explicit missing responsibility assignments required');
  const memberships=new Set();
  for(const a of b.missingAssignments){closed(a,['identityId','roleId','qualificationStatement']);identityCurrent(s,a.identityId);must(s.roles.has(a.roleId)&&text(a.qualificationStatement,2000),'registered LOCAL responsibility role and qualification statement required');const k=a.identityId+'/'+a.roleId;must(!memberships.has(k),'duplicate responsibility membership');memberships.add(k);}
  instant(b.validFrom);instant(b.validUntil);must(b.validFrom<=s.now&&s.now<b.validUntil&&text(b.statement,2000),'finite explicit policy statement required');
  currentPhysical(s);
  return command(s,request.key,request,()=>{must(!s.policy,'LOCAL policy is immutable after declaration');s.policy=document(s,'policy',b,request.key,author.id);s.policyState='declared';return s.policy;});
}
export function reviewResultPreparationPolicy(authority,request){
  closed(request,['key','policyId','reviewerIdentityId','reason']);const s=state(authority),reviewer=identityCurrent(s,request.reviewerIdentityId);
  must(text(request.reason,2000),'explicit review reason required');
  return command(s,request.key,request,()=>{must(s.policy?.id===request.policyId&&s.policyState==='declared'&&s.policy.body.reviewerIdentityId===reviewer.id,'exact declared policy and reviewer required');must(identity(s,s.policy.body.authorIdentityId).body.personId!==reviewer.body.personId,'independent natural person required');s.policyReview=document(s,'policy_review',{policyOriginalId:s.policy.id,reviewerIdentityId:reviewer.id,reason:request.reason},request.key,reviewer.id);s.policyState='approved';s.epoch++;return s.policyReview;});
}
export function issueResultDeclarationPurpose(authority,request){
  closed(request,['identityId','purpose','roleId','validUntil']);const s=state(authority),p=policyCurrent(s),person=identityCurrent(s,request.identityId);
  const purpose=request.purpose;must(['read_result_declarations','declare_missing','inspect_result_draft'].includes(purpose),'known preparation purpose required');
  const member=purpose==='read_result_declarations'?p.body.readerIdentityIds.includes(person.id):purpose==='inspect_result_draft'?p.body.inspectorIdentityIds.includes(person.id):p.body.missingAssignments.some(x=>x.identityId===person.id&&x.roleId===request.roleId);
  must(member&&(purpose==='declare_missing'?s.roles.has(request.roleId):request.roleId===null),'exact current purpose/member/role required');
  if(purpose!=='read_result_declarations')must(s.issueAllowed,'declaration issue condition withdrawn');
  instant(request.validUntil);must(s.now<request.validUntil&&request.validUntil<=p.body.validUntil&&request.validUntil<=person.body.validUntil,'bounded purpose lease required');
  const grant=document(s,'purpose_grant',{tenantId:s.tenantId,siteId:s.siteId,policyOriginalId:p.id,identityOriginalId:person.id,accountId:person.body.accountId,employeeId:person.body.employeeId,personId:person.body.personId,purpose,roleId:request.roleId,validFrom:s.now,validUntil:request.validUntil,epoch:s.epoch},'grant/'+randomUUID(),person.id);
  const reader=Object.freeze(Object.create(null));tokens.set(reader,{s,identityId:person.id,roleId:request.roleId,purpose,policyId:p.id,epoch:s.epoch,validUntil:request.validUntil,grant});return freeze({reader,grant,boundary:resultDeclarationBoundary});
}
export function readResultDeclarationContext(reader,purpose='read_result_declarations'){
  const t=token(reader,purpose),s=t.s,p=purpose==='read_result_declarations'?s.baselinePhysical:currentPhysical(s),person=identityCurrent(s,t.identityId);
  const result=freeze({version:V,tenantId:s.tenantId,siteId:s.siteId,inspectionId:s.inspectionId,attemptId:s.attemptId,physicalSourceWorldRevision:p.worldRevision,observedAt:s.now,purpose,identity:person,role:t.roleId?s.roles.get(t.roleId):null,policy:s.policy,policyReview:s.policyReview,grant:t.grant,boundary:resultDeclarationBoundary});frames.set(result,{reader,purpose,physical:p,historical:purpose==='read_result_declarations'?s.baselineHistory:null});return result;
}
export function verifyResultDeclarationContext(reader,frame){
  const proof=frames.get(frame);must(proof?.reader===reader,'actual declaration context frame required');const t=token(reader,proof.purpose);if(proof.historical)P.verifyMeasurementPhysicalHistoricalAccess(t.s.physicalReader,proof.historical);else P.verifyMeasurementPhysicalContext(t.s.physicalReader,proof.physical);return frame;
}
export function declareMissingResultOriginal(reader,request){
  closed(request,['key','item']);const t=token(reader,'declare_missing'),s=t.s,person=identityCurrent(s,t.identityId),p=currentPhysical(s),item=request.item;
  encodeOriginalValueDraft('missing',item);
  must(item.scope==='sample'&&item.valueOrigin.kind==='manual_entry'&&item.actualResponsibleEmployeeId===person.body.employeeId&&item.responsibleRoleId===t.roleId,'this LOCAL declaration requires sample/manual source and actual assigned responsible employee/role');
  instant(item.attemptedAt);must(item.attemptedAt<=s.now,'missing attemptedAt cannot be future');
  must(item.unmeasuredOrigins.every(o=>o.kind==='linked'),'this actual physical source has existing linked sample uses');
  const candidates=p.facts.filter(f=>item.unmeasuredOrigins.every(o=>o.pieceOutcomeId===f.pieceOutcomeId&&f.coverage.some(c=>o.attemptCoverageId===c.attemptCoverageId&&o.sampleUseId===c.sampleUseId&&o.criterionSourceId===c.criterionSourceId)));
  must(candidates.length===1,'one exact real sample and coverage parent required');
  const fact=candidates[0];must(item.unmeasuredOrigins.length===fact.coverage.length&&new Set(item.unmeasuredOrigins.map(o=>o.sampleUseId)).size===fact.coverage.length,'declare all uses of this same physical sample exactly once');
  must(fact.coverage.every(c=>c.requirement.characteristicId===item.characteristicId),'missing characteristic must match original sampling obligations');
  const historical=P.captureMeasurementPhysicalHistoricalProof(s.physicalReader,p);
  P.verifyMeasurementPhysicalContext(s.physicalReader,p);token(reader,'declare_missing');
  return command(s,request.key,request,()=>{
    const body={tenantId:s.tenantId,siteId:s.siteId,inspectionId:s.inspectionId,attemptId:s.attemptId,policyOriginalId:s.policy.id,declaredByIdentityId:person.id,roleOriginalId:t.roleId,item:clone(item)};
    const original=document(s,'missing',body,request.key,person.id);s.missing.set(original.id,{original,physical:p,historical});return original;
  });
}
export function readMissingResultOriginal(reader,inputId){
  const t=token(reader,'read_result_declarations'),record=t.s.missing.get(inputId);must(record,'registered missing declaration original required');P.verifyMeasurementPhysicalHistoricalAccess(t.s.physicalReader,record.historical);
  const result=freeze({original:record.original,policy:t.s.policy,policyReview:t.s.policyReview,boundary:resultDeclarationBoundary});frames.set(result,{reader,purpose:'read_result_declarations',physical:record.physical,historical:record.historical,inputId});return result;
}
export function verifyMissingResultOriginal(reader,frame){
  const proof=frames.get(frame);must(proof?.reader===reader&&proof.inputId,'actual missing original frame required');const t=token(reader,'read_result_declarations');must(t.s.missing.get(proof.inputId)?.original===frame.original,'original source no longer current');P.verifyMeasurementPhysicalHistoricalAccess(t.s.physicalReader,proof.historical);return frame;
}
export function readResultDeclarationDirectory(reader){
  const t=token(reader,'read_result_declarations'),s=t.s;
  for(const record of s.missing.values())P.verifyMeasurementPhysicalHistoricalAccess(s.physicalReader,record.historical);
  return freeze({version:V,schemas:clone(s.schemaOriginals),schemaHistory:clone(s.schemaHistory),schemaVersion:s.schemaVersion,schemaState:s.schemaState,policy:s.policy,policyReview:s.policyReview,identities:[...s.identities.values()],roles:[...s.roles.values()],missingOriginals:[...s.missing.values()].map(x=>x.original),boundary:resultDeclarationBoundary});
}
export function setResultDeclarationAccess(authority,request){
  closed(request,['readAllowed','issueAllowed']);must(typeof request.readAllowed==='boolean'&&typeof request.issueAllowed==='boolean','explicit access booleans required');const s=state(authority);s.readAllowed=request.readAllowed;s.issueAllowed=request.issueAllowed;s.epoch++;return {epoch:s.epoch,readAllowed:s.readAllowed,issueAllowed:s.issueAllowed};
}
export function advanceResultDeclarationTime(authority,observedAt){const s=state(authority);instant(observedAt);must(observedAt>=s.now,'monotone source clock required');s.now=observedAt;return s.now;}

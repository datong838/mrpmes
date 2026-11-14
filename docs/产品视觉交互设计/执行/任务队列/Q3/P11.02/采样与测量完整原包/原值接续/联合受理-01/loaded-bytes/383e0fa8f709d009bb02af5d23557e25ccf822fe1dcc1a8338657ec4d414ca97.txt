import {randomUUID} from 'node:crypto';
import {types} from 'node:util';
import * as D from '../../resultDeclarationSource.mjs';
import schema from './normalized-result-input.local-proposal.schema.json' with {type:'json'};
import {encodeProposedNormalizedInput,checkProposedNormalizedInput} from './proposedNormalizedInputCodec.mjs';
import {validateSchema} from '../../originalValueSchema.mjs';
import {encodeBirthJSON,normalizeBirthInstant,deepFreeze} from '../../../离线候选/本地出生内容/physicalBirthCodec.mjs';

const VERSION='LOCAL.P11.02.normalized-input-registry.1';
const registries=new WeakMap(),controls=new WeakMap(),actors=new WeakMap(),prepared=new WeakMap(),frames=new WeakMap();
export const normalizedInputRegistryBoundary=Object.freeze({version:VERSION,newLOCALSchemaPurposePolicy:true,DPreviousPolicyGrantsNormalizedPurpose:false,enterpriseIAM:false,humanLoginOrPresenceVerified:false,sourceGuardAndBodyAdoptionComplete:false,inspectionSubmitAllowed:false,qualityReleaseAllowed:false,normalizedInputCreated:false,submissionReceiptCreated:false,resultSetSubmitted:false,atomicWriterAPIProvided:false,SQL:false,global139:false});
const boundary=normalizedInputRegistryBoundary;
const must=(ok,message)=>{if(!ok)throw Error(message);};
const clone=x=>structuredClone(x);
const text=(x,n)=>typeof x==='string'&&[...x].length>0&&[...x].length<=n;
function direct(o,keys){
  must(o&&typeof o==='object'&&!Array.isArray(o)&&!types.isProxy(o)&&Object.getPrototypeOf(o)===Object.prototype,'direct closed request required');
  must(Reflect.ownKeys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k)),'exact fields required: '+keys.join(','));
  for(const k of Reflect.ownKeys(o)){const d=Object.getOwnPropertyDescriptor(o,k);must(typeof k==='string'&&d.enumerable&&Object.hasOwn(d,'value'),'own data fields only');}
}
const get=r=>{const s=registries.get(r);must(s,'actual normalized registry required');return s;};
const control=c=>{const s=controls.get(c);must(s,'actual normalized registry bootstrap control required');return s;};
const utc=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z$/.test(x)&&normalizeBirthInstant(x)===x;
function sourceContext(reader,frame,purpose){
  D.verifyResultDeclarationContext(reader,frame); // brand first, before reading DTO fields
  must(frame.purpose===purpose,'exact D purpose required');
  const fresh=D.readResultDeclarationContext(reader,purpose);D.verifyResultDeclarationContext(reader,fresh);
  must(fresh.policy.id===frame.policy.id&&fresh.identity.id===frame.identity.id,'D source/context identity changed');
  return fresh;
}
function sameSource(s,c){must(c.tenantId===s.tenantId&&c.siteId===s.siteId&&c.inspectionId===s.inspectionId&&c.attemptId===s.attemptId&&c.policy.id===s.DPolicyId,'different actual D source/root/policy');}
function readGate(s){
  const c=sourceContext(s.declarationReader,s.declarationContext,'read_result_declarations');sameSource(s,c);
  must(c.identity.id===s.readIdentityId,'normalized registry read purpose cannot silently change identity');
  must(c.observedAt<s.validUntil,'new LOCAL normalized policy expired');return c;
}
function writeGate(s){
  readGate(s);
  const c=sourceContext(s.inspectorReader,s.inspectorContext,'inspect_result_draft');sameSource(s,c);
  must(c.identity.id===s.inspectorIdentityId&&c.observedAt<s.validUntil,'actual D inspector/new LOCAL scope expired');return c;
}
function identity(s,id,at){
  const directory=D.readResultDeclarationDirectory(s.declarationReader);
  must(directory.policy.id===s.DPolicyId,'D directory is not the bound actual policy');
  const d=directory.identities.find(x=>x.id===id);
  must(d&&d.body.tenantId===s.tenantId&&d.body.siteId===s.siteId&&d.body.validFrom<=at&&at<d.body.validUntil,'current registered LOCAL D identity observation required');return d;
}
function document(s,role,body,key,who,at){
  const e=encodeBirthJSON(body),receipt=deepFreeze({receiptId:randomUUID(),key,observedAt:at,actorIdentityOriginalId:who?.id??null,actorAccountId:who?.body.accountId??null,kind:'LOCAL_normalized_schema_support_receipt',notSubmissionReceipt:true});
  return deepFreeze({id:randomUUID(),role,namespace:VERSION,body:clone(body),bodyBytes:e.canonicalText,bodyDigest:e.digest,byteLength:e.byteLength,codec:e.codec,receipt,boundary});
}
function command(map,key,value,run){
  must(text(key,128),'stable key required');const digest=encodeBirthJSON(value).digest,old=map.get(key);
  if(old){must(old.digest===digest,'same key cannot change complete request/body');return old.result;}
  const result=run();map.set(key,{digest,result});return result;
}

/** New LOCAL bootstrap only. D identity observations do NOT inherit this duty.
 * No input/submission UUID is allocated. The new policy must be reviewed before
 * schema actors can be issued. No callback or arbitrary identity DTO accepted.
 */
export function createNormalizedInputRegistry(request){
  direct(request,['inspectorReader','inspectorContext','declarationReader','declarationContext','policyStatement','validUntil']);
  const i=sourceContext(request.inspectorReader,request.inspectorContext,'inspect_result_draft');
  const r=sourceContext(request.declarationReader,request.declarationContext,'read_result_declarations');
  must(i.policy.id===r.policy.id&&i.tenantId===r.tenantId&&i.siteId===r.siteId&&i.inspectionId===r.inspectionId&&i.attemptId===r.attemptId,'actual D inspector/read pair must share the same source/root');
  must(text(request.policyStatement,4000)&&request.policyStatement.trim().length>0&&utc(request.validUntil)&&i.observedAt<request.validUntil&&request.validUntil<=i.policy.body.validUntil,'explicit new LOCAL normalized-purpose policy and finite window required');
  const s={...request,tenantId:i.tenantId,siteId:i.siteId,inspectionId:i.inspectionId,attemptId:i.attemptId,DPolicyId:i.policy.id,inspectorIdentityId:i.identity.id,readIdentityId:r.identity.id,policyState:'declared',policyReview:null,schemaState:'undeclared',schemaVersion:'0',schemaRecord:null,schemaHistory:[],schemaCommands:new Map(),policyCommands:new Map(),preparations:new Map()};
  const author=identity(s,i.policy.body.authorIdentityId,i.observedAt),reviewer=identity(s,i.policy.body.reviewerIdentityId,i.observedAt);
  must(author.body.personId!==reviewer.body.personId,'independent observed natural persons required for new LOCAL policy');
  s.authorId=author.id;s.reviewerId=reviewer.id;
  s.policy=document(s,'new_LOCAL_normalized_schema_policy',{tenantId:s.tenantId,siteId:s.siteId,inspectionId:s.inspectionId,attemptId:s.attemptId,DIdentityObservationPolicyId:s.DPolicyId,authorIdentityOriginalId:author.id,reviewerIdentityOriginalId:reviewer.id,preparerIdentityOriginalId:i.identity.id,readerIdentityOriginalId:r.identity.id,validFrom:i.observedAt,validUntil:request.validUntil,statement:request.policyStatement,newLOCALGrant:true,oldDPolicyPurposeNotReused:true,purposes:['normalized_schema.author','normalized_schema.review','normalized_input.prepare_only','normalized_input.read_prepared_only'],notInspectionSubmit:true,notEnterpriseIAM:true},'normalized-policy/declare',author,i.observedAt);
  const registry=Object.freeze(Object.create(null)),bootstrapControl=Object.freeze(Object.create(null));registries.set(registry,s);controls.set(bootstrapControl,s);
  return Object.freeze({registry,control:bootstrapControl,policyOriginal:s.policy,boundary});
}
export function reviewNormalizedRegistryPolicy(bootstrapControl,request){
  const s=control(bootstrapControl);direct(request,['key','reviewerIdentityOriginalId','reason']);const c=writeGate(s);
  must(request.reviewerIdentityOriginalId===s.reviewerId&&text(request.reason,2000)&&request.reason.trim().length>0,'explicit designated LOCAL policy reviewer and reason required');
  const reviewer=identity(s,s.reviewerId,c.observedAt),author=identity(s,s.authorId,c.observedAt);
  must(reviewer.body.personId!==author.body.personId,'new LOCAL policy natural-person independence required');
  return command(s.policyCommands,request.key,request,()=>{must(s.policyState==='declared','new LOCAL policy already reviewed');s.policyReview=document(s,'new_LOCAL_normalized_policy_review',{policyOriginalId:s.policy.id,reviewerIdentityOriginalId:reviewer.id,reason:request.reason,newLOCALAuthorizationReviewed:true,DExistingPurposeExtended:false,enterpriseApproval:false},request.key,reviewer,c.observedAt);s.policyState='reviewed_LOCAL';return s.policyReview;});
}
export function issueNormalizedSchemaActor(bootstrapControl,request){
  const s=control(bootstrapControl);direct(request,['identityOriginalId','purpose','validUntil']);const c=writeGate(s);
  must(s.policyState==='reviewed_LOCAL'&&['normalized_schema.author','normalized_schema.review'].includes(request.purpose),'reviewed new LOCAL purpose required');
  must(request.identityOriginalId===(request.purpose==='normalized_schema.author'?s.authorId:s.reviewerId),'new normalized role membership required; D identity alone not a grant');
  const person=identity(s,request.identityOriginalId,c.observedAt);
  must(utc(request.validUntil)&&c.observedAt<request.validUntil&&request.validUntil<=s.validUntil&&request.validUntil<=person.body.validUntil,'finite new LOCAL actor lease required');
  const grant=document(s,'new_LOCAL_normalized_schema_purpose',{policyOriginalId:s.policy.id,policyReviewOriginalId:s.policyReview.id,identityOriginalId:person.id,purpose:request.purpose,validFrom:c.observedAt,validUntil:request.validUntil,sourceInspectorEpoch:c.grant.body.epoch,statement:'Explicit normalized-Schema-only LOCAL authorization; not an inherited D duty, authenticated reviewer presence or inspection.submitResult permission.'},'grant/'+randomUUID(),person,c.observedAt);
  const actor=Object.freeze(Object.create(null));actors.set(actor,{s,personId:person.id,purpose:request.purpose,validUntil:request.validUntil,epoch:c.grant.body.epoch,grant});return Object.freeze({actor,grant,boundary});
}
export function transitionNormalizedInputSchema(registry,actor,request){
  const s=get(registry),a=actors.get(actor);must(a?.s===s,'actual same-registry normalized Schema actor required');direct(request,['key','action','expectedVersion']);const c=writeGate(s);
  must(s.policyState==='reviewed_LOCAL'&&c.observedAt<a.validUntil&&a.epoch===c.grant.body.epoch,'normalized actor stale/expired or LOCAL policy unavailable');
  const purpose=request.action==='declare'?'normalized_schema.author':'normalized_schema.review';must(a.purpose===purpose,'exact new normalized Schema purpose required');
  const who=identity(s,a.personId,c.observedAt);
  return command(s.schemaCommands,request.key,request,()=>{
    must(request.expectedVersion===s.schemaVersion&&({undeclared:'declare',declared:'check',checked:'activate'})[s.schemaState]===request.action,'exact Schema lifecycle/CAS required');
    if(request.action==='declare'){
      const e=encodeBirthJSON(schema);s.schemaRecord=deepFreeze({id:randomUUID(),namespace:VERSION,role:'proposed_normalized_input_u22',schemaURI:schema.$id,schema:clone(schema),schemaBytes:e.canonicalText,schemaDigest:e.digest,byteLength:e.byteLength,codec:e.codec,authorIdentityOriginalId:who.id,authorPersonId:who.body.personId,global139:false});
    }else{
      must(who.body.personId!==s.schemaRecord.authorPersonId,'Schema reviewer must be a different observed natural person');
      if(request.action==='check'){
        const v=validateSchema(schema,{});must(!v.errors.some(e=>e.keyword==='schema-or-value-admission'),'complete LOCAL ten-field Schema vocabulary unsupported');
      }
    }
    s.schemaVersion=String(BigInt(s.schemaVersion)+1n);s.schemaState={declare:'declared',check:'checked',activate:'active_LOCAL'}[request.action];
    const event=document(s,'LOCAL_normalized_schema_'+request.action,{schemaRevisionId:s.schemaRecord.id,schemaURI:schema.$id,schemaDigest:s.schemaRecord.schemaDigest,action:request.action,committedSchemaVersion:s.schemaVersion,actorIdentityOriginalId:who.id,policyOriginalId:s.policy.id,policyReviewOriginalId:s.policyReview.id,notGlobal139:true},request.key,who,c.observedAt);s.schemaHistory.push(event);return event;
  });
}
function active(s){must(s.policyState==='reviewed_LOCAL'&&s.schemaState==='active_LOCAL'&&s.schemaRecord,'actual reviewed LOCAL policy and active Schema required');}
export function readNormalizedInputSchema(registry){
  const s=get(registry),c=readGate(s);const frame=deepFreeze({version:VERSION,observedAt:c.observedAt,schemaState:s.schemaState,schemaVersion:s.schemaVersion,schemaRecord:s.schemaRecord,history:[...s.schemaHistory],policy:s.policy,policyReview:s.policyReview,boundary});frames.set(frame,{s,type:'schema',schemaVersion:s.schemaVersion});return frame;
}
export function verifyNormalizedInputSchema(registry,frame){const s=get(registry),p=frames.get(frame);must(p?.s===s&&p.type==='schema','actual same-registry Schema read frame required');readGate(s);must(p.schemaVersion===s.schemaVersion,'Schema observation changed; reread');return frame;}

function candidate(s,token){const p=prepared.get(token);must(p?.s===s&&s.preparations.get(p.key)?.token===token,'actual same-registry prepared token required; no JSON restoration');return p;}
function checkCandidate(s,p,writing){
  const c=writing?writeGate(s):readGate(s);active(s);
  must(p.schemaRecord===s.schemaRecord&&p.schemaVersion===s.schemaVersion,'prepared Schema observation changed');
  const checked=checkProposedNormalizedInput({...p.protocol,nativeRequest:p.nativeRequest,body:p.body});must(checked.ok,'prepared exact body/complete native digest no longer validates');
  if(writing)must(p.body.actualInspectorId===c.identity.body.employeeId&&p.body.normalizedPayload.inspection.id===c.inspectionId,'prepared body actual inspector/inspection differs from genuine current D context');
  return{c,checked};
}
/** Idempotent PREPARATION only. The key must be the exact native command key.
 * There is intentionally no independent input publication/commit API.
 */
export function prepareNormalizedInput(registry,request){
  const s=get(registry);direct(request,['key','nativeRequest','profileCode','wireVersion','commandCode']);const c=writeGate(s);active(s);
  const protocol={profileCode:request.profileCode,wireVersion:request.wireVersion,commandCode:request.commandCode};
  const encoded=encodeProposedNormalizedInput({nativeRequest:request.nativeRequest,...protocol});must(encoded.ok,'proposed ten-field normalized body invalid: '+JSON.stringify(encoded.issues));
  must(text(request.key,128)&&request.key===request.nativeRequest.idempotencyKey,'prepared key must equal exact native command key');
  must(encoded.body.actualInspectorId===c.identity.body.employeeId&&encoded.body.normalizedPayload.inspection.id===s.inspectionId,'actual D inspector/inspection must match exact normalized body');
  const old=s.preparations.get(request.key);
  if(old){must(old.bodyDigest===encoded.encoding.digest&&old.nativeDigest===encoded.body.requestDigest&&old.canonicalText===encoded.encoding.canonicalText,'same prepared key cannot change complete body/native request');checkCandidate(s,candidate(s,old.token),true);return old.token;}
  // Atomic private insertion only; no quality_input/receipt/result identity.
  const token=Object.freeze(Object.create(null)),p={s,key:request.key,protocol,nativeRequest:deepFreeze(clone(request.nativeRequest)),body:encoded.body,encoding:encoded.encoding,nativeRequestPreimage:encoded.nativeRequestPreimage,schemaRecord:s.schemaRecord,schemaVersion:s.schemaVersion,preparedAt:c.observedAt};
  prepared.set(token,p);s.preparations.set(request.key,{token,bodyDigest:encoded.encoding.digest,nativeDigest:encoded.body.requestDigest,canonicalText:encoded.encoding.canonicalText});return token;
}
function preparedFrame(registry,token,writing){
  const s=get(registry),p=candidate(s,token),{c}=checkCandidate(s,p,writing);
  const frame=deepFreeze({version:VERSION,key:p.key,preparedAt:p.preparedAt,observedAt:c.observedAt,body:p.body,encoding:p.encoding,nativeRequest:p.nativeRequest,nativeRequestPreimage:p.nativeRequestPreimage,schemaRecord:p.schemaRecord,policy:s.policy,policyReview:s.policyReview,currentDPurpose:c.purpose,sourcePolicyOriginalId:c.policy.id,preparedDataOnly:true,noInputIdentityYet:true,noSubmissionReceiptYet:true,boundary});
  frames.set(frame,{s,type:'prepared',token,writing});return frame;
}
export const readPreparedNormalizedInput=(registry,token)=>preparedFrame(registry,token,false);
export const validatePreparedNormalizedInput=(registry,token)=>preparedFrame(registry,token,true);
export function verifyPreparedNormalizedInput(registry,frame){const s=get(registry),p=frames.get(frame);must(p?.s===s&&p.type==='prepared','actual same-registry prepared read frame required');checkCandidate(s,candidate(s,p.token),p.writing);return frame;}
export function renewNormalizedRegistryReadSource(bootstrapControl,request){
  const s=control(bootstrapControl);direct(request,['reader','context']);const c=sourceContext(request.reader,request.context,'read_result_declarations');sameSource(s,c);must(c.identity.id===s.readIdentityId,'read renewal cannot retarget identity');s.declarationReader=request.reader;s.declarationContext=request.context;return Object.freeze({readSourceRenewed:true,boundary});
}
export function renewNormalizedRegistryInspectorSource(bootstrapControl,request){
  const s=control(bootstrapControl);direct(request,['reader','context']);readGate(s);const c=sourceContext(request.reader,request.context,'inspect_result_draft');sameSource(s,c);must(c.identity.id===s.inspectorIdentityId,'inspector renewal cannot retarget identity');s.inspectorReader=request.reader;s.inspectorContext=request.context;return Object.freeze({inspectorSourceRenewed:true,newSchemaActorsStillRequiredAfterEpochChange:true,boundary});
}

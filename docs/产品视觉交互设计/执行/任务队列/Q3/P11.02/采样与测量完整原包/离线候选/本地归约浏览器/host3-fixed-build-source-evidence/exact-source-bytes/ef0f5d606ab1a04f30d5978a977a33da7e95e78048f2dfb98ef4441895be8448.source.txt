import * as U from '../../../本地测量工作单元3/physicalMeasurementUnit.mjs';
import {createActualReconciliationRegistry} from '../../../本地测量工作单元3/actual-reconcile来源/actualReconciliationOriginalRegistry.v4.mjs';
import {createReconciliationApprovalIssuer} from '../../../本地归约审批/reconciliationApprovalIssuer.v2.mjs';
import {clone,freeze,same,uuid,utc6} from '../../../physicalCodec.mjs';
import {encodeBirthJSON as enc,parseBirthJSON} from '../../../本地出生内容/physicalBirthCodec.mjs';

const sessions=new WeakMap(),authorities=new WeakMap(),confirmations=new WeakMap(),prepared=new WeakMap();
const must=(v,m)=>{if(!v)throw Error(m);};
const data=x=>parseBirthJSON(enc(x).canonicalText);
function state(owner){const s=sessions.get(owner);must(s,'unknown/cloned/foreign reconciliation session');return s;}
function rootFor(s,root){const d=Object.getOwnPropertyDescriptor(root??{},'owner');must(d&&Object.hasOwn(d,'value')&&d.value===s.root.owner,'same actual data-owning measurement Root required');return s.root;}
function acquireHead(s,target=null){
 const h=U.readLocalBornHead(s.root,s.birthKey);U.verifyLocalBornHead(s.root,h);
 must(h.sourceCommandKey===s.birthKey&&Object.isFrozen(h)&&Object.isFrozen(h.currentRawRows)&&Object.isFrozen(h.aggregate)&&Object.isFrozen(h.currentSchemaRecords),'genuine complete immutable Root head required');
 if(target){
  s.source.verifyCurrentTarget(target);
  must(target.birthKey===s.birthKey&&target.outcomeKey===s.outcomeKey&&target.scope.tenantId===h.aggregate.tenantId&&target.attempt.id===h.aggregate.attempt.id&&target.attempt.controlId===h.aggregate.attempt.control.id&&target.attempt.version===h.aggregate.attempt.control.version&&target.attempt.executionKey===h.aggregate.attempt.executionKey,'explicit target and actual newly issued Root head differ');
  U.verifyLocalBornHead(s.root,h);
 }
 return h;
}
function head(s,root=s.root){
 rootFor(s,root);const h=s.currentHead;must(h,'explicit genuine current head has not been acquired');
 // Reuse only immutable data, never its old permission. Both genuine Root gates remain.
 U.verifyLocalBornHead(s.root,h);U.verifyLocalBornHead(s.root,h);return h;
}
function approved(s){must(s.target&&s.approval,'actual independent approval session not created');s.source.verifyCurrentTarget(s.target);return s.approval;}
function committedUse(s,request){
 must(request.target===s.target,'binding use must read same genuine target');
 const h=head(s),bindings=(h.currentRawRows.approval_command_binding??[]).filter(b=>b.id===request.bindingId),uses=(h.currentRawRows.local_reconciliation_approval_use??[]).filter(u=>u.bindingId===request.bindingId);
 must(bindings.length<=1&&uses.length<=1,'duplicate actual binding/use rows');
 if(bindings.length===0){must(uses.length===0,'actual use exists without installed binding');return freeze({status:'not_installed',bindingId:request.bindingId,targetDigest:request.targetDigest});}
 return freeze({status:'installed',binding:clone(bindings[0]),use:uses.length?clone(uses[0]):null});
}

/** This is the actual internal author/approval session, not an adapter accepting
 * client supplied verifiers. Both issuers are imported here and privately held.
 * All public rows are observations; owner and authority are opaque handles.
 */
export function createActualReconciliationSession(root,birthKey,outcomeKey,{outcomeOwner,reportKey}){
 const descriptor=Object.getOwnPropertyDescriptor(root??{},'owner');must(descriptor&&Object.hasOwn(descriptor,'value'),'own actual measurement Root owner required');
 const actualRoot=Object.freeze({owner:descriptor.value}),owner=Object.freeze(Object.create(null)),authority=Object.freeze(Object.create(null));
 const s={root:actualRoot,birthKey,outcomeKey,source:null,sourceRuntime:null,target:null,approval:null,pastCycles:[],currentHead:null,epoch:0};
 s.source=createActualReconciliationRegistry({verifyApprovalUse:(plan,target)=>{const a=approved(s);must(target===s.target,'same branded independently approved target');return a.api.verifyUse(a.owner,plan,target);}});
 s.sourceRuntime=s.source.create(actualRoot,birthKey,outcomeKey,{outcomeOwner,reportKey});
 s.currentHead=acquireHead(s);sessions.set(owner,s);authorities.set(authority,s);
 return freeze({owner,authority,boundary:{actualSameRootSession:true,clientVerifierAccepted:false,domainCommitted:false,sql:false}});
}
export function transitionReconciliationSchemas(owner,command){const s=state(owner),result=s.source.transitionSchemas(s.sourceRuntime.owner,command);s.epoch++;return result;}
export function registerReconciliationEvidence(owner,command){const s=state(owner);must(!s.target,'this bounded target is already frozen; retain it and use a distinct subsequent task for new evidence');const r=s.source.registerOriginal(s.sourceRuntime.owner,command);s.epoch++;return r;}
export function projectReconciliationApprovalTarget(owner,reportKey,options){const s=state(owner);must(!s.target,'one fixed target per bounded session; do not discard independent approval history');const target=s.source.projectTarget(s.sourceRuntime.owner,reportKey,options),currentHead=acquireHead(s,target);s.target=target;s.currentHead=currentHead;s.epoch++;return target;}
export function reopenReconciliationApprovalCycle(owner,reportKey,rawOptions){
 const s=state(owner),opts=data(rawOptions);must(s.target&&opts&&Object.keys(opts).every(k=>['expiresAt','reason'].includes(k))&&typeof opts.reason==='string'&&opts.reason.length>0&&opts.reason.length<=2000,'explicit fresh review cycle and reason required');
 const target=s.source.projectTarget(s.sourceRuntime.owner,reportKey,{expiresAt:opts.expiresAt});
 must(target.targetId!==s.target.targetId,'cannot silently replace an identical current target');
 const currentHead=acquireHead(s,target);
 s.pastCycles.push({target:s.target,approval:s.approval,reason:opts.reason});s.target=target;s.currentHead=currentHead;s.approval=null;s.epoch++;return target;
}
export function beginIndependentReconciliationApproval(owner){
 const s=state(owner);must(s.target&&!s.approval,'actual frozen target required; do not create duplicate approval owners');s.source.verifyCurrentTarget(s.target);
 const api=createReconciliationApprovalIssuer({verifyCurrentTarget:s.source.verifyCurrentTarget,verifyHistoricalTarget:s.source.verifyHistoricalTarget,readCommittedUse:r=>committedUse(s,r)}),runtime=api.create(s.target);
 s.approval={api,owner:runtime.owner,authority:runtime.authority};s.epoch++;
 return freeze({stage:'created',targetId:s.target.targetId,targetDigest:enc(s.target).digest,boundary:{independentApprovalStillRequired:true,domainCommitted:false}});
}
export function issueIndependentReconciliationApproval(owner,command){const s=state(owner),a=approved(s),r=a.api.issue(a.owner,command);s.epoch++;return r;}
export function setReconciliationSessionCurrent(authority,rawPatch){
 const s=authorities.get(authority);must(s,'unknown/cloned reconciliation session authority');const patch=data(rawPatch);
 must(patch&&typeof patch==='object'&&!Array.isArray(patch)&&Object.keys(patch).every(k=>['source','approval'].includes(k)),'only explicit internal source/approval current controls');
 if(Object.hasOwn(patch,'source'))s.source.setCurrent(s.sourceRuntime.authority,patch.source);
 if(Object.hasOwn(patch,'approval')){must(s.approval,'actual approval issuer not created');s.approval.api.setCurrent(s.approval.authority,patch.approval);}
 s.epoch++;
}
export function readReconciliationSession(owner){
 const s=state(owner),source=s.source.inspect(s.sourceRuntime.owner);
 return freeze({version:'LOCAL.QLT02.reconciliation-session.3',source,target:s.target?clone(s.target):null,approval:s.approval?clone(s.approval.api.readOriginal(s.approval.owner)):null,pastCycles:s.pastCycles.map((p,index)=>({index,targetId:p.target.targetId,reason:p.reason,independentApprovalExists:!!p.approval})),domainCommitted:false});
}
export function readReconciliationPastCycle(owner,index){const s=state(owner);must(Number.isInteger(index)&&index>=0&&index<s.pastCycles.length,'actual retained review cycle index required');const p=s.pastCycles[index];s.source.verifyHistoricalTarget(p.target);return freeze({target:clone(p.target),reason:p.reason,approval:p.approval?clone(p.approval.api.readOriginal(p.approval.owner)):null,historicalOnly:true});}
export function readReconciliationEvidence(owner,key){const s=state(owner);return s.source.readOriginal(s.sourceRuntime.owner,key);}
export function readReconciliationActionContextForRoot(owner,root){
 const s=state(owner);rootFor(s,root);const a=approved(s),source=s.source.inspect(s.sourceRuntime.owner),read=a.api.readOriginal(a.owner),binding=read.rows.approval_command_binding?.find(b=>b.id===read.current.binding);
 must(binding?.state==='active'&&source.current.issueAllowed===true&&source.current.end==='desktop','current actual independent binding and desktop issue authority required');
 return freeze({targetId:s.target.targetId,targetDigest:enc(s.target).digest,tenantId:s.target.scope.tenantId,actorId:s.target.compiler.accountId,at:source.current.observedAt,end:source.current.end,executeAllowed:true,bindingId:binding.id,bindingVersion:binding.lifecycle_version,commandRevisionId:s.target.command.revisionId,logicalSchemaRevisionId:s.target.command.schemaRevisionId});
}

/** Confirmation freezes observations only. A use plan needs the actual command
 * key/receipt/time and therefore is created later inside the work unit.
 */
export function confirmReconciliationTargetForRoot(owner,root){
 const s=state(owner);rootFor(s,root);const a=approved(s),currentHead=head(s,root),approvalRead=a.api.readOriginal(a.owner);
 const binding=approvalRead.rows.approval_command_binding?.find(b=>b.id===approvalRead.current.binding);
 must(binding?.state==='active'&&binding.lifecycle_version==='1','actual independent active binding required for one-use LOCAL policy');
 const token=Object.freeze(Object.create(null));confirmations.set(token,{s,epoch:s.epoch,target:s.target,head:currentHead,approvalRead,binding:clone(binding)});return token;
}
export function verifyReconciliationTargetConfirmation(owner,token,root){
 const s=state(owner),p=confirmations.get(token);must(p?.s===s&&p.epoch===s.epoch&&p.target===s.target,'old/cloned/foreign target confirmation');rootFor(s,root);
 const a=approved(s);U.verifyLocalBornHead(s.root,p.head);a.api.verifyOriginal(a.owner,p.approvalRead);
 return token;
}
export function planReconciliationForRoot(owner,root,confirmation,rawContext){
 const s=state(owner);verifyReconciliationTargetConfirmation(owner,confirmation,root);const c=data(rawContext);
 must(c&&uuid(c.receiptId)&&typeof c.key==='string'&&c.key.length>0&&c.key.length<=128&&utc6(c.at),'actual allocated key/receipt/time required');
 const a=approved(s),confirmed=confirmations.get(confirmation),plan=a.api.planUse(a.owner,s.target,{at:c.at,receiptId:c.receiptId,key:c.key,expectedVersion:confirmed.binding.lifecycle_version});
 const frame=s.source.sealConsumerFrame(s.sourceRuntime.owner,s.target,plan),token=Object.freeze(Object.create(null));
 must(frame.context.observedAt===c.at,'current approved source and actual commit observation must match');
 prepared.set(token,{s,epoch:s.epoch,root:s.root,confirmation,context:c,frame,plan});return token;
}
export function readReconciliationPlanForRoot(owner,token,root){
 const s=state(owner),p=prepared.get(token);must(p?.s===s&&p.epoch===s.epoch,'old/cloned/foreign prepared reconciliation');verifyReconciliationTargetConfirmation(owner,p.confirmation,root);
 s.source.verifyConsumerFrameForRoot(s.sourceRuntime.owner,p.frame,root);s.approval.api.verifyUse(s.approval.owner,p.plan,s.target);
 // Keep the genuine frame/plan brands; never clone and re-admit these objects.
 return Object.freeze({frame:p.frame,approvalUsePlan:p.plan,context:freeze(clone(p.context))});
}
export function verifyReconciliationFrameForRoot(owner,token,frame,root){const p=readReconciliationPlanForRoot(owner,token,root);must(p.frame===frame,'exact same actual approved frame');return frame;}
export function verifyReconciliationApprovalUseForRoot(owner,token,plan,frame,context,root){
 const p=readReconciliationPlanForRoot(owner,token,root);must(p.frame===frame&&p.approvalUsePlan===plan&&context.key===p.context.key&&context.receiptId===p.context.receiptId&&context.at===p.context.at,'same actual frame/use and exact allocated operation context required');return plan;
}
export const reconciliationSessionBoundary=freeze({version:'LOCAL.QLT02.reconciliation-session.3',sourceAndApprovalActuallyImported:true,genuineUnknownOnly:true,planDoesNotConsume:true,domainActionImplemented:false,domainCommitted:false,sql:false});

export const reconciliationSessionHeadReuseBoundary=freeze({version:'LOCAL.QLT02.reconciliation-session-head-reuse.3',actualRootImported:true,sourceVersionSelected:'actualReconciliationOriginalRegistry.v4.mjs',cachePermission:false,fullIssuedHeadRetained:true,readReplacedByTwoGenuineVerifications:true,automaticHeadRefresh:false,explicitProjectOrReopenAcquires:true,historicalReaderUsesCurrentHead:false,domainCommitted:false});

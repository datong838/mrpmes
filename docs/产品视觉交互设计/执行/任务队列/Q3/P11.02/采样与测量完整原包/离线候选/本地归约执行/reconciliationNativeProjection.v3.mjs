import C from '../独立测量原子复核/actual-reconcile合同接续/reconcile-five-role-catalog.json' with {type:'json'};
import {validateSchema} from '../编码/physicalSchema.mjs';
import {clone,freeze,same,uuid,utc6,version} from '../physicalCodec.mjs';
import {parseBirthJSON} from '../本地出生内容/physicalBirthCodec.mjs';
import {encodeImmutableData} from './immutableDataEncoding.mjs';

// Projection only. No source registration, approval issuance, effect, or commit.
freeze(C);
const must=(value,message)=>{if(!value)throw Error(message);};
const enc=encodeImmutableData;
const safe=value=>parseBirthJSON(enc(value).canonicalText);
const registry=C.registry;
const roots=Object.fromEntries(['logical','transport','execution','response','event'].map(role=>[role,C.roots.find(uri=>uri.startsWith('urn:mrpmes:envelope428:'+role+'-'))]));
const constants=schema=>Object.fromEntries(Object.entries(schema.properties??{}).filter(([,s])=>Object.hasOwn(s,'const')).map(([k,s])=>[k,clone(s.const)]));
function resolve(schema,base){
 while(schema.$ref){const [uri,pointer]=schema.$ref.split('#');base=uri||base;schema=registry[base];must(schema,'selected592 unresolved resource '+base);if(pointer)for(const part of pointer.slice(1).split('/'))schema=schema[part.replace(/~1/g,'/').replace(/~0/g,'~')];}
 return schema;
}
function check(uri,value){const validation=validateSchema(registry[uri],value,{registry,base:uri});must(validation.valid,'selected592 reconciliation role rejects '+JSON.stringify(validation.errors));return validation;}
const nativeUri=registry[roots.execution].properties.nativeRequestSchemaUri.const;
const nativeSchema=registry[nativeUri];
const innerSchema=resolve(nativeSchema.properties.nativeInput,nativeUri);
const nativeBodySchema=resolve(innerSchema.properties.nativeRequest,nativeUri);
const domainResponse=resolve(registry[roots.response].properties.result,roots.response);
const nativeResult=resolve(domainResponse.properties.nativeResult,roots.response);
const nativeResponse=resolve(nativeResult.properties.nativeResponse,roots.response);
const resultSchema=resolve(nativeResponse.properties.result,roots.response);
const factKeys=['physicalEffect','startedAt','finishedAt','observedAt','actualReporterId','actualOperatorId','operatorIdentityState','originInputRevisionId'];
const oldFacts=o=>Object.fromEntries(factKeys.map(k=>[k,o[k]]));
const newFacts=e=>Object.fromEntries(factKeys.map(k=>[k,k in e?e[k]:e.actors?.[k]]));
const sorted=xs=>xs.map(x=>enc(x).canonicalText).sort();

// Exact proposed document bodies; their real writer/activation is a separate
// responsibility. This pure helper cannot create a source or grant authority.
export function reconciliationProjectionRoleBodies(B,frame,plan,ctx){
 const wrap=(role,value)=>({schemaVersion:'LOCAL.QLT02.reconciliation-native-roles.1',role,value:clone(value)});
 const refs=ctx.docRefs;
 return freeze({
  businessIntent:clone(B.business),
  current137Source:wrap('current137Source',{frame:clone(frame),frameDigest:enc(frame).digest,sourceRegistrationId:frame.registration.id,originalExecutionKey:B.business.business.payload.originalExecutionKey,global139:false}),
  current137Guard:wrap('current137Guard',{sourceFrameId:frame.frameId,targetDigest:plan.targetDigest,approvalUseDigest:enc(plan).digest,checkedAt:ctx.at,context:clone(frame.context),guard:clone(frame.currentGuard),publicApproval:clone(plan.publicReconciliationApproval),nativeApproval:clone(plan.nativeReconciliationApproval),domainCommitPending:true}),
  projectionManifest:wrap('projectionManifest',{logicalSchemaUri:roots.logical,nativeRequestSchemaUri:nativeUri,logicalRequestDigest:enc(B).digest,originalExecutionKey:B.business.business.payload.originalExecutionKey,publicApproval:clone(plan.publicReconciliationApproval),nativeApproval:clone(plan.nativeReconciliationApproval),businessIntent:clone(refs.businessIntent),current137Source:clone(refs.current137Source),current137Guard:clone(refs.current137Guard),deviceExecutionInvoked:false}),
  native137RoleBindings:wrap('native137RoleBindings',{commandRevisionId:ctx.commandRevisionId,logicalSchemaRevisionId:ctx.logicalSchemaRevisionId,businessIntent:clone(refs.businessIntent),current137Source:clone(refs.current137Source),current137Guard:clone(refs.current137Guard),projectionManifest:clone(refs.projectionManifest),approvalBindingId:plan.bindingBefore.id,global139:false})
 });
}

/** These hooks belong to the internal work unit, never a client form.
 * verifyFrame must recheck a genuine current opaque source frame.
 * verifyApprovalUse must verify the same opaque plan against that target,
 * current issuer epoch, actual Root binding state, and commit context.
 * readRoleDocument must verify actual registered document provenance and
 * return its complete body/bytes/Schema, rather than echo caller JSON.
 */
export function createReconciliationNativeProjector({verifyFrame,verifyApprovalUse,readRoleDocument}){
 must([verifyFrame,verifyApprovalUse,readRoleDocument].every(h=>typeof h==='function'),'three explicit trusted synchronous provenance hooks required');
 const capsules=new WeakMap();
 function source(frame,plan,ctx){
  must(verifyFrame(frame)===frame,'same genuine current reconciliation frame required');
  must(verifyApprovalUse(plan,frame,ctx)===plan,'same genuine independently approved current use plan required');
 }
 function document(ref,role,frame){
  must(ref&&Object.keys(ref).sort().join('/')==='contentDigest/contentSchemaRevisionId/id'&&uuid(ref.id)&&uuid(ref.contentSchemaRevisionId),'complete exact DocRef required '+role);
  const d=readRoleDocument(ref,role,frame);
  must(d&&d.id===ref.id&&d.contentSchemaRevisionId===ref.contentSchemaRevisionId&&d.bodyDigest===ref.contentDigest&&d.schema&&d.schemaBytes===enc(d.schema).canonicalText,'registered document/Schema identity mismatch '+role);
  const bytes=enc(d.body);must(bytes.digest===ref.contentDigest&&bytes.canonicalText===d.bodyBytes,'registered complete body bytes mismatch '+role);
  const v=validateSchema(d.schema,d.body,{registry:d.closure??{},base:d.schema.$id});must(v.valid,'registered document content role rejects '+role);
  return d;
 }
 function project(input,frame,approvalPlan,context){
  const B=safe(input),ctx=safe(context);check(roots.logical,B);source(frame,approvalPlan,ctx);
  const p=B.business.business.payload,a=frame.aggregate,t=a?.attempt,target=approvalPlan.issuedOriginals?.target;
  must(t?.status==='unknown'&&t.control.status==='unknown'&&frame.source.kind==='reconcileUnknown'&&same(p,frame.source.body),'only actual confirmed unknown attempt with exact complete source payload');
  must(ctx.key===B.idempotencyKey&&utc6(ctx.at)&&ctx.at===frame.context.observedAt&&version(ctx.sequence)&&ctx.end==='desktop'&&ctx.actorId===frame.context.actorId&&ctx.tenantId===a.tenantId&&frame.context.executeAllowed===true&&ctx.executeAllowed===true,'same current execution authority/context required');
  must(uuid(ctx.receiptId)&&approvalPlan.use.key===ctx.key&&approvalPlan.use.receiptId===ctx.receiptId&&approvalPlan.use.usedAt===ctx.at,'approved usage plan must bind this exact command key/receipt/commit time');
  must(B.business.actorId===ctx.actorId&&B.business.tenantId===ctx.tenantId&&p.attemptControl.id===t.control.id&&p.attemptControl.expectedVersion===t.control.version&&p.originalExecutionKey===t.executionKey,'same existing attempt CAS and original physical execution required');
  must(target&&target.attempt.id===t.id&&target.attempt.controlId===t.control.id&&target.attempt.version===t.control.version&&target.attempt.executionKey===t.executionKey,'approval target belongs to current genuine attempt/CAS/execution');
  must(same(p.reconciliationApproval,approvalPlan.publicReconciliationApproval)&&same(approvalPlan.nativeReconciliationApproval.approvalBinding,p.reconciliationApproval.approvalBinding)&&approvalPlan.nativeReconciliationApproval.validationReportId===p.reconciliationApproval.validationReportId,'public approval must exactly equal independently issued plan');
  const snapshot=approvalPlan.issuedOriginals.rows?.draft_dependency_snapshot?.find(r=>r.id===approvalPlan.nativeReconciliationApproval.dependencySnapshot.id);
  must(snapshot&&snapshot.lifecycle_version===approvalPlan.nativeReconciliationApproval.dependencySnapshot.expectedVersion&&snapshot.status==='valid','native extra dependencySnapshot must be actually registered and current');
  must(target.command.code===B.commandCode&&target.command.actionVariantKey===B.actionVariantKey&&same(target.command.schema,registry[roots.logical])&&target.command.schemaBytes===enc(registry[roots.logical]).canonicalText&&target.command.schemaDigest===enc(registry[roots.logical]).digest,'approved command exact selected592 logical Schema required');
  must(ctx.commandRevisionId===target.command.revisionId&&ctx.logicalSchemaRevisionId===target.command.schemaRevisionId,'do not mint a different command after its independent approval');
  must(a.attemptPieces.length===p.pieceEffects.length&&new Set(p.pieceEffects.map(e=>e.attemptPieceId)).size===a.attemptPieces.length&&new Set(p.pieceEffects.map(e=>e.pieceId)).size===a.attemptPieces.length,'complete unique existing membership required');
  const changed=[];
  for(const e of p.pieceEffects){
   const member=a.attemptPieces.find(m=>m.id===e.attemptPieceId),old=a.outcomes.find(o=>o.attemptPieceId===e.attemptPieceId);
   must(member?.pieceId===e.pieceId&&old&&same(e.previousOutcome,{id:old.id,revisionNo:old.revisionNo}),'exact current outcome predecessor required');
   if(old.physicalEffect!=='unknown'){
    must(['physicalEffect','startedAt','finishedAt','observedAt'].every(k=>same(old[k],e[k])),'known physical effect and original times immutable');
    if(old.operatorIdentityState==='confirmed')must(same(oldFacts(old),newFacts(e)),'known complete neighbouring member must remain identical');
   }
   if(!same(oldFacts(old),newFacts(e)))changed.push(e.attemptPieceId);
  }
  must(changed.length>0&&typeof frame.source.resolved.measurementFailed==='boolean','genuine changed subset and explicit measurement result required');
  const roles=['businessIntent','current137Source','current137Guard','projectionManifest','native137RoleBindings'];
  const docs=Object.fromEntries(roles.map(role=>[role,document(ctx.docRefs?.[role],role,frame)]));
  const expectedBodies=reconciliationProjectionRoleBodies(B,frame,approvalPlan,ctx);
  must(roles.every(role=>same(docs[role].body,expectedBodies[role])),'all exact role bodies must bind same current source/approval/command/manifest; valid unrelated documents are insufficient');
  const refs=clone(ctx.docRefs),intentRef={draftId:ctx.intentDraftId,revisionId:refs.businessIntent.id,contentSchemaRevisionId:refs.businessIntent.contentSchemaRevisionId,contentDigest:refs.businessIntent.contentDigest};
  must(uuid(ctx.intentDraftId),'registered frozen intent draft required');
  const transport={...constants(registry[roots.transport]),commandRevisionId:ctx.commandRevisionId,idempotencyKey:ctx.key,intentRef,approvalBindingRef:p.reconciliationApproval.approvalBinding.id};
  check(roots.transport,transport);
  const payload={...clone(p),reconciliationApproval:clone(approvalPlan.nativeReconciliationApproval)};
  const nativeRequest={...constants(nativeSchema),tenantId:ctx.tenantId,actorId:ctx.actorId,idempotencyKey:ctx.key,businessIntent:refs.businessIntent,current137Source:refs.current137Source,current137Guard:refs.current137Guard,native137RoleBindings:refs.native137RoleBindings,nativeInput:{...constants(innerSchema),businessIntent:refs.businessIntent,source:refs.current137Source,guard:refs.current137Guard,nativeRequest:{...constants(nativeBodySchema),idempotencyKey:ctx.key,businessDate:B.business.business.businessDate,reason:B.business.business.reason,payload}}};
  check(nativeUri,nativeRequest);
  for(const k of ['transportSchemaRevisionId','executionSchemaRevisionId','nativeRequestSchemaRevisionId'])must(uuid(ctx[k]),'registered exact role Schema id required '+k);
  const execution={...constants(registry[roots.execution]),tenantId:ctx.tenantId,actorId:ctx.actorId,selectedCommandRevisionId:ctx.commandRevisionId,transportSchemaRevisionId:ctx.transportSchemaRevisionId,logicalRequestSchemaRevisionId:ctx.logicalSchemaRevisionId,executionSchemaRevisionId:ctx.executionSchemaRevisionId,nativeRequestSchemaRevisionId:ctx.nativeRequestSchemaRevisionId,frozenIntentRef:intentRef,payloadDigest:enc(B).digest,transportDigest:enc(transport).digest,projectionManifestDigest:docs.projectionManifest.bodyDigest,actualNativeRequest:nativeRequest};
  check(roots.execution,execution);source(frame,approvalPlan,ctx);
  const rolePins=Object.fromEntries(roles.map(role=>[role,{bodyBytes:docs[role].bodyBytes,schemaBytes:docs[role].schemaBytes}]));
  const token=Object.freeze(Object.create(null)),value=freeze({version:'LOCAL.QLT02.reconciliation-native-projection.3',B,transport,privateExecution:execution,changedAttemptPieceIds:changed,approvalBindingAfter:clone(approvalPlan.bindingAfter),approvalUse:clone(approvalPlan.use),boundary:{projectionOnly:true,sourceRegistrationNotImplementedHere:true,domainCommitted:false,formalSQL:false,global139:false}});
  capsules.set(token,{frame,approvalPlan,ctx,B,value,rolePins,frameDigest:enc(frame).digest,state:'projected'});return token;
 }
 function current(token){
  const x=capsules.get(token);must(x,'unknown/cloned/foreign projection capsule');source(x.frame,x.approvalPlan,x.ctx);must(enc(x.frame).digest===x.frameDigest,'source frame changed after projection');
  for(const [role,pin] of Object.entries(x.rolePins)){
   const d=document(x.ctx.docRefs[role],role,x.frame);
   must(d.bodyBytes===pin.bodyBytes&&d.schemaBytes===pin.schemaBytes,'original role body/Schema changed after projection '+role);
  }
  source(x.frame,x.approvalPlan,x.ctx);return x;
 }
 function read(token){return clone(current(token).value);}
 function invoke(token,handler){
  const x=current(token);must(x.state==='projected'&&typeof handler==='function','one synchronous handler invocation per private capsule');x.state='executing';
  try{
   const n=x.value.privateExecution.actualNativeRequest.nativeInput.nativeRequest;
   const p={...clone(n.payload),reconciliationApproval:clone(x.approvalPlan.publicReconciliationApproval)};
   const B={...clone(x.B),business:{...clone(x.B.business),business:{businessDate:n.businessDate,reason:n.reason,payload:p}}};must(same(B,x.B),'native extra snapshot projection must round-trip exact public B');
   const raw=handler({B:freeze(B),frame:x.frame,approvalUsePlan:x.approvalPlan,context:freeze(clone(x.ctx))});
   if(raw instanceof Promise){raw.catch(()=>{});throw Error('native handler must be synchronous; final await fences belong to enclosing unit');}
   const output=safe(raw);const v=validateSchema(resultSchema,output.result,{registry,base:roots.response});must(v.valid,'accurate reconciliation result rejects '+JSON.stringify(v.errors));
   const a=x.frame.aggregate,r=output.result,changed=x.value.changedAttemptPieceIds;
   must(r.attempt.attemptId===a.attempt.id&&r.attempt.controlId===a.attempt.control.id&&BigInt(r.attempt.version)===BigInt(a.attempt.control.version)+1n,'reconciliation preserves attempt and advances its actual CAS once');
   must(r.outcomes.length===a.attemptPieces.length&&new Set(r.outcomes.map(o=>o.attemptPieceId)).size===a.attemptPieces.length,'result covers exact complete members');
   must(new Set(r.outcomes.map(o=>o.pieceOutcomeId)).size===r.outcomes.length,'complete outcome identifiers must be unique across all members');
   const historicalOutcomeIds=new Set([...a.outcomes,...(a.history?.outcomes??[])].map(o=>o.id));
   for(const row of x.frame.bornHead?.currentRawRows?.quality_measurement_attempt_piece_outcome??[])historicalOutcomeIds.add(row.id);
   for(const e of x.B.business.business.payload.pieceEffects){const old=a.outcomes.find(o=>o.attemptPieceId===e.attemptPieceId),o=r.outcomes.find(o=>o.attemptPieceId===e.attemptPieceId);must(o&&o.pieceId===e.pieceId&&o.physicalEffect===e.physicalEffect&&o.actualReporterId===e.actors.actualReporterId&&o.actualOperatorId===e.actors.actualOperatorId&&o.operatorIdentityState===e.actors.operatorIdentityState,'result must preserve exact member effects/identity');must(changed.includes(e.attemptPieceId)?!historicalOutcomeIds.has(o.pieceOutcomeId)&&o.revisionNo===old.revisionNo+1:o.pieceOutcomeId===old.id&&o.revisionNo===old.revisionNo,'only changed subset gets genuinely new outcome identifiers/revisions, never any historical identifier');}
   const effects=x.B.business.business.payload.pieceEffects,unknown=effects.some(e=>e.physicalEffect==='unknown'||e.actors.operatorIdentityState==='unknown'||(e.physicalEffect!=='not_started'&&(e.startedAt===null||e.finishedAt===null))),allNotStarted=effects.every(e=>e.physicalEffect==='not_started');
   must(r.attempt.status===(unknown?'unknown':allNotStarted?'cancelled':x.frame.source.resolved.measurementFailed?'failed':'completed')&&r.measurementConsumability===(unknown||effects.some(e=>e.physicalEffect==='not_started')?'incomplete_identity_or_effect':'eligible_for_source_checks'),'partial/identity unknown and consumption eligibility must derive from complete current facts');
   must(r.pieceStates.length===a.attemptPieces.length&&new Set(r.pieceStates.map(p=>p.pieceId)).size===a.attemptPieces.length,'result observes all current pieces');
   const expected=[{objectType:'quality_measurement_attempt_control',objectId:r.attempt.controlId,revisionRef:{kind:'cas',committedVersion:r.attempt.version}},clone(x.approvalPlan.affectedObject)];
   for(const member of a.attemptPieces){const before=a.pieces.find(p=>p.id===member.pieceId),after=r.pieceStates.find(p=>p.pieceId===member.pieceId),e=effects.find(e=>e.attemptPieceId===member.id),isChanged=changed.includes(member.id);must(after&&after.controlId===before.control.id&&BigInt(after.version)===BigInt(before.control.version)+(isChanged?1n:0n)&&after.custodyStatus===before.custodyStatus&&after.physicalStatus===(e.physicalEffect==='unknown'?'unknown':e.physicalEffect==='consumed'?'consumed':e.physicalEffect==='damaged'?'unusable':'available'),'only changed piece CAS advances; custody and physical facts preserved');if(isChanged)expected.push({objectType:'quality_sample_piece_control',objectId:after.controlId,revisionRef:{kind:'cas',committedVersion:after.version}});}
   must(same(sorted(output.affectedObjects),sorted(expected)),'exact affected set includes only attempt, changed pieces, and atomic approval binding CAS');
   current(token);x.state='executed';return freeze(output);
  }catch(error){x.state='failed';throw error;}
 }
 return Object.freeze({project,read,invoke,contracts:C,boundary:freeze({projectionOnly:true,domainAtomicCommit:false,approvalIssuedHere:false,sourceRegistrationHere:false})});
}

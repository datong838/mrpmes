import assert from 'node:assert/strict';
import fs from 'node:fs';
import {randomUUID,createHash} from 'node:crypto';
import {clone,same,freeze} from '../../../physicalCodec.mjs';
import {encodeBirthJSON as enc} from '../../../本地出生内容/physicalBirthCodec.mjs';
import {physicalRequest} from '../../../编码/physicalWire.mjs';
import {createReconciliationNativeProjector as oldFactory,reconciliationProjectionRoleBodies} from '../../../本地归约执行/reconciliationNativeProjection.v2.mjs';
import {createReconciliationNativeProjector as newFactory,reconciliationProjectionRoleBodies as newBodies} from '../../../本地归约执行/reconciliationNativeProjection.v3.mjs';
import C from '../../../独立测量原子复核/actual-reconcile合同接续/reconcile-five-role-catalog.json' with {type:'json'};



const sourcePaths=['../../../本地归约执行/immutableDataEncoding.mjs','../../../本地归约执行/reconciliationNativeProjection.v2.mjs','../../../本地归约执行/reconciliationNativeProjection.v3.mjs','../../../本地归约完整回执/reconciliationPacket.mjs','../../../本地测量工作单元3/physicalMeasurementUnit.mjs'],pins=()=>sourcePaths.map(path=>({path,sha256:createHash('sha256').update(fs.readFileSync(new URL(path,import.meta.url))).digest('hex')}));
const checks=[],out={scope:'new projector.v3 directed original red/permission/output checks using existing synthetic hook fixture only; no actual Root/source/approval/v3 packet',checks};const yes=(name,v)=>{checks.push({name,passed:!!v});if(!v)throw Error(name)},no=(name,fn)=>{let rejected=false,error;try{fn()}catch(e){rejected=true;error=String(e)}checks.push({name,passed:rejected,error});if(!rejected)throw Error(name)};
out.startPins=pins();
try{
 const at='2026-10-28T08:00:00.000000Z',startedAt='2026-10-28T07:00:00.000000Z',finishedAt='2026-10-28T07:05:00.000000Z',observedAt='2026-10-28T07:06:00.000000Z',tenantId=randomUUID(),actorId=randomUUID(),reporter=randomUUID(),operator=randomUUID(),attemptId=randomUUID(),controlId=randomUUID(),executionKey='SYNTHETIC-ORIGINAL-EXECUTION',bindingId=randomUUID(),reportId=randomUUID(),snapshotId=randomUUID();
 const members=Array.from({length:3},()=>({id:randomUUID(),pieceId:randomUUID()}));
 const outcomes=members.map((m,i)=>({id:randomUUID(),revisionNo:1,attemptPieceId:m.id,pieceId:m.pieceId,physicalEffect:['none','consumed','unknown'][i],startedAt,finishedAt:i===2?null:finishedAt,observedAt,actualReporterId:reporter,actualOperatorId:i===0?operator:null,operatorIdentityState:i===0?'confirmed':'unknown',originInputRevisionId:randomUUID()}));
 const effects=outcomes.map(o=>({attemptPieceId:o.attemptPieceId,pieceId:o.pieceId,previousOutcome:{id:o.id,revisionNo:o.revisionNo},physicalEffect:o.physicalEffect,startedAt:o.startedAt,finishedAt:o.finishedAt,observedAt:o.observedAt,actors:{actualReporterId:o.actualReporterId,actualOperatorId:o.actualOperatorId,operatorIdentityState:o.operatorIdentityState},originInputRevisionId:o.originInputRevisionId}));
 effects[1].actors={...effects[1].actors,actualOperatorId:operator,operatorIdentityState:'confirmed'};effects[1].originInputRevisionId=randomUUID();
 const publicApproval={approvalBinding:{id:bindingId,expectedVersion:'1'},validationReportId:reportId};
 const payload={attemptControl:{id:controlId,expectedVersion:'3'},sourceInputRevisionId:randomUUID(),actualStateOperatorId:reporter,originalExecutionKey:executionKey,reconciliationApproval:publicApproval,pieceEffects:effects};
 const B=physicalRequest('reconcile',payload,{tenantId,actorId,businessDate:at.slice(0,10),reason:'仅受信测试hook投影：补身份，邻件保前版，第三件仍未知；不冒实际source。',key:'SYNTHETIC-RECONCILIATION-PROJECTION'});
 const logicalUri=C.roots.find(u=>u.includes(':logical-')),logicalSchema=C.registry[logicalUri],schemaBytes=enc(logicalSchema);
 const target={attempt:{id:attemptId,controlId,version:'3',executionKey},command:{code:B.commandCode,actionVariantKey:B.actionVariantKey,revisionId:randomUUID(),schemaRevisionId:randomUUID(),schema:logicalSchema,schemaBytes:schemaBytes.canonicalText,schemaDigest:schemaBytes.digest}};
 const plannedReceipt=randomUUID();
 const plan=freeze({targetDigest:enc(target).digest,publicReconciliationApproval:publicApproval,nativeReconciliationApproval:{...publicApproval,dependencySnapshot:{id:snapshotId,expectedVersion:'1'}},issuedOriginals:{target,rows:{draft_dependency_snapshot:[{id:snapshotId,lifecycle_version:'1',status:'valid'}]}},bindingBefore:{id:bindingId},bindingAfter:{id:bindingId,state:'consumed',lifecycle_version:'2'},use:{key:B.idempotencyKey,receiptId:plannedReceipt,usedAt:at},affectedObject:{objectType:'approval_command_binding',objectId:bindingId,revisionRef:{kind:'cas',committedVersion:'2'}}});
 const pieces=members.map((m,i)=>({id:m.pieceId,control:{id:randomUUID(),version:'4'},custodyStatus:'in_operation',physicalStatus:['available','consumed','unknown'][i]}));
 const frame=freeze({frameId:randomUUID(),aggregate:{tenantId,attempt:{id:attemptId,status:'unknown',executionKey,control:{id:controlId,status:'unknown',version:'3'}},attemptPieces:members,outcomes,pieces},context:{observedAt:at,end:'desktop',actorId,executeAllowed:true},currentGuard:{syntheticHookOnly:true},registration:{id:randomUUID()},source:{kind:'reconcileUnknown',body:payload,resolved:{measurementFailed:false}}});
 const ctx={key:B.idempotencyKey,receiptId:plannedReceipt,at,end:'desktop',sequence:'5',actorId,tenantId,executeAllowed:true,commandRevisionId:target.command.revisionId,logicalSchemaRevisionId:target.command.schemaRevisionId,intentDraftId:randomUUID(),transportSchemaRevisionId:randomUUID(),executionSchemaRevisionId:randomUUID(),nativeRequestSchemaRevisionId:randomUUID(),docRefs:{}};
 const docs=new Map(),roles=['businessIntent','current137Source','current137Guard','projectionManifest','native137RoleBindings'];
 for(const role of roles)ctx.docRefs[role]={id:randomUUID(),contentSchemaRevisionId:randomUUID(),contentDigest:'0'.repeat(64)};
 for(const role of roles){const body=reconciliationProjectionRoleBodies(B,frame,plan,ctx)[role],schema={$id:'urn:local:synthetic-reconciliation-projection:'+role,type:'object'},sb=enc(schema),b=enc(body),ref=ctx.docRefs[role];ref.contentDigest=b.digest;docs.set(ref.id,{id:ref.id,contentSchemaRevisionId:ref.contentSchemaRevisionId,body,bodyBytes:b.canonicalText,bodyDigest:b.digest,schema,schemaBytes:sb.canonicalText});}
 let allowed=true,documentsAllowed=true;
 const hooks={verifyFrame:f=>{assert.equal(f,frame);assert.ok(allowed);return f;},verifyApprovalUse:(p,f)=>{assert.equal(p,plan);assert.equal(f,frame);assert.ok(allowed);return p;},readRoleDocument:ref=>{assert.ok(documentsAllowed);return docs.get(ref.id);}};
 const result={attempt:{attemptId,controlId,version:'4',status:'unknown'},resolutionId:randomUUID(),outcomes:outcomes.map((o,i)=>({attemptPieceId:o.attemptPieceId,pieceId:o.pieceId,pieceOutcomeId:i===1?randomUUID():o.id,revisionNo:i===1?2:1,physicalEffect:o.physicalEffect,operatorIdentityState:effects[i].actors.operatorIdentityState,actualOperatorId:effects[i].actors.actualOperatorId,actualReporterId:reporter})),pieceStates:pieces.map((p,i)=>({pieceId:p.id,controlId:p.control.id,version:i===1?'5':'4',physicalStatus:p.physicalStatus,custodyStatus:p.custodyStatus})),measurementConsumability:'incomplete_identity_or_effect'};
 const affectedObjects=[{objectType:'quality_measurement_attempt_control',objectId:controlId,revisionRef:{kind:'cas',committedVersion:'4'}},{objectType:'quality_sample_piece_control',objectId:pieces[1].control.id,revisionRef:{kind:'cas',committedVersion:'5'}},plan.affectedObject];
 const value={result,affectedObjects,evidence:{syntheticHandler:true,domainCommitted:false}};

 const old=oldFactory(hooks),fresh=newFactory(hooks),ot=old.project(B,frame,plan,ctx),nt=fresh.project(B,frame,plan,ctx),ov=old.read(ot),nv=fresh.read(nt),withoutVersion=x=>Object.fromEntries(Object.entries(x).filter(([key])=>key!=='version'));
 yes('new internal version only, complete projection data same as v2',nv.version==='LOCAL.QLT02.reconciliation-native-projection.3'&&same(withoutVersion(nv),withoutVersion(ov)));
 yes('all five role bodies/text digests same value as v2',same(newBodies(B,frame,plan,ctx),reconciliationProjectionRoleBodies(B,frame,plan,ctx)));
 const normal=fresh.invoke(nt,()=>value);yes('normal partial unknown output identical',same(normal,value));
 const duplicate=fresh.project(B,frame,plan,ctx);no('original duplicate outcome id red remains rejected',()=>fresh.invoke(duplicate,()=>{const bad=clone(value);bad.result.outcomes[1].pieceOutcomeId=bad.result.outcomes[0].pieceOutcomeId;return bad}));
 const revoked=fresh.project(B,frame,plan,ctx);fresh.read(revoked);documentsAllowed=false;no('external DocRef reader revoked after warm cache: read rejects',()=>fresh.read(revoked));no('external DocRef reader revoked after warm cache: invoke rejects',()=>fresh.invoke(revoked,()=>value));documentsAllowed=true;
 const during=fresh.project(B,frame,plan,ctx);let calls=0;no('synchronous external handler withdrawal caught after output validation',()=>fresh.invoke(during,()=>{calls++;allowed=false;return value}));allowed=true;no('failed capsule cannot repeat handler',()=>fresh.invoke(during,()=>{calls++;return value}));yes('withdrawn handler was called exactly once',calls===1);
 const hit=fresh.project(B,frame,plan,ctx);fresh.read(hit);await Promise.resolve();allowed=false;no('cached immutable encoding cannot carry source permission across await/event',()=>fresh.read(hit));allowed=true;
 const original=docs.get(ctx.docRefs.current137Guard.id),savedBody=original.body,savedSchema=original.schema;original.body=freeze(clone(savedBody));original.schema=freeze(clone(savedSchema));yes('same-valued different body/schema identities reencode without output drift',same(withoutVersion(fresh.read(hit)),withoutVersion(nv)));
 original.body=clone(savedBody);fresh.read(hit);original.body.role='forged';no('mutable same body identity change cannot reuse old encoding',()=>fresh.read(hit));original.body=savedBody;original.schema=savedSchema;
 let reads=0;const readerCounted=newFactory({...hooks,readRoleDocument:(...args)=>{reads++;return hooks.readRoleDocument(...args)}}),ct=readerCounted.project(B,frame,plan,ctx);reads=0;readerCounted.read(ct);readerCounted.read(ct);yes('every warm cached read still invokes all5 document callbacks',reads===10);
 out.passed=true;
}catch(e){out.passed=false;out.error=String(e);process.exitCode=1}
out.endPins=pins();out.sourceStable=same(out.startPins,out.endPins);
fs.writeFileSync(new URL('./native-v3-directed-checks-02.json',import.meta.url),JSON.stringify(out,null,2));console.log(JSON.stringify({passed:out.passed,error:out.error,checks:checks.length}));

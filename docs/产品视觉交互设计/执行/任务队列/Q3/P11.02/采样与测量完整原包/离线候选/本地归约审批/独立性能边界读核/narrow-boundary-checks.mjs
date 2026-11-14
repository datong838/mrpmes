import assert from 'node:assert/strict';
import fs from 'node:fs';
import {randomUUID,createHash} from 'node:crypto';
import {clone,same,freeze} from '../../physicalCodec.mjs';
import {encodeBirthJSON as enc} from '../../本地出生内容/physicalBirthCodec.mjs';
import {physicalRequest} from '../../编码/physicalWire.mjs';
import {createReconciliationNativeProjector,reconciliationProjectionRoleBodies} from '../../本地归约执行/reconciliationNativeProjection.v2.mjs';
import C from '../../独立测量原子复核/actual-reconcile合同接续/reconcile-five-role-catalog.json' with {type:'json'};



const out={scope:'narrow existing synthetic fixture only; private immutable reader duplicate-source-check simulation, no packet v3 implementation, Root, actual source or transaction',checks:[]};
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

 const privateDocs=new Map([...docs].map(([key,d])=>[key,{frame,role:roles.find(role=>ctx.docRefs[role].id===key),document:freeze(d)}]));let frameChecks=0,planChecks=0,docLookups=0;
 const privateProjector=createReconciliationNativeProjector({verifyFrame:f=>{frameChecks++;assert.equal(f,frame);assert.ok(allowed);return f;},verifyApprovalUse:(p,f)=>{planChecks++;assert.equal(p,plan);assert.equal(f,frame);assert.ok(allowed);return p;},readRoleDocument:(ref,role,f)=>{docLookups++;const d=privateDocs.get(ref.id);assert.ok(d&&d.frame===f&&d.role===role);return d.document;}});
 const token=privateProjector.project(B,frame,plan,ctx);frameChecks=planChecks=docLookups=0;privateProjector.read(token);out.checks.push({name:'normal immutable private span retains before+after source/approval and all5 byte/schema reads',passed:frameChecks===2&&planChecks===2&&docLookups===5,frameChecks,planChecks,docLookups});
 const during=privateProjector.project(B,frame,plan,ctx);let rejected=false,calls=0;try{privateProjector.invoke(during,()=>{calls++;allowed=false;return value;});}catch(e){rejected=true;}out.checks.push({name:'external synchronous handler withdrawal is caught after handler',passed:rejected&&calls===1});allowed=true;
 const beforeEvent=privateProjector.project(B,frame,plan,ctx);privateProjector.read(beforeEvent);await Promise.resolve();allowed=false;rejected=false;try{privateProjector.read(beforeEvent);}catch{rejected=true;}out.checks.push({name:'previous successful read does not grant next event/await read',passed:rejected});allowed=true;
 const external=createReconciliationNativeProjector(hooks),externalToken=external.project(B,frame,plan,ctx);documentsAllowed=false;rejected=false;try{external.read(externalToken);}catch{rejected=true;}out.checks.push({name:'direct projector external document reader retains independent current authority',passed:rejected});
 out.passed=out.checks.every(c=>c.passed);
}catch(e){out.passed=false;out.error=String(e)}
fs.writeFileSync(new URL('./narrow-boundary-checks.json',import.meta.url),JSON.stringify(out,null,2));console.log(JSON.stringify(out));

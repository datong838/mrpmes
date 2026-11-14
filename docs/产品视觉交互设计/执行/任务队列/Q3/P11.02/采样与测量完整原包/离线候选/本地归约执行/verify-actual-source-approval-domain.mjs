import assert from 'node:assert/strict';
import fs from 'node:fs';
import {randomUUID,createHash} from 'node:crypto';
import {actualReconciliationTargetPrefix} from '../本地测量工作单元3/actual-reconcile来源/actualReconciliationTargetPrefix.mjs';
import {createReconciliationApprovalIssuer} from '../本地归约审批/reconciliationApprovalIssuer.mjs';
import * as U from '../本地测量工作单元3/physicalMeasurementUnit.mjs';
import {createReconciliationNativeProjector,reconciliationProjectionRoleBodies} from './reconciliationNativeProjection.v2.mjs';
import {createReconciliationDomainAssembler} from './reconciliationDomainStorage.mjs';
import {physicalRequest} from '../编码/physicalWire.mjs';
import {clone,same,freeze,id} from '../physicalCodec.mjs';
import {encodeBirthJSON as enc} from '../本地出生内容/physicalBirthCodec.mjs';
import {validateSchema} from '../编码/physicalSchema.mjs';
import C from '../独立测量原子复核/actual-reconcile合同接续/reconcile-five-role-catalog.json' with {type:'json'};

const suffix=process.argv[2]??'01',path=new URL('./actual-source-approval-domain-'+suffix+'.json',import.meta.url);
const sources=['./reconciliationNativeProjection.v2.mjs','./reconciliationDomainStorage.mjs','../本地测量工作单元3/actual-reconcile来源/actualReconciliationOriginalRegistry.mjs','../本地测量工作单元3/actual-reconcile来源/actualReconciliationTargetPrefix.mjs','../本地归约审批/reconciliationApprovalIssuer.mjs','../本地归约审批/approvalContracts.json','../physicalTransitions.mjs','../本地测量工作单元3/physicalMeasurementUnit.mjs','../本地测量工作单元3/actualOutcomeOriginalRegistry.mjs'];
const pins=()=>sources.map(p=>({path:p,sha256:createHash('sha256').update(fs.readFileSync(new URL(p,import.meta.url))).digest('hex')}));
const out={scope:'one NEW actual unknown Root/O4/source, independent LOCAL approval lifecycle and uncommitted domain/native proposal; NO reconciliation world commit, receipt/outbox installation or browser acceptance',startPins:pins(),checks:[]};
const save=phase=>{out.phase=phase;fs.writeFileSync(path,JSON.stringify(out,null,2)+'\n');console.log(JSON.stringify({phase,checks:out.checks.length}));};
const yes=(name,value)=>{assert.ok(value,name);out.checks.push({name,passed:true});save(name);};
const no=(name,run)=>{assert.throws(run,undefined,name);out.checks.push({name,passed:true,rejection:true});};
try{
 let api,approvalOwner;
 save('before-new-actual-unknown-prefix');
 const P=await actualReconciliationTargetPrefix({verifyApprovalUse:(plan,target)=>{assert.ok(api&&approvalOwner,'approval owner genuinely issued before sealing consumer');return api.verifyUse(approvalOwner,plan,target);},onProgress:p=>save(p.stage)});
 const F=P.factory,target=P.target,initialWorld=U.inspectLocalPhysicalBirthUnit(P.controller),root=P.root;
 yes('real confirmed world4 with five original outcomes',initialWorld.worldRevision===4&&root.history.length===4&&root.aggregate.outcomes.length===5&&root.aggregate.attempt.status==='unknown');
 const readCommittedUse=request=>{
  const h=U.readLocalBornHead(root,P.birthKey);U.verifyLocalBornHead(root,h);F.verifyCurrentTarget(request.target);
  const matches=(h.currentRawRows.approval_command_binding??[]).filter(b=>b.id===request.bindingId);
  const uses=(h.currentRawRows.local_reconciliation_approval_use??[]).filter(u=>u.bindingId===request.bindingId);
  if(matches.length===0){assert.equal(uses.length,0,'cannot infer absent binding if a use already exists');return {status:'not_installed',bindingId:request.bindingId,targetDigest:request.targetDigest};}
  assert.equal(matches.length,1);assert.ok(uses.length<=1);return {status:'installed',binding:matches[0],use:uses[0]??null};
 };
 api=createReconciliationApprovalIssuer({verifyCurrentTarget:F.verifyCurrentTarget,verifyHistoricalTarget:F.verifyHistoricalTarget,readCommittedUse});
 const approval=api.create(target);approvalOwner=approval.owner;let v='0';
 const issue=(action,extra={})=>{const r=api.issue(approvalOwner,{key:'actual-approval/'+action,action,expectedVersion:v,...extra});v=r.version;return r;};
 issue('createDraft');api.setCurrent(approval.authority,{actorKey:'reviewer'});issue('validate');api.setCurrent(approval.authority,{actorKey:'reporter'});issue('submit');api.setCurrent(approval.authority,{actorKey:'reviewer'});issue('decide',{decision:'approved'});api.setCurrent(approval.authority,{actorKey:'reporter'});issue('bind');
 const original=api.readOriginal(approvalOwner),binding=original.rows.approval_command_binding.at(-1);
 yes('genuine branded target independently approved full chain active1',binding.state==='active'&&binding.lifecycle_version==='1'&&original.rows.approval_instance.at(-1).status==='approved'&&original.rows.draft_validation_report.at(-1).outcome==='passed');
 const nonce=randomUUID(),key='LOCAL-ACTUAL-RECONCILE-PROPOSAL-'+nonce,ctx={nonce,key,transactionId:id(nonce,'transaction',key),receiptId:id(nonce,'receipt',key),at:target.observedAt,end:'desktop',sequence:'5',actorId:target.compiler.accountId,tenantId:target.scope.tenantId,executeAllowed:true,commandRevisionId:target.command.revisionId,logicalSchemaRevisionId:target.command.schemaRevisionId,intentDraftId:id(nonce,'intent',key),transportSchemaRevisionId:id(nonce,'schema','transport'),executionSchemaRevisionId:id(nonce,'schema','execution'),nativeRequestSchemaRevisionId:id(nonce,'schema','native'),docRefs:{}};
 const plan=api.planUse(approvalOwner,target,{at:ctx.at,receiptId:ctx.receiptId,key:ctx.key,expectedVersion:'1'}),frame=F.sealConsumerFrame(P.owner,target,plan);
 const B=physicalRequest('reconcile',frame.source.body,{tenantId:ctx.tenantId,actorId:ctx.actorId,businessDate:ctx.at.slice(0,10),reason:'原unknown执行的独立取证和独立批准；本轮仅核完整归约候选，不发设备、不提交world。',key});
 const verifyFrame=f=>F.verifyConsumerFrameForRoot(P.owner,f,root),verifyApprovalUse=(p,f)=>{verifyFrame(f);assert.equal(f.target,target);return api.verifyUse(approvalOwner,p,target);};
 const assembler=createReconciliationDomainAssembler({verifyFrame,verifyApprovalUse});
 no('missing transaction context fails before domain allocation',()=>assembler.domain(B,frame,{...ctx,transactionId:undefined},plan));
 const domain=assembler.domain(B,frame,ctx,plan),ev=domain.evidence;
 fs.writeFileSync(new URL('./actual-source-approval-domain-'+suffix+'-domain.json',import.meta.url),JSON.stringify({scope:'uncommitted actual domain proposal only; no importable owner',target,approvalOriginal:original,approvalUsePlan:plan,B,sourceFrame:frame,domain},null,2)+'\n');
 yes('only two actual unresolved members get new outcome/event/CAS',ev.rows.insert.quality_measurement_attempt_piece_outcome.length===2&&ev.rows.insert.quality_sample_piece_event.length===2&&ev.rows.update.quality_sample_piece_control.length===2&&ev.after.outcomes.length===5);
 yes('physical-unknown first confirmation counts once, identity-only does not recount',frame.aggregate.attemptPieces.every(m=>{const old=frame.aggregate.outcomes.find(o=>o.attemptPieceId===m.id),p0=frame.aggregate.pieces.find(p=>p.id===m.pieceId),p1=ev.after.pieces.find(p=>p.id===m.pieceId);return p1.completedPhysicalAttempts===p0.completedPhysicalAttempts+(old.physicalEffect==='unknown'?1:0);}));
 yes('all raw new domain effects reference actual independent binding',Object.values(ev.rows.insert).flat().every(r=>r.approval_binding_id===binding.id));
 yes('completed candidate preserves all original attempt/member/coverage identities',domain.result.attempt.status==='completed'&&domain.result.measurementConsumability==='eligible_for_source_checks'&&same(ev.before.attemptPieces,ev.after.attemptPieces)&&same(ev.before.coverages,ev.after.coverages));
 const docs=new Map(),roles=['businessIntent','current137Source','current137Guard','projectionManifest','native137RoleBindings'];
 for(const role of roles)ctx.docRefs[role]={id:id(nonce,'pending-role-document',role),contentSchemaRevisionId:id(nonce,'pending-role-schema',role),contentDigest:'0'.repeat(64)};
 for(const role of roles){const body=reconciliationProjectionRoleBodies(B,frame,plan,ctx)[role],schema={$schema:'https://json-schema.org/draft/2020-12/schema',$id:'urn:local:qlt02:reconciliation-projection-proposal:'+role+'.1',type:'object'},sb=enc(schema),b=enc(body),ref=ctx.docRefs[role];assert.ok(validateSchema(schema,body).valid);ref.contentDigest=b.digest;docs.set(ref.id,freeze({id:ref.id,contentSchemaRevisionId:ref.contentSchemaRevisionId,body,bodyBytes:b.canonicalText,bodyDigest:b.digest,schema,schemaBytes:sb.canonicalText,state:'actual_local_writer_checked_pending_atomic_activation',globalIssued:false}));}
 const projector=createReconciliationNativeProjector({verifyFrame,verifyApprovalUse,readRoleDocument:(ref,role,f)=>{verifyFrame(f);const d=docs.get(ref.id);assert.ok(d);assert.equal(ctx.docRefs[role].id,d.id);return d;}});
 const token=projector.project(B,frame,plan,ctx),projected=projector.read(token),result=projector.invoke(token,()=>domain);
 yes('actual source + independent approval + native + raw domain proposals agree',same(result,domain)&&same(projected.privateExecution.actualNativeRequest.nativeInput.nativeRequest.payload.reconciliationApproval,plan.nativeReconciliationApproval));
 no('another receipt cannot use actual approval plan',()=>projector.project(B,frame,plan,{...ctx,receiptId:randomUUID()}));
 no('cloned actual source frame cannot obtain projection',()=>projector.project(B,clone(frame),plan,ctx));
 no('cloned real approval plan cannot be sealed',()=>F.sealConsumerFrame(P.owner,target,clone(plan)));
 yes('actual Root/world/history unchanged by complete domain and native proposals',same(initialWorld,U.inspectLocalPhysicalBirthUnit(P.controller))&&root.history.length===4);
 yes('issuer original binding still active1 and plan not consumed',api.readOriginal(approvalOwner).rows.approval_command_binding.at(-1).state==='active'&&api.verifyUse(approvalOwner,plan,target)===plan);
 out.actual={target,approvalOriginal:original,approvalUsePlan:plan,B,sourceFrame:frame,domain,projected,pendingDocuments:[...docs.values()],world:initialWorld};
 out.passed=true;save('actual-source-approval-domain-proposal-verified-no-world-commit');
}catch(error){out.passed=false;out.error={message:String(error),stack:error.stack};process.exitCode=1;}
out.endPins=pins();out.sourceStable=same(out.startPins,out.endPins);fs.writeFileSync(path,JSON.stringify(out,null,2)+'\n');console.log(JSON.stringify({passed:out.passed,checks:out.checks.length,sourceStable:out.sourceStable,error:out.error?.message}));

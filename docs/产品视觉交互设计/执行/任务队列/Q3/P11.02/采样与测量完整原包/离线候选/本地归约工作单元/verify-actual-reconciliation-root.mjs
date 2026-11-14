import fs from 'node:fs';
import assert from 'node:assert/strict';
import {randomUUID,createHash} from 'node:crypto';
import {actualUnknownOutcomePrefix} from '../独立测量事务角色复核/actual-reconcile历史原件接合/actualUnknownOutcomePrefix.mjs';
import * as U from '../本地测量工作单元3/physicalMeasurementUnit.mjs';
import * as O from '../本地测量工作单元3/actualOutcomeOriginalRegistry.mjs';
import * as S from './reconciliationSession.mjs';
import {actualReconciliationBoundary as Boundary} from '../本地测量工作单元3/actual-reconcile来源/actualReconciliationOriginalRegistry.v2.mjs';
import {physicalSources as Sources} from '../来源/physicalSources.mjs';
import {addPhysicalMicros as plus} from '../physicalClock.mjs';
import {clone,same} from '../physicalCodec.mjs';
import {encodeBirthJSON as enc} from '../本地出生内容/physicalBirthCodec.mjs';

const suffix=process.argv[2]??'01',directory=new URL('./actual-root-'+suffix+'/',import.meta.url);fs.mkdirSync(directory,{recursive:true});
const sources=['./reconciliationSession.mjs','./reconciliationAction.mjs','./reconciliationPublication.mjs','../本地测量工作单元3/physicalMeasurementUnit.mjs','../本地测量工作单元3/measurementActions.mjs','../本地测量工作单元3/actual-reconcile来源/actualReconciliationOriginalRegistry.v2.mjs','../本地归约审批/reconciliationApprovalIssuer.v2.mjs','../本地归约完整回执/reconciliationPacket.mjs','../本地归约执行/reconciliationDomainStorage.v2.mjs','../本地归约执行/reconciliationNativeProjection.v2.mjs'];
const pins=()=>sources.map(p=>({path:p,sha256:createHash('sha256').update(fs.readFileSync(new URL(p,import.meta.url))).digest('hex')}));
const out={scope:'one actual private Root birth/reserve/start/unknown first report; source2/issuer2 + actual reconciliation with atomic binding/use/facts, selected final fault and lost recovery; named LOCAL mirrors, no SQL/global139/641 or full queue acceptance',checks:[],startPins:pins()};
function write(name,value){const file=new URL(name,directory);fs.writeFileSync(file,JSON.stringify(value,null,2)+'\n');return{file:file.pathname,sha256:createHash('sha256').update(fs.readFileSync(file)).digest('hex')};}
function save(phase){out.phase=phase;write('result.json',out);console.log(JSON.stringify({phase,checks:out.checks.length}));}
const yes=(name,value)=>{assert.ok(value,name);out.checks.push({name,passed:true});save(name);};
const no=(name,run)=>{assert.throws(run,undefined,name);out.checks.push({name,passed:true,rejection:true});save(name);};
try{
 save('before-new-real-unknown-root');const prefix=await actualUnknownOutcomePrefix({onProgress:p=>save(p.stage)});let state=prefix.state;
 // Set response simulation before capturing the source's actual Root proof.
 state=U.localPhysicalBirthReducer(state,{type:'set',key:'mode',value:'lost'});assert.equal(state.mode,'lost');
 const before=U.inspectLocalPhysicalBirthUnit(prefix.controller),aggregate=state.aggregate,t=aggregate.attempt.startedAt;
 const runtime=S.createActualReconciliationSession(state,prefix.birthKey,prefix.outcomeKey,{outcomeOwner:prefix.outcomeOwner,reportKey:prefix.reportKey}),owner=runtime.owner,authority=runtime.authority;
 for(const[action,expectedVersion]of[['declare','0'],['check','1'],['activate','2']])S.transitionReconciliationSchemas(owner,{key:'schema/'+action,action,expectedVersion});
 S.setReconciliationSessionCurrent(authority,{source:{observedAt:plus(t,5000n)}});
 const pieceEvidenceIds=[];
 for(const member of aggregate.attemptPieces){const old=aggregate.outcomes.find(o=>o.attemptPieceId===member.id);if(old.physicalEffect!=='unknown'&&old.operatorIdentityState==='confirmed')continue;const unknown=old.physicalEffect==='unknown',body={schemaVersion:Boundary.version+'/piece',tenantId:aggregate.tenantId,attemptId:aggregate.attempt.id,originalExecutionKey:aggregate.attempt.executionKey,originalPieceInputRevisionId:old.originInputRevisionId,evidenceObservedAt:plus(t,5000n),actualEvidenceReporterId:Sources.actors.reporter.employeeId,facts:{attemptPieceId:member.id,pieceId:member.pieceId,previousOutcome:{id:old.id,revisionNo:old.revisionNo},physicalEffect:unknown?'none':old.physicalEffect,startedAt:old.startedAt,finishedAt:unknown?plus(t,2100n):old.finishedAt,observedAt:old.observedAt,actors:{actualReporterId:old.actualReporterId,actualOperatorId:Sources.actors.operator.employeeId,operatorIdentityState:'confirmed'}},basis:'independent_original_execution_observation',reason:'同原执行的独立观察和身份确认，不再次测量，不修改已确认邻件。'};pieceEvidenceIds.push(S.registerReconciliationEvidence(owner,{key:'piece/'+member.id,role:'piece',expectedSchemaVersion:'3',body}).originalId);save('independent-real-piece-registered');}
 const original=O.readActualOutcomeOriginalByKey(prefix.outcomeOwner,prefix.reportKey).original,reportKey='reconcile-report/actual-root';
 S.registerReconciliationEvidence(owner,{key:reportKey,role:'report',expectedSchemaVersion:'3',body:{schemaVersion:Boundary.version+'/report',tenantId:aggregate.tenantId,attemptId:aggregate.attempt.id,originalExecutionKey:aggregate.attempt.executionKey,originalReportInputRevisionId:original.id,pieceEvidenceIds,actualStateOperatorId:Sources.actors.reporter.employeeId,observedAt:plus(t,5000n),measurementFailed:original.body.measurementFailed,reason:'原unknown完整五件观察；独立批准另行发生，本报告不授批准。'}});
 let target=S.projectReconciliationApprovalTarget(owner,reportKey,{expiresAt:plus(t,60000000n)});S.beginIndependentReconciliationApproval(owner);S.issueIndependentReconciliationApproval(owner,{key:'old-cycle/create',action:'createDraft',expectedVersion:'0'});
 S.setReconciliationSessionCurrent(authority,{source:{readAllowed:false}});no('source withdrawal denies current action context',()=>S.readReconciliationActionContextForRoot(owner,state));
 S.setReconciliationSessionCurrent(authority,{source:{readAllowed:true}});no('read restoration cannot revive old target',()=>S.readReconciliationActionContextForRoot(owner,state));
 const oldTarget=target;target=S.reopenReconciliationApprovalCycle(owner,reportKey,{expiresAt:plus(t,60000000n),reason:'读权撤回再恢复后显式新评审周期，保原草稿历史，不复活旧批准。'});S.beginIndependentReconciliationApproval(owner);
 yes('fresh review cycle retains old draft and has distinct target',target.targetId!==oldTarget.targetId&&S.readReconciliationPastCycle(owner,0).approval.rows.domain_draft.length===1);
 let version='0';function issue(action,extra={}){const r=S.issueIndependentReconciliationApproval(owner,{key:'actual-cycle/'+action,action,expectedVersion:version,...extra});version=r.version;save('independent-approval-'+action);}
 issue('createDraft');S.setReconciliationSessionCurrent(authority,{approval:{actorKey:'reviewer',observedAt:plus(t,6000n)}});issue('validate');S.setReconciliationSessionCurrent(authority,{approval:{actorKey:'reporter',observedAt:plus(t,7000n)}});issue('submit');S.setReconciliationSessionCurrent(authority,{approval:{actorKey:'reviewer',observedAt:plus(t,8000n)}});issue('decide',{decision:'approved'});S.setReconciliationSessionCurrent(authority,{approval:{actorKey:'reporter',observedAt:plus(t,9000n)}});issue('bind');
 S.setReconciliationSessionCurrent(authority,{source:{observedAt:plus(t,10000n)},approval:{observedAt:plus(t,10000n)}});
 const current=S.readReconciliationActionContextForRoot(owner,state),selection={targetId:current.targetId};
 yes('current time advances beyond compilation without reapproval',current.targetId===target.targetId&&current.at===plus(t,10000n));
 const approved=S.readReconciliationSession(owner).approval;yes('actual issuer2 keeps attempt step observation and independent draft CAS',approved.rows.approval_step.at(-1).subject_row_version===aggregate.attempt.control.version&&approved.rows.domain_draft.at(-1).version==='3'&&approved.rows.approval_instance.at(-1).status==='approved');
 out.approvalBefore=write('approval-before.json',approved);
 state=await U.executeLocalMeasurementAction('reconcile',state,{type:'ack',value:true},owner,selection);assert.equal(state.measurementConfirmations.reconcile?.confirmed,true,state.error);
 save('before-final-world-replace-fault');state=await U.executeLocalMeasurementAction('reconcile',state,{id:randomUUID(),at:current.at},owner,selection,{faultBeforeTable:'before_world_replace'});
 yes('selected final fault leaves entire actual world unchanged',state.error.includes('before_world_replace')&&same(before,U.inspectLocalPhysicalBirthUnit(prefix.controller)));
 yes('failed candidate never consumes independent issuer binding',S.readReconciliationSession(owner).approval.rows.approval_command_binding.at(-1).state==='active');
 state=await U.executeLocalMeasurementAction('reconcile',U.localPhysicalBirthView(state),{type:'ack',value:true},owner,selection);assert.equal(state.measurementConfirmations.reconcile?.confirmed,true,state.error);
 save('before-actual-lost-reconciliation');state=await U.executeLocalMeasurementAction('reconcile',state,{id:randomUUID(),at:current.at},owner,selection);assert.equal(state.error,'');assert.ok(state.pending?.key);
 const key=state.pending.key,committed=U.inspectLocalPhysicalBirthUnit(prefix.controller);out.pendingKey=key;
 yes('lost response commits exactly one next world but keeps old confirmed head',committed.worldRevision===5&&state.history.length===4&&state.aggregate.attempt.status==='unknown');
 state=U.localPhysicalBirthReducer(state,{type:'set',key:'mode',value:'notfound'});state=U.localPhysicalBirthReducer(U.localPhysicalBirthView(state),{type:'query'});yes('notfound retains original operation key',state.pending.key===key&&state.history.length===4);
 state=U.localPhysicalBirthReducer(state,{type:'set',key:'mode',value:'normal'});S.setReconciliationSessionCurrent(authority,{source:{readAllowed:false}});state=U.localPhysicalBirthReducer(U.localPhysicalBirthView(state),{type:'query'});yes('source read withdrawal hides current result and retains original key',state.pending.key===key&&!U.localPhysicalBirthView(state).aggregate);
 S.setReconciliationSessionCurrent(authority,{source:{readAllowed:true}});state=U.localPhysicalBirthReducer(U.localPhysicalBirthView(state),{type:'query'});yes('first restored query confirms same actual key once',!state.pending&&state.history.at(-1).key===key&&state.aggregate.attempt.status==='completed'&&state.history.length===5);
 const record=U.readLocalPhysicalBirthOriginal(state,key).record,h=U.readLocalBornHead(state,prefix.birthKey),binding=h.currentRawRows.approval_command_binding.find(b=>b.id===current.bindingId),use=h.currentRawRows.local_reconciliation_approval_use.find(u=>u.bindingId===binding.id);
 yes('actual binding2 and use match original committed receipt',binding.state==='consumed'&&binding.lifecycle_version==='2'&&use.key===key&&use.receiptId===record.packet.R.receipt.receiptId);
 yes('only actual two changed outcomes append; old five are immutable',h.currentRawRows.quality_measurement_attempt_piece_outcome.length===7&&record.rows.insert.quality_measurement_attempt_piece_outcome.length===2&&state.aggregate.outcomes.length===5);
 const facts=record.localRows.command_receipt_fact,subject=h.currentRawRows.business_subject.find(s=>s.subject_kind==='approval_command_binding'&&s.object_id===binding.id);
 yes('four receipt facts include actual binding CAS2 and original creation time',facts.length===4&&facts.some(f=>f.subject_id===subject.id&&f.committed_version==='2'&&f.target_created_at===binding.created_at)&&subject.row_version==='1');
 yes('source original active1 remains historical; Root mirror consumption does not rewrite issuer',S.readReconciliationSession(owner).approval.rows.approval_command_binding.at(-1).state==='active');
 yes('historical first outcome remains unknown while current attempt is completed',U.readLocalPhysicalBirthOriginal(state,prefix.outcomeKey).record.packet.R.result.nativeResult.nativeResponse.result.attempt.status==='unknown'&&state.aggregate.attempt.control.version==='4');
 yes('query restoration never reconsumes or adds world/history',same(committed,U.inspectLocalPhysicalBirthUnit(prefix.controller))&&state.history.length===5);
 const documents=record.packet.documents.map((d,i)=>({id:d.id,role:d.role,artifact:write('document-'+i+'.json',d)})),schemas=record.packet.schemaRecords.map((s,i)=>({id:s.id,artifact:write('schema-'+i+'.json',s)}));
 out.original=write('committed-record.json',{...record,packet:{...record.packet,documents, schemaRecords:schemas}});out.current=write('current-head.json',h);out.world=U.inspectLocalPhysicalBirthUnit(prefix.controller);out.actual={ownerWasPrivateAndNotImported:true,birthKey:prefix.birthKey,outcomeKey:prefix.outcomeKey,key,attemptId:state.aggregate.attempt.id,domainCommitted:true,sourceMirrorFormal161FK:false};out.passed=true;save('finished-actual-reconciliation-atomic-recovery');
}catch(error){out.passed=false;out.error={message:String(error),stack:error.stack};process.exitCode=1;save('failed-preserved-original-evidence');}
out.endPins=pins();out.sourceStable=same(out.startPins,out.endPins);write('result.json',out);console.log(JSON.stringify({passed:out.passed,checks:out.checks.length,sourceStable:out.sourceStable,error:out.error?.message}));

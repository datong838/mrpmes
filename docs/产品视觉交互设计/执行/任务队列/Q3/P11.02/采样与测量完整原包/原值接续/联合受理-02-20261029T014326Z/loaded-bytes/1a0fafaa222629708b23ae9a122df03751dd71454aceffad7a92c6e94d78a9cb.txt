import assert from'node:assert/strict';
import{randomUUID}from'node:crypto';
import{actualStartedPrefix}from'../../本地测量工作单元3/actualStartedTestPrefix.mjs';
import*as U from'../../本地测量工作单元3/physicalMeasurementUnit.mjs';
import*as O from'../../本地测量工作单元3/actualOutcomeOriginalRegistry.mjs';
import{physicalSources as S}from'../../来源/physicalSources.mjs';
import{addPhysicalMicros as plus}from'../../physicalClock.mjs';
// Fresh actual runtime only. No archived R, caller after-state, detached rows or
// previous-process owner are accepted. onProgress receives lightweight counts.
export async function actualUnknownOutcomePrefix({onProgress=()=>{}}={}){
 if(typeof onProgress!=='function')throw Error('onProgress must be function');
 const report=(stage,extra={})=>onProgress({stage,...extra});
 report('before-real-started-prefix');
 const P=await actualStartedPrefix();let state=P.state;const a=state.aggregate,t=a.attempt.startedAt;
 report('real-started-world3',{world:U.inspectLocalPhysicalBirthUnit(P.controller).worldRevision,history:state.history.length});
 const outcomeOriginals=O.createActualOutcomeRuntime(state,P.birthKey,P.startKey),{owner,authority}=outcomeOriginals;
 for(const[action,expectedVersion]of[['declare','0'],['check','1'],['activate','2']]){O.transitionActualOutcomeSchemas(owner,{key:'schema/'+action,action,expectedVersion});report('actual-outcome-schema-'+action);}
 const V=O.actualOutcomeBoundary.version,base={tenantId:a.tenantId,attemptId:a.attempt.id,executionKey:a.attempt.executionKey};
 O.setActualOutcomeCurrent(authority,{actorKey:'reporter',observedAt:plus(t,3000n)});
 const effects=['consumed','none','unknown','none','damaged'],pieceObservationIds=[];
 for(let i=0;i<a.attemptPieces.length;i++){
  const m=a.attemptPieces[i],unknownIdentity=i===1||i===2,body={schemaVersion:V+'/piece',...base,attemptPieceId:m.id,pieceId:m.pieceId,physicalEffect:effects[i],startedAt:t,finishedAt:i===2?null:plus(t,2000n+BigInt(i)),observedAt:plus(t,3000n),actualReporterId:S.actors.reporter.employeeId,operatorIdentityState:unknownIdentity?'unknown':'confirmed',actualOperatorId:unknownIdentity?null:S.actors.operator.employeeId,reason:'本地原件历史接合前缀：物理效果与检测身份独立，不从账号/责任人补人。'};
  const row=O.registerActualOutcomeOriginal(owner,{key:'piece/'+i,role:'piece',body,expectedSchemaVersion:'3'});pieceObservationIds.push(row.originalId);report('actual-piece-original',{index:i,effect:effects[i],identity:body.operatorIdentityState});
 }
 O.setActualOutcomeCurrent(authority,{observedAt:plus(t,4000n)});
 const reportKey='report/unknown-no-values',body={schemaVersion:V+'/report',...base,pieceObservationIds,measurementInputRevisionIds:[],rawValueAvailability:'not_received',measurementFailed:false,actualStateOperatorId:S.actors.reporter.employeeId,observedAt:plus(t,4000n),attemptPhysicalInterval:{basis:'explicit_whole_execution_observation',startedAt:t,finishedAt:plus(t,2500n)},reason:'未收到原值的独立主报告；完整五件事实已知/身份未知/物理未知并存，不冒测量成功或归约授权。'};
 O.registerActualOutcomeOriginal(owner,{key:reportKey,role:'report',body,expectedSchemaVersion:'3'});report('actual-report-registered',{measurementInputCount:0,rawValueAvailability:'not_received'});
 const frame=O.readActualOutcomeConsumerFrame(owner,reportKey);
 state=await U.executeLocalMeasurementAction('outcome',state,{type:'ack',value:true},owner,frame);assert.equal(state.measurementConfirmations.outcome?.confirmed,true,state.error);report('actual-first-outcome-confirmed');
 state=await U.executeLocalMeasurementAction('outcome',state,{id:randomUUID(),at:frame.context.observedAt},owner,frame);assert.equal(state.error,'');assert.equal(state.history.length,4);assert.equal(state.aggregate.attempt.status,'unknown');assert.equal(U.inspectLocalPhysicalBirthUnit(P.controller).worldRevision,4);
 const outcomeKey=state.history.at(-1).key;report('actual-unknown-world4',{world:4,history:4,outcomes:state.aggregate.outcomes.length});
 return{state,controller:P.controller,birthKey:P.birthKey,reserveKey:P.state.history[1].key,startKey:P.startKey,outcomeKey,outcomeOriginals,outcomeOwner:owner,outcomeAuthority:authority,reportKey,pieceObservationIds,preOutcomeSourceFrame:frame,boundary:{ordinaryFrameIsPreOutcomeStale:true,freshActualRuntime:true,historyReadOnlyReconcileFollowup:true,reconciliationWriteGranted:false,approvalIssued:false,global:false,sql:false}};
}

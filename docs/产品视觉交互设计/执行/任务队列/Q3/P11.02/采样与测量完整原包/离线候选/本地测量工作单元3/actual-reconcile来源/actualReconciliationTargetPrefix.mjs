import {actualUnknownOutcomePrefix} from '../../独立测量事务角色复核/actual-reconcile历史原件接合/actualUnknownOutcomePrefix.mjs';
import {createActualReconciliationRegistry,actualReconciliationBoundary as Boundary} from './actualReconciliationOriginalRegistry.mjs';
import {physicalSources as S} from '../../来源/physicalSources.mjs';
import {addPhysicalMicros as plus} from '../../physicalClock.mjs';
/** Executes a NEW actual birth/reserve/start/first-outcome private world.
 * Never accepts archived state or a caller owner. Returned handles exist only
 * in this process. Approval is deliberately absent until its real issuer runs.
 */
export async function actualReconciliationTargetPrefix({verifyApprovalUse,onProgress=()=>{}}){
 if(typeof verifyApprovalUse!=='function'||typeof onProgress!=='function')throw Error('explicit trusted plan verifier and progress callback required');
 const prefix=await actualUnknownOutcomePrefix({onProgress}),root=prefix.state,a=root.aggregate,t=a.attempt.startedAt;
 const factory=createActualReconciliationRegistry({verifyApprovalUse}),runtime=factory.create(root,prefix.birthKey,prefix.outcomeKey,{outcomeOwner:prefix.outcomeOwner,reportKey:prefix.reportKey}),{owner,authority}=runtime;
 for(const[action,expectedVersion]of[['declare','0'],['check','1'],['activate','2']]){factory.transitionSchemas(owner,{key:'schema/'+action,action,expectedVersion});onProgress({stage:'reconciliation-schema-'+action});}
 factory.setCurrent(authority,{observedAt:plus(t,5000n)});
 const pieceEvidenceIds=[],evidenceKeys=[];
 for(const m of a.attemptPieces){const o=a.outcomes.find(o=>o.attemptPieceId===m.id);if(o.physicalEffect!=='unknown'&&o.operatorIdentityState==='confirmed')continue;const physicalUnknown=o.physicalEffect==='unknown',key='reconcile-piece/'+m.id,body={schemaVersion:Boundary.version+'/piece',tenantId:a.tenantId,attemptId:a.attempt.id,originalExecutionKey:a.attempt.executionKey,originalPieceInputRevisionId:o.originInputRevisionId,evidenceObservedAt:plus(t,5000n),actualEvidenceReporterId:S.actors.reporter.employeeId,facts:{attemptPieceId:m.id,pieceId:m.pieceId,previousOutcome:{id:o.id,revisionNo:o.revisionNo},physicalEffect:physicalUnknown?'none':o.physicalEffect,startedAt:o.startedAt,finishedAt:physicalUnknown?plus(t,2100n):o.finishedAt,observedAt:physicalUnknown?plus(t,3000n):o.observedAt,actors:{actualReporterId:o.actualReporterId,actualOperatorId:S.actors.operator.employeeId,operatorIdentityState:'confirmed'}},basis:'independent_original_execution_observation',reason:'具名LOCAL独立观察与身份确认，保留同一原物理执行。'};const result=factory.registerOriginal(owner,{key,role:'piece',expectedSchemaVersion:'3',body});pieceEvidenceIds.push(result.originalId);evidenceKeys.push(key);onProgress({stage:'reconciliation-independent-piece',index:pieceEvidenceIds.length,previousEffect:o.physicalEffect,previousIdentity:o.operatorIdentityState});}
 const reportKey='reconcile-report/independent',original=prefix.preOutcomeSourceFrame.source.resolved.reportOriginal,body={schemaVersion:Boundary.version+'/report',tenantId:a.tenantId,attemptId:a.attempt.id,originalExecutionKey:a.attempt.executionKey,originalReportInputRevisionId:original.id,pieceEvidenceIds,actualStateOperatorId:S.actors.reporter.employeeId,observedAt:plus(t,5000n),measurementFailed:original.body.measurementFailed,reason:'真实首报unknown后独立逐件归约报告；本报告本身不授批准。'};
 factory.registerOriginal(owner,{key:reportKey,role:'report',expectedSchemaVersion:'3',body});onProgress({stage:'reconciliation-report-registered',changedPieceCount:pieceEvidenceIds.length});
 const target=factory.projectTarget(owner,reportKey,{expiresAt:plus(t,60000000n)});onProgress({stage:'reconciliation-real-branded-target',currentMembers:target.members.length,dependencies:target.dependencies.length});
 return {root,state:root,controller:prefix.controller,birthKey:prefix.birthKey,startKey:prefix.startKey,outcomeKey:prefix.outcomeKey,prefix,factory,owner,authority,target,reportKey,evidenceKeys,pieceEvidenceIds,runtime,boundary:{freshActualRuntime:true,archivedOwnerImported:false,approvalIssued:false,domainReconciliationCommitted:false,global:false,sql:false}};
}

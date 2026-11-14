import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as S from './结果集接续读核/具名LOCAL提交来源/submitMaterialSource.mjs';
export async function runJointScenario({prefix,Root,outputDirectory}){
  const retained=prefix.submitMaterialPackage;assert.equal(retained?.ready,true);
  assert.ok(!retained.epochRecovery,'do not duplicate actual material epoch recovery');
  const before=Root.inspectLocalPhysicalBirthUnit(prefix.controller);
  const oldCurrent=retained.purposes.current,oldHistory=retained.purposes.history;
  const oldCurrentFrame=retained.currentFrame,oldHistoryFrame=retained.historyFrame;
  const request={preparedFrame:retained.preparedFrame,businessDate:retained.preparedFrame.nativeRequest.businessDate,
    inspectedAt:retained.preparedFrame.body.normalizedPayload.inspectedAt};
  const phases=[];retained.epochRecovery={status:'started',phases};
  phases.push(S.setSubmitMaterialAccess(retained.control,{readAllowed:true,issueAllowed:false}));
  assert.throws(()=>S.readInitialSubmitMaterial(retained.source,oldCurrent.token,request));
  assert.throws(()=>S.readSubmitMaterialHistory(retained.source,oldHistory.token));
  assert.throws(()=>S.issueSubmitMaterialPurpose(retained.control,{identityOriginalId:retained.policyOriginal.body.preparerIdentityOriginalId,purpose:'current_initial_submission_material',validUntil:retained.policyOriginal.body.validUntil}));
  const historicalOnly=S.issueSubmitMaterialPurpose(retained.control,{identityOriginalId:retained.policyOriginal.body.readerIdentityOriginalId,purpose:'read_submission_material',validUntil:retained.policyOriginal.body.validUntil});
  const whileIssueWithdrawn=S.readSubmitMaterialHistory(retained.source,historicalOnly.token);
  S.verifySubmitMaterialHistory(retained.source,historicalOnly.token,whileIssueWithdrawn);
  assert.deepEqual(whileIssueWithdrawn.inspectionMaterial,oldHistoryFrame.inspectionMaterial);
  assert.deepEqual(whileIssueWithdrawn.schemaRecords,oldHistoryFrame.schemaRecords);
  phases.push(S.setSubmitMaterialAccess(retained.control,{readAllowed:false,issueAllowed:false}));
  assert.throws(()=>S.readSubmitMaterialHistory(retained.source,historicalOnly.token));
  assert.throws(()=>S.verifySubmitMaterialHistory(retained.source,historicalOnly.token,whileIssueWithdrawn));
  phases.push(S.setSubmitMaterialAccess(retained.control,{readAllowed:true,issueAllowed:true}));
  assert.throws(()=>S.readInitialSubmitMaterial(retained.source,oldCurrent.token,request));
  assert.throws(()=>S.readSubmitMaterialHistory(retained.source,oldHistory.token));
  assert.throws(()=>S.readSubmitMaterialHistory(retained.source,historicalOnly.token));
  const current=S.issueSubmitMaterialPurpose(retained.control,{identityOriginalId:retained.policyOriginal.body.preparerIdentityOriginalId,purpose:'current_initial_submission_material',validUntil:retained.policyOriginal.body.validUntil});
  const history=S.issueSubmitMaterialPurpose(retained.control,{identityOriginalId:retained.policyOriginal.body.readerIdentityOriginalId,purpose:'read_submission_material',validUntil:retained.policyOriginal.body.validUntil});
  const fresh=S.readInitialSubmitMaterial(retained.source,current.token,request);S.verifyInitialSubmitMaterial(retained.source,current.token,fresh);
  const freshHistory=S.readSubmitMaterialHistory(retained.source,history.token);S.verifySubmitMaterialHistory(retained.source,history.token,freshHistory);
  assert.throws(()=>S.verifyInitialSubmitMaterial(retained.source,current.token,oldCurrentFrame));
  assert.throws(()=>S.verifySubmitMaterialHistory(retained.source,history.token,oldHistoryFrame));
  for(const key of ['policy','policyReview','selectionPolicy','calendar','inspectionMaterial','initialNamespaceHistory','schemaRecords','schemaHistory'])assert.deepEqual(fresh[key],oldCurrentFrame[key]);
  assert.deepEqual(phases.map(p=>p.epoch),[1,2,3]);
  const after=Root.inspectLocalPhysicalBirthUnit(prefix.controller);assert.deepEqual(after,before);
  retained.purposeHistory??=[];retained.purposeHistory.push({current:oldCurrent,history:oldHistory,historicalOnly});
  retained.purposes={current,history};retained.currentFrame=fresh;retained.historyFrame=freshHistory;
  retained.epochRecovery.status='complete';retained.epochRecovery.epoch=3;
  const file='submit-material-actual-epoch-recovery.json';
  fs.writeFileSync(new URL(file,outputDirectory),JSON.stringify({
    scope:'actual LOCAL material current/read withdrawal, explicit reissue and immutable material preservation; no execution permission or quality transaction',
    phases,oldGrantIds:{current:oldCurrent.grant.id,history:oldHistory.grant.id},historicalOnlyGrant:historicalOnly.grant,
    newGrants:{current:current.grant,history:history.grant},fresh,freshHistory,
    historicalReadDuringIssueWithdrawal:true,oldTokensRevived:false,oldFramesRebound:false,
    physicalBefore:before,physicalAfter:after,normalizedInputCreated:false,resultSetSubmitted:false
  },null,2)+'\n');
  return {file,epoch:3,historicalReadDuringIssueWithdrawal:true,oldTokensRevived:false,
    materialSchemas:9,normalizedInputCreated:false,resultSetSubmitted:false};
}

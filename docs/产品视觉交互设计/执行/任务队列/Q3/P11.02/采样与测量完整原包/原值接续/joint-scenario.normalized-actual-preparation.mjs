import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as N from './结果集接续读核/u22规范输入具名LOCAL提案/normalizedInputRegistry.mjs';
import proposal from './结果集接续读核/u22规范输入具名LOCAL提案/proposal-and-source-deltas.json' with {type:'json'};
export async function runJointScenario({prefix,Root,outputDirectory}){
  const retained=prefix.normalizedInputPreparation;
  assert.ok(retained?.schemaReady,'actual Schema lifecycle must finish before preparing');
  const before=Root.inspectLocalPhysicalBirthUnit(prefix.controller);
  const view=prefix.resultDraftPreview.controller.read();
  assert.equal(view.readable,true);assert.equal(view.role,'inspector');
  assert.equal(view.compiled?.draftComplete,true);assert.equal(view.compiled.sourceCurrent,true);
  const nativeRequest={schemaVersion:proposal.exactProtocolAnchors.nativeSchemaVersion,idempotencyKey:'LOCAL-NORMALIZED-PROPOSAL-01',businessDate:view.compiled.business.businessDate,reason:view.compiled.business.reason,payload:view.compiled.payload};
  const request={key:nativeRequest.idempotencyKey,nativeRequest,profileCode:proposal.exactProtocolAnchors.profileCode,wireVersion:proposal.exactProtocolAnchors.wireVersion,commandCode:proposal.exactProtocolAnchors.commandCode};
  const token=N.prepareNormalizedInput(retained.registry,request);
  retained.prepared=token;retained.nativeRequest=nativeRequest;
  const frame=N.validatePreparedNormalizedInput(retained.registry,token);N.verifyPreparedNormalizedInput(retained.registry,frame);
  const readFrame=N.readPreparedNormalizedInput(retained.registry,token);N.verifyPreparedNormalizedInput(retained.registry,readFrame);
  assert.equal(N.prepareNormalizedInput(retained.registry,request),token);
  assert.throws(()=>N.prepareNormalizedInput(retained.registry,{...request,nativeRequest:{...nativeRequest,reason:nativeRequest.reason+' 同键改稿反例'}}));
  assert.throws(()=>N.readPreparedNormalizedInput(retained.registry,structuredClone(token)));
  assert.throws(()=>N.verifyPreparedNormalizedInput(retained.registry,structuredClone(frame)));
  assert.deepEqual(frame.body.normalizedPayload,view.compiled.payload);
  assert.equal(frame.noInputIdentityYet,true);assert.equal(frame.noSubmissionReceiptYet,true);
  assert.equal(frame.boundary.normalizedInputCreated,false);assert.equal(frame.boundary.inspectionSubmitAllowed,false);
  const after=Root.inspectLocalPhysicalBirthUnit(prefix.controller);assert.deepEqual(after,before);
  retained.preparedFrame=frame;
  const file='normalized-input-actual-private-preparation.json';
  fs.writeFileSync(new URL(file,outputDirectory),JSON.stringify({
    scope:'actual registered LOCAL Schema and genuine current D preparation; stable private prepared token is retained only in this process, not a published input',
    frame,readFrame,sourceRevision:view.sourceRevision,physicalBefore:before,physicalAfter:after,
    sameKeySameBodySameToken:true,sameKeyDifferentBodyRejected:true,clonedTokenRejected:true,clonedFrameRejected:true,
    schemaRegistered:true,normalizedInputCreated:false,submissionReceiptCreated:false,resultSetSubmitted:false,
    preparedTokenSerializableAsProof:false,wholePackageComplete:false
  },null,2)+'\n');
  return {file,schemaRegistered:true,preparedDataOnly:true,sameKeySameBodySameToken:true,
    sameKeyDifferentBodyRejected:true,normalizedInputCreated:false,resultSetSubmitted:false};
}

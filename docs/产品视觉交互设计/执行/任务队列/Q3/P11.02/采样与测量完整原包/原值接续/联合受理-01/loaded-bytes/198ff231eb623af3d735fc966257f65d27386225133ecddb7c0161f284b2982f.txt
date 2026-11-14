import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as ActualRoot from '../离线候选/本地测量工作单元3/physicalMeasurementUnit.mjs';
import * as R from './receivedMeasurementOriginals.v2.mjs';
import * as D from './resultDeclarationSource.mjs';
import * as M from './方法与人员来源/measurementMethodSource.mjs';
import * as Fixed from './fixedMethodOriginalBridge.mjs';
import * as N from './结果集接续读核/u22规范输入具名LOCAL提案/normalizedInputRegistry.mjs';
import * as S from './结果集接续读核/具名LOCAL提交来源/submitMaterialSource.mjs';
import {encodeBirthJSON,deepFreeze} from '../离线候选/本地出生内容/physicalBirthCodec.mjs';
const must=(ok,message)=>{if(!ok)throw Error(message);},copy=x=>structuredClone(x);
const same=(a,b)=>encodeBirthJSON(a).canonicalText===encodeBirthJSON(b).canonicalText;
const issuedCycles=new WeakMap();
export function captureQualifiedResultSourceCycle(prefix,issuance){
  const proof=issuedCycles.get(issuance);
  must(proof?.prefix===prefix,'actual same-prefix new reader-cycle issuance required');
  return proof.captured;
}
function factFields(value,missing=false){
  const v=copy(value);delete v.clientObservationKey;delete v.sampleNo;
  if(!missing){delete v.valueOrigin;if(v.physicalOrigin)v.physicalOrigin.attemptCoverageIds.sort();}
  else if(v.unmeasuredOrigins)v.unmeasuredOrigins.sort((a,b)=>a.sampleUseId.localeCompare(b.sampleUseId));
  return v;
}
// Trusted bootstrap of the existing run04/16 tuple only. There is no public
// arbitrary owner/authority or caller-verifier construction API.
export function runJointScenario({prefix,Root,outputDirectory}){
  must(Root===ActualRoot,'exact retained Root module required');
  must(prefix.submitMaterialPackage?.epochRecovery?.status==='complete','finish actual material epoch recovery');
  const previous=prefix.initialQualifiedResultSources;
  must(previous?.frame,'complete the first actual qualified source read before an explicit next cycle');
  must(prefix.submitMaterialPackage.purposes.current.grant.id!==previous.frame.material.grant.id,
    'explicit newly issued actual material purpose required; do not duplicate a reader for the same credential');
  // Keep the old reader and its WeakMap. The new reader below binds only the
  // explicitly renewed S credential; no old frame is rebound or revived.
  prefix.initialQualifiedResultSourceHistory??=[];

  const before=Root.inspectLocalPhysicalBirthUnit(prefix.controller),pkg=prefix.submitMaterialPackage;
  const reception=prefix.retainedFixedMethodReception,decl=prefix.resultDeclarationSource,norm=prefix.normalizedInputPreparation;
  const owner=reception.receiver.owner,authority=reception.receiver.authority;
  const materialSource=pkg.source,registry=norm.registry,preparedToken=pkg.preparedToken;
  let currentToken=pkg.purposes.current.token,historyToken=pkg.purposes.history.token;
  let methodReader=reception.method.issue('receiver','read_original'),localEpoch=0;
  const initialMethodContext=M.readMeasurementReceiverContext(methodReader,'read_original');
  M.verifyMeasurementReceiverContext(methodReader,initialMethodContext);
  const baseController=prefix.resultDraftPreviewHistory[0],view=baseController.read();
  const prepared=N.validatePreparedNormalizedInput(registry,preparedToken);
  must(view.readable&&view.compiled?.sourceCurrent===true&&same(view.compiled.payload,prepared.body.normalizedPayload),'actual compiled source references must match exact live prepared data');
  const selectedMissingIds=copy(view.compiled.actualMissingSourceIds);
  must(selectedMissingIds.length===2&&new Set(selectedMissingIds).size===2,'exact two explicitly selected missing originals required');
  const initialDirectory=prefix.resultCandidateBridge.read();prefix.resultCandidateBridge.verify(initialDirectory);
  const keys=initialDirectory.originalPackets.map(p=>p.key),frames=new WeakMap();
  const boundary=deepFreeze({trustedRetainedTupleOnly:true,genericOwnerAuthorityCouplingProven:false,
    completeThisR2Namespace:true,allExternalCandidatesComplete:false,
    methodAdmissionPurpose:'read_original',newMeasurementIssuePermission:false,
    full161MethodSource:false,enterpriseIAM:false,sourceGuardAndBodyAdoptionComplete:false,
    publicationPermissionGranted:false,qualityCASVerified:false,normalizedInputCreated:false,resultSetSubmitted:false});
  function fence(){const c=R.inspectReceivedMeasurementRuntime(authority);
    must(!c.pending&&c.schemaState==='active_local'&&new Set(keys).size===keys.length&&
      c.inputCount===keys.length&&c.receiptCount===keys.length&&c.sourceKeyCount===keys.length,'actual R2 namespace changed/unconfirmed; refresh candidate directory explicitly');return c;}
  function read(){
    const start=fence(),p=N.validatePreparedNormalizedInput(registry,preparedToken);
    const material=S.readInitialSubmitMaterial(materialSource,currentToken,{preparedFrame:p,
      businessDate:p.nativeRequest.businessDate,inspectedAt:p.body.normalizedPayload.inspectedAt});
    const packets=keys.map(key=>{const packet=R.readReceivedMeasurementByKey(owner,key);
      must(packet.status==='completed'&&packet.key===key&&packet.receipt.key===key&&packet.original.receiptId===packet.receipt.receiptId,
        'actual confirmed R2 original/receipt required');
      const e=encodeBirthJSON(packet.original.body);must(e.canonicalText===packet.original.bodyBytes&&e.digest===packet.original.bodyDigest&&packet.receipt.inputDigest===e.digest,'complete raw original bytes/digest mismatch');return packet;});
    const context=M.readMeasurementReceiverContext(methodReader,'read_original');
    must(context.tenantId===material.tenantId&&context.siteId===material.siteId&&context.grant.body.policyOriginalId===initialMethodContext.grant.body.policyOriginalId,'same bound current method read policy required');
    const measured=[];
    for(const value of p.body.normalizedPayload.measurements){
      must(value.valueOrigin.kind==='received_input','actual received source required');
      const packet=packets.find(x=>x.original.id===value.valueOrigin.inputRevisionId);
      must(packet?.original.body.items.some(i=>i.recordKey===value.valueOrigin.recordKey),'selected item absent from complete R2 directory');
      const item=R.readReceivedMeasurementItem(owner,value.valueOrigin.inputRevisionId,value.valueOrigin.recordKey);
      must(same(factFields(item.measurement),factFields(value)),'submitted measurement facts differ from exact received item');
      const physical=material.physical,fact=physical.facts.find(f=>f.attemptPieceId===value.physicalOrigin.attemptPieceId);
      must(fact?.physicalSourceEligible&&fact.pieceOutcomeId===value.physicalOrigin.pieceOutcomeId,'current exact eligible physical parent required');
      const request={methodRevisionId:physical.methodRevisionId,characteristicRevisionId:fact.coverage[0].requirement.characteristicRevisionId,
        actualMeasurerId:value.actualMeasurerId,measuredAt:value.measuredAt,valueKind:value.valueKind,purpose:'read_original'};
      if(value.valueKind==='numeric'){request.numericDomain=Object.hasOwn(value,'numericValue')?'nonnegative':'signed';request.numericValue=Object.hasOwn(value,'numericValue')?value.numericValue:value.signedNumericValue;}
      for(const name of ['instrumentId','calibrationRevisionId','uomId'])if(Object.hasOwn(value,name))request[name]=value[name];
      const admission=M.readMeasurementMethodAdmission(methodReader,request);
      const binding=Fixed.bindFixedMethodOriginal(reception.reader,methodReader,admission),parent=binding.physicalParent;
      must(parent.birthCommandKey===physical.birthCommandKey&&parent.collectionId===physical.collectionId&&parent.inspectionId===physical.inspectionId&&parent.attemptId===physical.attemptId&&parent.worldRevision===physical.worldRevision,'fixed-method actual parent differs from this material source');
      measured.push({clientObservationKey:value.clientObservationKey,item,admission,fixedBinding:binding,inputOriginal:packet.original,receipt:packet.receipt});
    }
    const directory=D.readResultDeclarationDirectory(decl.readers.read_result_declarations),missing=[];
    for(const value of p.body.normalizedPayload.missingItems){
      const matches=selectedMissingIds.map(id=>directory.missingOriginals.find(d=>d.id===id)).filter(d=>d&&same(factFields(d.body.item,true),factFields(value,true)));
      must(matches.length===1,'missing fact must match one explicitly selected actual D original, not an inferred latest/unknown');
      const original=D.readMissingResultOriginal(decl.readers.read_result_declarations,matches[0].id);
      const document=original.original;
      const person=directory.identities.find(d=>d.id===document.body.declaredByIdentityId);
      must(person?.body.employeeId===value.actualResponsibleEmployeeId&&document.body.roleOriginalId===value.responsibleRoleId&&
        document.body.policyOriginalId===directory.policy.id&&directory.policy.body.missingAssignments.some(a=>a.identityId===person.id&&a.roleId===value.responsibleRoleId)&&
        person.body.validFrom<=value.attemptedAt&&value.attemptedAt<person.body.validUntil,'actual declared employee/role/policy assignment/time required');
      missing.push({clientObservationKey:value.clientObservationKey,original});
    }
    must(new Set(missing.map(x=>x.original.original.id)).size===selectedMissingIds.length,'all two explicitly selected missing originals must be used');
    const frame=deepFreeze({version:'LOCAL.QLT02.initial-qualified-result-sources.1',prepared:p,material,
      methodReadContext:context,allR2OriginalPackets:packets,selectedReceived:measured,selectedMissing:missing,
      selectedMissingOriginalIds:selectedMissingIds,counts:start,
      checks:{exactPreparedFactsAgainstReceived:true,methodValidityAtMeasuredAtReadVerified:true,
        fixedKnownMethodAndSOPParentVerified:true,explicitMissingResponsibilityOriginalsVerified:true},boundary});
    frames.set(frame,{epoch:localEpoch,methodReader,currentToken,historyToken});verify(frame);return frame;
  }
  function verify(frame){const proof=frames.get(frame);must(proof&&proof.epoch===localEpoch&&proof.methodReader===methodReader&&proof.currentToken===currentToken,'original same-reader current source frame required');
    S.verifyInitialSubmitMaterial(materialSource,currentToken,frame.material);N.verifyPreparedNormalizedInput(registry,frame.prepared);
    M.verifyMeasurementReceiverContext(methodReader,frame.methodReadContext);
    for(const x of frame.selectedReceived){R.verifyReceivedMeasurementItem(owner,x.item);M.verifyMeasurementMethodAdmission(methodReader,x.admission);Fixed.verifyFixedMethodOriginalBinding(reception.reader,methodReader,x.fixedBinding);}
    for(const x of frame.selectedMissing)D.verifyMissingResultOriginal(decl.readers.read_result_declarations,x.original);
    must(same(fence(),frame.counts),'R2 complete directory changed after qualified source read');return frame;
  }
  const reader=Object.freeze({read,verify,boundary});
  const attempt={reader,methodReader,methodGrant:initialMethodContext.grant,selectedMissingIds,status:'reading'};
  prefix.initialQualifiedResultSourceCycleAttempts??=[];
  prefix.initialQualifiedResultSourceCycleAttempts.push(attempt);
  const frame=read();assert.throws(()=>verify(structuredClone(frame)));
  assert.equal(frame.selectedReceived.length,3);assert.equal(frame.selectedMissing.length,2);
  assert.equal(frame.allR2OriginalPackets.length,3);assert.equal(frame.allR2OriginalPackets.reduce((n,p)=>n+p.original.body.items.length,0),9);
  const after=Root.inspectLocalPhysicalBirthUnit(prefix.controller);assert.deepEqual(after,before);
  attempt.frame=frame;attempt.status='complete';
  const file='initial-result-qualified-source-cycle-'+frame.material.grant.id+'.json';
  fs.writeFileSync(new URL(file,outputDirectory),JSON.stringify({scope:'actual current R2/M/fixed-source/D/N/S consumer read for this retained tuple; no publication permission or quality CAS',frame,physicalBefore:before,physicalAfter:after,
    normalizedInputCreated:false,resultSetSubmitted:false,wholePackageComplete:false},null,2)+'\n');
  const issuance=Object.freeze({file,explicitNewCredentialCycle:true,previousMaterialGrantId:previous.frame.material.grant.id,currentMaterialGrantId:frame.material.grant.id,receivedSelected:3,missingSelected:2,actualR2Inputs:3,actualR2Items:9,
    methodPurpose:'read_original',publicationPermissionGranted:false,normalizedInputCreated:false,resultSetSubmitted:false});
  issuedCycles.set(issuance,{prefix,captured:Object.freeze({reader,frame})});
  prefix.initialQualifiedResultSourceHistory.push(previous);
  prefix.initialQualifiedResultSources=attempt;
  return issuance;
}

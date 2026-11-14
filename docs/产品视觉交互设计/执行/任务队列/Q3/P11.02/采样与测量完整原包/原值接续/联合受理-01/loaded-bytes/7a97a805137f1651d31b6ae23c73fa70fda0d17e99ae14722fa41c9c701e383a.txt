import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as F from './resultFoundationReader.mjs';
import * as P from './measurementPhysicalReader.v3.mjs';
import * as D from './resultDeclarationSource.mjs';
import * as N from './结果集接续读核/u22规范输入具名LOCAL提案/normalizedInputRegistry.mjs';
export async function runJointScenario({prefix,Root,outputDirectory}){
  assert.ok(!prefix.resultPhysicalFenceProbe,'do not duplicate this physical fence probe');
  const before=Root.inspectLocalPhysicalBirthUnit(prefix.controller);
  const original=Root.localPhysicalBirthView(prefix.state),decl=prefix.resultDeclarationSource,norm=prefix.normalizedInputPreparation;
  assert.equal(original.rawReadable,true);assert.equal(original.executeAllowed,true);assert.equal(original.mode,'normal');assert.equal(original.pending,null);
  const oldFoundation=F.readResultFoundation(prefix.resultFoundation.reader);
  const oldInspector=D.readResultDeclarationContext(decl.readers.inspect_result_draft,'inspect_result_draft');
  N.validatePreparedNormalizedInput(norm.registry,norm.prepared);
  const probe={status:'before-close',originalGeneration:original.generation,originalExecuteAllowed:original.executeAllowed,originalEnd:original.end,originalMode:original.mode,inspectionObserverCalled:false,resultCommitAttempted:false};
  prefix.resultPhysicalFenceProbe=probe; // retain recovery state before any gate mutation
  prefix.state=Root.localPhysicalBirthReducer(original,{type:'set',key:'executeAllowed',value:false});
  probe.status='closed-not-yet-verified';probe.closedGeneration=prefix.state.generation;
  assert.equal(prefix.state.executeAllowed,false);assert.equal(prefix.state.generation,original.generation+1);
  const closedHead=Root.readLocalBornHead(prefix.state,prefix.birthKey);Root.verifyLocalBornHead(prefix.state,closedHead);
  probe.closedHead=closedHead;probe.status='closed-verified';
  assert.throws(()=>F.verifyResultFoundation(prefix.resultFoundation.reader,oldFoundation));
  assert.throws(()=>D.verifyResultDeclarationContext(decl.readers.inspect_result_draft,oldInspector));
  assert.throws(()=>N.validatePreparedNormalizedInput(norm.registry,norm.prepared));
  const freshFoundation=F.readResultFoundation(prefix.resultFoundation.reader);F.verifyResultFoundation(prefix.resultFoundation.reader,freshFoundation);
  const freshPhysical=P.readMeasurementPhysicalContext(decl.physicalReader);P.verifyMeasurementPhysicalContext(decl.physicalReader,freshPhysical);
  const freshInspector=D.readResultDeclarationContext(decl.readers.inspect_result_draft,'inspect_result_draft');
  N.renewNormalizedRegistryInspectorSource(norm.control,{reader:decl.readers.inspect_result_draft,context:freshInspector});
  const closedPrepared=N.validatePreparedNormalizedInput(norm.registry,norm.prepared);
  assert.equal(closedPrepared.noInputIdentityYet,true);
  Root.verifyLocalBornHead(prefix.state,closedHead);
  const current=Root.localPhysicalBirthView(prefix.state);
  assert.equal(current.generation,probe.closedGeneration);assert.equal(current.executeAllowed,false);
  assert.equal(current.mode,probe.originalMode);assert.equal(current.end,probe.originalEnd);assert.equal(current.pending,null);
  assert.deepEqual(Root.inspectLocalPhysicalBirthUnit(prefix.controller),before);
  // Explicit success-only restoration. There is no result commit or observer
  // call in this probe. Any exception above leaves the retained fence closed.
  prefix.state=Root.localPhysicalBirthReducer(current,{type:'set',key:'executeAllowed',value:probe.originalExecuteAllowed});
  assert.equal(prefix.state.generation,probe.closedGeneration+1);assert.equal(prefix.state.executeAllowed,true);
  assert.throws(()=>Root.verifyLocalBornHead(prefix.state,closedHead));
  assert.throws(()=>F.verifyResultFoundation(prefix.resultFoundation.reader,oldFoundation));
  const restoredInspector=D.readResultDeclarationContext(decl.readers.inspect_result_draft,'inspect_result_draft');
  N.renewNormalizedRegistryInspectorSource(norm.control,{reader:decl.readers.inspect_result_draft,context:restoredInspector});
  const restoredPrepared=N.validatePreparedNormalizedInput(norm.registry,norm.prepared);
  const restoredFoundation=F.readResultFoundation(prefix.resultFoundation.reader);F.verifyResultFoundation(prefix.resultFoundation.reader,restoredFoundation);
  prefix.resultFoundation.frame=restoredFoundation;norm.preparedFrame=restoredPrepared;
  const after=Root.inspectLocalPhysicalBirthUnit(prefix.controller);assert.deepEqual(after,before);
  assert.deepEqual(restoredPrepared.body,closedPrepared.body);
  assert.deepEqual(restoredFoundation.planOriginal,oldFoundation.planOriginal);
  probe.status='restored-success';probe.restoredGeneration=prefix.state.generation;
  const file='result-physical-fence-actual-probe.json';
  fs.writeFileSync(new URL(file,outputDirectory),JSON.stringify({
    scope:'actual same Root official executeAllowed fence and source-frame refresh; no physical action, result transaction, concurrent in-flight test or observer invocation',
    before,after,original:{generation:original.generation,executeAllowed:original.executeAllowed,end:original.end,mode:original.mode},
    closed:{generation:probe.closedGeneration,executeAllowed:false,worldRevision:closedHead.worldRevision},
    restored:{generation:probe.restoredGeneration,executeAllowed:prefix.state.executeAllowed,end:prefix.state.end,mode:prefix.state.mode},
    oldFoundationRejected:true,oldDInspectorRejected:true,oldNContextRejectedBeforeExplicitRenew:true,
    explicitFreshFAndPRead:true,explicitNInspectorRenewAfterCloseAndRestore:true,
    closedPrepared,restoredPrepared,qualityTransactionCommitted:false,inspectionObserverCalled:false,
    globalLockProven:false,concurrentPhysicalWriteActuallyAttempted:false,normalizedInputCreated:false,resultSetSubmitted:false
  },null,2)+'\n');
  return {file,status:probe.status,originalGeneration:probe.originalGeneration,closedGeneration:probe.closedGeneration,
    restoredGeneration:probe.restoredGeneration,worldRevision:after.worldRevision,inspectionObserverCalled:false,
    normalizedInputCreated:false,resultSetSubmitted:false};
}

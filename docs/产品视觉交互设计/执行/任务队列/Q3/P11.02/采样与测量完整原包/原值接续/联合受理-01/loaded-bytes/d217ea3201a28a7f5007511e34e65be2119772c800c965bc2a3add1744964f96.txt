import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as ActualRoot from '../离线候选/本地测量工作单元3/physicalMeasurementUnit.mjs';
import * as Cycle from './initialResultSourceCycleCoordinator.mjs';

export async function runJointScenario({prefix,Root,outputDirectory}){
  assert.equal(Root,ActualRoot);
  assert.equal(prefix.initialResultPublication?.ready,true,'complete the actual publication metadata first');
  assert.ok(!prefix.initialResultClosedSources?.complete,'retain the completed actual closed source cycle');
  const before=Root.inspectLocalPhysicalBirthUnit(prefix.controller);
  const stage=prefix.initialResultClosedSources??={status:'starting'};
  // The coordinator itself retains the genuine lease BEFORE the gate mutation.
  // If an earlier close-time read failed, resume exactly that retained lease.
  stage.lease??=prefix.initialResultSourceCycle?.lease??Cycle.closeInitialResultSourceCycle(prefix);
  stage.status='renewing';
  const sourceReady=await Cycle.renewClosedInitialResultSources(prefix,stage.lease,outputDirectory);
  stage.sourceReady=sourceReady;stage.status='ready-not-yet-archived';
  Cycle.verifyClosedInitialResultSources(prefix,stage.lease,sourceReady);
  const view=Root.localPhysicalBirthView(prefix.state),after=Root.inspectLocalPhysicalBirthUnit(prefix.controller);
  assert.equal(view.executeAllowed,false);assert.deepEqual(after,before);
  const leaseObservation=Cycle.verifyInitialResultSourceCycle(prefix,stage.lease);
  const file='initial-result-closed-source-cycle.json';
  fs.writeFileSync(new URL(file,outputDirectory),JSON.stringify({
    scope:'actual same retained Root closed gate, explicit fresh N/S/A credentials and new qualified reader cycle; preparation only',
    qualifiedFrame:sourceReady.qualified.frame,publicationAdmission:sourceReady.admission,
    publicationSchemaBundle:sourceReady.bundle,leaseObservation,
    physicalBefore:before,physicalAfter:after,physicalObservation:{generation:view.generation,
      executeAllowed:view.executeAllowed,mode:view.mode,end:view.end},
    physicalGateHeldForFutureUniqueQualityWriter:true,physicalObserverCalled:false,
    qualityWorldCreated:false,nativeInvoked:false,normalizedInputCreated:false,resultSetSubmitted:false,
    archiveCanRestoreSourceReady:false,wholePackageComplete:false
  },null,2)+'\n');
  stage.complete=true;stage.status='ready';
  return {file,status:stage.status,closedGeneration:view.generation,physicalGateHeld:true,
    oldSourceFramesReused:false,newQualifiedReaderCycle:true,
    qualityWorldCreated:false,nativeInvoked:false,normalizedInputCreated:false,resultSetSubmitted:false};
}

import fs from 'node:fs';
import * as R from './receivedMeasurementOriginals.v2.mjs';
export async function runJointScenario({prefix,Root,outputDirectory}){
  const retained=prefix.retainedFixedMethodReception;
  if(!retained)throw Error('真实保活受理子会话不可达');
  const observation={scope:'readonly live counts; not a browser interaction result',
    physical:Root.inspectLocalPhysicalBirthUnit(prefix.controller),
    originalReception:R.inspectReceivedMeasurementRuntime(retained.receiver.authority),
    actualOwnerRetained:true,ownerRestoredFromJSON:false,wholePackageComplete:false};
  const file='live-reception-observation-'+Date.now()+'.json';
  fs.writeFileSync(new URL(file,outputDirectory),JSON.stringify(observation,null,2)+'\n');
  return{observationFile:file,...observation};
}

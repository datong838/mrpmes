import fs from 'node:fs';
import * as R from './receivedMeasurementOriginals.v2.mjs';
export async function runJointScenario({prefix,outputDirectory}){
  const retained=prefix.retainedFixedMethodReception;
  if(!retained)throw Error('原受理子owner不可达');
  const schemas=R.readReceivedMeasurementSchemas(retained.receiver.owner);
  const file='fixed-method-receiver-04-actual-schema-originals.json';
  fs.writeFileSync(new URL(file,outputDirectory),JSON.stringify({scope:'actual retained fixed-method run04 receiver schemas; current read with original lifecycle history',schemas,serializedOwnerRestored:false,wholePackageComplete:false},null,2)+'\n');
  return {file,version:schemas.version,state:schemas.state,roles:schemas.declarations.length,history:schemas.history.length,serializedOwnerRestored:false};
}

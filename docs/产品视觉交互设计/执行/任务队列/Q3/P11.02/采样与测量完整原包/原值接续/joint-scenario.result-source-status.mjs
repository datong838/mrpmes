import fs from 'node:fs';
import * as D from './resultDeclarationSource.mjs';
import * as R from './receivedMeasurementOriginals.v2.mjs';
export async function runJointScenario({prefix,Root,outputDirectory}){
  const source=prefix.resultDeclarationSource;if(!source?.ready)throw Error('原声明来源不可达');
  const directory=D.readResultDeclarationDirectory(source.readers.read_result_declarations);
  const physical=Root.inspectLocalPhysicalBirthUnit(prefix.controller),raw=R.inspectReceivedMeasurementRuntime(prefix.retainedFixedMethodReception.receiver.authority);
  const file='live-result-declaration-status-'+Date.now()+'.json';
  fs.writeFileSync(new URL(file,outputDirectory),JSON.stringify({scope:'readonly actual source directory; not browser response delivery evidence',directory,currentPurposeGrants:source.grants,physical,raw,ownerRestored:false,wholePackageComplete:false},null,2)+'\n');
  return{file,missingCount:directory.missingOriginals.length,missing:directory.missingOriginals.map(x=>({id:x.id,key:x.receipt.key,receiptId:x.receipt.id,bodyDigest:x.bodyDigest,origins:x.body.item.unmeasuredOrigins.length})),physicalWorldRevision:physical.worldRevision,raw,ownerRestored:false,resultSetSubmitted:false,wholePackageComplete:false};
}

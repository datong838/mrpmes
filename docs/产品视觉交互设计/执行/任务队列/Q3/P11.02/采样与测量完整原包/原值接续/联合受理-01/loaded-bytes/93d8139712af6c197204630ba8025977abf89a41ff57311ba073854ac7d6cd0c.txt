import fs from 'node:fs';
import assert from 'node:assert/strict';
export async function runJointScenario({prefix,Root,outputDirectory}){
  assert.ok(prefix.normalizedDraftGateway,'original actual normalized gateway required');
  const before=Root.inspectLocalPhysicalBirthUnit(prefix.controller);
  const view=prefix.normalizedDraftGateway.read(),prepared=view.normalizedPreparation?.prepared??null;
  const after=Root.inspectLocalPhysicalBirthUnit(prefix.controller);assert.deepEqual(after,before);
  const file='normalized-browser-preparation-actual-observation.json';
  fs.writeFileSync(new URL(file,outputDirectory),JSON.stringify({
    scope:'readonly current real gateway after actual browser preparation request and attempted reload; browser UI recovery must be verified separately',
    readable:view.readable,role:view.role,normalizedPreparation:view.normalizedPreparation,
    sourceRevision:view.sourceRevision,physicalBefore:before,physicalAfter:after,
    browserSubmittedKeyMatches:prepared?.key==='LOCAL-NORMALIZED-PREPARE-bd282448-71d3-4ce6-974b-3b73deec80ef',
    normalizedInputCreated:false,resultSetSubmitted:false,browserRecoveryClaimed:false
  },null,2)+'\n');
  return {file,preparedKey:prepared?.key??null,preparedDataOnly:prepared?.preparedDataOnly===true,
    sourceCurrent:prepared?.sourceCurrent??false,compiledBasisMatches:prepared?.compiledBasisMatches??false,
    normalizedInputCreated:false,resultSetSubmitted:false,browserRecoveryClaimed:false};
}

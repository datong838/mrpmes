import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as F from './resultFoundationReader.mjs';
export async function runJointScenario({prefix,Root,outputDirectory}){
  assert.ok(prefix.resultFoundation);
  const {reader}=prefix.resultFoundation;
  const before=Root.inspectLocalPhysicalBirthUnit(prefix.controller);
  const old=F.readResultFoundation(reader),original=Root.localPhysicalBirthView(prefix.state);
  assert.equal(original.end,'desktop');
  let restricted,restored;
  try{
    prefix.state=Root.localPhysicalBirthReducer(original,{type:'set',key:'end',value:'management'});
    restricted=Root.localPhysicalBirthView(prefix.state);
    assert.equal(restricted.end,'management');
    assert.equal(restricted.rawReadable,false);
    assert.equal(Object.hasOwn(restricted,'source'),false);
    assert.throws(()=>F.readResultFoundation(reader));
    assert.throws(()=>F.verifyResultFoundation(reader,old));
  }finally{
    const current=Root.localPhysicalBirthView(prefix.state);
    prefix.state=Root.localPhysicalBirthReducer(current,{type:'set',key:'end',value:original.end});
    restored=Root.localPhysicalBirthView(prefix.state);
  }
  assert.equal(restored.end,'desktop');assert.equal(restored.rawReadable,true);
  assert.throws(()=>F.verifyResultFoundation(reader,old));
  const fresh=F.readResultFoundation(reader);F.verifyResultFoundation(reader,fresh);
  assert.deepEqual(fresh.planOriginal,old.planOriginal);
  assert.deepEqual(fresh.handlingOriginal,old.handlingOriginal);
  assert.deepEqual(fresh.currentInspection,old.currentInspection);
  assert.deepEqual(fresh.uses,old.uses);
  const after=Root.inspectLocalPhysicalBirthUnit(prefix.controller);assert.deepEqual(after,before);
  prefix.resultFoundation.frame=fresh;
  const file='result-foundation-actual-end-recovery.json';
  fs.writeFileSync(new URL(file,outputDirectory),JSON.stringify({
    scope:'actual management-summary endpoint refuses full raw foundation; explicit desktop restore needs fresh frame; no Root source/IAM policy revocation exercised',
    restricted:{end:restricted.end,rawReadable:restricted.rawReadable,sourceExposed:Object.hasOwn(restricted,'source')},
    restored:{end:restored.end,rawReadable:restored.rawReadable},
    fresh,physicalBefore:before,physicalAfter:after,
    oldFrameRevived:false,newBusinessOwnerCreated:false,resultSetSubmitted:false
  },null,2)+'\n');
  return {file,rawEndRestricted:true,oldFrameRevived:false,restoredFreshRead:true,
    physicalWorldRevision:after.worldRevision,resultSetSubmitted:false};
}

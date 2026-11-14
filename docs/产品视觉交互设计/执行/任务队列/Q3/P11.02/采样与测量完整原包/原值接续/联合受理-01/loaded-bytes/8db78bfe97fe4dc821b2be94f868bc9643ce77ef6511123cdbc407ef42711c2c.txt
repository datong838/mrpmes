import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as F from './resultFoundationReader.mjs';
export async function runJointScenario({prefix,Root,outputDirectory}){
  assert.ok(!prefix.resultFoundation,'do not duplicate foundation reader');
  const before=Root.inspectLocalPhysicalBirthUnit(prefix.controller);
  const reader=F.createResultFoundationReader(prefix.state,prefix.birthKey);
  const frame=F.readResultFoundation(reader);
  F.verifyResultFoundation(reader,frame);
  assert.throws(()=>F.verifyResultFoundation(reader,structuredClone(frame)));
  assert.throws(()=>F.readResultFoundation(Object.freeze(Object.create(null))));
  assert.throws(()=>F.createResultFoundationReader({owner:{}},prefix.birthKey));
  assert.throws(()=>F.createResultFoundationReader(prefix.state,'not-the-real-born-key'));
  assert.equal(frame.sources.length,2);assert.equal(frame.requirements.length,2);
  assert.equal(frame.pieces.length,5);assert.equal(frame.uses.length,7);
  assert.deepEqual(frame.sources.map(s=>s.required),[false,true]);
  assert.deepEqual(frame.sources.map(s=>s.sampleSize),[2,5]);
  assert.equal(frame.handlingOriginal.body.handling.parameters.retestResultSelection,'approved_explicit_selection');
  assert.equal(frame.boundary.resultHistoryComplete,false);
  assert.equal(frame.boundary.initialSelectionApprovalExemptionIssued,false);
  const after=Root.inspectLocalPhysicalBirthUnit(prefix.controller);
  assert.deepEqual(after,before);
  prefix.resultFoundation={reader,frame};
  const file='result-foundation-actual-read.json';
  fs.writeFileSync(new URL(file,outputDirectory),JSON.stringify({
    scope:'official actual current Root read of exact plan/handling and complete born source/use sets; no result history or submit grant',
    checks:16,frame,physicalBefore:before,physicalAfter:after,
    archiveRestored:false,newBusinessOwnerCreated:false,resultSetSubmitted:false
  },null,2)+'\n');
  return {file,checks:16,sources:2,pieces:5,uses:7,
    resultHistoryComplete:false,initialSelectionApprovalExemptionIssued:false,
    resultSetSubmitted:false};
}

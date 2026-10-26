import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { initialRemainderState, remainderReducer } from '../../../交互原型/src/domains/productionRemainder/remainderModel.js';
import { readRecoveryHandoff } from '../../../交互原型/src/shared/recoveryTaskRead.js';
import { initialRecoveryPlanning, recoveryPlanningCommand as run } from '../../../交互原型/src/shared/recoveryPlanningModel.js';
const approval = JSON.parse(readFileSync(new URL('../../../交互原型/src/shared/recoveryPlanningApproval.json', import.meta.url)));
function start() {
  let s = initialRemainderState();
  for (const e of [{type:'select',id:'reopen'},{type:'read'},{type:'ack',value:true},{type:'submit'}]) s = remainderReducer(s,e);
  const handoff = readRecoveryHandoff(s.cases.reopen);
  assert.equal(handoff.ok,true);
  return initialRecoveryPlanning(handoff.value);
}
async function ready() { const s = await run(await run(start(),'freeze'),'simulate'); assert.equal(s.error,''); s.role='executor'; return s; }
test('the actual handoff still releases once, with one capacity transition and two exact consumption components',async()=>{
  const s=await run(await ready(),'release',approval);
  assert.equal(s.error,'');assert.equal(s.current.capacity.used,'5');assert.equal(s.current.capacity.expectedVersion,'2');
  assert.deepEqual(s.release.consumptions.map(c=>[c.quantity,c.capacity_version_before,c.capacity_version_after]),[['3','1','2'],['2','1','2']]);
  assert.equal(s.handoff.oldBalance.closed_qty,'20');assert.equal(s.handoff.oldBalance.remaining_qty,'30');
  assert(s.release.assignments.every(a=>a.execution===null));
});
for(const [name,mutate] of [
  ['approval identity',a=>{a.id='OTHER-APPROVAL';}],
  ['independent reviewer',a=>{a.reviewer='方衡 · 排程执行岗';}],
  ['approval intent digest',a=>{a.intentDigest='0'.repeat(64);}],
  ['approval dependency digest',a=>{a.dependencyDigest='0'.repeat(64);}],
])test('changed '+name+' cannot become the fixed independent original',async()=>{
  const a=structuredClone(approval);mutate(a);const r=await run(await ready(),'release',a);
  assert(r.error);assert.equal(r.release,null);assert.equal(r.current.capacity.used,'0');
});
for(const [name,mutate] of [
  ['pending original key',s=>{s.unknown.idempotencyKey='OTHER';}],
  ['pending frozen input',s=>{s.unknown.input.payload.candidateAssignmentIds=['OTHER'];}],
  ['writer original key',s=>{s.history.at(-1).idempotencyKey='OTHER';}],
])test('changed '+name+' cannot resolve an unknown receipt',async()=>{
  let s=await run(await ready(),'releaseUnknown',approval);assert(s.unknown);mutate(s);const r=await run(s,'query');
  assert(r.error);assert(r.unknown);assert.equal(r.current.capacity.used,'5');assert.equal(r.current.capacity.expectedVersion,'2');
});
test('expired captured sources do not create a new ready freeze',async()=>{
  const s=start();s.clock='2026-10-26T04:01:00Z';const r=await run(s,'freeze');assert(r.error);assert.equal(r.freeze,null);
});
test('missing actual writer assignments cannot be marked as read',async()=>{
  const s=await run(await ready(),'release',approval);s.role='reader';delete s.release.assignments;
  const r=await run(s,'readAssignments');assert(r.error);assert.equal(r.assignmentsRead,false);
});

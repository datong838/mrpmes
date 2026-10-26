import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { initialRemainderState, remainderReducer } from '../src/domains/productionRemainder/remainderModel.js';
import { readRecoveryHandoff } from '../src/shared/recoveryTaskRead.js';
import { initialRecoveryPlanning, recoveryPlanningCommand as run, releaseBusiness } from '../src/shared/recoveryPlanningModel.js';
const approval = JSON.parse(readFileSync(new URL('../src/shared/recoveryPlanningApproval.json', import.meta.url)));
function start() {
  let r = initialRemainderState();
  for (const e of [{type:'select',id:'reopen'},{type:'read'},{type:'ack',value:true},{type:'submit'}]) r=remainderReducer(r,e);
  return initialRecoveryPlanning(readRecoveryHandoff(r.cases.reopen).value);
}
async function simulated() { return run(await run(start(),'freeze'),'simulate'); }
test('real recovery input produces one snapshot, two same-line candidates and one aggregate capacity update', async () => {
  let s = start(); const original = structuredClone(s.handoff);
  s = await run(s,'freeze'); assert.equal(s.error,'');
  assert.equal(s.current.capacity.used,'0');
  assert.equal(s.freeze.inputReopen.reopen_line_id, original.line.id);
  assert.equal(s.freeze.inputReopen.capacity_id, original.capacity.id);
  assert.deepEqual(s.freeze.sources.lineage.predicate.lines,[original.priorIntent.id,original.line.id]);
  assert.equal(s.freeze.sources.classification.ordinaryAvailable,'0');
  assert.equal(s.freeze.inputTask.id,s.freeze.inputReopen.input_task_id);assert.equal(s.freeze.inputTask.remaining_qty,'0');
  assert.equal(s.freeze.inputResources.length,3);assert.equal(s.freeze.inputCapabilities[0].input_resource_id,s.freeze.inputResources[0].id);
  s = await run(s,'simulate'); assert.equal(s.error,'');
  assert.deepEqual(s.simulation.candidates.map(x=>x.planned_qty),['3','2']);
  assert.ok(s.simulation.candidates.every(x=>x.input_reopen_id===s.freeze.inputReopen.id && x.reopen_line_id===original.line.id));
  assert.equal(s.current.capacity.used,'0');
  s.role='executor'; s=await run(s,'release',approval); assert.equal(s.error,'');
  assert.equal(s.current.capacity.used,'5'); assert.equal(s.current.capacity.expectedVersion,'2');
  assert.deepEqual(s.release.consumptions.map(c=>[c.quantity,c.capacity_version_before,c.capacity_version_after]),[['3','1','2'],['2','1','2']]);
  assert.deepEqual(s.handoff,original); assert.equal(s.release.materialStockPreserved,'100');
  assert.deepEqual(s.release.assignments.map(a=>a.material.quantity),['6','4']);
  assert.equal(s.release.result.bookingCount,6); assert.equal(s.release.result.assignmentCount,2);
  s.role='reader'; s=await run(s,'readAssignments'); assert.equal(s.error,''); assert.equal(s.assignmentsRead,true);
  assert.ok(s.release.assignments.every(a=>a.execution===null));
  const rejected=await run({...s,role:'executor'},'release',approval);
  assert.ok(rejected.error); assert.deepEqual(rejected.current.capacity,s.current.capacity); assert.equal(rejected.history.length,3);
});
test('source changes, expiry, wrong roles, modified input/candidate and borrowed or altered approval never release', async () => {
  const changes = [
    s=>s.current.sourceVersion='2', s=>s.current.predicatesVersion='2', s=>s.current.resourceVersion='2',
    s=>s.current.capacity.expectedVersion='2', s=>s.current.eligible=false, s=>s.current.access=false,
    s=>s.form.reason='a new reason', s=>s.form.businessDate='2026-10-27', s=>s.form.commitmentMode='allow_conditional',
    s=>s.clock='2026-10-26T04:01:00Z', s=>s.clock='2026-10-26T03:12:00Z',
    s=>s.simulation.candidates[0].planned_qty='4', s=>s.simulation.candidates[1].reopen_line_id='OTHER',
    s=>s.freeze.sources.resources[0].currentState='occupied',s=>s.freeze.inputReopen.quantity='9',s=>s.freeze.inputReopen.capacity_id='OTHER',
  ];
  for(const mutate of changes){let s=await simulated();s.role='executor';mutate(s);const r=await run(s,'release',approval);assert.ok(r.error);assert.equal(r.release,null);assert.equal(r.current.capacity.used,'0');}
  let s=await simulated(); s.role='executor';
  assert.ok((await run(s,'release',null)).error);
  const bad=structuredClone(approval);bad.intent.reason='different';assert.ok((await run(s,'release',bad)).error);
  for(const [k,v]of Object.entries({id:'OTHER',reviewer:'方衡 · 排程执行岗',intentDigest:'0'.repeat(64),dependencyDigest:'0'.repeat(64)})){
    const a=structuredClone(approval);a[k]=v;assert.ok((await run(s,'release',a)).error);
  }
  assert.ok((await run({...s,role:'reader'},'release',approval)).error);
  const changed=await run({...s,form:{...s.form,reason:'changed'}},'freeze');assert.ok(changed.error);assert.deepEqual(changed.freeze,s.freeze);
  const expired=start();expired.clock='2026-10-26T04:01:00Z';assert.equal((await run(expired,'freeze')).freeze,null);
  const noTask=await simulated();noTask.role='executor';delete noTask.freeze.inputTask;assert.ok((await run(noTask,'release',approval)).error);
});
test('unknown after local apply resolves only the same frozen receipt without another consumption', async()=>{
  let s=await simulated();s.role='executor';s=await run(s,'releaseUnknown',approval);assert.equal(s.error,'');
  assert.equal(s.current.capacity.used,'5');assert.ok(s.unknown);const key=s.unknown.idempotencyKey;
  const denied=await run(s,'release',approval);assert.ok(denied.error);assert.equal(denied.unknown.idempotencyKey,key);
  for(const mutate of [x=>x.unknown.idempotencyKey='OTHER',x=>x.unknown.input.payload.candidateAssignmentIds=['OTHER'],x=>x.history.at(-1).idempotencyKey='OTHER']){
    const x=structuredClone(s);mutate(x);const r=await run(x,'query');assert.ok(r.error);assert.ok(r.unknown);
  }
  const before=structuredClone(s.release);s.role='reader';s=await run(s,'query');assert.equal(s.error,'');assert.equal(s.unknown,null);
  assert.deepEqual(s.release,before);assert.equal(s.history.filter(e=>e.command==='schedule.release').length,1);assert.equal(s.current.capacity.expectedVersion,'2');
  const missing=structuredClone(s);delete missing.release.assignments;const bad=await run(missing,'readAssignments');assert.ok(bad.error);assert.equal(bad.assignmentsRead,false);
});
test('frozen original receipt read survives later current capacity version and never rewrites current facts',async()=>{
  let s=await simulated();s.role='executor';s=await run(s,'releaseUnknown',approval);
  s.current.capacity.expectedVersion='3';s.clock='2026-10-26T04:01:00Z';s.role='reader';
  const r=await run(s,'query');assert.equal(r.error,'');assert.equal(r.unknown,null);assert.equal(r.current.capacity.expectedVersion,'3');
  assert.equal(r.history.at(-1).postReadProjection.capacity.expectedVersion,'2');assert.equal(r.release.consumptions[0].capacity_version_after,'2');
});
test('primary R remains exactly current selected field sets, local details stay outside R',async()=>{
  let s=await simulated();s.role='executor';s=await run(s,'release',approval);
  const research=JSON.parse(readFileSync(new URL('../../执行/独立复核/恢复意图到新排程衔接/准确动作表与模型读取定位.json',import.meta.url)));
  for(const event of s.history){const shape=research.entries.find(x=>x.command===event.command).resultPrimaryShape;
    const fields=event.command==='schedule.freezeInputs'&&event.result.state==='ready'?shape.fields.filter(x=>x!=='failureCode'):shape.fields;
    assert.deepEqual(Object.keys(event.result).sort(),fields.slice().sort());
    for(const required of shape.required)assert.ok(required in event.result);
  }
  assert.equal('assignments' in s.release.result,false);
  assert.deepEqual(releaseBusiness({...s,release:null}),s.release.business);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {initialRemainderState,remainderReducer} from '../src/domains/productionRemainder/remainderModel.js';
import {readRecoveryHandoff} from '../src/shared/recoveryTaskRead.js';
import {initialRecoveryPlanning,recoveryPlanningCommand,digest} from '../src/shared/recoveryPlanningModel.js';
import {initialRecoveryExecution,recoveryExecutionCommand as run} from '../src/shared/recoveryExecutionModel.js';
import {currentRecoveryIntent} from '../src/shared/recoveryIntentCurrent.js';
const approval=JSON.parse(readFileSync(new URL('../src/shared/recoveryPlanningApproval.json',import.meta.url)));
async function ready(){let r=initialRemainderState();for(const e of [{type:'select',id:'reopen'},{type:'read'},{type:'ack',value:true},{type:'submit'}])r=remainderReducer(r,e);
 let p=initialRecoveryPlanning(readRecoveryHandoff(r.cases.reopen).value);p=await recoveryPlanningCommand(p,'freeze');p=await recoveryPlanningCommand(p,'simulate');p.role='executor';p=await recoveryPlanningCommand(p,'release',approval);p.role='reader';p=await recoveryPlanningCommand(p,'readAssignments');p.onsite=await initialRecoveryExecution(p);return p;}
test('actual first3 start creates three correctly joined occupied facts, keeps original release and second2 untouched',async()=>{
 const p=await ready(),original=structuredClone(p.release),history=structuredClone(p.history),r=await run(p,'start');assert.equal(r.onsite.error,'');
 const e=r.onsite.events[0],x=e.postReadProjection;assert.equal(e.result.createdHoldCount,3);assert.equal(Object.keys(r.onsite.executions).length,1);
 assert.deepEqual(r.release,original);assert.deepEqual(r.history,history);assert.equal(r.current.capacity.used,'5');
 assert.equal(r.onsite.executions[p.release.assignments[1].id],undefined);assert.equal(x.execution.actualEmployeeId,'DEMO-EMPLOYEE-LIN');assert.notEqual(x.execution.recordingActorId,x.execution.actualEmployeeId);
 assert.ok(r.onsite.states.every(s=>s.state==='occupied'&&s.version==='10'&&s.constraintsEpoch==='21'));
 for(const s of r.onsite.states){const h=x.holds.find(h=>h.resourceId===s.resourceId),o=x.observations.find(o=>o.resourceId===s.resourceId);assert.equal(o.holdId,h.id);assert.equal(s.holds[0],h.id);assert.equal(s.observationId,o.id);}
 assert.equal(x.reportCreated,false);assert.equal(x.materialMovementCreated,false);assert.equal(x.wagesCreated,false);
 const shape=JSON.parse(readFileSync(new URL('../../执行/独立复核/恢复意图到新排程衔接/准确动作表与模型读取定位.json',import.meta.url))).entries.find(x=>x.command==='production.startExecution');
 assert.deepEqual(Object.keys(e.input.payload).sort(),shape.payloadShape.required.slice().sort());assert.deepEqual(Object.keys(e.result).sort(),shape.resultPrimaryShape.fields.slice().sort());
 const again=await run(r,'start');assert.ok(again.onsite.error);assert.equal(again.onsite.events.length,1);
});
test('state array order is not a resource identity mapping',async()=>{
 const p=await ready();p.onsite.states.reverse();p.onsite.sourceArchive.states.reverse();p.onsite.sourceDigest=await digest(p.onsite.sourceArchive);const r=await run(p,'start');assert.equal(r.onsite.error,'');
 const x=r.onsite.events[0].postReadProjection;for(const o of x.observations)assert.equal(x.holds.find(h=>h.id===o.holdId).resourceId,o.resourceId);
});
test('an equivalent explicit timezone is the same actual occurrence, not a different fact',async()=>{
 const p=await ready();p.onsite.form.startedAt='2026-10-27T08:00:00+08:00';const r=await run(p,'start');assert.equal(r.onsite.error,'');assert.equal(r.onsite.events.length,1);
});
test('original recovery history0 and actual current consumption5 remain separate when returning',async()=>{
 const p=await ready(),original=structuredClone(p.handoff.line),line={...original,capacityId:p.handoff.capacity.id};
 assert.equal(currentRecoveryIntent(line,p.handoff,p).used,'5');assert.equal(p.handoff.line.used,'0');
 const unknown={...p,unknown:{command:'schedule.release'}};assert.equal(currentRecoveryIntent(line,p.handoff,unknown).used,null);
 const denied=structuredClone(p);denied.current.access=false;assert.equal(currentRecoveryIntent(line,p.handoff,denied).used,null);
 const missing=structuredClone(p);missing.current.capacity=null;assert.equal(currentRecoveryIntent(line,p.handoff,missing).used,null);
 assert.equal(currentRecoveryIntent({...line,id:'OTHER'},p.handoff,p).used,'0');assert.deepEqual(p.handoff.line,original);
});
test('wrong person, missing scope, stale/future/occupied state, qualification gaps and wrong current booking all reject',async()=>{
 const changes=[p=>p.onsite.form.actualEmployeeId='DEMO-USER-SHOP-RECORDER',p=>p.onsite.form.initialAssignmentResourceIds.pop(),p=>p.onsite.form.startedAt='2026-10-27T00:06:00Z',p=>p.onsite.states[0].observedAt='2026-10-26T03:05:00Z',
  p=>p.onsite.states[0].state='unknown',p=>p.onsite.states[0].holds=['OTHER-HOLD'],p=>p.onsite.sources.employment.validTo='2026-10-27T00:01:00Z',p=>p.onsite.sources.resourceQualifications[1].qualified=false,p=>p.onsite.sources.customer.eligible=false,p=>p.onsite.sources.material.stock='1',p=>p.onsite.sources.policy.freshnessSeconds=999999,
  p=>p.onsite.sources.bookingSet.items[0].assignmentId='OTHER',p=>p.onsite.sources.bookingSet.items[0]=structuredClone(p.onsite.sources.bookingSet.items[1]),p=>p.onsite.sources.bookingSet.items[0].startsAt='2026-10-27T02:00:00Z',p=>p.onsite.sources.bookingSet.items[0].state='cancelled',p=>p.onsite.sources.bookingSet.items[0].version='2',p=>p.onsite.sources.resourceHeaders[0].onShift=false,p=>p.onsite.sources.resourceHeaders[0].mode='shared_quantity',p=>p.onsite.sources.resourceHeaders[2].employee_id='OTHER'];
 for(const mutate of changes){const p=await ready();mutate(p);const r=await run(p,'start');assert.ok(r.onsite.error);assert.equal(r.onsite.events.length,0);assert.deepEqual(r.release,p.release);}
});
test('second2 does not inherit first3 current proof or get started by the same task',async()=>{
 const p=await ready();p.onsite.selected=p.release.assignments[1].id;assert.ok((await run(p,'start')).onsite.error);
 const r=await run(await ready(),'start');r.onsite.selected=r.release.assignments[1].id;const denied=await run(r,'start');assert.ok(denied.onsite.error);assert.equal(Object.keys(denied.onsite.executions).length,1);
});
test('unknown original receipt reads after occupied/time changes without a second start; corruption preserves unknown',async()=>{
 let p=await run(await ready(),'startUnknown');assert.equal(p.onsite.error,'');assert.ok(p.onsite.unknown);const event=structuredClone(p.onsite.events[0]);
 p.onsite.clock='2026-10-28T01:00:00Z';p.onsite.role='reader';const r=await run(p,'query');assert.equal(r.onsite.error,'');assert.equal(r.onsite.unknown,null);assert.deepEqual(r.onsite.events[0],event);assert.equal(r.onsite.events.length,1);
 for(const mutate of [x=>x.onsite.unknown.key='OTHER',x=>x.onsite.events[0].input.payload.actualEmployeeId='OTHER',x=>x.onsite.events[0].result.phaseId='OTHER',x=>x.onsite.events[0].postReadProjection.holds=[]]){
  const x=structuredClone(p);mutate(x);const q=await run(x,'query');assert.ok(q.onsite.error);assert.ok(q.onsite.unknown);assert.equal(q.onsite.events.length,1);
 }
 const revoked=structuredClone(p);revoked.onsite.access=false;const denied=await run(revoked,'query');assert.ok(denied.onsite.error);assert.ok(denied.onsite.unknown);
});

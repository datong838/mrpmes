import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';
import{initialRemainderState,remainderReducer}from'../../../交互原型/src/domains/productionRemainder/remainderModel.js';
import{readRecoveryHandoff}from'../../../交互原型/src/shared/recoveryTaskRead.js';
import{initialRecoveryPlanning,recoveryPlanningCommand as run,digest}from'../../../交互原型/src/shared/recoveryPlanningModel.js';
import{initialRecoveryExecution,recoveryExecutionCommand as execute}from'../../../交互原型/src/shared/recoveryExecutionModel.js';
const approval=JSON.parse(readFileSync(new URL('../../../交互原型/src/shared/recoveryPlanningApproval.json',import.meta.url)));
async function initial(){let p=initialRemainderState();for(const e of[{type:'select',id:'reopen'},{type:'read'},{type:'ack',value:true},{type:'submit'}])p=remainderReducer(p,e);p=initialRecoveryPlanning(readRecoveryHandoff(p.cases.reopen).value);p=await run(await run(p,'freeze'),'simulate');p.role='executor';p=await run(p,'release',approval);p.role='reader';p=await run(p,'readAssignments');assert.equal(p.error,'');p.onsite=await initialRecoveryExecution(p);return p;}
async function archive(p){p.onsite.sourceArchive={assignmentId:p.onsite.selected,sources:structuredClone(p.onsite.sources),states:structuredClone(p.onsite.states)};p.onsite.sourceDigest=await digest(p.onsite.sourceArchive);}
test('first3 setup writes only its own execution, complete3 holds and current9to10 states; original release remains intact',async()=>{
 const p=await initial(),original=structuredClone(p.release),r=await execute(p,'start');assert.equal(r.onsite.error,'');assert.deepEqual(r.release,original);
 const e=r.onsite.events[0],a=p.release.assignments[0];assert.equal(e.result.assignmentId,a.id);assert.equal(e.result.createdHoldCount,3);assert.equal(e.postReadProjection.execution.phaseKind,'setup');assert.notEqual(e.postReadProjection.execution.recordingActorId,e.postReadProjection.execution.actualEmployeeId);
 assert(r.onsite.states.every(x=>x.version==='10'&&x.state==='occupied'));assert.equal(Object.keys(r.onsite.executions).length,1);assert.equal(r.onsite.executions[p.release.assignments[1].id],undefined);assert.equal(r.release.assignments[1].execution,null);
 assert.equal(e.postReadProjection.reportCreated,false);assert.equal(e.postReadProjection.materialMovementCreated,false);assert.equal(e.postReadProjection.wagesCreated,false);
 assert.deepEqual(Object.keys(e.result).sort(),['executionId','executionVersion','assignmentId','createdHoldCount','phaseId','customerEligibility'].sort());
});
test('same complete resource source reordered still binds each observation and current state to its own resource hold',async()=>{
 const p=await initial();p.onsite.states.reverse();await archive(p);const r=await execute(p,'start');assert.equal(r.onsite.error,'');const e=r.onsite.events[0];
 for(const o of e.postReadProjection.observations){const h=e.postReadProjection.holds.find(h=>h.id===o.holdId);assert.equal(o.resourceId,h.resourceId);}
 for(const x of e.postReadProjection.currentStates){const h=e.postReadProjection.holds.find(h=>h.id===x.holds[0]);assert.equal(x.resourceId,h.resourceId);}
});
for(const[name,mutate]of[
 ['same-count wrong assignment',p=>{p.onsite.sources.bookingSet.items[0].assignmentId='OTHER';}],
 ['duplicated current booking replacing required one',p=>{p.onsite.sources.bookingSet.items[0]=structuredClone(p.onsite.sources.bookingSet.items[1]);}],
 ['required booking outside actual setup interval',p=>{p.onsite.sources.bookingSet.items[0].startsAt='2026-10-27T02:00:00Z';}],
])test(name+' is not complete current permission for this setup',async()=>{
 const p=await initial();mutate(p);await archive(p);const r=await execute(p,'start');assert(r.onsite.error);assert.equal(r.onsite.events.length,0);assert.deepEqual(r.release,p.release);
});
test('unknown start queries frozen result after current state is occupied and source clock expires without restarting',async()=>{
 let p=await execute(await initial(),'startUnknown');assert(p.onsite.unknown);const count=p.onsite.events.length,original=structuredClone(p.onsite.events[0]);p.onsite.clock='2026-10-27T02:00:00Z';p.onsite.role='reader';p=await execute(p,'query');assert.equal(p.onsite.error,'');assert.equal(p.onsite.unknown,null);assert.equal(p.onsite.events.length,count);assert.deepEqual(p.onsite.events[0],original);assert(p.onsite.states.every(x=>x.state==='occupied'));
});
test('unknown key or receipt corruption remains unknown',async()=>{
 for(const mutate of[p=>{p.onsite.unknown.key='OTHER';},p=>{p.onsite.events[0].result.executionId='OTHER';},p=>{p.onsite.events[0].postReadProjection.holds[0].resourceId='OTHER';}]){const p=await execute(await initial(),'startUnknown');mutate(p);const r=await execute(p,'query');assert(r.onsite.error);assert(r.onsite.unknown);assert.equal(r.onsite.events.length,1);}
});
test('wrong actual person, incomplete first scope and stale freeze idle do not start',async()=>{
 for(const mutate of[p=>{p.onsite.form.actualEmployeeId=p.onsite.sources.actor.id;},p=>{p.onsite.form.initialAssignmentResourceIds.pop();},p=>{p.onsite.states[0].observedAt='2026-10-26T03:05:00Z';},p=>{p.onsite.states[0].holds=['OTHER-HOLD'];},p=>{p.onsite.sources.employment.qualified=false;}]){const p=await initial();mutate(p);const r=await execute(p,'start');assert(r.onsite.error);assert.equal(r.onsite.events.length,0);}
});

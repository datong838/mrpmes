import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';
import{initialRemainderState,remainderReducer}from'../../../交互原型/src/domains/productionRemainder/remainderModel.js';
import{readRecoveryHandoff}from'../../../交互原型/src/shared/recoveryTaskRead.js';
import{initialRecoveryPlanning,recoveryPlanningCommand as run}from'../../../交互原型/src/shared/recoveryPlanningModel.js';
import{initialRecoveryExecution,recoveryExecutionCommand as execute}from'../../../交互原型/src/shared/recoveryExecutionModel.js';
import{currentRecoveryIntent}from'../../../交互原型/src/shared/recoveryIntentCurrent.js';
const approval=JSON.parse(readFileSync(new URL('../../../交互原型/src/shared/recoveryPlanningApproval.json',import.meta.url)));
async function inputs(){let r=initialRemainderState();for(const e of[{type:'select',id:'reopen'},{type:'read'},{type:'ack',value:true},{type:'submit'}])r=remainderReducer(r,e);const c=r.cases.reopen,handoff=readRecoveryHandoff(c).value;let p=initialRecoveryPlanning(handoff);p=await run(await run(p,'freeze'),'simulate');p.role='executor';p=await run(p,'release',approval);p.role='reader';p=await run(p,'readAssignments');return{c,handoff,p};}
test('datetime-local representation of the exact same started instant remains matched to the independent evidence',async()=>{
 const {p}=await inputs();p.onsite=await initialRecoveryExecution(p);p.onsite.form.startedAt='2026-10-27T08:00:00+08:00';assert.equal(Date.parse(p.onsite.form.startedAt),Date.parse(p.onsite.sources.evidence.startedAt));const r=await execute(p,'start');assert.equal(r.onsite.error,'');assert.equal(r.onsite.events.length,1);
});
test('same-line current read shows used5 and leaves original writer history used0 intact',async()=>{
 const {c,handoff,p}=await inputs(),before=structuredClone(c);const v=currentRecoveryIntent(c.newIntents[0],handoff,p);assert.equal(v.used,'5');assert.equal(v.capacityVersion,'2');assert.equal(c.history[0].postReadProjection.newIntents[0].used,'0');assert.deepEqual(c,before);
});
test('current release unknown or read revocation never falls back to historical zero',async()=>{
 const {c,handoff,p}=await inputs();for(const x of[{...p,unknown:{command:'schedule.release'}},{...p,current:{...p.current,access:false}},{...p,current:{...p.current,capacity:{...p.current.capacity,id:'OTHER'}}}])assert.equal(currentRecoveryIntent(c.newIntents[0],handoff,x).used,null);
});
test('other producer line remains independent instead of taking the shared task current used quantity',async()=>{
 const {c,handoff,p}=await inputs();const prior=structuredClone(c.oldIntent),other={...c.newIntents[0],id:'OTHER-LINE'};assert.deepEqual(currentRecoveryIntent(prior,handoff,p),prior);assert.equal(currentRecoveryIntent(other,handoff,p).used,'0');
});

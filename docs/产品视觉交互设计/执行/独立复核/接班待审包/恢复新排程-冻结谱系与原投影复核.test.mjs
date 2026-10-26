import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {initialRemainderState,remainderReducer} from '../../../交互原型/src/domains/productionRemainder/remainderModel.js';
import {readRecoveryHandoff} from '../../../交互原型/src/shared/recoveryTaskRead.js';
import {initialRecoveryPlanning,recoveryPlanningCommand as run} from '../../../交互原型/src/shared/recoveryPlanningModel.js';
const approval=JSON.parse(readFileSync(new URL('../../../交互原型/src/shared/recoveryPlanningApproval.json',import.meta.url)));
function start(){let r=initialRemainderState();for(const e of [{type:'select',id:'reopen'},{type:'read'},{type:'ack',value:true},{type:'submit'}])r=remainderReducer(r,e);return initialRecoveryPlanning(readRecoveryHandoff(r.cases.reopen).value);}
async function frozen(){const s=await run(start(),'freeze');assert.equal(s.error,'');return s;}
async function simulated(){const s=await run(await frozen(),'simulate');assert.equal(s.error,'');s.role='executor';return s;}
for(const [name,mutate]of[
 ['ordinary remaining inflation',s=>{s.freeze.inputTask.remaining_qty='5';}],
 ['missing resource set',s=>{s.freeze.inputResources=[];}],
 ['changed resource identity',s=>{s.freeze.inputResources[0].resource_id='OTHER';}],
 ['missing primary capability',s=>{s.freeze.inputCapabilities=[];}],
 ['changed material availability',s=>{s.freeze.inputMaterial.available_qty='0';}],
 ['missing recovery input row',s=>{delete s.freeze.inputReopen;}],
 ['changed captured material source',s=>{s.freeze.sources.material.qualifiedUse='OTHER';}],
 ['changed historical consumption set',s=>{s.freeze.sources.lineage.priorIntent.consumptions=[];}],
])test(name+' cannot be treated as the original freeze',async()=>{
 const s=await frozen();mutate(s);const r=await run(s,'simulate');assert(r.error);assert.equal(r.simulation,null);assert.equal(r.current.capacity.used,'0');
});
for(const[name,mutate]of[
 ['different resource input bridge',s=>{s.simulation.candidates[0].resources[0].input_resource_id='OTHER';}],
 ['different material input bridge',s=>{s.simulation.candidates[1].material.input_material_id='OTHER';}],
 ['missing second resources',s=>{s.simulation.candidates[1].resources=[];}],
])test(name+' cannot borrow the fixed candidate approval',async()=>{
 const s=await simulated();mutate(s);const r=await run(s,'release',approval);assert(r.error);assert.equal(r.release,null);assert.equal(r.current.capacity.used,'0');
});
for(const[name,mutate]of[
 ['changed original result',s=>{s.history.at(-1).result.assignmentCount=3;}],
 ['changed actual assignment',s=>{s.release.assignments[0].quantity='4';}],
 ['changed consumption',s=>{s.release.consumptions[0].quantity='4';}],
 ['changed original capacity projection',s=>{s.history.at(-1).postReadProjection.capacity.used='4';}],
])test(name+' does not resolve an unknown receipt',async()=>{
 const s=await run(await simulated(),'releaseUnknown',approval);mutate(s);const r=await run(s,'query');assert(r.error);assert(r.unknown);assert.equal(r.history.length,3);
});
test('read the original result after expiry or new form input without another consumption',async()=>{
 let s=await run(await simulated(),'releaseUnknown',approval);const original=structuredClone(s.release);s.form.reason='later form text';s.clock='2026-10-26T04:01:00Z';s.current.resourceVersion='2';s.role='reader';
 s=await run(s,'query');assert.equal(s.error,'');assert.equal(s.unknown,null);assert.deepEqual(s.release,original);assert.equal(s.current.capacity.used,'5');assert.equal(s.history.length,3);
});
test('revoked original-result access preserves the pending original key',async()=>{
 const s=await run(await simulated(),'releaseUnknown',approval);s.current.access=false;const r=await run(s,'query');assert(r.error);assert(r.unknown);assert.equal(r.unknown.idempotencyKey,s.unknown.idempotencyKey);assert.equal(r.current.capacity.used,'5');
});

test('later current capacity and expiry do not alter an original receipt or block its authorised assignment read',async()=>{
 let s=await run(await simulated(),'releaseUnknown',approval);s.current.capacity.expectedVersion='3';s.current.capacity.used='4';s.clock='2026-10-26T04:01:00Z';s.role='reader';
 const current=structuredClone(s.current.capacity),original=structuredClone(s.release);
 s=await run(s,'query');assert.equal(s.error,'');assert.equal(s.unknown,null);assert.deepEqual(s.current.capacity,current);assert.deepEqual(s.release,original);
 assert.equal(s.history.at(-1).postReadProjection.capacity.expectedVersion,'2');assert(s.release.consumptions.every(c=>c.capacity_version_after==='2'));
 s=await run(s,'readAssignments');assert.equal(s.error,'');assert.equal(s.assignmentsRead,true);assert.deepEqual(s.current.capacity,current);assert.deepEqual(s.release,original);assert.equal(s.history.length,3);
});

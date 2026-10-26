import test from 'node:test';import assert from 'node:assert/strict';
import {createRequire}from'node:module';import path from'node:path';import {fileURLToPath}from'node:url';
const app=fileURLToPath(new URL('../../../交互原型/',import.meta.url)),req=createRequire(path.join(app,'package.json')),{build}=req('./node_modules/.pnpm/esbuild@0.25.12/node_modules/esbuild/lib/main.js');
const b=await build({entryPoints:[path.join(app,'src/domains/correctionRecovery/recoveryModel.js')],bundle:true,write:false,format:'cjs',platform:'node'}),mod={exports:{}};new Function('module','exports','require',b.outputFiles[0].text)(mod,mod.exports,req);const M=mod.exports,av=Object.keys(M.F.corrections)[0];
const approved=(group='correction')=>M.reducer({...M.initial(),target:av,group,hold:'edit'},{type:'SELECT',value:'approved'});
async function commit(s,unknown=false){s=M.reducer(s,{type:'ACK',value:true});return M.reducer(s,{type:'COMMIT',packet:await M.packet(s),unknown});}
test('11 exact targets produce once and unchanged original read never reexecutes',async()=>{
 for(const target of Object.keys(M.F.corrections)){const s=await commit(M.reducer({...M.initial(),target},{type:'SELECT',value:'approved'}));assert.equal(s.nativeCalls[target],1);assert.notEqual(s.results[target].id,s.results[target].nativeReceiptId);const r=await commit(s);assert.equal(r.nativeCalls[target],1);assert.equal(r.last.nativeResult.kind,'already_applied');}
});
for(const[name,mutate]of[
 ['missing bridge archive',s=>{delete s.results[av].bridgeArchive;}],
 ['missing domain receipt',s=>{delete s.results[av].nativeReceiptId;}],
 ['wrong application outer receipt',s=>{s.results[av].nativeResult.applicationOuterReceiptId='OTHER';}],
 ['missing actual scope applications',s=>{s.results[av].nativeResult.scopeApplications=[];}],
])test(name+' is an actual integrity problem, not already_applied success',async()=>{
 const s=await commit(approved());mutate(s);const r=await commit(s);assert.notEqual(r.last?.nativeResult?.kind,'already_applied');assert.equal(r.nativeCalls[av],1);
});
for(const[name,mutate]of[
 ['pending original key',s=>{s.pending.originalKey='OTHER';}],
 ['pending native result',s=>{s.pending.packet.record.nativeData.outcome.reportId='OTHER';}],
 ['pending original plan',s=>{s.pending.packet.record.request.business.payload.correctionPlan.id='OTHER';}],
])test(name+' mismatch keeps correction unknown without second call',async()=>{
 const s=await commit(approved(),true);mutate(s);const r=M.reducer(s,{type:'QUERY',outcome:'completed'});assert(r.pending);assert.equal(r.nativeCalls[av],1);assert.equal(r.results[av],undefined);
});
for(const[name,mutate]of[
 ['pending operation id',s=>{s.pending.operationId='OTHER';}],
 ['returned registry operation',s=>{s.pending.packet.record.registryOperationId='OTHER';}],
 ['returned observed hold',s=>{s.pending.packet.record.request.payload.observedHold.holdId='OTHER';}],
])test(name+' mismatch keeps hold unknown without another CAS',async()=>{
 const s=await commit(approved('hold'),true);mutate(s);const r=M.reducer(s,{type:'QUERY',outcome:'completed'});assert(r.pending);assert.equal(r.registryCalls.edit,1);assert.equal(r.releaseResults.edit,undefined);
});
for(const[name,mutate]of[
 ['missing prior hold source',s=>{delete s.releaseResults.edit.sourceArchive;}],
 ['missing prior hold operation',s=>{delete s.releaseResults.edit.registryOperationId;}],
])test(name+' is not evidence of already_released',async()=>{
 const s=await commit(approved('hold'));mutate(s);const r=await commit(s);assert.notEqual(r.last?.readResolution,'already_released');assert.equal(r.registryCalls.edit,1);
});
test('audit-purpose denial removes stable inner key and raw audit documents from the result projection',async()=>{
 const s=await commit(approved());s.permissions.audit=false;const v=M.visibleRecord(s);
 assert.equal(v.innerKey,undefined);for(const key of ['auditSummary','sourceArchive','nativeArchive','bridgeArchive','nativeBusiness','stockCaptureArchives','budgetArchive','readAuthorization'])assert.equal(v[key],undefined,key);
});

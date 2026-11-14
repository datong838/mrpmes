import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {initialPhysicalSession as init,physicalReducer as reduce,executePhysical as execute,readPhysicalOriginal as read,physicalIssues as issues} from './physicalSession.mjs';
const here=path.dirname(fileURLToPath(import.meta.url));
const deps=['physicalSession.mjs','physicalTransitions.mjs','physicalClock.mjs','来源/physicalSources.mjs','来源/physicalWireArtifacts.mjs','编码/physicalWire.mjs'];
const pins=()=>Object.fromEntries(deps.map(f=>[f,createHash('sha256').update(fs.readFileSync(path.join(here,f))).digest('hex')]));
const before=pins(),results=[],originals=[];
const set=(s,key,value)=>reduce(s,{type:'set',key,value});
async function step(s,kind,{scenario='normal',mode='normal'}={}){
  s=set(s,'kind',kind);s=set(s,'scenario',scenario);s=set(s,'actorKey',['reserve','start'].includes(kind)?'operator':'reporter');s=set(s,'mode',mode);
  assert.deepEqual(issues(s),[],kind+' preflight');s=reduce(s,{type:'ack',value:true});assert.equal(s.confirmation,true,kind+' confirmation');
  s=await execute(s,{id:crypto.randomUUID(),at:s.at});assert.equal(s.error,'',kind+' execute');return s;
}
async function test(name,fn){try{await fn();results.push({name,passed:true});}catch(e){results.push({name,passed:false,error:e.stack});}}
function archive(s){const rows=s.history.map(h=>read(s,h.key));assert(rows.every(r=>r.status==='completed'));for(const {record:o} of rows){assert.equal(o.boundary.fullRawNativeCommit,false);assert.equal(o.event.at,o.response.receipt.completedAt);assert.equal(o.request.idempotencyKey,o.key);originals.push(o);}return rows.map(r=>r.record);}
await test('reserve/start/outcome continuous owner preserves all originals and causal times',async()=>{
 let s=await step(init(),'reserve');s=await step(s,'start');s=await step(s,'outcome');assert.equal(s.history.length,3);assert.equal(s.aggregate.attempt.status,'completed');assert(s.aggregate.pieces.every(p=>p.completedPhysicalAttempts===1));
 const rows=archive(s);assert(rows[0].event.at<rows[1].event.at&&rows[1].event.at<rows[2].event.at);assert(rows[1].request.business.business.payload.startedAt>=rows[0].event.at);
});
await test('lost start remains private until same-key query then permits outcome',async()=>{
 let s=await step(init(),'reserve'),oldAttempt=structuredClone(s.aggregate.attempt);s=await step(s,'start',{mode:'lost'});const key=s.pending.key;assert.deepEqual(s.aggregate.attempt,oldAttempt);assert.equal(s.history.length,1);assert.equal(read(s,key).status,'unknown');
 s=reduce(s,{type:'query'});assert.equal(s.pending,null);assert.equal(s.aggregate.attempt.status,'started');assert.equal(s.history[1].key,key);s=await step(s,'outcome');assert.equal(s.history.length,3);archive(s);
});
await test('mixed unknown outcome and lost reconciliation preserve known consumed member and one physical count',async()=>{
 let s=await step(init(),'reserve');s=await step(s,'start');s=await step(s,'outcome',{scenario:'mixedUnknown'});assert.equal(s.aggregate.attempt.status,'unknown');const known=structuredClone(s.aggregate.pieces[0]),old=structuredClone(s.aggregate.attempt);s=await step(s,'reconcile',{mode:'lost'});assert.deepEqual(s.aggregate.attempt,old);assert.deepEqual(s.aggregate.pieces[0],known);const key=s.pending.key;
 s=set(s,'mode','notfound');s=reduce(s,{type:'query'});assert.equal(s.pending.key,key);s=set(s,'mode','normal');s=reduce(s,{type:'query'});assert.equal(s.aggregate.attempt.status,'completed');assert.deepEqual(s.aggregate.pieces[0],known);assert(s.aggregate.pieces.every(p=>p.completedPhysicalAttempts===1));assert.equal(s.history.length,4);archive(s);
});
await test('cancel before start followed by initial reserve keeps zero physical count',async()=>{
 let s=await step(init(),'reserve');s=await step(s,'cancel');assert.equal(s.aggregate.attempt.status,'cancelled');assert(s.aggregate.pieces.every(p=>p.completedPhysicalAttempts===0));const cancelled=s.aggregate.attempt.id;s=await step(s,'reserve');assert.notEqual(s.aggregate.attempt.id,cancelled);assert(s.aggregate.pieces.every(p=>p.completedPhysicalAttempts===0));archive(s);
});
await test('authorized retest has new key and later interval; completed count becomes two',async()=>{
 let s=await step(init(),'reserve');s=await step(s,'start');s=await step(s,'outcome');const first=structuredClone(s.aggregate.attempt),oldFinish=s.aggregate.outcomes[0].finishedAt;s=await step(s,'reserve',{scenario:'retest'});assert.notEqual(s.aggregate.attempt.executionKey,first.executionKey);assert.equal(s.payload.retestOfAttemptId,first.id);s=await step(s,'start');assert(s.payload.startedAt>oldFinish);s=await step(s,'outcome');assert(s.aggregate.pieces.every(p=>p.completedPhysicalAttempts===2));assert.equal(s.history.length,6);archive(s);
});
await test('private group selection permits parallel independent A/B and preserves both originals',async()=>{
 let s=init({scenario:'independent'}),groups=s.aggregate.groups.map(g=>g.id),a=groups[0],b=groups[1];s=await step(s,'reserve');const attemptA=s.aggregate.attempt.id;s=reduce(s,{type:'selectGroup',groupId:b});assert.equal(s.aggregate.attempt,null);assert.equal(s.aggregate.attemptArchive[attemptA].attempt.status,'reserved');s=await step(s,'reserve');const attemptB=s.aggregate.attempt.id;
 s=reduce(s,{type:'selectGroup',groupId:a});assert.equal(s.aggregate.attempt.id,attemptA);s=await step(s,'start');s=await step(s,'outcome');assert.equal(s.aggregate.attemptArchive[attemptB].attempt.status,'reserved');s=reduce(s,{type:'selectGroup',groupId:b});assert.equal(s.aggregate.attempt.id,attemptB);s=await step(s,'start');s=await step(s,'outcome');assert(s.aggregate.pieces.every(p=>p.completedPhysicalAttempts===1));assert.equal(s.history.length,6);archive(s);
});
await test('pending original prevents group switch and a failed selection preserves current private head',async()=>{
 let s=await step(init({scenario:'independent'}),'reserve',{mode:'lost'}),key=s.pending.key,heads=structuredClone(s.observedHeads);s=reduce(s,{type:'selectGroup',groupId:s.aggregate.groups[1].id});assert.equal(s.pending.key,key);assert.deepEqual(s.observedHeads,heads);s=reduce(s,{type:'query'});const group=s.aggregate.selectedGroupId,attempt=s.aggregate.attempt.id;s=reduce(s,{type:'selectGroup',groupId:crypto.randomUUID()});assert.equal(s.aggregate.selectedGroupId,group);assert.equal(s.aggregate.attempt.id,attempt);
});
await test('switch from finished A outcome to unborn B never exposes old A input as B current preparation',async()=>{
 let s=await step(init({scenario:'independent'}),'reserve');s=await step(s,'start');s=await step(s,'outcome');const oldOriginal=read(s,s.history.at(-1).key).record,B=s.aggregate.groups[1].id;s=reduce(s,{type:'selectGroup',groupId:B});assert.equal(s.aggregate.selectedGroupId,B);assert.equal(s.aggregate.attempt,null);assert.equal(s.source,null);assert.equal(s.payload,null);assert.equal(s.at,null);assert(s.error.includes('本组尚无原尝试'));assert.deepEqual(read(s,oldOriginal.key).record,oldOriginal);assert(issues(s).length>0);s=await step(s,'reserve');assert.equal(s.aggregate.attempt.groupId,B);assert.equal(s.history.length,4);
});
const after=pins(),report={scope:'有限离线Session连续办理与原键恢复；非完整raw/native、实际UI、六端或整波验收',before,after,stable:JSON.stringify(before)===JSON.stringify(after),results,originals};
const bytes=JSON.stringify(report,null,2)+'\n';if(!fs.existsSync(path.join(here,'session-flows-first.json')))fs.writeFileSync(path.join(here,'session-flows-first.json'),bytes);fs.writeFileSync(path.join(here,'session-flows-latest.json'),bytes);
console.log(JSON.stringify({passed:results.filter(x=>x.passed).length,total:results.length,failed:results.filter(x=>!x.passed),stable:report.stable},null,2));if(results.some(x=>!x.passed)||!report.stable)process.exitCode=1;

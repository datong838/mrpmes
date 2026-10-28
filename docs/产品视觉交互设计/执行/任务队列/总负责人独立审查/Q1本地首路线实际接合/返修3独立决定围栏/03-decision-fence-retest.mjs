import fs from 'node:fs';import assert from 'node:assert/strict';import crypto from 'node:crypto';import{fileURLToPath}from'node:url';import{fixture,clone,hash}from'./02-fresh-fixture.mjs';
const O=fileURLToPath(new URL('.',import.meta.url)),runId=crypto.randomUUID(),checks=[],artifacts=[];
const run=async(name,fn)=>{try{const detail=await fn();checks.push({name,passed:true,detail});}catch(e){checks.push({name,passed:false,error:e.message});}};
function params(f,x,token,t,o){const challenge=x.materials.challenge(x.cap,token,t.clientKey,o.principalId);return{challenge,arg:{targetKey:t.clientKey,principalId:o.principalId,signature:f.signOwner(o.principalId,challenge)}};}
async function complete(f,x,token,done=new Set()){
 const targets=[...x.inputs.plan.roles,...x.inputs.plan.assignments];for(const t of targets)for(const o of f.owners){const key=t.clientKey+o.principalId;if(done.has(key))continue;const p=params(f,x,token,t,o);await x.materials.decide(x.cap,token,p.arg);done.add(key);}
 return x.materials.commit(x.cap,token);
}
function normal(out){const rows=out.records;assert.equal(rows.length,61);assert.equal(rows.filter(r=>r.carrierKind==='step'&&r.body.decision==='approved').length,6);assert.equal(out.journal.filter(r=>r.phase==='owner_decision_actually_verified').length,6);assert.equal(out.scopeBindings.bindings.length,4);for(const r of rows.filter(r=>r.carrierKind==='step'))assert.equal(r.version,'2');assert.equal(out.authorizationQualified,false);assert.equal(out.nativeBindingSatisfied,false);}
await run('old reverse-first red rejected for all three targets, then six normal steps with zero extra journal',async()=>{
 const f=await fixture(),x=await f.fullTargets(),token=x.materials.begin(x.cap,{request:x.inputs.request,plan:x.inputs.plan}),rejections=[];
 for(const target of [...x.inputs.plan.roles,...x.inputs.plan.assignments]){const p=params(f,x,token,target,f.owners[1]);await assert.rejects(x.materials.decide(x.cap,token,p.arg),/previous_target_steps_not_approved/);rejections.push({targetKey:target.clientKey,challenge:p.challenge,signature:p.arg.signature,rejected:true});}
 const out=await complete(f,x,token);normal(out);artifacts.push({name:'reverse recovery',publicOwners:f.owners,rootPublic:f.pubRoot,rejections,request:x.inputs.request,plan:x.inputs.plan,route:x.controller.host.inspect().publication,publication:out});return{inverseRejects:3,normalApprovedSteps:6,ownerJournalCount:6};
});
await run('one target predecessor cannot open another; crossed signed target rejects; then exact normal flow',async()=>{
 const f=await fixture(),x=await f.fullTargets(),token=x.materials.begin(x.cap,{request:x.inputs.request,plan:x.inputs.plan}),role=x.inputs.plan.roles[0],a=x.inputs.plan.assignments[0],done=new Set();
 const first=params(f,x,token,role,f.owners[0]);await x.materials.decide(x.cap,token,first.arg);done.add(role.clientKey+f.owners[0].principalId);
 const p=params(f,x,token,a,f.owners[1]);await assert.rejects(x.materials.decide(x.cap,token,p.arg),/previous_target_steps_not_approved/);
 const cross=params(f,x,token,role,f.owners[1]);await assert.rejects(x.materials.decide(x.cap,token,{...cross.arg,targetKey:a.clientKey}),/previous_target_steps_not_approved|owner_signature_not_verified/);
 const out=await complete(f,x,token,done);normal(out);return{ownerJournalCount:6,crossTargetNoExtraStep:true};
});
await run('duplicate original pending step rejected without consuming next legal step or adding journal',async()=>{
 const f=await fixture(),x=await f.fullTargets(),token=x.materials.begin(x.cap,{request:x.inputs.request,plan:x.inputs.plan}),role=x.inputs.plan.roles[0],done=new Set(),p=params(f,x,token,role,f.owners[0]);await x.materials.decide(x.cap,token,p.arg);done.add(role.clientKey+f.owners[0].principalId);
 await assert.rejects(x.materials.decide(x.cap,token,p.arg),/current_pending_target_step_required/);await assert.rejects(x.materials.decide(x.cap,token,{...p.arg}),/current_pending_target_step_required/);
 const out=await complete(f,x,token,done);normal(out);assert.throws(()=>x.materials.commit(x.cap,token));assert.equal(x.materials.original(x.cap,{nonce:x.inputs.plan.nonce,intentDigest:x.inputs.plan.intentDigest}).status,'completed');return{duplicateRejected:2,ownerJournalCount:6};
});
await run('actual await gate: duplicate/inverse/cross-target and commit serialize safely, no surplus decisions',async()=>{
 let release,entered,once=true;const enteredP=new Promise(r=>entered=r),hold=new Promise(r=>release=r);const f=await fixture(),x=await f.fullTargets({adaptGate:g=>({...g,async verifyOwnerDecision(...args){const ok=await g.verifyOwnerDecision(...args);if(once){once=false;entered();await hold;}return ok;}})}),token=x.materials.begin(x.cap,{request:x.inputs.request,plan:x.inputs.plan}),role=x.inputs.plan.roles[0],a=x.inputs.plan.assignments[0],p=params(f,x,token,role,f.owners[0]);
 const waiting=x.materials.decide(x.cap,token,p.arg);await enteredP;
 for(const arg of [p.arg,params(f,x,token,role,f.owners[1]).arg,params(f,x,token,a,f.owners[0]).arg])await assert.rejects(x.materials.decide(x.cap,token,arg),/material_decision_busy_or_unavailable/);
 assert.throws(()=>x.materials.commit(x.cap,token),/material_commit_unavailable/);release();await waiting;const done=new Set([role.clientKey+f.owners[0].principalId]);const out=await complete(f,x,token,done);normal(out);return{realAwaitReached:true,rejectedWhileInFlight:3,normalOwnerJournal:6,serializationIsSafeNotParallelSuccess:true};
});
await run('await-after real signature: current route revoked before resolving, no publication/accepted decision',async()=>{
 let release,entered;const enteredP=new Promise(r=>entered=r),hold=new Promise(r=>release=r);const f=await fixture(),x=await f.fullTargets({adaptGate:g=>({...g,async verifyOwnerDecision(...args){const ok=await g.verifyOwnerDecision(...args);entered();await hold;return ok;}})}),token=x.materials.begin(x.cap,{request:x.inputs.request,plan:x.inputs.plan}),p=params(f,x,token,x.inputs.plan.roles[0],f.owners[0]);const waiting=x.materials.decide(x.cap,token,p.arg);await enteredP;x.controller.host.revoke();release();await assert.rejects(waiting,/route_anchor_or_window_unavailable/);assert.equal(x.materials.inspect().installed,false);assert.throws(()=>x.materials.commit(x.cap,token));return{realValidSignatureBeforeRevoke:true,published:false,privateJournalNotDirectlyReadable:true};
});
// Calibrate current actual callbacks; never assume old 73/author counts.
const count={};
await run('calibrate current begin and post-verify decision target/root callbacks',async()=>{
 let phase='',bt=0,br=0,dt=0,dr=0;const f=await fixture(undefined,{routeClockHook:()=>{if(phase==='begin')br++;if(phase==='decision')dr++;}}),x=await f.fullTargets({adaptGate:g=>({...g,async verifyOwnerDecision(...args){const ok=await g.verifyOwnerDecision(...args);phase='decision';return ok;}}),clockHook:()=>{if(phase==='begin')bt++;if(phase==='decision')dt++;}});phase='begin';const token=x.materials.begin(x.cap,{request:x.inputs.request,plan:x.inputs.plan});phase='';const p=params(f,x,token,x.inputs.plan.roles[0],f.owners[0]);await x.materials.decide(x.cap,token,p.arg);Object.assign(count,{beginTarget:bt,beginRoot:br,decisionTarget:dt,decisionRoot:dr});assert(Object.values(count).every(x=>x>0));return count;
});
for(const operation of ['begin','decision'])for(const position of ['early','last'])for(const effect of ['route-revoke','identity-source-close','expire']){
 await run(operation+' '+position+' actual target-clock '+effect+' rejects',async()=>{
  let armed=false,n=0,fired=false,x;const f=await fixture();
  const threshold=position==='early'?1:count[operation==='begin'?'beginTarget':'decisionTarget'];
  x=await f.fullTargets({adaptGate:g=>({...g,async verifyOwnerDecision(...args){const ok=await g.verifyOwnerDecision(...args);if(operation==='decision')armed=true;return ok;}}),clockHook:()=>{if(armed&&++n===threshold){fired=true;if(effect==='route-revoke')x.controller.host.revoke();if(effect==='identity-source-close')f.source.host.close();if(effect==='expire')f.setTime(f.until);}}});
  let response,error;
  if(operation==='begin'){armed=true;try{response=x.materials.begin(x.cap,{request:x.inputs.request,plan:x.inputs.plan});}catch(e){error=e.message;}}
  else{const token=x.materials.begin(x.cap,{request:x.inputs.request,plan:x.inputs.plan}),p=params(f,x,token,x.inputs.plan.roles[0],f.owners[0]);try{response=await x.materials.decide(x.cap,token,p.arg);}catch(e){error=e.message;}}
  const detail={actualHookReached:fired,threshold,calls:n,error,accepted:response!==undefined,inspect:x.materials.inspect()};artifacts.push({name:operation+' '+position+' target-clock '+effect,...detail});assert(fired,'calibrated callback not reached');assert(error,'returned success after actual current source invalidation');assert.equal(detail.inspect.installed,false);if(operation==='begin')assert.equal(detail.inspect.staged,0);return detail;
 });
}
// Root fence clock path is distinct from target clock: assert the final root-owned
// observation itself rechecks private anchors after its own callback.
for(const operation of ['begin','decision'])for(const effect of ['route-revoke','identity-source-close','expire'])await run(operation+' final root-fence clock '+effect+' rejects',async()=>{
 let armed=false,n=0,fired=false,x,f;const threshold=count[operation==='begin'?'beginRoot':'decisionRoot'];
 f=await fixture(undefined,{routeClockHook:()=>{if(armed&&++n===threshold){fired=true;if(effect==='route-revoke')x.controller.host.revoke();if(effect==='identity-source-close')f.source.host.close();if(effect==='expire')f.setTime(f.until);}}});
 x=await f.fullTargets({adaptGate:g=>({...g,async verifyOwnerDecision(...args){const ok=await g.verifyOwnerDecision(...args);if(operation==='decision')armed=true;return ok;}})});let response,error;
 if(operation==='begin'){armed=true;try{response=x.materials.begin(x.cap,{request:x.inputs.request,plan:x.inputs.plan});}catch(e){error=e.message;}}
 else{const token=x.materials.begin(x.cap,{request:x.inputs.request,plan:x.inputs.plan}),p=params(f,x,token,x.inputs.plan.roles[0],f.owners[0]);try{response=await x.materials.decide(x.cap,token,p.arg);}catch(e){error=e.message;}}
 const detail={actualHookReached:fired,threshold,calls:n,error,accepted:response!==undefined,inspect:x.materials.inspect()};artifacts.push({name:operation+' final root clock '+effect,...detail});assert(fired,'actual root callback not reached');assert(error,'accepted after final root source invalidation');assert.equal(detail.inspect.installed,false);if(operation==='begin')assert.equal(detail.inspect.staged,0);return detail;
});
await run('after qualified final fence begin/decide use no clock/source/gate/allocator callback',async()=>{
 let guarded=false,returned=false,violations=[];
 const watch=name=>{if(guarded&&returned){violations.push(name);throw Error('unexpected external callback after final fence:'+name);}};
 const f=await fixture(undefined,{routeClockHook:()=>watch('root-clock')}),x=await f.fullTargets({adaptGate:g=>Object.fromEntries(Object.entries(g).map(([key,fn])=>[key,(...args)=>{watch('gate:'+key);const value=fn(...args);if(key==='requireLiveTargetFence'&&guarded)returned=true;return value;}])),clockHook:()=>watch('target-clock'),portHook:watch});
 guarded=true;returned=false;const token=x.materials.begin(x.cap,{request:x.inputs.request,plan:x.inputs.plan});guarded=false;assert(returned);
 const p=params(f,x,token,x.inputs.plan.roles[0],f.owners[0]);guarded=true;returned=false;const response=await x.materials.decide(x.cap,token,p.arg);guarded=false;assert(returned);assert.equal(response.ownerDecisionCount,1);assert.deepEqual(violations,[]);return{beginAndDecisionFenceReached:true,externalCallsAfterFence:0};
});
const start=JSON.parse(fs.readFileSync(O+'01-start-pins.json'));const root='/Users/ddt/work/projects/aiagent/mrpmes/';const end=Object.fromEntries(Object.keys(start).map(p=>[p,crypto.createHash('sha256').update(fs.readFileSync(root+p)).digest('hex')]));assert.deepEqual(end,start,'source drift during independent live test');
const value={runId,scope:'independent repaired begin/decide final fence; no external private keys; actual target/root callback calibration',calibration:count,checks,failures:checks.filter(x=>!x.passed).length};
const paths={results:'03-results-'+runId+'.json',artifacts:'03-public-artifacts-'+runId+'.json',pins:'03-live-end-pins-'+runId+'.json'};
fs.writeFileSync(O+paths.results,JSON.stringify(value,null,2),{flag:'wx'});fs.writeFileSync(O+paths.artifacts,JSON.stringify(artifacts,null,2),{flag:'wx'});fs.writeFileSync(O+paths.pins,JSON.stringify({start,end,stable:true},null,2),{flag:'wx'});console.log(JSON.stringify({paths,...value},null,2));process.exitCode=value.failures?1:0;

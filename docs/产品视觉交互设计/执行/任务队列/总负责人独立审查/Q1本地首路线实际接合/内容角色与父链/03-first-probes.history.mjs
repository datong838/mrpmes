import assert from 'node:assert/strict';import fs from 'node:fs';import {fixture,clone,hash} from './02-live-fixture.mjs';
const checks=[];
const t=async(name,fn)=>{try{const details=await fn();checks.push({name,passed:true,details});}catch(e){checks.push({name,passed:false,error:e.message});}};
await t('fresh signed LOCAL route actually executes three runners',async()=>{const f=await fixture();const p=f.route.host.prepare(f.route.host.sessionCapability);assert.deepEqual(p.evaluations.map(x=>x.kind),['validation','simulation','scope']);assert.equal(p.evaluations.flatMap(x=>JSON.parse(x.outputBytes).cases).length,16);for(const e of p.evaluations)assert.equal(JSON.parse(e.outputBytes).status,'passed');});
for(const [name,mutate]of[
 ['SQL condition',(c)=>c.routeBody.nodes[0].condition={kind:'sql',text:'select true'}],
 ['future role',(c)=>c.routeBody.nodes[0].approverRoleId='11111111-1111-4111-8111-111111111111'],
 ['review omitted',(c)=>c.routeBody.requiredReviewKinds.pop()],
 ['same principal',(c)=>c.routeBody.nodes[1].principalId=c.routeBody.nodes[0].principalId],
 ['scope tenant',(c)=>c.routeBody.scope.tenantId='11111111-1111-4111-8111-111111111111'],
 ['unknown scope parent',(c)=>c.routeBody.scope.siteIds=['11111111-1111-4111-8111-111111111111']],
 ['ordinary submit',(c)=>c.routeBody.scope.authorCapabilities.push('submit')],
 ['overlarge quorum',(c)=>c.routeBody.nodes[0].requiredApprovals=2],
 ['runner purposes swapped',(c)=>{const x=c.runnerAdoptions.validation;c.runnerAdoptions.validation=c.runnerAdoptions.scope;c.runnerAdoptions.scope=x;}],
 ['full plan extra route field',(c,p)=>p.route={id:'11111111-1111-4111-8111-111111111111'}],
])await t('valid root signature does not excuse '+name,async()=>{await assert.rejects(fixture((c,p)=>{mutate(c,p);/* exact hashes regenerated, so structural/semantic guards must reject */ c.intentDigest=hash({intent:'mutated'});if(name==='full plan extra route field'){p.intentDigest=c.intentDigest;c.planDigest=hash(p);}}));});
// Correctly re-sign route edits with the implementation's declared intent algorithm; unlike bad signature probes these reach semantic validation.
const {localGenesisRouteIntent}=await import('/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/coreLocalAuthorityGenesisRoute.js');
for(const [name,mutate]of[['unknown Scope parent',c=>c.routeBody.scope.siteIds=['11111111-1111-4111-8111-111111111111']],['same owner twice',c=>c.routeBody.nodes[1].principalId=c.routeBody.nodes[0].principalId],['future role node',c=>c.routeBody.nodes[0].approverRoleId='11111111-1111-4111-8111-111111111111']])await t('semantic re-signed '+name,async()=>{await assert.rejects(fixture((c,p)=>{mutate(c);c.intentDigest=localGenesisRouteIntent(c);p.intentDigest=c.intentDigest;c.planDigest=hash(p);}));});
await t('one owner does not publish; exact both signatures publish private three outputs',async()=>{const f=await fixture(),h=f.route.host,cap=h.sessionCapability,p=h.prepare(cap),first=f.owners[0];await h.decide(cap,p.token,first.principalId,f.signOwner(first.principalId,{...clone(p.challenge),principalId:first.principalId,decision:'approved'}));assert.throws(()=>h.publish(cap,p.token));const last=f.owners[1];await h.decide(cap,p.token,last.principalId,f.signOwner(last.principalId,{...clone(p.challenge),principalId:last.principalId,decision:'approved'}));const out=h.publish(cap,p.token).publication;assert.equal(out.evaluations.length,3);assert.equal(out.nativeBindingSatisfied,false);assert.equal(out.ownerDecisions.length,2);});
await t('actual target step2 must wait for step1 as simulated ordered route',async()=>{const f=await fixture(),x=await f.fullTargets(),token=x.materials.begin(x.cap,{request:x.inputs.request,plan:x.inputs.plan}),target=x.inputs.plan.roles[0],owner=f.owners[1];const challenge=x.materials.challenge(x.cap,token,target.clientKey,owner.principalId);await assert.rejects(x.materials.decide(x.cap,token,{targetKey:target.clientKey,principalId:owner.principalId,signature:f.signOwner(owner.principalId,challenge)}));});
console.log(JSON.stringify({scope:'independent fresh in-memory LOCAL keys, no external private keys touched; no current IAM qualification tested',checks,failures:checks.filter(x=>!x.passed).length},null,2));process.exitCode=checks.some(x=>!x.passed)?1:0;

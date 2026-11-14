import {setSharedLocalMasterRead,subscribeSharedLocalMasterInvalidation} from './sharedLocalMasterInvalidation.candidate.mjs';
import {subscribeAllInvalidations} from './subscribeAllInvalidations.candidate.mjs';
import fs from'node:fs';import assert from'node:assert/strict';
import{createEngineeringProfileBundleCase}from'../../交互原型/src/designChecks/createEngineeringProfileBundleCase.js';
import * as orders from '../../交互原型/src/domains/salesOrders/orderDraftSessionModel.js';
import * as life from '../../交互原型/src/domains/salesOrders/localOrderLifecycle.js';
import {assessPlanningOrderEngineering} from '../../交互原型/src/domains/productionSources/planningOrderEngineeringMatch.js';
import * as e from'../../交互原型/src/domains/engineeringBundle/localEngineeringBundleLifecycle.js';
import {createPlanningEngineeringHandoff,readPlanningEngineeringHandoff} from '../../交互原型/src/domains/productionSources/planningEngineeringHandoff.js';
globalThis.requestAnimationFrame=callback=>setTimeout(()=>callback(performance.now()),0);
const out='/tmp/mes-same-order-invalidation-93-state.json',checks=[],phases=[];
function persist(extra={}){fs.writeFileSync(out,JSON.stringify({checks,phases,liveOwnerRestoredFromArchive:false,browserUiVerified:false,...extra},null,2));}
function check(name,fn){fn();checks.push({name,passed:true});persist();}
function must(r){assert.equal(r?.ok,true,JSON.stringify({state:r?.state,error:r?.error,issues:r?.issues}));return r;}
try{
const setup=await createEngineeringProfileBundleCase(phase=>{phases.push(phase);persist({phase});console.log(phase);},{actualMethodSources:true,sharedSampling:false,qualityFormOnly:false,sharedMaster:true});must(setup);const owner=setup.bundleOwner;
check('送审状态不能代发布向接收岗位发权',()=>assert.equal(e.issueLocalEngineeringPublishedBasisRead(owner,'planning_basis').ok,false));
must(e.selectLocalEngineeringBundleRole(owner,'reviewer'));let v=e.readLocalEngineeringBundleTask(owner);const reason='核同四稿独立审查与受控撤销',opinion='独立核当前完整四稿和固定12点测试目标；完成LOCAL发布后只交计划/质量核对资料，不冒生产或检验任务。',base={businessDate:v.scope.businessDate,reason};
must(e.createLocalEngineeringDecisionEvidence(owner,JSON.stringify({...base,title:'岗位接力前独立审查',payload:{decision:'approve',opinion,findings:[]}}),'recipient-check-evidence'));
v=e.readLocalEngineeringBundleTask(owner);const payload={bundleControl:{id:v.control.id,expectedVersion:v.control.version},bundleRevisionId:v.bundle.id,bundleContentContractCode:'engineering.bundle.content.formula.1',targetPublishCommandRevisionId:v.policies.targetPublishCommandRevisionId,submissionResolutionId:v.submission.id,draftVersions:Object.fromEntries(Object.entries(v.drafts).map(([r,d])=>[r,{id:d.id,expectedVersion:d.version}])),validationReportId:v.submission.validationReportId,approvalRequest:{id:v.submission.approvalRequest.id,expectedVersion:v.submission.approvalRequest.version},approvalStep:{id:v.submission.approvalStep.id,expectedVersion:v.submission.approvalStep.version},decision:'approve',decisionComment:opinion,decisionEvidenceRevisionIds:v.decisionEvidence.filter(x=>x.current&&x.opinion===opinion&&x.decision==='approve').map(x=>x.documentRevisionId)};
must(e.reviewLocalEngineeringBundle(owner,JSON.stringify({...base,payload}),'recipient-check-review'));must(e.selectLocalEngineeringBundleRole(owner,'publisher'));v=e.readLocalEngineeringBundleTask(owner);assert(v.publicationIntent);const pub=must(await e.publishLocalEngineeringBundle(owner,JSON.stringify(v.publicationIntent.business),JSON.stringify(v.publicationIntent.permit),'recipient-check-publish'));console.log('actual publication complete');
let planning=must(e.issueLocalEngineeringPublishedBasisRead(owner,'planning_basis')),quality=must(e.issueLocalEngineeringPublishedBasisRead(owner,'quality_standard'));
console.log('planning grant',planning.grant.startsAt,planning.grant.expiresAt,'at',new Date().toISOString());
let p=must(e.readLocalEngineeringPublishedBasis(planning.reader)),q=must(e.readLocalEngineeringPublishedBasis(quality.reader));
check('实际publisher给两接收岗不同身份和范围',()=>{assert.notEqual(planning.grant.recipientActorId,quality.grant.recipientActorId);assert.deepEqual(Object.keys(p.packet.content),['spec','route','bom']);assert.deepEqual(Object.keys(q.packet.content),['spec','route','quality']);assert.equal(p.packet.scope.conversionId,pub.record.conversion.id);});
check('读取不自动产生已核对记录',()=>assert.equal(p.confirmation,null));
check('未读的编号和跨岗位观察编号不能确认',()=>{assert.equal(e.confirmLocalEngineeringPublishedBasis(planning.reader,'missing','reason').ok,false);assert.equal(e.confirmLocalEngineeringPublishedBasis(planning.reader,q.observation.id,'reason').ok,false);});
assert.equal(createPlanningEngineeringHandoff(planning.reader).state,'engineering_confirmation_required');
assert.equal(createPlanningEngineeringHandoff(quality.reader).state,'planning_purpose_required');
const ack=must(e.confirmLocalEngineeringPublishedBasis(planning.reader,p.observation.id,'计划岗核对本次发布规格、路线与用料固定版本，生产来源另办。'));
const handoff=must(createPlanningEngineeringHandoff(planning.reader));
const seen=[];assert.equal(e.subscribePlanningBasisInvalidation({...planning.reader},()=>{}),null);assert.equal(e.subscribePlanningBasisInvalidation(quality.reader,()=>{}),null);
const stop=e.subscribePlanningBasisInvalidation(planning.reader,()=>seen.push(e.inspectLocalEngineeringPublishedBasisForPlanning(planning.reader).ok));assert.equal(typeof stop,'function');
assert.equal(must(readPlanningEngineeringHandoff(handoff.handle)).identity.conversionId,pub.record.conversion.id);
assert.equal(readPlanningEngineeringHandoff({...handoff.handle}).ok,false);
must(e.setLocalEngineeringPublishedBasisReadAccess(planning.reader,false));assert.equal(readPlanningEngineeringHandoff(handoff.handle).ok,false);
must(e.setLocalEngineeringPublishedBasisReadAccess(planning.reader,true));assert.equal(readPlanningEngineeringHandoff(handoff.handle).ok,true);assert.deepEqual(seen,[false,true]);stop();stop();console.log('PASS: actual planning reader access notification, clone/wrong purpose and unsubscribe');
const now=Date.now;try{Date.now=()=>Date.parse(planning.grant.expiresAt);assert.equal(readPlanningEngineeringHandoff(handoff.handle).ok,false);}finally{Date.now=now;}
console.log('PASS: actual confirmed planning source, wrong purpose, clone, revoked and expired reader');

console.log('begin order',new Date().toISOString());const ctx=await orders.createOrderSourceContext({engineeringHandoff:handoff.handle,sharedMasterReader:setup.sharedMasterContext.reader});let ds=await orders.startOrderDraft(ctx,{kind:'mixed'});ds=orders.markOrderSourcesRead(ds);
must(e.setLocalEngineeringPublishedBasisReadAccess(planning.reader,false));must(e.setLocalEngineeringPublishedBasisReadAccess(planning.reader,true));
let staleConfirm=orders.confirmOrderDraft(ds,true);assert.ok(staleConfirm.error,'old read must not survive reader ABA');
ds=orders.confirmOrderDraft(orders.markOrderSourcesRead(staleConfirm),true);ds=await orders.submitOrderDraft(ds);console.log('order draft received',new Date().toISOString());const oh=life.createLocalOrderLifecycle(ds);must(await life.prepareLocalOrderLifecycle(oh));
assert.equal(assessPlanningOrderEngineering(handoff.handle,oh,'missing').state,'confirmed_order_unavailable');
life.setLocalOrderActor(oh,'commercial');must(await life.recordLocalOrderReview(oh,{outcome:'approved',reason:'独立核实际订单'}));life.setLocalOrderActor(oh,'executor');let req=await life.buildLocalOrderRequest(oh,'materialize',{key:'MATCH-MAT',businessDate:'2026-10-28',reason:'物化'});must(await life.executeLocalOrderRequest(oh,'materialize',req));let ov=life.inspectLocalOrderLifecycle(oh);life.setLocalOrderActor(oh,'author');assert(life.updateLocalOrderCommitmentPlan(oh,{batches:ov.lines.map((l,i)=>({clientBatchKey:'M'+i,orderLineId:l.id,quantity:l.quantity,dueOn:l.dueOn}))}));assert(life.updateLocalOrderConfirmationTime(oh,'2026-10-28T08:00:00+08:00'));must(await life.prepareLocalOrderCommitmentContext(oh));for(const role of ['engineering','credit','capacity','customer']){console.log('order review',role,new Date().toISOString());life.setLocalOrderActor(oh,role);must(await life.recordLocalOrderReview(oh,{outcome:'approved',reason:role+'核准'}));}life.setLocalOrderActor(oh,'executor');req=await life.buildLocalOrderRequest(oh,'confirm',{key:'MATCH-CONFIRM',businessDate:'2026-10-28',reason:'确认'});must(await life.executeLocalOrderRequest(oh,'confirm',req));ov=life.inspectLocalOrderLifecycle(oh);
const matched=assessPlanningOrderEngineering(handoff.handle,oh,ov.lines[0].id);assert.equal(matched.state,'same_spec_observed',JSON.stringify(matched));assert.equal(matched.releaseAuthorized,false);assert.ok(matched.unresolved.includes('current_remaining_allocation'));assert.ok(matched.unresolved.includes('production_customer_eligibility'));assert.equal(assessPlanningOrderEngineering(handoff.handle,oh,ov.lines[1].id).state,'different_engineering_spec');
must(e.setLocalEngineeringPublishedBasisReadAccess(planning.reader,false));
const stale=life.inspectLocalOrderLifecycle(oh);assert.equal(stale.state,'source_unavailable');assert.equal(stale.order?.id,ov.order.id);assert.equal(stale.order?.state,'confirmed');assert.equal(assessPlanningOrderEngineering(handoff.handle,oh,ov.lines[0].id).state,'engineering_unavailable');
must(e.setLocalEngineeringPublishedBasisReadAccess(planning.reader,true));assert.equal(life.inspectLocalOrderLifecycle(oh).order?.id,ov.order.id);assert.equal(assessPlanningOrderEngineering(handoff.handle,oh,ov.lines[0].id).state,'same_spec_observed');
const sp=setup.context.api.sp,mr=setup.sharedMasterContext.reader,sr=setup.context.specReader;let changed=0;
const stopAll=subscribeAllInvalidations([fn=>subscribeSharedLocalMasterInvalidation(mr,fn),fn=>sp.subscribeSpecEngineeringInvalidation(sr,fn),fn=>e.subscribePlanningBasisInvalidation(planning.reader,fn),fn=>e.subscribePlanningIssuerAccessInvalidation(planning.reader,fn),fn=>life.subscribeLocalOrderReaderInvalidation(oh,fn)],()=>changed++);assert.equal(typeof stopAll,'function');
life.setLocalOrderReader(oh,false);assert.equal(changed,1);assert.equal(assessPlanningOrderEngineering(handoff.handle,oh,ov.lines[0].id).state,'confirmed_order_unavailable');life.setLocalOrderReader(oh,true);assert.equal(changed,1);const retained=life.inspectLocalOrderLifecycle(oh);assert.equal(retained.order.id,ov.order.id);assert.equal(retained.order.state,'confirmed');assert.equal(assessPlanningOrderEngineering(handoff.handle,oh,ov.lines[0].id).state,'same_spec_observed');stopAll();console.log('PASS: actual same-source confirmed order read invalidates composite; original order retained after explicit re-read');
setSharedLocalMasterRead(setup.sharedMasterContext.owner,false);assert.equal(assessPlanningOrderEngineering(handoff.handle,oh,ov.lines[0].id).state,'engineering_unavailable');setSharedLocalMasterRead(setup.sharedMasterContext.owner,true);assert.equal(assessPlanningOrderEngineering(handoff.handle,oh,ov.lines[0].id).state,'engineering_unavailable','old source capability must not silently recover');
console.log('PASS: shared LOCAL item/customer rows, actual engineering and independently confirmed order match; production scope remains unqualified');

}catch(error){console.error(error);process.exitCode=1;}

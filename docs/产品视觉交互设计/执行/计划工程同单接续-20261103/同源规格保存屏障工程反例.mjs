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
const out='/tmp/mes-same-spec-write-98-state.json',checks=[],phases=[];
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
const sp=setup.context.api.sp,reader=setup.context.specReader;let state=setup.context.spec;const first=sp.readSpecEngineeringSource(reader),fence=sp.captureSpecEngineeringSourceFence(reader);assert.equal(first.state,'current_received');assert.equal(fence(),true);let notices=0;
const stop=sp.subscribeSpecEngineeringInvalidation(reader,()=>notices++);assert.equal(typeof stop,'function');state=sp.updateSpecDraftInput(state,{delivery:'unknown'});state=sp.confirmSpecDraftInput(sp.markSpecDraftSourcesRead(state),true);const pending=sp.submitSpecDraft(state);
assert.equal(sp.readSpecEngineeringSource(reader).state,'inflight');assert.equal(sp.readSpecEngineeringSource(reader,{revisionId:first.head.revision}).state,'fixed_received');assert.equal(fence(),false);assert.equal(readPlanningEngineeringHandoff(handoff.handle).ok,false);assert.equal(sp.subscribeSpecEngineeringInvalidation(reader,()=>{}),null);
state=await pending;assert.ok(state.unknown,state.error);assert.equal(sp.readSpecEngineeringSource(reader).state,'pending_original');assert.equal(readPlanningEngineeringHandoff(handoff.handle).ok,false);state=sp.readSpecDraftOriginal(state);assert.equal(sp.readSpecEngineeringSource(reader).head.version,'2');assert.equal(fence(),false);assert.ok(notices>=3);stop();console.log('PASS: actual published engineering plan blocked during same spec save and pending; fixed original preserved and original key recovered');
}catch(error){console.error(error);process.exitCode=1;}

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
const out='/tmp/mes-engineering-quality-write-112-state.json',checks=[],phases=[];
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
const qualityApi=setup.context.api.qm,ownerQuality=setup.context.qualityOwner,original=qualityApi.inspectLocalEngineeringQuality(ownerQuality);assert.equal(original.state,'current_received');const token=qualityApi.issueLocalQualityInvalidationMonitor(ownerQuality,'planning_source_invalidation');assert.ok(token);const seen=[];const stop=qualityApi.subscribeLocalQualityAccessInvalidation(token,()=>seen.push({current:qualityApi.localQualityMonitorCurrent(token),plan:readPlanningEngineeringHandoff(handoff.handle).ok}));assert.equal(typeof stop,'function');
const saved=qualityApi.saveLocalEngineeringQuality(ownerQuality,JSON.stringify(original.head.revision.payload),'2026-11-01','核质量原稿修订与未知恢复','QUALITY-UNKNOWN-112',original.head.draft.version,'unknown');assert.equal(saved.ok,true,JSON.stringify(saved));assert.equal(saved.state,'unknown');assert.equal(seen.length,2);assert.equal(seen[0].current,false);assert.equal(seen[0].plan,false);assert.equal(qualityApi.localQualityMonitorCurrent(token),false);const pending=qualityApi.inspectLocalEngineeringQuality(ownerQuality);assert.equal(pending.state,'pending_original');assert.ok(pending.received.some(x=>x.revision.id===original.head.revision.id));
const result=qualityApi.readLocalEngineeringQualityOriginal(ownerQuality,saved.pending.command,saved.pending.key,saved.pending.requestDigest);assert.ok(result);assert.equal(qualityApi.inspectLocalEngineeringQuality(ownerQuality).head.draft.version,'2');assert.equal(qualityApi.localQualityMonitorCurrent(token),false);stop();console.log('PASS: actual quality unknown save invalidates monitor and plan; fixed original and original-key recovery preserved');
}catch(error){console.error(error);process.exitCode=1;}

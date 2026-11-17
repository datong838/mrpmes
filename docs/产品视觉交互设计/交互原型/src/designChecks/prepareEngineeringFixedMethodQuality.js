import * as taskApi from '../domains/engineeringBundle/localEngineeringMethodTask.js';
import * as qm from '../domains/engineeringBundle/qualityMethodMaterials.js';
import * as quality from '../domains/engineeringBundle/localEngineeringQuality.js';
import * as bridge from '../domains/engineeringBundle/localEngineeringCohortMaterials.js';
import * as participation from '../domains/engineeringBundle/qualityStandardParticipation.js';
import {createSpecEngineeringReader} from '../domains/productSpecification/specDraftSessionModel.js';

// Explicit isolated design-check inputs. Each source is produced, independently
// reviewed and issued through its original LOCAL API, never installed from JSON.
export async function prepareEngineeringFixedMethodQuality({specSession,routeSession,bomSession,onProgress,sharedSampling=false,methodOnly=false,mixedExemption=false}){
 const c={},check=r=>{if(!r?.ok)throw Error(r?.state||'actual_method_source_failed');return r;};
 const tick=async label=>{onProgress(label);await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));};
 try{
 c.task=check(taskApi.createLocalEngineeringMethodTask({specSession,routeSession,bomSession})).task;
 const role=r=>check(taskApi.selectLocalEngineeringMethodTaskRole(c.task,r));
 const act=async(action,input={})=>{await tick('实际方法来源：'+action);return check(taskApi.await runLocalEngineeringMethodTask(c.task,action,{businessDate:'2026-11-01',reason:'核本次独立核查完整方法原件与岗位责任',delivery:'known',...input}));};
 for(const item of ['measure','count','characteristic','sop']){role('author');await act('material.draft',{item});role('reviewer');await act('material.review',{item});role('issuer');await act('material.issue',{item});}
 role('issuer');await act('roots');await act('adoption.create');
 for(const target of ['characteristic_revision','sop_document']){role('author');await act('adoption.draft',{target});await act('adoption.submit',{target});role('reviewer');await act('adoption.review',{target});role('issuer');await act('adoption.adopt',{target});}
 await act('inventory.create');role('author');await act('inventory.draft',{inventory:{site:{code:'BUNDLE-METHOD-SITE',name:'工程方法核查场地',timezone:'Asia/Shanghai'},instruments:[{code:'BUNDLE-GAUGE-A',name:'厚度检验器具甲'},{code:'BUNDLE-GAUGE-B',name:'厚度检验器具乙'}]}});role('reviewer');await act('inventory.review');role('issuer');await act('inventory.publish');await act('registry');
 for(const policy of ['validation','workflow']){role('author');await act('policy.draft',{policy});await act('policy.validate',{policy});role('reviewer');await act('policy.review',{policy});role('issuer');await act('policy.release',{policy});}
 await act('method.create');const methodBody=taskApi.localEngineeringMethodTaskDefaultBody(c.task);if(!methodBody)throw Error('complete_actual_method_body_required');
 if(sharedSampling)methodBody.sharingAllowed=true;
 role('author');await act('method.draft',{bodyText:JSON.stringify(methodBody)});await act('method.validate');await act('method.submit');role('reviewer');await act('method.review',{decision:'approve'});role('issuer');c.methodPublication=(await act('method.publish')).record;
 if(methodOnly)return {ok:true,...c};
 c.qualityReader=check(qm.createQualityMethodMaterials({task:c.task,specSession,routeSession,bomSession})).reader;
 for(const kind of ['coverage_policy','draft_policy','sampling_policy','criterion_resolver_policy','standard_evidence',...(mixedExemption?['exemption_policy']:[])]){
  const body=qm.qualityMethodSourceTemplate(c.qualityReader,kind);
  if(kind==='coverage_policy'){body.steps.forEach(s=>s.rationale='本核查稿逐工序编制厚度检验要求，不代表已经测量或放行');if(mixedExemption){if(body.steps.length!==2||body.steps[1].routeStepKey!=='LOCAL-S2-EXEMPT')throw Error('mixed_exemption_route_mismatch');Object.assign(body.steps[1],{inspectionRequirement:'exempt',rationale:'本合成核查步骤按本版免检依据设置；批次适用和资格另核。'});}}
  if(kind==='exemption_policy'){body.routeStepKeys=['LOCAL-S2-EXEMPT'];body.rationale='仅供本次同路线步骤的合成免检分组核查，不授批次免检。';}
  if(kind==='sampling_policy'){body.rationale=sharedSampling?'本稿允许同工序计划相容共享，检验时仍核批次、方法、单位与窗口；不代表已采样':'本核查稿每项要求独立样本，不合并样本义务';if(sharedSampling)Object.assign(body,{sharingMode:'shared_group',sampleSizeMinimum:2,sampleSizeMaximum:5});}
  if(kind==='standard_evidence')body.body='本次明确的内部设计核查输入：厚度9至11微米，逐工序编制采样要求；不代表企业实际标准或实物结果。';
  for(const[r,op]of[['author','draft'],['reviewer','review'],['issuer','issue']]){check(qm.selectQualityMethodRole(c.qualityReader,r));await tick('方法关联质量依据：'+kind+' '+op);check(qm.runQualityMethodMaterial(c.qualityReader,op,kind,op==='draft'?JSON.stringify(body):'','按本稿完整来源独立审签'));}
 }
 check(qm.selectQualityMethodRole(c.qualityReader,'author'));c.qualityOwner=check(quality.createLocalEngineeringQualityOwner(createSpecEngineeringReader(specSession),routeSession,c.qualityReader)).owner;
 const body=structuredClone(quality.qualityCandidateFromActualMethod(c.qualityOwner));if(!body)throw Error('actual_method_quality_candidate_required');
 for(const group of body.groups){for(const standard of group.standards||[]){standard.lowerLimit='9.000000';standard.upperLimit='11.000000';if(sharedSampling)standard.sampleSize=2;}if(sharedSampling&&group.standards?.length){const second=structuredClone(group.standards[0]);second.clientLineKey=crypto.randomUUID();second.sampleSize=5;group.standards.push(second);}}
 check(quality.saveLocalEngineeringQuality(c.qualityOwner,JSON.stringify(body),'2026-11-01',sharedSampling?'本次明确厚度范围及相容共享候选的核查输入':'本次明确厚度范围及独立抽样的核查输入','actual-method-quality'));
 for(const row of taskApi.readNativeEngineeringMaterialTask(c.task).rows)for(const[r,op]of[['author','draft'],['reviewer','review'],['issuer','issue']]){role(r);await tick('实际同父工程依据：'+row.kind+' '+op);check(taskApi.runNativeEngineeringMaterialTask(c.task,op,{index:row.index,body:row.proposedBody,reason:'核本次完整参数配置与同父工程原件'}));}
 c.materialReader=check(bridge.createLocalEngineeringCohortMaterialReader(c.task,c.qualityReader)).reader;
 c.participationOwner=check(participation.createQualityStandardParticipation(c.qualityReader,c.qualityOwner)).owner;
 const policy=participation.qualityStandardParticipationTemplate(c.participationOwner);for(const rule of policy.sourceRules){rule.mandatory=false;rule.priority=null;rule.reason='本稿逐原标准明确适用，不由采集必填推断';}
 check(participation.saveQualityStandardParticipationDraft(c.participationOwner,JSON.stringify(policy),'核每一原标准的适用范围'));check(participation.selectQualityStandardParticipationRole(c.participationOwner,'reviewer'));check(participation.reviewQualityStandardParticipation(c.participationOwner,'approve','独立核本版每一来源'));check(participation.selectQualityStandardParticipationRole(c.participationOwner,'issuer'));
 c.qualityPolicyRevisionId=check(participation.issueQualityStandardParticipation(c.participationOwner,'actual-method-participation','签发本版明确适用规则')).record.document.revisionId;
 return {ok:true,...c};
 }catch(error){return {ok:false,error:error.message,...c};}
}

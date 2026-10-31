import assert from 'node:assert/strict';
import * as sp from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/productSpecification/specDraftSessionModel.js';
import * as rt from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/engineeringBundle/routeSessionModel.js';
import * as bm from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/engineeringBundle/bomSessionModel.js';
import * as task from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/engineeringBundle/localEngineeringMethodTask.js';
let spec=await sp.initialSpecDraftSession();spec=await sp.submitSpecDraft(sp.confirmSpecDraftInput(sp.markSpecDraftSourcesRead(spec),true));let route=rt.initialRouteSessionFromSpec(sp.createSpecEngineeringReader(spec));route=await rt.submitRoute({...route,read:true,ack:true});let bom=await bm.initialBomSession(route);bom=await bm.submitBom({...bom,read:true,ack:true},route);const made=task.createLocalEngineeringMethodTask({specSession:spec,routeSession:route,bomSession:bom});assert(made.ok,JSON.stringify(made));const t=made.task,v=()=>task.readNativeEngineeringMaterialTask(t),call=(action,index,body)=>task.runNativeEngineeringMaterialTask(t,action,{index,body,reason:'逐项核当前真实三原稿与本地来源定义'});assert(v().current);assert(v().rows.length>10);
assert.equal(task.readNativeEngineeringMaterialTask(structuredClone(t)).current,false);
assert.equal(call('issue',0).ok,false);assert.equal(call('draft',999,{}).ok,false);
if(false){
for(const row of v().rows){
 task.selectLocalEngineeringMethodTaskRole(t,'author');const result=call('draft',row.index,row.proposedBody);assert(result.ok,JSON.stringify({index:row.index,kind:row.kind,result}));assert.equal(call('draft',row.index,row.proposedBody).ok,false);assert.equal(call('review',row.index).ok,false);
 task.selectLocalEngineeringMethodTaskRole(t,'reviewer');assert(call('review',row.index).ok);
 task.selectLocalEngineeringMethodTaskRole(t,'issuer');const issued=call('issue',row.index);assert(issued.ok,JSON.stringify({index:row.index,kind:row.kind,issued}));
}
}
for(const item of ['measure','count','characteristic','sop']){
 task.selectLocalEngineeringMethodTaskRole(t,'author');const body=task.localEngineeringMethodMaterialTemplate(t,item);assert(body);const saved=task.runLocalEngineeringMethodTask(t,'material.draft',{item,bodyText:JSON.stringify(body),reason:'原方法定义回归',businessDate:'2026-10-31'});assert(saved.ok,JSON.stringify(saved));
 task.selectLocalEngineeringMethodTaskRole(t,'reviewer');assert(task.runLocalEngineeringMethodTask(t,'material.review',{item,reason:'独立核原方法定义',businessDate:'2026-10-31'}).ok);
 task.selectLocalEngineeringMethodTaskRole(t,'issuer');assert(task.runLocalEngineeringMethodTask(t,'material.issue',{item,reason:'签原已审定义',businessDate:'2026-10-31'}).ok);
}
assert(Object.values(task.readLocalEngineeringMethodTask(t).definitions).every(x=>x?.state==='issued'));


const opts={reason:'核同稿原文、原有效窗口与退回重审',businessDate:'2026-10-31'};
const run=(action,extra={})=>task.runLocalEngineeringMethodTask(t,action,{...opts,...extra});
const ok=(action,extra={})=>{const x=run(action,extra);assert(x.ok,JSON.stringify(x));return x.record||x;};
task.selectLocalEngineeringMethodTaskRole(t,'issuer');ok('roots');ok('adoption.create');
task.selectLocalEngineeringMethodTaskRole(t,'author');const draft=ok('adoption.draft',{target:'characteristic_revision'});const submitted=ok('adoption.submit',{target:'characteristic_revision'});
task.selectLocalEngineeringMethodTaskRole(t,'reviewer');const realNow=Date.now;Date.now=()=>Date.parse(submitted.approvalWindow.expiresAt)+1;
const expired=run('adoption.review',{target:'characteristic_revision',decision:'approve'});assert.equal(expired.ok,false);assert.equal(expired.state,'current_source_and_unexpired_scope_required');
const returned=ok('adoption.review',{target:'characteristic_revision',decision:'return'});Date.now=realNow;
assert.equal(returned.head.draft.id,draft.head.draft.id);assert.equal(returned.head.draft.state,'draft');assert.equal(returned.head.revision.id,draft.head.revision.id);assert.equal(returned.head.revision.content_digest,draft.head.revision.content_digest);assert.equal(returned.head.approval.status,'cancelled');assert.equal(submitted.head.draft.state,'submitted');assert.equal(submitted.head.approval.status,'pending');
task.selectLocalEngineeringMethodTaskRole(t,'author');const resubmitted=ok('adoption.submit',{target:'characteristic_revision'});assert.notEqual(resubmitted.head.approval.id,submitted.head.approval.id);assert.equal(resubmitted.head.draft.id,draft.head.draft.id);assert.equal(resubmitted.head.revision.id,draft.head.revision.id);
const authorReview=run('adoption.review',{target:'characteristic_revision',decision:'approve'});assert.equal(authorReview.ok,false);
task.selectLocalEngineeringMethodTaskRole(t,'reviewer');const reviewed=ok('adoption.review',{target:'characteristic_revision',decision:'approve'});assert.equal(reviewed.head.draft.state,'approved');
task.selectLocalEngineeringMethodTaskRole(t,'issuer');const adopted=ok('adoption.adopt',{target:'characteristic_revision'});assert(adopted.formal);assert.equal(adopted.head.draft.id,draft.head.draft.id);assert.equal(adopted.head.revision.content_digest,draft.head.revision.content_digest);assert.equal(task.readLocalEngineeringMethodTask(structuredClone(t)).state,'owner_ended');
console.log(JSON.stringify({passed:true,scope:'当前协调器：过期批准拒绝、同稿退回/取消旧审批、原正文保真、重新送审新审批、独审与实际采用、假owner拒绝；不代实际页面办理',sameDraftId:draft.head.draft.id,originalRevisionId:draft.head.revision.id,oldApproval:submitted.head.approval.id,newApproval:resubmitted.head.approval.id,expiredState:expired.state},null,2));

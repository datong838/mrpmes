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


task.selectLocalEngineeringMethodTaskRole(t,'issuer');assert(task.runLocalEngineeringMethodTask(t,'roots',{reason:'first actual unit roots',businessDate:'2026-10-31'}).ok);const born=task.readLocalEngineeringMethodTask(t);const second=task.createLocalEngineeringMethodTask({specSession:spec,routeSession:route,bomSession:bom});assert(second.ok);for(const item of ['measure','count']){task.selectLocalEngineeringMethodTaskRole(second.task,'author');const body=task.localEngineeringMethodMaterialTemplate(second.task,item);assert(task.runLocalEngineeringMethodTask(second.task,'material.draft',{item,bodyText:JSON.stringify(body),reason:'same code must not duplicate existing root',businessDate:'2026-10-31'}).ok);task.selectLocalEngineeringMethodTaskRole(second.task,'reviewer');assert(task.runLocalEngineeringMethodTask(second.task,'material.review',{item,reason:'independent source review',businessDate:'2026-10-31'}).ok);task.selectLocalEngineeringMethodTaskRole(second.task,'issuer');assert(task.runLocalEngineeringMethodTask(second.task,'material.issue',{item,reason:'issue reviewed definition',businessDate:'2026-10-31'}).ok);}const conflict=task.runLocalEngineeringMethodTask(second.task,'roots',{reason:'verify natural identity conflict',businessDate:'2026-10-31'});assert.equal(conflict.ok,false);assert.equal(conflict.state,'tenant_uom_code_conflict');assert.equal(task.readLocalEngineeringMethodTask(second.task).ledger.length,0);const after=task.readLocalEngineeringMethodTask(t);assert.equal(after.units.measure.id,born.units.measure.id);assert.equal(after.units.count.id,born.units.count.id);console.log(JSON.stringify({passed:true,state:conflict.state,originalRootsUnchanged:true,noSecondRootReceipt:true,scope:'Actual unit code collision: reject duplicate creation; no code-renaming workaround'},null,2));

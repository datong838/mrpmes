import assert from 'node:assert/strict';
import * as sp from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/productSpecification/specDraftSessionModel.js';
import * as rt from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/engineeringBundle/routeSessionModel.js';
import * as bm from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/engineeringBundle/bomSessionModel.js';
import * as task from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/engineeringBundle/localEngineeringMethodTask.js';
let spec=await sp.initialSpecDraftSession();spec=await sp.submitSpecDraft(sp.confirmSpecDraftInput(sp.markSpecDraftSourcesRead(spec),true));let route=rt.initialRouteSessionFromSpec(sp.createSpecEngineeringReader(spec));route=await rt.submitRoute({...route,read:true,ack:true});let bom=await bm.initialBomSession(route);bom=await bm.submitBom({...bom,read:true,ack:true},route);const made=task.createLocalEngineeringMethodTask({specSession:spec,routeSession:route,bomSession:bom});assert(made.ok,JSON.stringify(made));const t=made.task,v=()=>task.readNativeEngineeringMaterialTask(t),call=(action,index,body)=>task.runNativeEngineeringMaterialTask(t,action,{index,body,reason:'逐项核当前真实三原稿与本地来源定义'});assert(v().current);assert(v().rows.length>10);
assert.equal(task.readNativeEngineeringMaterialTask(structuredClone(t)).current,false);
assert.equal(call('issue',0).ok,false);assert.equal(call('draft',999,{}).ok,false);
if(process.argv[2]!=='baseline'){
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

const timed=(name,fn)=>{const at=performance.now();const value=fn();console.log(JSON.stringify({phase:name,ms:performance.now()-at,ok:value?.ok??true,state:value?.state||null,heapBytes:process.memoryUsage().heapUsed}));return value;};
task.selectLocalEngineeringMethodTaskRole(t,'issuer');
timed('roots',()=>task.runLocalEngineeringMethodTask(t,'roots',{reason:'独立来源读取性能核查',businessDate:'2026-10-31'}));
timed('adoption_register',()=>task.runLocalEngineeringMethodTask(t,'adoption.create',{reason:'独立来源读取性能核查',businessDate:'2026-10-31'}));
timed('read_task',()=>task.readLocalEngineeringMethodTask(t));

import * as retained from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/engineeringBundle/retainedEngineeringSourceReader.js';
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

const held=retained.retainEngineeringSourceReader(t);assert(held.ok);assert.equal(held.count,25);const before=retained.readRetainedEngineeringSources(held.reader);assert.equal(before.rows.length,25);assert.equal(before.readOnly,true);assert.equal(retained.readRetainedEngineeringSources(structuredClone(held.reader)),null);assert.equal(retained.retainEngineeringSourceReader(structuredClone(t)).ok,false);task.setLocalEngineeringMethodTaskRead(t,false);assert.equal(retained.readRetainedEngineeringSources(held.reader),null);task.setLocalEngineeringMethodTaskRead(t,true);const after=retained.readRetainedEngineeringSources(held.reader);assert.deepEqual(before.rows.map(x=>x.original.revisionId),after.rows.map(x=>x.original.revisionId));assert.equal(after.enterpriseIssued,false);console.log(JSON.stringify({passed:true,count:after.rows.length,jsonReaderRejected:true,jsonTaskRejected:true,withdrawalMasked:true,restoredSameVersions:true,scope:'Actual private task, read-only capability; HMR requires independent browser evidence'},null,2));

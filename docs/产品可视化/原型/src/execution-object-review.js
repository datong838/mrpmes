export function executionSharedExample(newDemand='5'){
 const value=newDemand==='5'?5:newDemand==='7'?7:null;
 return {capacity:10,other:4,old:2,proposed:value,total:value===null?null:4+value,exampleFits:value===null?null:4+value<=10};
}
export function locateExecutionExample(code){return typeof code==='string'&&code.trim()==='DEMO-TASK-001'}
export function executionObjectReview(objectKey,{cover='complete',ended=false,newDemand='5'}={}){
 const record=(table,key,title,values={})=>({table,key:objectKey+':'+key,title,values});
 return {kind:'execution-grains-v1',objectKey,prototypeOnly:true,partialProjection:true,
  execution:record('resource_execution','EXECUTION','真实执行身份与本人尚未读取'),
  phase:record('resource_execution_phase','PHASE','独立生产语义阶段的部分例',{kind:'production'}),
  hold:record('resource_live_hold','HOLD','未证清空占用的部分独立例',{is_active:true}),
  phaseFact:record('resource_hold_phase_fact','FACT','当前投影背后的不可变事实尚未读取'),
  shared:executionSharedExample(newDemand),exampleCovered:cover==='complete',exampleEnded:ended===true,
  actualExecutionEnded:null,actualActiveHoldCollection:'not_read',actualPhaseEligible:null,
  actualStartEligible:null,newExecutions:[],newPhaseFacts:[],newClearResolutions:[],newReports:[],deviceCommandSent:false};
}

export function improvementObjectReview(objectKey,{plan='staged',assignment='offered',identity='other',link='unknown',claim='submitted',metricCase='incomplete',verdict='inconclusive',independent=false,allMandatory=false,approved=false,reviewRequired=false,taskState='active',cycle=1}={}){
 const rec=(table,title)=>({table,key:objectKey+':'+table,title,values:{}});
 return {kind:'improvement-grains-v1',objectKey,prototypeOnly:true,partialProjection:true,
  scenario:{plan,assignment,identity,link,claim,metricCase,verdict,independent,allMandatory,approved,reviewRequired,taskState,cycle},
  task:rec('improvement_task','原稳定任务、当前周期与真实head尚未读取'),plan:rec('improvement_plan_revision','完整原计划与待采用计划尚未读取'),assignment:rec('improvement_assignment','本人邀约、期限与实际接收尚未读取'),
  measure:rec('improvement_measure','完整mandatory与可选措施集合尚未读取'),result:rec('improvement_measure_result','原措施申报与真实完成人尚未读取'),link:rec('improvement_domain_result_link','准确原领域子结果与真实父主体尚未读取'),
  verification:rec('improvement_verification','当前独立验证及冻结输入尚未读取'),comparison:rec('improvement_metric_comparison','真实前后原件与可比规范尚未读取'),event:rec('improvement_event','原关闭取消重开及失效原因尚未读取'),
  cycleExample:{before:1,after:2,currentPlan:null,currentAssignment:null,currentVerification:null,oldPassRetained:true},
  energyComparisonExample:{beforeTotal:10000,beforeOutput:100,afterTotal:11000,afterOutput:125,beforeIntensity:100,afterIntensity:88,intensityChangePercent:-12,totalChangePercent:10,causalEffect:null},
  actualCurrentResponsibility:null,actualDomainValidity:null,actualVerification:null,actualClosure:null,
  newTasks:[],newAssignments:[],newLinks:[],newVerifications:[],newClosures:[],executedDomainCommands:[]};
}

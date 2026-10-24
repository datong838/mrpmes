export function recoveryObjectReview(objectKey,{holdKind='interactive_edit_session',owner='unknown',origin='unknown',releaseResult='not_attempted',route='denied'}={}){
 const rec=(table,title)=>({table,key:objectKey+':'+table,title,values:{}});
 return {kind:'recovery-grains-v1',objectKey,prototypeOnly:true,partialProjection:true,
  scenario:{holdKind,owner,origin,releaseResult,route},
  audit:rec('audit_event_data','原审计事件及前后摘要尚未读取'),
  plan:rec('business_correction_plan','原批准纠正计划尚未读取'),
  payload:rec('correction_payload_revision','原固定纠正载荷尚未读取'),
  scope:rec('correction_scope','完整批准范围与量纲尚未读取'),
  application:rec('correction_application','实际范围应用尚未读取'),
  binding:rec('correction_domain_execution_binding','原外层与领域结果关联尚未读取'),
  receipt:rec('command_receipt','原真实命令回执尚未读取'),
  snapshot:rec('command_receipt_snapshot','原首次响应快照尚未读取'),
  holdObservation:{holdId:null,registryVersion:null,ownerEvidence:null,originEvidence:null},
  routeExample:{route,nativeInvocations:route==='native_apply'?1:['read_resolution','denied','already_applied'].includes(route)?0:null},
  actualPlanState:null,actualDomainEffect:null,actualHoldRelease:null,actualAuditCompleteness:null,
  newApplications:[],newReceipts:[],newReleases:[],resentCommands:[]};
}

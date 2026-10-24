export function authorityObjectReview(objectKey,{scope='incomplete',deny=false,emergency='requested',useCount='unknown'}={}){
 const rec=(table,title)=>({table,key:objectKey+':'+table,title,values:{}});
 const used=['0','2','3'].includes(useCount)?Number(useCount):null;
 return {kind:'authority-grains-v1',objectKey,prototypeOnly:true,partialProjection:true,scenario:{scope,deny,emergency},
  control:rec('access_authority_control','当前权威控制与真实owner尚未读取'),assignment:rec('access_role_assignment','原正常角色派任尚未读取'),
  terms:rec('access_assignment_revision','当前派任条款与真实期限尚未读取'),delegation:rec('authorization_delegation','原有限代理与来源条款尚未读取'),
  request:rec('emergency_access_request','原紧急请求与事件依据尚未读取'),grant:rec('emergency_access_grant','原有限紧急授权尚未读取'),
  use:rec('emergency_access_use','全部实际紧急使用尚未读取'),
  usageExample:{maximum:3,observed:used,remaining:used===null?null:3-used},
  actualAuthorityDecision:null,actualScopeCompleteness:null,actualRemainingUses:null,
  newRoles:[],newAssignments:[],newDelegations:[],newEmergencyGrants:[],newUses:[]};
}

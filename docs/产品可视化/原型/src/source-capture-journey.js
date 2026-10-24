export const sourceCaptureScenes=[['offline','离线留原件'],['received','云端已收件'],['admitted','来源已准入'],['review','资料待审查'],['replay','同原件重复送达'],['conflict','同来源异原值'],['unknown','原收件结果未知'],['revoked','当前绑定失效'],['posted','后继报工另行成立']];
export function sourceCaptureJourney(id='offline'){
 const scene=sourceCaptureScenes.some(([key])=>key===id)?id:'offline';
 const d={scene,originKey:'DEMO-EVENT-251-A',commandKey:'DEMO-CAPTURE-251-A',event:'DEMO-SOURCE-EVENT-A',capture:'DEMO-CAPTURE-A',captureState:null,captureVersion:null,captureCount:0,consumptionCount:0,formalReport:'尚未办理',reportedAt:'2026-10-21T08:40:00+08:00',receivedAt:null,payload:'原件A',currentBinding:'待当前核对',newCaptureCount:0,originalPreserved:true,canQueryOriginal:false,newCommandSent:false,formalCalls:0,inventory:'尚未从正式领域结果读取',notes:[]};
 if(scene==='offline')Object.assign(d,{event:null,capture:null,notes:['现场观察已保存，不代表云端已有事件身份或回执。','当前正式离线动作白名单为空；重连后仍核当前权、任务、版本和来源。']});
 else if(scene==='unknown')Object.assign(d,{event:null,capture:null,captureCount:null,newCaptureCount:null,canQueryOriginal:true,notes:['只知原请求已经发出，收件结果未证实；不补成已收、失败或0条。','按同一原键、原摘要和来源身份只读核对；not_found也不证明没有效力。']});
 else{
  Object.assign(d,{captureCount:1,captureVersion:'5',receivedAt:'2026-10-21T09:05:00+08:00',captureState:'received'});
  if(scene==='received')d.notes=['本例已安全收件，当前状态received；还不能形成正式报工或库存。','现场发生08:40、云端收件09:05分别保存；缺现场时刻时不拿收件时刻代填。'];
  if(scene==='admitted')Object.assign(d,{captureState:'admitted',currentBinding:'本例来源准入已核',notes:['admitted只说明来源准入；正式业务仍须自己的权限、任务、期间、数量与批准。','后台捕获不写主业务消费，也不是管理员任意改表或仪器控制。']});
  if(scene==='review')Object.assign(d,{captureState:'needs_review',notes:['资料受理后仍待人工审查或补证；原件、摘要和原因保持。','补证不篡改原测量；改变业务值须受控新修订，不能伪造当时已有证据。']});
  if(scene==='replay')Object.assign(d,{captureState:'admitted',currentBinding:'本次当前资格另核',notes:['同一来源身份、同一原值只返回原capture；本例仍为原版本5。','换传输批次或命令键不能造第二份事件或消费，历史准入也不永久授权。']});
  if(scene==='conflict')Object.assign(d,{captureState:'admitted',payload:'原件A保留；本次不同原值B被拒',currentBinding:'原资格不代当前核对',notes:['同来源原键提交不同原值：ORIGIN_PAYLOAD_CONFLICT。原capture和原件A不覆盖。','保留差异并沿受准补证或纠正职责处理；不改日期、单位或另换事件键绕过防重。']});
  if(scene==='revoked')Object.assign(d,{captureState:'admitted',currentBinding:'当前绑定已失效',formalReport:'当前准入受阻',notes:['历史capture仍显示当时admitted；当前撤权或失效阻止新的正式业务准入。','旧捕获身份不是永久授权，不能静默换到新Schema或新绑定继续执行。']});
  if(scene==='posted')Object.assign(d,{captureState:'admitted',currentBinding:'教学前提：另行核齐全部准入',consumptionCount:1,formalReport:'教学例：正式报工回执已成立',notes:['本截点额外假定正式报工已独立核齐全部条件并收到其真实posted结果；不是由admitted自动推进。','同一原事件主消费只一次；人工、自动或离线入口不能各算一次，纠正也不释放原源键。']});
 }
 return d;
}

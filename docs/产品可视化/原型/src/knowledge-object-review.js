export function knowledgeObjectReview(objectKey,{membership='fixed',sourceState='revoked',index='building',readAck='incomplete'}={}){
 const rec=(table,title)=>({table,key:objectKey+':'+table,title,values:{}});
 return {kind:'knowledge-grains-v1',objectKey,prototypeOnly:true,partialProjection:true,scenario:{membership,sourceState,index,readAck},
  article:rec('kb_article_revision','原文章修订与固定正文hash尚未读取'),reference:rec('kb_source_reference','原来源定位与内容依赖尚未读取'),
  membership:rec('kb_membership','原批准版挂载尚未读取'),legacyAcl:rec('kb_acl_binding','历史ACL绑定只作追溯，尚未读取'),
  access:rec('content_access_control','当前真实访问根尚未读取'),task:rec('kb_index_task','原构建任务与代次号尚未读取'),
  generation:rec('kb_index_generation','原完整索引代次尚未读取'),
  membershipExample:{articleCurrent:'R2',approvedMember:'R1',follow_current:false},
  assessmentExample:readAck==='not_required'?{mode:'not_required',result:'not_applicable'}:readAck==='passed'||readAck==='failed'?{mode:'assessed',result:readAck}:{mode:'incomplete',result:'unknown'},
  actualCurrentReadEligibility:null,actualIndexReadiness:null,actualAssessment:null,
  newArticles:[],newMemberships:[],newGenerations:[],newReadAcknowledgements:[],newBusinessActions:[]};
}

export function documentObjectReview(objectKey,{upload='parts',scan='incomplete',publication='pending',pathCase='mixed',globalDeny=false,grantStage='issued',delivery='unknown'}={}){
 const rec=(table,title)=>({table,key:objectKey+':'+table,title,values:{}});
 return {kind:'document-grains-v1',objectKey,prototypeOnly:true,partialProjection:true,
  scenario:{upload,scan,publication,pathCase,globalDeny,grantStage,delivery},
  transfer:rec('file_transfer','原传输状态与固定上传上下文尚未读取'),revision:rec('document_revision','原文件固定摘要、大小与内容版尚未读取'),
  release:rec('content_release_control','当前具体内容发布头尚未读取'),event:rec('content_release_event','原发布撤回事件尚未读取'),
  access:rec('content_access_control','当前对象访问根尚未读取'),
  uploadExample:{expectedParts:4,acknowledgedParts:upload==='verified'?4:upload==='parts'?3:null},
  actualByteVerification:null,actualScanConclusion:null,actualPublication:null,actualReadEligibility:null,actualDelivery:null,
  newTransfers:[],newRevisions:[],newPublications:[],newReadTickets:[],newDeliveries:[]};
}

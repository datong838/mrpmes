export function qualityCaseObjectReview(objectKey,{measure='planned',effect='inconclusive',independent=false,reply=false}={}){
 return {kind:'quality-case-grains-v1',objectKey,prototypeOnly:true,partialProjection:true,
  caseRecord:{table:'quality_case',key:objectKey+':CASE',title:'原案数量未知的部分独立例',values:{total_qty:null,defect_qty:null}},
  measureExample:measure==='completed'?'completed':measure==='planned'?'planned':null,
  effectExample:['effective','ineffective','inconclusive'].includes(effect)?effect:null,
  independentExample:independent===true,replyExample:reply===true,
  closePreparation:measure==='completed'&&effect==='effective'&&independent===true&&reply===true,
  actualMeasures:'not_read',actualVerifications:'not_read',actualCustomerResponses:'not_read',
  actualCloseEligible:null,actualOwner:null,actualCompletedAt:null,actualClosedAt:null,
  newMeasures:[],newChecks:[],newReplies:[],newClosures:[],newReturns:[],newRefunds:[]};
}

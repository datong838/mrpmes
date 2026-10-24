export const qualityCriterionModes=[
 {kind:'numeric',mode:'range',label:'数值区间',rule:'两个界限都有值；下界≤上界'},
 {kind:'numeric',mode:'lower_only',label:'数值下限',rule:'只有下界；上界NULL'},
 {kind:'numeric',mode:'upper_only',label:'数值上限',rule:'只有上界；下界NULL'},
 {kind:'numeric',mode:'record_only',label:'数值仅记录',rule:'不造上下限0，仍核采样/required'},
 {kind:'text',mode:'exact',label:'文本准确匹配',rule:'保原明确文本，不擅自改大小写或trim'},
 {kind:'text',mode:'approved_set',label:'受准文本集合',rule:'非空受控列表，不用自由输入代允许值'},
 {kind:'text',mode:'record_only',label:'文本仅记录',rule:'无预期文本或允许集合'},
 {kind:'boolean',mode:'exact',label:'布尔准确匹配',rule:'false也是明确预期值'},
 {kind:'boolean',mode:'record_only',label:'布尔仅记录',rule:'expected_boolean为NULL，不造false'},
 {kind:'evidence',mode:'evidence_policy',label:'证据政策',rule:'真实固定政策，附件UUID本身不证明满足'}
];
export function qualityPlanObjectReview(objectKey,{standard='conflict',indicator='numeric'}={}){
 const kind=indicator==='enum'?'text':indicator;
 return {kind:'quality-plan-grains-v1',objectKey,prototypeOnly:true,partialProjection:true,standard,
  inspection:{table:'inspection',key:objectKey+':INSPECTION',title:'正式检验任务与原结果集尚未读取',values:{}},
  selectedModes:qualityCriterionModes.filter(m=>m.kind===kind),
  booleanExamples:{exact:{expected_boolean:false},recordOnly:{expected_boolean:null}},
  aggregateExample:{criterion_mode:'criterion_set',lower_limit:null,upper_limit:null,expected_boolean:null,expected_text:null,accepted_text_values:null,evidence_policy_revision_id:null},
  actualResolution:null,actualSourceCollection:'not_read',actualSelections:'not_read',
  actualMethodBindings:'not_read',actualMethodAvailability:null,actualInspectionEligible:null,
  newPlans:[],newInspections:[],newResults:[],newReleases:[]};
}

export function managementMetricsReview(objectKey,{complete=false,mode='actual',metric='delivery'}={}){
 const rec=(table,title)=>({table,key:objectKey+':'+table,title,values:{}});
 return {kind:'management-metrics-v1',objectKey,prototypeOnly:true,partialProjection:true,scenario:{complete,mode,metric},
  context:rec('exposure_snapshot_context','原经济分析上下文及双截点尚未读取'),dataset:rec('report_dataset_revision','原受准指标数据集及固定resolver尚未读取'),snapshot:rec('report_data_snapshot','原冻结输出及完整性尚未读取'),
  comparisonExample:{beforeNumerator:12,beforeDenominator:100,afterNumerator:8,afterDenominator:100,percentagePointChange:-4,causalEffect:null},
  completenessExamples:[{kind:'complete_empty',count:0},{kind:'incomplete',count:null},{kind:'masked',count:null}],
  actualMetricValues:null,actualCompleteness:null,actualRiskConclusion:null,actualCausalAttribution:null,
  newSnapshots:[],newDecisions:[],newDomainActions:[]};
}

export function outputObjectReview(objectKey,{dataset='incomplete',template='modern',formula='incomplete',approval='partial',output='queued',originalPrint='unknown'}={}){
 const rec=(table,title)=>({table,key:objectKey+':'+table,title,values:{}});
 return {kind:'output-grains-v1',objectKey,prototypeOnly:true,partialProjection:true,
  scenario:{dataset,template,formula,approval,output,originalPrint},
  dataset:rec('report_dataset_revision','原数据集resolver、粒度与合同尚未读取'),template:rec('report_definition_revision','原现代模板强父与renderer尚未读取'),
  legacyTemplate:rec('label_template_revision','旧标签模板仅保历史投影，尚未读取'),snapshot:rec('report_data_snapshot','原封存快照及完整性尚未读取'),
  job:rec('report_output_job','原输出任务及获胜尝试尚未读取'),formula:rec('formula_revision','原公式固定内容与程序尚未读取'),
  formulaControl:rec('formula_revision_control','原公式流程与独立生命周期版尚未读取'),
  emptyCompleteExample:{completeness:'complete',rowCount:0},incompleteExample:{completeness:'incomplete',formalAllowed:false,rowCount:null},
  actualSnapshotCompleteness:null,actualArtifactReadiness:null,actualPrintExecution:null,
  newSnapshots:[],newJobs:[],newArtifacts:[],newReprints:[],newInventoryTransactions:[]};
}

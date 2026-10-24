export function configurationObjectReview(objectKey,{importState='incomplete',atomicity='per_row',shards='two',rowResult='unknown',family='',valid='incomplete',sim='incomplete',conflict='unknown',approved=false,device='capture',offline='raw_pending',draftKind='ordinary',retirement='incomplete'}={}){
 const rec=(table,title)=>({table,key:objectKey+':'+table,title,values:{}});
 return {kind:'configuration-grains-v1',objectKey,prototypeOnly:true,partialProjection:true,
  scenario:{importState,atomicity,shards,rowResult,family,valid,sim,conflict,approved,device,offline,draftKind,retirement},
  template:rec('import_template_revision','原映射模板及当前可用性尚未读取'),manifestItem:rec('import_target_manifest_item','受准准确目标及原子模式尚未读取'),
  batch:rec('data_exchange_batch','原批次与当前准备指针尚未读取'),inputSet:rec('data_exchange_input_set','原冻结输入集合尚未读取'),rowRevision:rec('data_exchange_row_revision','原规范请求及不可变行修订尚未读取'),
  definition:rec('business_rule_definition','真实规则定义及能力采用尚未读取'),ruleRevision:rec('business_rule_revision','原参数修订及固定业务内容尚未读取'),ruleControl:rec('rule_revision_control','真实流程代次与当前资格尚未读取'),
  terminal:rec('terminal_identity','原终端与当前撤销状态尚未读取'),binding:rec('source_device_binding','原来源绑定及有效窗尚未读取'),capture:rec('source_event_capture','原捕获身份与原字节摘要尚未读取'),consumption:rec('source_event_consumption','真实领域一次消费尚未读取'),
  draft:rec('domain_draft','准确类型草稿与当前流程尚未读取'),draftRevision:rec('domain_draft_revision','原固定草稿修订尚未读取'),claim:rec('draft_materialization_claim','真实物化及正式主体关联尚未读取'),
  previewExample:{physicalRows:3,businessUnits:2,validUnits:1,invalidUnits:1,frozenInputSet:null},
  sourceRepetitions:{automatic:1,manual:1,offline:1,allowedPrimaryEffects:1},
  actualInputCompleteness:null,actualTargetReceipt:null,actualRuleEligibility:null,actualDeviceAuthority:null,actualMaterialization:null,
  newImports:[],newRules:[],newDeviceBindings:[],newConsumptions:[],newMaterializations:[]};
}

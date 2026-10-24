export function periodObjectReview(objectKey,{periodState='incomplete',grant='expired'}={}){
 const rec=(table,title)=>({table,key:objectKey+':'+table,title,values:{}});
 return {kind:'period-grains-v1',objectKey,prototypeOnly:true,partialProjection:true,
  stateExample:periodState,grantExample:grant,
  period:rec('accounting_period','真实法人期间头尚未读取'),
  scope:rec('period_scope_state','真实叶范围与准入版本尚未读取'),
  precheck:rec('period_precheck_run','原预检全集与阻断数尚未读取'),
  grant:rec('period_reopen_grant','当前原关闭有限重开许可尚未读取'),
  use:rec('period_reopen_use','原许可全部已用回执尚未读取'),
  scopeCatalog:['inventory','receivable','payable','payroll','cost','general_ledger'],
  actualBlockerCount:null,actualFenceVersion:null,actualSourceWatermark:null,actualGrantRemaining:null,
  newPrechecks:[],newClosures:[],newGrants:[],newCorrections:[]};
}

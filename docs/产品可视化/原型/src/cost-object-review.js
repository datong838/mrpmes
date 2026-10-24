export function costObjectReview(objectKey,{denominator='unknown',sourcesComplete=false,costStage='draft',otherHeads='40',newHead='70'}={}){
 const rec=(table,title)=>({table,key:objectKey+':'+table,title,values:{}});
 const numbers=[otherHeads,newHead].map(x=>typeof x==='string'&&/^\d{1,9}$/.test(x)?Number(x):null);
 const contribution=numbers.every(x=>x!==null)?numbers[0]+numbers[1]:null;
 return {kind:'cost-grains-v1',objectKey,prototypeOnly:true,partialProjection:true,
  denominatorExample:denominator,sourcesCompleteExample:sourcesComplete,stageExample:costStage,
  calculation:rec('cost_calculation','原五类成本根尚未读取'),context:rec('cost_calculation_context','原冻结计算上下文尚未读取'),
  allocation:rec('cost_source_allocation','原成本归属与经济来源尚未读取'),scope:rec('cost_publication_scope','当前发布范围与头尚未读取'),
  event:rec('cost_publication_event','原不可变发布事件尚未读取'),
  contributionExample:{budget:100,oldScope:60,otherScopes:numbers[0],proposedScope:numbers[1],contribution,remaining:contribution===null?null:100-contribution},
  zeroDenominatorExample:{total:100,denominator:0,unitCost:null,status:'undefined_zero_denominator'},
  incompletePreview:{createsCalculation:false,total:null,unitCost:null,contextId:null},
  actualTotal:null,actualUnitCost:null,actualCurrentHead:null,
  newCalculations:[],newContexts:[],newPublications:[],newJournalEntries:[]};
}

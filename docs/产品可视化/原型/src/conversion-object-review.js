export function conversionBudgets({allocated,released,attribution,loss,processed}){return {responsibility:allocated-released-attribution-loss,unprocessed:allocated-released-processed}}
export function conversionObjectReview(objectKey,{processing='partial',releaseQty='30',receiptMode='bind_existing',furnace=false,lossEvidence=false,unknown=false}={}){
 const example={allocated:100,released:0,attribution:processing==='all'?80:60,loss:10,processed:processing==='all'?100:80};
 const budget=conversionBudgets(example),quantity=String(releaseQty).trim()!==''&&Number.isFinite(Number(releaseQty))?Number(releaseQty):null;
 return {kind:'conversion-grains-v1',prototypeOnly:true,partialProjection:true,objectKey,processing,receiptMode,furnace,lossEvidence,unknown,example,...budget,
  releaseCandidate:quantity,exampleReleaseAllowed:quantity!==null&&quantity>0&&quantity<=budget.unprocessed,
  order:{table:'material_conversion_order',key:objectKey+':CONVERSION',title:'独立转换根与真实计划/状态待读取',values:{}},
  batchCollection:'not_read',inputCollection:'not_read',outputCollection:'not_read',attributionCollection:'not_read',lossCollection:'not_read',
  actualResponsibility:null,actualUnprocessed:null,newStocks:[],newOutputs:[],newLosses:[],newResolutions:[]};
}

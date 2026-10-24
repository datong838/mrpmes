export function receiptObjectReview(objectKey,{receiptMode='planned',weightCase='unmeasured',inheritance='pending'}={}){
 const record=(table,key,title,values={})=>({table,key:objectKey+':'+key,title,values});
 const headerValues=['planned','unplanned'].includes(receiptMode)?{receipt_mode:receiptMode}:{};
 return {kind:'receipt-grains-v1',objectKey,prototypeOnly:true,partialProjection:true,receiptMode,weightCase,inheritance,
  receipt:record('goods_receipt','RECEIPT','真实到货模式的部分独立例',headerValues),
  line:record('goods_receipt_line','LINE','暂收量与重量已知性的部分例',{received_qty:'80.000000',...(weightCase==='unmeasured'?{received_weight_kg:null}:weightCase==='measured'?{received_weight_kg:'80.000000'}:{}),price_state:'pending',confirmation_state:'temporary'}),
  confirmationExample:{original:100,confirmed:40,parentResidual:60,childScope:40,additionalInventory:0},
  actualSourceBindings:'not_read',actualConfirmations:'not_read',actualScopeTree:'not_read',
  actualReceivedAt:null,actualExceptionPermission:null,actualMeasurementEvidence:null,actualQualityEligible:null,
  newReceipts:[],newBindings:[],newConfirmations:[],newCommercialRevisions:[],newInventoryTransactions:[]};
}

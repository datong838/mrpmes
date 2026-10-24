export function subcontractObjectReview(objectKey,{handover='bind_existing',originalPresent=false,physicalEffect='return_unprocessed',returned='partial',auxState='pending',pricing='1000',pricingScope='receipt'}={}){
 const pricingValue=String(pricing).trim()!==''&&Number.isFinite(Number(pricing))?Number(pricing):null;
 return {kind:'subcontract-grains-v1',prototypeOnly:true,partialProjection:true,objectKey,handover,originalPresent,physicalEffect,returned,auxState,pricingScope,
  order:{table:'subcontract_order',key:objectKey+':ORDER',title:'工序委外单的实际字段待读取',values:{}},
  dispatch:{table:'subcontract_dispatch',key:objectKey+':DISPATCH',title:'实际外发头与固定协议待读取',values:{}},
  auxSupply:{table:'subcontract_aux_material',key:objectKey+':AUX-SUPPLY',title:'独立辅料供应部分例值',values:{ownership_kind:'self',ownership_party_id:null,included_in_price:false,quantity:'100.000000'}},
  responsibilityExample:{dispatched:200,returned:returned==='closed'?190:150,approvedLoss:returned==='closed'?10:0,remaining:returned==='closed'?0:50},
  responsibilityActual:null,sourceAllocationCollection:'not_read',receiptCollection:'not_read',handoverCollection:'not_read',
  auxExample:{supplied:100,consumed:30,returned:10,physicalRemaining:60,blocked:auxState==='pending'||auxState==='unknown'},
  auxMovementCollection:'not_read',pricingExample:{originalCostBasis:1000,candidate:pricingValue,delta:pricingValue===null?null:pricingValue-1000},
  currentPricingRevision:'not_read',newInventoryTransactions:[],newReceipts:[],newPayments:[]};
}

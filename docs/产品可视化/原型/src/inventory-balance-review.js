export function inventoryBalanceObjectReview(objectKey,{lineage=false,mode='incomplete'}={}){
 return {kind:'inventory-balance-grains-v1',prototypeOnly:true,partialProjection:true,objectKey,lineage,mode,totalAcrossStatuses:80,availableBucket:70,holdBucket:10,reservedAggregate:30,exampleFree:40,runtimeAvailability:null,
  balances:[{table:'inventory_balance',key:objectKey+':AVAILABLE',title:'可用质量桶的部分读取',values:{owner_partner_id:null,stock_status:'available',quantity:'70.000000'}},{table:'inventory_balance',key:objectKey+':HOLD',title:'隔离质量桶的部分读取',values:{owner_partner_id:null,stock_status:'hold',quantity:'10.000000'}}],
  reservationCollection:'not_read',dimensionCollection:'not_read',transactionCollection:'not_read',inventoryMutation:false};
}

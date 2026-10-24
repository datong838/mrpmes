export function warehouseShipmentReview(objectKey){
 return {kind:'warehouse-shipment-grains-v1',prototypeOnly:true,partialProjection:true,objectKey,unitSymbol:'kg',approved:100,posted:60,remaining:40,
  prepared:{quantity:40,pieces:20,materialized:false},
  sections:[
   {id:'headers',title:'通知与实际发货头',records:[
    {table:'delivery_notice',key:objectKey+':NOTICE-01',title:'批准通知的读取位置',values:{}},
    {table:'delivery',key:objectKey+':SHIP-01',title:'已发生发货的头记录示例',values:{shipment_kind:'notice'}}
   ]},
   {id:'actual',title:'已发生的发货原行',records:[
    {table:'delivery_line',key:objectKey+':SHIP-LINE-01',title:'已发生的原分量示例',values:{quantity:'60.000000'}}
   ]},
   {id:'prepare',title:'本次拣配准备',records:[]}
  ],knownDesignIssue:'VIS-DB-0001'};
}

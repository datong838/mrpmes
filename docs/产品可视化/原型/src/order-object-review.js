// A partial, synthetic read projection. Missing members mean not read, never DB NULL/0.
export function orderObjectReview(objectKey,series='A'){
 const a=series==='A',q=a?100:50;
 const fulfillment=a?[{table:'order_commitment_fulfillment_allocation',key:objectKey+':SHIP-A-01',title:'正发货原分量示例',values:{event_kind:'shipment',quantity:'60.000000'}}]:[];
 const closure=a?[{table:'order_commitment_closure_movement',key:objectKey+':CLOSE-A-01',title:'关闭原分量示例',values:{kind:'close',quantity:'10.000000'}}]:[];
 const f=fulfillment.reduce((n,r)=>n+Number(r.values.quantity),0),c=closure.reduce((n,r)=>n+Number(r.values.quantity),0);
 return {kind:'order-grains-v1',prototypeOnly:true,partialProjection:true,objectKey,series,unitSymbol:'kg',totals:{q,f,c,r:q-f-c},sections:[
  {id:'document',title:'订单与订单行',records:[
   {table:'sales_order',key:objectKey+':ORDER',title:'同一订单头',values:{order_no:objectKey+':ORDER'}},
   {table:'sales_order_line',key:objectKey+':LINE-01',title:'同一订单行',values:{due_on:'2026-10-25'}}
  ]},
  {id:'commitment',title:'所选承诺批次',records:[
   {table:'order_commitment_series',key:objectKey+':SERIES-'+series,title:'独立批次 '+series,values:{lifecycle_state:'active'}},
   {table:'order_commitment',key:objectKey+':COMMITMENT-'+series,title:'本例当前承诺量',values:{quantity:q.toFixed(6)}}
  ]},
  {id:'fulfillment',title:'履约原分量',records:fulfillment},
  {id:'closure',title:'关闭与恢复原分量',records:closure}
 ]};
}

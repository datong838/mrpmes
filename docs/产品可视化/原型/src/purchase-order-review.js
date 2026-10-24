export function purchaseOrderObjectReview(objectKey,{alloc='two',priceState='pending'}={}){
 const record=(table,key,title,values={})=>({table,key:objectKey+':'+key,title,values});
 const price=priceState==='free'?'0.0000':priceState==='confirmed'?'25.0000':null;
 return {kind:'purchase-order-grains-v1',objectKey,prototypeOnly:true,partialProjection:true,alloc,priceState,
  order:record('purchase_order','ORDER','采购头原币的部分独立例',{currency_code:'CNY'}),
  line:{...record('purchase_order_line','LINE','采购主行及价状态的部分独立例',{quantity:'100.000000',...(['pending','confirmed','free'].includes(priceState)?{price_state:priceState==='pending'?'pending':'confirmed'}:{})}),displayOnly:{uom_id:'kg（主量纲示意，真实单位身份未读）'}},
  allocationExamples:alloc==='two'?[{label:'需求A示意',requestQuantity:'60.000000',orderQuantity:'60.000000'},{label:'需求B示意',requestQuantity:'40.000000',orderQuantity:'40.000000'}]:[],
  priceExample:{state:priceState==='pending'?'pending':['confirmed','free'].includes(priceState)?'confirmed':null,unitPrice:price,free:priceState==='free'},
  receiptExample:{ordered:100,received:80,notReceived:20,qualified:70,quarantined:10},
  actualAllocationCollection:'not_read',actualReceiptCollection:'not_read',actualCurrentCommercial:null,
  actualReleaseEligible:null,actualRemainingQuantity:null,newOrders:[],newAllocations:[],newReceipts:[],newCommercialRevisions:[],newPayments:[]};
}

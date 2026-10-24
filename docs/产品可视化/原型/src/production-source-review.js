export function materialGapExample({adopted=false,late=false}={}){
 const converted=adopted===true,effectiveLate=converted&&late===true,newSupply=converted?50:0,onTimeSupply=converted?(effectiveLate?40:50):0;
 return {demand:100,stock:20,originalSupply:30,newSupply,onTimeSupply,lateSupply:effectiveLate?10:0,gap:100-20-30-onTimeSupply,adopted:converted,effectiveLate,uom:'kg'};
}
export function productionSourceObjectReview(objectKey,{origin='order',adopted=false,late=false}={}){
 const record=(table,key,title,values)=>({table,key:objectKey+':'+key,title,values}),stock=origin==='stock';
 const source=(key,quantity)=>record('production_source_origin',key,'逐原来源行的部分出生粒度示例',{
  source_kind:stock?'stock':'sales_order',source_quantity:quantity,
  ...(stock?{sales_order_line_id:null,order_allocation_id:null,stock_reason:'库存缓冲备货（合成意图例，不代批准）'}:{stock_reason:null})
 });
 return {kind:'production-source-grains-v1',prototypeOnly:true,partialProjection:true,objectKey,stock,
  order:{...record('production_order','ORDER','生产主量的部分独立例',{planned_qty:'100.000000'}),displayOnly:{uom_id:'kg（量纲示意，真实单位身份未读）'}},
  originExamples:stock?[source('ORIGIN-STOCK','100.000000')]:origin==='order'?[source('ORIGIN-A','60.000000'),source('ORIGIN-B','40.000000')]:[],
  currentAllocation:record('order_allocation','CURRENT-ALLOCATION','当前需求分配尚未读取',{}),
  gapExample:materialGapExample({adopted,late}),actualOriginCollection:'not_read',actualAllocationCollection:'not_read',actualApprovalBinding:null,actualCurrentCustomerScope:null,actualReleaseEligible:null,actualSourceMappings:'not_read',
  newOrders:[],newOrigins:[],newAllocations:[],newPurchases:[],newAssignments:[],inventoryChanged:false};
}

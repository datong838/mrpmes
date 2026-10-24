export function fulfillmentRiskObjectReview(objectKey,{risk='material'}={}){
 const record=(table,key,title)=>({table,key:objectKey+':'+key,title,values:{}});
 return {kind:'fulfillment-risk-grains-v1',objectKey,prototypeOnly:true,partialProjection:true,
  selectedRisk:['material','quality','shipment','handoff'].includes(risk)?risk:null,
  action:record('sales_order_action','ACTION','订单暂停关闭重开原事实尚未读取'),
  occurrence:record('physical_occurrence_case','OCCURRENCE','发生确信与入账状态尚未读取'),
  application:record('physical_application','APPLICATION','受控真实效果及原回执尚未读取'),
  commitmentExample:{quantity:100,fulfilled:60,closed:20,remaining:20},
  actualMaterialGap:null,actualQualityEligibility:null,actualShipment:null,actualCustomerAcceptance:null,
  actualHandoffAcceptance:null,actualInvoiceEligibility:null,
  newOrderActions:[],newPhysicalApplications:[],newShipments:[],newHandoffs:[],newInvoices:[]};
}

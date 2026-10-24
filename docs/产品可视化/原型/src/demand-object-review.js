export const demandKinds={forecast:'预测客户需求',firm:'正式客户需求',stock_authorized:'客户授权备货',sample:'样品需求',customer_material:'客户来料需求',internal_replenishment:'独立内部补库'};
export function salesDemandReview(value){const raw=value.trim(),validShape=/^(?:0|[1-9][0-9]{0,13})(?:\.[0-9]{1,6})?$/.test(raw),proposed=validShape?Number(raw):null;return {original:300,converted:120,available:180,uom:'件',proposed,valid:proposed!==null&&proposed>0&&proposed<=180}}
export function demandObjectReview(objectKey,{demandKind='forecast',conversion='120'}={}){
 const example=salesDemandReview(conversion),kindKnown=Object.hasOwn(demandKinds,demandKind);
 const record=(table,key,title,values)=>({table,key:objectKey+':'+key,title,values});
 return {kind:'demand-grains-v1',prototypeOnly:true,partialProjection:true,objectKey,demandKind,
  demand:record('demand_request','DEMAND','原需求量与用途的部分例值',{quantity:'300.000000',...(kindKnown?{kind:demandKind}:{}),...(demandKind==='internal_replenishment'?{partner_id:null}:{})}),
  revision:record('demand_request_revision','REVISION','固定需求修订实际授权待读取',{quantity:'300.000000'}),
  partner:demandKind==='internal_replenishment'?null:record('business_partner','PARTNER','实际客户身份尚未读取',{}),
  conversion:record('demand_conversion','CONVERSION','转单原事实与反向引用尚未读取',{}),
  example:{...example,netClosed:0,remainingAfter:example.valid?Math.round((180-example.proposed)*1e6)/1e6:null},
  actualCurrentRevisionId:null,actualAuthorization:null,actualConversionCollection:'not_read',actualClosureCollection:'not_read',actualRemaining:null,
  newOrders:[],newConversions:[],newClosures:[],automaticallyConfirmed:false};
}

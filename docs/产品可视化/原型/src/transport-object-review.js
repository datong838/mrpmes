export function transportObjectReview(objectKey,{stop='unconfirmed'}={}){
 const record=(table,key,title)=>({table,key:objectKey+':'+key,title,values:{}});
 return {kind:'transport-grains-v1',objectKey,prototypeOnly:true,partialProjection:true,stop,
  trip:record('transport_trip','TRIP','真实车次与当前路线尚未读取'),
  delivery:record('delivery_line','DELIVERY','原发货行与批次尚未读取'),
  quantityExample:stop==='partial'?{loaded:100,unloaded:90,accepted:60,refused:30,shortage:10,uom:'件（独立原量例）'}:null,
  freightExample:{charge:'150.0000',credit:'50.0000',net:'100.0000',currency:'CNY'},
  actualTransportEffects:'not_read',actualResponsibilityDAG:'not_read',actualCustomerAcceptance:null,
  actualLoadedWeightKg:null,actualCapacityDecision:null,actualReturnReceipt:null,actualExpenseApplication:null,actualPayment:null,
  newTrips:[],newAdmissions:[],newShipments:[],newReturns:[],newExpenseApplications:[],newPayments:[]};
}

export function dispatchObjectReview(objectKey,{resourceCase='multi'}={}){
 const record=(table,key,title,values={})=>({table,key:objectKey+':'+key,title,values});
 return {kind:'dispatch-grains-v1',objectKey,prototypeOnly:true,partialProjection:true,
  manual:resourceCase==='manual',
  assignment:record('schedule_assignment','ASSIGNMENT','固定派工结果尚未读取'),
  booking:record('resource_booking','BOOKING','逐资源预约片尚未读取'),
  material:record('schedule_assignment_material','MATERIAL','材料预留的部分独立例',{reserved_qty:'30.000000'}),
  materialExample:{stock:80,reserved:30,balance:50,uom:'kg'},
  actualAssignmentRevision:null,actualBookingCollection:'not_read',actualMaterialCollection:'not_read',
  actualOccupancy:null,actualStartEligible:null,actualPhysicalStock:null,
  newAssignments:[],newBookings:[],newReservations:[],inventoryChanged:false};
}

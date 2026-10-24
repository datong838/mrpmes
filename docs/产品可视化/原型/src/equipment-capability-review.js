export function equipmentCapabilityObjectReview(objectKey,{definition='unavailable',capacityMode='shared',capacity='2',commission='none'}={}){
 const rec=(table,title)=>({table,key:objectKey+':'+table,title,values:{}});
 const qty=typeof capacity==='string'&&/^\d{1,8}(?:\.\d{1,6})?$/.test(capacity)?Number(capacity):null;
 return {kind:'equipment-capability-grains-v1',objectKey,prototypeOnly:true,partialProjection:true,
  definitionExample:definition,commissionExample:commission,
  equipment:rec('equipment','原设备定义字段与真实发布来源尚未读取'),
  operation:rec('equipment_operation','原工序能力与换型依据尚未读取'),
  resource:rec('production_resource','原资源身份及当前日历能力头尚未读取'),
  capacity:rec('resource_capacity_revision','原并发容量与有效窗尚未读取'),calendar:rec('resource_calendar_revision','原日历覆盖与时区尚未读取'),
  commissioning:rec('equipment_commissioning','原投用核验与真实时间尚未读取'),
  qualification:rec('equipment_qualification_control','当前技术资格尚未读取'),
  capacityExample:{mode:capacityMode==='exclusive'?'exclusive':'shared_quantity',capacity_qty:capacityMode==='exclusive'?null:qty,existingBooking:2,actualHold:1,minimum:3,sufficient:capacityMode==='exclusive'?null:qty===null?null:qty>=3},
  unknownStandardRateExample:{capacity_per_hour:null,capacity_uom_id:null},
  actualPublishedDefinition:null,actualAvailableCapacity:null,actualTechnicalQualification:null,
  newDefinitions:[],newCapacities:[],newCalendars:[],newCommissionings:[],newBookings:[]};
}

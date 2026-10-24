export function equipmentRestorationObjectReview(objectKey,{basis='different',safety='pass',functional='unknown',independent=false,clear=false,window='expired',fieldState='unknown',downtime='known'}={}){
 const rec=(table,title,key=table)=>({table,key:objectKey+':'+key,title,values:{}});
 return {kind:'equipment-restoration-grains-v1',objectKey,prototypeOnly:true,partialProjection:true,
  scenario:{basis,safety,functional,independent,clear,window,fieldState,downtime},
  safetyAcceptance:rec('equipment_acceptance','原安全验收、依据与自然人尚未读取','safety'),
  functionAcceptance:rec('equipment_acceptance','原功能验收、依据与自然人尚未读取','function'),
  restoration:rec('equipment_restoration','原有限恢复范围与时窗尚未读取'),
  qualification:rec('equipment_qualification_control','当前技术资格与原恢复依赖尚未读取'),
  downtime:rec('equipment_downtime','原实际停机起止尚未读取'),
  downtimeUnionExample:downtime==='known'?{intervals:[[8,10],[9,11]],unavailableHours:3,responsibilityHours:4}:null,
  actualTechnicalEligibility:null,actualFieldAvailability:null,actualDowntimeHours:null,
  newAcceptances:[],newRestorations:[],newEndedDowntimes:[],newDeviceCommands:[],newSchedules:[]};
}

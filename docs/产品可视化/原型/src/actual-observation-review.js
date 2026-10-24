export function actualObservationObjectReview(objectKey,{observation='unknown',cleared=false}={}){
 const record=(table,key,title,values={})=>({table,key:objectKey+':'+key,title,values});
 const historical=observation==='historical',idle=observation==='idle',unassigned=observation==='unassigned';
 const values=historical?{observed_state:'occupied',adopted_to_current:false}:idle?{observed_state:'idle',adopted_to_current:true}:unassigned?{observed_state:'occupied'}:{};
 const current=cleared===true?'unknown':idle?'idle':unassigned?'occupied':'unknown';
 return {kind:'actual-observation-grains-v1',objectKey,prototypeOnly:true,partialProjection:true,
  observation:record('resource_actual_observation','OBSERVATION',historical?'历史未采纳观察的部分独立例':idle?'新完整空闲观察的部分独立例':unassigned?'未归属占用观察的部分独立例':'真实观察尚未读取',values),
  restriction:record('physical_restriction','RESTRICTION','有据管理限制尚未读取'),
  occurrence:record('physical_occurrence_case','OCCURRENCE','已发生事实导航三轴尚未读取'),
  currentExample:current,historical,idle,unassigned,clearedExample:cleared===true,
  actualCurrentState:null,actualHoldCollection:'not_read',actualRestrictionCollection:'not_read',
  actualNewIdleObservation:null,actualOccurrenceVerification:null,actualPosting:null,
  newObservations:[],newHolds:[],newClearResolutions:[],newApplications:[],physicalStockChanged:false};
}

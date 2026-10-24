export function moldCustodyObjectReview(objectKey,{transfer='dispatched'}={}){
 const modern=['prepared','dispatched','received'].includes(transfer),dispatched=['dispatched','received'].includes(transfer);
 const event=(kind,label)=>({table:'mold_custody_event',key:objectKey+':'+kind,title:label,values:{event_kind:kind}});
 return {kind:'mold-custody-grains-v1',prototypeOnly:true,partialProjection:true,objectKey,transfer,modern,
  task:modern?{table:'mold_custody_transfer',key:objectKey+':TRANSFER',title:'交接任务阶段的部分读取',values:{transfer_state:transfer,...(transfer!=='received'?{receive_event_id:null}:{})}}:null,
  control:modern?{table:'mold_custody_control',key:objectKey+':CONTROL',title:'当前真实保管头字段待读取',values:{}}:null,
  eventExamples:modern&&dispatched?[event('custody_dispatched','真实发出类型的部分示例'),...(transfer==='received'?[event('custody_received','真实接收类型的部分示例')]:[])]:[],
  eventCollection:'not_read',actualDirection:null,actualCurrentLocation:null,actualCurrentHolder:null,productionEligibility:null,
  newTransfers:[],newEvents:[],replayedPhysicalMovement:false};
}

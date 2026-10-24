/** Partial synthetic read projection. Never materializes a usage interval or a receipt. */
export function energyCounterDemo({from,to,modulus,wraps,multiplier,complete}){
 const raw=to-from;return {raw,quantity:complete?(raw+(modulus||0)*(wraps||0))*multiplier:null};
}
export function energyReadingObjectReview(objectKey,{counter='unknown',measurement='actual',confirmation='none',configuration='old',namespace='historical'}={}){
 const from=counter==='normal'?1200:950,to=counter==='normal'?1300:50;
 const meter=energyCounterDemo({from,to,modulus:1000,wraps:counter==='normal'?0:1,multiplier:2,complete:counter!=='unknown'});
 const state=confirmation==='none'?'unconfirmed':confirmation==='withdrawn'?'withdrawn':'confirmed';
 const confirmed=confirmation==='confirmed',corrected=confirmation==='corrected';
 return {kind:'energy-reading-grains-v1',prototypeOnly:true,partialProjection:true,objectKey,counter,measurement,confirmation,configuration,namespace,from,to,raw:meter.raw,trialQuantity:meter.quantity,confirmedUsage:null,
  observations:[{table:'energy_reading_data',key:objectKey+':OBS-FROM',title:'前端点的原观察',values:{cumulative_value:from.toFixed(6),measurement_kind:measurement}},{table:'energy_reading_data',key:objectKey+':OBS-TO',title:'后端点的原观察',values:{cumulative_value:to.toFixed(6),measurement_kind:measurement}}],
  control:{table:'energy_reading_control',key:objectKey+':CONTROL-TO',title:'后端点当前确认控制',values:{state,...(state==='confirmed'?{}:{current_revision_id:null})}},
  revisions:confirmed||corrected?[{table:'energy_reading_revision',key:objectKey+':REV-TO',title:corrected?'后端点更正确认的部分读取':'后端点当前确认的部分读取',values:confirmed?{measurement_kind:measurement==='actual'?'measured':'estimated',cumulative_value:to.toFixed(6)}:{}}]:[],
  revisionCollection:confirmation==='withdrawn'?'history_not_read':confirmation==='none'?'no_current_confirmation':'partial_current',
  segment:{table:'energy_channel_segment',key:objectKey+':SEG-AT-OBS',title:'原测量时刻的倍率片段',values:{multiplier:'2.000000'}},
  transition:counter==='wrap'?{kind:'rollover',wrap_count:1,modulus:'1000.000000'}:null,
  transitionReadState:counter==='unknown'?'evidence_missing':counter==='normal'?'not_needed_in_same_epoch_case':'partial_rollover',
  usageIntervals:[],usageCollection:'not_created_in_demo'};
}

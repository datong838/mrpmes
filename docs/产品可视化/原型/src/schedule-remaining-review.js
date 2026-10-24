const SCALE=1000000n;
function quantity(value){
 if(typeof value!=='string'||! /^(?:0|[1-9]\d{0,13})(?:\.\d{1,6})?$/.test(value.trim()))return null;
 const [whole,fraction='']=value.trim().split('.');return BigInt(whole)*SCALE+BigInt(fraction.padEnd(6,'0'));
}
function decimal(value){return String(value/SCALE)+(value%SCALE?'.'+String(value%SCALE).padStart(6,'0').replace(/0+$/,''):'');}
export function remainingQuantityTrial({closeQty='35',reopenQty='5',scope='complete'}={}){
 const close=quantity(closeQty),reopen=quantity(reopenQty),complete=scope==='complete';
 return {complete,proposedReopen:reopen===null?null:decimal(reopen),closeValid:complete&&close!==null&&close>0n&&close<=30n*SCALE,
  reopenValid:complete&&reopen!==null&&reopen>0n&&reopen<=20n*SCALE,
  closeAfter:complete&&close!==null&&close>0n&&close<=30n*SCALE?decimal(30n*SCALE-close):null,
  effectiveCancellation:complete&&reopen!==null&&reopen>0n&&reopen<=20n*SCALE?decimal(20n*SCALE-reopen):null};
}
export function scheduleRemainingObjectReview(objectKey,options={}){
 const trial=remainingQuantityTrial(options),record=(table,key,title,values={})=>({table,key:objectKey+':'+key,title,values});
 const unknown={fulfilled_qty:null,closed_qty:null,transferred_qty:null,remaining_qty:null};
 const known={fulfilled_qty:'40.000000',closed_qty:'20.000000',transferred_qty:'10.000000',remaining_qty:'30.000000'};
 return {kind:'schedule-remaining-grains-v1',prototypeOnly:true,partialProjection:true,objectKey,trial,
  balance:record('schedule_remaining_balance','BALANCE','原任务余量的独立例',trial.complete?known:unknown),
  snapshot:record('schedule_action_snapshot','SNAPSHOT','本次真实作用域尚未读取'),
  closure:record('schedule_closure_capacity','CLOSURE','原关闭额度尚未读取'),
  intent:record('schedule_reopen_capacity','INTENT','独立已恢复5且已采纳3+2的耗尽例',{quantity:'5.000000',used_qty:'5.000000'}),
  actualActionEligible:null,actualRemaining:null,actualClosureCapacity:null,actualIntentCapacity:null,
  newClosures:[],newReopens:[],newConsumptions:[],oldClosedChanged:false,physicalStockChanged:false};
}

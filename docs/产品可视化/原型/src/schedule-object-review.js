export function scheduleSimulationState(value){return value==='feasible'?'feasible':value==='incomplete'?'incomplete':['infeasible','timeout'].includes(value)?'blocked':null}
export function scheduleObjectReview(objectKey,{snapshot='incomplete',simulation='none',candidate='A',frozenCandidate='A',hard='material'}={}){
 const state=scheduleSimulationState(simulation);
 return {kind:'schedule-grains-v1',prototypeOnly:true,partialProjection:true,objectKey,snapshot,simulation,candidate,frozenCandidate,hard,
  inputSnapshot:{table:'schedule_input_snapshot',key:objectKey+':SNAPSHOT',title:'原冻结输入的部分读取位置',values:{}},
  simulationRecord:state?{table:'schedule_simulation',key:objectKey+':SIMULATION',title:'本例已结束求解的部分状态',values:{state}}:null,
  inputSourceCollection:'not_read',candidateRows:'not_read',releaseCollection:'not_read',formalReleaseEligible:null,
  exampleCandidateSame:candidate===frozenCandidate,newBookings:[],newReservations:[],inventoryMutation:false};
}

export function qualityDecision({complete,knownFail,criterion,allSatisfied}){return !complete?'incomplete':knownFail?'rejected':!criterion?'recorded':allSatisfied?'accepted':'incomplete'}
export function qualityObservationObjectReview(objectKey,{attempt='reserved',rawKind='zero',complete=false,knownFail=true,criterion=true,satisfied=false,compatible=false}={}){
 const measured=['zero','false'].includes(rawKind),kind=measured?'measured':rawKind==='missing'?'missing':'not_applicable';
 return {kind:'quality-observation-grains-v1',prototypeOnly:true,partialProjection:true,objectKey,attempt,rawKind,complete,knownFail,criterion,satisfied,compatible,decision:qualityDecision({complete,knownFail,criterion,allSatisfied:satisfied}),
  rawExample:{hasValue:measured,value:rawKind==='zero'?0:rawKind==='false'?false:undefined,valueKind:rawKind==='zero'?'numeric':rawKind==='false'?'boolean':null},
  piece:{table:'quality_sample_piece',key:objectKey+':PIECE',title:'样件身份的部分读取',values:{}},
  pieceControl:{table:'quality_sample_piece_control',key:objectKey+':PIECE-CONTROL',title:'物理与保管当前状态',values:{}},
  observation:{table:'quality_observation',key:objectKey+':OBS',title:'当前所选原观察类型的部分读取',values:{observation_kind:kind}},
  outcomes:attempt==='failed_damaged'?[{table:'quality_measurement_attempt_piece_outcome',key:objectKey+':DAMAGED-OUTCOME',title:'本例失败且损坏的逐件部分读取',values:{physical_effect:'damaged',operator_identity_state:'unknown',actual_operator_id:null}}]:[],
  outcomeCollection:attempt==='failed_damaged'?'partial_damaged_case':'not_read',formalResultSetCreated:false,releaseGranted:false};
}

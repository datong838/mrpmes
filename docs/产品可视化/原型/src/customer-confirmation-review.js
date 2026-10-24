export function customerConfirmationObjectReview(objectKey,{confirmation='incomplete',oneSignalResolved=false}={}){
 const adverse=confirmation==='adverse',record=(table,key,title,values)=>({table,key:objectKey+':'+key,title,values});
 return {kind:'customer-confirmation-grains-v1',prototypeOnly:true,partialProjection:true,objectKey,confirmation,
  observation:record('customer_engineering_response_observation','OBSERVATION','原回复观察的部分合成例',{claimed_decision:'conditional',received_at:'2026-10-21T08:30:00+08:00'}),
  fact:record('customer_engineering_confirmation_fact','FACT','已正式接受的客户决定尚未读取',{}),
  case:record('customer_engineering_confirmation_case','CASE','当前案件及不利信号的部分读取',adverse?{has_pending_adverse_signal:true}:{}),
  signalExample:adverse?[{key:'示例信号A',resolved:oneSignalResolved===true},{key:'示例信号B',resolved:false}]:[],
  actualCustomerRespondedAt:null,actualAuthority:null,actualVerification:null,actualConditions:'not_read',actualSignals:'not_read',actualCurrentFact:null,actualPurposeEligibility:null,actualFormalApplication:null,
  newFacts:[],newResolutions:[],newApplications:[],automaticallyGranted:false};
}

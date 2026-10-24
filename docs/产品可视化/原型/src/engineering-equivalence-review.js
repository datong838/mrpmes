export function scopeTruthExample(mode,values){
 if(!Array.isArray(values)||!values.length||values.some(v=>v!==true&&v!==false&&v!==null))return null;
 if(mode==='all_dimensions_any_within')return values.includes(false)?false:values.includes(null)?null:true;
 if(mode==='any_dimension_any_member')return values.includes(true)?true:values.includes(null)?null:false;
 return null;
}
export function engineeringEquivalenceObjectReview(objectKey,{purpose='statistics',scope='unknown',evidence=false,cut='unreleased',fresh=true}={}){
 return {kind:'engineering-equivalence-grains-v1',prototypeOnly:true,partialProjection:true,objectKey,purpose,scope,evidence:evidence===true,cut,fresh:fresh===true,
  conversion:{table:'engineering_bundle_conversion',key:objectKey+':CONVERSION',title:'实际整包转换与生效时刻待读取',values:{}},
  exactExample:{forward:{numerator:'3',denominator:'1'},reverse:{numerator:'1',denominator:'3'},indirectProduct:'6',directProduct:'5'},
  scopeExamples:[{site:true,position:null},{site:false,position:null},{site:true,position:false}].map(row=>({...row,and:scopeTruthExample('all_dimensions_any_within',[row.site,row.position]),or:scopeTruthExample('any_dimension_any_member',[row.site,row.position])})),
  windowExample:{zone:'UTC+08:00',from:'10:15:00',to:'11:00:00',points:[{at:'10:14:59',applies:false},{at:'10:15:00',applies:true},{at:'11:00:00',applies:false}]},
  actualSourceRevision:null,actualTargetRevision:null,actualBinding:null,actualScopeMembers:'not_read',actualMatchPolicy:null,actualCurrentEligibility:null,actualAppliedTaskVersions:'not_read',
  newRules:[],newBindings:[],newMembers:[],newTaskApplications:[],oldFactsRewritten:false,physicalSubstitutionExecuted:false};
}

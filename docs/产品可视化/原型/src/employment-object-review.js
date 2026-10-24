// Local review examples only. Relative windows are not physical timestamptz source values.
export function employmentObjectReview(objectKey,{assignment='adjacent',member='gap',qualification='oneDay'}={}){
 const windows=assignment==='overlap'?[[480,660],[600,1080]]:[[480,600],[600,1080]];
 const overlapMinutes=Math.max(0,Math.min(windows[0][1],windows[1][1])-Math.max(windows[0][0],windows[1][0]));
 return {kind:'employment-grains-v1',prototypeOnly:true,partialProjection:true,objectKey,assignment,member,qualification,
  comparison:{relativeMinutes:windows,overlapMinutes,sameEmployerPrimary:assignment!=='concurrent',conclusion:assignment==='concurrent'?'policy_required':overlapMinutes?'conflict':'adjacent'},
  memberExample:{segments:[[1,10],[15,31]],queryDay:member==='gap'?12:16,inRange:member!=='gap',actualResolutionCollection:'not_read'},
  qualificationExample:{validFrom:'2026-10-22',validTo:qualification==='open'?null:'2026-10-22',invalidInstantInput:qualification==='instant',actualQualificationIdentity:'not_read'},
  employee:{table:'employee',key:objectKey+':IDENTITY',title:'稳定员工身份与行政归口',values:{}},
  assignmentRecord:{table:'employment_assignment',key:objectKey+':ASSIGNMENT',title:'原始任职记录（未读取具体业务字段）',values:{}},
  scope:{table:'employment_assignment_scope',key:objectKey+':SCOPE',title:'任职岗位、厂区与班组范围',values:{}},
  control:{table:'employment_assignment_control',key:objectKey+':CONTROL',title:'全任职控制帧（真实版本待核）',values:{}},
  contract:{table:'employment_contract',key:objectKey+':CONTRACT',title:'原雇佣合同（原件未读取）',values:{}},
  segmentCollection:'not_read',renewalCollection:'not_read',newAssignments:[],newQualifications:[],originalAssignmentMutated:false,historicalLaborRewritten:false};
}

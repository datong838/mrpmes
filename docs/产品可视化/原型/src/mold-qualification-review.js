export const qualificationBasisLabels={initial_definition:'首次定义验收',maintenance:'维修后的独立复验',reactivation:'报废再评估后再资格',technical_observation:'纯技术观察'};
export const qualificationDecisionLabels={accepted:'正向验收结论示例',rejected:'驳回结论示例',restricted:'限制结论示例'};
export function qualificationPathPreview(basis,decision){
 if(!Object.hasOwn(qualificationBasisLabels,basis)||!Object.hasOwn(qualificationDecisionLabels,decision))return {effect:'unresolved',title:'分支未明确，继续核对',grantsExecution:false};
 if(decision!=='accepted')return {effect:'not_granted',title:'负结论不授生产资格',grantsExecution:false};
 if(basis==='maintenance')return {effect:'awaiting_maintenance_restore',title:'仍须独立办理维修后恢复',grantsExecution:false};
 if(basis==='technical_observation')return {effect:'not_granted',title:'纯观察不授生产资格',grantsExecution:false};
 return {effect:basis==='initial_definition'?'conditional_initial':'conditional_reactivation',title:'只有全部当前条件核实后才可能授资格',grantsExecution:false};
}
export function moldQualificationObjectReview(objectKey,{basis='initial_definition',decision='accepted',guarantee='unknown'}={}){
 const record=(table,key,title,values)=>({table,key:objectKey+':'+key,title,values});
 return {kind:'mold-qualification-grains-v1',prototypeOnly:true,partialProjection:true,objectKey,basis,decision,
  mold:record('mold','ASSET','实体模具部分例值；不是完整定义修订',{cavity_count:2,owner_partner_id:null}),
  acceptance:record('mold_acceptance','ACCEPTANCE','真实验收原记录尚未读取',{}),
  guarantee:guarantee==='known'?record('mold_guarantee_revision','GUARANTEE','独立保证条款部分例值',{trial_count:2,guaranteed_tonnes:'10.000000',guarantee_end:null}):null,
  guaranteeCollection:'not_read',compatibilityCollection:'not_read',actualDefinitionRevisionId:null,actualDefinitionHistory:'not_read',
  actualQualification:null,actualCurrentState:null,actualInspection:null,actualTrialReports:'not_read',
  pathPreview:qualificationPathPreview(basis,decision),newAcceptances:[],newInspections:[],newDraftConversions:[],physicalMovement:false};
}

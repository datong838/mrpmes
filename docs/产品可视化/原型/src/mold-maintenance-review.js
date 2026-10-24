export function moldMaintenanceObjectReview(objectKey,{life='unknown',expense='not_authorized'}={}){
 const expenseView=expense==='not_authorized'?{kind:'withheld'}:expense==='unknown'?{kind:'unknown',amount:null}:expense==='no_charge'?{kind:'no_charge',amount:'0.0000',currency:'CNY'}:expense==='actual'?{kind:'actual',amount:'360.0000',currency:'CNY'}:{kind:'withheld'};
 return {kind:'mold-maintenance-grains-v1',prototypeOnly:true,partialProjection:true,objectKey,life,
  use:{table:'mold_use',key:objectKey+':USE',title:'本次使用计重的部分例值',values:{output_weight_kg:'400.000000',life_weight_kg:'400.000000',life_weight_basis:'measured_output'}},
  request:{table:'mold_maintenance_request',key:objectKey+':REQUEST',title:'维护计划与实际批准待读取',values:{}},
  maintenance:{table:'mold_maintenance',key:objectKey+':MAINTENANCE',title:'实际维护状态和时点待读取',values:{}},
  lifeExample:{cycles:12,weightKg:400,openingCycles:life==='known'?100:null,openingKg:life==='known'?2000:null,totalCycles:life==='known'?112:null,totalKg:life==='known'?2400:null},
  lifeEventCollection:'not_read',maintenanceEventCollection:'not_read',expenseAllocationCollection:'not_read',expenseView,
  reassessmentActual:'not_read',technicalReady:null,newUseEvents:[],newMaintenanceEvents:[],newExpenseAllocations:[],newReassessments:[]};
}

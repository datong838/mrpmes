export function payrollDraftObjectReview(objectKey,{sourceComplete=false,component='subtract',share='valid',retired=true}={}){
 const record=(table,title)=>({table,key:objectKey+':'+table,title,values:{}});
 const a=40,b=share==='valid'?20:30;
 return {kind:'payroll-draft-grains-v1',objectKey,prototypeOnly:true,partialProjection:true,
  sourceCompleteExample:sourceComplete,componentExample:component,retiredExample:retired,
  run:record('payroll_run','原工资草算批次与币种尚未读取'),line:record('payroll_line','原工资项目、规则与计算档尚未读取'),
  commission:record('commission_run','原提成批次与固定日息依据尚未读取'),
  commissionLine:record('commission_line','原来源债务与分项提成尚未读取'),
  expenseAllocation:record('commission_expense_allocation','原费用基数与期间化尚未读取'),
  sharingExample:{actualMinutes:60,allocatedA:a,allocatedB:b,totalAllocated:a+b,conserved:a+b===60},
  componentSignExample:{stored:10,netEffect:component==='subtract'?-10:component==='notnet'?0:null},
  actualPayrollTotal:null,actualCommissionTotal:null,actualSourceCompleteness:null,
  newRuns:[],newStatements:[],newLiabilityBases:[],newPayments:[]};
}

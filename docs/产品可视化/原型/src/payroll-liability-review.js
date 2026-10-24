export function payrollDemoLiability({published,draft,paid,draftPublished}){const currentBasis=draftPublished?draft:published;if(typeof currentBasis!=='number'||!Number.isFinite(currentBasis))return {currentBasis:null,remaining:null};return {currentBasis,remaining:typeof paid==='number'&&Number.isFinite(paid)?currentBasis-paid:null}}
export function payrollObjectReview(objectKey,{draftText='85',stage='draft',paymentMode='allocate',paymentKnown=false,caseMode=false}={}){
 const draft=String(draftText).trim()!==''&&Number.isFinite(Number(draftText))?Number(draftText):null;
 const budget=payrollDemoLiability({published:80,draft,paid:70,draftPublished:stage==='published'});
 return {kind:'payroll-liability-grains-v1',prototypeOnly:true,partialProjection:true,objectKey,draft,stage,paymentMode,paymentKnown,caseMode,...budget,paidNet:70,currency:'CNY',
  originalStatement:{table:'payroll_employee_statement',key:objectKey+':ORIGINAL-STMT',title:'原已发布工资单的部分读取',values:{net_payable_amount:'80.0000'}},
  control:{table:'payroll_liability_control',key:objectKey+':LIABILITY',title:'稳定工资义务当前引用',values:{}},
  run:{table:'payroll_run',key:objectKey+':RUN',title:'所选工资运行的部分读取',values:{}},
  allocationCollection:'not_read',newAllocations:[],newPaymentSent:false};
}

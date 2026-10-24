export function paymentDemoBudget({payment,allocated,direct,payroll}){return payment-allocated-direct-payroll}
export function paymentObjectReview(objectKey,proposedText,recipient='unknown'){
 const available=paymentDemoBudget({payment:100,allocated:0,direct:60,payroll:20});
 const proposed=proposedText.trim()!==''&&Number.isFinite(Number(proposedText))?Number(proposedText):null;
 const validAmount=proposed!==null&&Number.isInteger(proposed)&&proposed>0&&proposed<=available&&proposed<=30;
 return {kind:'payment-grains-v1',prototypeOnly:true,partialProjection:true,objectKey,original:100,currency:'CNY',direct:60,payroll:20,allocated:0,available,debtRemaining:30,proposed,trialRemaining:proposed===null?null:available-proposed,validAmount,recipient,canAllocate:validAmount&&recipient==='confirmed',
  payment:{table:'payment',key:objectKey+':PAY-01',title:'原实际款的部分读取',values:{amount:'100.0000',currency_code:'CNY'}},allocations:[]};
}

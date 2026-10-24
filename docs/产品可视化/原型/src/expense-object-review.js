export function expenseObjectReview(objectKey,{expenseNature='employee',expenseEffect='restricted',claimState='active',moldBasis='unknown',interestSource=false}={}){
 const record=(table,title)=>({table,key:objectKey+':'+table,title,values:{}});
 return {kind:'expense-grains-v1',objectKey,prototypeOnly:true,partialProjection:true,
  natureExample:expenseNature,effectExample:expenseEffect,claimExample:claimState,moldBasisExample:moldBasis,interestSourceExample:interestSource,
  expense:record('expense_document','原费用性质、金额与源转换尚未读取'),
  control:record('expense_lifecycle_control','当前费用生命周期与独立版本尚未读取'),
  event:record('expense_lifecycle_event','原不可变费用事件尚未读取'),
  financial:record('financial_document','原真实债务身份尚未读取'),
  claims:['direct_cost','energy_derived','mold_attribution','opening_wip','financial_and_payment','other_registered_dependencies'].map(kind=>({kind,actualResolution:null})),
  replacementExample:{paid:100,newExpense:80,responsibility:20},
  actualSignedAmount:null,actualCurrentEligibility:null,newExpenses:[],newLifecycleEvents:[],newPayments:[],newInterestCharges:[]};
}

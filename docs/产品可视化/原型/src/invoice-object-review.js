export function invoiceObjectReview(objectKey,{invoiceState='issued'}={}){
 const record=(table,title)=>({table,key:objectKey+':'+table,title,values:{}});
 return {kind:'invoice-grains-v1',objectKey,prototypeOnly:true,partialProjection:true,
  scenario:['issued','void','unbilled'].includes(invoiceState)?invoiceState:null,
  document:record('financial_document','原债务日期与到期日尚未读取'),
  invoice:record('tax_document','真实外部票号与当前效力尚未读取'),
  line:record('tax_document_line','原税票行与净税总额尚未读取'),
  allocation:record('tax_debt_allocation','原票到原债分配尚未读取'),
  voidRecord:record('tax_void_record','原作废日期与完成回执尚未读取'),
  independentExample:{debtAmount:100,taxAmount:60,currency:'CNY',dueOn:'2026-10-15',invoiceOn:'2026-10-16',asOf:'2026-10-21',daysOverdue:6},
  actualDebtRemaining:null,actualUnbilled:null,actualAging:null,actualPeriodReadiness:null,
  newInvoices:[],newDebts:[],newVoids:[],newPayments:[],newPeriodClosures:[]};
}

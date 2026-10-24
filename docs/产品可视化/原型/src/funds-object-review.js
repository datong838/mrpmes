export function fundsObjectReview(objectKey,{billState='unknown',split=false,planState='approved',planRevision='current',bankState='suspended',cashConfirm=false,correction='registration_correction'}={}){
 const rec=(table,title)=>({table,key:objectKey+':'+table,title,values:{}});
 return {kind:'funds-grains-v1',objectKey,prototypeOnly:true,partialProjection:true,
  scenario:{billState,split,planState,planRevision,bankState,cashConfirm,correction},
  payment:rec('payment','实际原款、日期及对手尚未读取'),bill:rec('commercial_bill','原票票面与实际期限尚未读取'),
  identity:rec('commercial_bill_identity','完整规范票号与出票人身份尚未读取'),control:rec('commercial_bill_control','当前保管控制及真实head尚未读取'),
  observation:rec('commercial_bill_maturity_record','银行到期观察原证据尚未读取'),admission:rec('commercial_bill_maturity_admission','当前准入及真实用途分量尚未读取'),
  planControl:rec('fund_plan_control','计划实际发布head尚未读取'),revision:rec('fund_plan_revision','原预测修订及审批状态尚未读取'),
  line:rec('fund_plan_line','稳定预测行及实际日期尚未读取'),allocation:rec('fund_plan_allocation','原匹配及反向尚未读取'),
  bank:rec('bank_account','银行安全摘要及当前资格尚未读取'),cash:rec('cash_vault','实际现金库与当前保管责任尚未读取'),
  custody:rec('cash_vault_custody_event','原双确认与连续交接证据尚未读取'),
  observationExample:{receivedAmount:billState==='zero'||billState==='dishonoured'?0:billState==='received'?60:null,admittedAmount:null},
  splitExample:{parent:100,children:split?[60,40]:[],effectiveFace:100},
  planExample:{forecast:100,matched:60,closed:20,available:20,currentRevision:'R2',higherHistoryRevision:'R3'},
  balanceExample:{approvedCut:100,movementNet:-30,alternativeJournalNet:-30,balance:70},
  actualBankReceipt:null,actualAdmission:null,actualAvailablePlan:null,actualBalance:null,
  newPayments:[],newBills:[],newAdmissions:[],newPlanMatches:[],newCustodyEvents:[]};
}

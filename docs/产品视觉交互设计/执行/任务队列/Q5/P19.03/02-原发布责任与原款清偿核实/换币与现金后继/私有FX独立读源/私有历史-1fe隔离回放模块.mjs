// Arithmetic plus explicit ORIGINAL history evidence for the new private FX
// owner. These pure functions cannot establish a live source or write grant.
import {canonical,decimal,amount,freeze} from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/payrollCalculation/payrollExact.mjs';
import {dateOnly} from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/peopleQualifications/peopleModel.js';
import {evaluatePayrollConversionContent,projectOriginalCurrencyPartition,conversionRoundingCode,originalPartitionCode} from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/reconciliationConversion.mjs';
const copy=x=>structuredClone(x),same=(a,b)=>canonical(a)===canonical(b);
export function assertLocalRateObservation(value){const m=typeof value==='string'&&/^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,6})?(Z|[+-]\d{2}:\d{2})$/.exec(value);if(!m||!dateOnly(m[1])||+m[2]>23||+m[3]>59||+m[4]>59||!Number.isFinite(Date.parse(value)))throw Error('合成资料观察时刻须真实带时区日期');return value;}
export function assertPrivateAppendHistory(data,initialRows,snapshotRefs,resolve,controls=null,initialControls=null){
 const ordered=initialRows.map(a=>a.id),known=new Set(ordered),expectedRows=copy(initialRows);let expectedControls=initialControls&&copy(initialControls);
 for(let i=0;i<snapshotRefs.length;i++){
  const snapshot=resolve(snapshotRefs[i]),response=snapshot.response,trace=resolve({documentRevisionId:response.sourceUsed.id,schemaRevisionId:response.sourceUsed.contentSchemaRevisionId,digest:response.sourceUsed.contentDigest}),frame=resolve(trace.inputSourceFrame),objects=resolve(trace.actualObjects);
  if(!same(frame.actualCompletedSnapshotRefs,snapshotRefs.slice(0,i))||!same(frame.actualCurrentData.payrollAllocations,expectedRows))throw Error('私有提交快照前序不完整或经济顺序被重排');
  if(expectedControls&&!same(frame.controls,expectedControls))throw Error('私有责任控制前序与原提交链不符');
  if(snapshot.receiptId!==response.nativeResult.receipt.receiptId||!same(objects.payroll_payment_allocation.map(a=>a.id),response.nativeResult.result.matches.map(m=>m.allocationId)))throw Error('私有原回执不对应同次分配顺序');
  for(const row of objects.payroll_payment_allocation){const actual=data.payrollAllocations.find(a=>a.id===row.id);if(known.has(row.id)||!actual||!same(actual,row)||row.receipt_id!==snapshot.receiptId)throw Error('私有既成原分配缺失、重复或改写');known.add(row.id);ordered.push(row.id);expectedRows.push(copy(row));}
  if(expectedControls){const touched=new Set(objects.payroll_payment_allocation.map(a=>{const c=expectedControls.find(c=>c.liability_root_id===a.liability_root_id);if(!c)throw Error('提交链借另一责任根');return c.id;}));expectedControls=expectedControls.map(c=>touched.has(c.id)?{...c,row_version:String(BigInt(c.row_version)+1n),last_receipt_id:snapshot.receiptId}:c);if(!same(objects.payroll_liability_control,expectedControls.filter(c=>touched.has(c.id))))throw Error('私有责任控制须原根一次CAS推进，不换当前basis');}
 }
 if(!same(expectedRows,data.payrollAllocations))throw Error('全部原分配须由初始源及完整私有提交链封存，不能只信caller数组');
 if(expectedControls&&!same(expectedControls,controls))throw Error('当前责任控制未对应完整私有提交链');
 return freeze({controlLedgerVerified:!!expectedControls,policyCode:'LOCAL.private-payroll-append-commit-order.1',orderedAllocationIds:ordered,completedSnapshotRefs:copy(snapshotRefs),completeWithinPrivateHistory:true,externalDatabaseCompletenessEstablished:false});
}
export function evaluateFxMatchContent({data,payment:p,statement,match:m,original=null,observedAt}){
 assertLocalRateObservation(observedAt);
 if(!p||!statement||decimal(m.payrollAmount)<=0n||decimal(m.paymentAmount)<=0n)throw Error('须实际原款、原工资责任及两币正分量');
 const payrollAmount=amount(decimal(m.payrollAmount)),paymentAmount=amount(decimal(m.paymentAmount)),kind=statement.currency_code===p.currency_code?'same_currency':'converted';let fresh=null,partition=null;
 if(kind==='same_currency'?m.fxRateRevisionId!==null:typeof m.fxRateRevisionId!=='string')throw Error('同币无率，异币须明确已观察原率ID');
 if(m.kind==='reverse'){
  if(!original||m.fxRateRevisionId!==original.fx_rate_revision_id||kind!==original.valuation_mode||p.id!==original.payment_id||m.lineId!==original.payment_counterparty_line_id||p.currency_code!==original.payment_currency_code||statement.currency_code!==original.payroll_currency_code)throw Error('反向须原款原行原两币及原率，不能按今日率重价');
 }else{
  const rate=kind==='converted'?data.fxRates.find(r=>r.id===m.fxRateRevisionId):null;if(kind==='converted'&&!rate)throw Error('异币缺本私有源实际率正文');
  fresh=evaluatePayrollConversionContent({tenantId:p.tenant_id,payrollCurrencyCode:statement.currency_code,paymentCurrencyCode:p.currency_code,payrollAmount,paymentAmount,rate,observedAt,roundingPolicyCode:conversionRoundingCode});
 }
 if(m.kind!=='allocate'){
  if(!original)throw Error('反向/退款缺实际原分配');
  const history=data.payrollAllocations.filter(a=>a.original_allocation_id===original.id),candidate={...copy(original),id:'$current-virtual-component',allocation_kind:m.kind,original_allocation_id:original.id,payment_id:p.id,payment_counterparty_line_id:m.lineId,payroll_currency_code:statement.currency_code,payment_currency_code:p.currency_code,payroll_amount:payrollAmount,payment_amount:paymentAmount,valuation_mode:kind,fx_rate_revision_id:m.fxRateRevisionId};
  partition=projectOriginalCurrencyPartition({original,history:[...history,candidate],roundingPolicyCode:originalPartitionCode});
 }
 return freeze({kind,payrollCurrencyCode:statement.currency_code,paymentCurrencyCode:p.currency_code,payrollAmount,paymentAmount,fxRateRevisionId:m.fxRateRevisionId,validationMode:m.kind==='reverse'?'original_currency_partition':'fresh_conversion',freshCalculation:fresh,originalPartition:partition,orderedOriginalHistoryIds:original?data.payrollAllocations.filter(a=>a.original_allocation_id===original.id).map(a=>a.id):[],candidateIdentityMeaning:'virtual_component_not_future_allocation_identity',sourceAuthorityEstablished:false,doesNotGrantExecution:true,formalBookFxAsserted:false});
}

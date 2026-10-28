// Separate LOCAL161.4 mixed-consumer successor; fixed FX .3 originals remain immutable.
// Arithmetic plus explicit ORIGINAL history evidence for the new private FX
// owner. These pure functions cannot establish a live source or write grant.
import {canonical,decimal,amount,freeze} from '../payrollCalculation/payrollExact.mjs';
import {dateOnly} from '../peopleQualifications/peopleModel.js';
import {evaluatePayrollConversionContent,projectOriginalCurrencyPartition,conversionRoundingCode,originalPartitionCode} from './reconciliationConversion.mjs';
import {reconciliationCommandRevisionId,reconciliationProfile} from './reconciliationMixedIdentity.mjs';
import {assertReconciliationLocalRow} from './reconciliationLocalTables.mjs';
const copy=x=>structuredClone(x),same=(a,b)=>canonical(a)===canonical(b);
export function assertLocalRateObservation(value){const m=typeof value==='string'&&/^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,6})?(Z|[+-]\d{2}:\d{2})$/.exec(value);if(!m||!dateOnly(m[1])||+m[2]>23||+m[3]>59||+m[4]>59||!Number.isFinite(Date.parse(value)))throw Error('合成资料观察时刻须真实带时区日期');return value;}
export function assertPrivateAppendHistory(data,initialRows,snapshotRefs,resolve,controls=null,initialControls=null,sourceStates=null){
 if(sourceStates&&(!Array.isArray(sourceStates.beforePayrollData)||sourceStates.beforePayrollData.length!==snapshotRefs.length||!same(sourceStates.finalData,data)))throw Error('共同来源历史证明不对应全部工资快照及当前头');
 const ordered=initialRows.map(a=>a.id),known=new Set(ordered),expectedRows=copy(initialRows);let expectedControls=initialControls&&copy(initialControls);
 for(let i=0;i<snapshotRefs.length;i++){
  const snapshot=resolve(snapshotRefs[i]),response=snapshot.response,trace=resolve({documentRevisionId:response.sourceUsed.id,schemaRevisionId:response.sourceUsed.contentSchemaRevisionId,digest:response.sourceUsed.contentDigest}),frame=resolve(trace.inputSourceFrame),objects=resolve(trace.actualObjects);
  if(!same(frame.actualCompletedSnapshotRefs,snapshotRefs.slice(0,i))||!same(frame.actualCurrentData.payrollAllocations,expectedRows))throw Error('私有提交快照前序不完整或经济顺序被重排');
  if(expectedControls&&!same(frame.controls,expectedControls))throw Error('私有责任控制前序与原提交链不符');
  for(const key of Object.keys(data))if(key!=='payrollAllocations'&&!same(frame.actualCurrentData[key],(sourceStates?sourceStates.beforePayrollData[i]:data)[key]))throw Error('历史提交不可变原款与原率不能改写');
  assertHistoricalMatchBindings(snapshot,frame,objects,resolve);
  if(snapshot.receiptId!==response.nativeResult.receipt.receiptId||!same(objects.payroll_payment_allocation.map(a=>a.id),response.nativeResult.result.matches.map(m=>m.allocationId)))throw Error('私有原回执不对应同次分配顺序');
  for(const row of objects.payroll_payment_allocation){const actual=data.payrollAllocations.find(a=>a.id===row.id);if(known.has(row.id)||!actual||!same(actual,row)||row.receipt_id!==snapshot.receiptId)throw Error('私有既成原分配缺失、重复或改写');known.add(row.id);ordered.push(row.id);expectedRows.push(copy(row));}
  if(expectedControls){const touched=new Set(objects.payroll_payment_allocation.map(a=>{const c=expectedControls.find(c=>c.liability_root_id===a.liability_root_id);if(!c)throw Error('提交链借另一责任根');return c.id;}));expectedControls=expectedControls.map(c=>touched.has(c.id)?{...c,row_version:String(BigInt(c.row_version)+1n),last_receipt_id:snapshot.receiptId}:c);if(!same(objects.payroll_liability_control,expectedControls.filter(c=>touched.has(c.id))))throw Error('私有责任控制须原根一次CAS推进，不换当前basis');}
 }
 if(!same(expectedRows,data.payrollAllocations))throw Error('全部原分配须由初始源及完整私有提交链封存，不能只信caller数组');
 if(expectedControls&&!same(expectedControls,controls))throw Error('当前责任控制未对应完整私有提交链');
 return freeze({controlLedgerVerified:!!expectedControls,policyCode:'LOCAL.private-payroll-append-commit-order.1',orderedAllocationIds:ordered,completedSnapshotRefs:copy(snapshotRefs),completeWithinPrivateHistory:true,externalDatabaseCompletenessEstablished:false});
}
// Prior rows must also agree with their own sealed request and conversion, not
// merely with another copy of the same row in actual_objects.
function assertHistoricalMatchBindings(snapshot,frame,objects,resolve){
 const b=snapshot.request,source=resolve(b.payload.reconciliationSource),p=frame.actualCurrentData.payments.find(p=>p.id===b.payload.payment.id),valuation=frame.actualCurrentData.valuations.find(v=>v.id===b.payload.paymentValuationSnapshotId),receipt=objects.command_receipt;
 if(!p||!valuation||valuation.payment_id!==p.id||valuation.tenant_id!==p.tenant_id||valuation.legal_entity_id!==p.legal_entity_id||source.matches.length!==objects.payroll_payment_allocation.length||b.payload.policyRevisionId!==frame.clearingPolicyRevisionId)throw Error('历史提交原款/估值/政策或匹配数不符');
 for(let i=0;i<source.matches.length;i++){
  const m=source.matches[i],row=objects.payroll_payment_allocation[i],t=m.target,plan=resolve({documentRevisionId:b.recipientPlan.id,schemaRevisionId:b.recipientPlan.contentSchemaRevisionId,digest:b.recipientPlan.contentDigest}),entry=plan.entries.find(e=>e.sourceEventKey===m.sourceEventKey),line=frame.actualCurrentData.lines.find(l=>l.id===entry?.lineId),statement=frame.statements.find(s=>s.id===t.statementId),original=m.kind==='allocate'?null:frame.actualCurrentData.payrollAllocations.find(a=>a.id===m.originalAllocationId);
  if(!line||line.payment_id!==p.id||line.employee_id!==t.employeeId||entry.currentRevisionId!==line.current_revision_id||!statement)throw Error('历史提交须原批准稳定行与责任');
  const proof=evaluateFxMatchContent({data:frame.actualCurrentData,payment:p,statement,match:{kind:m.kind,lineId:line.id,payrollAmount:m.conversion.payrollAmount,paymentAmount:m.conversion.paymentAmount,fxRateRevisionId:m.conversion.kind==='converted'?m.conversion.fxRateRevisionId:null},original,observedAt:frame.rateObservationAt}),evidenceRef={documentRevisionId:row.payment_evidence_document_revision_id,schemaRevisionId:row.payment_evidence_schema_revision_id,digest:row.payment_evidence_digest};
  if(!same(resolve(evidenceRef),m.paymentEvidence)||!same(resolve(m.conversion.conversion),{profileCode:reconciliationProfile,paymentId:p.id,statementId:statement.id,observedAt:frame.rateObservationAt,...proof,scopeReview:source.scopeApproval,bookFxAsserted:false}))throw Error('历史提交须原双币转换及付款凭据');
  const expected={id:row.id,tenant_id:p.tenant_id,created_at:receipt.created_at,created_by:receipt.actor_id,effective_at:receipt.created_at,command_revision_id:reconciliationCommandRevisionId,receipt_id:receipt.id,policy_revision_id:b.payload.policyRevisionId,approval_id:b.approvalRef,evidence_revision_id:evidenceRef.documentRevisionId,statement_id:t.statementId,employee_id:t.employeeId,legal_entity_id:p.legal_entity_id,payment_id:p.id,payment_valuation_id:valuation.id,payroll_currency_code:proof.payrollCurrencyCode,payment_currency_code:proof.paymentCurrencyCode,payroll_amount:proof.payrollAmount,payment_amount:proof.paymentAmount,valuation_mode:proof.kind,fx_rate_revision_id:proof.fxRateRevisionId,conversion_schema_revision_id:m.conversion.conversion.schemaRevisionId,conversion_document_revision_id:m.conversion.conversion.documentRevisionId,bank_statement_document_revision_id:p.method==='cash'?null:m.paymentEvidence.bankStatement.documentRevisionId,bank_row_key_digest:p.method==='cash'?null:m.paymentEvidence.bankRowKeyDigest,allocation_kind:m.kind,original_allocation_id:m.originalAllocationId??null,payment_evidence_kind:p.method==='cash'?'cash_receipt':'bank_statement',payment_evidence_schema_revision_id:evidenceRef.schemaRevisionId,payment_evidence_document_revision_id:evidenceRef.documentRevisionId,payment_evidence_digest:evidenceRef.digest,bank_event_id:line.bank_event_id,source_event_key:m.sourceEventKey,liability_basis_id:t.currentBasisId,liability_root_id:t.liabilityRootId,liability_period_id:t.liabilityPeriodId,payment_counterparty_line_id:line.id};
  assertReconciliationLocalRow('payroll_payment_allocation',row);if(!same(row,expected))throw Error('历史分配37字段必须绑定原请求、原转换及原回执');
 }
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

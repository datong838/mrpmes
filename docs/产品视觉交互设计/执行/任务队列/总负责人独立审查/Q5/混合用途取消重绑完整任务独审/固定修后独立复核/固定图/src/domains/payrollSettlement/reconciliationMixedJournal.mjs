// Ordered, domain-specific payroll/ordinary-cancellation content history.
// A successful replay is not a live-owner grant or an external database view.
import {canonical,freeze} from '../payrollCalculation/payrollExact.mjs';
import {verifyMixedCancellationEffectContent} from './reconciliationMixedCancellation.mjs';
import {assertPrivateAppendHistory} from './reconciliationMixedOperations.mjs';
const copy=x=>structuredClone(x),same=(a,b)=>canonical(a)===canonical(b);
export async function verifyMixedJournalContent(input,resolve){
 const x=freeze(copy(input));
 if(!Array.isArray(x.ordinaryEffects)||!Array.isArray(x.payrollSnapshotRefs))throw Error('须完整有序工资及普通取消历史，不默认空');
 let data=copy(x.initialData),controls=copy(x.initialControls),payrollIndex=0,lastAnchor=0;
 const beforePayrollData=[],ordinaryReceiptIds=[],receiptIds=new Set(),consumedOrdinary=[];
 function payrollThrough(n){
  if(!Number.isSafeInteger(n)||n<payrollIndex||n>x.payrollSnapshotRefs.length)throw Error('普通取消的工资历史位置不符');
  while(payrollIndex<n){
   const snapshot=resolve(x.payrollSnapshotRefs[payrollIndex]),response=snapshot.response;
   const trace=resolve({documentRevisionId:response.sourceUsed.id,schemaRevisionId:response.sourceUsed.contentSchemaRevisionId,digest:response.sourceUsed.contentDigest}),frame=resolve(trace.inputSourceFrame),objects=resolve(trace.actualObjects);
   if(!same(frame.actualCompletedSnapshotRefs,x.payrollSnapshotRefs.slice(0,payrollIndex))||!same(frame.ordinaryHistory??[],consumedOrdinary)||!same(frame.actualCurrentData,data)||!same(frame.controls,controls))throw Error('工资快照须使用当时真实取消前缀及完整来源，不能用今天源替代历史');
   beforePayrollData.push(copy(data));
   if(receiptIds.has(snapshot.receiptId)||snapshot.receiptId!==objects.command_receipt.id)throw Error('跨命令回执重复或工资回执父不符');receiptIds.add(snapshot.receiptId);
   const touched=new Set();for(const row of objects.payroll_payment_allocation){const c=controls.find(c=>c.liability_root_id===row.liability_root_id);if(!c)throw Error('工资历史缺原责任控制');touched.add(c.id);data.payrollAllocations.push(copy(row));}
   controls=controls.map(c=>touched.has(c.id)?{...c,row_version:String(BigInt(c.row_version)+1n),last_receipt_id:snapshot.receiptId}:c);
   if(!same(objects.payroll_liability_control,controls.filter(c=>touched.has(c.id))))throw Error('工资控制只可按本次实际原根推进一次');
   payrollIndex++;
  }
 }
 for(const e of x.ordinaryEffects){
  if(!Number.isSafeInteger(e.payrollSnapshotCount)||e.payrollSnapshotCount<lastAnchor)throw Error('普通取消不得移到先前工资之前');
  payrollThrough(e.payrollSnapshotCount);lastAnchor=e.payrollSnapshotCount;
  if(!same(e.priorCancellationReceiptIds,ordinaryReceiptIds)||!same(e.beforeData,data)||!same(e.beforeControls,controls)||!same(e.afterControls,controls))throw Error('普通取消须同完整原头及前序，不能删除历史或推进工资控制');
  await verifyMixedCancellationEffectContent(e);
  if(receiptIds.has(e.receiptRow.id)||!same(e.afterData.payrollAllocations,data.payrollAllocations))throw Error('普通取消不能重用回执或改写工资分配');
  receiptIds.add(e.receiptRow.id);ordinaryReceiptIds.push(e.receiptRow.id);data=copy(e.afterData);consumedOrdinary.push(copy(e));
 }
 payrollThrough(x.payrollSnapshotRefs.length);
 if(!same(data,x.currentData)||!same(controls,x.currentControls))throw Error('当前共同账本须完整工资及普通取消有序效果，不可从旧头重置');
 const sourceStates={beforePayrollData,finalData:copy(data)};
 const payroll=assertPrivateAppendHistory(data,x.initialData.payrollAllocations,x.payrollSnapshotRefs,resolve,controls,x.initialControls,sourceStates);
 return freeze({contentOnly:true,sourceStates,payroll,ordinaryReceiptIds,completeWithinSuppliedHistory:true,doesNotGrantExecution:true});
}

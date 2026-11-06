import test from 'node:test';import assert from 'node:assert/strict';
import * as wageApi from '../payrollCalculation/payrollCase.mjs';import * as pub from './publicationCase.mjs';import {captureLivePublicationForReconciliation} from './reconciliationParent.mjs';
import {explicitLocalReconciliationSource,localReconciliationDocumentStore} from './reconciliationSources.mjs';
import {cashSourceDocumentStore,explicitLocalCashSupplement,verifyLocalCashSupplementContent as verify} from './reconciliationCashSource.mjs';
import {canonical,digest} from '../payrollCalculation/payrollExact.mjs';import{collectReconciliationBudgetContent}from'./reconciliationBudget.mjs';
let origin,base,baseDocs,cash,documents,originalBytes;
test.before(async()=>{
 let wage=wageApi.createPayrollCase();wage=await wageApi.executePayrollCase(wage,await wageApi.preparePayrollCase(wage,wageApi.initialPayrollCaseInput(wage)));let state=await pub.createPublicationCase(()=>wage);state=await pub.submitPublicationReview(state,{businessDate:'2026-10-28',reason:'同包现金source完整实际发布前置'});const role=r=>pub.publicationView(state).accounts.find(a=>a.role===r&&!a.name.includes('同自然人')).id;state=pub.transitionPublicationCase(state,'actor',role('validator'));state=await pub.validatePublicationReview(state,{reason:'独立核全源后给现金来源原责任'});state=pub.transitionPublicationCase(state,'actor',role('approver'));state=await pub.approvePublicationReview(state,'第三人批准原责任');state=pub.transitionPublicationCase(state,'actor',role('author'));state=await pub.executePublication(state);origin=captureLivePublicationForReconciliation(state,wage);originalBytes=canonical(origin);const store=localReconciliationDocumentStore();base=await explicitLocalReconciliationSource(origin,store);baseDocs=structuredClone(store.documents);const own=cashSourceDocumentStore();cash=await explicitLocalCashSupplement(origin,base,baseDocs,own);documents=structuredClone(own.documents);
});
const bundle=()=>({source:structuredClone(cash),documents:structuredClone(documents)}),check=x=>verify(x.source,origin,base,baseDocs,x.documents);
// Re-digest ALL three-field document edges and physical digest columns, so
// mutation tests exercise semantic validation rather than a stale-hash guard.
async function redigest(x){
 const docs=new Map(x.documents.map(d=>[d.reference.documentRevisionId,d])),active=new Set(),done=new Set();
 async function rewrite(v){if(Array.isArray(v))return Promise.all(v.map(rewrite));if(!v||typeof v!=='object')return v;if(Object.keys(v).sort().join('|')==='digest|documentRevisionId|schemaRevisionId'&&docs.has(v.documentRevisionId)){await update(v.documentRevisionId);return structuredClone(docs.get(v.documentRevisionId).reference);}const out={};for(const[k,y]of Object.entries(v))out[k]=await rewrite(y);return out;}
 async function update(id){if(done.has(id))return;if(active.has(id))throw Error('test helper detected digest cycle');active.add(id);const d=docs.get(id);d.body=await rewrite(d.body);d.reference.digest=await digest(d.body);active.delete(id);done.add(id);}
 for(const id of docs.keys())await update(id);x.source=await rewrite(x.source);
 for(const[l,prefix]of [[x.source.lines,'source'],[x.source.revisions,'resolution']])for(const row of l){const d=docs.get(row[prefix+'_document_revision_id']);if(d){row[prefix+'_schema_revision_id']=d.reference.schemaRevisionId;row[prefix+'_digest']=d.reference.digest;}}
 for(const e of x.source.initialReceiptEvidence)x.source.initialReceipts.find(r=>r.id===e.receiptId).payload_digest=e.source.digest;
 return x;
}
test('cash supplement preserves real published origin and bank source; full physical cash rows and 14/4 evidence pass',async()=>{
 const result=await verify(cash,origin,base,baseDocs,documents);assert.equal(result.payments,2);assert.equal(result.cashMovements,2);assert.equal(result.confirmedEmployeeLines,2);assert.equal(result.doesNotGrantExecution,true);assert.equal(result.formalSignatureVerified,false);assert.equal(canonical(origin),originalBytes);assert.equal(cash.balanceStatus,'incomplete_no_approved_cut');assert.equal(cash.cashVaults[0].formal_subject_kind,'cash_vault');assert.notEqual(cash.cashVaults[0].formal_subject_id,cash.cashVaults[0].id);assert.equal(cash.cashReceipts[0].paymentEvidence.kind,'cash_receipt');assert.equal(Object.keys(documents.find(d=>d.localSchemaRole==='cash_receipt_aggregate').body).length,14);assert.equal(Object.keys(cash.cashReceipts[0].paymentEvidence).length,4);
});
test('physical cash collection is bank-free, signed by actual direction, and does not create opening/balance or new clearing effect',async()=>{
 for(const p of cash.payments){const m=cash.cashMovements.find(m=>m.payment_id===p.id);assert.equal(p.bank_account_id,null);assert.equal(m.bank_account_id,null);assert.equal(m.amount_original,(p.direction==='outgoing'?'-':'')+p.amount);assert.equal(m.movement_protocol,'native.1');}assert.equal(cash.payrollAllocations.length,0);assert.equal(cash.approvedOpenings.length,0);assert.equal(cash.approvedBalanceCuts.length,0);assert.equal(cash.newClearingApprovalGranted,false);assert.equal(cash.initialReceipts.every(r=>r.completed_at===null),true);
});
test('collector uses actual cash payment/employee line budgets without double counting movement as another fund',()=>{
 const data=structuredClone(base);for(const key of ['payments','valuations','lines','revisions'])data[key].push(...structuredClone(cash[key]));for(const p of cash.payments){const b=collectReconciliationBudgetContent(data,p.id);assert.equal(b.payment.amount,p.amount);assert.equal(b.payment.remainingAmount,p.amount);assert.equal(b.recipients.length,1);assert.equal(b.recipients[0].remainingAmount,p.amount);assert.equal(b.sourceCompletenessEstablished,false);}
});
test('re-digested employee identity or signed amount cannot be borrowed from another payroll recipient',async()=>{
 for(const mutate of [b=>b.employeeId=base.lines.find(l=>l.employee_id!==b.employeeId).employee_id,b=>b.amount='500.0000',b=>b.formalSignatureVerified=true]){const x=bundle();mutate(x.documents.find(d=>d.localSchemaRole==='employee_receipt').body);await redigest(x);await assert.rejects(check(x),/签收正文/);}
});
test('re-digested movement evidence and physical sign cannot change outgoing into an incoming source',async()=>{
 const x=bundle(),m=x.source.cashMovements.find(m=>m.amount_original.startsWith('-'));m.amount_original='50.0000';x.documents.find(d=>d.localSchemaRole==='movement_evidence'&&d.body.cashMovementId===m.id).body.signedMovementAmount='50.0000';await redigest(x);await assert.rejects(check(x),/movement方向/);
 const y=bundle();y.documents.find(d=>d.localSchemaRole==='movement_evidence').body.cashVaultId=base.payments[0].id;await redigest(y);await assert.rejects(check(y),/签收正文/);
});
test('cash receipt maps to the exact aggregate, not its signed leaf; closed14 and cash evidence bank-null shape remain enforced',async()=>{
 const x=bundle(),entry=x.source.cashReceipts[0],a=x.documents.find(d=>d.reference.documentRevisionId===entry.source.documentRevisionId).body;entry.paymentEvidence.cashReceipt=structuredClone(a.signedReceipt);await redigest(x);await assert.rejects(check(x),/聚合/);
 const y=bundle();y.documents.find(d=>d.localSchemaRole==='cash_receipt_aggregate').body.bankEventId=base.bankEvents[0].id;await redigest(y);await assert.rejects(check(y),/聚合/);
 const z=bundle();z.source.cashReceipts[0].paymentEvidence.bankEvent={eventId:base.bankEvents[0].id};await assert.rejects(check(z),/聚合/);
});
test('real vault custody/current directory and legal parents are required; old17-column vault cannot pass161 codec',async()=>{
 for(const mutate of [s=>s.cashVaults[0].formal_subject_id=s.cashVaults[0].id,s=>s.cashVaults[0].formal_subject_kind='bank_account',s=>s.cashCustodies[0].to_user_id=base.accounts[1].id,s=>s.cashMovements[0].legal_entity_id=base.accounts[0].id,s=>delete s.cashVaults[0].formal_subject_kind]){const x=bundle();mutate(x.source);await assert.rejects(check(x));}
});
test('current confirmation/whole scope and explicit known-empty consumer sets cannot be replaced by unknown or partial data',async()=>{
 for(const mutate of [s=>s.revisions[0].actual_amount=null,s=>s.revisions[0].value_date=null,s=>s.lines[0].bank_event_id=base.bankEvents[0].id,s=>s.otherConsumers=null,s=>s.otherConsumers.push({kind:'unknown'}),s=>s.lines[0].version='2']){const x=bundle();mutate(x.source);await assert.rejects(check(x));}
 const x=bundle();x.documents.find(d=>d.localSchemaRole==='scope').body.paymentsIds=[];await redigest(x);await assert.rejects(check(x),/集合边界/);
});
test('combined bank/cash natural payment identity and valuation primary keys reject even with consistent rebuilt references',async()=>{
 const replace=(v,from,to,prefix=false)=>typeof v==='string'?(prefix&&v.startsWith(from)?to+v.slice(from.length):v===from?to:v):Array.isArray(v)?v.map(x=>replace(x,from,to,prefix)):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,replace(x,from,to,prefix)])):v;
 let x=bundle(),cashPayment=x.source.payments[0],bank=base.payments[0];x=replace(x,cashPayment.source_namespace,bank.source_namespace);x=replace(x,cashPayment.source_event_key,bank.source_event_key,true);await redigest(x);await assert.rejects(check(x),/自然键冲突/);
 let y=bundle();y=replace(y,y.source.valuations[0].id,base.valuations[0].id);await redigest(y);await assert.rejects(check(y),/覆盖原银行初始身份/);
});
test('six valid initial receipt IDs cannot exchange roles and actual targets, and vault policy cannot point outside declared source',async()=>{
 const x=bundle(),vault=x.source.cashVaults[0],custody=x.source.cashCustodies[0];[vault.creation_receipt_id,custody.receipt_id]=[custody.receipt_id,vault.creation_receipt_id];await assert.rejects(check(x),/回执角色/);
 const y=bundle();for(const row of [y.source.cashVaults[0],y.source.cashCustodies[0]])row.policy_revision_id='19700000-0000-4000-8000-000000009999';await assert.rejects(check(y),/实际父/);
});

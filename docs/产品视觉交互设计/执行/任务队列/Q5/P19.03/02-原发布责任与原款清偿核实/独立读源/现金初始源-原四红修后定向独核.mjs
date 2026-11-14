import test from 'node:test';import assert from 'node:assert/strict';
import * as wageApi from 'file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/src/domains/payrollCalculation/payrollCase.mjs';import * as pub from 'file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/src/domains/payrollSettlement/publicationCase.mjs';import {captureLivePublicationForReconciliation} from 'file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/src/domains/payrollSettlement/reconciliationParent.mjs';
import {explicitLocalReconciliationSource,localReconciliationDocumentStore} from 'file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/src/domains/payrollSettlement/reconciliationSources.mjs';
import {cashSourceDocumentStore,explicitLocalCashSupplement,verifyLocalCashSupplementContent as verify} from 'file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/src/domains/payrollSettlement/reconciliationCashSource.mjs';
import {canonical,digest} from 'file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/src/domains/payrollCalculation/payrollExact.mjs';import{collectReconciliationBudgetContent}from'file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/src/domains/payrollSettlement/reconciliationBudget.mjs';
let origin,base,baseDocs,cash,documents,originalBytes;
await (async()=>{
 let wage=wageApi.createPayrollCase();wage=await wageApi.executePayrollCase(wage,await wageApi.preparePayrollCase(wage,wageApi.initialPayrollCaseInput(wage)));let state=await pub.createPublicationCase(()=>wage);state=await pub.submitPublicationReview(state,{businessDate:'2026-10-28',reason:'同包现金source完整实际发布前置'});const role=r=>pub.publicationView(state).accounts.find(a=>a.role===r&&!a.name.includes('同自然人')).id;state=pub.transitionPublicationCase(state,'actor',role('validator'));state=await pub.validatePublicationReview(state,{reason:'独立核全源后给现金来源原责任'});state=pub.transitionPublicationCase(state,'actor',role('approver'));state=await pub.approvePublicationReview(state,'第三人批准原责任');state=pub.transitionPublicationCase(state,'actor',role('author'));state=await pub.executePublication(state);origin=captureLivePublicationForReconciliation(state,wage);originalBytes=canonical(origin);const store=localReconciliationDocumentStore();base=await explicitLocalReconciliationSource(origin,store);baseDocs=structuredClone(store.documents);const own=cashSourceDocumentStore();cash=await explicitLocalCashSupplement(origin,base,baseDocs,own);documents=structuredClone(own.documents);
})();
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

const fs=await import('node:fs/promises'),results=[];results.push({name:'baseline',accepted:true,result:await verify(cash,origin,base,baseDocs,documents)});
const doc=(x,id)=>x.documents.find(d=>d.reference.documentRevisionId===id).body;
async function attempt(name,x,meaning,detail){await redigest(x);let accepted=false,result=null,error=null;try{result=await check(x);accepted=true;}catch(e){error=e.message;}results.push({name,accepted,result,error,meaning,detail});await fs.writeFile(new URL('./现金初始源-四红修后-'+name+'-完整反例.json',import.meta.url),JSON.stringify({source:x.source,documents:x.documents,meaning,accepted,error,detail},null,2)+'\n');}
{
const x=bundle(),v=x.source.cashVaults[0],c=x.source.cashCustodies[0];[v.creation_receipt_id,c.receipt_id]=[c.receipt_id,v.creation_receipt_id];const label=id=>doc(x,x.source.initialReceiptEvidence.find(e=>e.receiptId===id).source.documentRevisionId).label;await attempt('receipt-role-swapped',x,'vault creation now references CUSTODY initial fact; custody references VAULT fact; original six receipt IDs still all used',{vaultCreationReceiptLabel:label(v.creation_receipt_id),custodyReceiptLabel:label(c.receipt_id)});
}
{
const x=bundle(),bad='19700000-0000-4000-8000-000000009999';x.source.cashVaults[0].policy_revision_id=bad;x.source.cashCustodies[0].policy_revision_id=bad;await attempt('vault-custody-policy-dangling',x,'vault/custody physical policy refs differ from declared unique cash policy, with no matching declared policy body',{declaredPolicyId:x.source.policyRevisionId,physicalPolicyId:bad});
}
{
const x=bundle(),p=x.source.payments.find(p=>p.direction==='outgoing'),b=base.payments.find(p=>p.source_event_key.length<=128),m=x.source.cashMovements.find(m=>m.payment_id===p.id),line=x.source.lines.find(l=>l.payment_id===p.id),entry=x.source.cashReceipts.find(e=>e.paymentId===p.id),a=doc(x,entry.source.documentRevisionId),signed=doc(x,a.signedReceipt.documentRevisionId),movement=doc(x,a.actualCashMovementEvidence.documentRevisionId);
p.source_namespace=b.source_namespace;p.source_event_key=b.source_event_key;m.source_event_key=b.source_event_key;line.source_namespace=b.source_namespace;line.source_event_key=b.source_event_key;line.source_line_key=b.source_event_key+':employee';a.canonicalReceiptNamespace=b.source_namespace;a.canonicalReceiptKey=b.source_event_key;signed.canonicalReceiptNamespace=b.source_namespace;signed.canonicalReceiptKey=b.source_event_key;movement.sourceNamespace=b.source_namespace;movement.sourceEventKey=b.source_event_key;
await attempt('bank-cash-natural-payment-key-collision',x,'combined known bank and cash payment sets contain duplicate tenant/source_namespace/source_event_key with different paymentIDs and method',{bankPaymentId:b.id,cashPaymentId:p.id,tenant:p.tenant_id,sourceNamespace:p.source_namespace,sourceEventKey:p.source_event_key,actual161Unique:['tenant_id','source_namespace','source_event_key']});
}

{
const x=bundle(),before=x.source.valuations[0].id;x.source.valuations[0].id=base.valuations[0].id;doc(x,x.source.scope.documentRevisionId).valuationsIds=x.source.valuations.map(v=>v.id);
await attempt('bank-cash-valuation-primary-key-collision',x,'cash valuation reuses actual base bank valuation primary key with a different payment parent; scope IDs and all document digests rebuilt',{oldCashValuationId:before,cashAndBankValuationId:base.valuations[0].id,cashPaymentId:x.source.valuations[0].payment_id,bankPaymentId:base.valuations[0].payment_id});
}

if(results[0].accepted!==true||results.slice(1).some(r=>r.accepted))process.exitCode=1;
process.stdout.write(JSON.stringify({scope:'finite independent cash source content semantic mutations; all document refs and physical digest columns redigested; no writer or UI',results},null,2)+'\n');

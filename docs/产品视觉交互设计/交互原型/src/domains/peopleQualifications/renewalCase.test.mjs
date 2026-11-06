import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from './renewalCase.mjs';
const setup=(profile='chain')=>{const s=m.createRenewalCase(profile);return {s,i:m.nextRenewalInput(s)};};
async function renew(s,i=m.nextRenewalInput(s),opts={}){return m.executeRenewal(s,await m.prepareRenewal(s,i),opts);}

test('full local old chain and signed root/revision/schema/digest map to new contract and renewal',async()=>{
 const{s,i}=setup(),p=await m.prepareRenewal(s,i);assert.equal(p.documents.source.allRelatedContracts.length,3);assert.equal(p.documents.source.allRelatedRenewals.length,1);assert.notEqual(p.preview.signedDocument.id,p.preview.signedDocument.documentRootId);assert.equal(p.business.payload.signedDocumentDigest,await m.digest(p.preview.signedDocument.body));assert.equal(p.business.payload.employee.expectedVersion,'9007199254741093');assert.equal(p.business.payload.previousContract.expectedVersion,'9007199254741293');
 const n=await m.executeRenewal(s,p),a=n.attempts[0],c=n.contracts.at(-1),r=n.renewals.at(-1);assert.equal(a.result.kind,'employment_contract_renewed');assert.equal(a.result.originalContractOverwritten,false);assert.equal(a.result.newContractId,c.id);assert.equal(a.result.renewalId,r.id);assert.equal(c.documentRootId,p.preview.signedDocument.documentRootId);assert.equal(r.signedDocumentRevisionId,p.preview.signedDocument.id);assert.equal(r.signedDocumentSchemaRevisionId,p.preview.signedDocument.schemaRevisionId);assert.equal(a.resultDigest,await m.digest(a.result));assert.deepEqual(n.contracts.slice(0,3),s.contracts);assert.deepEqual(n.renewals.slice(0,1),s.renewals);
});
test('future successor input has no guessed old ID until prior actual result exists',async()=>{
 const{s}=setup(),d=s.signedDocuments.find(x=>x.label==='已签2028年度样例'),future=m.renewalInputForDocument(s,d.id);assert.equal(future.previousContractId,'');assert.equal(future.previousContractExpectedVersion,null);await assert.rejects(m.prepareRenewal(s,future),/先读实际旧合同结果/);const n=await renew(s),i=m.nextRenewalInput(n);assert.equal(i.previousContractId,n.attempts[0].result.newContractId);assert.equal(i.previousContractExpectedVersion,n.attempts[0].result.contractVersion);assert.equal(i.contractNumber,'Q5-CON-2028-A');
});
test('two renewals preserve all old contracts and unrelated assignment/payroll/resource facts',async()=>{
 const{s}=setup(),n=await renew(s),first=n.attempts[0],p=await m.prepareRenewal(n,m.nextRenewalInput(n));assert.equal(p.documents.source.allRelatedRenewals.length,2);const end=await m.executeRenewal(n,p);assert.equal(end.contracts.length,5);assert.equal(end.renewals.length,3);assert.equal(end.renewals[2].previousContractId,end.renewals[1].newContractId);assert.deepEqual(end.contracts.slice(0,4),n.contracts);assert.deepEqual(end.attempts[0],first);for(const k of ['employee','relatedAssignment','historicalLabor','historicalPayroll','resourceHolds'])assert.deepEqual(end[k],s[k]);assert.equal(end.provenanceDocuments.length,2);
});
test('response loss seals no visible future IDs; readonly original lookup completes exactly once',async()=>{
 const{s}=setup();let n=await renew(s,m.nextRenewalInput(s),{loseResponse:true});assert.equal(n.contracts.length,3);assert.equal(n.renewals.length,1);assert.equal(n.attempts[0].result,null);assert.equal(n.attempts[0].receiptId,null);assert.equal(m.renewalCurrent(n).contracts,null);n=m.transitionRenewal(n,'revoke_read');assert.equal(m.canReadRenewal(n),false);n=m.transitionRenewal(n,'restore_read');assert.equal(n.permissions.write,false);n=m.lookupRenewal(n,n.attempts[0].key);assert.equal(n.contracts.length,4);const once=m.canonical(n);n=m.lookupRenewal(n,n.attempts[0].key);assert.equal(m.canonical(n),once);await assert.rejects(m.prepareRenewal(n,m.nextRenewalInput(n)),/仅可读/);
});
test('P1 lookup neither clears pending P2 nor rewinds the newer current contract chain',async()=>{
 const{s}=setup(),n=await renew(s);let x=await renew(n,m.nextRenewalInput(n),{loseResponse:true});x=m.lookupRenewal(x,x.attempts[0].key);assert.equal(x.attempts[1].status,'unknown');assert.equal(x.attempts[1].result,null);x=m.lookupRenewal(x,x.attempts[1].key);const head=m.canonical(m.renewalCurrent(x));x=m.lookupRenewal(x,x.attempts[0].key);assert.equal(m.canonical(m.renewalCurrent(x)),head);assert.equal(x.contracts.length,5);
});
test('not_found stays unknown at same key and keeps original cohort without invented result',async()=>{
 const{s}=setup();let n=await renew(s,m.nextRenewalInput(s),{loseResponse:true,commit:false});const before=m.canonical(n.attempts[0]);n=m.lookupRenewal(n,n.attempts[0].key);assert.equal(m.canonical(n.attempts[0]),before);assert.deepEqual(n.contracts,s.contracts);assert.deepEqual(n.renewals,s.renewals);assert.equal(n.attempts[0].resultDigest,null);await assert.rejects(m.prepareRenewal(n,m.nextRenewalInput(n)),/原续签结果未知/);
});
test('uploaded-only is refused; document root, schema and digest cannot replace exact signed revision',async()=>{
 const{s,i}=setup(),uploaded=s.signedDocuments.find(d=>d.state==='uploaded');await assert.rejects(m.prepareRenewal(s,m.renewalInputForDocument(s,uploaded.id)),/上传完成/);await assert.rejects(m.prepareRenewal(s,{...i,documentRevisionId:s.signedDocuments[1].documentRootId}),/同原已签修订/);await assert.rejects(m.prepareRenewal(s,{...i,signedDocumentSchemaRevisionId:s.signedDocuments[1].documentRootId}),/正文Schema/);await assert.rejects(m.prepareRenewal(s,{...i,signedDocumentDigest:'0'.repeat(64)}),/原摘要/);
});
test('complete signed contents bind employee/legal/old contract/date/number; no field truncation',async()=>{
 const{s,i}=setup();for(const patch of [{employeeId:s.actorId},{legalEntityId:s.contracts[2].legalEntityId},{previousContractId:s.contracts[2].id,previousContractExpectedVersion:s.contracts[2].version},{startsOn:'2027-01-02'},{contractNumber:'Q5-CHANGED'},{endsOn:null},{startsOn:'2027-02-30'},{contractNumber:'A'.repeat(65)}])await assert.rejects(m.prepareRenewal(s,{...i,...patch}));assert.equal(s.attempts.length,0);
});
test('exact 64-character signed contract succeeds; repeat/source fork cannot be rebuilt under a new key',async()=>{
 const{s,i}=setup('boundary64');assert.equal([...i.contractNumber].length,64);const n=await renew(s,i);assert.equal(n.contracts.at(-1).number,i.contractNumber);assert.equal([...n.contracts.at(-1).number].length,64);assert.equal(m.nextRenewalInput(n),null);await assert.rejects(m.prepareRenewal(n,{...i,employeeExpectedVersion:n.employee.version}),/已有结果/);const ordinary=m.renewalInputForDocument(n,n.signedDocuments[1].id);await assert.rejects(m.prepareRenewal(n,ordinary),/不分叉重续/);
});
test('observed CAS changes invalidate old preparation; private whole heads reject public edits',async()=>{
 const{s,i}=setup(),p=await m.prepareRenewal(s,i),n=m.transitionRenewal(s,'observe_employee_version');await assert.rejects(m.executeRenewal(n,p),/已失效/);assert.equal(m.ownsRenewal(s),false);const copy=structuredClone(n);copy.contracts[1].version='1';assert.equal(m.ownsRenewal(copy),false);for(const bad of ['0',0,'9007199254741293\n'])await assert.rejects(m.prepareRenewal(n,{...i,employeeExpectedVersion:n.employee.version,previousContractExpectedVersion:bad}),/旧合同/);
});
test('unknown historical result remains readable after a newer signed-source withdrawal observation',async()=>{
 const{s}=setup();let n=await renew(s,m.nextRenewalInput(s),{loseResponse:true});n=m.transitionRenewal(n,'observe_signature_revoked');n=m.lookupRenewal(n,n.attempts[0].key);assert.equal(n.attempts[0].status,'recorded');assert.equal(n.signedDocuments[1].state,'revoked');assert.equal(n.contracts.length,4);assert.equal(n.attempts[0].result.originalContractOverwritten,false);
});
test('missing source is not empty; period/policy/online/write gates do not produce business effects',async()=>{
 for(const kind of ['missing','close_period','conflict','offline','revoke_write']){const{s,i}=setup(),n=m.transitionRenewal(s,kind);if(kind==='missing'){assert.equal(m.renewalCurrent(n).kind,'incomplete');assert.equal(m.renewalCurrent(n).contracts,null);}await assert.rejects(m.prepareRenewal(n,i));assert.equal(n.attempts.length,0);}
});
test('input and state are captured once before awaits; concurrent duplicate execution is refused',async()=>{
 const{s,i:original}=setup(),i=structuredClone(original),pending=m.prepareRenewal(s,i);i.contractNumber='changed after call';const p=await pending;assert.notEqual(p.business.payload.contractNumber,i.contractNumber);let reads=0;const state={...s};Object.defineProperty(state,'signedDocuments',{enumerable:true,get(){reads++;return reads===1?s.signedDocuments:[];}});await m.prepareRenewal(state,m.nextRenewalInput(s));assert.equal(reads,1);const running=m.executeRenewal(s,p);await assert.rejects(m.executeRenewal(s,p),/正在封存/);const n=await running;assert.equal(n.attempts.length,1);assert.equal(n.contracts.length,4);
});

import test from 'node:test';import assert from 'node:assert/strict';
import {createLocalPayrollConversionDocuments as create,verifyLocalPayrollConversionDocuments as verify} from './reconciliationConversionDocuments.mjs';
import {digest} from '../payrollCalculation/payrollExact.mjs';
const id=n=>'19900000-0000-4000-8000-'+String(n).padStart(12,'0');
const values=()=>({tenantId:id(1),legalEntityId:id(2),actorId:id(3),paymentId:id(4),lineId:id(5),statementId:id(6),observedAt:'2026-10-28T12:00:00.123456+08:00',payrollCurrencyCode:'CNY',paymentCurrencyCode:'USD',payrollAmount:'21.0000',paymentAmount:'3.0000'});
const quote=()=>({fromCurrencyCode:'USD',toCurrencyCode:'CNY',rate:'7.000000',effectiveAt:'2026-10-28T12:00:00.123455+08:00',validUntil:'2026-10-28T12:00:00.123457+08:00',sourceKind:'manual_approved',sourceKey:'LOCAL.initial-quote.USD-CNY'});
async function redigestAll(input){const x=structuredClone(input),known=new Map();function refs(v){if(!v||typeof v!=='object')return v;if(v.documentRevisionId&&v.schemaRevisionId&&v.digest&&known.has(v.documentRevisionId))return structuredClone(known.get(v.documentRevisionId));if(Array.isArray(v))return v.map(refs);return Object.fromEntries(Object.entries(v).map(([k,b])=>[k,refs(b)]));}for(const d of x.documents){d.body=refs(d.body);d.reference.digest=await digest(d.body);known.set(d.reference.documentRevisionId,d.reference);}x.conversion=refs(x.conversion);x.scope=refs(x.scope);return x;}
test('converted source closes exact physical14 rate, six distinct roles and native conversion shape without authority',async()=>{
 const x=await create(values(),quote()),r=await verify(x);assert.equal(r.documentCount,6);assert.equal(Object.keys(r.rate).length,14);assert.equal(r.conversion.fxRateRevisionId,r.rate.id);assert.equal(r.conversion.kind,'converted');for(const k of ['paymentAndLiabilityBindingVerified','sourceAuthorityEstablished','formalApprovalIssued','formalBookFxAsserted'])assert.equal(r[k],false);assert.equal(r.doesNotGrantExecution,true);
 const inverse=quote();inverse.fromCurrencyCode='CNY';inverse.toCurrencyCode='USD';inverse.rate='0.500000';const i=values();i.payrollAmount='6.0000';assert.equal((await verify(await create(i,inverse))).conversion.payrollAmount,'6.0000');
});
test('same currency has three roles and no fx ID or fabricated rate; even same-currency timestamp must be real',async()=>{
 const i=values();i.paymentCurrencyCode='CNY';i.payrollAmount=i.paymentAmount;const r=await verify(await create(i));assert.equal(r.documentCount,3);assert.equal(r.rate,null);assert.equal('fxRateRevisionId' in r.conversion,false);await assert.rejects(create(i,quote()),/同币/);i.observedAt='2026-02-30T12:00:00+08:00';await assert.rejects(create(i),/时刻/);
});
test('half-open microsecond rate bounds and actual orientation remain exact after document production',async()=>{
 const i=values();i.observedAt=quote().validUntil;await assert.rejects(create(i,quote()),/窗口/);i.observedAt='2026-10-28T12:00:00.123455+08:00';assert.equal((await verify(await create(i,quote()))).documentCount,6);const wrong=quote();wrong.toCurrencyCode='EUR';await assert.rejects(create(values(),wrong),/原两币/);
});
test('all-DAG redigest cannot hide dangling physical policy/approval parents or changed rate-source content',async()=>{
 const good=await create(values(),quote());for(const field of ['policy_revision_id','approval_id']){const x=structuredClone(good);x.documents.find(d=>d.localSchemaRole==='rate_snapshot').body.row[field]=id(99);await assert.rejects(verify(await redigestAll(x)),/实际来源|实际政策/);}const y=structuredClone(good);y.documents.find(d=>d.localSchemaRole==='rate_source').body.rate='8.000000';await assert.rejects(verify(await redigestAll(y)),/实际来源/);
});
test('wrong full DocRef, missing/extra role, promoted formal issuer and altered native amount reject',async()=>{
 const good=await create(values(),quote());let x=structuredClone(good);x.conversion.conversion.schemaRevisionId=id(99);await assert.rejects(verify(x),/DocRef|引用/);x=structuredClone(good);x.documents.splice(1,1);await assert.rejects(verify(x));x=structuredClone(good);x.formalApprovalIssued=true;await assert.rejects(verify(x),/非授权/);x=structuredClone(good);x.conversion.paymentAmount='4.0000';await assert.rejects(verify(await redigestAll(x)),/scope|形状/);
});

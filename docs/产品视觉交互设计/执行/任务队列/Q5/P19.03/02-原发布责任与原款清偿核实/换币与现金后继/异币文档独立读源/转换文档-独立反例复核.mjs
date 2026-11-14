import fs from 'node:fs/promises';import crypto from 'node:crypto';
import {createLocalPayrollConversionDocuments as create,verifyLocalPayrollConversionDocuments as verify} from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/reconciliationConversionDocuments.mjs';
import {digest} from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/payrollCalculation/payrollExact.mjs';
const id=n=>'a9100000-0000-4000-8000-'+String(n).padStart(12,'0');
const input={tenantId:id(1),legalEntityId:id(2),actorId:id(3),paymentId:id(4),lineId:id(5),statementId:id(6),observedAt:'2026-10-28T04:00:00.000001Z',payrollCurrencyCode:'EUR',paymentCurrencyCode:'USD',payrollAmount:'2.0000',paymentAmount:'3.0000'};
const rate={fromCurrencyCode:'EUR',toCurrencyCode:'USD',rate:'1.500000',effectiveAt:'2026-10-28T04:00:00.000000Z',validUntil:'2026-10-28T04:00:00.000002Z',sourceKind:'contract',sourceKey:'LOCAL.independent.rate'};
const results=[],record=(name,passed,detail={})=>results.push({name,passed,...detail});
async function reject(name,fn){try{await fn();record(name,false,{error:'accepted counterexample'});}catch(e){record(name,true,{rejection:e.message});}}
async function rehash(input){const x=structuredClone(input),known=new Map();function refs(v){if(!v||typeof v!=='object')return v;if(v.documentRevisionId&&v.schemaRevisionId&&v.digest&&known.has(v.documentRevisionId))return structuredClone(known.get(v.documentRevisionId));if(Array.isArray(v))return v.map(refs);return Object.fromEntries(Object.entries(v).map(([k,b])=>[k,refs(b)]));}for(const d of x.documents){d.body=refs(d.body);d.reference.digest=await digest(d.body);known.set(d.reference.documentRevisionId,d.reference);}x.conversion=refs(x.conversion);x.scope=refs(x.scope);return x;}
const good=await create(input,rate),checked=await verify(good);record('independent inverse orientation3USD=2EUR and six roles content-only',checked.conversion.payrollAmount==='2.0000'&&checked.documentCount===6&&checked.doesNotGrantExecution&&checked.formalApprovalIssued===false&&checked.sourceAuthorityEstablished===false);
await fs.writeFile(new URL('转换文档-异币独立正例原文.json',import.meta.url),JSON.stringify(good,null,2));
const same=await create({...input,paymentCurrencyCode:'EUR',paymentAmount:'2.0000'});record('same currency has no rate body or rate ID', (await verify(same)).documentCount===3&&!('fxRateRevisionId'in same.conversion));await fs.writeFile(new URL('转换文档-同币独立正例原文.json',import.meta.url),JSON.stringify(same,null,2));
for(const [name,mutate] of [
 ['physical policy points to unrelated UUID',x=>x.documents.find(d=>d.localSchemaRole==='rate_snapshot').body.row.policy_revision_id=id(90)],
 ['physical approval points to unrelated UUID',x=>x.documents.find(d=>d.localSchemaRole==='rate_snapshot').body.row.approval_id=id(91)],
 ['rate source swaps legal entity',x=>x.documents.find(d=>d.localSchemaRole==='rate_source').body.legalEntityId=id(92)],
 ['approval changes actor',x=>x.documents.find(d=>d.localSchemaRole==='rate_approval').body.actorId=id(93)],
 ['approval changes bound rateId',x=>x.documents.find(d=>d.localSchemaRole==='rate_approval').body.rateId=id(94)],
 ['physical rate changes while quote remains original',x=>x.documents.find(d=>d.localSchemaRole==='rate_snapshot').body.row.rate='1.600000'],
 ['scope switches payment binding',x=>x.documents.find(d=>d.localSchemaRole==='scope').body.intent.paymentId=id(95)],
 ['conversion body claims execution',x=>x.documents.find(d=>d.localSchemaRole==='conversion').body.doesNotGrantExecution=false],
 ['native outer changes amount',x=>x.conversion.paymentAmount='4.0000'],
 ['rate source swaps tenant',x=>x.documents.find(d=>d.localSchemaRole==='rate_source').body.tenantId=id(96)]
 ]){const x=structuredClone(good);mutate(x);await reject('all-DAG redigest rejects '+name,async()=>verify(await rehash(x)));}
await reject('exclusive microsecond end rejects',()=>create({...input,observedAt:rate.validUntil},rate));
await reject('one microsecond before start rejects',()=>create({...input,observedAt:'2026-10-28T03:59:59.999999Z'},rate));
await reject('same-currency invalid date rejects',()=>create({...input,paymentCurrencyCode:'EUR',paymentAmount:'2.0000',observedAt:'2026-02-30T04:00:00Z'}));
for(const badRate of ['0.000000','-1.000000','NaN','1.5000001'])await reject('invalid rate '+badRate,()=>create(input,{...rate,rate:badRate}));
const extra=structuredClone(good);extra.documents.push({...extra.documents[0],reference:{...extra.documents[0].reference,documentRevisionId:id(97)}});await reject('extra duplicate policy role rejects',()=>verify(extra));
const wrong=structuredClone(good);wrong.scope.schemaRevisionId=id(98);await reject('scope full DocRef wrong schema rejects',()=>verify(wrong));
const promoted=structuredClone(good);promoted.formalIssuerIssued=true;await reject('promoted formal issuer top flag rejects',()=>verify(promoted));
const pins={};for(const name of ['reconciliationConversionDocuments.mjs','reconciliationConversionDocuments.test.mjs','reconciliationConversion.mjs','reconciliationCashTables.mjs']){const bytes=await fs.readFile('/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/'+name);pins[name]={bytes:bytes.length,sha256:crypto.createHash('sha256').update(bytes).digest('hex')};}
const report={scope:'Independent content/typed-row/source-policy-approval-reference checks only; no real payroll source, native issuer, SQL FK, writer or Browser',results,pins,newCounterexampleFound:results.some(r=>!r.passed)};await fs.writeFile(new URL('转换文档-独立反例复核.actual.json',import.meta.url),JSON.stringify(report,null,2));console.log(JSON.stringify(report));if(report.newCounterexampleFound)process.exitCode=1;

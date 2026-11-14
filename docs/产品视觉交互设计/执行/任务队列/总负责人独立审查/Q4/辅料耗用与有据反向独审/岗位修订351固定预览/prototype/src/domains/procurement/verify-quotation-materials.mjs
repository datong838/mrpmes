import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { applicableScopes, candidateBusiness, compareQuoteBodies, compareScopes, fixed, loadQuoteEvent, micros, ordinaryReference, quotationErrors, quotationInitial, probeQuotation, quotationDigest, quoteBody, quoteEvents, quoteMaterial, readQuotationOriginal, saveQuotationCandidate, scopeErrors } from './quotationModel.js';
const clone = x => JSON.parse(JSON.stringify(x));
const checks=[]; const test=(name,fn)=>{fn();checks.push({name,passed:true});};
const initial=quotationInitial();
const originalSchema=JSON.parse(readFileSync('docs/system/新MES系统设计/全波次设计附件/U25整轮审查/purchase475/contracts/twenty-one-business-and-result.bundle.schema.json','utf8'));
test('original five fields recomputed from actual UTF8 bytes with independent crypto',()=>{
  for(const e of quoteEvents){const s=loadQuoteEvent(initial,e.key),r=ordinaryReference(s);assert.deepEqual(Object.keys(r).sort(),['byteSize','documentId','documentRevisionId','observedLifecycleVersion','sha256']);assert.equal(r.sha256,createHash('sha256').update(e.original.bytes,'utf8').digest('hex'));assert.equal(r.byteSize,String(Buffer.byteLength(e.original.bytes,'utf8')));assert.equal(r.observedLifecycleVersion,e.original.observedLifecycleVersion);}
  assert.equal(ordinaryReference(initial).observedLifecycleVersion,'9007199254740993');
});
test('complete body and exact original required scope fields; invited identity never fabricated',()=>{
  assert.deepEqual(quotationErrors(initial),[]);const b=candidateBusiness(initial);assert.equal(b.origin.kind,'unsolicited');assert.ok(b.origin.reason);assert.equal(Object.hasOwn(b.origin,'inquiryRevisionId'),false);assert.deepEqual(Object.keys(b.body.scopes[0]).sort(),originalSchema.$defs['native.2772627e4f063afd7e52'].required.slice().sort());assert.equal(b.body.scopes[0].inquiryLineId,null);assert.equal(b.body.scopes[0].specification.mode,'item_only');assert.equal(Object.keys(b.body.supplierEvidence).length,5);assert.equal(Object.keys(b.body.terms).length,3);const extra=clone(initial);extra.scopes[0].sourceAllocations=[];assert.ok(quotationErrors(extra).some(x=>x.includes('原23字段')));
});
test('four-place price and six-place quantity boundaries, no numeric floating loss',()=>{
  assert.equal(fixed('9999999999999999.9999',4,16),99999999999999999999n);assert.equal(fixed('99999999999999.999999',6,14),99999999999999999999n);
  for(const [v,n,d] of [['1.00001',4,16],['10000000000000000',4,16],['1e2',4,16],['-1',6,14],['01',6,14],['1.0000001',6,14]])assert.throws(()=>fixed(v,n,d));
});
test('half-open quantity and time endpoints plus one-microsecond predecessor',()=>{
  const p=initial.scopes,at='2026-10-27T08:00:00+08:00';assert.equal(applicableScopes(p,'99.999999',at).matches.length,0);assert.equal(applicableScopes(p,'100',at).matches[0].clientLineKey,'Q4-SCOPE-1');assert.equal(applicableScopes(p,'499.999999',at).matches[0].clientLineKey,'Q4-SCOPE-1');assert.equal(applicableScopes(p,'500',at).matches[0].clientLineKey,'Q4-SCOPE-2');assert.equal(applicableScopes(p,'1000',at).matches.length,0);assert.equal(applicableScopes(p,'500','2026-10-31T23:59:59.999999+08:00').matches.length,1);assert.equal(applicableScopes(p,'500','2026-11-01T00:00:00+08:00').matches.length,0);
  assert.equal(micros('2026-10-27T08:00:00.000001+08:00')-micros('2026-10-27T00:00:00Z'),1n);assert.equal(micros('0001-01-01T00:00:00Z')<micros('0100-01-01T00:00:00Z'),true);assert.throws(()=>micros('2026-02-30T12:00:00+08:00'));assert.throws(()=>micros('2026-10-27T25:00:00+08:00'));
});
test('overlap rejected but adjacent windows/tiers allowed; no minimum-price masking',()=>{
  const p=clone(initial.scopes);assert.deepEqual(scopeErrors(p),[]);p[1].minQuantity='499.999999';assert.ok(scopeErrors(p).some(x=>x.includes('重叠')));p[1].validFrom=p[0].validUntil;p[1].validUntil='2026-11-02T00:00:00+08:00';assert.equal(scopeErrors(p).some(x=>x.includes('重叠')),false);
});
test('NULL does not silently grant unlimited quantity or duration; zero has no free policy',()=>{
  for(const update of [{maxQuantity:null},{maxQuantityKind:'unbounded',maxQuantity:null},{validUntil:null},{validityEndKind:'open_ended',validUntil:null},{unitPrice:'0'}]){const s=clone(initial);Object.assign(s.scopes[0],update);assert.ok(quotationErrors(s).length);}
});
test('different currency/tax/unit/terms not ranked; numeric tax aliases and price sorting exact',()=>{
  const a=initial.scopes[0];for(const update of [{currencyCode:'USD'},{taxBasis:'exclusive'},{priceUomId:quoteMaterial.piece}])assert.equal(compareScopes(a,{...a,...update}).comparable,false);
  assert.equal(compareScopes(a,{...a,taxRate:'0.13'}).comparable,true);assert.equal(compareScopes({...a,unitPrice:'9.1000'},{...a,unitPrice:'10.0000'}).relation,'lower');const b=quoteBody(initial),c=clone(b);c.terms.sha256='f'.repeat(64);assert.equal(compareQuoteBodies(b,c,'500',initial.receivedAt).comparable,false);assert.equal(compareQuoteBodies(b,b,'1000',initial.receivedAt).comparable,false);
});
test('edited interpretation does not pretend new raw evidence; arbitrary source event refused',()=>{
  const s=clone(initial);s.scopes[0].unitPrice='1.0000';assert.ok(quotationErrors(s).some(x=>x.includes('解释与本次原件')));s.sourceEventKey='RANDOM-NEW-EVENT';assert.ok(quotationErrors(s).some(x=>x.includes('不能另造事件键')));s.sourceEventKey=initial.sourceEventKey;s.scopes.push({...s.scopes[0],clientLineKey:'NEW'});assert.ok(quotationErrors(s).some(x=>x.includes('额外或缺失')));
});
test('independent review repair: purpose/tier source bindings and unsupported probe price',()=>{
  for(const change of [{purpose:'nonproduction'},{tierBasis:'order_item_total'}]){const s=clone(initial);s.scopes.forEach(x=>Object.assign(x,change));assert.ok(quotationErrors(s).some(x=>x.includes('用途/数量档口径')));assert.ok(probeQuotation(s,'500',initial.receivedAt).error);}
  const s=clone(initial);s.scopes[0].unitPrice='1.0000';assert.equal(probeQuotation(s,'100',initial.receivedAt).matches.length,0);assert.ok(probeQuotation(s,'100',initial.receivedAt).error.includes('未获本次原件支持'));
});
let first=saveQuotationCandidate(initial,{nonce:'first'}),secondRecord;
test('candidate register then append preserves first bytes; no licence/head/adoption invented',()=>{
  assert.equal(first.candidates.length,1);assert.equal(first.candidates[0].kind,'local-quotation-candidate-not-command-R');const old=JSON.stringify(first.candidates[0]);assert.ok(quotationErrors(first).some(x=>x.includes('同一报价系列')));
  const edited=loadQuoteEvent(first,quoteEvents[1].key);const blocked=saveQuotationCandidate(edited,{nonce:'conflict',expectedLatest:'0'});assert.equal(blocked.candidates.length,1);const next=saveQuotationCandidate(edited,{nonce:'second',expectedLatest:'1'});assert.equal(next.candidates.length,2);secondRecord=next.candidates[1];assert.equal(JSON.stringify(next.candidates[0]),old);const b=next.candidates[1].business;assert.equal(b.expectedLatestRevisionNo,'1');assert.equal(b.quote.expectedVersion,'1');assert.equal(Object.hasOwn(next.candidates[1],'activeRevisionId'),false);assert.equal(Object.hasOwn(next.candidates[1],'committedBusinessObjects'),false);assert.equal(b.body.supplierEvidence.documentRevisionId,quoteEvents[1].original.documentRevisionId);
});
test('lost response freezes original key/body; revoked/offline query never repeats append',()=>{
  const freshFirst=saveQuotationCandidate(quotationInitial(),{nonce:'recovery-first'});const s=loadQuoteEvent(freshFirst,quoteEvents[1].key),pending=saveQuotationCandidate(s,{nonce:'lost',condition:'lost'}),raw=JSON.stringify(pending.pending);assert.equal(pending.candidates.length,1);assert.equal(JSON.stringify(saveQuotationCandidate(pending,{nonce:'wrong'}).pending),raw);for(const c of ['denied','offline','changed','missing'])assert.equal(JSON.stringify(readQuotationOriginal(pending,c).pending),raw);const r=readQuotationOriginal(pending,'ready');assert.equal(r.candidates.length,2);assert.equal(r.candidates[1].key,'Q4-QUOTE-LOCAL-lost');assert.equal(r.pending,null);assert.equal(readQuotationOriginal(r,'ready').candidates.length,2);
});
test('local original package rejects five corruptions and publicly recalculated body digest',()=>{
  const changes=[p=>{p.key='OTHER';},p=>{p.record.identity.command='supplier.reviewQuotation';},p=>{p.record.business.reason='另一意图';},p=>{p.record.body.scopes[0].unitPrice='1.0000';},p=>{p.record.digest='f'.repeat(64);}];
  for(let i=0;i<changes.length;i++){const p=saveQuotationCandidate(quotationInitial(),{nonce:`damaged-${i}`,condition:'lost'}),changed=clone(p);changes[i](changed.pending);const r=readQuotationOriginal(changed,'ready');assert.ok(r.pending);assert.equal(r.candidates.length,0);}
  const p=saveQuotationCandidate(quotationInitial(),{nonce:'reseal',condition:'lost'});p.pending.record.body.scopes[0].unitPrice='1.0000';p.pending.record.business.body.scopes[0].unitPrice='1.0000';p.pending.record.digest=quotationDigest(p.pending.record.body);assert.ok(readQuotationOriginal(p,'ready').pending);
});
test('all prerequisite scenarios block local save without changing candidate history',()=>{
  for(const condition of ['denied','missing','changed','conflict','offline'])assert.equal(saveQuotationCandidate(initial,{condition}).candidates.length,0);
});
const result={scope:'local quotation material semantics and raw-byte hash; not full 477/485 schema, service, approval or all-client acceptance',checks,ordinaryReferences:quoteEvents.map(e=>ordinaryReference(loadQuoteEvent(initial,e.key))),businessExamples:[first.candidates[0].business,secondRecord.business]};
if(process.argv[2]){writeFileSync(process.argv[2],JSON.stringify(result,null,2)+'\n');const dir=join(process.argv[2],'..','合成原件');mkdirSync(dir,{recursive:true});for(const e of quoteEvents)writeFileSync(join(dir,e.original.label),e.original.bytes,'utf8');}
console.log(JSON.stringify({passed:checks.length,scope:result.scope}));

import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,'../../../../../../..');
const {digest}=await import(resolve(root,'docs/产品视觉交互设计/交互原型/src/domains/salesSettlement/sourcePreparation.mjs'));
const {shapeIssues}=await import(resolve(root,'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/schemaCheck.js'));
const path='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/financeContracts510/P1-结算票据日息契约/19完整业务结果及票据读取.bundle.schema.json',bytes=readFileSync(resolve(root,path));assert.equal(createHash('sha256').update(bytes).digest('hex'),'7cd8135b517ee809eab7b72f303aedbbfb17ace839c4d862ada4eeda86eff630');const schema=JSON.parse(bytes);
function expand(v){if(Array.isArray(v))return v.map(expand);if(!v||typeof v!=='object')return v;if(v.$ref)return expand(schema.$defs[v.$ref.split('/').at(-1)]);return Object.fromEntries(Object.entries(v).map(([k,x])=>[k,expand(x)]));}
const read=f=>JSON.parse(readFileSync(resolve(here,f)));const unknown=read('浏览器unknown原B.json'),found=read('浏览器原键恢复BR.json'),repeated=read('浏览器重复查询BR.json'),both=read('浏览器两批BR.json'),current=read('浏览器当前容量.json');
assert.equal(unknown.status,'unknown');assert.equal(unknown.result,null);assert.equal(unknown.receiptId,null);assert.deepEqual(unknown.business,found.business);assert.equal(unknown.key,found.key);assert.deepEqual(found,repeated);assert.deepEqual(found,both[0]);assert.equal(both.length,2);assert.notEqual(both[0].key,both[1].key);assert.notEqual(both[0].result.financialDocumentId,both[1].result.financialDocumentId);
for(const a of both){assert.equal(a.status,'recorded');assert.equal(a.requestDigest,await digest(a.business));assert.equal(a.resultDigest,await digest(a.result));for(const [kind,v]of[['B',a.business],['R',a.result]])assert.deepEqual(shapeIssues(expand(schema.$defs[kind+'-'+a.actionVariantKey]),v),[]);assert.equal(a.result.totalAmount,'918.6000');assert.deepEqual(a.result.interestProjection,{kind:'not_applicable',reason:'payable_document'});assert.equal(a.result.priceSourceMappings.length,3);assert.deepEqual(a.result.sourceAllocationIds,a.result.priceSourceMappings.map(m=>m.billingSourceId));assert.deepEqual(a.business.payload.sources.map(s=>s.sourceRowKey),a.result.priceSourceMappings.map(m=>m.sourceRowKey));assert.equal(new Set(a.result.priceSourceMappings.map(m=>m.financialLineId)).size,3);}
assert.deepEqual(current.rows.map(r=>r.remaining),['300.000000','40.000000','100.0000']);
writeFileSync(resolve(here,'浏览器原包有限核查.json'),JSON.stringify({passed:true,scope:'actual browser B/R shapes, canonical digests, original-key identity, repeated lookup unchanged, two independent legal batches, current source remainder; no production Schema/SQL/enterprise collector acceptance',originalKey:found.key,documentIds:both.map(a=>a.result.financialDocumentId),current:current.rows},null,2));
console.log('PASS actual unknown→original lookup→repeat lookup→second batch; both original B/R and current capacity');

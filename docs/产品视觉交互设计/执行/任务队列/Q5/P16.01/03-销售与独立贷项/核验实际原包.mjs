import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,'../../../../../../..');
const {digest}=await import(resolve(root,'docs/产品视觉交互设计/交互原型/src/domains/salesSettlement/sourcePreparation.mjs'));
const {shapeIssues}=await import(resolve(root,'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/schemaCheck.js'));
const bytes=readFileSync(resolve(root,'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/financeContracts510/P1-结算票据日息契约/19完整业务结果及票据读取.bundle.schema.json'));assert.equal(createHash('sha256').update(bytes).digest('hex'),'7cd8135b517ee809eab7b72f303aedbbfb17ace839c4d862ada4eeda86eff630');const schema=JSON.parse(bytes);
function expand(v){if(Array.isArray(v))return v.map(expand);if(!v||typeof v!=='object')return v;if(v.$ref)return expand(schema.$defs[v.$ref.split('/').at(-1)]);return Object.fromEntries(Object.entries(v).map(([k,x])=>[k,expand(x)]));}
const read=f=>JSON.parse(readFileSync(resolve(here,f)));
const sales=read('浏览器销售读回BR.json'),credit=read('浏览器客户贷项BR.json'),purchase=read('浏览器采购贷项BR.json'),photoCredit=read('浏览器客户贷项复拍BR.json'),finalCredit=read('浏览器当前稿贷项BR.json'),unknown=read('浏览器销售unknown原包.json');
for(const a of [sales,credit,purchase,photoCredit,finalCredit]){assert.equal(a.status,'recorded');assert.equal(a.requestDigest,await digest(a.business));assert.equal(a.resultDigest,await digest(a.result));for(const [kind,v]of[['B',a.business],['R',a.result]])assert.deepEqual(shapeIssues(expand(schema.$defs[kind+'-'+a.actionVariantKey]),v),[]);assert.deepEqual(a.result.sourceAllocationIds,a.result.priceSourceMappings.map(r=>r.billingSourceId));assert.deepEqual(a.business.payload.sources.map(s=>s.sourceRowKey),a.result.priceSourceMappings.map(r=>r.sourceRowKey));}
assert.equal(unknown.status,'unknown');assert.equal(unknown.result,null);assert.equal(unknown.key,sales.key);assert.deepEqual(unknown.business,sales.business);assert.deepEqual(read('浏览器销售再查BR.json'),sales);
assert.equal(sales.business.payload.documentKind,'settlement');assert.equal(sales.result.totalAmount,'904.0000');assert.equal(sales.result.interestProjection.principalDelta,'904.0000');
assert.equal(credit.business.payload.documentKind,'credit_note');assert.equal(credit.result.totalAmount,'141.2500');assert.equal(credit.result.interestProjection.principalDelta,'-141.2500');const alw=credit.business.payload.sources.find(s=>s.sourceKind==='allowance');assert.equal(alw.settledAmount,'113.0000');assert.ok(!('expectedVersion'in alw.sourceLine));assert.ok('sourceReceiptId'in alw.sourceLine);assert.notEqual(alw.sourceLine.sourceReceiptId,credit.receiptId);
assert.equal(purchase.result.totalAmount,'28.2500');assert.equal(purchase.business.payload.direction,'payable');assert.deepEqual(purchase.result.interestProjection,{kind:'not_applicable',reason:'payable_document'});
assert.equal(finalCredit.result.interestProjection.principalDelta,'-141.2500');assert.notEqual(finalCredit.result.financialDocumentId,photoCredit.result.financialDocumentId);
const preview=read('浏览器销售分量准备.json');assert.deepEqual(preview.preview.lines.map(l=>l.netAmount),['500.0000','300.0000']);assert.deepEqual(preview.preview.lines.map(l=>l.price.unitPrice),['2.50000000','3.00000000']);
writeFileSync(resolve(here,'实际原包有限核查.json'),JSON.stringify({passed:true,scope:'five browser original B/R finite shapes/digests; separate sales prices; original-key unknown found and repeat; positive customer document, negative independent credit, payable NA; not physical SQL, enterprise source or full schema acceptance',documentIds:[sales,credit,purchase,photoCredit,finalCredit].map(a=>a.result.financialDocumentId),amounts:[sales,credit,purchase].map(a=>a.result.totalAmount)},null,2));console.log('PASS actual sales/credit/purchase original packets and original-key recovery');

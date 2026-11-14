import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,resolve} from 'node:path';
const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,'../../../../../..');
const {shapeIssues}=await import(resolve(root,'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/schemaCheck.js'));
const {digest}=await import(resolve(root,'docs/产品视觉交互设计/交互原型/src/domains/finance/allocationCase.mjs'));
const schema=JSON.parse(readFileSync(resolve(root,'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/financeContracts510/P1-结算票据日息契约/19完整业务结果及票据读取.bundle.schema.json'),'utf8'));
function deref(v){if(Array.isArray(v))return v.map(deref);if(!v||typeof v!=='object')return v;if(v.$ref)return deref(schema.$defs[v.$ref.split('/').at(-1)]);return Object.fromEntries(Object.entries(v).map(([k,x])=>[k,deref(x)]));}
const read=name=>JSON.parse(readFileSync(resolve(here,name),'utf8'));
const pairs=[read('修复后浏览器核销BR.json'),read('修复后浏览器反向BR.json')];
for(const [b,r,doc]of pairs){assert.deepEqual(shapeIssues(deref(schema.$defs['B-'+b.actionVariantKey]),b),[]);assert.deepEqual(shapeIssues(deref(schema.$defs['R-'+b.actionVariantKey]),r),[]);assert.equal(r.paymentBudgetAfter.documentRevisionId,doc.id);assert.equal(r.paymentBudgetAfter.digest,await digest(doc.content));assert.equal(doc.contentDigest,r.paymentBudgetAfter.digest);assert.equal(r.paymentVersion,'9007199254740993');assert.equal(r.recipientOutcome.bankCommandSent,false);}
const [alloc,rev]=pairs;assert.equal(alloc[1].allocations[0].allocationId,rev[1].allocationId);assert.equal(alloc[1].paymentId,rev[1].paymentId);assert.equal(alloc[1].purposeChanges[0].scopeId,rev[1].purposeChanges[0].scopeId);assert.equal(alloc[1].purposeChanges[0].economicUseKey,rev[1].purposeChanges[0].economicUseKey);assert.equal(rev[1].recovered.documentAmount,'1000.0000');assert.equal(rev[1].purposeChanges[0].settlementAllocationId,null);assert.equal(rev[2].content.rootRemaining,'3000.0000');assert.equal(rev[2].content.lineRemaining,'2000.0000');assert.equal(rev[2].content.debtRemaining,'4000.0000');
const evidence={status:'PASS',scope:'浏览器实际DOM原件的两B两R递归有限形状、预算原件digest、同原款原allocation同scope/key、精确版本/false/null及部分反向余额；非独立业务验收/非完整JSON Schema引擎/非正式MES',pairCount:2,files:['修复后浏览器核销BR.json','修复后浏览器反向BR.json'],checks:['original B/R finite shape','budget original content digest','same payment/allocation/scope/economicUseKey','immutable exact payment version','false/null branches','debt recovery with retained root/line consumption']};writeFileSync(resolve(here,'浏览器原件有限核查.json'),JSON.stringify(evidence,null,2));console.log(JSON.stringify(evidence));

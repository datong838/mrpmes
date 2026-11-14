import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,'../../../../../../..');
const manifest=JSON.parse(readFileSync(resolve(here,'稳定来源与验收边界.json'),'utf8'));
const {digest,canonical,assertFive}=await import(pathToFileURL(resolve(here,`source-${manifest.modelSha256}.mjs`)));
const {shapeIssues}=await import(pathToFileURL(resolve(root,'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/schemaCheck.js')));
const schema=JSON.parse(readFileSync(resolve(root,'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/financeContracts510/P1-结算票据日息契约/19完整业务结果及票据读取.bundle.schema.json'),'utf8'));
function expand(v){if(Array.isArray(v))return v.map(expand);if(!v||typeof v!=='object')return v;if(v.$ref)return expand(schema.$defs[v.$ref.split('/').at(-1)]);return Object.fromEntries(Object.entries(v).map(([k,x])=>[k,expand(x)]));}
const read=name=>JSON.parse(readFileSync(resolve(here,name),'utf8'));
const employee=read('员工原键读回BR.json'),employeeReverse=read('员工反向BR.json'),supplier=read('供应商正常核销BR.json'),supplierReverse=read('供应商正常反向BR.json');
for(const [b,r,doc] of [employee,employeeReverse,supplier,supplierReverse]){assert.deepEqual(shapeIssues(expand(schema.$defs['B-'+b.actionVariantKey]),b),[]);assert.deepEqual(shapeIssues(expand(schema.$defs['R-'+b.actionVariantKey]),r),[]);assert.equal(r.paymentBudgetAfter.digest,await digest(doc.content));assert.equal(r.paymentBudgetAfter.documentRevisionId,doc.id);assert.equal(r.paymentVersion,'9007199254740993');if(r.recovered)assertFive(r.recovered);}
const unknown=read('员工实际unknown-DOM.json');assert.equal(unknown[1].status,'unknown');assert.ok(!('kind'in unknown[1]));assert.equal(canonical(unknown[0]),canonical(employee[0]));
const notFound=read('供应商not-found前后.json');assert.equal(notFound.before[1].status,'unknown');assert.equal(notFound.after[1].status,'unknown');assert.equal(notFound.after[1].lookup,'not_found_keep_unknown');assert.equal(canonical(notFound.before[0]),canonical(notFound.after[0]));assert.ok(!('kind'in notFound.after[1]));
for(const [a,b]of [[employee,employeeReverse],[supplier,supplierReverse]]){assert.equal(a[1].paymentId,b[1].paymentId);assert.equal(a[1].allocations[0].allocationId,b[1].allocationId);assert.equal(b[1].recovered.fxDifferenceBase,'-100.0000');assert.equal(b[2].content.rootRemaining,'3000.0000');assert.equal(b[2].content.debtRemaining,'4000.0000');}
const result={status:'PASS',sourceSha256:manifest.modelSha256,scope:'actual DOM four complete B/R finite shapes, original budget digests, original identity/payment/allocation and negative FX, unknown no fake R, not_found same B keeps unknown; abstract purpose semantics excluded',pairs:4,unknownBranches:2};writeFileSync(resolve(here,'实际DOM原包有限核查.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result));

import {readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {shapeIssues} from '../../../../../交互原型/src/domains/configurationGovernance/schemaCheck.js';
const fixture=JSON.parse(await readFile(new URL('无量服务与零额未执行设计向量.json',import.meta.url),'utf8'));
const raw=JSON.parse(await readFile(new URL('准确两动作原定义.json',import.meta.url),'utf8'));
const Bs=[fixture.positiveService.bindB,...fixture.positiveService.releaseDesignInputs,fixture.zeroService.bindB,fixture.zeroService.releaseB];
const results=[];
for(const B of Bs){const def=raw['B-'+B.actionVariantKey],issues=shapeIssues(def,B);assert.deepEqual(issues,[]);const rows=B.payload.bindings??[B.payload];for(const row of rows){assert.equal(row.targetKind,'service_debt');assert.ok(!('quantity'in row));assert.ok(!('uomId'in row));}const bad=structuredClone(B),target=bad.payload.bindings?.[0]??bad.payload;target.quantity={value:'1.000000',uomId:'16180000-0000-4000-8000-000000000099'};assert.ok(shapeIssues(def,bad).length>0);results.push({command:B.commandCode,amounts:rows.map(r=>r.serviceBasisAmount),finiteShape:'pass',fabricatedQuantityRejected:true});}
const rdef=raw['R-AV458-a1750c13ea0a2f65c017'];assert.ok(rdef.required.includes('restoredQuoteBasisAmount'));assert.deepEqual(shapeIssues(rdef.properties.restoredQuoteBasisAmount,null),[]);assert.deepEqual(shapeIssues(rdef.properties.restoredQuoteBasisAmount,'0.0000'),[]);assert.ok(shapeIssues(rdef.properties.restoredQuoteBasisAmount,'unknown').length>0);
const report={status:'DESIGN_VECTOR_FINITE_CHECK_ONLY',businessExecuted:false,standardJsonSchema:false,successfulRGenerated:false,results,nullableAndZeroResultBranches:'finite property-shape only, no runtime source eligibility inferred'};await writeFile(new URL('未执行向量有限结构核验.json',import.meta.url),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));

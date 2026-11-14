import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {shapeIssues} from '../../../../交互原型/src/domains/configurationGovernance/schemaCheck.js';
import {stable} from '../../../../交互原型/src/domains/engineeringBundle/draftModel.js';
const here=new URL('./',import.meta.url),catalog=JSON.parse(fs.readFileSync(new URL('../../../../交互原型/src/domains/engineeringBundle/routeContractCatalog.json',here)));
const evidence={scope:'Final own IAB tab1 DOM originals, independent fresh app; current509 pure logical business + explicitly retained428 replay + inner native B/R. Finite structure checker, not five-role runtime or complete JSON Schema acceptance.',records:[]};
for(const file of ['最终隔离修复浏览器原记录-第1版.json','最终隔离修复浏览器原记录-第2版.json']){
 const bytes=fs.readFileSync(new URL(file,here)),r=JSON.parse(bytes),phase=r.input.identity.command.endsWith('createDraft')?'create':'revise',schemas=catalog.identities[phase].schemas;
 const values={pureBusiness:r.input.pureBusiness,logical:r.input.logical,currentLogical509:r.input.logicalBusiness509,nativeRequest:r.input.nativeRequest,nativeResponse:r.nativeResponse};
 const checks=Object.fromEntries(Object.entries(values).map(([k,v])=>[k,shapeIssues(schemas[k],v)]));
 for(const issues of Object.values(checks))assert.deepEqual(issues,[]);
 assert.equal('idempotencyKey'in r.input.logicalBusiness509,false);assert.equal(r.head.body.steps[0].standardMinutes,'30.000001');assert.equal(r.head.body.steps[0].parameters[2].booleanValue,false);assert.equal('specRevision'in r.head.body,true);
 const digest=createHash('sha256').update(stable(r.head.body)).digest('hex');assert.equal(digest,r.nativeResponse.result.contentDigest);
 assert.equal(r.input.nativeRequest.idempotencyKey,r.nativeResponse.receipt.idempotencyKey);
 evidence.records.push({file,sha256:createHash('sha256').update(bytes).digest('hex'),identity:r.input.identity,checks,key:r.input.nativeRequest.idempotencyKey,receiptId:r.nativeResponse.receipt.receiptId,version:r.nativeResponse.result.draftVersion,draftId:r.nativeResponse.result.draftId,contentDigest:digest,standardMinutes:r.head.body.steps[0].standardMinutes,booleanValue:r.head.body.steps[0].parameters[2].booleanValue,sourceBranch:'specRevision'});
}
assert.equal(new Set(evidence.records.map(r=>r.draftId)).size,1);assert.deepEqual(evidence.records.map(r=>r.version),['1','2']);
console.log(JSON.stringify(evidence,null,2));

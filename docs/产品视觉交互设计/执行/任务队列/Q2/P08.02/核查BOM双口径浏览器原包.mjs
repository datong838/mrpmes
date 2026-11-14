import fs from 'node:fs';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {shapeIssues} from '../../../../交互原型/src/domains/configurationGovernance/schemaCheck.js';
import {stable} from '../../../../交互原型/src/domains/engineeringBundle/draftModel.js';
const here=new URL('./',import.meta.url),catalog=JSON.parse(fs.readFileSync(new URL('../../../../交互原型/src/domains/engineeringBundle/bomContractCatalog.json',here)));
const evidence={scope:'actual own IAB tab1 same-app route-to-BOM continuity; two local original records, explicit read-only unknown recovery and independent source ACL masking. Finite inner Schema projections/content/line checks; not full nested source, five-role, official writer or six-client acceptance.',records:[]};
for(const file of ['BOM双口径浏览器原记录-每基准第1版.json','BOM双口径浏览器原记录-本节点第2版.json']){
 const bytes=fs.readFileSync(new URL(file,here)),r=JSON.parse(bytes),phase=r.sequence===1?'create':'revise',schemas=catalog.identities[phase].schemas;
 const values={pureBusiness:r.input.pureBusiness,logical:r.input.logical,currentLogical509:r.input.logicalBusiness509,nativeRequest:r.input.nativeRequest,nativeResponse:r.nativeResponse};
 const checks=Object.fromEntries(Object.entries(values).map(([k,v])=>[k,shapeIssues(schemas[k],v)]));for(const issues of Object.values(checks))assert.deepEqual(issues,[]);
 const contentIssues=shapeIssues(catalog.contentCodec.contentSchema,r.head.body),lineIssues=r.head.body.lines.map(l=>shapeIssues(catalog.contentCodec.lineSchema,l));assert.deepEqual(contentIssues,[]);assert.ok(lineIssues.every(x=>!x.length));
 const digest=createHash('sha256').update(stable(r.head.body)).digest('hex');assert.equal(digest,r.nativeResponse.result.contentDigest);assert.equal(r.input.nativeRequest.idempotencyKey,r.nativeResponse.receipt.idempotencyKey);
 if(r.priorHead)assert.equal(r.input.nativeRequest.payload.contentDigest,r.priorHead.digest);
 assert.equal(r.head.body.routeDraft.id,r.routeSource.id);assert.equal(r.head.body.routeDraft.expectedVersion,r.routeSource.version);assert.ok(r.routeSource.body.steps.some(x=>x.clientLineKey===r.head.body.lines[0].routeStepKey));
 evidence.records.push({file,sha256:createHash('sha256').update(bytes).digest('hex'),identity:r.input.identity,checks,contentIssues,lineIssues,key:r.input.nativeRequest.idempotencyKey,receiptId:r.nativeResponse.receipt.receiptId,version:r.head.version,draftId:r.head.id,routeId:r.routeSource.id,routeVersion:r.routeSource.version,priorDigest:r.input.nativeRequest.payload.contentDigest||null,newDigest:digest,quantityKind:r.head.body.lines[0].quantityKind,componentKind:r.head.body.lines[0].componentResolution.kind});
}
assert.equal(new Set(evidence.records.map(r=>r.draftId)).size,1);assert.equal(new Set(evidence.records.map(r=>r.routeId)).size,1);assert.deepEqual(evidence.records.map(r=>r.version),['1','2']);assert.deepEqual(evidence.records.map(r=>r.routeVersion),['1','1']);assert.deepEqual(evidence.records.map(r=>r.quantityKind),['formula','formula']);
const a=JSON.parse(fs.readFileSync(new URL('BOM双口径浏览器原记录-每基准第1版.json',here))),b=JSON.parse(fs.readFileSync(new URL('BOM双口径浏览器原记录-本节点第2版.json',here)));
assert.equal(a.head.body.quantityBasis.basisQuantity,'10');assert.equal(b.head.body.quantityBasis.basisQuantity,'10');assert.equal(a.head.body.lines[0].formulaOutputBasis,'per_basis');assert.equal(b.head.body.lines[0].formulaOutputBasis,'per_execution');assert.notEqual(a.head.body.lines[0].formulaRevision.id,b.head.body.lines[0].formulaRevision.id);assert.notEqual(a.head.body.lines[0].formulaProgram.id,b.head.body.lines[0].formulaProgram.id);
const explanation=fs.readFileSync(new URL('BOM双口径浏览器-说明文字.txt',here),'utf8');for(const text of ['232.5','581.25','不生成计算单据','不作为正式节点来源'])assert.ok(explanation.includes(text));
evidence.basisPair={first:'per_basis',second:'per_execution',independentFormulaAndProgramIds:true,teachingTextOnly:true};console.log(JSON.stringify(evidence,null,2));

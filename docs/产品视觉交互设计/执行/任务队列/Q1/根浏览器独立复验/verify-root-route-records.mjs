import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,'../../../../../..');
const catalogPath=resolve(root,'docs/产品视觉交互设计/交互原型/src/domains/engineeringBundle/routeContractCatalog.json');
const catalogBytes=readFileSync(catalogPath),catalog=JSON.parse(catalogBytes);
const checkerPath=resolve(root,'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/schemaCheck.js');
const {shapeIssues}=await import(pathToFileURL(checkerPath));
const sha=x=>createHash('sha256').update(x).digest('hex');
const canonical=x=>x===null||typeof x!=='object'?JSON.stringify(x):Array.isArray(x)?'['+x.map(canonical).join(',')+']':'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}';
const files=['路线根审DOM原包-第1版.json','路线根审DOM原包-1.json'],records=[];
for(const file of files){
 const bytes=readFileSync(resolve(here,file)),r=JSON.parse(bytes),phase=r.input.identity.command.endsWith('createDraft')?'create':'revise',identity=catalog.identities[phase];
 assert.deepEqual(r.input.identity,{unit:identity.unit,av:identity.av,command:identity.command});
 const values={pureBusiness:r.input.pureBusiness,logical:r.input.logical,currentLogical509:r.input.logicalBusiness509,nativeRequest:r.input.nativeRequest,nativeResponse:r.nativeResponse};
 const checks={};for(const [key,value] of Object.entries(values)){checks[key]=shapeIssues(identity.schemas[key],value);assert.deepEqual(checks[key],[]);}
 assert.equal(Object.hasOwn(r.input.logicalBusiness509,'idempotencyKey'),false);
 assert.equal(r.input.nativeRequest.idempotencyKey,r.nativeResponse.receipt.idempotencyKey);
 assert.equal(sha(canonical(r.head.body)),r.head.digest);assert.equal(r.head.digest,r.nativeResponse.result.contentDigest);
 const selectedBody=Object.fromEntries(Object.keys(r.head.body).map(key=>[key,r.input.nativeRequest.payload[key]]));assert.deepEqual(selectedBody,r.head.body);
 assert.equal(r.head.id,r.nativeResponse.result.draftId);assert.equal(r.head.version,r.nativeResponse.result.draftVersion);
 assert.equal(r.head.body.specRevision.expectedVersion,'7');assert.equal(r.nativeResponse.result.state,'draft');
 if(phase==='revise'){
  assert.equal(r.priorHead.id,r.head.id);assert.equal(r.input.nativeRequest.payload.draft.id,r.head.id);
  assert.equal(r.input.nativeRequest.payload.draft.expectedVersion,r.priorHead.version);
  assert.equal(BigInt(r.priorHead.version)+1n,BigInt(r.head.version));
  assert.equal(r.head.body.steps[0].standardMinutes,'30.000001');assert.equal(r.head.body.steps[0].parameters[2].booleanValue,false);
 }
 records.push({file,sha256:sha(bytes),checks,phase,draftId:r.head.id,version:r.head.version,key:r.input.nativeRequest.idempotencyKey,receiptId:r.nativeResponse.receipt.receiptId,bodyDigest:r.head.digest});
}
assert.equal(records[0].draftId,records[1].draftId);assert.deepEqual(records.map(x=>x.version),['1','2']);
assert.equal(sha(readFileSync(catalogPath)),sha(catalogBytes));
const result={scope:'root own IAB33 independent live session, DOM/AX originals, exact digest and five inner/replay projections only; not full JSON Schema, 137 source/producer, six-client acceptance or engineering bundle publication',records,catalogSha256:sha(catalogBytes),checkerSha256:sha(readFileSync(checkerPath)),liveObserved:['create same draft v1','30.000001/false full revise once lost response','unknown disables new writes','read revoked hides sources/B/R/history','read restored while author revoked reads exact original v2 once','v1 history does not roll back current v2'],passed:true};
writeFileSync(resolve(here,'路线根实际原包独立核查.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({passed:true,versions:records.map(x=>x.version),sameDraft:records[0].draftId,projections:records.map(x=>Object.keys(x.checks).length)}));

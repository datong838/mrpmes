import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {createComposeSpecObservationResolver} from './spec-observation-resolver.mjs';
const HERE=path.dirname(fileURLToPath(import.meta.url));const id=n=>`f5200000-0000-4000-8000-${String(n).padStart(12,'0')}`;
const stamp='2026-10-27T16:00:00.000000Z';
const canon=x=>x===null||typeof x!=='object'?JSON.stringify(x):Array.isArray(x)?'['+x.map(canon).join(',')+']':'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canon(x[k])).join(',')+'}';
const copy=x=>JSON.parse(JSON.stringify(x));
function fixture(version='9007199254740993'){
 const row={id:id(1),tenant_id:id(2),created_at:stamp,updated_at:stamp,row_version:version,item_id:id(3),customer_id:id(4),code:'TOOL-SPEC',customer_item_code:null,status:'active'};
 const frame={frameId:'TEACHING-FRAME-2',capturedAt:stamp,tenantId:id(2),actorId:id(5),productSpecs:[row]};
 const source={candidateSelectionKey:'Q1-COMPOSE-FORMULA.local.1',candidateAmendment:3,frameId:frame.frameId,capturedAt:stamp,trustedContext:{tenantId:id(2),actorId:id(5)},frozenB:{tenantId:id(2),actorId:id(5),business:{payload:{spec:{id:id(1),expectedVersion:version}}}},specOriginal:{table:'product_spec',modelPointer:'/tables/17',canonicalRowBytes:canon(row),rowDigest:'a'.repeat(64)},specObservation:{kind:'product_spec.physical-observation.local.2',table:'product_spec',modelPointer:'/tables/17',physicalVersionColumn:'row_version',projection:{id:id(1),tenant_id:id(2),row_version:version},frameId:frame.frameId,capturedAt:stamp}};
 return {frame,source};
}
const checks=[],fixtures=[];
function test(name,edit,expected,version){let f=fixture(version);if(edit)edit(f);let calls=0;const resolver=createComposeSpecObservationResolver({readCurrentFrame:()=>{calls++;return f.frame;}});const before=JSON.stringify(f);const actual=resolver.resolveSpecSlice(f.source);assert.equal(actual.observationConsistent,expected,name);assert.equal(actual.sourceComplete,false);assert.equal(actual.reportAuthorized,false);assert.equal(actual.writerImplemented,false);assert.equal(JSON.stringify(f),before,'input mutated');if(!expected)assert.equal(actual.observedSpecVersion,null);else{assert.equal(actual.observedSpecVersion,f.frame.productSpecs[0].row_version);assert(!Object.hasOwn(f.frame.productSpecs[0],'version'));}checks.push({name,expected,actual,readerCalls:calls});fixtures.push({name,teachingOnly:true,wholeSource:false,...f});}
test('actual row_version >JS safe, raw has no version, exact same observation',null,true);
test('actual max BIGINT exact string',null,true,'9223372036854775807');
test('ordinary positive physical version',null,true,'1');
test('B different observed version',f=>f.source.frozenB.business.payload.spec.expectedVersion='9007199254740994',false);
test('same spec id from wrong tenant cannot be substituted',f=>f.frame.productSpecs[0].tenant_id=id(9),false);
test('B tenant differs from independent frame',f=>f.source.frozenB.tenantId=id(9),false);
test('projection tenant differs although spec id same',f=>f.source.specObservation.projection.tenant_id=id(9),false);
test('old source frame id rejected',f=>f.source.frameId='TEACHING-OLD-FRAME',false);
test('old DTO frame id rejected',f=>f.source.specObservation.frameId='TEACHING-OLD-FRAME',false);
test('old capture timestamp rejected',f=>f.source.capturedAt='2026-10-27T15:59:59.000000Z',false);
test('DTO version cannot masquerade as raw row_version',f=>{f.source.specObservation.projection.version=f.source.specObservation.projection.row_version;delete f.source.specObservation.projection.row_version;},false);
test('DTO extra version rejected even when row_version exists',f=>f.source.specObservation.projection.version='9007199254740993',false);
test('physical version column cannot be renamed version',f=>f.source.specObservation.physicalVersionColumn='version',false);
test('raw DTO version cannot replace absent physical row_version',f=>{f.frame.productSpecs[0].version=f.frame.productSpecs[0].row_version;delete f.frame.productSpecs[0].row_version;},false);
test('raw extra version is not a real 161 column',f=>f.frame.productSpecs[0].version='9007199254740993',false);
test('B and DTO agree with old raw but fresh independent row changed',f=>f.frame.productSpecs[0].row_version='9007199254740994',false);
test('original bytes from another version cannot replace same frame row',f=>{const row=copy(f.frame.productSpecs[0]);row.row_version='1';f.source.specOriginal.canonicalRowBytes=canon(row);},false);
test('wrong original model pointer',f=>f.source.specOriginal.modelPointer='/tables/18',false);
test('wrong original table',f=>f.source.specOriginal.table='product_spec_dto',false);
test('ambiguous same identity observations rejected',f=>f.frame.productSpecs.push(copy(f.frame.productSpecs[0])),false);
test('missing independent row not filled from DTO',f=>f.frame.productSpecs=[],false);
test('zero row_version',f=>{f.frame.productSpecs[0].row_version='0';},false);
test('raw row_version must remain decimal string',f=>{f.frame.productSpecs[0].row_version=1;},false);
test('LF bigint cannot be accepted',f=>{f.frame.productSpecs[0].row_version='9007199254740993\n';},false);
for(const [name,read]of [['Promise frame',()=>Promise.resolve(fixture().frame)],['throwing frame',()=>{throw Error('unavailable');}]]){const actual=createComposeSpecObservationResolver({readCurrentFrame:read}).resolveSpecSlice(fixture().source);assert.equal(actual.observationConsistent,false);assert.equal(actual.reportAuthorized,false);checks.push({name,expected:false,actual});}
const pins={};for(const name of ['spec-observation-resolver.mjs','source.schema.json','出生逐列赋值接口.json','161出生字段与约束.json'])pins[name]=createHash('sha256').update(fs.readFileSync(path.join(HERE,name))).digest('hex');
fs.writeFileSync(path.join(HERE,'physical-spec教学原包.json'),JSON.stringify({scope:'teaching-only full-column raw shapes and field slices; no SQL/row birth or source qualification',fixtures},null,2)+'\n');
fs.writeFileSync(path.join(HERE,'physical-spec有限一致性结果.json'),JSON.stringify({candidateAmendment:3,passed:checks.length,checks,sourcePins:pins,wholeSourceChecked:false,sourceComplete:false,reportAuthorized:false,writerImplemented:false,codecCompatibilityProven:false},null,2)+'\n');console.log(JSON.stringify({passed:checks.length,sourceComplete:false,reportAuthorized:false}));

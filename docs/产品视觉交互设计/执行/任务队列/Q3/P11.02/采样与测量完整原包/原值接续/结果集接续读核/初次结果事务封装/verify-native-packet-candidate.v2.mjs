import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {buildInitialNativePacketCandidate as build} from './initialNativePacketCandidate.v2.mjs';
const uid=n=>'f0000000-0000-4000-8000-'+n.toString(16).padStart(12,'0');
const fixture=()=>({idempotencyKey:'LOCAL-synthetic-native-candidate-😀',completedAt:'2026-10-28T04:00:01.030033Z',
  receiptId:uid(10),eventId:uid(11),sequence:'9007199254740993',result:{inspectionId:uid(1),inspectionVersion:'2',
    resultSetRevisionId:uid(2),submissionInputRevisionId:uid(3),resultIds:[uid(4),uid(5)],
    observationMappings:[
      {clientObservationKey:'measured-1',observationId:uid(4),observationKind:'measured',origins:[{kind:'measured',criterionSourceId:uid(200),sampleUseId:uid(100),measuredLinkId:uid(6)}]},
      {clientObservationKey:'missing-1',observationId:uid(5),observationKind:'missing',origins:[{kind:'unmeasured',criterionSourceId:uid(201),unmeasuredOriginId:uid(7),sampleUseId:uid(101),samplingOriginKind:'linked'}]}
    ],choiceMappings:[{sampleUseId:uid(100),choiceId:uid(8),clientObservationKey:'measured-1',observationId:uid(4)},
      {sampleUseId:uid(101),choiceId:uid(9),clientObservationKey:'missing-1',observationId:uid(5)}],sourceDeclarationState:'complete',measurementEligibility:'incomplete'}});
const cases=[];
function check(name,fn){fn();cases.push({name,passed:true});}
function reject(name,mutate){check(name,()=>{const x=fixture();mutate(x);const r=build(x);assert.equal(r.ok,false);assert.equal(r.candidate,null);});}
check('full unified measured and missing mappings preserved',()=>{const x=fixture(),original=JSON.stringify(x),r=build(x);assert.equal(r.ok,true);assert.deepEqual(r.candidate.nativeResponse.result,x.result);assert.deepEqual(r.candidate.nativeEvent.result,x.result);assert.equal(JSON.stringify(x),original);});
check('sequence is exact independent BIGINT text',()=>{const r=build(fixture()).candidate;assert.equal(r.nativeEvent.sequence,'9007199254740993');assert.equal(r.nativeResponse.result.inspectionVersion,'2');});
check('affected object has only real candidate inspection CAS',()=>{const r=build(fixture()).candidate;assert.deepEqual(r.nativeResponse.receipt.affectedObjects,[{objectType:'inspection',objectId:uid(1),revisionRef:{kind:'cas',committedVersion:'2'}}]);});
check('same receipt/time and exact selected event protocol',()=>{const r=build(fixture()).candidate;assert.equal(r.nativeEvent.receiptId,r.nativeResponse.receipt.receiptId);assert.equal(r.nativeEvent.occurredAt,r.nativeResponse.receipt.completedAt);assert.equal(r.nativeEvent.eventType,'quality.inspection.recorded');assert.equal(r.nativeEvent.schemaVersion,'u22-operations437-native.design.1');});
check('LOCAL bytes and digests recompute independently',()=>{const r=build(fixture()).candidate;for(const [name,body]of [['responseEncoding',r.nativeResponse],['eventEncoding',r.nativeEvent]]){const e=r[name];assert.deepEqual(JSON.parse(e.canonicalText),body);assert.equal(createHash('sha256').update(e.canonicalText).digest('hex'),e.digest);assert.equal(Buffer.byteLength(e.canonicalText),e.byteLength);}});
check('candidate never asserts publication or permission',()=>{const r=build(fixture());assert.equal(r.boundary.committed,false);assert.equal(r.boundary.actualReceiptIssued,false);assert.equal(r.boundary.inspectionCASVerified,false);assert.equal(r.boundary.submitPermissionVerified,false);});
check('output is deeply frozen',()=>{const r=build(fixture());assert.throws(()=>{r.candidate.nativeResponse.result.resultIds.push(uid(300));});});
reject('omitted missing unified identity rejected',x=>{x.result.resultIds.pop();});
reject('duplicate client key rejected',x=>{x.result.observationMappings[1].clientObservationKey='measured-1';});
reject('duplicate unified identity rejected',x=>{x.result.observationMappings[1].observationId=uid(4);});
reject('use cannot map to two observations',x=>{x.result.observationMappings[1].origins[0].sampleUseId=uid(100);});
reject('choice crossing observation parents rejected',x=>{x.result.choiceMappings[1].observationId=uid(4);});
reject('choice crossing observation keys rejected',x=>{x.result.choiceMappings[1].clientObservationKey='measured-1';});
reject('missing physical use choice rejected',x=>{x.result.choiceMappings.pop();});
reject('extra unknown physical use choice rejected',x=>{x.result.choiceMappings[1].sampleUseId=uid(102);});
reject('new child cannot reuse existing use identity',x=>{x.result.choiceMappings[1].choiceId=uid(100);});
reject('receipt cannot alias result set identity',x=>{x.receiptId=uid(2);});
reject('event cannot alias receipt',x=>{x.eventId=x.receiptId;});
reject('modern missing output kind is unmeasured, not table607 enum',x=>{x.result.observationMappings[1].origins[0].kind='unmeasured_link';});
reject('measured mapping cannot hold missing origins',x=>{x.result.observationMappings[1].observationKind='measured';});
reject('unsafe Number sequence rejected',x=>{x.sequence=9007199254740992;});
reject('Number CAS rejected',x=>{x.result.inspectionVersion=2;});
reject('int64 CAS overflow rejected',x=>{x.result.inspectionVersion='9223372036854775808';});
reject('int64 sequence overflow rejected',x=>{x.sequence='9223372036854775808';});
reject('incomplete source declaration cannot be completed receipt',x=>{x.result.sourceDeclarationState='incomplete';});
reject('unexpected result field rejected',x=>{x.result.result='accepted';});
reject('caller cannot override native protocol metadata',x=>{x.schemaVersion='u21-physical-result.1';});
reject('receipt cannot reuse existing criterion source',x=>{x.receiptId=uid(200);});
reject('event cannot reuse existing criterion source',x=>{x.eventId=uid(201);});
reject('result set cannot reuse existing criterion source',x=>{x.result.resultSetRevisionId=uid(200);});
reject('choice cannot reuse existing criterion source',x=>{x.result.choiceMappings[0].choiceId=uid(200);});
reject('bridge cannot reuse existing criterion source',x=>{x.result.observationMappings[0].origins[0].measuredLinkId=uid(200);});
check('accessor never executes',()=>{let reads=0;const x=fixture();Object.defineProperty(x,'result',{enumerable:true,get(){reads++;return{};}});assert.equal(build(x).ok,false);assert.equal(reads,0);});
const source=fs.readFileSync(new URL('./initialNativePacketCandidate.v2.mjs',import.meta.url));
const result={scope:'pure candidate packet on explicit synthetic UUID data; not an issued receipt, actual world, permission or command execution',
  sourceSHA256:createHash('sha256').update(source).digest('hex'),cases,passed:cases.every(x=>x.passed),count:cases.length,
  standardEngine:false,actualInputOrResultAllocated:false,actualReceiptIssued:false};
fs.writeFileSync(new URL('./native-packet-candidate-v2-checks.json',import.meta.url),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({count:cases.length,passed:result.passed,sourceSHA256:result.sourceSHA256}));

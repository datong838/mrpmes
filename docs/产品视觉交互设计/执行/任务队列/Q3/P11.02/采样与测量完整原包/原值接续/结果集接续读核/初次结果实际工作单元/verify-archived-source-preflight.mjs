import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import ABI from '../初次结果事务封装/complete-packet-ABI.json' with {type:'json'};
import {materializeInitialResultCandidate,validateInitialResultCandidate} from '../初次结果事务投影/materializeInitialResultCandidate.v2.mjs';
import {buildInitialNativePacketCandidate} from '../初次结果事务封装/initialNativePacketCandidate.v2.mjs';
import {buildInitialResultPacketCandidate,validateInitialResultPacketCandidate} from '../初次结果事务封装/buildInitialResultPacketCandidate.mjs';
import {encodeBirthJSON} from '../../../离线候选/本地出生内容/physicalBirthCodec.mjs';

// Pure positive construction from archived source SHAPES. This does not import
// a unit/controller, verify any current capability or allocate main-world IDs.
const joint=new URL('../../联合受理-01/',import.meta.url),read=n=>JSON.parse(fs.readFileSync(new URL(n,joint),'utf8'));
const q=read('initial-result-qualified-source-actual-read.json').frame;
const a=read('initial-publication-actual-bootstrap.json');
const prepared=q.prepared,material=q.material,payload=prepared.body.normalizedPayload;
let counter=0;const syntheticID=()=>`deadbeef-0000-4000-8000-${(++counter).toString(16).padStart(12,'0')}`;
const receiptId=syntheticID(),eventId=syntheticID(),transactionId=syntheticID(),draftId=syntheticID();
const byClient=Object.fromEntries([...payload.measurements,...payload.missingItems].map(x=>[x.clientObservationKey,syntheticID()]));
const measured=payload.measurements.flatMap(x=>material.physical.facts.find(f=>f.attemptPieceId===x.physicalOrigin.attemptPieceId).coverage.map(c=>c.sampleUseId));
const missing=payload.missingItems.flatMap(x=>x.unmeasuredOrigins.map(o=>o.sampleUseId));
const allocation={normalizedInputId:syntheticID(),resultSetRevisionId:syntheticID(),observationIdsByClientKey:byClient,
  measuredLinkIdsByUse:Object.fromEntries(measured.map(id=>[id,syntheticID()])),
  unmeasuredOriginIdsByUse:Object.fromEntries(missing.map(id=>[id,syntheticID()])),
  choiceIdsByUse:Object.fromEntries(payload.resultChoices.map(c=>[c.sampleUseId,syntheticID()]))};
const at=a.admission.observedAt;
const projectionRequest={materialFrame:material,allocation,
  audit:{at,actorAccountId:a.logicalRequest.business.actorId,receiptId,sourceSystem:'SYNTHETIC.archived-source-preflight',sourceKey:'submitted/'+receiptId,insertRowVersion:'1'},
  normalized:{body:prepared.body,bodyBytes:prepared.encoding.canonicalText,bodyDigest:prepared.encoding.digest,schemaRevisionId:prepared.schemaRecord.id},
  quality:{beforeInspection:material.inspectionMaterial.body,expectedVersion:payload.inspection.expectedVersion,resultSetRevisionNo:1}};
const projected=materializeInitialResultCandidate(projectionRequest);
assert.equal(projected.ok,true,JSON.stringify(projected.issues));
assert.equal(validateInitialResultCandidate(projected.candidate,projectionRequest).valid,true);
const native=buildInitialNativePacketCandidate({idempotencyKey:prepared.nativeRequest.idempotencyKey,
  completedAt:at,receiptId,eventId,sequence:'1',result:projected.candidate.resultData});
assert.equal(native.ok,true,JSON.stringify(native.issues));
const writer={transactionId,completedAt:at,sequence:'1',draftId,
  documents:Object.fromEntries(ABI.writerDocumentsExactRoles.map(role=>[role,syntheticID()])),
  criterionDocumentIdsByObservation:Object.fromEntries(projected.candidate.rows.inspection_result.map(r=>[r.id,syntheticID()]))};
const expected={logicalRequest:a.logicalRequest,preparedFrame:prepared,materialFrame:material,qualifiedFrame:q,
  authorityBundle:a.bundle,publicationAdmission:a.admission,projectionCandidate:projected.candidate,
  nativePacketCandidate:native.candidate,writer};
const built=buildInitialResultPacketCandidate(expected);
assert.equal(built.ok,true,JSON.stringify(built.issues));
assert.equal(validateInitialResultPacketCandidate(built.candidate,expected).valid,true);
assert.equal(built.candidate.documents.length,27);assert.equal(built.candidate.schemaDependencies.length,34);
assert.equal(new Set(built.candidate.schemaDependencies.map(r=>r.id)).size,34);
assert.equal(Object.keys(built.candidate.bodies).length,24);assert.equal(counter,52);
assert.equal(built.candidate.phase,'allocated_uncommitted_packet_only');
assert.equal(built.candidate.boundary.domainCommitted,false);
const builder=new URL('../初次结果事务封装/buildInitialResultPacketCandidate.mjs',import.meta.url);
const evidence={scope:'pure construction against actual35/36 archived complete data using 52 explicit SYNTHETIC deadbeef IDs; no main owner or current brand',
  builderSHA256:createHash('sha256').update(fs.readFileSync(builder)).digest('hex'),
  archivePins:['initial-result-qualified-source-actual-read.json','initial-publication-actual-bootstrap.json'].map(file=>({file,
    sha256:createHash('sha256').update(fs.readFileSync(new URL(file,joint))).digest('hex')})),
  syntheticNewIDs:52,request:expected,candidate:built.candidate,
  projectionPassed:true,nativePassed:true,wholePacketPassed:true,privateExpectedConsistencyPassed:true,
  mainOwnerCalled:false,currentSourceBrandVerified:false,mainBusinessIDsAllocated:false,
  normalizedInputCreated:false,resultSetSubmitted:false,actualExecutionProven:false};
const out=new URL('./作者有限核/',import.meta.url);fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(new URL('archived-source-preflight.json',out),JSON.stringify(evidence,null,2)+'\n');
console.log(JSON.stringify({purePreflight:true,syntheticIDs:counter,documents:27,bodies:24,schemaDefinitions:34,
  builderSHA256:evidence.builderSHA256,actualExecutionProven:false}));

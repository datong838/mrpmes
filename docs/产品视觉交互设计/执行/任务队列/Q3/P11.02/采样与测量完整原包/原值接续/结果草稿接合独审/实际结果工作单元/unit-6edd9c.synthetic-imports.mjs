import {randomUUID} from 'node:crypto';
import {types} from 'node:util';
import {Root} from './synthetic-deps.mjs';
import {Cycle} from './synthetic-deps.mjs';
import {Authority} from './synthetic-deps.mjs';
import {History} from './synthetic-deps.mjs';
import {materializeInitialResultCandidate,validateInitialResultCandidate} from 'file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E6%89%A7%E8%A1%8C/%E4%BB%BB%E5%8A%A1%E9%98%9F%E5%88%97/Q3/P11.02/%E9%87%87%E6%A0%B7%E4%B8%8E%E6%B5%8B%E9%87%8F%E5%AE%8C%E6%95%B4%E5%8E%9F%E5%8C%85/%E5%8E%9F%E5%80%BC%E6%8E%A5%E7%BB%AD/%E7%BB%93%E6%9E%9C%E9%9B%86%E6%8E%A5%E7%BB%AD%E8%AF%BB%E6%A0%B8/%E5%88%9D%E6%AC%A1%E7%BB%93%E6%9E%9C%E4%BA%8B%E5%8A%A1%E6%8A%95%E5%BD%B1/materializeInitialResultCandidate.v2.mjs';
import {buildInitialNativePacketCandidate} from 'file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E6%89%A7%E8%A1%8C/%E4%BB%BB%E5%8A%A1%E9%98%9F%E5%88%97/Q3/P11.02/%E9%87%87%E6%A0%B7%E4%B8%8E%E6%B5%8B%E9%87%8F%E5%AE%8C%E6%95%B4%E5%8E%9F%E5%8C%85/%E5%8E%9F%E5%80%BC%E6%8E%A5%E7%BB%AD/%E7%BB%93%E6%9E%9C%E9%9B%86%E6%8E%A5%E7%BB%AD%E8%AF%BB%E6%A0%B8/%E5%88%9D%E6%AC%A1%E7%BB%93%E6%9E%9C%E4%BA%8B%E5%8A%A1%E5%B0%81%E8%A3%85/initialNativePacketCandidate.v2.mjs';
import {buildInitialResultPacketCandidate,validateInitialResultPacketCandidate} from 'file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E6%89%A7%E8%A1%8C/%E4%BB%BB%E5%8A%A1%E9%98%9F%E5%88%97/Q3/P11.02/%E9%87%87%E6%A0%B7%E4%B8%8E%E6%B5%8B%E9%87%8F%E5%AE%8C%E6%95%B4%E5%8E%9F%E5%8C%85/%E5%8E%9F%E5%80%BC%E6%8E%A5%E7%BB%AD/%E7%BB%93%E6%9E%9C%E9%9B%86%E6%8E%A5%E7%BB%AD%E8%AF%BB%E6%A0%B8/%E5%88%9D%E6%AC%A1%E7%BB%93%E6%9E%9C%E4%BA%8B%E5%8A%A1%E5%B0%81%E8%A3%85/buildInitialResultPacketCandidate.mjs';
import packetABI from 'file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E6%89%A7%E8%A1%8C/%E4%BB%BB%E5%8A%A1%E9%98%9F%E5%88%97/Q3/P11.02/%E9%87%87%E6%A0%B7%E4%B8%8E%E6%B5%8B%E9%87%8F%E5%AE%8C%E6%95%B4%E5%8E%9F%E5%8C%85/%E5%8E%9F%E5%80%BC%E6%8E%A5%E7%BB%AD/%E7%BB%93%E6%9E%9C%E9%9B%86%E6%8E%A5%E7%BB%AD%E8%AF%BB%E6%A0%B8/%E5%88%9D%E6%AC%A1%E7%BB%93%E6%9E%9C%E4%BA%8B%E5%8A%A1%E5%B0%81%E8%A3%85/complete-packet-ABI.json' with {type:'json'};
import {encodeBirthJSON,parseBirthJSON,deepFreeze} from 'file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E6%89%A7%E8%A1%8C/%E4%BB%BB%E5%8A%A1%E9%98%9F%E5%88%97/Q3/P11.02/%E9%87%87%E6%A0%B7%E4%B8%8E%E6%B5%8B%E9%87%8F%E5%AE%8C%E6%95%B4%E5%8E%9F%E5%8C%85/%E7%A6%BB%E7%BA%BF%E5%80%99%E9%80%89/%E6%9C%AC%E5%9C%B0%E5%87%BA%E7%94%9F%E5%86%85%E5%AE%B9/physicalBirthCodec.mjs';

const units=new WeakMap(),contexts=new WeakMap(),namespaces=new Set();
const clone=x=>structuredClone(x),enc=encodeBirthJSON,same=(a,b)=>enc(a).canonicalText===enc(b).canonicalText;
const must=(ok,message)=>{if(!ok)throw Error(message);};
const uuid=x=>typeof x==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(x);
export const initialResultPublicationUnitBoundary=deepFreeze({
  version:'LOCAL.QLT02.initial-result-publication-unit.1',onePrivateQualityWorld:true,
  separateFromPhysicalRootPrivateWorld:true,physicalRootSetterIsNotCAS:true,trustedCoordinatorOnly:true,
  globalPhysicalLockProven:false,formalInspectionSubmit:false,enterpriseIAM:false,
  allExternalCandidatesComplete:false,sourceGuardAndBodyAdoptionComplete:false,
  full161FKVerified:false,SQL:false,formal139:false,formal641:false,qualityRelease:false
});
const boundary=initialResultPublicationUnitBoundary;
function state(controller){const s=units.get(controller);must(s,'genuine same LOCAL quality work-unit controller required');return s;}
function closed(x,fields){must(x&&typeof x==='object'&&!types.isProxy(x)&&Object.getPrototypeOf(x)===Object.prototype,
  'closed direct data request required');must(Reflect.ownKeys(x).length===fields.length&&fields.every(k=>Object.hasOwn(x,k)),
  'exact fields required: '+fields.join(','));for(const k of Reflect.ownKeys(x)){const d=Object.getOwnPropertyDescriptor(x,k);
  must(typeof k==='string'&&d.enumerable&&Object.hasOwn(d,'value'),'own data fields required');}}
// These hard-imported read/verify functions already perform all their own
// terminal checks. Do not repeat the same complete graph twice in one sync read.
function source(s){Cycle.verifyClosedInitialResultSources(s.prefix,s.lease,s.sourceReady);}
function history(s){return History.readInitialResultHistoricalSources(s.historical.reader);}
function allIDs(x,out=new Set()){if(uuid(x))out.add(x);else if(x&&typeof x==='object')for(const v of Object.values(x))allIDs(v,out);return out;}
function insert(map,key,value){must(typeof key==='string'&&!map.has(key),'new private world identity collision');map.set(key,deepFreeze(clone(value)));}
function summary(s){return {worldRevision:s.world.revision,namespace:s.namespace,
  rowCounts:Object.fromEntries([...s.world.tables].map(([table,rows])=>[table,rows.size])),
  documentCount:s.world.documents.size,schemaCount:s.world.schemas.size,receiptCount:s.world.receipts.size,
  archiveCount:s.world.archives.size,snapshotCount:s.world.snapshots.size,outboxCount:s.world.outbox.size,
  commandCount:s.world.commands.size,eventSequence:s.world.eventSequence,
  nativeInvocationCount:s.nativeInvocationCount,inFlight:s.busy,pending:s.pendingKey!==null,
  syncState:s.sync?.status??'not-submitted',boundary};}

/** No UUID or domain row is created by construction. The initial full row is a
 * declaration in this new LOCAL namespace, never an old Root SQL row adoption. */
export function createInitialResultPublicationUnit(request){
  closed(request,['prefix','lease','sourceReady']);
  const {prefix,lease,sourceReady}=request;
  Cycle.verifyClosedInitialResultSources(prefix,lease,sourceReady);
  const pub=prefix.initialResultPublication,q=sourceReady.qualified.frame;
  Authority.verifyInitialPublicationAdmission(pub.authority,pub.purposes.publish.token,sourceReady.admission);
  Authority.verifyInitialPublicationSchemaBundle(pub.authority,pub.purposes.history.token,sourceReady.bundle);
  must(!namespaces.has(q.material.namespace),'retain the sole private quality world for this namespace');
  const historical=History.createInitialResultHistoricalSources({prefix,lease,sourceReady,
    physicalReader:prefix.resultDeclarationSource.physicalReader,
    receivedOwner:prefix.retainedFixedMethodReception.receiver.owner,
    methodReader:prefix.initialQualifiedResultSources.methodReader,
    declarationReader:prefix.resultDeclarationSource.readers.read_result_declarations,
    publicationAuthority:pub.authority,publicationHistoryToken:pub.purposes.history.token});
  const row=deepFreeze(clone(q.material.inspectionMaterial.body));
  const world={revision:0,inspection:row,tables:new Map([['inspection',new Map([[row.id,row]])]]),
    documents:new Map(),schemas:new Map(),intentDrafts:new Map(),commandDefinitions:new Map(),
    receipts:new Map(),archives:new Map(),snapshots:new Map(),outbox:new Map(),commands:new Map(),eventSequence:'0'};
  const controller=Object.freeze(Object.create(null));
  const s={prefix,lease,sourceReady,authority:pub.authority,publishToken:pub.purposes.publish.token,
    historyToken:pub.purposes.history.token,historical,namespace:q.material.namespace,
    logicalRequest:deepFreeze(clone(pub.logicalRequest)),world,busy:false,inFlightKey:null,pendingKey:null,mode:'normal',
    expectedRequests:new Map(),executionContexts:new Map(),contextHistory:[],nativeInvocationCount:0,sync:null};
  units.set(controller,s);namespaces.add(s.namespace);
  return Object.freeze({controller,boundary});
}

function prepareContext(s,B){
  const prior=s.executionContexts.get(B.idempotencyKey);if(prior)return prior;
  source(s);must(s.world.revision===0&&s.world.inspection.current_result_set_revision_id===null,
    'initial result can only install into this still-empty private quality namespace');
  const q=s.sourceReady.qualified.frame,p=q.prepared,m=q.material;
  must(same(B,s.logicalRequest)&&same(m.inspectionMaterial.body,s.world.inspection),
    'actual admitted complete B and private initial inspection must match');
  const existing=allIDs([q,s.sourceReady.bundle,s.sourceReady.admission]),issued=new Set();
  function allocate(){for(let i=0;i<8;i++){const id=randomUUID();if(!existing.has(id)&&!issued.has(id)){issued.add(id);return id;}}
    throw Error('new UUID allocation collided; no domain effect');}
  const receiptId=allocate(),eventId=allocate(),transactionId=allocate(),draftId=allocate();
  const payload=p.body.normalizedPayload;
  const measurements=payload.measurements,missing=payload.missingItems;
  const byClient=Object.fromEntries([...measurements,...missing].map(x=>[x.clientObservationKey,allocate()]));
  const measuredUseIDs=measurements.flatMap(x=>{
    const fact=m.physical.facts.find(f=>f.attemptPieceId===x.physicalOrigin.attemptPieceId);
    must(fact,'actual selected physical piece required');return fact.coverage.map(c=>c.sampleUseId);});
  const unmeasuredUseIDs=missing.flatMap(x=>x.unmeasuredOrigins.map(o=>o.sampleUseId));
  const allocation={normalizedInputId:allocate(),resultSetRevisionId:allocate(),observationIdsByClientKey:byClient,
    measuredLinkIdsByUse:Object.fromEntries(measuredUseIDs.map(id=>[id,allocate()])),
    unmeasuredOriginIdsByUse:Object.fromEntries(unmeasuredUseIDs.map(id=>[id,allocate()])),
    choiceIdsByUse:Object.fromEntries(payload.resultChoices.map(c=>[c.sampleUseId,allocate()]))};
  const completedAt=s.sourceReady.admission.observedAt;
  const projectionRequest=deepFreeze({materialFrame:m,allocation,
    audit:{at:completedAt,actorAccountId:B.business.actorId,receiptId,
      sourceSystem:'LOCAL.QLT02.initial-result-publication-unit.1',sourceKey:'submitted/'+receiptId,insertRowVersion:'1'},
    normalized:{body:p.body,bodyBytes:p.encoding.canonicalText,bodyDigest:p.encoding.digest,schemaRevisionId:p.schemaRecord.id},
    quality:{beforeInspection:clone(s.world.inspection),expectedVersion:B.business.business.payload.inspection.expectedVersion,resultSetRevisionNo:1}});
  const documents=Object.fromEntries(packetABI.writerDocumentsExactRoles.map(role=>[role,allocate()]));
  const criterionDocumentIdsByObservation=Object.fromEntries(measurements.map(x=>[byClient[x.clientObservationKey],allocate()]));
  const writer=deepFreeze({transactionId,completedAt,sequence:String(BigInt(s.world.eventSequence)+1n),draftId,
    documents,criterionDocumentIdsByObservation});
  const token=Object.freeze(Object.create(null));
  const ctx={s,token,B:deepFreeze(clone(B)),capturedWorld:s.world,projectionRequest,writer,
    receiptId,eventId,nativeInvoked:false,projection:null,native:null,packetRequest:null,packet:null,bodyReport:null};
  contexts.set(token,ctx);s.executionContexts.set(B.idempotencyKey,token);return token;
}

// Pure pre-execution proposal only. No native context is consumed here; the
// completed/posted fields remain hidden candidate protocol data.
function prepareNativeProposal(s,token){
  const c=contexts.get(token);must(c?.s===s,'actual same-unit private execution context required');
  if(c.projection&&c.native)return c;
  const projected=materializeInitialResultCandidate(c.projectionRequest);
  must(projected.ok,'private actual-source projection rejected: '+JSON.stringify(projected.issues));
  must(validateInitialResultCandidate(projected.candidate,c.projectionRequest).valid,'private full projection mismatch');
  c.projection=projected.candidate;
  const native=buildInitialNativePacketCandidate({idempotencyKey:c.B.idempotencyKey,completedAt:c.writer.completedAt,
    receiptId:c.receiptId,eventId:c.eventId,sequence:c.writer.sequence,result:c.projection.resultData});
  must(native.ok,'private native result rejected: '+JSON.stringify(native.issues));c.native=native.candidate;
  return c;
}

// The actual private native endpoint consumes the precise fork request which
// the packet records. Its payload, rather than a later archive reconstruction,
// feeds the domain projector under this real single-use context.
function invokeNative(s,token,actualNativeRequest){
  const c=contexts.get(token);must(c?.s===s&&c.packet,'actual same-unit prepared context required');
  const request=parseBirthJSON(enc(actualNativeRequest).canonicalText);
  must(same(request,c.packet.bodies.actualNativeRequest),'actual native input differs from private frozen fork request');
  if(c.nativeInvoked){must(c.actualRequestConsumed&&c.projection&&c.native,
    'native preparation previously failed; no silent second invocation');return c;}
  source(s);c.nativeInvoked=true;s.nativeInvocationCount++;
  const fork=request.nativeInput.nativeRequest;
  const nativeProjectionRequest=clone(c.projectionRequest);
  nativeProjectionRequest.normalized.body.normalizedPayload=clone(fork.payload);
  must(request.idempotencyKey===c.B.idempotencyKey&&request.tenantId===c.B.business.tenantId&&
    request.actorId===c.B.business.actorId&&fork.idempotencyKey===c.B.idempotencyKey&&
    fork.businessDate===c.B.business.business.businessDate&&fork.reason===c.B.business.business.reason&&
    same(nativeProjectionRequest,c.projectionRequest),'actual fork scope/key/business/payload differs from private source capture');
  const actualProjection=materializeInitialResultCandidate(nativeProjectionRequest);
  must(actualProjection.ok&&validateInitialResultCandidate(actualProjection.candidate,c.projectionRequest).valid&&
    same(actualProjection.candidate,c.projection),'actual native domain output differs from the full private pre-execution proposal');
  const actualNative=buildInitialNativePacketCandidate({idempotencyKey:request.idempotencyKey,completedAt:c.writer.completedAt,
    receiptId:c.receiptId,eventId:c.eventId,sequence:c.writer.sequence,result:actualProjection.candidate.resultData});
  must(actualNative.ok&&same(actualNative.candidate,c.native),'actual native result/receipt/event differs from the private proposed packet');
  c.projection=actualProjection.candidate;c.native=actualNative.candidate;
  c.actualRequestConsumed=deepFreeze({request,encoding:enc(request),privateContextConsumedOnce:true});
  return c;
}

function buildPacket(s,c){
  if(c.packet)return;
  const q=s.sourceReady.qualified.frame;
  c.packetRequest=deepFreeze({logicalRequest:c.B,preparedFrame:q.prepared,materialFrame:q.material,
    qualifiedFrame:q,authorityBundle:s.sourceReady.bundle,publicationAdmission:s.sourceReady.admission,
    projectionCandidate:c.projection,nativePacketCandidate:c.native,writer:c.writer});
  const built=buildInitialResultPacketCandidate(c.packetRequest);
  must(built.ok,'complete private packet rejected: '+JSON.stringify(built.issues));c.packet=built.candidate;
  must(validateInitialResultPacketCandidate(c.packet,c.packetRequest).valid,'complete packet differs from private captured request');
  c.bodyReport=Authority.validateInitialPublicationCandidateBodies(s.authority,s.publishToken,
    s.sourceReady.admission,{bodies:c.packet.bodies});
}

function candidateWorld(s,c){
  const old=s.world,p=c.packet;
  must(c.nativeInvoked&&c.actualRequestConsumed,'a pure packet cannot install without the actual private native invocation');
  must(old===c.capturedWorld&&old.revision===0&&same(old.inspection,c.projectionRequest.quality.beforeInspection)&&
    old.inspection.row_version===c.projection.inspectionCAS.expectedVersion,'private actual inspection/world CAS rejected');
  const next={...old,revision:old.revision+1,tables:new Map([...old.tables].map(([k,v])=>[k,new Map(v)])),
    documents:new Map(old.documents),schemas:new Map(old.schemas),intentDrafts:new Map(old.intentDrafts),
    commandDefinitions:new Map(old.commandDefinitions),receipts:new Map(old.receipts),archives:new Map(old.archives),
    snapshots:new Map(old.snapshots),outbox:new Map(old.outbox),commands:new Map(old.commands),eventSequence:c.writer.sequence,
    inspection:deepFreeze(clone(c.projection.inspectionCAS.after))};
  for(const [table,rows]of Object.entries(c.projection.rows)){
    const target=next.tables.get(table)??new Map();
    for(const row of rows){if(table==='inspection'){must(target.has(row.id),'existing private inspection required');
      target.set(row.id,deepFreeze(clone(row)));}else insert(target,row.id,row);}
    next.tables.set(table,target);
  }
  for(const record of p.schemaDependencies)insert(next.schemas,record.id,{...record,state:'active_LOCAL_with_quality_world',
    transactionId:c.writer.transactionId,activatedWithDomain:true,global139Issued:false});
  const n=s.sourceReady.qualified.frame.prepared.schemaRecord;
  insert(next.schemas,n.id,{...n,state:'referenced_actual_N_registration',copiedDefinitionNotNewNAuthority:true});
  for(const d of p.documents)insert(next.documents,d.id,{...d,phase:'installed_same_quality_world',
    installedWorldRevision:next.revision,transactionId:c.writer.transactionId});
  const normalized=s.sourceReady.qualified.frame.prepared;
  insert(next.documents,c.projectionRequest.allocation.normalizedInputId,{id:c.projectionRequest.allocation.normalizedInputId,
    role:'normalized_input',contentSchemaRevisionId:normalized.schemaRecord.id,body:normalized.body,
    bodyBytes:normalized.encoding.canonicalText,bodyDigest:normalized.encoding.digest,
    byteLength:normalized.encoding.byteLength,codec:normalized.encoding.codec,
    phase:'installed_same_quality_world',transactionId:c.writer.transactionId,installedWorldRevision:next.revision});
  insert(next.intentDrafts,p.intentDraft.id,{...p.intentDraft,state:'frozen_in_quality_world'});
  insert(next.commandDefinitions,p.commandDefinition.id,{...p.commandDefinition,state:'active_LOCAL_in_quality_world'});
  insert(next.receipts,c.receiptId,p.bodies.local_receipt);
  insert(next.archives,p.provider.archiveId,p.bodies.result_archive);
  insert(next.snapshots,p.provider.snapshotId,p.bodies.local_snapshot);
  insert(next.outbox,c.eventId,p.bodies.outbox);
  insert(next.commands,c.B.idempotencyKey,{key:c.B.idempotencyKey,B:c.B,R:p.R,event:p.event,
    requestDigest:enc(c.B).digest,transactionId:c.writer.transactionId,worldRevision:next.revision,
    normalizedInputId:c.projectionRequest.allocation.normalizedInputId,receiptId:c.receiptId,
    archiveId:p.provider.archiveId,snapshotId:p.provider.snapshotId,
    rows:c.projection.rows,originalCandidatePacket:p,
    installedDocumentIds:[...p.documents.map(d=>d.id),c.projectionRequest.allocation.normalizedInputId],
    installedSchemaIds:[...p.schemaDependencies.map(r=>r.id),n.id],
    installedIntentDraftId:p.intentDraft.id,installedCommandDefinitionId:p.commandDefinition.id,
    installedEventId:c.eventId,actualNativeConsumption:c.actualRequestConsumed,
    nativeInvocationsForThisCommand:1,boundary});
  return next;
}

function result(s,key){history(s);const record=s.world.commands.get(key);must(record,'actual committed command required');
  const found=(map,id)=>{const value=map.get(id);must(value,'actual installed object missing from private quality world');return clone(value);};
  // The uncommitted candidate is retained as an explicitly historical proposal.
  // Current installation metadata comes only from the actual replaced world.
  const installed={phase:'installed_same_quality_world',worldRevision:record.worldRevision,
    transactionId:record.transactionId,documents:record.installedDocumentIds.map(id=>found(s.world.documents,id)),
    schemaRecords:record.installedSchemaIds.map(id=>found(s.world.schemas,id)),
    schemaReferenceIndex:clone(record.originalCandidatePacket.schemaReferenceIndex),
    intentDraft:found(s.world.intentDrafts,record.installedIntentDraftId),
    commandDefinition:found(s.world.commandDefinitions,record.installedCommandDefinitionId),
    receipt:found(s.world.receipts,record.receiptId),archive:found(s.world.archives,record.archiveId),
    snapshot:found(s.world.snapshots,record.snapshotId),outbox:found(s.world.outbox,record.installedEventId),
    inspection:clone(s.world.inspection),normalizedInputCreated:true,resultSetSubmitted:true};
  return {status:'completed',key,record:clone(record),installed,physicalObservationSync:s.sync?.status??'pending',
    qualityWorldRevision:s.world.revision,normalizedInputCreated:true,resultSetSubmitted:true,boundary};}

/** A true single quality-world installation. The physical Root observation is
 * synchronized afterward and is explicitly not part of that private pointer. */
export async function executeInitialResultPublication(controller,request){
  const s=state(controller);must(!s.busy,'another command already owns the private entry isolation');s.busy=true;
  let committed=false,key=null;
  try{
    closed(request,['logicalRequest','expectedWorldRevision','acknowledged']);
    const x=parseBirthJSON(enc(request).canonicalText);key=x.logicalRequest.idempotencyKey;
    must(typeof key==='string'&&[...key].length>0&&[...key].length<=128,'exact original native key required');
    const digest=enc(x.logicalRequest).digest,expected=s.expectedRequests.get(key);
    must(!expected||expected===digest,'same original key cannot replace the first complete request');
    const prior=s.world.commands.get(key);if(prior){must(prior.requestDigest===digest,'same key request differs');return readInitialResultPublicationByKey(controller,key);}
    must(x.acknowledged===true&&x.expectedWorldRevision===String(s.world.revision),'explicit current full confirmation/world version required');
    must(same(x.logicalRequest,s.logicalRequest),'only the exact actual admitted prepared request can execute');
    if(!expected)s.expectedRequests.set(key,digest);
    if(s.mode==='offline')return {status:'not_dispatched',key,normalizedInputCreated:false,resultSetSubmitted:false};
    s.inFlightKey=key;
    source(s);const token=prepareContext(s,x.logicalRequest),c=prepareNativeProposal(s,token);buildPacket(s,c);
    invokeNative(s,token,c.packet.bodies.actualNativeRequest);
    const next=candidateWorld(s,c);
    // Internal scheduling boundary only: no caller callback or second endpoint.
    await new Promise(resolve=>setImmediate(resolve));
    source(s);
    must(s.world===c.capturedWorld,'quality world changed while preparing the command');
    must(validateInitialResultCandidate(c.projection,c.projectionRequest).valid,'final private projection mismatch');
    must(validateInitialResultPacketCandidate(c.packet,c.packetRequest).valid,'final complete private packet mismatch');
    Authority.verifyInitialPublicationCandidateBodyReport(s.authority,s.publishToken,c.bodyReport,c.packet.bodies);
    Cycle.verifyClosedInitialResultSources(s.prefix,s.lease,s.sourceReady);
    const leaseObservation=Cycle.verifyInitialResultSourceCycle(s.prefix,s.lease);
    const physicalView=Root.localPhysicalBirthView(s.prefix.state);
    const sync={status:'pending',key,expectedInspectionVersion:c.projection.inspectionCAS.candidateNextVersion,
      closedGeneration:leaseObservation.closedGeneration,originalMode:physicalView.mode,
      originalEnd:physicalView.end,observerAttempted:false,restoreAttempted:false};
    must(s.world===c.capturedWorld&&same(s.world.inspection,c.projectionRequest.quality.beforeInspection),
      'final full private inspection CAS mismatch');
    // No external call or await is allowed between this check and replacement.
    s.world=next;s.sync=sync;committed=true;
    try{syncObservation(s);}catch(error){s.sync.error=String(error);s.sync.status='pending';}
    if(['lost','notfound','offline'].includes(s.mode)){s.pendingKey=key;return {status:'unknown',key,
      message:'query only this original key; no second native invocation',boundary};}
    return result(s,key);
  }catch(error){if(committed){s.pendingKey=key;if(s.sync)s.sync.error=String(error);
      return {status:'unknown',key,message:'quality world committed; query original key',boundary};}
    s.lastKnownNoEffect={key,world:s.world,error:String(error)};throw error;
  }finally{s.inFlightKey=null;s.busy=false;}
}

function syncObservation(s){
  must(s.sync&&s.world.commands.has(s.sync.key),'a committed private quality result is required for observation sync');
  const sync=s.sync;if(sync.status==='complete')return;
  const view=Root.localPhysicalBirthView(s.prefix.state);
  must(view.rawReadable&&view.mode===sync.originalMode&&view.end===sync.originalEnd&&!view.pending,
    'physical observation scope/mode changed; hold sync pending');
  if(view.generation===sync.closedGeneration){
    must(!view.executeAllowed,'same closed physical lease required before observation');
    sync.observerAttempted=true;
    s.prefix.state=Root.observeLocalPhysicalBirthInspection(s.prefix.controller,sync.expectedInspectionVersion);
  }
  let current=Root.localPhysicalBirthView(s.prefix.state);
  const head=Root.readLocalBornHead(s.prefix.state,s.prefix.birthKey);Root.verifyLocalBornHead(s.prefix.state,head);
  must(head.currentInspection.version===sync.expectedInspectionVersion,'physical cache has not observed this actual quality version');
  if(current.generation===sync.closedGeneration+1){
    must(!current.executeAllowed&&!current.pending&&current.mode===sync.originalMode&&current.end===sync.originalEnd,
      'only the same success path may restore the prior physical flag');
    sync.restoreAttempted=true;
    s.prefix.state=Root.localPhysicalBirthReducer(current,{type:'set',key:'executeAllowed',value:true});
    current=Root.localPhysicalBirthView(s.prefix.state);
  }
  must(sync.observerAttempted&&sync.restoreAttempted&&current.generation===sync.closedGeneration+2&&
    current.executeAllowed&&!current.pending&&current.mode===sync.originalMode&&current.end===sync.originalEnd,
    'strict same-observation restoration not confirmed; no unconditional reopen');
  sync.status='complete';sync.error=null;
}

export function retryInitialResultPhysicalObservationSync(controller){const s=state(controller);
  must(!s.busy,'command entry is busy');history(s);syncObservation(s);return {status:s.sync.status,nativeReinvoked:false};}
export function readInitialResultPublicationByKey(controller,key){const s=state(controller);
  must(typeof key==='string'&&[...key].length>0&&[...key].length<=128,'original key required');
  if(s.mode==='offline'){history(s);return {status:'unknown',key,reason:'read transport offline'};}
  if(s.busy&&s.inFlightKey===key&&!s.world.commands.has(key)){history(s);return {status:'unknown',key,handling:true};}
  if(s.mode==='notfound'&&s.pendingKey===key){history(s);return {status:'unknown',key,recordAvailable:false};}
  if(!s.world.commands.has(key)){history(s);return {status:s.pendingKey===key?'unknown':'not_found',key};}
  const out=result(s,key);if(s.pendingKey===key)s.pendingKey=null;return out;
}
export function readInitialResultPublicationWorld(controller){const s=state(controller);history(s);
  return deepFreeze({...summary(s),inspection:clone(s.world.inspection),history:[...s.world.commands.keys()],
    normalizedInputCreated:s.world.revision>0,resultSetSubmitted:s.world.revision>0});}
export function inspectInitialResultPublicationUnit(controller){return summary(state(controller));}
export function setInitialResultPublicationTransport(controller,mode){const s=state(controller);
  must(['normal','lost','notfound','offline'].includes(mode),'known named LOCAL transport condition required');s.mode=mode;}
export function renewInitialResultPublicationHistorySources(controller,request){const s=state(controller);
  must(!s.busy,'private entry is busy');const out=History.renewInitialResultHistoricalSources(s.historical.control,request);
  s.historyToken=request.publicationHistoryToken;return out;}

/** Explicit replacement of a rejected, provably uncommitted preparation only.
 * Committed or uncertain commands always keep their original context/world. */
export function renewInitialResultPublicationCurrentSources(controller,request){
  const s=state(controller);must(!s.busy,'private entry is busy');closed(request,['sourceReady']);
  must(s.world.revision===0&&s.world.commands.size===0&&s.pendingKey===null&&
    (s.executionContexts.size===0||s.lastKnownNoEffect?.world===s.world),
    'only known-no-effect preparation can receive an explicit new current source cycle');
  Cycle.verifyClosedInitialResultSources(s.prefix,s.lease,request.sourceReady);
  const pub=s.prefix.initialResultPublication,q=request.sourceReady.qualified.frame;
  must(pub.authority===s.authority&&q.material.namespace===s.namespace&&
    same(q.material.inspectionMaterial.body,s.world.inspection)&&same(pub.logicalRequest,s.logicalRequest),
    'source renewal cannot retarget the private world, original B or initial inspection');
  Authority.verifyInitialPublicationAdmission(s.authority,pub.purposes.publish.token,request.sourceReady.admission);
  Authority.verifyInitialPublicationSchemaBundle(s.authority,pub.purposes.history.token,request.sourceReady.bundle);
  const historical=History.renewInitialResultHistoricalSources(s.historical.control,{
    publicationHistoryToken:pub.purposes.history.token,methodReader:s.prefix.initialQualifiedResultSources.methodReader,
    declarationReader:s.prefix.resultDeclarationSource.readers.read_result_declarations});
  s.contextHistory.push(s.executionContexts);s.executionContexts=new Map();
  s.sourceReady=request.sourceReady;s.publishToken=pub.purposes.publish.token;s.historyToken=pub.purposes.history.token;
  s.lastKnownNoEffect=null;
  return {currentSourcesRenewed:true,oldExecutionContextsRevived:false,committedCommandsReplayed:false,historical,boundary};
}

// TEST ONLY six explicit synthetic brand adapters; not a runtime/source adoption.
import {types} from 'node:util';
import {A} from './syntheticHistoricalBrands.mjs';
import {P} from './syntheticHistoricalBrands.mjs';
import {R} from './syntheticHistoricalBrands.mjs';
import {M} from './syntheticHistoricalBrands.mjs';
import {D} from './syntheticHistoricalBrands.mjs';
import {C} from './syntheticHistoricalBrands.mjs';
import {encodeBirthJSON,deepFreeze} from '../../../离线候选/本地出生内容/physicalBirthCodec.mjs';

const VERSION='LOCAL.P11.02.initial-result-historical-sources.1';
const readers=new WeakMap(),controls=new WeakMap(),frames=new WeakMap(),byLease=new WeakMap();
const clone=x=>structuredClone(x),same=(a,b)=>encodeBirthJSON(a).canonicalText===encodeBirthJSON(b).canonicalText;
const must=(ok,message)=>{if(!ok)throw Error(message);};
export const initialResultHistoricalBoundary=deepFreeze({version:VERSION,trustedRetainedTupleOnly:true,genericCrossReaderSameOwnerBrandProven:false,usedSourcesOnly:true,physicalSnapshotIsHistorical:true,currentInspectionHeadRead:false,currentSourceReadyVerifiedOnlyAtConstruction:true,newNamespaceOrDomainIdentityCreated:false,archiveRestoresReader:false,publicationPermissionGranted:false,receivePermissionChanged:false,qualityCASAuthority:false,full161SourceAdmission:false,global139:false,SQL:false,resultSetSubmitted:false});
const boundary=initialResultHistoricalBoundary;
function closed(o,keys){must(o&&typeof o==='object'&&!Array.isArray(o)&&!types.isProxy(o)&&Object.getPrototypeOf(o)===Object.prototype,'direct closed request required');must(Reflect.ownKeys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k)),'exact request fields required');for(const k of Reflect.ownKeys(o)){const d=Object.getOwnPropertyDescriptor(o,k);must(typeof k==='string'&&d.enumerable&&Object.hasOwn(d,'value'),'own data fields only');}}
const state=reader=>{const s=readers.get(reader);must(s,'actual initial-result historical reader required');return s;};
const control=token=>{const s=controls.get(token);must(s,'actual historical-source control required');return s;};
function original(doc,label){must(doc&&typeof doc.bodyBytes==='string'&&typeof doc.bodyDigest==='string',label+' complete original required');const e=encodeBirthJSON(doc.body);must(e.canonicalText===doc.bodyBytes&&e.digest===doc.bodyDigest&&(!Object.hasOwn(doc,'byteLength')||doc.byteLength===e.byteLength),label+' original bytes/digest differ');return doc;}
function scope(s,c){must(c.tenantId===s.scope.tenantId&&c.siteId===s.scope.siteId,'historical source scope changed');}
function bundleShape(bundle){return {namespace:bundle.namespace,state:bundle.state,bundleVersion:bundle.bundleVersion,records:bundle.records,selectedRoleRecords:bundle.selectedRoleRecords,roleContractMapping:bundle.roleContractMapping,schemaHistory:bundle.schemaHistory};}
function publication(s,token){const policy=A.readInitialPublicationHistoryPolicy(s.publicationAuthority,token);A.verifyInitialPublicationHistoryPolicy(s.publicationAuthority,token,policy);must(policy.namespace===s.namespace&&policy.policy.id===s.publicationPolicyId&&policy.policy.bodyDigest===s.publicationPolicyDigest,'different publication history policy/namespace');const bundle=A.readInitialPublicationSchemaBundle(s.publicationAuthority,token);A.verifyInitialPublicationSchemaBundle(s.publicationAuthority,token,bundle);must(same(bundleShape(bundle),s.bundleShape),'fixed publication Schema IDs/body/lifecycle changed');return {policy,bundle};}
function methodContext(s,reader){const c=M.readMeasurementReceiverContext(reader,'read_original');M.verifyMeasurementReceiverContext(reader,c);scope(s,c);must(c.purpose==='read_original'&&c.grant.body.policyOriginalId===s.methodPolicyId,'same original method read policy required');return c;}
function declarationContext(s,reader){const c=D.readResultDeclarationContext(reader,'read_result_declarations');D.verifyResultDeclarationContext(reader,c);scope(s,c);must(c.inspectionId===s.scope.inspectionId&&c.attemptId===s.scope.attemptId&&c.policy.id===s.declarationPolicyId&&c.identity.id===s.declarationIdentityId,'same declaration read policy/scope/identity required');return c;}
const methodOriginalRoles=['methodOriginal','characteristicOriginal','instrumentOriginal','calibrationOriginal','actualMeasurerOriginal','sopOriginal','policyOriginal'];
function admission(s,reader,entry){const a=M.readMeasurementMethodAdmission(reader,entry.request);M.verifyMeasurementMethodAdmission(reader,a);scope(s,a);must(a.purpose==='read_original'&&same(a.request,entry.request)&&a.receiverGrant.body.policyOriginalId===s.methodPolicyId,'historical measurement request/policy changed');for(const role of methodOriginalRoles){if(a[role]!==null)original(a[role],'method '+role);must(same(a[role],entry.admissionOriginals[role]),'immutable measurement original changed: '+role);}return a;}
function missing(s,reader,entry){const frame=D.readMissingResultOriginal(reader,entry.id);D.verifyMissingResultOriginal(reader,frame);original(frame.original,'missing declaration');must(same(frame.original,entry.original)&&frame.policy.id===s.declarationPolicyId,'exact missing original/policy changed');return frame;}
function received(s,key){const packet=R.readReceivedMeasurementByKey(s.receivedOwner,key),expected=s.inputs.get(key);must(packet.status==='completed'&&packet.key===key&&packet.receipt.key===key,'confirmed original R2 key required');original(packet.original,'received input');must(packet.original.receiptId===packet.receipt.receiptId&&packet.receipt.inputRevisionId===packet.original.id&&packet.receipt.inputDigest===packet.original.bodyDigest&&same(packet,expected),'immutable used R2 input/receipt changed');return packet;}
function item(s,entry){const value=R.readReceivedMeasurementItem(s.receivedOwner,entry.inputRevisionId,entry.recordKey);R.verifyReceivedMeasurementItem(s.receivedOwner,value);must(same(value,entry.item),'immutable received item/locator changed');return value;}
function finalChecks(s,tokens,observations){A.verifyInitialPublicationHistoryPolicy(s.publicationAuthority,tokens.publicationHistoryToken,observations.publication.policy);A.verifyInitialPublicationSchemaBundle(s.publicationAuthority,tokens.publicationHistoryToken,observations.publication.bundle);P.verifyMeasurementPhysicalHistoricalAccess(s.physicalReader,s.physicalProof);M.verifyMeasurementReceiverContext(tokens.methodReader,observations.method);D.verifyResultDeclarationContext(tokens.declarationReader,observations.declaration);for(const x of observations.measured){M.verifyMeasurementMethodAdmission(tokens.methodReader,x.admission);R.verifyReceivedMeasurementItem(s.receivedOwner,x.item);}for(const x of observations.missing)D.verifyMissingResultOriginal(tokens.declarationReader,x.frame);}

/** The ONLY current-head path: a genuine closed source-ready cycle at creation.
 * Thereafter all reads use historical APIs and current read-purpose credentials. */
export function createInitialResultHistoricalSources(request){
 closed(request,['prefix','lease','sourceReady','physicalReader','receivedOwner','methodReader','declarationReader','publicationAuthority','publicationHistoryToken']);
 C.verifyClosedInitialResultSources(request.prefix,request.lease,request.sourceReady);
 must(!byLease.has(request.lease),'historical source reader already created for this lease; retain it, do not recreate from JSON');
 const q=request.sourceReady.qualified.frame,p=q.material.physical;
 P.verifyMeasurementPhysicalContext(request.physicalReader,p);
 M.verifyMeasurementReceiverContext(request.methodReader,q.methodReadContext);
 A.verifyInitialPublicationSchemaBundle(request.publicationAuthority,request.publicationHistoryToken,request.sourceReady.bundle);
 const ap=A.readInitialPublicationHistoryPolicy(request.publicationAuthority,request.publicationHistoryToken);
 must(ap.policy.id===request.sourceReady.admission.policy.id&&ap.namespace===q.material.namespace,'actual ready authority/history policy mismatch');
 const dc=D.readResultDeclarationContext(request.declarationReader,'read_result_declarations');D.verifyResultDeclarationContext(request.declarationReader,dc);
 must(dc.policy.id===q.selectedMissing[0]?.original.policy.id&&dc.identity.id===q.material.policy.body.readerIdentityOriginalId,'ready D read policy/identity mismatch');
 const scopeValue={tenantId:p.tenantId,siteId:p.siteId,inspectionId:p.inspectionId,attemptId:p.attemptId,collectionId:p.collectionId};
 const s={scope:deepFreeze(scopeValue),namespace:ap.namespace,publicationAuthority:request.publicationAuthority,publicationPolicyId:ap.policy.id,publicationPolicyDigest:ap.policy.bodyDigest,bundleShape:deepFreeze(clone(bundleShape(request.sourceReady.bundle))),physicalReader:request.physicalReader,physicalProof:P.captureMeasurementPhysicalHistoricalProof(request.physicalReader,p),physicalSnapshot:deepFreeze(clone(p)),foundationSnapshot:deepFreeze(clone(q.material.foundation)),receivedOwner:request.receivedOwner,methodPolicyId:q.methodReadContext.grant.body.policyOriginalId,declarationPolicyId:dc.policy.id,declarationIdentityId:dc.identity.id,publicationHistoryToken:request.publicationHistoryToken,methodReader:request.methodReader,declarationReader:request.declarationReader,epoch:0,inputs:new Map(),measured:[],missing:[]};
 scope(s,q.methodReadContext);scope(s,dc);must(dc.inspectionId===p.inspectionId&&dc.attemptId===p.attemptId,'historical D physical scope mismatch');
 for(const x of q.selectedReceived){
  R.verifyReceivedMeasurementItem(request.receivedOwner,x.item);M.verifyMeasurementMethodAdmission(request.methodReader,x.admission);
  const key=x.receipt.key,packet=R.readReceivedMeasurementByKey(request.receivedOwner,key);
  must(packet.status==='completed'&&same(packet.original,x.inputOriginal)&&same(packet.receipt,x.receipt),'ready R2 owner/input/receipt mismatch');original(packet.original,'ready input');
  const currentItem=R.readReceivedMeasurementItem(request.receivedOwner,x.item.inputRevisionId,x.item.recordKey);must(same(currentItem,x.item),'ready selected R2 item changed');
  if(s.inputs.has(key))must(same(s.inputs.get(key),packet),'same key used for different originals');else s.inputs.set(key,deepFreeze(clone(packet)));
  const originals={};for(const role of methodOriginalRoles){if(x.admission[role]!==null)original(x.admission[role],'ready method '+role);originals[role]=clone(x.admission[role]);}
  s.measured.push(deepFreeze({clientObservationKey:x.clientObservationKey,inputKey:key,inputRevisionId:x.item.inputRevisionId,recordKey:x.item.recordKey,item:clone(x.item),request:clone(x.admission.request),admissionOriginals:originals,fixedBindingHistoricalSnapshot:clone(x.fixedBinding)}));
 }
 for(const x of q.selectedMissing){D.verifyMissingResultOriginal(request.declarationReader,x.original);original(x.original.original,'ready missing');s.missing.push(deepFreeze({clientObservationKey:x.clientObservationKey,id:x.original.original.id,original:clone(x.original.original)}));}
 must(s.measured.length===3&&s.missing.length===2&&new Set(s.measured.map(x=>x.inputRevisionId+'/'+x.recordKey)).size===3&&new Set(s.missing.map(x=>x.id)).size===2,'exact used three values/two missing originals required');
 // Recheck the actual current-cycle proof after every capture, BEFORE issuance.
 C.verifyClosedInitialResultSources(request.prefix,request.lease,request.sourceReady);
 const reader=Object.freeze(Object.create(null)),bootstrap=Object.freeze(Object.create(null));readers.set(reader,s);controls.set(bootstrap,s);
 // Initial history verification may fail without publishing a reader or lease slot.
 try{readInitialResultHistoricalSources(reader);}catch(e){readers.delete(reader);controls.delete(bootstrap);throw e;}
 byLease.set(request.lease,reader);return Object.freeze({reader,control:bootstrap,boundary});
}

/** No Coordinator.current, Fixed.current, S.current, N.prepare or Root head here. */
export function readInitialResultHistoricalSources(reader){
 const s=state(reader),tokens={publicationHistoryToken:s.publicationHistoryToken,methodReader:s.methodReader,declarationReader:s.declarationReader},epoch=s.epoch;
 const observations={publication:publication(s,tokens.publicationHistoryToken),method:methodContext(s,tokens.methodReader),declaration:declarationContext(s,tokens.declarationReader),measured:[],missing:[]};
 P.verifyMeasurementPhysicalHistoricalAccess(s.physicalReader,s.physicalProof);
 const packets=[...s.inputs.keys()].map(key=>received(s,key));
 for(const e of s.measured)observations.measured.push({clientObservationKey:e.clientObservationKey,item:item(s,e),admission:admission(s,tokens.methodReader,e),inputKey:e.inputKey,fixedBindingHistoricalSnapshot:e.fixedBindingHistoricalSnapshot});
 for(const e of s.missing)observations.missing.push({clientObservationKey:e.clientObservationKey,frame:missing(s,tokens.declarationReader,e)});
 finalChecks(s,tokens,observations);must(s.epoch===epoch,'historical sources renewed during read');
 const frame=deepFreeze({version:VERSION,namespace:s.namespace,scope:s.scope,epoch,publicationHistoryPolicy:observations.publication.policy,publicationSchemaBundle:observations.publication.bundle,methodReadContext:observations.method,declarationReadContext:observations.declaration,historicalPhysical:s.physicalSnapshot,historicalFoundation:s.foundationSnapshot,usedReceivedOriginalPackets:packets,selectedReceived:observations.measured,selectedMissing:observations.missing,boundary});
 frames.set(frame,{s,epoch,tokens,observations});return frame;
}
export function verifyInitialResultHistoricalSources(reader,frame){
 const s=state(reader),p=frames.get(frame);must(p?.s===s&&p.epoch===s.epoch,'actual same-reader current-epoch historical source frame required');
 finalChecks(s,p.tokens,p.observations);
 // Actual complete original reads remain current field gates, not cached access.
 for(const key of s.inputs.keys())received(s,key);
 for(const e of s.measured){item(s,e);admission(s,s.methodReader,e);}
 for(const e of s.missing)missing(s,s.declarationReader,e);
 return frame;
}
/** Atomic read-credential handoff only; never refreshes receive or issue duty. */
export function renewInitialResultHistoricalSources(bootstrap,request){
 const s=control(bootstrap);closed(request,['publicationHistoryToken','methodReader','declarationReader']);
 const observations={publication:publication(s,request.publicationHistoryToken),method:methodContext(s,request.methodReader),declaration:declarationContext(s,request.declarationReader),measured:[],missing:[]};
 P.verifyMeasurementPhysicalHistoricalAccess(s.physicalReader,s.physicalProof);
 for(const e of s.measured)observations.measured.push({admission:admission(s,request.methodReader,e)});
 for(const e of s.missing)observations.missing.push({frame:missing(s,request.declarationReader,e)});
 A.verifyInitialPublicationHistoryPolicy(s.publicationAuthority,request.publicationHistoryToken,observations.publication.policy);A.verifyInitialPublicationSchemaBundle(s.publicationAuthority,request.publicationHistoryToken,observations.publication.bundle);M.verifyMeasurementReceiverContext(request.methodReader,observations.method);D.verifyResultDeclarationContext(request.declarationReader,observations.declaration);P.verifyMeasurementPhysicalHistoricalAccess(s.physicalReader,s.physicalProof);
 for(const x of observations.measured)M.verifyMeasurementMethodAdmission(request.methodReader,x.admission);for(const x of observations.missing)D.verifyMissingResultOriginal(request.declarationReader,x.frame);
 // LAST possibly-failing external call: actual R2 already binds owner/policy/scope.
 // Its implementation validates before swapping only its readMethodReader.
 R.renewReceivedMeasurementReadAccess(s.receivedOwner,request.methodReader);
 s.publicationHistoryToken=request.publicationHistoryToken;s.methodReader=request.methodReader;s.declarationReader=request.declarationReader;s.epoch++;
 return Object.freeze({historicalSourcesRenewed:true,epoch:s.epoch,oldFramesRevived:false,receivePermissionChanged:false,issueOrPublishRestored:false,boundary});
}

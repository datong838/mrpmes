import {coreCanonical,coreCopy} from './corePurchaseCodec.js';
import {sha256} from './localDigest.js';
import {isCalendarDate} from '../../shared/calendarTime.js';
import {readLocalAuthorityIdentityWitness,assertActualLocalAuthorityIdentityObservationAt} from './coreLocalAuthorityIdentitySource.js';
import {inspectActualLocalAuthorityCurrentFrame,qualifyActualLocalAuthorityCurrentFrame} from './coreLocalAuthorityCurrentFrame.js';
import {PURCHASE_SUBMIT161_CONTRACT_DESCRIPTOR as contract,readPurchaseSubmit161RegistrationIndex,readPurchaseSubmit161Schema} from './corePurchaseSubmit161Contracts.js';
const NS='LOCAL-PURCHASE-SUBMIT161-REGISTRY.1',services=new WeakMap(),origins=new Set();
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const hash=x=>sha256(coreCanonical(x)),equal=(a,b)=>coreCanonical(a)===coreCanonical(b),must=(x,e)=>{if(!x)throw Error(e);};
const closed=(x,k)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join('|')===[...k].sort().join('|');
const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iu.exec(x)?.[0]===x;
const digest=x=>typeof x==='string'&&/^[0-9a-f]{64}$/u.exec(x)?.[0]===x;
const utc6=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z$/u.exec(x)?.[0]===x&&+x.slice(0,4)>0&&isCalendarDate(x.slice(0,10))&&+x.slice(11,13)<24&&+x.slice(14,16)<60&&+x.slice(17,19)<60;
const index=readPurchaseSubmit161RegistrationIndex();
const flags=freeze({localSimulationOnly:true,productionExecutionAuthorized:false,nativeBindingSatisfied:false,producerAccepted:false});
export const LOCAL_PURCHASE_SUBMIT161_REGISTRY_PROFILE=freeze({namespace:NS,originKind:'explicit_signed_LOCAL_contract_publisher',identity:contract.identity,model:contract.model,roles:contract.roles,roleDigests:contract.roleDigests,schemaIndex:index,schemaIndexDigest:hash(index),nativeTables:['contract_schema_revision','contract_command_revision'],requestRole:'logicalRequest',businessRoleSeparate:true,independentAdoptionRequired:true,sourcePurpose:'bounded_genesis_identity_source',authorityBoundary:'LOCAL_registration_only_not_business_approval_or_execution'});
function bytes(x){must(typeof x==='string'&&/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/u.exec(x)?.[0]===x&&x.length>0,'canonical_signature_base64_required');const b=atob(x);must(btoa(b)===x,'canonical_signature_base64_required');return Uint8Array.from(b,c=>c.charCodeAt(0));}
export function inspectActualLocalPurchaseSubmit161Registry(service){const s=services.get(service);must(s,'actual_submit161_registry_required');return s.descriptor;}
export function assertActualLocalPurchaseSubmit161RegistryFrameAt(service,frame,at,commonDigest){const s=services.get(service);must(s,'actual_submit161_registry_required');return s.assert(frame,at,commonDigest);}
export function qualifyActualLocalPurchaseSubmit161RegistryFrame(service,frame){const s=services.get(service);must(s,'actual_submit161_registry_required');return s.qualify(frame);}

// This new protected host is deliberately separate from the historical checker
// registry, whose targetCommand is not a native 265 registration. All IDs below
// are reserved proposals until a verified publisher decision installs 264/265.
export async function openLocalPurchaseSubmit161Registry(options){
 const e=freeze(coreCopy(options.signedConfiguration)),c=e.configuration,rootText=options.trustedRootPublicKeySpkiBase64,
  implementation=options.expectedImplementationSHA256,support=freeze(coreCopy(options.expectedSupportImplementationPins)),
  commonService=options.commonFrameService,initialFrame=options.initializationFrame,witness=options.identityWitness,allocateId=options.allocateId||(()=>crypto.randomUUID());
 const common=inspectActualLocalAuthorityCurrentFrame(commonService);
 must(closed(e,['configuration','signatureBase64'])&&closed(c,['namespace','namespaceId','tenantId','implementationSHA256','supportImplementationPins','profileDigest','commonDescriptorDigest','identityReadViewId','identityRowsDigest','publisherPrincipalId','adopterPrincipalId','purposeCode','validFrom','validUntil','localSimulationOnly','productionExecutionAuthorized'])
  &&c.namespace===NS&&uuid(c.namespaceId)&&c.tenantId===common.tenantId&&common.runtimeTrustRootSHA256===sha256(rootText)
  &&digest(implementation)&&c.implementationSHA256===implementation&&closed(support,['codec','contracts','rows','currentFrame','identitySource'])&&Object.values(support).every(digest)&&equal(support,c.supportImplementationPins)
  &&c.profileDigest===hash(LOCAL_PURCHASE_SUBMIT161_REGISTRY_PROFILE)&&c.commonDescriptorDigest===hash(common)&&c.identityReadViewId===common.identityReadViewId&&c.identityRowsDigest===common.identityRowsDigest
  &&uuid(c.publisherPrincipalId)&&uuid(c.adopterPrincipalId)&&c.publisherPrincipalId!==c.adopterPrincipalId&&c.purposeCode==='LOCAL_PURCHASE_SUBMIT161_CONTRACT_PUBLICATION'
  &&utc6(c.validFrom)&&utc6(c.validUntil)&&c.validFrom<c.validUntil&&c.localSimulationOnly===true&&c.productionExecutionAuthorized===false,'exact_signed_submit161_registry_configuration_required');
 const root=await crypto.subtle.importKey('spki',bytes(rootText),{name:'Ed25519'},false,['verify']);
 must(await crypto.subtle.verify('Ed25519',root,bytes(e.signatureBase64),new TextEncoder().encode(coreCanonical(c))),'submit161_registry_root_signature_invalid');
 const origin=hash({root:rootText,tenantId:c.tenantId,namespaceId:c.namespaceId.toLowerCase()});must(!origins.has(origin),'submit161_registry_origin_already_exists');
 let open=true,epoch=1n,state=freeze({phase:'unpublished',schemas:[],command:null,publication:null,adoption:null,manifest:null,manifestDigest:null}),busy=false;
 const collector=Object.freeze({}),manager=Object.freeze({}),frames=new WeakMap(),challenges=new WeakMap(),allocated=new Set(),events=[];
 function allocate(){const id=allocateId();must(uuid(id)&&!allocated.has(id.toLowerCase()),'unique_submit161_registry_id_required');allocated.add(id.toLowerCase());return id.toLowerCase();}
 function observe(frame){
  must(open,'submit161_registry_closed');const identity=readLocalAuthorityIdentityWitness(witness,'bounded_genesis_identity_source');
  must(identity.status==='available'&&identity.tenantId===c.tenantId&&identity.readViewId===c.identityReadViewId&&identity.rowsDigest===c.identityRowsDigest,'actual_current_submit161_identity_required');
  const people=[c.publisherPrincipalId,c.adopterPrincipalId].map(id=>{const owner=identity.owners.find(o=>o.principalId===id),accounts=identity.rows.filter(x=>x.table==='user_account'&&x.row.id===id).map(x=>x.row);must(owner&&accounts.length===1,'actual_submit161_publisher_account_required');const account=accounts[0];
   must(account.status==='active'&&account.tenant_id===c.tenantId&&account.identity_subject===owner.identitySubject&&owner.identitySubject.startsWith('local-person:')&&uuid(account.employee_id)&&identity.rows.some(x=>x.table==='employee'&&x.row.id===account.employee_id&&x.row.tenant_id===c.tenantId&&x.row.status==='active'),'actual_active_submit161_person_required');return {...owner,employeeId:account.employee_id};});
  must(people[0].identitySubject!==people[1].identitySubject&&people[0].employeeId!==people[1].employeeId&&people[0].publicKeySpkiBase64!==people[1].publicKeySpkiBase64,'independent_submit161_publication_people_required');
  // The actual common observation is last, after every public identity page.
  const last=qualifyActualLocalAuthorityCurrentFrame(commonService,frame);assertActualLocalAuthorityIdentityObservationAt(witness,identity,last.evaluatedAt);must(open&&c.validFrom<=last.evaluatedAt&&last.evaluatedAt<c.validUntil&&identity.validFrom<=last.evaluatedAt&&last.evaluatedAt<identity.validUntil,'submit161_registry_or_identity_window_expired');
  return {last,people,identityObservation:identity,validUntil:[c.validUntil,identity.validUntil,last.validUntil].sort()[0]};
 }
 const initial=observe(initialFrame);must(!origins.has(origin),'submit161_registry_origin_race');origins.add(origin);
 const descriptor=freeze({namespace:NS,namespaceId:c.namespaceId,tenantId:c.tenantId,runtimeTrustRootSHA256:common.runtimeTrustRootSHA256,profileDigest:hash(LOCAL_PURCHASE_SUBMIT161_REGISTRY_PROFILE),implementationSHA256:implementation,supportImplementationPins:support,commonDescriptorDigest:hash(common),identityReadViewId:c.identityReadViewId,identityRowsDigest:c.identityRowsDigest});
 function challenge(handle,kind,frame){
  must(handle===manager&&!busy&&(kind==='publication'&&state.phase==='unpublished'||kind==='adoption'&&state.phase==='published'),'submit161_registry_phase_or_manager_invalid');
  const before=state,savedEpoch=epoch,first=observe(frame),person=first.people[kind==='publication'?0:1],nonce=allocate();
  const ids=kind==='publication'?Object.fromEntries(index.map(r=>[r.uri,allocate()])):null,commandId=kind==='publication'?allocate():state.command.id;
  const manifest=kind==='publication'?freeze({profile:LOCAL_PURCHASE_SUBMIT161_REGISTRY_PROFILE.namespace,namespaceId:c.namespaceId,tenantId:c.tenantId,identity:contract.identity,model:contract.model,implementationSHA256:implementation,supportImplementationPins:support,publisherPrincipalId:person.principalId,publisherIdentitySubject:person.identitySubject,schemaIndex:index.map(r=>({...r,id:ids[r.uri]})),roleAssignments:Object.fromEntries(Object.entries(contract.roles).map(([role,uri])=>[role,{uri,schemaRevisionId:ids[uri],schemaDigest:contract.roleDigests[role]}])),commandRevisionId:commandId,requestRole:'logicalRequest',businessSchemaSeparate:true}):state.manifest;
  const statement=freeze({namespace:NS,kind,namespaceId:c.namespaceId,tenantId:c.tenantId,purposeCode:c.purposeCode,sourceEpoch:String(savedEpoch),nonce,principalId:person.principalId,identitySubject:person.identitySubject,manifestDigest:hash(manifest),commandRevisionId:commandId,publicationDecisionDigest:state.publication?hash(state.publication):null,issuedAt:first.last.evaluatedAt,validUntil:first.validUntil});
  const final=observe(frame);must(state===before&&epoch===savedEpoch&&first.last.observationDigest===final.last.observationDigest,'submit161_registry_changed_while_preparing');
  const token=Object.freeze({});challenges.set(token,{kind,statement,manifest,ids,commandId,person,frame,epoch:savedEpoch,before,used:false});return freeze({token,statement,statementBytes:coreCanonical(statement),statementDigest:hash(statement),publicationAvailable:false});
 }
 async function decide(handle,token,answer){
  must(handle===manager&&!busy,'submit161_registry_manager_or_serialization_required');const proposal=challenges.get(token);must(proposal&&!proposal.used&&proposal.epoch===epoch&&proposal.before===state,'actual_current_submit161_challenge_required');
  const fixed=freeze(coreCopy(answer));must(closed(fixed,['signatureBase64']),'closed_submit161_decision_required');busy=true;
  try{
   observe(proposal.frame);const key=await crypto.subtle.importKey('spki',bytes(proposal.person.publicKeySpkiBase64),{name:'Ed25519'},false,['verify']);
   observe(proposal.frame);must(await crypto.subtle.verify('Ed25519',key,bytes(fixed.signatureBase64),new TextEncoder().encode(coreCanonical(proposal.statement))),'submit161_publication_person_signature_invalid');
   const live=observe(proposal.frame);must(proposal.epoch===epoch&&proposal.before===state&&!proposal.used&&live.last.evaluatedAt<proposal.statement.validUntil,'submit161_publication_changed_before_install');
   const decision=freeze({statement:proposal.statement,statementBytes:coreCanonical(proposal.statement),statementDigest:hash(proposal.statement),signatureBase64:fixed.signatureBase64,decidedAt:live.last.evaluatedAt});
   let next;
   if(proposal.kind==='publication'){
    const manifestDigest=hash(proposal.manifest),at=live.last.evaluatedAt;
    const schemas=index.map(r=>freeze({id:proposal.ids[r.uri],tenant_id:c.tenantId,created_at:at,created_by:proposal.person.principalId,schema_code:r.uri,schema_digest:r.digest,dialect:'json-schema-2020-12',schema_document:readPurchaseSubmit161Schema(r.uri),publisher_manifest_digest:manifestDigest,validation_status:'validated',published_at:at,lifecycle_version:'1'}));
    const role=proposal.manifest.roleAssignments,command=freeze({id:proposal.commandId,tenant_id:c.tenantId,created_at:at,created_by:proposal.person.principalId,command_code:'purchase.submitRequestDraft',request_schema_id:role.logicalRequest.schemaRevisionId,response_schema_id:role.response.schemaRevisionId,event_schema_id:role.event.schemaRevisionId,manifest_digest:manifestDigest,request_digest:role.logicalRequest.schemaDigest,status:'active',lifecycle_version:'1',transport_schema_id:role.transport.schemaRevisionId,execution_schema_id:role.execution.schemaRevisionId});
    next=freeze({phase:'published',schemas,command,publication:decision,adoption:null,manifest:proposal.manifest,manifestDigest});
   }else next=freeze({...state,phase:'adopted',adoption:decision});
   // Assembly above has no caller ports; the last actual observation is AFTER
   // schema copies and before the one private state pointer install.
   const final=observe(proposal.frame);must(proposal.epoch===epoch&&proposal.before===state&&!proposal.used&&final.last.evaluatedAt<proposal.statement.validUntil,'submit161_registry_final_fence_failed');
   state=next;epoch++;proposal.used=true;events.push(freeze({kind:proposal.kind,epoch:String(epoch),decisionDigest:hash(decision),commandRevisionId:state.command.id,manifestDigest:state.manifestDigest}));
   return freeze({status:state.phase,commandRevisionId:state.command.id,manifestDigest:state.manifestDigest,schemaRows:state.schemas.length,sourceEpoch:String(epoch),...flags});
  }finally{busy=false;}
 }
 function assertFrame(frame,at,commonDigest){const saved=frames.get(frame);must(saved&&open&&state.phase==='adopted'&&saved.epoch===epoch&&saved.command===state.command&&utc6(at)&&saved.observation.evaluatedAt<=at&&at<saved.observation.validUntil&&saved.observation.commonObservationDigest===commonDigest,'actual_current_submit161_registry_frame_required');assertActualLocalAuthorityIdentityObservationAt(witness,saved.identityObservation,at);return saved.observation;}
 function qualify(frame){const saved=frames.get(frame);must(saved,'actual_opaque_submit161_registry_frame_required');const live=observe(saved.commonFrame);assertFrame(frame,live.last.evaluatedAt,live.last.observationDigest);must(state.phase==='adopted'&&saved.epoch===epoch&&saved.command===state.command&&saved.observation.commonObservationDigest===live.last.observationDigest&&live.last.evaluatedAt<saved.observation.validUntil,'submit161_registry_frame_no_longer_current');return freeze({observation:saved.observation,observationDigest:hash(saved.observation),evaluatedAt:live.last.evaluatedAt,validUntil:saved.observation.validUntil});}
 const service=freeze({host:{managementCapability:manager,collectorCapability:collector,preparePublication:(h,f)=>challenge(h,'publication',f),prepareAdoption:(h,f)=>challenge(h,'adoption',f),decide,
  revoke(handle){must(handle===manager&&open&&state.command,'actual_submit161_registry_manager_required');if(state.phase!=='revoked'){state=freeze({...state,phase:'revoked',command:freeze({...state.command,status:'revoked',lifecycle_version:String(BigInt(state.command.lifecycle_version)+1n)}),schemas:state.schemas.map(row=>freeze({...row,validation_status:'revoked',lifecycle_version:String(BigInt(row.lifecycle_version)+1n)}))});epoch++;events.push(freeze({kind:'revoked',epoch:String(epoch)}));}},
  close(handle){must(handle===manager,'actual_submit161_registry_manager_required');open=false;epoch++;},
  inspect:()=>freeze({descriptor,phase:state.phase,sourceEpoch:String(epoch),schemaRows:state.schemas.length,command:state.command,manifestDigest:state.manifestDigest,events:[...events],...flags}),
 },reader:{
  capture(handle,commonFrame){must(handle===collector&&state.phase==='adopted','adopted_submit161_registry_collector_required');const savedEpoch=epoch,saved=state,live=observe(commonFrame),observation=freeze({...descriptor,sourceEpoch:String(savedEpoch),command:saved.command,manifestDigest:saved.manifestDigest,roleAssignments:saved.manifest.roleAssignments,publicationDecisionDigest:hash(saved.publication),adoptionDecisionDigest:hash(saved.adoption),commonObservationDigest:live.last.observationDigest,evaluatedAt:live.last.evaluatedAt,validUntil:live.validUntil,...flags});must(saved===state&&savedEpoch===epoch&&state.phase==='adopted','submit161_registry_capture_race');const frame=Object.freeze({});frames.set(frame,{commonFrame,epoch:savedEpoch,command:saved.command,identityObservation:live.identityObservation,observation,historical:saved});return freeze({frame,observation,observationDigest:hash(observation)});},
  readSchema(handle,frame,schemaId){must(handle===collector,'actual_submit161_registry_collector_required');const id=coreCopy(schemaId),saved=frames.get(frame);must(saved,'actual_opaque_submit161_registry_frame_required');const row=saved.historical.schemas.find(r=>r.id===id);must(row,'registered_submit161_schema_id_required');qualify(frame);return row;},
  readHistorical(handle,frame){must(handle===collector&&frames.has(frame),'actual_submit161_registry_historical_frame_required');const saved=frames.get(frame);return freeze({kind:'immutable_LOCAL_registration_at_capture',observation:saved.observation,command:saved.historical.command,publication:saved.historical.publication,adoption:saved.historical.adoption,manifest:saved.historical.manifest,schemaIndex:index});},
 }});services.set(service,{descriptor,qualify,assert:assertFrame});return service;
}

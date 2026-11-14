import {inspectActualLocalPurchaseSubmit161Registry,qualifyActualLocalPurchaseSubmit161RegistryFrame,assertActualLocalPurchaseSubmit161RegistryFrameAt} from './coreLocalPurchaseSubmit161Registry.js';
import imported from './corePurchaseNamedCheckerCatalog.json' with { type: 'json' };
import {coreCanonical, coreCopy} from './corePurchaseCodec.js';
import {sha256} from './localDigest.js';
import {isCalendarDate} from '../../shared/calendarTime.js';
import {captureGenericDraftAuthorityRegistry, assertGenericDraftAuthorityRegistry} from './coreGenericDraftAuthorityProfile.js';
import {inspectActualGenericDraftCurrentResourceFrame, qualifyActualGenericDraftCurrentResourceFrame} from './coreGenericDraftCurrentResourceFrame.js';
import {inspectActualLocalPurchaseGovernancePolicySource, assertActualLocalPurchaseGovernancePolicyFrameAt} from './coreLocalPurchaseGovernancePolicySource.js';
const NS='LOCAL-PURCHASE-NAMED-CHECKER-REGISTRY.1', services=new WeakMap(), origins=new Set();
const freeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const copy=coreCopy, hash=x=>sha256(coreCanonical(x)), equal=(a,b)=>coreCanonical(a)===coreCanonical(b);
const must=(x,e)=>{if(!x)throw Error(e);};
const closed=(x,k)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join('|')===[...k].sort().join('|');
const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iu.exec(x)?.[0]===x;
const digest=x=>typeof x==='string'&&/^[0-9a-f]{64}$/u.exec(x)?.[0]===x;
const utc6=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z$/u.exec(x)?.[0]===x&&+x.slice(0,4)>0&&isCalendarDate(x.slice(0,10))&&+x.slice(11,13)<24&&+x.slice(14,16)<60&&+x.slice(17,19)<60;
// The complete original resource closure exceeds the 2 MiB command codec
// budget. Validate/copy each bounded original resource independently; bind the
// entire ordered closure by its component digests without widening that codec.
const catalog=freeze({...Object.fromEntries(Object.entries(imported).filter(([k])=>k!=='targetSchemaResources').map(([k,v])=>[k,copy(v)])),
 targetSchemaResources:imported.targetSchemaResources.map(resource=>copy(resource))});
export const LOCAL_PURCHASE_NAMED_CHECKER_CATALOG_BINDING=freeze({
 components:Object.fromEntries(Object.entries(catalog).filter(([k])=>k!=='targetSchemaResources').map(([k,v])=>[k,hash(v)])),
 targetSchemaResources:catalog.targetSchemaResources.map(resource=>({resourceId:resource.resourceId,pin:copy(resource.pin),schemaDigest:hash(resource.schema)}))});
const catalogDigest=hash(LOCAL_PURCHASE_NAMED_CHECKER_CATALOG_BINDING);
const flags=freeze({localSimulationOnly:true,nativeBindingSatisfied:false,productionExecutionAuthorized:false,checkerExecuted:false,reportProduced:false});
export const LOCAL_PURCHASE_NAMED_CHECKER_PROFILE=freeze({namespace:NS,checkerCode:'PURCHASE-REQUEST-DRAFT-CHECK.1',
 sourceCommand:'draft.validateCurrent',targetCommand:'purchase.submitRequestDraft',sourceUniverse:'complete_owned_LOCAL_origin_namespace_only',
 schemaRoles:['parameters','capture','comparison','result'],modelSHA256:'46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63',
 tableManifestCount:911,capturePlanTableCount:58,algorithmExecution:'requires_actual_registered_algorithm_and_qualified_private_collector',
 originalSchemaURIsPreserved:true,registrationGrantsNoCheckerPermission:true});
export const LOCAL_PURCHASE_NAMED_CHECKER_CATALOG_DIGEST=catalogDigest;
export function inspectActualLocalPurchaseNamedCheckerRegistry(service){const s=services.get(service);must(s,'actual_named_purchase_checker_registry_required');return s.descriptor;}
export function qualifyActualLocalPurchaseNamedCheckerRegistryFrame(service,frame){const s=services.get(service);must(s,'actual_named_purchase_checker_registry_required');return s.qualify(frame);}
export function assertActualLocalPurchaseNamedCheckerRegistryFrameAt(service,frame,at,jointDigest){const s=services.get(service);must(s,'actual_named_purchase_checker_registry_required');return s.assert(frame,at,jointDigest);}
function base64(s){must(typeof s==='string'&&s.length>0,'canonical_base64_required');const b=atob(s);must(btoa(b)===s,'canonical_base64_required');return Uint8Array.from(b,x=>x.charCodeAt(0));}
export async function openLocalPurchaseNamedCheckerRegistry({signedConfiguration,trustedRootPublicKeySpkiBase64,
 expectedImplementationSHA256,expectedSupportImplementationPins,jointFrameService,initializationFrame,policySource,policyFrame,genericRegistry,submit161Registry=null,submit161Frame=null,allocateId=()=>crypto.randomUUID()}){
 const jointDescriptor=inspectActualGenericDraftCurrentResourceFrame(jointFrameService),policyDescriptor=inspectActualLocalPurchaseGovernancePolicySource(policySource),generic=captureGenericDraftAuthorityRegistry(genericRegistry),e=freeze(copy(signedConfiguration)),c=e.configuration;
 must(catalog.namespace==='LOCAL-PURCHASE-NAMED-CHECKER-CATALOG.1'&&catalog.model.sha256===LOCAL_PURCHASE_NAMED_CHECKER_PROFILE.modelSHA256
  &&catalog.model.tableCount===911&&catalog.sourceManifest.tables.length===911&&catalog.sourceManifest.capturePlanTableNames.length===58
  &&new Set(catalog.sourceManifest.tables.map(x=>x.name)).size===911&&new Set(catalog.sourceManifest.capturePlanTableNames).size===58
  &&equal(catalog.sourceAction.identity,generic.commands.find(x=>x.command==='draft.validateCurrent')&&{command:'draft.validateCurrent',unit:generic.commands.find(x=>x.command==='draft.validateCurrent').unit,av:generic.commands.find(x=>x.command==='draft.validateCurrent').av})
  &&catalog.targetAction.identity.commandCode==='purchase.submitRequestDraft'&&catalog.targetAction.identity.unitKey==='UNIT515-b8010562e574f88f23666243'
  &&catalog.targetAction.identity.actionVariantKey==='AV458-87af8b134681142b35dc','exact_named_checker_catalog_and_identity_required');
 must(jointDescriptor.runtimeTrustRootSHA256===sha256(trustedRootPublicKeySpkiBase64)&&policyDescriptor.runtimeTrustRootSHA256===jointDescriptor.runtimeTrustRootSHA256
  &&policyDescriptor.tenantId===jointDescriptor.tenantId&&policyDescriptor.semanticNamespaceId===jointDescriptor.authorSemanticNamespaceId
  &&policyDescriptor.employmentNamespaceId===jointDescriptor.employmentNamespaceId,'same_actual_joint_policy_root_required');
 const submitDescriptor=submit161Registry===null?null:inspectActualLocalPurchaseSubmit161Registry(submit161Registry);
 const submitInitial=submitDescriptor?qualifyActualLocalPurchaseSubmit161RegistryFrame(submit161Registry,submit161Frame):null;
 must(submitDescriptor?submitDescriptor.tenantId===jointDescriptor.tenantId&&submitDescriptor.runtimeTrustRootSHA256===jointDescriptor.runtimeTrustRootSHA256&&submitDescriptor.identityReadViewId===jointDescriptor.identityReadViewId&&submitDescriptor.identityRowsDigest===jointDescriptor.identityRowsDigest:submit161Frame===null,'same_actual_submit161_target_origin_required');
 const targetBinding=submitInitial?{descriptorDigest:hash(submitDescriptor),manifestDigest:submitInitial.observation.manifestDigest,targetCommandRevisionId:submitInitial.observation.command.id,targetSchemaRevisionId:submitInitial.observation.roleAssignments.logicalRequest.schemaRevisionId,targetBusinessSchemaRevisionId:submitInitial.observation.roleAssignments.business.schemaRevisionId}:null;
 const schemaDigests=Object.fromEntries(LOCAL_PURCHASE_NAMED_CHECKER_PROFILE.schemaRoles.map(role=>[role,hash(catalog.checker.schemas[role].schema)]));
 must(closed(catalog.checker.schemas,LOCAL_PURCHASE_NAMED_CHECKER_PROFILE.schemaRoles)&&Object.entries(catalog.checker.schemas).every(([role,s])=>s.schemaDigest===schemaDigests[role]&&typeof s.schema.$id==='string')&&new Set(Object.values(catalog.checker.schemas).map(s=>s.schema.$id)).size===4,'exact_four_original_checker_schemas_required');
 must(closed(e,['configuration','signatureBase64'])&&closed(c,['namespace','namespaceId','tenantId','implementationSHA256','supportImplementationPins','catalogDigest','profileDigest','schemaDigests','manifestDigest','registryBinding','jointDescriptorDigest','policyNamespaceId','validFrom','validUntil','localSimulationOnly','nativeBindingSatisfied','productionExecutionAuthorized',...(submitDescriptor?['targetRegistryBinding']:[])])
  &&c.namespace===NS&&uuid(c.namespaceId)&&c.tenantId===jointDescriptor.tenantId&&digest(expectedImplementationSHA256)&&c.implementationSHA256===expectedImplementationSHA256
  &&closed(c.supportImplementationPins,['genericRegistry','jointFrame','policySource','schemaGuard',...(submitDescriptor?['submitRegistry']:[])])&&Object.values(c.supportImplementationPins).every(digest)
  &&equal(c.supportImplementationPins,expectedSupportImplementationPins)&&c.catalogDigest===catalogDigest&&c.profileDigest===hash(LOCAL_PURCHASE_NAMED_CHECKER_PROFILE)
  &&(!submitDescriptor||equal(c.targetRegistryBinding,targetBinding))&&equal(c.schemaDigests,schemaDigests)&&c.manifestDigest===hash(catalog.sourceManifest)&&equal(c.registryBinding,generic.binding)
  &&c.jointDescriptorDigest===hash(jointDescriptor)&&c.policyNamespaceId===policyDescriptor.namespaceId&&utc6(c.validFrom)&&utc6(c.validUntil)&&c.validFrom<c.validUntil
  &&c.localSimulationOnly===true&&c.nativeBindingSatisfied===false&&c.productionExecutionAuthorized===false,'exact_signed_named_checker_registration_required');
 const key=await crypto.subtle.importKey('spki',base64(trustedRootPublicKeySpkiBase64),{name:'Ed25519'},false,['verify']);
 must(await crypto.subtle.verify('Ed25519',key,base64(e.signatureBase64),new TextEncoder().encode(coreCanonical(c))),'named_checker_registry_signature_invalid');
 const origin=hash({root:trustedRootPublicKeySpkiBase64,tenantId:c.tenantId,namespaceId:c.namespaceId.toLowerCase()});must(!origins.has(origin),'named_checker_registry_origin_already_initialized');
 const used=new Set(),allocate=()=>{const v=allocateId();must(uuid(v)&&!used.has(v.toLowerCase()),'unique_named_checker_registration_required');used.add(v.toLowerCase());return v.toLowerCase();};
 const registryId=allocate(),schemas=Object.fromEntries(LOCAL_PURCHASE_NAMED_CHECKER_PROFILE.schemaRoles.map(role=>[role,freeze({id:allocate(),role,uri:catalog.checker.schemas[role].schema.$id,
  schema:copy(catalog.checker.schemas[role].schema),schemaDigest:schemaDigests[role],originalSource:copy(catalog.checker.schemas[role].source)})]));
 let targetSchema,targetCommand,targetBusinessSchema=null,targetProjection=null;
 if(submitInitial){
  const role=submitInitial.observation.roleAssignments,read=(name)=>submit161Registry.reader.readSchema(submit161Registry.host.collectorCapability,submit161Frame,role[name].schemaRevisionId),L=read('logicalRequest'),B=read('business'),native=submitInitial.observation.command;
  must(native.command_code==='purchase.submitRequestDraft'&&native.request_schema_id===L.id&&native.request_digest===L.schema_digest&&L.schema_document.properties.business.$ref===B.schema_code&&hash(B.schema_document)===hash(catalog.targetAction.B),'actual_submit161_L_B_projection_required');
  targetSchema=freeze({id:L.id,role:'target_logical_request',schema:copy(L.schema_document),schemaDigest:L.schema_digest,originalSource:{kind:'actual_LOCAL264',row:copy(L)}});
  targetBusinessSchema=freeze({id:B.id,role:'target_business_projection',schema:copy(B.schema_document),schemaDigest:B.schema_digest,originalSource:{kind:'actual_LOCAL264',row:copy(B)}});
  targetProjection=freeze({profile:'LOCAL-PURCHASE-SUBMIT161-TARGET-PROJECTION.1',logicalSchemaRevisionId:L.id,logicalSchemaURI:L.schema_code,logicalSchemaDigest:L.schema_digest,businessSchemaRevisionId:B.id,businessSchemaURI:B.schema_code,businessSchemaDigest:B.schema_digest,businessPointer:'/business',logicalBusinessRef:L.schema_document.properties.business.$ref,meaning:'Schema relation only; validation does not create future submit B, key, report ID, intent or approval'});
  targetCommand=freeze({id:native.id,identity:copy(catalog.targetAction.identity),requestSchemaId:L.id,requestSchemaDigest:L.schema_digest,originalSource:copy(catalog.targetAction.selectionChain),kind:'registered_LOCAL_submit161',nativeCommandRow:copy(native),publisherManifestDigest:submitInitial.observation.manifestDigest,projection:targetProjection,nativeBindingSatisfied:false});
 }else{
 targetSchema=freeze({id:allocate(),role:'target_business',schema:copy(catalog.targetAction.B),schemaDigest:hash(catalog.targetAction.B),originalSource:copy(catalog.targetAction.businessPin)});
 targetCommand=freeze({id:allocate(),identity:copy(catalog.targetAction.identity),requestSchemaId:targetSchema.id,requestSchemaDigest:targetSchema.schemaDigest,originalSource:copy(catalog.targetAction.selectionChain),nativeBindingSatisfied:false});

 }
 const sourceCommand=freeze(copy(genericRegistry.command('draft.validateCurrent')));
 const tableSources=catalog.sourceManifest.tables.map(t=>freeze({id:allocate(),name:t.name,pointer:t.pointer,definitionDigest:t.definitionDigest,columns:copy(t.columns),modelSHA256:catalog.model.sha256}));
 const byTable=new Map(tableSources.map(x=>[x.name,x]));
 const queries=catalog.sourceManifest.capturePlanTableNames.map(name=>{const table=byTable.get(name);must(table,'actual_capture_plan_table_source_required');return freeze({id:allocate(),name,tableSourceId:table.id,tableDefinitionDigest:table.definitionDigest,scope:'explicit_qualified_private_collector_only',completeReadProven:false});});
 const registrations=freeze({registryId,checkerCode:catalog.checker.code,schemas,targetSchema,targetCommand,...(submitInitial?{targetBusinessSchema,targetProjection}:{}),sourceCommand,tableSources,queries,
  requiredChecks:copy(catalog.checker.requiredChecks),algorithmIO:copy(catalog.checker.algorithmIO),algorithmRegistered:false,...flags});
 let active=true,epoch=1n;const management=Object.freeze({}),collector=Object.freeze({}),frames=new WeakMap(),events=[{kind:'actual_local_schema_and_source_registrations_created',registryId,schemaCount:4,tableCount:911,queryCount:58}];
 function current(jointFrame){const submitLive=submitDescriptor?qualifyActualLocalPurchaseSubmit161RegistryFrame(submit161Registry,submit161Frame):null;const last=qualifyActualGenericDraftCurrentResourceFrame(jointFrameService,jointFrame);
  const p=assertActualLocalPurchaseGovernancePolicyFrameAt(policySource,policyFrame,last.evaluatedAt,last.observation.authorReadCommonObservationDigest);
  assertGenericDraftAuthorityRegistry(genericRegistry,generic.binding);
  if(submitLive){const currentTarget=assertActualLocalPurchaseSubmit161RegistryFrameAt(submit161Registry,submit161Frame,last.evaluatedAt,last.observation.authorReadCommonObservationDigest);must(hash(currentTarget)===submitLive.observationDigest&&currentTarget.command.id===targetCommand.id&&currentTarget.command.request_schema_id===targetSchema.id&&currentTarget.command.request_digest===targetSchema.schemaDigest,'actual_submit161_target_changed');}
  must(active&&c.validFrom<=last.evaluatedAt&&last.evaluatedAt<c.validUntil,'named_checker_registry_lifecycle_or_window_changed');
  return {last,policy:p,validUntil:[c.validUntil,last.validUntil,p.validUntil,...(submitLive?[submitLive.validUntil]:[])].sort()[0]};}
 const schemaManifest=submitDescriptor?freeze({profile:'LOCAL-PURCHASE-CHECKER-SUBMIT161-MANIFEST.1',sourceManifestDigest:c.manifestDigest,targetRegistryBinding:targetBinding,targetProjection,checkerSchemaDigests:schemaDigests}):null;
 const initial=current(initializationFrame);origins.add(origin);
 const descriptor=freeze({namespace:NS,namespaceId:c.namespaceId,tenantId:c.tenantId,runtimeTrustRootSHA256:jointDescriptor.runtimeTrustRootSHA256,
  registryId,policyNamespaceId:policyDescriptor.namespaceId,jointDescriptorDigest:hash(jointDescriptor),catalogDigest,manifestDigest:schemaManifest?hash(schemaManifest):c.manifestDigest,...(schemaManifest?{schemaManifest,sourceManifestDigest:c.manifestDigest}:{}),
  targetCommandId:targetCommand.id,targetSchemaId:targetSchema.id,...(submitInitial?{targetBusinessSchemaId:targetBusinessSchema.id,targetRegistryNamespaceId:submitDescriptor.namespaceId,targetRegistryBinding:targetBinding,targetProjection}:{}),sourceCommandId:sourceCommand.commandRevisionId,schemaCount:4,tableCount:911,queryCount:58});
 function assertFrame(frame,at,jointDigest){const saved=frames.get(frame);must(saved&&active&&saved.epoch===epoch&&utc6(at)&&saved.observation.evaluatedAt<=at&&at<saved.observation.validUntil
  &&jointDigest===saved.observation.jointObservationDigest,'actual_current_named_checker_registry_frame_required');assertGenericDraftAuthorityRegistry(genericRegistry,generic.binding);
  assertActualLocalPurchaseGovernancePolicyFrameAt(policySource,policyFrame,at,saved.authorCommonDigest);
  if(submitDescriptor)assertActualLocalPurchaseSubmit161RegistryFrameAt(submit161Registry,submit161Frame,at,saved.authorCommonDigest);
  return saved.observation;}
 const service=freeze({host:{managementCapability:management,collectorCapability:collector,
  retire(handle){must(handle===management,'actual_named_checker_manager_required');if(active){active=false;epoch++;events.push({kind:'registry_retired',epoch:String(epoch)});}},
  inspect:()=>freeze({active,epoch:String(epoch),registrations,events:copy(events),initializedAt:initial.last.evaluatedAt,...flags})},reader:{
  capture(handle,jointFrame){must(handle===collector,'actual_named_checker_collector_required');const live=current(jointFrame),frame=Object.freeze({});
   const observation=freeze({...descriptor,epoch:String(epoch),evaluatedAt:live.last.evaluatedAt,validUntil:live.validUntil,jointObservationDigest:live.last.observationDigest,
    registrations,policyObservationDigest:hash(live.policy),...flags});frames.set(frame,{epoch,jointFrame,authorCommonDigest:live.last.observation.authorReadCommonObservationDigest,observation});return freeze({frame,observation,observationDigest:hash(observation)});},
  readOriginal(handle,frame){must(handle===collector&&frames.has(frame),'actual_named_checker_original_required');return freeze({kind:'immutable_historical_registry_observation',observation:frames.get(frame).observation});}
 }});
 services.set(service,{descriptor,assert:assertFrame,qualify(frame){const saved=frames.get(frame);must(saved,'actual_named_checker_registry_frame_required');const live=current(saved.jointFrame);
  const o=assertFrame(frame,live.last.evaluatedAt,live.last.observationDigest);return freeze({observation:o,observationDigest:hash(o),evaluatedAt:live.last.evaluatedAt,validUntil:o.validUntil<live.validUntil?o.validUntil:live.validUntil});}});
 return service;
}

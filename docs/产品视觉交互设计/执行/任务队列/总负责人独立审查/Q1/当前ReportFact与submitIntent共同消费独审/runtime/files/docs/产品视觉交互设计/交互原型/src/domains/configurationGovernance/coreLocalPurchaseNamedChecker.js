import {coreCanonical,coreCopy,coreDigest} from './corePurchaseCodec.js';
import {sha256} from './localDigest.js';
import {isCalendarDate} from '../../shared/calendarTime.js';
import {inspectActualGenericDraftCurrentResourceFrame,qualifyActualGenericDraftCurrentResourceFrame} from './coreGenericDraftCurrentResourceFrame.js';
import {inspectActualGenericDraftPermissionIssuer,assertActualGenericDraftPermissionAt} from './coreGenericDraftPermissionIssuer.js';
import {inspectActualLocalPurchaseNamedCheckerRegistry,qualifyActualLocalPurchaseNamedCheckerRegistryFrame,assertActualLocalPurchaseNamedCheckerRegistryFrameAt} from './coreLocalPurchaseNamedCheckerRegistry.js';
import {inspectActualLocalPurchaseGovernancePolicySource,qualifyActualLocalPurchaseGovernancePolicyFrame,assertActualLocalPurchaseGovernancePolicyFrameAt} from './coreLocalPurchaseGovernancePolicySource.js';
import {inspectActualLocalPurchaseReferenceSource,qualifyActualLocalPurchaseReferenceFrame,assertActualLocalPurchaseReferenceFrameAt} from './coreLocalPurchaseReferenceSource.js';
import {inspectActualLocalPurchaseMaterializationSource,qualifyActualLocalPurchaseMaterializationFrame,assertActualLocalPurchaseMaterializationFrameAt} from './coreLocalPurchaseMaterializationSource.js';
import {inspectActualLocalPurchasePeriodSource,qualifyActualLocalPurchasePeriodFrame,assertActualLocalPurchasePeriodFrameAt} from './coreLocalPurchasePeriodSource.js';
import {inspectActualLocalAuthorityCurrentFrame,qualifyActualLocalAuthorityCurrentFrame} from './coreLocalAuthorityCurrentFrame.js';
import {projectActualGenericOrdinaryRequest} from './coreGenericDraftOrdinaryRequest.js';
import {captureGenericDraftAuthorityRegistry,assertGenericDraftAuthorityRegistry} from './coreGenericDraftAuthorityProfile.js';
import {PURCHASE_CHECKS,purchaseCandidateShapeIssues,purchaseCandidateSetDigest} from './corePurchaseCheckGuards.js';
import {corePurchaseSourceRowDigest,decodeCorePurchaseSourceRow} from './corePurchaseSourceRows.js';
import sourceRowsImported from './corePurchaseSourceRowCatalog.json' with {type:'json'};
import {PURCHASE_NAMED_CHECKER_ALGORITHM_PROFILE,evaluateNamedPurchaseChecker} from './corePurchaseNamedCheckerAlgorithm.js';
const sourceRows=Object.freeze(coreCopy(sourceRowsImported));
const NS='LOCAL-PURCHASE-NAMED-CHECKER.1',services=new WeakMap(),origins=new Set();
const freeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const hash=x=>sha256(coreCanonical(x)),equal=(a,b)=>coreCanonical(a)===coreCanonical(b),must=(v,e)=>{if(!v)throw Error(e);};
const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iu.exec(x)?.[0]===x;
const utc6=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z$/u.exec(x)?.[0]===x&&+x.slice(0,4)>0&&isCalendarDate(x.slice(0,10))&&+x.slice(11,13)<24&&+x.slice(14,16)<60&&+x.slice(17,19)<60;
const closed=(x,k)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join('|')===[...k].sort().join('|');
const flags=freeze({localSimulationOnly:true,nativeBindingSatisfied:false,productionExecutionAuthorized:false,reportProduced:false,approvalAuthorized:false});
export const LOCAL_PURCHASE_NAMED_CHECKER_PROFILE=freeze({namespace:NS,checkerCode:'PURCHASE-REQUEST-DRAFT-CHECK.1',algorithmCode:PURCHASE_NAMED_CHECKER_ALGORITHM_PROFILE.code,
 sourceCommand:'draft.validateCurrent',targetCommand:'purchase.submitRequestDraft',sourceUniverse:'complete_owned_LOCAL_origin_namespace_only',
 currentState:'genuine_joint_permission_policy_reference_registry_and_original_author_sources',missingPeriodOrMaterializationSource:'incomplete_never_inferred_absent',dependencySetGrain:'one_aggregate_checker_and_closed_parameter_tuple_internal_eight_checks_preserved'});
const text={type:'string'},digest={type:'string',pattern:'^[0-9a-f]{64}$'},id={type:'string',format:'uuid'};
export const LOCAL_PURCHASE_CHECKER_DEPENDENCY_SCHEMA=freeze({$schema:'https://json-schema.org/draft/2020-12/schema',$id:'urn:mrpmes:local:purchase-checker-dependencies:1',
 type:'object',additionalProperties:false,required:['namespace','tenantId','draftId','draftRevisionId','contentDigest','actorId','scopeDigest','dependencyDigests'],properties:{namespace:{const:'LOCAL-PURCHASE-CHECKER-DEPENDENCIES.1'},tenantId:id,draftId:id,draftRevisionId:id,contentDigest:digest,actorId:id,scopeDigest:digest,dependencyDigests:{type:'array',items:digest,minItems:1}}});
export function inspectActualLocalPurchaseNamedChecker(service){const s=services.get(service);must(s,'actual_named_purchase_checker_required');return s.descriptor;}
export function qualifyActualLocalPurchaseNamedCheckerInput(service,frame){const s=services.get(service);must(s,'actual_named_purchase_checker_required');return s.qualify(frame);}
export function assertActualLocalPurchaseNamedCheckerInputAt(service,frame,at,jointDigest,authorDigest){const s=services.get(service);must(s,'actual_named_purchase_checker_required');return s.assertAt(frame,at,jointDigest,authorDigest);}
export function prepareActualLocalPurchaseNamedCheckerExecution(service,frame){const s=services.get(service);must(s,'actual_named_purchase_checker_required');return s.prepare(frame);}
export function executeActualLocalPurchaseNamedChecker(service,frame){const s=services.get(service);must(s,'actual_named_purchase_checker_required');return s.run(frame);}
function base64(s){must(typeof s==='string'&&s.length>0,'canonical_base64_required');const b=atob(s);must(btoa(b)===s,'canonical_base64_required');return Uint8Array.from(b,x=>x.charCodeAt(0));}
export async function openLocalPurchaseNamedChecker({signedConfiguration,trustedRootPublicKeySpkiBase64,expectedImplementationSHA256,expectedSupportImplementationPins,
 jointFrameService,checkerRegistry,initializationFrame,permissionIssuer,policySource,referenceSource,authorCommon,genericRegistry,materializationSource=null,periodSource=null,allocateId=()=>crypto.randomUUID()}){
 const jd=inspectActualGenericDraftCurrentResourceFrame(jointFrameService),rd=inspectActualLocalPurchaseNamedCheckerRegistry(checkerRegistry),pd=inspectActualGenericDraftPermissionIssuer(permissionIssuer),gd=inspectActualLocalPurchaseGovernancePolicySource(policySource),bd=inspectActualLocalPurchaseReferenceSource(referenceSource),ad=inspectActualLocalAuthorityCurrentFrame(authorCommon),generic=captureGenericDraftAuthorityRegistry(genericRegistry),e=freeze(coreCopy(signedConfiguration)),c=e.configuration;
 const md=materializationSource===null?null:inspectActualLocalPurchaseMaterializationSource(materializationSource),sd=periodSource===null?null:inspectActualLocalPurchasePeriodSource(periodSource);
 must(!sd||(md&&sd.tenantId===jd.tenantId&&sd.runtimeTrustRootSHA256===jd.runtimeTrustRootSHA256&&sd.coverageRealmId===md.coverageRealmId),'same_actual_period_source_required');
 must(!md||(md.tenantId===jd.tenantId&&md.runtimeTrustRootSHA256===jd.runtimeTrustRootSHA256&&md.writerNamespaceId===jd.writerNamespaceId),'same_actual_materialization_source_required');
 must([rd,pd,gd,bd,ad].every(x=>x.tenantId===jd.tenantId&&x.runtimeTrustRootSHA256===jd.runtimeTrustRootSHA256)&&jd.runtimeTrustRootSHA256===sha256(trustedRootPublicKeySpkiBase64)
  &&rd.policyNamespaceId===gd.namespaceId&&rd.jointDescriptorDigest===hash(jd)&&ad.semanticNamespaceId===jd.authorSemanticNamespaceId&&ad.employmentNamespaceId===jd.employmentNamespaceId,'same_actual_named_checker_sources_required');
 const sourceBinding={jointDescriptorDigest:hash(jd),checkerRegistryNamespaceId:rd.namespaceId,permissionIssuerNamespaceId:pd.issuerNamespaceId,policyNamespaceId:gd.namespaceId,referenceNamespaceId:bd.namespaceId,authorSemanticNamespaceId:ad.semanticNamespaceId,genericRegistryBinding:generic.binding,...(md?{materializationNamespaceId:md.namespaceId}:{}),...(sd?{periodNamespaceId:sd.namespaceId}:{})};
 must(closed(e,['configuration','signatureBase64'])&&closed(c,['namespace','namespaceId','tenantId','implementationSHA256','supportImplementationPins','profileDigest','algorithmProfileDigest','dependencySchemaDigest','sourceBinding','validFrom','validUntil','localSimulationOnly','nativeBindingSatisfied','productionExecutionAuthorized'])
  &&c.namespace===NS&&uuid(c.namespaceId)&&c.tenantId===jd.tenantId&&c.implementationSHA256===expectedImplementationSHA256&&/^[0-9a-f]{64}$/u.test(expectedImplementationSHA256)
  &&closed(c.supportImplementationPins,['algorithm','checkerRegistry','permissionIssuer','jointFrame','policySource','referenceSource','authorCommon','genericRegistry','schemaGuard','sourceRowDecoder',...(md?['materializationSource']:[]),...(sd?['periodSource']:[])])
  &&equal(c.supportImplementationPins,expectedSupportImplementationPins)&&Object.values(c.supportImplementationPins).every(x=>typeof x==='string'&&/^[0-9a-f]{64}$/u.test(x))
  &&c.profileDigest===hash(LOCAL_PURCHASE_NAMED_CHECKER_PROFILE)&&c.algorithmProfileDigest===hash(PURCHASE_NAMED_CHECKER_ALGORITHM_PROFILE)&&c.dependencySchemaDigest===hash(LOCAL_PURCHASE_CHECKER_DEPENDENCY_SCHEMA)
  &&equal(c.sourceBinding,sourceBinding)&&utc6(c.validFrom)&&utc6(c.validUntil)&&c.validFrom<c.validUntil&&c.localSimulationOnly===true&&c.nativeBindingSatisfied===false&&c.productionExecutionAuthorized===false,'exact_signed_named_checker_adoption_required');
 const key=await crypto.subtle.importKey('spki',base64(trustedRootPublicKeySpkiBase64),{name:'Ed25519'},false,['verify']);
 must(await crypto.subtle.verify('Ed25519',key,base64(e.signatureBase64),new TextEncoder().encode(coreCanonical(c))),'named_checker_adoption_signature_invalid');
 const origin=hash({root:trustedRootPublicKeySpkiBase64,tenantId:c.tenantId,namespaceId:c.namespaceId.toLowerCase()});must(!origins.has(origin),'named_checker_origin_already_initialized');origins.add(origin);
 const initialRegistry=qualifyActualLocalPurchaseNamedCheckerRegistryFrame(checkerRegistry,initializationFrame);
 const used=new Set(),allocate=()=>{const v=allocateId();must(uuid(v)&&!used.has(v.toLowerCase()),'unique_named_checker_identity_required');used.add(v.toLowerCase());return v.toLowerCase();};
 const algorithmRevisionId=allocate(),checkerRevisionId=allocate(),dependencySchemaId=allocate();
 const collector=Object.freeze({}),manager=Object.freeze({}),frames=new WeakMap();let active=true,epoch=1n,algorithmExecutions=0;const dependencySubjects=new Map();
 const checkerFields={id:checkerRevisionId,checkerCode:LOCAL_PURCHASE_NAMED_CHECKER_PROFILE.checkerCode,commandRevisionId:rd.targetCommandId,algorithmRevisionId,
  parameterSchemaId:initialRegistry.observation.registrations.schemas.parameters.id,captureSchemaId:initialRegistry.observation.registrations.schemas.capture.id,resultSchemaId:initialRegistry.observation.registrations.schemas.result.id,comparisonSchemaId:initialRegistry.observation.registrations.schemas.comparison.id,
  sourceManifestDigest:rd.manifestDigest,internalChecks:[...PURCHASE_CHECKS],dependencySetGrain:'one_aggregate_checker_and_closed_parameter_tuple'};
 const checkerDefinition=freeze({...checkerFields,contentDigest:hash(checkerFields)});
 const registration=freeze({checkerDefinition,checkerRevisionId,checkerCode:LOCAL_PURCHASE_NAMED_CHECKER_PROFILE.checkerCode,algorithm:{id:algorithmRevisionId,code:PURCHASE_NAMED_CHECKER_ALGORITHM_PROFILE.code,implementationSHA256:c.supportImplementationPins.algorithm,profile:PURCHASE_NAMED_CHECKER_ALGORITHM_PROFILE,inputSchemaRevisionId:initialRegistry.observation.registrations.schemas.capture.id,outputSchemaRevisionId:initialRegistry.observation.registrations.schemas.result.id,parameterSchemaRevisionId:initialRegistry.observation.registrations.schemas.parameters.id,comparisonSchemaRevisionId:initialRegistry.observation.registrations.schemas.comparison.id},dependencySchema:{id:dependencySchemaId,schema:LOCAL_PURCHASE_CHECKER_DEPENDENCY_SCHEMA,digest:c.dependencySchemaDigest},sourceBinding,...flags});
 function privateInput(input){const keys=['jointFrame','registryFrame','permissionOwner','permissionOriginal','policyFrame','referenceFrame','authorFrame','request',...(md?['materializationFrame']:[]),...(sd?['periodFrame']:[])];must(input&&Reflect.ownKeys(input).length===keys.length,'exact_private_checker_inputs_required');const d=Object.getOwnPropertyDescriptors(input);must(keys.every(k=>d[k]?.enumerable&&Object.hasOwn(d[k],'value')),'private_checker_input_accessors_forbidden');return freeze({...Object.fromEntries(keys.map(k=>[k,d[k].value])),request:coreCopy(d.request.value)});}
 function current(input){
  const projection=projectActualGenericOrdinaryRequest({registry:genericRegistry,commandCode:'draft.validateCurrent',request:input.request});
  const permission=permissionIssuer.client.readCurrent(input.permissionOwner,input.permissionOriginal);
  const registry=qualifyActualLocalPurchaseNamedCheckerRegistryFrame(checkerRegistry,input.registryFrame);
  const references=qualifyActualLocalPurchaseReferenceFrame(referenceSource,input.referenceFrame);
  const policy=qualifyActualLocalPurchaseGovernancePolicyFrame(policySource,input.policyFrame);
  const author=qualifyActualLocalAuthorityCurrentFrame(authorCommon,input.authorFrame);
  const materialization=md?qualifyActualLocalPurchaseMaterializationFrame(materializationSource,input.materializationFrame):null;
  const period=sd?qualifyActualLocalPurchasePeriodFrame(periodSource,input.periodFrame):null;
  // The actual joint source performs the final external observations and then
  // fences both authority realms. Every check below reads private state only.
  const last=qualifyActualGenericDraftCurrentResourceFrame(jointFrameService,input.jointFrame),at=last.evaluatedAt;
  const grant=assertActualGenericDraftPermissionAt(permissionIssuer,input.permissionOwner,permission.original,at,last.observationDigest);
  const r=assertActualLocalPurchaseNamedCheckerRegistryFrameAt(checkerRegistry,input.registryFrame,at,last.observationDigest);
  const ref=assertActualLocalPurchaseReferenceFrameAt(referenceSource,input.referenceFrame,at,last.observation.authorReadCommonObservationDigest);
  const p=assertActualLocalPurchaseGovernancePolicyFrameAt(policySource,input.policyFrame,at,last.observation.authorReadCommonObservationDigest);
  const material=md?assertActualLocalPurchaseMaterializationFrameAt(materializationSource,input.materializationFrame,at,last.observationDigest):null;
  const periodObservation=sd?assertActualLocalPurchasePeriodFrameAt(periodSource,input.periodFrame,at,last.observationDigest):null;
  assertGenericDraftAuthorityRegistry(genericRegistry,generic.binding);
  must(active&&c.validFrom<=at&&at<c.validUntil&&author.observationDigest===last.observation.authorReadCommonObservationDigest
   &&references.observationDigest===hash(ref)&&registry.observationDigest===hash(r)&&policy.observationDigest===hash(p),'named_checker_sources_changed_before_capture');
  const resource=last.observation.resourceObservation,selected=resource.selected,request=projection.B.payload,policies=Object.fromEntries(p.policies.map(x=>[x.role,{...x,body:JSON.parse(x.bodyBytes)}]));
  must(grant.body.commandCode==='draft.validateCurrent'&&grant.body.logicalRequestDigest===projection.logicalRequestDigest&&grant.body.nativeRequestDigest===projection.nativeRequestDigest
   &&grant.body.resourceObservationDigest===last.observation.resourceObservationDigest&&request.targetCommandRevisionId===r.registrations.targetCommand.id
   &&request.validationPolicyRevisionId===policies.validation_policy.revision.id&&ref.logicalRequestDigest===hash(selected.currentRevisionLogicalRequest),'actual_checker_request_policy_target_and_resource_required');
  must(!material||(materialization.observationDigest===hash(material)&&material.namespaceId===md.namespaceId&&material.tenantId===c.tenantId&&material.writerNamespaceId===jd.writerNamespaceId&&material.draftId===selected.head.id&&material.observedDraftRevisionId===selected.revision.id&&material.draftVersion===selected.head.version&&material.logicalRequestDigest===projection.logicalRequestDigest&&material.jointObservationDigest===last.observationDigest),'same_actual_materialization_query_scope_required');
  must(!periodObservation||(period.observationDigest===hash(periodObservation)&&periodObservation.namespaceId===sd.namespaceId&&periodObservation.tenantId===c.tenantId&&periodObservation.legalEntityId===selected.revision.legal_entity_id&&periodObservation.actorId===grant.body.actorId&&periodObservation.draftId===selected.head.id&&periodObservation.draftRevisionId===selected.revision.id&&periodObservation.draftVersion===selected.head.version&&periodObservation.targetCommandRevisionId===r.registrations.targetCommand.id&&periodObservation.logicalRequestDigest===projection.logicalRequestDigest&&periodObservation.eventDate===projection.B.businessDate&&periodObservation.jointObservationDigest===last.observationDigest),'same_actual_period_plan_scope_required');
  const roleRows=author.observation.sets.policies.filter(x=>x.sourceName==='role_registry').map(x=>JSON.parse(x.rowBytes));must(roleRows.length===1,'actual_original_author_registry_required');
  const sourceCommand=roleRows[0].commands.find(x=>x.commandRevisionId===selected.revision.command_revision_id);must(sourceCommand,'actual_immutable_revision_source_command_required');
  return {at,last,resource,registry:r.registrations,permission:grant.body,actualPermissionOriginal:grant.original,references:ref,policies,sourceCommand,materialization:material,period:periodObservation,validUntil:[c.validUntil,last.validUntil,permission.body.validUntil,registry.validUntil,references.validUntil,policy.validUntil,...(materialization?[materialization.validUntil]:[]),...(period?[period.validUntil]:[])].sort()[0]};
 }
 function build(live){
  const s=live.resource.selected,revision=s.revision,p={draftId:s.head.id,draftRevisionId:revision.id,targetCommandRevisionId:live.registry.targetCommand.id,tenantId:c.tenantId,siteId:revision.payload.site.id,legalEntityId:revision.legal_entity_id};
  const scope={tenantId:c.tenantId,siteId:p.siteId,legalEntityId:p.legalEntityId,actorId:live.permission.actorId,purposeCode:'purchase.draft.governance.LOCAL.1'};
  const dependency={namespace:'LOCAL-PURCHASE-CHECKER-DEPENDENCIES.1',tenantId:c.tenantId,draftId:s.head.id,draftRevisionId:revision.id,contentDigest:revision.content_digest,actorId:live.permission.actorId,scopeDigest:coreDigest('scope',scope),dependencyDigests:[
   live.references.sourceDigest,hash(live.references.references),hash(live.registry),...(live.materialization?[hash(live.materialization)]:[]),...(live.period?[hash(live.period)]:[]),...Object.values(live.policies).map(x=>hash({original:x.original,control:x.control,revision:x.revision})),
   hash({assignmentId:live.permission.assignmentId,assignmentRevisionId:live.permission.assignmentRevisionId,roleRevisionId:live.permission.roleRevisionId,ruleId:live.permission.ruleId,permissionDigest:live.permission.permissionDigest,fieldPolicyDigest:live.permission.fieldPolicyDigest,scopeBindingDigests:live.permission.scopeBindingDigests})]};
  const dependencyDigest=hash(dependency),dependencyKey=coreCanonical([c.tenantId,s.head.id,live.permission.actorId]);let subject=dependencySubjects.get(dependencyKey);if(!subject){subject={id:allocate(),epoch:0n,digest:null};dependencySubjects.set(dependencyKey,subject);}if(subject.digest!==dependencyDigest){subject.digest=dependencyDigest;subject.epoch++;}
  const member={subjectId:subject.id,sourceSchemaId:dependencySchemaId,versionMode:'mutable',observedVersion:String(subject.epoch),observedDigest:dependencyDigest,observedAt:live.at};
  const rows=[['domain_draft',s.head],['domain_draft_revision',s.revision],...s.lines.map(x=>['domain_draft_line',x]),...s.references.map(x=>['domain_draft_reference',x])].map(([table,row])=>({table,modelPointer:sourceRows.tables[table].pointer,canonicalRowBytes:coreCanonical(row),rowDigest:corePurchaseSourceRowDigest(table,row)}));
  must(rows.every(row=>decodeCorePurchaseSourceRow(row).decoded),'actual_owned_draft_rows_must_decode');
  const missing={governing_policy_authority_period:live.period?.completeness==='complete'?null:live.period?live.period.reasonCodes:['qualified_event_date_period_requirements_not_bound'],prior_materialization_claim:live.materialization?.completeness==='complete'?null:live.materialization?live.materialization.reasonCodes:['qualified_current_materialization_claim_source_not_bound']};
  const sourceSets=PURCHASE_CHECKS.map(checkCode=>{const set={checkCode,parameters:p,completeness:missing[checkCode]?'incomplete':'complete',notApplicablePolicyRevisionId:null,emptyEvidence:missing[checkCode]?'read_incomplete':'not_empty',rows,members:[member],capturedAt:live.at,reasonCodes:missing[checkCode]||[]};return {...set,setDigest:purchaseCandidateSetDigest(set)};});
  const pin=(id,digest)=>({id,digest}),shared={checkerRevisionId,algorithmRevisionId,parameters:p,sourceCommandRevision:pin(revision.command_revision_id,hash(live.sourceCommand)),sourceSchemaRevision:pin(revision.schema_revision_id,s.contentSchemas.body.digest),targetCommandRevision:pin(live.registry.targetCommand.id,hash(live.registry.targetCommand)),targetSchemaRevision:pin(live.registry.targetSchema.id,live.registry.targetSchema.schemaDigest),validationPolicyRevision:pin(live.policies.validation_policy.revision.id,hash(live.policies.validation_policy.revision)),draftPolicyRevision:pin(revision.payload.draftPolicyRevisionId,hash(live.references.facts.find(x=>x.fact.kind==='business_rule_revision'&&x.fact.id===revision.payload.draftPolicyRevisionId).fact)),canonicalBusinessBytes:coreCanonical(s.currentRevisionLogicalRequest.originalBusiness)};
  const capture={...shared,schemaManifestDigest:rd.manifestDigest,canonicalDraftBytes:coreCanonical(revision.payload),context:{actorId:live.permission.actorId,employeeId:live.last.observation.genericCommonObservation.sets.organization.filter(x=>x.sourceName==='identity.user_account').map(x=>JSON.parse(x.rowBytes)).find(x=>x.id===live.permission.actorId).employee_id,purposeCode:scope.purposeCode,tenantId:c.tenantId,siteId:p.siteId,legalEntityId:p.legalEntityId,capturedAt:live.at,authorizationDigest:hash(live.permission)},sourceSets};
  const comparison={...shared,scopeDigest:coreDigest('scope',scope),sourceSetDigests:sourceSets.map(x=>({checkCode:x.checkCode,setDigest:x.setDigest}))};
  must(purchaseCandidateShapeIssues('capture',capture).length===0&&purchaseCandidateShapeIssues('comparison',comparison).length===0,'actual_checker_capture_comparison_shape_required');
  const evidence={resource:live.resource,references:live.references,permission:live.permission,policies:live.policies,registry:live.registry,periodSource:live.period,materializationSource:live.materialization};
  return freeze({capture,comparison,evidence,dependency,dependencyDigest,dependencyKey,dependencyEpoch:String(subject.epoch)});
 }
 const finalRegistry=qualifyActualLocalPurchaseNamedCheckerRegistryFrame(checkerRegistry,initializationFrame);must(initialRegistry.observationDigest===finalRegistry.observationDigest,'named_checker_registry_changed_during_registration');
 const service=freeze({host:{collectorCapability:collector,managementCapability:manager,close(handle){must(handle===manager,'actual_named_checker_manager_required');active=false;epoch++;},inspect:()=>freeze({active,epoch:String(epoch),registration,algorithmExecutions,dependencySubjects:[...dependencySubjects.values()].map(x=>({id:x.id,epoch:String(x.epoch),digest:x.digest})),...flags})},reader:{
  capture(handle,input){must(handle===collector,'actual_private_checker_collector_required');const fixed=privateInput(input),first=current(fixed),prepared=build(first),savedEpoch=epoch,last=current(fixed);
   must(active&&epoch===savedEpoch&&last.last.observationDigest===first.last.observationDigest&&hash(last.references)===hash(first.references)&&hash(last.materialization)===hash(first.materialization)&&hash(last.period)===hash(first.period),'checker_sources_changed_during_capture');
   const stamped=coreCopy(prepared);stamped.capture.context.capturedAt=last.at;for(const set of stamped.capture.sourceSets){set.capturedAt=last.at;for(const member of set.members)member.observedAt=last.at;set.setDigest=purchaseCandidateSetDigest(set);}
   const finalPrepared=freeze(stamped),frame=Object.freeze({});frames.set(frame,{input:fixed,permissionOriginal:last.actualPermissionOriginal,epoch,prepared:finalPrepared,evaluatedAt:last.at,validUntil:last.validUntil});return freeze({frame,capture:finalPrepared.capture,comparison:finalPrepared.comparison,validUntil:last.validUntil,...flags});},
  run(handle,frame){must(handle===collector,'actual_private_checker_runner_required');return run(frame);}

 }});
 function preparedExecution(frame){const saved=frames.get(frame);must(saved,'actual_private_checker_input_required');const live=current(saved.input);must(active&&epoch===saved.epoch&&String(dependencySubjects.get(saved.prepared.dependencyKey)?.epoch)===saved.prepared.dependencyEpoch&&saved.evaluatedAt<=live.at&&live.at<saved.validUntil,'actual_checker_input_no_longer_current');
  return {saved,value:freeze({capture:saved.prepared.capture,comparison:saved.prepared.comparison,requestProjection:projectActualGenericOrdinaryRequest({registry:genericRegistry,commandCode:'draft.validateCurrent',request:saved.input.request}),checkerDefinition,algorithm:registration.algorithm,dependencyDocument:saved.prepared.dependency,dependencySchema:registration.dependencySchema,
   checkerRevisionId,algorithmRevisionId,evaluatedAt:live.at,validUntil:saved.validUntil,...flags})};
 }
 // Pure continuation only after a genuine final same-origin joint observation.
 function assertInputAt(frame,at,jointDigest,authorDigest){const saved=frames.get(frame);must(saved&&active&&saved.epoch===epoch&&String(dependencySubjects.get(saved.prepared.dependencyKey)?.epoch)===saved.prepared.dependencyEpoch&&utc6(at)&&saved.evaluatedAt<=at&&at<saved.validUntil&&c.validFrom<=at&&at<c.validUntil,'actual_current_checker_input_private_fence_required');const input=saved.input;
  assertActualGenericDraftPermissionAt(permissionIssuer,input.permissionOwner,saved.permissionOriginal,at,jointDigest);
  assertActualLocalPurchaseNamedCheckerRegistryFrameAt(checkerRegistry,input.registryFrame,at,jointDigest);
  assertActualLocalPurchaseReferenceFrameAt(referenceSource,input.referenceFrame,at,authorDigest);
  assertActualLocalPurchaseGovernancePolicyFrameAt(policySource,input.policyFrame,at,authorDigest);
  if(md)assertActualLocalPurchaseMaterializationFrameAt(materializationSource,input.materializationFrame,at,jointDigest);
  if(sd)assertActualLocalPurchasePeriodFrameAt(periodSource,input.periodFrame,at,jointDigest);
  assertGenericDraftAuthorityRegistry(genericRegistry,generic.binding);
  return freeze({evaluatedAt:at,validUntil:saved.validUntil,captureDigest:hash(saved.prepared.capture),comparisonDigest:coreDigest('comparison',saved.prepared.comparison),resultDigest:saved.result?hash(saved.result):null});
 }
 function prepareExecution(frame){return preparedExecution(frame).value;}
 function run(frame){const {saved,value}=preparedExecution(frame);if(!saved.result){saved.result=evaluateNamedPurchaseChecker(saved.prepared.capture,saved.prepared.comparison,saved.prepared.evidence);algorithmExecutions++;}
  return freeze({...value,result:saved.result,actualAlgorithmExecuted:true});
 }
 services.set(service,{run,assertAt:assertInputAt,prepare:prepareExecution,descriptor:freeze({namespace:NS,namespaceId:c.namespaceId,tenantId:c.tenantId,runtimeTrustRootSHA256:jd.runtimeTrustRootSHA256,checkerRevisionId,algorithmRevisionId,registration}),qualify(frame){const saved=frames.get(frame);must(saved,'actual_private_checker_input_required');const live=current(saved.input);must(active&&epoch===saved.epoch&&String(dependencySubjects.get(saved.prepared.dependencyKey)?.epoch)===saved.prepared.dependencyEpoch&&saved.evaluatedAt<=live.at&&live.at<saved.validUntil,'actual_checker_input_no_longer_current');return freeze({evaluatedAt:live.at,validUntil:saved.validUntil,captureDigest:hash(saved.prepared.capture),comparisonDigest:coreDigest('comparison',saved.prepared.comparison),resultDigest:saved.result?hash(saved.result):null});}});return service;
}

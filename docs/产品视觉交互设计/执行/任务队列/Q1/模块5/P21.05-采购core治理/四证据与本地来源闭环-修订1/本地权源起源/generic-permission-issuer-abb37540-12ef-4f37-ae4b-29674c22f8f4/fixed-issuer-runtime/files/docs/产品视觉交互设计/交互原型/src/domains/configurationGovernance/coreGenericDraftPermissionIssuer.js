// Independent scoped generic IAM consumer; original purchase author issuer is unchanged.
import {coreCanonical,coreCopy} from './corePurchaseCodec.js';
import {sha256} from './localDigest.js';
import {GENERIC_DRAFT_AUTHORITY_PROFILE as PROFILE,captureGenericDraftAuthorityRegistry,assertGenericDraftAuthorityRegistry} from './coreGenericDraftAuthorityProfile.js';
import {projectActualGenericOrdinaryRequest} from './coreGenericDraftOrdinaryRequest.js';
import {inspectActualGenericDraftCurrentResourceFrame,qualifyActualGenericDraftCurrentResourceFrame} from './coreGenericDraftCurrentResourceFrame.js';
const NS='LOCAL-GENERIC-DRAFT-PERMISSION-ISSUER.1',origins=new Set(),services=new WeakMap();
const freeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const hash=x=>sha256(coreCanonical(x)),equal=(a,b)=>coreCanonical(a)===coreCanonical(b),must=(x,e)=>{if(!x)throw Error(e);};
const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iu.exec(x)?.[0]===x;
const sameUUID=(a,b)=>uuid(a)&&uuid(b)&&a.toLowerCase()===b.toLowerCase();
const closed=(x,k)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join('|')===[...k].sort().join('|');
const flags=freeze({localSimulationOnly:true,enterpriseOwnershipVerified:false,productionExecutionAuthorized:false,nativeBindingSatisfied:false,businessExecutionAuthorized:false,checkerReportAuthorized:false,approvalInstanceBindingQualified:false});
export const GENERIC_DRAFT_PERMISSION_PROFILE=freeze({namespace:NS,purposeCode:PROFILE.purposeCode,inceptionProfile:PROFILE.profile,
 commands:PROFILE.commands,decision:'allow_local_generic_draft_scope',ordinaryNativeBranch:0,resourceKind:'purchase_request',
 commandFieldsByEntry:Object.fromEntries(PROFILE.commands.map(({command})=>[command,command==='draft.validateCurrent'
 ?['/businessDate','/reason','/payload/draft','/payload/draftRevisionId','/payload/targetCommandRevisionId','/payload/validationPolicyRevisionId']
 :['/businessDate','/reason','/payload']]))});
const str={type:'string'},id={type:'string',format:'uuid'},digest={type:'string',pattern:'^[0-9a-f]{64}$'};
const props={namespace:{const:NS},profileDigest:digest,registryId:id,issuerId:id,schemaRevisionId:id,ownerId:id,ownerEpoch:{type:'string',pattern:'^[1-9][0-9]*$'},
 tenantId:id,actorId:id,issuedAt:{type:'string',format:'date-time'},validUntil:{type:'string',format:'date-time'},decision:{const:'allow_local_generic_draft_scope'},
 commandCode:{enum:PROFILE.commands.map(x=>x.command)},commandRevisionId:id,nativeRequestDigest:digest,logicalRequestDigest:digest,jointObservationDigest:digest,
 genericCommonObservationDigest:digest,resourceObservationDigest:digest,writerNamespaceId:id,draftId:id,draftRevisionId:id,draftVersion:{type:'string',pattern:'^[1-9][0-9]*$'},
 contentDigest:digest,resourceObservedBy:id,assignmentId:id,assignmentRevisionId:id,roleRevisionId:id,ruleId:id,policySupportId:id,permissionId:id,permissionDigest:digest,
 fieldPolicyDigest:digest,scopeBindingDigests:{type:'array',minItems:3,maxItems:3,items:digest},...Object.fromEntries(Object.entries(flags).map(([k,v])=>[k,{const:v}]))};
export const GENERIC_DRAFT_PERMISSION_SCHEMA=freeze({$schema:'https://json-schema.org/draft/2020-12/schema',$id:'urn:mrpmes:local:generic-draft-scoped-permission:1',type:'object',additionalProperties:false,properties:props,required:Object.keys(props)});
export function inspectActualGenericDraftPermissionIssuer(service){const s=services.get(service);must(s,'actual_generic_permission_issuer_required');return s.descriptor;}
export function assertActualGenericDraftPermissionAt(service,owner,ref,at,jointDigest){const s=services.get(service);must(s,'actual_generic_permission_issuer_required');return s.assert(owner,ref,at,jointDigest);}
function base64(s){must(typeof s==='string'&&s.length>0,'canonical_base64_required');const raw=atob(s);must(btoa(raw)===s,'canonical_base64_required');return Uint8Array.from(raw,x=>x.charCodeAt(0));}
export async function openGenericDraftPermissionIssuer({signedConfiguration,trustedRootPublicKeySpkiBase64,expectedImplementationSHA256,expectedSupportImplementationPins,jointFrameService,roleRegistry,allocateId=()=>crypto.randomUUID()}){
 const descriptor=inspectActualGenericDraftCurrentResourceFrame(jointFrameService),registryCapture=captureGenericDraftAuthorityRegistry(roleRegistry),envelope=freeze(coreCopy(signedConfiguration)),c=envelope.configuration;
 must(descriptor.runtimeTrustRootSHA256===sha256(trustedRootPublicKeySpkiBase64),'same_joint_source_trusted_root_required');
 must(closed(envelope,['configuration','signatureBase64'])&&closed(c,['namespace','issuerNamespaceId','tenantId','jointDescriptorDigest','registryBinding','implementationSHA256','supportImplementationPins','profileDigest','schemaDigest','localSimulationOnly','enterpriseOwnershipVerified','productionExecutionAuthorized'])
 &&c.namespace===NS&&uuid(c.issuerNamespaceId)&&c.tenantId===descriptor.tenantId&&c.jointDescriptorDigest===hash(descriptor)&&equal(c.registryBinding,registryCapture.binding)
 &&/^[0-9a-f]{64}$/u.test(expectedImplementationSHA256)&&c.implementationSHA256===expectedImplementationSHA256
 &&equal(c.supportImplementationPins,expectedSupportImplementationPins)&&c.profileDigest===hash(GENERIC_DRAFT_PERMISSION_PROFILE)&&c.schemaDigest===hash(GENERIC_DRAFT_PERMISSION_SCHEMA)
 &&c.localSimulationOnly===true&&c.enterpriseOwnershipVerified===false&&c.productionExecutionAuthorized===false,'exact_signed_generic_permission_adoption_required');
 must(closed(c.supportImplementationPins,['jointFrame','commonFrame','semanticSource','targetMaterials','genesisRoute','permissionSource','employmentSource','purchaseWriter','roleRegistry','authorityProfile','ordinaryProjector'])
 &&Object.values(c.supportImplementationPins).every(x=>typeof x==='string'&&/^[0-9a-f]{64}$/u.test(x)),'complete_generic_permission_support_pins_required');
 const key=await crypto.subtle.importKey('spki',base64(trustedRootPublicKeySpkiBase64),{name:'Ed25519'},false,['verify']);
 must(await crypto.subtle.verify('Ed25519',key,base64(envelope.signatureBase64),new TextEncoder().encode(coreCanonical(c))),'generic_permission_adoption_signature_invalid');
 const origin=hash({root:trustedRootPublicKeySpkiBase64,tenantId:c.tenantId,issuerNamespaceId:c.issuerNamespaceId.toLowerCase()});must(!origins.has(origin),'generic_permission_origin_already_initialized');origins.add(origin);
 const used=new Set(),allocate=()=>{const v=allocateId();must(uuid(v)&&!used.has(v.toLowerCase()),'unique_generic_issuer_identity_required');used.add(v.toLowerCase());return v.toLowerCase();};
 const registryId=allocate(),issuerId=allocate(),schemaRevisionId=allocate(),owners=new WeakMap(),originals=new Map(),originalRefs=new WeakMap(),events=[{kind:'schema_registered',registryId,schemaRevisionId,schema:GENERIC_DRAFT_PERMISSION_SCHEMA},{kind:'named_issuer_adopted',issuerId,profileDigest:c.profileDigest,adoptionDigest:hash(envelope)}];let active=true;
  function evaluate(observation, projection, resource) {
    const logical = projection.L, identity = projection.identity;
    must(equal(identity, observation.parameters.entry) && observation.parameters.purposeCode === PROFILE.purposeCode
      && observation.tenantId === c.tenantId && observation.sourceUniverse === 'complete_owned_LOCAL_origin_namespace_only',
    'exact_generic_governance_request_and_source_required');
    const payload = logical.business.payload, head = resource.selected.head, revision = resource.selected.revision;
    if (identity.command === 'draft.reviewApproval') {
      must(sameUUID(payload.draftId, head.id) && payload.contentDigest === revision.content_digest, 'actual_current_review_draft_resource_required');
    } else {
      must(sameUUID(payload.draft.id, head.id) && payload.draft.expectedVersion === head.version, 'actual_current_draft_id_and_CAS_required');
      if (identity.command === 'draft.validateCurrent') must(sameUUID(payload.draftRevisionId, revision.id), 'actual_current_draft_revision_required');
      else must(payload.draftType === 'purchase.request', 'actual_purchase_draft_type_required');
      if (identity.command === 'draft.submitForApproval') must(payload.contentDigest === revision.content_digest
        && payload.intendedCommand === 'purchase.submitRequestDraft', 'actual_purchase_submit_resource_required');
    }
    const records = new Map(), scopeBindings = [], externals = new Map();
    for (const rows of Object.values(observation.sets)) for (const row of rows) {
      const value = JSON.parse(row.rowBytes); must(hash(value) === row.rowDigest, 'source_row_integrity_required');
      if (row.sourceName === 'target.scope_binding') scopeBindings.push(value);
      else if (row.sourceName === 'external.document') externals.set(value.revisionId, value);
      else if (value.carrierKind) {
        must(value.tenantId === c.tenantId && (!records.has(value.id) || equal(records.get(value.id), value)), 'same_tenant_unique_record_required'); records.set(value.id, value);
      }
    }
    const of = kind => [...records.values()].filter(r => r.carrierKind === kind);
    const get = (id, kind) => { const r = records.get(id); must(r?.carrierKind === kind, 'actual_' + kind + '_parent_required'); return r; };
    const one = values => { must(values.length === 1, 'one_actual_current_parent_required'); return values[0]; };
    const body = reference => { const r = get(reference.id, 'document'); must(hash(r) === reference.digest, 'exact_local_body_reference_required'); return JSON.parse(r.body.bytes); };
    const bindingFor = (kind, digest) => one(scopeBindings.filter(b => b.targetKind === kind && b.targetBodyDigest === digest));
    const context = observation.actorContext, at = observation.evaluatedAt;
    must(sameUUID(revision.payload.site.id, context.siteId) && sameUUID(revision.legal_entity_id, context.legalEntityId), 'resource_must_match_current_actor_frame');
    for (const set of ['denies', 'delegations', 'emergency_grants', 'object_acls']) must(observation.sets[set].length === 0, 'local_origin_auxiliary_effect_requires_new_consumer');
    const assignment = one(of('assignment').filter(a => a.body.userId === context.actorId));
    const ac = get(assignment.body.controlId, 'control'), ar = get(ac.body.currentRevisionId, 'assignment_revision');
    const role = one(of('role_revision').filter(r => r.body.roleId === ar.body.roleId));
    const rc = get(role.body.controlId, 'control');
    for (const [control, revision, owner, kind] of [[ac, ar, assignment.id, 'assignment'], [rc, role, role.body.roleId, 'role']]) {
      must(control.body.state === 'active' && control.body.ownerId === owner && control.body.ownerKind === kind
        && control.body.currentRevisionId === revision.id, 'actual_active_current_control_required');
      const event = get(control.body.currentEventId, 'event');
      must(event.body.controlId === control.id && event.body.newRevisionId === revision.id && event.body.toState === 'active'
        && event.body.eventNo === control.version && event.body.approvalId === revision.body.approvalId && event.body.bindingId === revision.body.bindingId,
      'actual_current_authority_event_required');
      const approval = get(revision.body.approvalId, 'approval'), binding = get(revision.body.bindingId, 'binding');
      must(approval.body.state === 'approved' && approval.body.targetId === owner && approval.body.draftRevisionId === revision.body.draftRevisionId
        && binding.body.state === 'active' && binding.body.approvalId === approval.id && binding.body.draftRevisionId === revision.body.draftRevisionId
        && binding.body.startsAt <= at && at < binding.body.expiresAt, 'actual_approved_current_binding_required');
      const steps = approval.body.stepIds.map(id => get(id, 'step'));
      must(steps.length === 2 && new Set(steps.map(s => s.body.principalId)).size === 2
        && steps.every((s, i) => s.body.approvalId === approval.id && s.body.decision === 'approved' && s.body.stepNo === i + 1), 'two_actual_ordered_owner_steps_required');
    }
    must(ar.body.assignmentId === assignment.id && ar.body.userId === context.actorId && ar.body.roleId === assignment.body.roleId
      && ar.body.validFrom <= at && at < ar.body.validUntil, 'current_assignment_parent_and_window_required');
    const rule = one(role.body.ruleIds.map(id => get(id, 'role_rule')).filter(r => equal({ command: r.body.requestRole.command,
      unit: r.body.requestRole.unit, av: r.body.requestRole.av }, identity)));
    must(rule.body.roleRevisionId === role.id && rule.body.roleId === role.body.roleId && rule.body.effect === 'allow'
      && rule.body.requestRole.lifecycle === 'active' && rule.body.requestRole.action === identity.command
      && equal(rule.body.requestRole, registryCapture.commands.find(x => x.command === identity.command))
      && roleRegistry.inspectOriginalRole(identity.command, 'logicalRequest', logical).status === 'shape_valid', 'exact_registered_generic_allow_rule_required');
    const support = get(rule.body.policySupportId, 'policy_support'), policy = body(support.body.bodyRef), roleBody = body(role.body.bodyRef);
    must(hash(policy) === support.body.bodyDigest && hash(roleBody) === role.body.bodyDigest && policy.schemaVersion === 'access-policy-body.2'
      && policy.resourceKind === 'purchase_request' && policy.purposeCode === PROFILE.purposeCode
      && policy.validFrom <= at && (policy.validUntil === null || at < policy.validUntil)
      && (policy.subjectRoleId === null || policy.subjectRoleId === role.body.roleId), 'actual_local_policy_support_required');
    const policyEntry = one(policy.entries.filter(e => e.kind === 'command' && e.code === identity.command && e.version === PROFILE.entryVersion));
    const bodyRule = one(roleBody.rules.filter(r => r.ruleKey === rule.body.ruleKey));
    must(equal(bodyRule.entry, policyEntry) && equal(bodyRule.scope, rule.body.scope) && bodyRule.effect === rule.body.effect
      && bodyRule.grantable === rule.body.grantable && bodyRule.policy.kind === 'created_in_genesis_plan'
      && bodyRule.policy.policyClientKey === support.body.clientKey, 'selected_original_role_policy_entry_required');
    const requestDocument = externals.get(policyEntry.requestSchema.revisionId);
    must(requestDocument && requestDocument.sha256 === policyEntry.requestSchema.sha256
      && requestDocument.schemaRevisionId === policyEntry.requestSchema.schemaRevisionId && sha256(requestDocument.bytes) === requestDocument.sha256
      && requestDocument.lifecycle === 'active' && requestDocument.validFrom <= at && at < requestDocument.validUntil
      && equal(JSON.parse(requestDocument.bytes), rule.body.requestRole)
      && sha256(rule.body.requestRole.schemaDocumentBytes) === rule.body.requestRole.schemaDigest,
    'actual_selected_request_schema_descriptor_required');
    const fieldDocument = externals.get(policyEntry.fieldPolicy.revisionId);
    must(fieldDocument && fieldDocument.sha256 === policyEntry.fieldPolicy.sha256 && fieldDocument.schemaRevisionId === policyEntry.fieldPolicy.schemaRevisionId
      && sha256(fieldDocument.bytes) === fieldDocument.sha256 && fieldDocument.lifecycle === 'active'
      && fieldDocument.validFrom <= at && at < fieldDocument.validUntil, 'actual_current_field_policy_original_required');
    const fieldEnvelope = JSON.parse(fieldDocument.bytes), fieldPolicy = JSON.parse(fieldEnvelope.payloadBytes);
    must(fieldEnvelope.schemaVersion === 'LOCAL-GENERIC-DRAFT-ORIGIN-EVIDENCE.1'
      && fieldEnvelope.namespace === 'LOCAL-GENERIC-DRAFT-ORIGIN-EVIDENCE.1' && fieldEnvelope.profile === PROFILE.profile
      && fieldEnvelope.kind === 'contentPolicy' && fieldEnvelope.tenantId === c.tenantId
      && sha256(fieldEnvelope.payloadBytes) === fieldEnvelope.payloadSHA256
      && fieldPolicy.purposeCode === PROFILE.purposeCode && fieldPolicy.resourceKind === 'purchase_request'
      && fieldPolicy.entryVersion === PROFILE.entryVersion && fieldPolicy.permittedEntries.some(e => equal(e, identity))
      && fieldPolicy.requestRoleDescriptors.some(d => equal(d, rule.body.requestRole))
      && equal(fieldPolicy.commandFieldsByEntry[identity.command], GENERIC_DRAFT_PERMISSION_PROFILE.commandFieldsByEntry[identity.command])
      && fieldPolicy.ordinaryBusinessCommitAuthorized === false && fieldPolicy.checkerExecutionAlreadyQualified === false
      && fieldPolicy.reportProductionAlreadyQualified === false, 'actual_explicit_generic_field_purpose_profile_required');
    const permission = get(rule.body.permissionRef.id, 'local_permission');
    must(equal(rule.body.permissionRef, { namespace: permission.namespace, carrierKind: permission.carrierKind, id: permission.id,
      version: permission.version, digest: hash(permission) }) && permission.namespace === 'LOCAL-GENERIC-DRAFT-AUTHORITY-TARGET-INPUTS.1'
      && permission.tenantId === c.tenantId && permission.entryCode === identity.command && permission.entryVersion === PROFILE.entryVersion
      && permission.version === '1' && equal(permission.requestRoleRef, policyEntry.requestSchema)
      && equal(permission.capabilities, ['govern', 'read']) && permission.purposeCode === PROFILE.purposeCode
      && permission.localSimulationOnly === true && permission.enterpriseOwnershipVerified === false
      && permission.productionExecutionAuthorized === false && permission.nativeBindingSatisfied === false,
    'actual_bound_permission_original_required');
    const rb = bindingFor('role', role.body.bodyDigest), pb = bindingFor('policy_support', support.body.bodyDigest);
    const ab = one(scopeBindings.filter(b => b.targetKind === 'assignment' && b.targetKey === one(of('document').map(d => JSON.parse(d.body.bytes))
      .filter(d => d.userId === context.actorId && d.roleClientKey && hash(d.scope) === hash(ar.body.scope))).clientKey));
    const account = one(observation.sets.organization.filter(r => r.sourceName === 'identity.user_account').map(r => JSON.parse(r.rowBytes)).filter(a => a.id === context.actorId));
    function scopeWithin(scope) {
      must(scope.schemaVersion === 'authority-scope.1' && scope.resourceKind === 'purchase_request' && scope.purposeCode === PROFILE.purposeCode
        && scope.matchMode === 'and_dimensions_or_values' && Array.isArray(scope.selectors) && scope.selectors.length > 0
        && scope.selectors.every(s => ['site', 'department', 'employee'].includes(s.kind)), 'supported_original_scope_required');
      return ['site', 'department', 'employee'].every(kind => !scope.selectors.some(s => s.kind === kind)
        || scope.selectors.some(s => s.kind === kind && s.id === ({ site: context.siteId, department: context.departmentId, employee: account.employee_id })[kind]));
    }
    must([rule.body.scope, ar.body.scope, policy.scope].every(scopeWithin), 'all_original_scopes_must_include_actor_context');
    must(equal(fieldPolicy.allowedScope.governanceEntries, PROFILE.commands)
      && equal(fieldPolicy.allowedScope.governanceCapabilities, ['govern', 'read'])
      && fieldPolicy.allowedScope.tenantId === c.tenantId && fieldPolicy.allowedScope.validFrom <= at && at < fieldPolicy.allowedScope.validUntil
      && [['siteIds','siteId'],['departmentIds','departmentId'],['positionIds','positionId'],['legalEntityIds','legalEntityId'],['principalIds','actorId']]
        .every(([ids,key]) => fieldPolicy.allowedScope[ids].includes(context[key])), 'field_policy_scope_must_include_actual_actor');
    const ruleCaps = one(rb.assessment.perRuleCaps.filter(r => r.ruleKey === rule.body.ruleKey));
    must(ruleCaps.originalScopeDigest === hash(rule.body.scope), 'selected_rule_scope_cap_required');
    for (const b of [rb, ab, pb]) {
      const a = b.assessment, cap = a.effectiveCaps;
      must(hash(a) === b.scopeAssessmentDigest && a.tenantId === c.tenantId && a.identityRowsDigest === observation.identityRowsDigest
        && cap.validFrom <= at && at < cap.validUntil && cap.governanceCapabilities.includes('govern') && cap.governanceCapabilities.includes('read')
        && cap.governanceEntries.some(e => equal(e, identity)), 'actual_scope_binding_and_entry_required');
      const selected = b === rb ? ruleCaps : cap;
      must([['siteIds', 'siteId'], ['departmentIds', 'departmentId'], ['positionIds', 'positionId'], ['legalEntityIds', 'legalEntityId'], ['principalIds', 'actorId']]
        .every(([ids, key]) => selected[ids].includes(context[key])), 'selected_rule_and_all_route_caps_must_intersect');
    }
    return freeze({ assignmentId: assignment.id, assignmentRevisionId: ar.id, roleRevisionId: role.id, ruleId: rule.id,
      policySupportId: support.id, permissionId: permission.id, permissionDigest: hash(permission), fieldPolicyDigest: hash(fieldPolicy), scopeBindingDigests: [rb, ab, pb].map(b => b.scopeAssessmentDigest) });
  }

 function owner(token){const o=owners.get(token);must(active&&o?.active,'actual_active_generic_permission_owner_required');return o;}
 function stateAssert(token,reference,at,jointDigest){const o=owner(token),d=originalRefs.get(reference);must(d&&d.owner===token&&d.epoch===o.epoch
 &&typeof at==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z$/u.exec(at)?.[0]===at&&d.body.issuedAt<=at&&at<d.body.validUntil&&jointDigest===d.body.jointObservationDigest,'exact_current_generic_permission_original_required');
 assertGenericDraftAuthorityRegistry(roleRegistry,registryCapture.binding);return freeze({original:d.original,body:d.body,bodyBytes:d.bytes,evaluatedAt:at});}
 const service=freeze({client:{
 issue(token,jointFrame,{commandCode,request}){const o=owner(token),projection=projectActualGenericOrdinaryRequest({registry:roleRegistry,commandCode,request}),first=qualifyActualGenericDraftCurrentResourceFrame(jointFrameService,jointFrame);
 must(o.actorId===first.observation.actorContext.actorId,'same_generic_permission_owner_actor_required');
 const facts=evaluate(first.observation.genericCommonObservation,projection,first.observation.resourceObservation),documentId=allocate(),epoch=o.epoch;
 const final=qualifyActualGenericDraftCurrentResourceFrame(jointFrameService,jointFrame);
 must(active&&o.active&&o.epoch===epoch&&first.observationDigest===final.observationDigest,'generic_permission_owner_or_sources_changed_before_issue');
 assertGenericDraftAuthorityRegistry(roleRegistry,registryCapture.binding);
 const r=final.observation.resourceObservation,body=freeze({namespace:NS,profileDigest:c.profileDigest,registryId,issuerId,schemaRevisionId,ownerId:o.id,ownerEpoch:String(epoch),tenantId:c.tenantId,actorId:o.actorId,
 issuedAt:final.evaluatedAt,validUntil:final.validUntil,decision:'allow_local_generic_draft_scope',commandCode,commandRevisionId:projection.commandRevisionId,nativeRequestDigest:projection.nativeRequestDigest,logicalRequestDigest:projection.logicalRequestDigest,jointObservationDigest:final.observationDigest,
 genericCommonObservationDigest:final.observation.genericCommonObservationDigest,resourceObservationDigest:final.observation.resourceObservationDigest,writerNamespaceId:r.writerNamespaceId,draftId:r.selected.head.id,draftRevisionId:r.selected.revision.id,draftVersion:r.selected.head.version,contentDigest:r.selected.revision.content_digest,resourceObservedBy:r.actorId,...facts,...flags});
 const bytes=coreCanonical(body),original=freeze({id:documentId,contentSchemaRevisionId:schemaRevisionId,contentDigest:sha256(bytes)});const saved={original,body,bytes,owner:token,epoch,jointFrame};originals.set(documentId,saved);originalRefs.set(original,saved);events.push({kind:'scoped_generic_permission_original_issued',original,ownerId:o.id,issuedAt:body.issuedAt});return freeze({status:'issued',decision:body.decision,original,validUntil:body.validUntil,...flags});},
 readCurrent(token,reference){const o=owner(token),ref=freeze(coreCopy(reference)),d=originals.get(ref.id);must(d&&d.owner===token&&d.epoch===o.epoch&&equal(ref,d.original),'exact_owned_generic_permission_original_required');const final=qualifyActualGenericDraftCurrentResourceFrame(jointFrameService,d.jointFrame);return stateAssert(token,d.original,final.evaluatedAt,final.observationDigest);}
 },host:{registryId,issuerId,schemaRevisionId,adoption:envelope,
 openOwner(actorId){must(active&&uuid(actorId),'actual_generic_permission_actor_required');const token=Object.freeze({}),id=allocate();must(active,'generic_issuer_revoked_during_owner_allocation');owners.set(token,{id,actorId,epoch:1n,active:true});return token;},
 closeOwner(token){const o=owner(token);o.active=false;o.epoch++;},revoke(){active=false;},
 inspectHistoricalOriginals:()=>freeze({kind:'immutable_historical_generic_permission_originals',originals:[...originals.values()].map(d=>({original:d.original,bodyBytes:d.bytes}))}),
 inspect:()=>freeze({registryId,issuerId,schemaRevisionId,active,originalCount:originals.size,events:coreCopy(events),...flags})}});
 services.set(service,{descriptor:freeze({namespace:NS,issuerNamespaceId:c.issuerNamespaceId,tenantId:c.tenantId,runtimeTrustRootSHA256:descriptor.runtimeTrustRootSHA256,schemaRevisionId,schema:GENERIC_DRAFT_PERMISSION_SCHEMA}),assert:stateAssert});return service;
}

import { coreCanonical, coreCopy } from './corePurchaseCodec.js';
import { sha256 } from './localDigest.js';
import { inspectPurchaseRoleSchema } from './corePurchaseRoleRegistry.js';
import { inspectActualLocalAuthorityCurrentFrame, qualifyActualLocalAuthorityCurrentFrame } from './coreLocalAuthorityCurrentFrame.js';

const NS = 'LOCAL-PURCHASE-AUTHORIZATION-ISSUER.1';
const origins = new Set();
const services = new WeakMap();
export function inspectActualLocalPurchaseAuthorizationIssuer(service) {
  const state = services.get(service); if (!state) throw Error('actual_registered_authorization_issuer_required'); return state.descriptor;
}
export function assertActualLocalPurchaseAuthorizationAt(service, owner, original, evaluatedAt, commonObservationDigest) {
  const state = services.get(service); if (!state) throw Error('actual_registered_authorization_issuer_required');
  return state.assert(owner, original, evaluatedAt, commonObservationDigest);
}
const freeze = x => { if (x && typeof x === 'object') { Object.values(x).forEach(freeze); Object.freeze(x); } return x; };
const hash = x => sha256(coreCanonical(x)), equal = (a, b) => coreCanonical(a) === coreCanonical(b);
const must = (x, why) => { if (!x) throw Error(why); };
const closed = (x, keys) => x && typeof x === 'object' && !Array.isArray(x) && Object.keys(x).sort().join('|') === [...keys].sort().join('|');
const uuid = x => typeof x === 'string' && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iu.exec(x)?.[0] === x;
const sameUUID = (a, b) => uuid(a) && uuid(b) && a.toLowerCase() === b.toLowerCase();
const flags = { localSimulationOnly: true, enterpriseOwnershipVerified: false, productionExecutionAuthorized: false, nativeBindingSatisfied: false };
export const LOCAL_PURCHASE_AUTHORIZATION_PROFILE = freeze({
  namespace: NS, sourceUniverse: 'complete_owned_LOCAL_origin_namespace_only', purposeCode: 'purchase.draft.author',
  commands: ['purchase.request.createDraft', 'purchase.request.reviseDraft'], capabilities: ['draft', 'read'],
  fieldPolicyInterpretation: 'explicit_LOCAL_command_fields_and_three_semantic_value_groups.1',
  commandFields: ['/businessDate', '/reason', '/payload/site', '/payload/requestedOn', '/payload/draftPolicyRevisionId',
    '/payload/draft', '/payload/contentDigest', '/payload/lines/*/clientLineKey', '/payload/lines/*/item',
    '/payload/lines/*/purpose', '/payload/lines/*/neededOn', '/payload/lines/*/productionOrder'],
  semanticFields: {
    'purchase.request.quantity': ['/payload/lines/*/quantity'],
    'purchase.request.reference_price': ['/payload/lines/*/requestedUnitPrice', '/payload/lines/*/currencyCode', '/payload/lines/*/requestedPriceUomId'],
    'purchase.request.supplier': ['/payload/lines/*/requestedSupplier'],
  },
  unknownFields: 'reject_by_exact_R2_logical_schema', policySupportIsIndependentPublish: false,
  nativeFieldPolicyQualification: false, submitAuthorized: false,
});
const text = { type: 'string' }, id = { type: 'string', format: 'uuid' }, digest = { type: 'string', pattern: '^[0-9a-f]{64}$' };
const utc6Schema = { type: 'string', format: 'date-time', pattern: '^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}\\.\\d{6}Z$' };
const object = properties => ({ type: 'object', additionalProperties: false, properties, required: Object.keys(properties) });
export const LOCAL_PURCHASE_AUTHORIZATION_SCHEMA = freeze({
  $schema: 'https://json-schema.org/draft/2020-12/schema', $id: 'urn:mrpmes:local:purchase-current-authorization:1',
  ...object({ namespace: { const: NS }, profileDigest: digest, registryId: id, issuerId: id, schemaRevisionId: id,
    ownerId: id, ownerEpoch: { type: 'string', pattern: '^[1-9][0-9]*$' }, commonObservationDigest: digest, logicalRequestDigest: digest, tenantId: id, actorId: id,
    issuedAt: utc6Schema, validUntil: utc6Schema, decision: { const: 'allow_local_draft_authoring' },
    assignmentId: id, assignmentRevisionId: id, roleRevisionId: id, ruleId: id, policySupportId: id,
    fieldPolicyDigest: digest, scopeBindingDigests: { type: 'array', minItems: 3, maxItems: 3, items: digest },
    localSimulationOnly: { const: true }, enterpriseOwnershipVerified: { const: false },
    productionExecutionAuthorized: { const: false }, nativeBindingSatisfied: { const: false } }),
});
function base64(s) {
  must(typeof s === 'string' && s.length > 0 && /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/u.exec(s)?.[0] === s, 'canonical_base64_required');
  const raw = atob(s); must(btoa(raw) === s, 'canonical_base64_required'); return Uint8Array.from(raw, c => c.charCodeAt(0));
}

// This profile explicitly interprets the signed LOCAL origin's three semantic
// names. It never upgrades that origin document into native modern FieldPolicy.
// Command fields are separately and explicitly admitted by the signed profile.
export async function openLocalPurchaseAuthorizationIssuer({ signedConfiguration, trustedRootPublicKeySpkiBase64,
  expectedImplementationSHA256, commonFrameService, allocateId = () => crypto.randomUUID() }) {
  const descriptor = inspectActualLocalAuthorityCurrentFrame(commonFrameService), envelope = freeze(coreCopy(signedConfiguration)), c = envelope.configuration;
  must(descriptor.runtimeTrustRootSHA256 === sha256(trustedRootPublicKeySpkiBase64), 'issuer_must_use_current_sources_trusted_root');
  must(closed(envelope, ['configuration', 'signatureBase64']) && closed(c, ['namespace', 'issuerNamespaceId', 'tenantId', 'semanticNamespaceId', 'employmentNamespaceId',
    'implementationSHA256', 'profileDigest', 'schemaDigest', 'localSimulationOnly', 'enterpriseOwnershipVerified', 'productionExecutionAuthorized'])
    && c.namespace === NS && uuid(c.issuerNamespaceId) && c.tenantId === descriptor.tenantId && c.semanticNamespaceId === descriptor.semanticNamespaceId
    && c.employmentNamespaceId === descriptor.employmentNamespaceId && typeof expectedImplementationSHA256 === 'string'
    && /^[0-9a-f]{64}$/u.exec(expectedImplementationSHA256)?.[0] === expectedImplementationSHA256
    && c.implementationSHA256 === expectedImplementationSHA256 && c.profileDigest === hash(LOCAL_PURCHASE_AUTHORIZATION_PROFILE)
    && c.schemaDigest === hash(LOCAL_PURCHASE_AUTHORIZATION_SCHEMA) && c.localSimulationOnly === true
    && c.enterpriseOwnershipVerified === false && c.productionExecutionAuthorized === false, 'exact_local_consumer_adoption_required');
  const key = await crypto.subtle.importKey('spki', base64(trustedRootPublicKeySpkiBase64), { name: 'Ed25519' }, false, ['verify']);
  must(await crypto.subtle.verify('Ed25519', key, base64(envelope.signatureBase64), new TextEncoder().encode(coreCanonical(c))), 'consumer_profile_signature_invalid');
  const origin = hash({ root: trustedRootPublicKeySpkiBase64, tenantId: c.tenantId, issuerNamespaceId: c.issuerNamespaceId.toLowerCase() });
  must(!origins.has(origin), 'issuer_namespace_already_initialized'); origins.add(origin);
  const used = new Set(), allocate = () => { const value = allocateId(); must(uuid(value) && !used.has(value.toLowerCase()), 'unique_issuer_identity_required'); used.add(value.toLowerCase()); return value.toLowerCase(); };
  const registryId = allocate(), issuerId = allocate(), schemaRevisionId = allocate();
  const owners = new WeakMap(), originals = new Map(), events = []; let active = true;
  events.push(freeze({ kind: 'schema_registered', registryId, schemaRevisionId, schemaDigest: c.schemaDigest, schema: LOCAL_PURCHASE_AUTHORIZATION_SCHEMA }),
    freeze({ kind: 'named_issuer_registered', registryId, issuerId, profileDigest: c.profileDigest, adoptionDigest: hash(envelope) }));
  function evaluate(observation, logical) {
    must(logical && ['create', 'revise'].includes(logical.action) && equal(logical.identity, observation.parameters.entry)
      && logical.authorRevision === 'Q1-PURCHASE-AUTHOR.local.1' && observation.parameters.purposeCode === 'purchase.draft.author'
      && observation.tenantId === c.tenantId && observation.sourceUniverse === LOCAL_PURCHASE_AUTHORIZATION_PROFILE.sourceUniverse,
    'exact_local_author_request_required');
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
    must(sameUUID(logical.originalBusiness.payload.site.id, context.siteId), 'request_site_must_match_current_actor_frame');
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
      unit: r.body.requestRole.unit, av: r.body.requestRole.av }, logical.identity)));
    must(rule.body.roleRevisionId === role.id && rule.body.roleId === role.body.roleId && rule.body.effect === 'allow'
      && rule.body.requestRole.lifecycle === 'active' && rule.body.requestRole.action === logical.action
      && inspectPurchaseRoleSchema(rule.body.requestRole.schemaCode, logical).status === 'shape_valid', 'exact_registered_R2_allow_rule_required');
    const support = get(rule.body.policySupportId, 'policy_support'), policy = body(support.body.bodyRef), roleBody = body(role.body.bodyRef);
    must(hash(policy) === support.body.bodyDigest && hash(roleBody) === role.body.bodyDigest && policy.schemaVersion === 'access-policy-body.2'
      && policy.resourceKind === 'purchase_request' && policy.purposeCode === 'purchase.draft.author'
      && policy.validFrom <= at && (policy.validUntil === null || at < policy.validUntil)
      && (policy.subjectRoleId === null || policy.subjectRoleId === role.body.roleId), 'actual_local_policy_support_required');
    const policyEntry = one(policy.entries.filter(e => e.kind === 'command' && e.code === logical.identity.command && e.version === logical.authorRevision));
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
    must(fieldEnvelope.schemaVersion === 'LOCAL-GENESIS-ORIGIN-DOCUMENT.1' && fieldEnvelope.kind === 'contentPolicy'
      && fieldEnvelope.tenantId === c.tenantId && sha256(fieldEnvelope.payloadBytes) === fieldEnvelope.payloadSHA256
      && fieldPolicy.ordinarySubmitAuthorized === false && fieldPolicy.permittedEntries.some(e => equal(e, logical.identity))
      && Object.keys(LOCAL_PURCHASE_AUTHORIZATION_PROFILE.semanticFields).every(name => fieldPolicy.allowedFields.includes(name)), 'explicit_local_three_field_profile_required');
    const rb = bindingFor('role', role.body.bodyDigest), pb = bindingFor('policy_support', support.body.bodyDigest);
    const ab = one(scopeBindings.filter(b => b.targetKind === 'assignment' && b.targetKey === one(of('document').map(d => JSON.parse(d.body.bytes))
      .filter(d => d.userId === context.actorId && d.roleClientKey && hash(d.scope) === hash(ar.body.scope))).clientKey));
    const account = one(observation.sets.organization.filter(r => r.sourceName === 'identity.user_account').map(r => JSON.parse(r.rowBytes)).filter(a => a.id === context.actorId));
    function scopeWithin(scope) {
      must(scope.schemaVersion === 'authority-scope.1' && scope.resourceKind === 'purchase_request' && scope.purposeCode === 'purchase.draft.author'
        && scope.matchMode === 'and_dimensions_or_values' && Array.isArray(scope.selectors) && scope.selectors.length > 0
        && scope.selectors.every(s => ['site', 'department', 'employee'].includes(s.kind)), 'supported_original_scope_required');
      return ['site', 'department', 'employee'].every(kind => !scope.selectors.some(s => s.kind === kind)
        || scope.selectors.some(s => s.kind === kind && s.id === ({ site: context.siteId, department: context.departmentId, employee: account.employee_id })[kind]));
    }
    must([rule.body.scope, ar.body.scope, policy.scope].every(scopeWithin), 'all_original_scopes_must_include_actor_context');
    const ruleCaps = one(rb.assessment.perRuleCaps.filter(r => r.ruleKey === rule.body.ruleKey));
    must(ruleCaps.originalScopeDigest === hash(rule.body.scope), 'selected_rule_scope_cap_required');
    for (const b of [rb, ab, pb]) {
      const a = b.assessment, cap = a.effectiveCaps;
      must(hash(a) === b.scopeAssessmentDigest && a.tenantId === c.tenantId && a.identityRowsDigest === observation.identityRowsDigest
        && cap.validFrom <= at && at < cap.validUntil && cap.authorCapabilities.includes('draft')
        && cap.authorEntries.some(e => equal(e, logical.identity)), 'actual_scope_binding_and_entry_required');
      const selected = b === rb ? ruleCaps : cap;
      must([['siteIds', 'siteId'], ['departmentIds', 'departmentId'], ['positionIds', 'positionId'], ['legalEntityIds', 'legalEntityId'], ['principalIds', 'actorId']]
        .every(([ids, key]) => selected[ids].includes(context[key])), 'selected_rule_and_all_route_caps_must_intersect');
    }
    return freeze({ assignmentId: assignment.id, assignmentRevisionId: ar.id, roleRevisionId: role.id, ruleId: rule.id,
      policySupportId: support.id, fieldPolicyDigest: hash(fieldPolicy), scopeBindingDigests: [rb, ab, pb].map(b => b.scopeAssessmentDigest) });
  }
  function owner(token) { const value = owners.get(token); must(active && value?.active, 'actual_active_issuer_owner_required'); return value; }
  const client = freeze({
    issue(ownerToken, commonFrame, logicalRequest) {
      const o = owner(ownerToken), logical = freeze(coreCopy(logicalRequest));
      const first = qualifyActualLocalAuthorityCurrentFrame(commonFrameService, commonFrame);
      must(o.actorId === first.observation.actorContext.actorId, 'same_owner_and_current_actor_required');
      const evaluated = evaluate(first.observation, logical), documentId = allocate(), epoch = o.epoch;
      const final = qualifyActualLocalAuthorityCurrentFrame(commonFrameService, commonFrame);
      must(active && o.active && o.epoch === epoch && first.observationDigest === final.observationDigest, 'issuer_owner_or_source_changed_before_issue');
      const value = freeze({ namespace: NS, profileDigest: c.profileDigest, registryId, issuerId, schemaRevisionId,
        ownerId: o.id, ownerEpoch: String(epoch), commonObservationDigest: final.observationDigest, logicalRequestDigest: hash(logical),
        tenantId: c.tenantId, actorId: o.actorId, issuedAt: final.evaluatedAt, validUntil: final.validUntil,
        decision: 'allow_local_draft_authoring', ...evaluated, ...flags });
      const bytes = coreCanonical(value), original = freeze({ id: documentId, contentSchemaRevisionId: schemaRevisionId, contentDigest: sha256(bytes) });
      originals.set(documentId, { original, value, bytes, ownerToken, epoch, commonFrame });
      events.push(freeze({ kind: 'authorization_original_issued', original, ownerId: o.id, issuedAt: value.issuedAt }));
      return freeze({ status: 'issued', original, decision: value.decision, validUntil: value.validUntil });
    },
    readCurrent(ownerToken, reference) {
      const o = owner(ownerToken), ref = freeze(coreCopy(reference)), d = originals.get(ref.id);
      must(d && d.ownerToken === ownerToken && d.epoch === o.epoch && equal(ref, d.original), 'exact_owned_authorization_original_required');
      const epoch = o.epoch, final = qualifyActualLocalAuthorityCurrentFrame(commonFrameService, d.commonFrame);
      must(active && o.active && o.epoch === epoch && final.observationDigest === d.value.commonObservationDigest
        && final.evaluatedAt < d.value.validUntil, 'authorization_original_no_longer_current');
      return freeze({ status: 'available', original: d.original, bodyBytes: d.bytes, body: d.value, evaluatedAt: final.evaluatedAt });
    },
  });
  const service = freeze({ client, host: { registryId, issuerId, schemaRevisionId, adoption: envelope,
    openOwner(actorId) { must(active && uuid(actorId), 'active_issuer_and_actual_actor_required'); const token = Object.freeze({});
      const id = allocate(); must(active, 'issuer_revoked_during_owner_allocation'); owners.set(token, { id, actorId, epoch: 1n, active: true }); return token; },
    closeOwner(token) { const o = owner(token); o.active = false; o.epoch++; },
    revoke() { active = false; },
    inspectHistoricalOriginals: () => freeze({ kind: 'immutable_historical_authorization_originals', originals: [...originals.values()].map(d => ({
      original: d.original, bodyBytes: d.bytes, issuedAt: d.value.issuedAt, validUntil: d.value.validUntil })) }),
    inspect: () => freeze({ registryId, issuerId, schemaRevisionId, events: coreCopy(events), originalCount: originals.size, active, ...flags }),
  } });
  services.set(service, { descriptor: freeze({ namespace: NS, issuerNamespaceId: c.issuerNamespaceId, tenantId: c.tenantId,
    runtimeTrustRootSHA256: descriptor.runtimeTrustRootSHA256, schemaRevisionId, schema: LOCAL_PURCHASE_AUTHORIZATION_SCHEMA }),
  assert(ownerToken, reference, evaluatedAt, commonDigest) {
    const o = owner(ownerToken), ref = coreCopy(reference), d = originals.get(ref.id);
    must(d && d.ownerToken === ownerToken && d.epoch === o.epoch && equal(ref, d.original)
      && typeof evaluatedAt === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z$/u.exec(evaluatedAt)?.[0] === evaluatedAt
      && d.value.issuedAt <= evaluatedAt && evaluatedAt < d.value.validUntil && commonDigest === d.value.commonObservationDigest,
    'current_exact_authorization_state_fence_required');
    return freeze({ original: d.original, body: d.value, bodyBytes: d.bytes, evaluatedAt });
  } });
  return service;
}

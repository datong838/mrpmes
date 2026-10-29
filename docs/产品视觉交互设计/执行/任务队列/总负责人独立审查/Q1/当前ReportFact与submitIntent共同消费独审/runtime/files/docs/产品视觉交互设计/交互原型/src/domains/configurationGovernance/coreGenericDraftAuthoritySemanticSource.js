// Independent fixed generic current-source implementation; author source1ba0 remains unchanged.
import { coreCanonical, coreCopy } from './corePurchaseCodec.js';
import { sha256 } from './localDigest.js';
import { isCalendarDate } from '../../shared/calendarTime.js';
import { GENERIC_DRAFT_AUTHORITY_PROFILE, GENERIC_DRAFT_AUTHORITY_PROFILE_DIGEST, captureGenericDraftAuthorityRegistry, assertGenericDraftAuthorityRegistry } from './coreGenericDraftAuthorityProfile.js';
import { inspectActualGenericDraftAuthorityTargets, readActualGenericDraftAuthorityTargets, assertActualGenericDraftAuthorityTargetFrameAt, GENERIC_DRAFT_TARGET_MATERIAL_SCHEMAS } from './coreGenericDraftAuthorityTargetMaterials.js';
import { readLocalAuthorityIdentityWitness } from './coreLocalAuthorityIdentitySource.js';

const NS = 'LOCAL-GENERIC-DRAFT-CURRENT-AUTHORITY-SOURCE.1';
const PROFILE = GENERIC_DRAFT_AUTHORITY_PROFILE.profile;
const SETS = Object.freeze(['memberships', 'policies', 'denies', 'delegations', 'emergency_grants', 'object_acls', 'organization']);
const AUXILIARY = Object.freeze(['denies', 'delegations', 'emergency_grants', 'object_acls']);
// Process-local origin ownership survives withdrawal/close of an individual
// service. Replaying the signed adoption cannot create a new empty universe.
const origins = new Map();
const services = new WeakMap();
export function inspectActualGenericDraftAuthoritySemanticSource(service) {
  const state = services.get(service); if (!state) throw Error('actual_registered_semantic_service_required');
  return state.configuration();
}
export function qualifyActualGenericDraftAuthoritySemanticFrame(service, frame) {
  const state = services.get(service); if (!state) throw Error('actual_registered_semantic_service_required');
  return state.qualify(frame);
}
// Conditional on a later genuine observation of this same identity origin.
// Private lifecycle, target/root/provider and registry checks only; no ports run.
export function assertActualGenericDraftAuthoritySemanticFrameAt(service, frame, observedAt) {
  const state = services.get(service); if (!state) throw Error('actual_registered_semantic_service_required');
  return state.assertAt(frame, observedAt);
}
const freeze = x => { if (x && typeof x === 'object') { Object.values(x).forEach(freeze); Object.freeze(x); } return x; };
const copy = coreCopy, hash = x => sha256(coreCanonical(x));
const must = (x, reason) => { if (!x) throw Error(reason); };
const closed = (x, keys) => x && typeof x === 'object' && !Array.isArray(x) && Object.keys(x).sort().join('|') === [...keys].sort().join('|');
const uuid = x => typeof x === 'string' && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iu.exec(x)?.[0] === x;
const digest = x => typeof x === 'string' && /^[0-9a-f]{64}$/u.exec(x)?.[0] === x;
const utc6 = x => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z$/u.exec(x)?.[0] === x
  && +x.slice(0, 4) > 0 && isCalendarDate(x.slice(0, 10)) && +x.slice(11, 13) < 24 && +x.slice(14, 16) < 60 && +x.slice(17, 19) < 60;
const flags = Object.freeze({ localSimulationOnly: true, enterpriseOwnershipVerified: false, productionExecutionAuthorized: false, nativeBindingSatisfied: false });
const object = properties => ({ type: 'object', additionalProperties: false, properties, required: Object.keys(properties) });
const rowSchema = object({ sourceName: { type: 'string' }, sourceKey: { type: 'string' }, rowBytes: { type: 'string' }, rowDigest: { type: 'string', pattern: '^[0-9a-f]{64}$' } });
const providerUris = ['urn:mrpmes:auth416:scope.body', 'urn:mrpmes:auth416:document.ref', 'urn:mrpmes:auth416:policy.body', 'urn:mrpmes:auth416:entry', 'urn:mrpmes:auth416:role.body', 'urn:mrpmes:auth416:observed'];
export const GENERIC_DRAFT_SEMANTIC_PROVIDER_SCHEMAS = freeze(Object.fromEntries(providerUris.map(uri => [uri, copy(GENERIC_DRAFT_TARGET_MATERIAL_SCHEMAS[uri])])));
export const GENERIC_DRAFT_AUTHORITY_SEMANTIC_SETS = SETS;
export const GENERIC_DRAFT_AUTHORITY_SEMANTIC_SCHEMAS = freeze(Object.fromEntries(SETS.map(setCode => [setCode, {
  $id: 'urn:mrpmes:local:generic-draft-current-authority-source:' + setCode + ':1', $schema: 'https://json-schema.org/draft/2020-12/schema',
  ...object({ namespace: { const: NS }, setCode: { const: setCode }, rows: { type: 'array', items: rowSchema } }),
}])));
const definitions = freeze(Object.fromEntries(SETS.map(setCode => [setCode, {
  revision: NS + ':query:' + setCode + ':1', setCode, sortKey: ['sourceName', 'sourceKey'],
  coverage: 'complete_owned_LOCAL_origin_namespace_only', predicate: 'tenant_equals_context_and_entire_registered_target_namespace_plus_exact_bound_input_originals',
  sources: setCode === 'memberships' ? ['target.assignment', 'target.assignment_revision', 'target.control', 'target.event', 'target.approval', 'target.binding', 'target.step', 'target.scope_binding']
    : setCode === 'policies' ? ['target.role_revision', 'target.role_rule', 'target.policy_support', 'target.document', 'target.schema_registration', 'target.control', 'target.event', 'external.document', 'role_registry', 'target.scope_binding', 'target.bound_permission_original']
      : setCode === 'organization' ? ['identity.platform_tenant', 'identity.tenant', 'identity.user_account', 'identity.employee', 'identity.department', 'identity.site', 'identity.position', 'identity.legal_entity']
        : ['owned_origin_collection.' + setCode],
  unsupportedInference: setCode === 'organization' ? ['current_employment', 'employee_position_assignment', 'legal_entity_employment'] : [],
}])));
export const GENERIC_DRAFT_AUTHORITY_SEMANTIC_QUERIES = definitions;
function base64(value) {
  must(typeof value === 'string' && value.length > 0 && /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/u.exec(value)?.[0] === value, 'canonical_base64_required');
  const bytes = atob(value); must(btoa(bytes) === value, 'canonical_base64_required'); return Uint8Array.from(bytes, c => c.charCodeAt(0));
}
const sourceRow = (sourceName, sourceKey, value) => freeze({ sourceName, sourceKey, rowBytes: coreCanonical(value), rowDigest: hash(value) });
const sorted = rows => [...rows].sort((a, b) => a.sourceName < b.sourceName ? -1 : a.sourceName > b.sourceName ? 1 : a.sourceKey < b.sourceKey ? -1 : a.sourceKey > b.sourceKey ? 1 : 0);

// A protected host opens this service with a signed, explicitly bounded source
// adoption. It owns real collections, including empty origin collections. The
// result describes source completeness, never an allow decision or native IAM.
export async function openGenericDraftAuthoritySemanticSource({ signedConfiguration, trustedRootPublicKeySpkiBase64,
  expectedImplementationSHA256, expectedSupportImplementationPins, identityWitness, sourceCapability, gate, targetMaterials, readDocument,
  roleRegistry, now, allocateId = () => crypto.randomUUID() }) {
  const targetRegistration = inspectActualGenericDraftAuthorityTargets(targetMaterials);
  const registryRegistration = captureGenericDraftAuthorityRegistry(roleRegistry), registryBinding = registryRegistration.binding;
  const descriptors = new Map(registryRegistration.commands.map(c => [c.command, c]));
  const readCommittedTargets = handle => { const { frame, ...view } = readActualGenericDraftAuthorityTargets(targetMaterials, handle); return Object.freeze({ ...copy(view), frame }); };
  const envelope = freeze(copy(signedConfiguration));
  must(closed(envelope, ['configuration', 'signatureBase64']), 'signed_semantic_source_configuration_required');
  const c = envelope.configuration;
  must(closed(c, ['configurationVersion', 'profile', 'implementationSHA256', 'modelSHA256', 'tenantId', 'namespaceId',
    'targetReceiptId', 'targetSnapshotDigest', 'identityReadViewId', 'identityRowsDigest', 'registryDigest', 'validFrom', 'validUntil',
    'schemaDigests', 'queryDigests', 'supportImplementationPins', 'providerDigests', 'profileDigest', 'auxiliaryOrigins', 'localSimulationOnly', 'enterpriseOwnershipVerified', 'productionExecutionAuthorized']),
  'closed_semantic_source_configuration_required');
  must(targetRegistration.installed && targetRegistration.snapshotDigest === c.targetSnapshotDigest
    && targetRegistration.registryBinding.registryDigest === registryBinding.registryDigest
    && c.profileDigest === GENERIC_DRAFT_AUTHORITY_PROFILE_DIGEST, 'same_actual_installed_generic_target_and_profile_required');
  must(closed(expectedSupportImplementationPins, ['target', 'profile', 'registry', 'ordinaryRequestProjector', 'materialSchemaProvider', 'genesisRoute', 'permissionSource'])
    && Object.values(expectedSupportImplementationPins).every(digest) && hash(c.supportImplementationPins) === hash(expectedSupportImplementationPins)
    && c.supportImplementationPins.registry === '936d2214c13ed6a410a96611ace9799715558aaf5a98f97e546315a22cb4ee39'
    && c.supportImplementationPins.ordinaryRequestProjector === GENERIC_DRAFT_AUTHORITY_PROFILE.ordinaryRequestProjector.implementationSHA256
    && hash(c.providerDigests) === hash(Object.fromEntries(Object.entries(GENERIC_DRAFT_SEMANTIC_PROVIDER_SCHEMAS).map(([uri, schema]) => [uri, hash(schema)]))),
  'signed_actual_generic_support_and_schema_provider_required');
  must(c.configurationVersion === NS && c.profile === PROFILE && digest(expectedImplementationSHA256) && c.implementationSHA256 === expectedImplementationSHA256
    && digest(c.modelSHA256) && uuid(c.tenantId) && uuid(c.namespaceId) && uuid(c.targetReceiptId) && digest(c.targetSnapshotDigest)
    && uuid(c.identityReadViewId) && digest(c.identityRowsDigest) && digest(c.registryDigest) && utc6(c.validFrom) && utc6(c.validUntil) && c.validFrom < c.validUntil
    && c.localSimulationOnly === true && c.enterpriseOwnershipVerified === false && c.productionExecutionAuthorized === false
    && hash(c.schemaDigests) === hash(Object.fromEntries(SETS.map(s => [s, hash(GENERIC_DRAFT_AUTHORITY_SEMANTIC_SCHEMAS[s])])))
    && hash(c.queryDigests) === hash(Object.fromEntries(SETS.map(s => [s, hash(definitions[s])])))
    && closed(c.auxiliaryOrigins, AUXILIARY) && AUXILIARY.every(s => closed(c.auxiliaryOrigins[s], ['mode', 'initialRows'])
      && c.auxiliaryOrigins[s].mode === 'new_immutable_owned_origin_collection' && Array.isArray(c.auxiliaryOrigins[s].initialRows) && c.auxiliaryOrigins[s].initialRows.length === 0),
  'bounded_source_adoption_mismatch');
  must(gate && typeof gate.requireSourceSession === 'function' && typeof gate.readGenesisOriginal === 'function' && typeof gate.requireCurrentReadFence === 'function' && typeof readCommittedTargets === 'function'
    && typeof readDocument === 'function' && roleRegistry && typeof roleRegistry.inspectLocalRegistry === 'function' && typeof now === 'function', 'protected_actual_source_ports_required');
  const root = await crypto.subtle.importKey('spki', base64(trustedRootPublicKeySpkiBase64), { name: 'Ed25519' }, false, ['verify']);
  must(await crypto.subtle.verify('Ed25519', root, base64(envelope.signatureBase64), new TextEncoder().encode(coreCanonical(c))), 'semantic_source_adoption_signature_invalid');
  let active = true, generation = 1, lastTime = null, opening = false;
  const originKey = hash({ root: trustedRootPublicKeySpkiBase64, tenantId: c.tenantId.toLowerCase(), namespaceId: c.namespaceId.toLowerCase() });
  must(!origins.has(originKey), 'semantic_origin_already_initialized');
  const origin = { state: 'initializing', configurationDigest: hash(c) }; origins.set(originKey, origin);
  const used = new Set();
  const allocate = () => { const id = allocateId(); must(uuid(id) && !used.has(id.toLowerCase()), 'unique_semantic_source_uuid_required'); used.add(id.toLowerCase()); return id.toLowerCase(); };
  function clock() { const at = now(); must(utc6(at) && (lastTime === null || at >= lastTime), 'semantic_source_clock_invalid'); lastTime = at; return at; }
  // These are actual registered stores, NOT filters over the 61 target rows.
  // This profile has no ordinary deny/delegation/grant/ACL write API. Future
  // governance must supply its own qualified current source, not mutate genesis.
  const stores = new Map(AUXILIARY.map(s => [s, new Map()]));
  const registrations = new Map(SETS.map(setCode => [setCode, {
    id: allocate(), queryId: allocate(), setCode, lifecycle: 'active', version: '1',
    schemaBytes: coreCanonical(GENERIC_DRAFT_AUTHORITY_SEMANTIC_SCHEMAS[setCode]), schemaDigest: hash(GENERIC_DRAFT_AUTHORITY_SEMANTIC_SCHEMAS[setCode]),
    queryBytes: coreCanonical(definitions[setCode]), queryDigest: hash(definitions[setCode]),
    originStoreId: AUXILIARY.includes(setCode) ? allocate() : null,
  }]));
  const collector = Object.freeze({}), management = Object.freeze({}), frames = new WeakMap();
  const events = [{ kind: 'signed_source_adoption_verified', configurationDigest: hash(c) },
    ...SETS.map(s => ({ kind: 'source_schema_and_query_registered', setCode: s, schemaId: registrations.get(s).id, queryId: registrations.get(s).queryId })),
    ...AUXILIARY.map(s => ({ kind: 'actual_empty_origin_store_created', setCode: s, storeId: registrations.get(s).originStoreId }))];

  function current() {
    const session = copy(gate.requireSourceSession(sourceCapability));
    must(session.mode === 'read-local-authority-targets' && session.tenantId === c.tenantId && session.purposeCode === 'iam.current_graph', 'qualified_current_source_session_required');
    const base = readCommittedTargets(sourceCapability);
    const identity = readLocalAuthorityIdentityWitness(identityWitness, 'bounded_genesis_identity_source');
    must(identity.status === 'available' && identity.tenantId === c.tenantId && identity.modelSHA256 === c.modelSHA256
      && identity.readViewId === c.identityReadViewId && identity.rowsDigest === c.identityRowsDigest, 'actual_current_identity_view_required');
    const lookup = { tenantId: c.tenantId, nonce: base.snapshot?.original?.schemaVersion ? base.snapshot.records.find(x => x.carrierKind === 'receipt')?.body.nonce : null,
      intentDigest: base.snapshot?.records.find(x => x.carrierKind === 'receipt')?.body.intentDigest };
    const original = copy(gate.readGenesisOriginal(sourceCapability, lookup));
    must(base.namespace === 'LOCAL-GENERIC-DRAFT-AUTHORITY-TARGET-MATERIALS.1' && base.tenantId === c.tenantId && base.snapshotDigest === c.targetSnapshotDigest
      && hash(base.snapshot) === c.targetSnapshotDigest && base.snapshot.original.receiptId === c.targetReceiptId
      && original.status === 'completed' && hash(original.original) === c.targetSnapshotDigest, 'actual_original_target_source_required');
    const registry = copy(roleRegistry.inspectLocalRegistry()); must(hash(registry) === c.registryDigest && base.snapshot.registryPin === c.registryDigest, 'actual_fixed_role_registry_changed');
    const at = clock();
    const finalIdentity = readLocalAuthorityIdentityWitness(identityWitness, 'bounded_genesis_identity_source');
    const finalBase = readCommittedTargets(sourceCapability);
    const bindings = finalBase.snapshot?.scopeBindings?.bindings;
    must(Array.isArray(bindings) && bindings.length > 0, 'scope_bound_current_read_required');
    const documents = finalBase.snapshot.records.filter(r => r.carrierKind === 'document').map(r => JSON.parse(r.body.bytes));
    const scopeRequests = bindings.map(binding => {
      const bodies = documents.filter(body => hash(body) === binding.targetBodyDigest);
      must(bodies.length === 1 && hash(binding.assessment) === binding.scopeAssessmentDigest, 'original_scope_body_for_final_fence_required');
      const body = bodies[0], caps = binding.assessment.effectiveCaps;
      return { request: { targetKey: binding.targetKey, targetKind: binding.targetKind,
        scope: coreCopy(binding.targetKind === 'role' ? body.rules[0].scope : body.scope), validFrom: caps.validFrom, validUntil: caps.validUntil },
      scopeAssessmentDigest: binding.scopeAssessmentDigest };
    });
    // The composable reader may execute a callback after its own fence. Observe
    // the actual private root directly AFTER every such port has returned.
    const fence = coreCopy(gate.requireCurrentReadFence(sourceCapability, { notBefore: at, scopeRequests }));
    const observedAt = fence.observedAt;
    const targetFence = assertActualGenericDraftAuthorityTargetFrameAt(targetMaterials, finalBase.frame, observedAt);
    must(targetFence.permissionSourceState.sourceId === finalBase.permissionSourceState.sourceId && targetFence.permissionSourceState.epoch === finalBase.permissionSourceState.epoch, 'actual_permission_provider_after_last_semantic_root_required');
    assertGenericDraftAuthorityRegistry(roleRegistry, registryBinding);
    const finalTarget = inspectActualGenericDraftAuthorityTargets(targetMaterials);
    must(finalTarget.installed && finalTarget.snapshotDigest === c.targetSnapshotDigest, 'same_actual_generic_target_after_final_root_required');
    must(active && finalIdentity.status === 'available' && finalIdentity.rowsDigest === identity.rowsDigest
      && fence.namespace === 'LOCAL-GENERIC-DRAFT-TARGET-CURRENT-READ-FENCE.1' && fence.fullPlanScopeValidated === true
      && fence.tenantId === c.tenantId && fence.targetSnapshotDigest === c.targetSnapshotDigest
      && fence.identityReadViewId === c.identityReadViewId && fence.identityRowsDigest === c.identityRowsDigest
      && fence.scopeSetDigest === hash(bindings.map(b => b.assessment))
      && fence.localSimulationOnly === true && fence.enterpriseOwnershipVerified === false && fence.productionExecutionAuthorized === false
      && utc6(observedAt) && observedAt >= at && observedAt >= finalIdentity.observedThrough
      && finalBase.snapshotDigest === c.targetSnapshotDigest && hash(finalBase.snapshot) === c.targetSnapshotDigest
      && finalBase.tenantId === c.tenantId && finalBase.sourceEpoch === base.sourceEpoch
      && finalBase.permissionSourceState.sourceId === base.permissionSourceState.sourceId && finalBase.permissionSourceState.epoch === base.permissionSourceState.epoch
      && c.validFrom <= observedAt && observedAt < c.validUntil && c.validFrom >= session.validFrom && c.validUntil <= session.validUntil
      && identity.validFrom <= c.validFrom && c.validUntil <= identity.validUntil, 'semantic_source_anchor_or_window_unavailable');
    lastTime = observedAt;
    return { base: finalBase, identity: finalIdentity, registry, at: observedAt };
  }
  const initial = current();
  function dependencies(live) {
    return { targetSnapshotDigest: live.base.snapshotDigest, targetSourceEpoch: live.base.sourceEpoch,
      permissionSourceId: live.base.permissionSourceState.sourceId, permissionSourceEpoch: live.base.permissionSourceState.epoch, permissionRowSetDigest: live.base.permissionSourceState.rowSetDigest, permissionSourceValidUntil: live.base.permissionSourceState.validUntil,
      identityReadViewId: live.identity.readViewId, identityRowsDigest: live.identity.rowsDigest, roleRegistryDigest: hash(live.registry),
      sourceGeneration: String(generation), lifecycle: SETS.map(s => ({ setCode: s, id: registrations.get(s).id, version: registrations.get(s).version, state: registrations.get(s).lifecycle })) };
  }
  function assemble(live) {
    const records = live.base.snapshot.records, byId = new Map(records.map(r => [r.id, r]));
    const result = new Map(SETS.map(s => [s, []])), external = new Map();
    let earliestExpiry = c.validUntil;
    const constrain = until => { must(utc6(until) && live.at < until, 'current_source_dependency_expired'); if (until < earliestExpiry) earliestExpiry = until; };
    constrain(live.base.permissionSourceState.validUntil);
    const bindings = live.base.snapshot.scopeBindings;
    must(bindings?.namespace === 'LOCAL-GENERIC-DRAFT-AUTHORITY-TARGET-SCOPE-BINDINGS.1' && bindings.consumerMustEnforceAllApplicableBindings === true
      && bindings.tenantId === c.tenantId && Array.isArray(bindings.bindings) && bindings.bindings.length > 0, 'complete_scope_bound_source_required');
    for (const binding of bindings.bindings) {
      must(hash(binding.assessment) === binding.scopeAssessmentDigest && binding.assessment.identityRowsDigest === c.identityRowsDigest,
        'current_scope_binding_digest_required');
      constrain(binding.assessment.effectiveCaps.validUntil);
      const setCode = binding.targetKind === 'assignment' ? 'memberships' : 'policies';
      result.get(setCode).push(sourceRow('target.scope_binding', binding.targetKind + ':' + binding.targetKey, binding));
    }
    const kinds = {
      memberships: new Set(['assignment', 'assignment_revision', 'control', 'event', 'approval', 'binding', 'step']),
      policies: new Set(['role_revision', 'role_rule', 'policy_support', 'document', 'schema_registration', 'control', 'event']),
    };
    function externalRefs(value) {
      if (!value || typeof value !== 'object') return;
      if (closed(value, ['revisionId', 'schemaRevisionId', 'sha256'])) {
        if (external.has(value.revisionId)) { must(external.get(value.revisionId).sha256 === value.sha256 && external.get(value.revisionId).schemaRevisionId === value.schemaRevisionId, 'external_document_reference_conflict'); return; }
        const document = copy(readDocument(sourceCapability, value));
        must(document.revisionId === value.revisionId && document.schemaRevisionId === value.schemaRevisionId && document.sha256 === value.sha256
          && sha256(document.bytes) === value.sha256 && document.tenantId === c.tenantId && document.lifecycle === 'active'
          && utc6(document.validFrom) && utc6(document.validUntil) && document.validFrom <= live.at && live.at < document.validUntil, 'current_external_original_required');
        constrain(document.validUntil); external.set(document.revisionId, document); externalRefs(JSON.parse(document.bytes)); return;
      }
      for (const child of Object.values(value)) externalRefs(child);
    }
    const permissions = new Map();
    must(Array.isArray(live.base.snapshot.permissionOriginals), 'actual_bound_permission_originals_required');
    for (const original of live.base.snapshot.permissionOriginals) {
      const key = original.id.toLowerCase();
      must(!permissions.has(key) || hash(permissions.get(key)) === hash(original), 'conflicting_bound_permission_original');
      permissions.set(key, original);
    }
    for (const record of records.filter(r => r.carrierKind === 'role_rule')) {
      const permission = permissions.get(record.body.permissionRef.id.toLowerCase());
      const descriptor = descriptors.get(record.body.requestRole.command);
      must(permission && descriptor && hash(permission) === record.body.permissionRef.digest
        && hash(record.body.requestRole) === hash(descriptor)
        && permission.entryCode === descriptor.command && permission.entryVersion === GENERIC_DRAFT_AUTHORITY_PROFILE.entryVersion
        && permission.purposeCode === GENERIC_DRAFT_AUTHORITY_PROFILE.purposeCode
        && hash(permission.capabilities) === hash(GENERIC_DRAFT_AUTHORITY_PROFILE.capabilities), 'exact_current_generic_permission_rule_and_descriptor_required');
    }
    for (const permission of permissions.values()) result.get('policies').push(sourceRow('target.bound_permission_original', permission.id, permission));
    for (const record of records) {
      must(record.tenantId === c.tenantId && uuid(record.id), 'target_row_tenant_or_key_mismatch');
      for (const setCode of ['memberships', 'policies']) if (kinds[setCode].has(record.carrierKind)) result.get(setCode).push(sourceRow('target.' + record.carrierKind, record.id, record));
      if (record.carrierKind === 'document') externalRefs(JSON.parse(record.body.bytes));
      if (record.carrierKind === 'policy_support') {
        const doc = byId.get(record.body.bodyRef.id);
        must(doc?.carrierKind === 'document' && hash(doc) === record.body.bodyRef.digest && sha256(doc.body.bytes) === record.body.bodyDigest,
          'actual_modern_policy_support_body_required');
        const policy = JSON.parse(doc.body.bytes); must(policy.schemaVersion === 'access-policy-body.2' && policy.resourceKind === 'purchase_request'
          && policy.purposeCode === GENERIC_DRAFT_AUTHORITY_PROFILE.purposeCode, 'modern_policy_support_role_required');
      }
    }
    for (const document of external.values()) result.get('policies').push(sourceRow('external.document', document.revisionId, document));
    result.get('policies').push(sourceRow('role_registry', live.registry.localRegistryId, live.registry));
    for (const row of live.identity.rows) result.get('organization').push(sourceRow('identity.' + row.table, row.row.id, row.row));
    for (const setCode of AUXILIARY) {
      must(stores.has(setCode) && registrations.get(setCode).originStoreId !== null, 'actual_registered_origin_store_missing');
      for (const [id, row] of stores.get(setCode)) result.get(setCode).push(sourceRow('owned_origin_collection.' + setCode, id, row));
    }
    for (const setCode of SETS) {
      const rows = sorted(result.get(setCode));
      must(new Set(rows.map(r => r.sourceName + ':' + r.sourceKey)).size === rows.length, 'semantic_source_duplicate_full_key');
      result.set(setCode, freeze(rows));
    }
    return { rows: result, earliestExpiry };
  }
  function beginSnapshot(handle, parameters) {
    must(handle === collector && !opening, 'opaque_collector_or_nonreentrant_snapshot_required'); opening = true;
    try {
      const p = freeze(copy(parameters));
      must(closed(p, ['tenantId', 'actorId', 'entry', 'purposeCode', 'scope']) && p.tenantId === c.tenantId && uuid(p.actorId)
        && closed(p.entry, ['command', 'unit', 'av']) && p.purposeCode === GENERIC_DRAFT_AUTHORITY_PROFILE.purposeCode, 'exact_source_context_required');
      const live = current();
      must(live.identity.rows.some(x => x.table === 'user_account' && x.row.id === p.actorId && x.row.status === 'active'), 'actual_current_actor_required');
      must(live.registry.commands.some(x => hash(x.identity) === hash(p.entry)), 'exact_registered_generic_entry_required');
      must(SETS.every(s => registrations.get(s).lifecycle === 'active'), 'all_seven_registered_sources_required');
      const before = dependencies(live), assembled = assemble(live);
      const token = Object.freeze({}), readViewId = allocate();
      const after = current();
      must(hash(before) === hash(dependencies(after)), 'semantic_sources_changed_during_capture');
      must(after.at < assembled.earliestExpiry, 'semantic_capture_dependency_expired');
      const frame = { id: readViewId, parameters: p, parameterDigest: hash(p), rows: assembled.rows, dependencies: freeze(before), fence: hash(before),
        capturedAt: after.at, expiresAt: assembled.earliestExpiry, capturedLive: after, cursors: new WeakMap() };
      frames.set(token, frame);
      return Object.freeze({ status: 'captured', snapshot: token, readViewId, setCodes: SETS, capturedAt: frame.capturedAt, earliestExpiry: frame.expiresAt, ...flags });
    } finally { opening = false; }
  }
  function readSet(handle, token, setCode, { cursor = null, limit = 50 } = {}) {
    must(handle === collector, 'opaque_semantic_collector_required'); const frame = frames.get(token);
    must(frame && SETS.includes(setCode) && Number.isInteger(limit) && limit >= 1 && limit <= 200, 'current_snapshot_set_and_page_required');
    const live = current(); must(live.at < frame.expiresAt && hash(dependencies(live)) === frame.fence
      && registrations.get(setCode).lifecycle === 'active', 'semantic_snapshot_fence_changed');
    let offset = 0;
    if (cursor !== null) { const c = frame.cursors.get(cursor); must(c && c.setCode === setCode, 'opaque_same_set_cursor_required'); offset = c.offset; }
    const all = frame.rows.get(setCode), selected = all.slice(offset, offset + limit);
    let nextCursor = null;
    if (offset + selected.length < all.length) { nextCursor = Object.freeze({}); frame.cursors.set(nextCursor, { setCode, offset: offset + selected.length }); }
    return Object.freeze({ namespace: NS, namespaceId: c.namespaceId, originKey, sourceUniverse: 'complete_owned_LOCAL_origin_namespace_only',
      setCode, readViewId: frame.id, capturedAt: frame.capturedAt, evaluatedAt: live.at, earliestExpiry: frame.expiresAt,
      queryDefinitionId: registrations.get(setCode).queryId, queryDefinitionDigest: registrations.get(setCode).queryDigest,
      parameters: frame.parameters, parameterDigest: frame.parameterDigest, sourceFence: frame.fence,
      schemaRegistrationId: registrations.get(setCode).id, sourceVersion: registrations.get(setCode).version,
      originStoreId: registrations.get(setCode).originStoreId, totalCount: all.length, rowSetDigest: hash(all),
      rows: selected, offset, nextCursor, terminal: nextCursor === null, ...flags });
  }
  origin.state = 'active';
  const service = Object.freeze({ host: Object.freeze({ collectorCapability: collector, managementCapability: management,
    withdrawSet(handle, setCode) { must(handle === management && SETS.includes(setCode), 'opaque_source_management_required');
      const r = registrations.get(setCode); r.lifecycle = 'retired'; r.version = String(BigInt(r.version) + 1n); generation++;
      events.push({ kind: 'source_set_withdrawn', setCode, version: r.version }); },
    close(handle) { must(handle === management, 'opaque_source_management_required'); active = false; origin.state = 'closed'; generation++; },
    inspect() { return freeze({ namespace: NS, configurationBytes: coreCanonical(envelope), initializedAt: initial.at,
      registrations: [...registrations.values()].map(copy), events: copy(events), generation: String(generation),
      auxiliaryStores: AUXILIARY.map(s => ({ setCode: s, originStoreId: registrations.get(s).originStoreId, actualRowCount: stores.get(s).size })),
      authorityDecisionProduced: false, employmentQualificationVerified: false, ...flags }); } }),
    reader: Object.freeze({ beginSnapshot, readSet }) });
  function assertAt(token, observedAt) {
    const frame = frames.get(token);
    must(frame && active && origin.state === 'active' && utc6(observedAt)
      && frame.capturedAt <= observedAt && observedAt < frame.expiresAt
      && c.validFrom <= observedAt && observedAt < c.validUntil
      && SETS.every(s => registrations.get(s).lifecycle === 'active'), 'complete_current_semantic_frame_changed');
    assertGenericDraftAuthorityRegistry(roleRegistry, registryBinding);
    const target = assertActualGenericDraftAuthorityTargetFrameAt(targetMaterials, frame.capturedLive.base.frame, observedAt);
    must(target.snapshotDigest === c.targetSnapshotDigest
      && target.permissionSourceState.sourceId === frame.dependencies.permissionSourceId
      && target.permissionSourceState.epoch === frame.dependencies.permissionSourceEpoch
      && target.permissionSourceState.rowSetDigest === frame.dependencies.permissionRowSetDigest
      && hash(dependencies(frame.capturedLive)) === frame.fence, 'complete_current_semantic_frame_changed');
    return freeze({ evaluatedAt: observedAt, namespaceId: c.namespaceId, tenantId: c.tenantId,
      identityReadViewId: c.identityReadViewId, identityRowsDigest: c.identityRowsDigest, sourceFence: frame.fence });
  }
  services.set(service, { assertAt, configuration: () => freeze({ ...copy(c), runtimeTrustRootSHA256: sha256(trustedRootPublicKeySpkiBase64) }), qualify(token) {
    const frame = frames.get(token); must(frame, 'actual_semantic_frame_required');
    const live = current();
    must(live.at < frame.expiresAt && hash(dependencies(live)) === frame.fence
      && SETS.every(s => registrations.get(s).lifecycle === 'active'), 'complete_current_semantic_frame_changed');
    return freeze({ evaluatedAt: live.at, namespaceId: c.namespaceId, tenantId: c.tenantId,
      identityReadViewId: c.identityReadViewId, identityRowsDigest: c.identityRowsDigest, sourceFence: frame.fence });
  } });
  return service;
}

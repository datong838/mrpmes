// Independent fixed generic profile derived from pinned d7e0 route implementation.
// Original author module and its process-local repository remain unchanged.
import { coreCanonical, coreCopy } from './corePurchaseCodec.js';
import { sha256 } from './localDigest.js';
import { isCalendarDate } from '../../shared/calendarTime.js';
import { readLocalAuthorityIdentityWitness } from './coreLocalAuthorityIdentitySource.js';
import { GENERIC_DRAFT_AUTHORITY_PROFILE, GENERIC_DRAFT_AUTHORITY_PROFILE_DIGEST, captureGenericDraftAuthorityRegistry, assertGenericDraftAuthorityRegistry } from './coreGenericDraftAuthorityProfile.js';
import { validateLocalAuthorityMaterial } from './coreLocalAuthorityMaterials.js';

const NS = 'LOCAL-GENERIC-DRAFT-AUTHORITY-GENESIS-ROUTE.1';
const PROFILE = GENERIC_DRAFT_AUTHORITY_PROFILE.profile;
const flags = Object.freeze({ localSimulationOnly: true, enterpriseOwnershipVerified: false, productionExecutionAuthorized: false });
const freeze = x => { if (x && typeof x === 'object') { Object.values(x).forEach(freeze); Object.freeze(x); } return x; };
const copy = coreCopy, hash = x => sha256(coreCanonical(x));
const closed = (x, keys) => x && typeof x === 'object' && !Array.isArray(x) && Object.keys(x).sort().join('|') === [...keys].sort().join('|');
const uuid = x => typeof x === 'string' && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iu.exec(x)?.[0] === x;
const digest = x => typeof x === 'string' && /^[0-9a-f]{64}$/u.exec(x)?.[0] === x;
const same = (a, b) => coreCanonical(a) === coreCanonical(b);
const must = (condition, reason) => { if (!condition) throw Error(reason); };
const utc6 = x => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z$/u.exec(x)?.[0] === x
  && +x.slice(0, 4) > 0 && isCalendarDate(x.slice(0, 10)) && +x.slice(11, 13) < 24 && +x.slice(14, 16) < 60 && +x.slice(17, 19) < 60;
const answer = (status, reason, value = {}) => freeze({ status, reason, ...flags, ...value });
const commands = GENERIC_DRAFT_AUTHORITY_PROFILE.commands;
const UUID = { type: 'string', pattern: '^[0-9a-fA-F]{8}(?:-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}$' };
const ids = { type: 'array', items: UUID, minItems: 1, maxItems: 100, uniqueItems: true };
const time = { type: 'string', format: 'utc6' };
const object = properties => ({ type: 'object', additionalProperties: false, properties, required: Object.keys(properties) });
const schema = (name, body) => ({ $schema: 'https://json-schema.org/draft/2020-12/schema', $id: 'urn:mrpmes:local:generic-draft-genesis-route:' + name + ':1', ...body });
const scopeSchema = object({ tenantId: UUID, siteIds: ids, legalEntityIds: ids, departmentIds: ids, positionIds: ids, principalIds: ids,
  targetKinds: { const: ['role', 'assignment'] }, purposes: { const: ['genesis.role.publish', 'genesis.assignment.grant'] },
  governanceEntries: { const: commands }, governanceCapabilities: { const: ['govern', 'read'] }, validFrom: time, validUntil: time });
const routeBodySchema = schema('body', object({ namespace: { const: NS }, tenantId: UUID, version: { const: 1 }, ruleKind: { const: 'approval' },
  scope: scopeSchema, requiredReviewKinds: { const: ['validation', 'simulation', 'scope'] },
  nodes: { type: 'array', minItems: 2, maxItems: 10, items: object({ stepNo: { type: 'integer', minimum: 1, maximum: 10 },
    approverRoleId: { const: null }, principalId: UUID, requiredApprovals: { const: 1 }, condition: { const: { kind: 'always' } } }) } }));
const evalInputSchema = schema('evaluation-input', object({ kind: { enum: ['validation', 'simulation', 'scope'] }, routeBodyBytes: { type: 'string' },
  identitySourceBytes: { type: 'string' }, scopeQueryBytes: { type: 'string' }, caseSetBytes: { type: 'string' } }));
const evalOutputSchema = schema('evaluation-output', object({ kind: { enum: ['validation', 'simulation', 'scope'] },
  status: { enum: ['passed', 'failed', 'incomplete'] }, errors: { type: 'array', items: { type: 'string' } },
  cases: { type: 'array', items: object({ name: { type: 'string' }, inputBytes: { type: 'string' }, expectedBytes: { type: 'string' }, actualBytes: { type: 'string' }, matched: { type: 'boolean' } }) } }));
export const GENERIC_DRAFT_GENESIS_ROUTE_SCHEMAS = freeze(Object.fromEntries([routeBodySchema, evalInputSchema, evalOutputSchema].map(x => [x.$id, x])));
export const GENERIC_DRAFT_ROUTE_TARGET_SCOPE_ASSESSMENT_SCHEMA = freeze(schema('target-scope-assessment', object({
  namespace: { const: 'LOCAL-GENERIC-DRAFT-AUTHORITY-ROUTE-SCOPE-ASSESSMENT.1' }, tenantId: UUID, targetKey: { type: 'string' },
  targetKind: { enum: ['policy_support', 'role', 'assignment'] }, targetBodyDigest: { type: 'string', pattern: '^[0-9a-f]{64}$' },
  originalScopeDigest: { type: 'string', pattern: '^[0-9a-f]{64}$' }, routeId: UUID, routeVersion: { type: 'string' },
  routeBodyDigest: { type: 'string', pattern: '^[0-9a-f]{64}$' }, routeScopeDigest: { type: 'string', pattern: '^[0-9a-f]{64}$' },
  identityReadViewId: UUID, identityRowsDigest: { type: 'string', pattern: '^[0-9a-f]{64}$' },
  effectiveCaps: object({ siteIds: ids, legalEntityIds: ids, departmentIds: ids, positionIds: ids, principalIds: ids,
    installationTargetKind: { enum: ['role', 'assignment'] }, installationPurpose: { enum: ['genesis.role.publish', 'genesis.assignment.grant'] },
    governanceEntries: { type: 'array', minItems: 1, maxItems: 5, items: object({ command: { type: 'string' }, unit: { type: 'string' }, av: { type: 'string' } }) },
    governanceCapabilities: { const: ['govern', 'read'] }, validFrom: time, validUntil: time }),
  selectionModes: object({ site: { type: 'string' }, department: { type: 'string' }, principal: { type: 'string' }, legalEntity: { type: 'string' }, position: { type: 'string' } }),
  dimensionSubjects: { const: { site: 'business_purchase_request_site', legalEntity: 'business_purchase_request_legal_entity',
    department: 'actor_current_organization', principal: 'authorization_subject_account', position: 'actor_current_employment_position' } },
  requiredExecutionEvidence: { const: ['current_organization', 'current_employment_position', 'business_legal_entity_context', 'complete_seven_semantic_sets'] },
  perRuleCaps: { type: 'array', items: object({ ruleKey: { type: 'string' }, originalScopeDigest: { type: 'string', pattern: '^[0-9a-f]{64}$' },
    siteIds: ids, legalEntityIds: ids, departmentIds: ids, positionIds: ids, principalIds: ids }) },
  consumerMustEnforceIntersection: { const: true }, currentEmploymentVerified: { const: false }, authorityDecisionProduced: { const: false },
  localSimulationOnly: { const: true }, enterpriseOwnershipVerified: { const: false }, productionExecutionAuthorized: { const: false }, nativeBindingSatisfied: { const: false },
})));

// Deliberately finite schema interpreter: only the fixed LOCAL schemas above.
// Unknown keywords fail rather than quietly weakening future declarations.
function shape(s, value) {
  const allowed = new Set(['$schema', '$id', 'type', 'properties', 'required', 'additionalProperties', 'const', 'enum', 'items', 'minItems', 'maxItems', 'uniqueItems', 'pattern', 'format', 'minimum', 'maximum']);
  must(Object.keys(s).every(k => allowed.has(k)), 'unsupported_local_route_schema_keyword');
  if (Object.hasOwn(s, 'const') && !same(value, s.const) || s.enum && !s.enum.some(x => same(x, value))) return false;
  const type = value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value;
  if (s.type && !(s.type === type || s.type === 'integer' && Number.isSafeInteger(value))) return false;
  if (type === 'object') {
    if (s.required?.some(k => !Object.hasOwn(value, k))) return false;
    for (const [k, v] of Object.entries(value)) { if (s.properties?.[k]) { if (!shape(s.properties[k], v)) return false; } else if (s.additionalProperties === false) return false; }
  }
  if (type === 'array' && (value.length < (s.minItems ?? 0) || value.length > (s.maxItems ?? Infinity)
      || s.uniqueItems && new Set(value.map(coreCanonical)).size !== value.length || s.items && !value.every(x => shape(s.items, x)))) return false;
  if (type === 'string' && (s.pattern && new RegExp(s.pattern, 'u').exec(value)?.[0] !== value || s.format === 'utc6' && !utc6(value))) return false;
  if (type === 'number' && (!Number.isSafeInteger(value) || Object.is(value, -0) || value < (s.minimum ?? -Infinity) || value > (s.maximum ?? Infinity))) return false;
  return true;
}
const CASES = freeze({
  validation: [{ name: 'actual route', mutation: 'none', expected: 'passed' }, { name: 'SQL condition is not data', mutation: 'script', expected: 'failed' },
    { name: 'one required reviewer missing', mutation: 'missing-review', expected: 'failed' }, { name: 'one person at both steps', mutation: 'same-person', expected: 'failed' },
    { name: 'overlarge designated-user quorum', mutation: 'quorum', expected: 'failed' }],
  simulation: [{ name: 'all ordered owners approve', events: 'all', expected: 'approved' }, { name: 'missing last owner', events: 'partial', expected: 'pending' },
    { name: 'reverse order', events: 'reverse', expected: 'rejected' }, { name: 'duplicate first decision', events: 'duplicate', expected: 'rejected' },
    { name: 'explicit rejection', events: 'reject', expected: 'rejected' }, { name: 'unknown is not approved', events: 'unknown', expected: 'pending' }],
  scope: [{ name: 'actual complete origin query', mutation: 'none', expected: 'passed' }, { name: 'overlapping route', mutation: 'overlap', expected: 'failed' },
    { name: 'missing terminal page', mutation: 'missing-page', expected: 'incomplete' }, { name: 'unavailable source', mutation: 'unavailable', expected: 'incomplete' },
    { name: 'half-open adjacent route', mutation: 'adjacent', expected: 'passed' }],
});
export const GENERIC_DRAFT_GENESIS_ROUTE_RUNNERS = freeze(Object.fromEntries(Object.keys(CASES).map(kind => [kind, {
  purpose: kind, algorithmVersion: NS + ':' + kind + ':1', inputSchemaDigest: hash(evalInputSchema), outputSchemaDigest: hash(evalOutputSchema), caseSetDigest: hash(CASES[kind]),
}])));

// An intent cannot hash its own field or the signatures which attest it.
// This fixed preimage binds the admitted module and exact finite route/scope;
// the separate full planDigest is signed by the root AND every route owner.
export function genericDraftGenesisRouteIntent(configuration) {
  return hash({ codec: 'LOCAL-GENESIS-INTENT.1', profile: PROFILE, nonce: configuration.nonce,
    identityIntentDigest: configuration.identityIntentDigest, moduleContractAdmissionDigest: configuration.moduleContractAdmissionDigest,
    genericRegistryDigest: configuration.genericRegistryDigest, genericProfileDigest: configuration.genericProfileDigest,
    routeBody: configuration.routeBody });
}

function validateBody(body, identity, at) {
  if (!shape(routeBodySchema, body)) return { status: 'failed', errors: ['closed_typed_route_shape'] };
  const errors = [], scope = body.scope;
  if (body.tenantId !== identity.tenantId || scope.tenantId !== identity.tenantId) errors.push('route_cross_tenant');
  if (!(identity.validFrom <= scope.validFrom && scope.validFrom <= at && at < scope.validUntil && scope.validUntil <= identity.validUntil)) errors.push('scope_window_not_current_and_bounded');
  const by = name => identity.rows.filter(x => x.table === name).map(x => x.row);
  for (const [selector, table] of [['siteIds', 'site'], ['legalEntityIds', 'legal_entity'], ['departmentIds', 'department'], ['positionIds', 'position'], ['principalIds', 'user_account']]) {
    for (const id of scope[selector]) if (!by(table).some(row => row.id === id && row.tenant_id === identity.tenantId && row.status === 'active')) errors.push('scope_parent_not_current:' + selector);
  }
  const people = new Set(), principals = new Set();
  for (const [n, node] of body.nodes.entries()) {
    const owner = identity.owners.find(x => x.principalId === node.principalId), account = by('user_account').find(x => x.id === node.principalId);
    if (node.stepNo !== n + 1 || !owner || !account || account.status !== 'active' || account.employee_id === null
        || !by('employee').some(x => x.id === account.employee_id && x.status === 'active') || !scope.principalIds.includes(node.principalId)
        || people.has(account?.employee_id) || principals.has(node.principalId)) errors.push('ordered_independent_current_owner_required');
    people.add(account?.employee_id); principals.add(node.principalId);
  }
  if (principals.size !== identity.owners.length || identity.owners.some(o => !principals.has(o.principalId))) errors.push('complete_configured_owner_cohort_required');
  return { status: errors.length ? 'failed' : 'passed', errors };
}
function simulate(body, events) {
  let step = 0; const trace = [];
  for (const event of events) {
    if (event.decision === 'unknown') { trace.push({ step, state: 'pending' }); continue; }
    if (event.principalId !== body.nodes[step]?.principalId || event.decision !== 'approved') return { status: 'rejected', trace: [...trace, { step, state: 'rejected' }] };
    trace.push({ step, state: 'approved' }); step++;
  }
  return { status: step === body.nodes.length ? 'approved' : 'pending', trace };
}
function scopeCheck(body, query) {
  if (query.status !== 'available' || query.terminalCursor !== null || query.totalCount !== query.rows.length || query.query.tenantId !== body.tenantId) return { status: 'incomplete', errors: ['complete_actual_scope_query_required'] };
  const scope = body.scope;
  const overlap = other => other.tenantId === body.tenantId && other.validFrom < scope.validUntil && scope.validFrom < other.validUntil
    && ['siteIds', 'legalEntityIds', 'departmentIds', 'positionIds', 'principalIds', 'targetKinds', 'purposes'].every(k => scope[k].some(x => other[k].includes(x)));
  return { status: query.rows.some(overlap) ? 'failed' : 'passed', errors: query.rows.some(overlap) ? ['actual_scope_conflict'] : [] };
}
function run(kind, body, identity, query, at) {
  const direct = kind === 'scope' ? scopeCheck(body, query) : validateBody(body, identity, at);
  const cases = CASES[kind].map(test => {
    let result, caseInput, actual;
    if (kind === 'validation') {
      const changed = copy(body);
      if (test.mutation === 'script') changed.nodes[0].condition = { kind: 'sql', text: 'select true' };
      if (test.mutation === 'missing-review') changed.requiredReviewKinds.pop();
      if (test.mutation === 'same-person') changed.nodes[1].principalId = changed.nodes[0].principalId;
      if (test.mutation === 'quorum') changed.nodes[0].requiredApprovals = 2;
      caseInput = { routeBody: changed, identity, at }; actual = validateBody(changed, identity, at); result = actual.status;
    } else if (kind === 'simulation') {
      let events = body.nodes.map(n => ({ principalId: n.principalId, decision: 'approved' }));
      if (test.events === 'partial') events.pop();
      if (test.events === 'reverse') events.reverse();
      if (test.events === 'duplicate') events.splice(1, 0, events[0]);
      if (test.events === 'reject') events[0].decision = 'rejected';
      if (test.events === 'unknown') events = [{ principalId: body.nodes[0].principalId, decision: 'unknown' }];
      caseInput = { routeBody: body, events }; actual = simulate(body, events); result = actual.status;
    } else {
      const changed = copy(query);
      if (test.mutation === 'overlap') { changed.rows.push(copy(body.scope)); changed.totalCount++; }
      if (test.mutation === 'missing-page') changed.terminalCursor = 'next';
      if (test.mutation === 'unavailable') changed.status = 'unavailable';
      if (test.mutation === 'adjacent') { const s = copy(body.scope); s.validFrom = s.validUntil; s.validUntil = '9999-12-31T23:59:59.999999Z'; changed.rows.push(s); changed.totalCount++; }
      caseInput = { routeBody: body, query: changed }; actual = scopeCheck(body, changed); result = actual.status;
    }
    return { name: test.name, inputBytes: coreCanonical(caseInput), expectedBytes: coreCanonical({ status: test.expected }), actualBytes: coreCanonical(actual), matched: result === test.expected };
  });
  return { kind, status: direct.status === 'passed' && cases.every(x => x.matched) ? 'passed' : direct.status === 'incomplete' ? 'incomplete' : 'failed', errors: [...direct.errors, ...cases.filter(x => !x.matched).map(x => 'case:' + x.name)], cases };
}
function base64(text) {
  must(typeof text === 'string' && text.length > 0 && /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/u.exec(text)?.[0] === text, 'canonical_base64_required');
  const binary = atob(text); must(btoa(binary) === text, 'canonical_base64_required'); return Uint8Array.from(binary, c => c.charCodeAt(0));
}
async function publicKey(spki) { return crypto.subtle.importKey('spki', base64(spki), { name: 'Ed25519' }, true, ['verify']); }
async function verify(key, signature, value) { return crypto.subtle.verify('Ed25519', key, base64(signature), new TextEncoder().encode(coreCanonical(value))); }
// Per-process protected LOCAL repository. A fresh caller configuration cannot
// reopen the same tenant/root genesis. Cross-process persistence is not claimed.
const repositories = new Map();
const actualGates = new WeakMap();
// A conditional state fence: the caller supplies the time from a subsequent
// genuine observer of the SAME identity origin. This performs no identity read.
export function assertActualGenericDraftAuthorityGateStateAt(gate, frame, observedAt) {
  const state = actualGates.get(gate); must(state, 'actual_generic_gate_required');
  return state(frame, observedAt);
}

export async function openGenericDraftAuthorityGenesisRoute({ signedConfiguration, trustedRootPublicKeySpkiBase64,
  expectedImplementationSHA256, expectedSupportImplementationPins, identityWitness, roleRegistry, boundedPlan, now, allocateId = () => crypto.randomUUID() }) {
  const registryBinding = captureGenericDraftAuthorityRegistry(roleRegistry).binding;
  const envelope = freeze(copy(signedConfiguration)), plan = freeze(copy(boundedPlan));
  const c = envelope.configuration;
  must(closed(envelope, ['configuration', 'signatureBase64']), 'signed_route_configuration_required');
  must(closed(c, ['configurationVersion', 'profile', 'rootDecisionSHA256', 'modelSHA256', 'implementationSHA256', 'identityIntentDigest', 'identityReadViewId',
    'routeBody', 'nonce', 'intentDigest', 'planDigest', 'moduleContractAdmissionDigest', 'genericRegistryDigest', 'genericProfileDigest', 'supportImplementationPins', 'validFrom', 'validUntil', 'schemaDigests', 'runnerAdoptions',
    'localSimulationOnly', 'enterpriseOwnershipVerified', 'productionExecutionAuthorized']), 'closed_route_configuration_required');
  must(c.genericRegistryDigest === registryBinding.registryDigest && c.genericProfileDigest === GENERIC_DRAFT_AUTHORITY_PROFILE_DIGEST, 'signed_actual_generic_registry_profile_required');
  must(closed(expectedSupportImplementationPins, ['profile', 'registry', 'ordinaryRequestProjector'])
    && Object.values(expectedSupportImplementationPins).every(digest)
    && same(c.supportImplementationPins, expectedSupportImplementationPins)
    && c.supportImplementationPins.registry === '936d2214c13ed6a410a96611ace9799715558aaf5a98f97e546315a22cb4ee39'
    && c.supportImplementationPins.ordinaryRequestProjector === GENERIC_DRAFT_AUTHORITY_PROFILE.ordinaryRequestProjector.implementationSHA256,
  'signed_host_observed_generic_support_implementations_required');
  must(c.configurationVersion === NS && c.profile === PROFILE && digest(c.rootDecisionSHA256) && digest(c.modelSHA256)
    && digest(expectedImplementationSHA256) && c.implementationSHA256 === expectedImplementationSHA256 && digest(c.identityIntentDigest)
    && uuid(c.identityReadViewId) && typeof c.nonce === 'string' && c.nonce.length > 0 && c.nonce.length <= 128 && c.intentDigest === genericDraftGenesisRouteIntent(c)
    && digest(c.moduleContractAdmissionDigest) && c.planDigest === hash(plan) && utc6(c.validFrom) && utc6(c.validUntil) && c.validFrom < c.validUntil
    && c.localSimulationOnly === true && c.enterpriseOwnershipVerified === false && c.productionExecutionAuthorized === false
    && same(c.schemaDigests, Object.fromEntries(Object.values(GENERIC_DRAFT_GENESIS_ROUTE_SCHEMAS).map(s => [s.$id, hash(s)])))
    && same(c.runnerAdoptions, GENERIC_DRAFT_GENESIS_ROUTE_RUNNERS), 'fixed_route_configuration_mismatch');
  must(typeof now === 'function' && typeof allocateId === 'function', 'trusted_local_clock_allocator_required');
  if (plan.schemaVersion === 'authority-bounded-genesis-plan.1') {
    validateLocalAuthorityMaterial('urn:mrpmes:auth416:bootstrap.plan', plan);
    must(plan.tenantId === c.routeBody.tenantId && plan.nonce === c.nonce && plan.intentDigest === c.intentDigest
      && plan.moduleContractAdmission.sha256 === c.moduleContractAdmissionDigest, 'exact_full_genesis_plan_binding_required');
  }
  const rootKey = await publicKey(trustedRootPublicKeySpkiBase64);
  must(await verify(rootKey, envelope.signatureBase64, c), 'external_local_route_adoption_signature_invalid');
  const rootRaw = new Uint8Array(await crypto.subtle.exportKey('raw', rootKey));
  const rootFingerprint = sha256(Array.from(rootRaw, b => b.toString(16).padStart(2, '0')).join(''));
  let enabled = true, lastTime = null, evaluating = false;
  const clock = () => { const t = now(); must(utc6(t) && (lastTime === null || lastTime <= t), 'trusted_route_clock_invalid'); lastTime = t; return t; };
  function identity() {
    const source = readLocalAuthorityIdentityWitness(identityWitness, 'bounded_genesis_identity_source');
    must(source.status === 'available' && source.identityIntentDigest === c.identityIntentDigest && source.readViewId === c.identityReadViewId
      && source.modelSHA256 === c.modelSHA256 && source.tenantId === c.routeBody.tenantId, 'current_verified_identity_source_required');
    const clockAt = clock();
    // The host clock can re-enter lifecycle operations. Re-read the opaque
    // source AFTER it returns; no callback follows this final admission check.
    const final = readLocalAuthorityIdentityWitness(identityWitness, 'bounded_genesis_identity_source');
    assertGenericDraftAuthorityRegistry(roleRegistry, registryBinding);
    must(final.status === 'available' && final.readViewId === source.readViewId && final.rowsDigest === source.rowsDigest,
      'identity_source_changed_during_route_clock');
    const at = final.observedThrough > clockAt ? final.observedThrough : clockAt;
    must(enabled && c.validFrom <= at && at < c.validUntil && source.validFrom <= c.validFrom && c.validUntil <= source.validUntil, 'route_anchor_or_window_unavailable');
    return { source: final, at };
  }
  const initial = identity();
  must(validateBody(c.routeBody, initial.source, initial.at).status === 'passed', 'typed_current_route_body_invalid');
  const repositoryKey = rootFingerprint + ':' + initial.source.tenantId.toLowerCase() + ':' + PROFILE;
  if (!repositories.has(repositoryKey)) repositories.set(repositoryKey, { published: null, generation: 0, busy: false, targetAttempt: null });
  const repository = repositories.get(repositoryKey);
  const allocated = new Set();
  const allocate = () => {
    const raw = allocateId(); must(uuid(raw), 'unique_local_route_uuid_required');
    const id = raw.toLowerCase(); must(!allocated.has(id), 'unique_local_route_uuid_required');
    allocated.add(id); return id;
  };
  const capability = Object.freeze({}), collectorCapability = Object.freeze({}), pending = new WeakMap();
  const registrations = Object.values(GENERIC_DRAFT_GENESIS_ROUTE_SCHEMAS).map(s => ({ id: allocate(), namespace: NS, kind: 'schema', state: 'active',
    schemaUri: s.$id, bytes: coreCanonical(s), digest: hash(s), createdAt: initial.at }));
  const adoptions = Object.entries(GENERIC_DRAFT_GENESIS_ROUTE_RUNNERS).map(([kind, body]) => ({ id: allocate(), namespace: NS, kind: 'runner_adoption', state: 'active',
    purpose: kind, body: copy(body), digest: hash(body), rootConfigurationDigest: hash(c), createdAt: initial.at, expiresAt: c.validUntil }));
  function query(excludeId = null) {
    const rows = repository.published && repository.published.route.id !== excludeId ? [copy(repository.published.route.body.scope)] : [];
    return { status: 'available', query: { tenantId: c.routeBody.tenantId, purpose: 'genesis.approval-route-conflict', selectors: copy(c.routeBody.scope) },
      readViewId: repositoryKey + ':' + repository.generation, rows, totalCount: rows.length, terminalCursor: null };
  }
  function requireSession(handle) {
    must(handle === capability, 'opaque_route_session_required'); const live = identity();
    return freeze({ tenantId: live.source.tenantId, provisionerId: live.source.provisionerId, mode: 'genesis',
      ownerPrincipalIds: live.source.owners.map(x => x.principalId), nonce: c.nonce, intentDigest: c.intentDigest, planDigest: c.planDigest,
      validFrom: c.validFrom, validUntil: c.validUntil, entryAllowlist: commands.map(x => x.command) });
  }
  function requireSourceSession(handle) {
    must(handle === collectorCapability, 'opaque_route_collector_required'); const live = identity();
    must(!repository.targetAttempt || repository.targetAttempt.state === 'committed', 'target_genesis_not_committed');
    return freeze({ mode: 'read-local-authority-targets', tenantId: live.source.tenantId, purposeCode: 'iam.current_graph',
      validFrom: c.validFrom, validUntil: c.validUntil });
  }
  function prepare(handle) {
    must(!evaluating && !repository.busy, 'route_preparation_busy'); evaluating = true;
    try {
      requireSession(handle); must(!repository.published, 'tenant_route_genesis_already_closed');
      const { source, at } = identity(), scopeQuery = query(), generation = repository.generation;
      const outputs = freeze(Object.keys(CASES).map(kind => {
        const input = { kind, routeBodyBytes: coreCanonical(c.routeBody), identitySourceBytes: coreCanonical(source), scopeQueryBytes: coreCanonical(scopeQuery), caseSetBytes: coreCanonical(CASES[kind]) };
        const output = run(kind, c.routeBody, source, scopeQuery, at);
        must(shape(evalInputSchema, input) && shape(evalOutputSchema, output), 'evaluation_io_schema_mismatch');
        return freeze({ id: allocate(), namespace: NS, kind, inputSchemaId: registrations.find(x => x.schemaUri === evalInputSchema.$id).id,
          outputSchemaId: registrations.find(x => x.schemaUri === evalOutputSchema.$id).id, runnerAdoptionId: adoptions.find(x => x.purpose === kind).id,
          inputBytes: coreCanonical(input), outputBytes: coreCanonical(output), digest: hash({ input, output }), createdAt: at, expiresAt: c.validUntil });
      }));
      must(outputs.every(x => JSON.parse(x.outputBytes).status === 'passed'), 'all_three_real_evaluations_must_pass');
      const verified = identity(); must(repository.generation === generation && !repository.published, 'route_origin_changed_during_evaluation');
      const token = Object.freeze({}), id = allocate();
      const challenge = freeze({ namespace: NS, purpose: 'publish_genesis_route', tenantId: c.routeBody.tenantId, nonce: c.nonce,
        intentDigest: c.intentDigest, planDigest: c.planDigest, moduleContractAdmissionDigest: c.moduleContractAdmissionDigest,
        routeId: id, routeBodyDigest: hash(c.routeBody), scopeDigest: hash(c.routeBody.scope), identityDigest: source.rowsDigest,
        evaluationDigests: outputs.map(x => ({ kind: x.kind, id: x.id, digest: x.digest })), adoptionDigest: hash(adoptions),
        configurationDigest: hash(c), validFrom: c.validFrom, validUntil: c.validUntil });
      identity();
      must(repository.generation === generation && !repository.published, 'generic_route_origin_changed_during_final_allocation');
      pending.set(token, { id, challenge, outputs, identityDigest: verified.source.rowsDigest, generation, signatures: new Map(), verifying: false,
        stages: [{ state: 'draft', at }, { state: 'validated', at: verified.at }] });
      return Object.freeze({ status: 'prepared', token, challenge, evaluations: outputs, ...flags });
    } finally { evaluating = false; }
  }
  async function decide(handle, token, principalId, signatureBase64) {
    requireSession(handle); const p = pending.get(token); must(p && !p.verifying && !p.signatures.has(principalId), 'current_distinct_route_decision_required');
    p.verifying = true;
    try {
      const before = identity(), owner = before.source.owners.find(x => x.principalId === principalId);
      must(owner && before.source.rowsDigest === p.identityDigest && repository.generation === p.generation && !repository.published, 'route_confirmation_source_changed');
      const statement = { ...copy(p.challenge), principalId, decision: 'approved' };
      must(await verify(await publicKey(owner.publicKeySpkiBase64), signatureBase64, statement), 'local_route_owner_signature_invalid');
      const after = identity(); must(after.source.rowsDigest === p.identityDigest && pending.get(token) === p
        && repository.generation === p.generation && !repository.published, 'route_confirmation_source_changed');
      p.signatures.set(principalId, freeze({ principalId, statementBytes: coreCanonical(statement), signatureBase64, verifiedAt: after.at }));
      p.stages.push({ state: 'owner_decision', principalId, at: after.at });
      return answer('verified', 'exact_route_and_three_evaluations_signed', { principalId });
    } finally { p.verifying = false; }
  }
  function publish(handle, token) {
    must(!repository.busy, 'route_publication_busy'); repository.busy = true;
    try {
      requireSession(handle); const p = pending.get(token); must(p && !p.verifying && !repository.published && repository.generation === p.generation, 'current_route_preparation_required');
      const { source, at } = identity(); must(source.rowsDigest === p.identityDigest && source.owners.every(o => p.signatures.has(o.principalId)), 'all_independent_route_owner_decisions_required');
      must(p.outputs.length === 3 && p.outputs.every(x => JSON.parse(x.outputBytes).status === 'passed' && at < x.expiresAt)
        && scopeCheck(c.routeBody, query()).status === 'passed', 'current_complete_three_evaluations_required');
      must(same(p.challenge.evaluationDigests, p.outputs.map(x => ({ kind: x.kind, id: x.id, digest: x.digest })))
        && same(p.outputs.map(x => x.kind), Object.keys(CASES)), 'signed_exact_evaluation_set_required');
      for (const evaluation of p.outputs) {
        const input = JSON.parse(evaluation.inputBytes), output = JSON.parse(evaluation.outputBytes);
        must(shape(evalInputSchema, input) && shape(evalOutputSchema, output) && input.kind === evaluation.kind && output.kind === evaluation.kind
          && hash({ input, output }) === evaluation.digest && same(JSON.parse(input.caseSetBytes), CASES[evaluation.kind])
          && same(JSON.parse(input.routeBodyBytes), c.routeBody)
          && evaluation.runnerAdoptionId === adoptions.find(x => x.purpose === evaluation.kind).id
          && evaluation.inputSchemaId === registrations.find(x => x.schemaUri === evalInputSchema.$id).id
          && evaluation.outputSchemaId === registrations.find(x => x.schemaUri === evalOutputSchema.$id).id,
        'actual_registered_evaluation_provenance_required');
      }
      const route = freeze({ namespace: NS, carrierKind: 'local_authority_genesis_route', id: p.id, version: '1', tenantId: source.tenantId,
        status: 'published', body: copy(c.routeBody), bodyDigest: hash(c.routeBody), scopeDigest: hash(c.routeBody.scope),
        validFrom: c.validFrom, validUntil: c.validUntil, nonce: c.nonce, intentDigest: c.intentDigest,
        nodes: c.routeBody.nodes.map(n => ({ stepNo: n.stepNo, principalId: n.principalId })),
        evaluations: p.outputs.map(x => ({ kind: x.kind, id: x.id, digest: x.digest, expiresAt: x.expiresAt })), adoptionDigest: hash(adoptions) });
      const publication = freeze({ route, schemaRegistrations: copy(registrations), runnerAdoptions: copy(adoptions), evaluations: copy(p.outputs),
        ownerDecisions: [...p.signatures.values()].map(copy), stages: [...p.stages, { state: 'published', at }], receiptId: allocate(),
        identitySource: source, configurationBytes: coreCanonical(envelope), planBytes: coreCanonical(plan), nativeBindingSatisfied: false, ...flags });
      const final = identity(); must(pending.get(token) === p && repository.generation === p.generation && !repository.published
        && final.source.rowsDigest === p.identityDigest, 'route_origin_changed_before_atomic_publication');
      repository.published = publication; repository.generation++; pending.delete(token);
      return answer('published', 'actual_local_route_atomically_installed', { publication });
    } finally { repository.busy = false; }
  }
  function readPublishedRoute(handle, lookup) {
    lookup = freeze(copy(lookup));
    if (handle === collectorCapability) requireSourceSession(handle); else requireSession(handle);
    const published = repository.published;
    must(published && lookup.tenantId === c.routeBody.tenantId && lookup.nonce === c.nonce && lookup.intentDigest === c.intentDigest
      && published.route.nonce === c.nonce && published.route.intentDigest === c.intentDigest, 'original_local_route_not_found');
    const live = identity(); must(live.source.rowsDigest === published.identitySource.rowsDigest && validateBody(published.route.body, live.source, live.at).status === 'passed'
      && published.evaluations.every(x => live.at < x.expiresAt), 'published_route_source_no_longer_current');
    const { body, ...projection } = published.route; return freeze(copy(projection));
  }
  function assessTargetRouteScope(handle, request, ruleIndex = null) {
    const s = handle === collectorCapability ? (requireSourceSession(handle), { tenantId: c.routeBody.tenantId, nonce: c.nonce,
      intentDigest: c.intentDigest, validFrom: c.validFrom, validUntil: c.validUntil }) : requireSession(handle);
    const projection = readPublishedRoute(handle, { tenantId: s.tenantId, nonce: s.nonce, intentDigest: s.intentDigest });
    const { source } = identity(), routeScope = repository.published.route.body.scope;
    must(closed(request, ['targetKey', 'targetKind', 'scope', 'validFrom', 'validUntil'])
      && ['policy_support', 'role', 'assignment'].includes(request.targetKind), 'exact_local_target_scope_request_required');
    must(plan.schemaVersion === 'authority-bounded-genesis-plan.1', 'full_auth416_plan_required_for_scope_assessment');
    const collection = request.targetKind === 'policy_support' ? plan.policies : request.targetKind === 'role' ? plan.roles : plan.assignments;
    const matches = collection.filter(x => x.clientKey === request.targetKey);
    must(matches.length === 1, 'actual_bounded_scope_target_required'); const target = matches[0];
    const body = request.targetKind === 'assignment' ? target : target.body;
    const originalScope = request.targetKind === 'role' ? body.rules[ruleIndex ?? 0]?.scope : body.scope;
    must(originalScope && same(originalScope, request.scope), 'actual_original_target_scope_required');
    validateLocalAuthorityMaterial('urn:mrpmes:auth416:scope.body', originalScope);
    must(originalScope.resourceKind === 'purchase_request' && originalScope.purposeCode === GENERIC_DRAFT_AUTHORITY_PROFILE.purposeCode, 'route_target_resource_or_purpose_outside');
    must(utc6(request.validFrom) && utc6(request.validUntil) && s.validFrom <= request.validFrom && request.validFrom < request.validUntil
      && request.validUntil <= s.validUntil && routeScope.validFrom <= request.validFrom && request.validUntil <= routeScope.validUntil,
      'target_window_outside_route');
    if (request.targetKind === 'assignment' || request.targetKind === 'policy_support') {
      must(body.validFrom <= request.validFrom && (body.validUntil === null || request.validUntil <= body.validUntil), 'target_body_window_not_covering_use');
    }
    const installationKind = request.targetKind === 'assignment' ? 'assignment' : 'role';
    const operation = installationKind === 'assignment' ? 'genesis.assignment.grant' : 'genesis.role.publish';
    must(routeScope.targetKinds.includes(installationKind) && routeScope.purposes.includes(operation)
      && same(routeScope.governanceCapabilities, ['govern', 'read']), 'target_kind_purpose_or_capability_outside_route');
    let entries;
    if (request.targetKind === 'policy_support') entries = body.entries;
    else if (request.targetKind === 'role') entries = body.rules.map(r => r.entry);
    else {
      const roles = plan.roles.filter(r => r.clientKey === body.roleClientKey); must(roles.length === 1, 'assignment_scope_role_parent_missing');
      entries = roles[0].body.rules.map(r => r.entry);
    }
    must(Array.isArray(entries) && entries.length > 0 && entries.every(e => e.kind === 'command' && e.version === GENERIC_DRAFT_AUTHORITY_PROFILE.entryVersion
      && routeScope.governanceEntries.some(r => r.command === e.code)), 'target_governance_entry_outside_route');
    const lower = x => x.toLowerCase(), unique = xs => [...new Set(xs.map(lower))].sort();
    const subset = (values, upper, reason) => { must(values.every(v => upper.some(x => lower(x) === lower(v))), reason); };
    const by = table => source.rows.filter(x => x.table === table).map(x => x.row);
    const parent = (table, id) => { const rows = by(table).filter(x => lower(x.id) === lower(id) && x.status === 'active' && lower(x.tenant_id) === lower(s.tenantId));
      must(rows.length === 1, 'scope_parent_missing_or_inactive:' + table); return rows[0]; };
    const selectors = originalScope.selectors;
    must(selectors.length > 0 && !selectors.some(x => x.kind === 'tenant_all'), 'explicit_tenant_all_exceeds_finite_route');
    must(!selectors.some(x => x.kind === 'subject'), 'route_scope_subject_resolution_incomplete');
    const sites = unique(selectors.filter(x => x.kind === 'site').map(x => x.id));
    const departments = unique(selectors.filter(x => x.kind === 'department').map(x => x.id));
    const employees = unique(selectors.filter(x => x.kind === 'employee').map(x => x.id));
    must(sites.length + departments.length + employees.length > 0, 'nonempty_resolved_scope_required');
    subset(sites, routeScope.siteIds, 'target_site_outside_route');
    subset(departments, routeScope.departmentIds, 'target_department_outside_route');
    for (const site of sites) parent('site', site);
    const departmentRows = departments.map(id => parent('department', id));
    const employeeRows = employees.map(id => parent('employee', id));
    const employeeDepartments = employeeRows.map(x => parent('department', x.department_id));
    subset(employeeDepartments.map(x => x.id), routeScope.departmentIds, 'target_employee_department_outside_route');
    const derivedSites = unique([...departmentRows, ...employeeDepartments].map(x => x.site_id));
    for (const site of derivedSites) parent('site', site);
    subset(derivedSites, routeScope.siteIds, 'resolved_target_site_outside_route');
    const effectiveSites = sites.length ? sites.filter(id => !derivedSites.length || derivedSites.includes(id)) : derivedSites;
    must(effectiveSites.length > 0, 'empty_site_scope_intersection');
    const effectiveDepartments = unique(routeScope.departmentIds.filter(id => {
      const row = parent('department', id);
      return effectiveSites.includes(lower(row.site_id)) && (!departments.length || departments.includes(lower(id)))
        && (!employeeDepartments.length || employeeDepartments.some(x => lower(x.id) === lower(id)));
    }));
    must(effectiveDepartments.length > 0, 'empty_department_scope_intersection');
    const effectivePositions = unique(routeScope.positionIds.filter(id => effectiveDepartments.includes(lower(parent('position', id).department_id))));
    must(effectivePositions.length > 0, 'empty_position_cap_intersection');
    const effectivePrincipals = unique(routeScope.principalIds.filter(id => {
      const account = parent('user_account', id); if (!uuid(account.employee_id)) return false;
      const employee = parent('employee', account.employee_id);
      return effectiveDepartments.includes(lower(employee.department_id)) && (!employees.length || employees.includes(lower(employee.id)));
    }));
    subset(plan.existingPrincipalIds, routeScope.principalIds, 'plan_principal_outside_route');
    must(effectivePrincipals.length > 0, 'empty_principal_scope_intersection');
    if (request.targetKind === 'assignment') subset([body.userId], effectivePrincipals, 'assignment_principal_outside_route');
    const legalEntities = unique(routeScope.legalEntityIds); for (const id of legalEntities) parent('legal_entity', id);
    const final = identity(); must(final.source.rowsDigest === source.rowsDigest && readPublishedRoute(handle, { tenantId: s.tenantId, nonce: s.nonce, intentDigest: s.intentDigest }).bodyDigest === projection.bodyDigest,
      'scope_or_route_source_changed_during_assessment');
    const result = { namespace: 'LOCAL-GENERIC-DRAFT-AUTHORITY-ROUTE-SCOPE-ASSESSMENT.1', tenantId: s.tenantId, targetKey: request.targetKey, targetKind: request.targetKind,
      targetBodyDigest: hash(body), originalScopeDigest: hash(originalScope), routeId: projection.id, routeVersion: projection.version,
      routeBodyDigest: projection.bodyDigest, routeScopeDigest: projection.scopeDigest, identityReadViewId: source.readViewId, identityRowsDigest: source.rowsDigest,
      effectiveCaps: { siteIds: effectiveSites, legalEntityIds: legalEntities, departmentIds: effectiveDepartments, positionIds: effectivePositions,
        principalIds: request.targetKind === 'assignment' ? [lower(body.userId)] : effectivePrincipals, installationTargetKind: installationKind,
        installationPurpose: operation, governanceEntries: routeScope.governanceEntries.filter(e => entries.some(x => x.code === e.command)),
        governanceCapabilities: ['govern', 'read'], validFrom: request.validFrom, validUntil: request.validUntil },
      selectionModes: { site: sites.length ? 'explicit_subset_intersected' : 'resolved_from_actual_directory',
        department: departments.length || employees.length ? 'explicit_or_resolved_subset_intersected' : 'inherited_route_cap_intersected',
        principal: request.targetKind === 'assignment' || employees.length ? 'explicit_or_resolved_subset_intersected' : 'inherited_route_cap_intersected',
        legalEntity: 'not_expressed_by_original_scope_inherit_cap_and_require_execution_context',
        position: 'not_expressed_by_original_scope_inherit_cap_and_require_current_employment' },
      dimensionSubjects: { site: 'business_purchase_request_site', legalEntity: 'business_purchase_request_legal_entity',
        department: 'actor_current_organization', principal: 'authorization_subject_account', position: 'actor_current_employment_position' },
      requiredExecutionEvidence: ['current_organization', 'current_employment_position', 'business_legal_entity_context', 'complete_seven_semantic_sets'],
      perRuleCaps: [],
      consumerMustEnforceIntersection: true, currentEmploymentVerified: false, authorityDecisionProduced: false, nativeBindingSatisfied: false, ...flags };
    if (request.targetKind === 'role' && ruleIndex === null) {
      const all = [result, ...body.rules.slice(1).map((rule, index) => assessTargetRouteScope(handle, { ...request, scope: rule.scope }, index + 1))];
      result.perRuleCaps = all.map((assessment, index) => ({ ruleKey: body.rules[index].ruleKey, originalScopeDigest: assessment.originalScopeDigest,
        ...Object.fromEntries(['siteIds', 'legalEntityIds', 'departmentIds', 'positionIds', 'principalIds'].map(k => [k, copy(assessment.effectiveCaps[k])])) }));
      for (const k of ['siteIds', 'legalEntityIds', 'departmentIds', 'positionIds', 'principalIds']) result.effectiveCaps[k] = unique(all.flatMap(x => x.effectiveCaps[k]));
      result.selectionModes.site = 'per_rule_caps_and_original_rule_scope_must_both_apply';
      result.selectionModes.department = 'per_rule_caps_and_original_rule_scope_must_both_apply';
    }
    must(shape(GENERIC_DRAFT_ROUTE_TARGET_SCOPE_ASSESSMENT_SCHEMA, result), 'typed_route_scope_assessment_invalid'); return freeze(result);
  }
  function requireTargetRouteScope(handle, request) { return assessTargetRouteScope(handle, freeze(copy(request))); }
  function assessScopedGovernanceUse(handle, input) {
    input = freeze(copy(input));
    requireSourceSession(handle);
    must(closed(input, ['consumerProfile', 'roleTargetKey', 'assignmentTargetKey', 'ruleKey', 'context'])
      && input.consumerProfile === 'LOCAL-GENERIC-DRAFT-SCOPE-CONSUMER.1', 'known_scope_enforcing_consumer_required');
    const context = input.context;
    must(closed(context, ['actorId', 'siteId', 'legalEntityId', 'departmentId', 'positionId', 'entry'])
      && ['actorId', 'siteId', 'legalEntityId', 'departmentId', 'positionId'].every(k => uuid(context[k]))
      && closed(context.entry, ['command', 'unit', 'av']), 'complete_candidate_scope_context_required');
    const lookup = { tenantId: c.routeBody.tenantId, nonce: c.nonce, intentDigest: c.intentDigest };
    readPublishedRoute(handle, lookup);
    const publication = repository.targetAttempt?.state === 'committed' ? repository.targetAttempt.result : null;
    must(publication?.scopeBindings?.namespace === 'LOCAL-GENERIC-DRAFT-AUTHORITY-TARGET-SCOPE-BINDINGS.1'
      && publication.scopeBindings.consumerMustEnforceAllApplicableBindings === true, 'scope_bound_target_publication_required');
    const role = plan.roles.find(x => x.clientKey === input.roleTargetKey), assignment = plan.assignments.find(x => x.clientKey === input.assignmentTargetKey);
    must(role && assignment && assignment.roleClientKey === role.clientKey && assignment.userId.toLowerCase() === context.actorId.toLowerCase(), 'same_role_assignment_and_subject_required');
    const rules = role.body.rules.filter(x => x.ruleKey === input.ruleKey); must(rules.length === 1, 'exact_scoped_rule_required'); const rule = rules[0];
    must(rule.policy.kind === 'created_in_genesis_plan', 'existing_policy_current_source_required');
    const support = plan.policies.find(x => x.clientKey === rule.policy.policyClientKey); must(support, 'actual_policy_support_required');
    const checked = [['role', role.clientKey], ['assignment', assignment.clientKey], ['policy_support', support.clientKey]].map(([kind, key]) => {
      const bindings = publication.scopeBindings.bindings.filter(x => x.targetKind === kind && x.targetKey === key); must(bindings.length === 1, 'all_applicable_scope_bindings_required');
      const saved = bindings[0], a = saved.assessment;
      const original = kind === 'role' ? role.body.rules[0].scope : kind === 'assignment' ? assignment.scope : support.body.scope;
      const fresh = requireTargetRouteScope(handle, { targetKey: key, targetKind: kind, scope: original,
        validFrom: a.effectiveCaps.validFrom, validUntil: a.effectiveCaps.validUntil });
      must(hash(fresh) === saved.scopeAssessmentDigest && hash(a) === saved.scopeAssessmentDigest, 'current_scope_binding_required');
      if (kind === 'role') { const perRule = a.perRuleCaps.find(x => x.ruleKey === rule.ruleKey); must(perRule, 'exact_per_rule_scope_binding_required');
        return { ...copy(a.effectiveCaps), ...copy(perRule) }; }
      return a.effectiveCaps;
    });
    const lower = x => x.toLowerCase(), within = (key, value) => checked.every(caps => Array.isArray(caps[key]) && caps[key].some(x => lower(x) === lower(value)));
    const capChecks = [['siteIds', context.siteId], ['legalEntityIds', context.legalEntityId], ['departmentIds', context.departmentId],
      ['positionIds', context.positionId], ['principalIds', context.actorId]].every(([key, value]) => within(key, value));
    const entryWithin = checked.every(caps => caps.governanceEntries.some(x => same(x, context.entry)) && caps.governanceCapabilities.includes('govern'))
      && rule.entry.kind === 'command' && rule.entry.code === context.entry.command && rule.entry.version === GENERIC_DRAFT_AUTHORITY_PROFILE.entryVersion;
    const live = identity(), account = live.source.rows.find(x => x.table === 'user_account' && lower(x.row.id) === lower(context.actorId))?.row;
    if (!checked.every(caps => caps.validFrom <= live.at && live.at < caps.validUntil)) return answer('outside', 'scope_binding_not_current',
      { scopeIntersectionWithin: false, authorityDecisionProduced: false });
    const originalMatches = scope => {
      const groups = new Map(); for (const selector of scope.selectors) { if (!groups.has(selector.kind)) groups.set(selector.kind, []); groups.get(selector.kind).push(selector.id); }
      return [...groups].every(([kind, values]) => kind === 'site' ? values.some(x => lower(x) === lower(context.siteId))
        : kind === 'department' ? values.some(x => lower(x) === lower(context.departmentId))
          : kind === 'employee' && uuid(account?.employee_id) ? values.some(x => lower(x) === lower(account.employee_id)) : false);
    };
    const originalChecks = [rule.scope, assignment.scope, support.body.scope].every(originalMatches);
    if (!capChecks || !entryWithin || !originalChecks) return answer('outside', 'original_scope_and_route_caps_intersection_rejected', { scopeIntersectionWithin: false, authorityDecisionProduced: false });
    // Context IDs are candidate values. Directory existence and a bounded
    // intersection do not prove employment, legal context or full current IAM.
    return answer('incomplete', 'scope_intersection_within_current_authority_evidence_still_required', { scopeIntersectionWithin: true,
      authorityDecisionProduced: false, currentEmploymentVerified: false, requiredExecutionEvidence: copy(GENERIC_DRAFT_ROUTE_TARGET_SCOPE_ASSESSMENT_SCHEMA.properties.requiredExecutionEvidence.const) });
  }
  const targetFenceFrames = new WeakMap();
  function qualifiedTargetFence(handle, claim, options, currentRead) {
    // Snapshot untrusted data BEFORE any clock/source callback. The claim itself
    // remains an opaque identity and is never reconstructed from serialized data.
    options = freeze(copy(options));
    must(closed(options, ['notBefore', 'scopeRequests']) && utc6(options.notBefore) && Array.isArray(options.scopeRequests), 'typed_final_target_fence_request_required');
    const session = currentRead ? (requireSourceSession(handle), { tenantId: c.routeBody.tenantId, nonce: c.nonce,
      intentDigest: c.intentDigest, planDigest: c.planDigest, validUntil: c.validUntil }) : requireSession(handle);
    const attempt = repository.targetAttempt, requiredState = currentRead ? 'committed' : 'claimed';
    must(attempt && (currentRead || attempt.claim === claim) && attempt.state === requiredState, 'current_target_claim_required_for_final_fence');
    const snapshotDigest = currentRead ? hash(attempt.result) : null;
    const fullPlan = plan.schemaVersion === 'authority-bounded-genesis-plan.1';
    const expected = fullPlan ? [...plan.policies.map(x => ['policy_support', x.clientKey]), ...plan.roles.map(x => ['role', x.clientKey]),
      ...plan.assignments.map(x => ['assignment', x.clientKey])] : [];
    const assessments = options.scopeRequests.map(item => {
      must(closed(item, ['request', 'scopeAssessmentDigest']) && digest(item.scopeAssessmentDigest), 'complete_final_scope_binding_required');
      const assessment = requireTargetRouteScope(handle, item.request);
      must(hash(assessment) === item.scopeAssessmentDigest, 'final_scope_assessment_changed'); return assessment;
    });
    const keys = assessments.map(a => a.targetKind + ':' + a.targetKey).sort();
    must(new Set(keys).size === keys.length && same(keys, expected.map(([kind, key]) => kind + ':' + key).sort()), 'all_plan_scopes_required_at_final_fence');
    // This is the LAST qualified external observation. identity() rechecks its
    // own private anchor after the clock and child-source callbacks. Everything
    // below is a pure check/copy; no clock, port, allocator or caller runs here.
    const final = identity();
    must(repository.targetAttempt === attempt && (currentRead || attempt.claim === claim) && attempt.state === requiredState
      && final.at >= options.notBefore && final.at < session.validUntil
      && assessments.every(a => a.effectiveCaps.validFrom <= final.at && final.at < a.effectiveCaps.validUntil),
    'target_anchor_claim_or_scope_changed_at_final_fence');
    const result = freeze({ namespace: currentRead ? 'LOCAL-GENERIC-DRAFT-TARGET-CURRENT-READ-FENCE.1' : 'LOCAL-GENERIC-DRAFT-TARGET-ADOPTION-FENCE.1', observedAt: final.at, tenantId: session.tenantId,
      nonce: session.nonce, intentDigest: session.intentDigest, planDigest: session.planDigest,
      routeId: repository.published.route.id, routeBodyDigest: repository.published.route.bodyDigest,
      identityReadViewId: final.source.readViewId, identityRowsDigest: final.source.rowsDigest,
      scopeSetDigest: hash(assessments), fullPlanScopeValidated: fullPlan, ...(currentRead ? { targetSnapshotDigest: snapshotDigest } : {}), ...flags });
    targetFenceFrames.set(result, { attempt, requiredState, generation: repository.generation,
      snapshotDigest, validUntil: [c.validUntil, session.validUntil, ...assessments.map(a => a.effectiveCaps.validUntil)].sort()[0] });
    return result;
  }
  function requireLiveTargetFence(handle, claim, options) { return qualifiedTargetFence(handle, claim, options, false); }
  function requireCurrentReadFence(handle, options) { return qualifiedTargetFence(handle, null, options, true); }
  const gate = Object.freeze({ requireSession, requireSourceSession, requireTargetRouteScope, requireLiveTargetFence, requireCurrentReadFence,
    claimGenesis(handle, context) {
      context = freeze(copy(context));
      const s = requireSession(handle); readPublishedRoute(handle, { tenantId: s.tenantId, nonce: s.nonce, intentDigest: s.intentDigest });
      must(closed(context, ['namespace', 'tenantId', 'nonce', 'intentDigest', 'planDigest']) && context.namespace === 'LOCAL-GENERIC-DRAFT-AUTHORITY-TARGET-MATERIALS.1'
        && context.tenantId === s.tenantId && context.nonce === s.nonce && context.intentDigest === s.intentDigest && context.planDigest === s.planDigest,
        'exact_target_genesis_claim_required');
      must(repository.targetAttempt === null, 'tenant_target_genesis_already_attempted');
      const claim = Object.freeze({});
      repository.targetAttempt = { claim, context: freeze(copy(context)), state: 'claimed', result: null, safeErrorCode: null };
      return claim;
    },
    commitGenesis(handle, claim, install, originalResult) {
      const s = requireSession(handle), attempt = repository.targetAttempt;
      must(attempt && attempt.claim === claim && attempt.state === 'claimed' && typeof install === 'function', 'opaque_current_target_claim_required');
      // Copy/validate the entire public result BEFORE either private pointer is
      // swapped. The trusted synchronous install callback only swaps references.
      const preparedResult = freeze(copy(originalResult));
      must(preparedResult.namespace === 'LOCAL-GENERIC-DRAFT-AUTHORITY-TARGET-MATERIALS.1' && preparedResult.nativeBindingSatisfied === false,
        'explicit_local_target_result_required');
      let finalInstallFence = null;
      if (plan.schemaVersion === 'authority-bounded-genesis-plan.1') {
        must(preparedResult.scopeBindings?.namespace === 'LOCAL-GENERIC-DRAFT-AUTHORITY-TARGET-SCOPE-BINDINGS.1', 'scope_bound_publication_required_at_commit');
        const bindings = preparedResult.scopeBindings.bindings;
        must(Array.isArray(bindings), 'complete_publication_scope_bindings_required');
        const scopes = bindings.map(binding => {
          const a = binding.assessment, collection = binding.targetKind === 'policy_support' ? plan.policies : binding.targetKind === 'role' ? plan.roles : plan.assignments;
          const target = collection.find(x => x.clientKey === binding.targetKey); must(target && a && hash(a) === binding.scopeAssessmentDigest, 'actual_final_publication_scope_required');
          const scope = binding.targetKind === 'role' ? target.body.rules[0].scope : binding.targetKind === 'assignment' ? target.scope : target.body.scope;
          return { request: { targetKey: binding.targetKey, targetKind: binding.targetKind, scope, validFrom: a.effectiveCaps.validFrom, validUntil: a.effectiveCaps.validUntil },
            scopeAssessmentDigest: binding.scopeAssessmentDigest };
        });
        const times = (preparedResult.records ?? []).flatMap(r => [r.createdAt, r.body?.decidedAt]).filter(utc6);
        const notBefore = times.reduce((a, b) => a > b ? a : b, s.validFrom);
        finalInstallFence = requireLiveTargetFence(handle, claim, { notBefore, scopeRequests: scopes });
      } else readPublishedRoute(handle, { tenantId: s.tenantId, nonce: s.nonce, intentDigest: s.intentDigest });
      must(repository.targetAttempt === attempt && attempt.state === 'claimed', 'target_claim_changed_before_publication');
      attempt.state = 'committing';
      try {
        install(finalInstallFence);
        attempt.result = preparedResult; attempt.state = 'committed';
        return preparedResult;
      } catch (error) { attempt.state = 'aborted'; attempt.safeErrorCode = 'target_pointer_install_failed'; throw error; }
    },
    abortGenesis(handle, claim, detail) {
      // Revocation must still permit the original opaque installer to discard
      // its unpublished attempt. This grants no read or active-state write.
      must(handle === capability, 'opaque_route_session_required'); const attempt = repository.targetAttempt;
      must(attempt && attempt.claim === claim && attempt.state === 'claimed', 'opaque_current_target_claim_required');
      must(closed(detail, ['safeErrorCode']) && typeof detail.safeErrorCode === 'string' && detail.safeErrorCode.length <= 128, 'safe_abort_reason_required');
      attempt.state = 'aborted'; attempt.safeErrorCode = detail.safeErrorCode;
      return answer('aborted', 'target_genesis_attempt_preserved_without_publication');
    },
    readGenesisOriginal(handle, lookup) {
      if (handle === collectorCapability) requireSourceSession(handle); else requireSession(handle);
      readPublishedRoute(handle, lookup); const attempt = repository.targetAttempt;
      return attempt?.state === 'committed' ? answer('completed', 'original_target_genesis_result', { original: attempt.result })
        : answer(attempt?.state === 'claimed' || attempt?.state === 'committing' ? 'processing' : 'not_found', 'no_committed_target_genesis_result');
    },
    async verifyOwnerDecision(handle, challenge, signature) {
    challenge = freeze(copy(challenge));
    const s = requireSession(handle), { source } = identity();
    must(plan.schemaVersion === 'authority-bounded-genesis-plan.1', 'full_auth416_plan_required_for_target_decision');
    must(challenge.namespace === 'LOCAL-GENERIC-DRAFT-AUTHORITY-TARGET-MATERIALS.1' && challenge.profile === PROFILE && challenge.tenantId === s.tenantId
      && challenge.mode === 'genesis' && challenge.nonce === s.nonce && challenge.intentDigest === s.intentDigest && challenge.planDigest === s.planDigest
      && challenge.decision === 'approved' && utc6(challenge.validUntil) && challenge.validUntil <= s.validUntil,
    'bounded_target_decision_required');
    const projection = readPublishedRoute(handle, { tenantId: s.tenantId, nonce: s.nonce, intentDigest: s.intentDigest });
    must(challenge.routeDigest === hash(projection), 'target_route_digest_mismatch');
    const targets = [...(plan.roles ?? []).map(t => ({ key: t.clientKey, kind: 'role', body: t.body, scope: t.body.rules[0]?.scope })),
      ...(plan.assignments ?? []).map(t => ({ key: t.clientKey, kind: 'assignment', body: t, scope: t.scope }))];
    const target = targets.filter(t => t.key === challenge.targetKey);
    must(target.length === 1 && challenge.bodyDigest === hash(target[0].body) && challenge.scopeDigest === hash(target[0].scope),
      'exact_bounded_plan_target_required');
    must(utc6(challenge.scopeAssessmentValidFrom) && utc6(challenge.scopeAssessmentValidUntil)
      && challenge.scopeAssessmentValidUntil <= challenge.validUntil, 'signed_scope_assessment_window_required');
    const scopeRequest = { targetKey: challenge.targetKey, targetKind: target[0].kind, scope: target[0].scope,
      validFrom: challenge.scopeAssessmentValidFrom, validUntil: challenge.scopeAssessmentValidUntil };
    must(hash(requireTargetRouteScope(handle, scopeRequest)) === challenge.scopeAssessmentDigest, 'signed_actual_route_scope_assessment_required');
    const signatureAt = identity().at;
    must(challenge.scopeAssessmentValidFrom <= signatureAt && signatureAt < challenge.scopeAssessmentValidUntil, 'current_target_scope_window_required');
    const owner = source.owners.find(x => x.principalId === challenge.principalId); must(owner, 'current_target_owner_required');
    const verified = await verify(await publicKey(owner.publicKeySpkiBase64), signature, challenge);
    requireSession(handle); readPublishedRoute(handle, { tenantId: s.tenantId, nonce: s.nonce, intentDigest: s.intentDigest });
    must(hash(requireTargetRouteScope(handle, scopeRequest)) === challenge.scopeAssessmentDigest, 'target_scope_changed_during_signature_verification');
    const verifiedAt = identity().at;
    must(challenge.scopeAssessmentValidFrom <= verifiedAt && verifiedAt < challenge.scopeAssessmentValidUntil, 'target_scope_expired_during_signature_verification');
    return verified;
  } });
  actualGates.set(gate, (frame, observedAt) => {
    const saved = targetFenceFrames.get(frame);
    must(saved && utc6(observedAt) && frame.observedAt <= observedAt && observedAt < saved.validUntil
      && enabled && c.validFrom <= observedAt && repository.targetAttempt === saved.attempt
      && repository.generation === saved.generation && saved.attempt.state === saved.requiredState
      && repository.published?.route.id === frame.routeId
      && repository.published.route.bodyDigest === frame.routeBodyDigest
      && (saved.snapshotDigest === null || hash(saved.attempt.result) === saved.snapshotDigest),
    'generic_gate_state_changed_after_observation');
    assertGenericDraftAuthorityRegistry(roleRegistry, registryBinding);
    return frame;
  });
  identity(); // Allocation callbacks cannot leave a successfully opened retired registry.
  return Object.freeze({ host: Object.freeze({ sessionCapability: capability, collectorCapability, prepare, decide, publish,
    observeOrigin(handle) {
      requireSession(handle);
      const attempts = repository.targetAttempt ? [{ context: copy(repository.targetAttempt.context), state: repository.targetAttempt.state }] : [];
      return freeze({ namespace: NS, tenantId: c.routeBody.tenantId, rootFingerprint, repositoryGeneration: repository.generation,
        routeQuery: query(), targetQuery: { purpose: 'tenant.target-genesis-attempts', tenantId: c.routeBody.tenantId,
          rows: attempts, totalCount: attempts.length, terminalCursor: null }, ...flags });
    },
    revoke() { enabled = false; }, inspect() { return freeze({ namespace: NS, configurationBytes: coreCanonical(envelope), schemaRegistrations: copy(registrations), runnerAdoptions: copy(adoptions),
      publication: repository.published ? copy(repository.published) : null, ...flags }); } }),
  gate, reader: Object.freeze({ readPublishedRoute, assessScopedGovernanceUse, original(handle, lookup) {
    try { readPublishedRoute(handle, lookup); return answer('completed', 'original_local_route_publication', { publication: copy(repository.published) }); }
    catch (error) { return answer('unavailable', error.message); }
  } }) });
}

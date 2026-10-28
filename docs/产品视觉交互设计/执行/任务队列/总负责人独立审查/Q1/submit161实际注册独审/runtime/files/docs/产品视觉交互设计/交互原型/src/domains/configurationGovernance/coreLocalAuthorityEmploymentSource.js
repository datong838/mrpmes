import { coreCanonical, coreCopy } from './corePurchaseCodec.js';
import { sha256 } from './localDigest.js';
import { isCalendarDate } from '../../shared/calendarTime.js';
import { readLocalAuthorityIdentityWitness } from './coreLocalAuthorityIdentitySource.js';

const NS = 'LOCAL-CURRENT-EMPLOYMENT-SOURCE.1';
const origins = new Map();
const services = new WeakMap();
export function inspectActualLocalAuthorityEmploymentSource(service) {
  const state = services.get(service); if (!state) throw Error('actual_registered_employment_service_required');
  return state.configuration();
}
export function assertActualLocalAuthorityEmploymentFrame(service, frame, observedAt) {
  const state = services.get(service); if (!state) throw Error('actual_registered_employment_service_required');
  return state.assert(frame, observedAt);
}
const freeze = x => { if (x && typeof x === 'object') { Object.values(x).forEach(freeze); Object.freeze(x); } return x; };
const hash = x => sha256(coreCanonical(x));
const must = (x, why) => { if (!x) throw Error(why); };
const closed = (x, keys) => x && typeof x === 'object' && !Array.isArray(x) && Object.keys(x).sort().join('|') === [...keys].sort().join('|');
const uuid = x => typeof x === 'string' && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iu.exec(x)?.[0] === x;
const utc6 = x => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z$/u.exec(x)?.[0] === x
  && +x.slice(0, 4) > 0 && isCalendarDate(x.slice(0, 10)) && +x.slice(11, 13) < 24 && +x.slice(14, 16) < 60 && +x.slice(17, 19) < 60;
const flags = { localSimulationOnly: true, enterpriseOwnershipVerified: false, productionExecutionAuthorized: false, nativeBindingSatisfied: false };
const fields = ['id', 'tenantId', 'actorId', 'employeeId', 'departmentId', 'positionId', 'legalEntityId', 'siteId', 'validFrom', 'validUntil'];
export const LOCAL_EMPLOYMENT_SOURCE_SCHEMA = freeze({
  $schema: 'https://json-schema.org/draft/2020-12/schema', $id: 'urn:mrpmes:local:current-employment:1',
  type: 'object', additionalProperties: false, required: fields,
  properties: Object.fromEntries(fields.map(k => [k, { type: 'string', format: k.endsWith('Id') || k === 'id' ? 'uuid' : 'date-time' }])),
});
function bytes(s) {
  must(typeof s === 'string' && s.length > 0 && /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/u.test(s), 'canonical_base64_required');
  const raw = atob(s); must(btoa(raw) === s, 'canonical_base64_required'); return Uint8Array.from(raw, c => c.charCodeAt(0));
}

// Explicit, signed synthetic employment facts are separate records from the
// identity directory. No employee.department_id inference, native 837/841 row,
// enterprise claim, or authorization decision is produced by this service.
export async function openLocalAuthorityEmploymentSource({ signedConfiguration, trustedRootPublicKeySpkiBase64,
  expectedImplementationSHA256, identityWitness, now }) {
  const envelope = freeze(coreCopy(signedConfiguration));
  must(closed(envelope, ['configuration', 'signatureBase64']), 'signed_employment_configuration_required');
  const c = envelope.configuration;
  must(closed(c, ['namespace', 'namespaceId', 'tenantId', 'implementationSHA256', 'schemaDigest', 'identityReadViewId', 'identityRowsDigest',
    'validFrom', 'validUntil', 'assignments', 'localSimulationOnly', 'enterpriseOwnershipVerified', 'productionExecutionAuthorized'])
    && c.namespace === NS && uuid(c.namespaceId) && uuid(c.tenantId) && uuid(c.identityReadViewId)
    && /^[0-9a-f]{64}$/u.test(expectedImplementationSHA256) && c.implementationSHA256 === expectedImplementationSHA256
    && c.schemaDigest === hash(LOCAL_EMPLOYMENT_SOURCE_SCHEMA) && /^[0-9a-f]{64}$/u.test(c.identityRowsDigest)
    && utc6(c.validFrom) && utc6(c.validUntil) && c.validFrom < c.validUntil && Array.isArray(c.assignments) && c.assignments.length > 0
    && c.localSimulationOnly === true && c.enterpriseOwnershipVerified === false && c.productionExecutionAuthorized === false && typeof now === 'function',
  'bounded_local_employment_configuration_required');
  const key = await crypto.subtle.importKey('spki', bytes(trustedRootPublicKeySpkiBase64), { name: 'Ed25519' }, false, ['verify']);
  must(await crypto.subtle.verify('Ed25519', key, bytes(envelope.signatureBase64), new TextEncoder().encode(coreCanonical(c))), 'employment_signature_invalid');
  const originKey = hash({ root: trustedRootPublicKeySpkiBase64, tenantId: c.tenantId.toLowerCase(), namespaceId: c.namespaceId.toLowerCase() });
  must(!origins.has(originKey), 'employment_origin_already_initialized');
  let active = true, epoch = 1n, lastTime = null;
  const rows = new Map(), retired = new Set(), frames = new WeakMap(), collector = Object.freeze({}), manager = Object.freeze({});
  function current() {
    const at = now(); must(utc6(at) && (lastTime === null || lastTime <= at), 'employment_monotonic_clock_required');
    const identity = readLocalAuthorityIdentityWitness(identityWitness, 'bounded_genesis_identity_source');
    // Last external observation; everything below is private state validation.
    const observedAt = identity.observedThrough;
    must(active && identity.status === 'available' && identity.tenantId === c.tenantId && identity.readViewId === c.identityReadViewId
      && identity.rowsDigest === c.identityRowsDigest && utc6(observedAt) && at <= observedAt
      && c.validFrom <= observedAt && observedAt < c.validUntil && identity.validFrom <= c.validFrom && c.validUntil <= identity.validUntil,
    'employment_current_identity_or_window_unavailable');
    lastTime = observedAt; return { identity, observedAt };
  }
  const initial = current();
  const find = (table, id) => initial.identity.rows.find(x => x.table === table && x.row.id.toLowerCase() === id.toLowerCase())?.row;
  for (const assignment of c.assignments) {
    must(closed(assignment, fields) && fields.filter(k => k !== 'validFrom' && k !== 'validUntil').every(k => uuid(assignment[k]))
      && assignment.tenantId === c.tenantId && utc6(assignment.validFrom) && utc6(assignment.validUntil)
      && c.validFrom <= assignment.validFrom && assignment.validFrom < assignment.validUntil && assignment.validUntil <= c.validUntil
      && !rows.has(assignment.id.toLowerCase()), 'typed_unique_employment_fact_required');
    const account = find('user_account', assignment.actorId), employee = find('employee', assignment.employeeId), department = find('department', assignment.departmentId),
      position = find('position', assignment.positionId), site = find('site', assignment.siteId), legal = find('legal_entity', assignment.legalEntityId);
    must([account, employee, department, position, site, legal].every(r => r && r.tenant_id === c.tenantId && r.status === 'active')
      && account.employee_id?.toLowerCase() === employee.id.toLowerCase() && position.department_id?.toLowerCase() === department.id.toLowerCase()
      && department.site_id?.toLowerCase() === site.id.toLowerCase(), 'actual_employment_directory_parents_required');
    rows.set(assignment.id.toLowerCase(), freeze(coreCopy(assignment)));
  }
  origins.set(originKey, { configurationDigest: hash(c), closed: false });
  function readCurrent(handle) {
    must(handle === collector, 'opaque_employment_collector_required'); const live = current();
    const all = [...rows.entries()].filter(([id, r]) => !retired.has(id) && r.validFrom <= live.observedAt && live.observedAt < r.validUntil)
      .map(([, r]) => r).sort((a, b) => a.id.toLowerCase().localeCompare(b.id.toLowerCase()));
    return freeze({ namespace: NS, namespaceId: c.namespaceId, originKey, tenantId: c.tenantId, sourceEpoch: String(epoch),
      identityReadViewId: c.identityReadViewId, identityRowsDigest: c.identityRowsDigest, observedAt: live.observedAt,
      earliestExpiry: [...rows.entries()].filter(([id]) => !retired.has(id)).flatMap(([, r]) => [r.validFrom, r.validUntil])
        .filter(at => live.observedAt < at).reduce((until, at) => at < until ? at : until, c.validUntil),
      rows: all, totalCount: all.length, rowSetDigest: hash(all), terminal: true,
      localEmploymentFactsVerified: true, authorityDecisionProduced: false, ...flags });
  }
  function assertFrame(frame, observedAt) {
    const saved = frames.get(frame);
    must(saved && active && saved.epoch === epoch && utc6(observedAt)
      && saved.observedAt <= observedAt && observedAt < saved.expiresAt && c.validFrom <= observedAt && observedAt < c.validUntil,
    'employment_frame_epoch_or_window_changed');
    return freeze({ rowSetDigest: saved.digest, sourceEpoch: String(epoch), observedAt, namespaceId: c.namespaceId, originKey });
  }
  const service = freeze({ host: { collectorCapability: collector, managementCapability: manager,
    revokeAssignment(handle, id) { must(handle === manager && typeof id === 'string' && rows.has(id.toLowerCase()), 'actual_employment_management_required'); retired.add(id.toLowerCase()); epoch++; },
    close(handle) { must(handle === manager, 'actual_employment_management_required'); active = false; origins.get(originKey).closed = true; epoch++; },
    inspect() { return freeze({ namespace: NS, namespaceId: c.namespaceId, originKey, configuration: coreCopy(envelope), schemaDigest: c.schemaDigest,
      sourceEpoch: String(epoch), registeredRows: [...rows.values()], retiredIds: [...retired], active, ...flags }); } },
  reader: { readCurrent,
    captureCurrent(handle) {
      const observation = readCurrent(handle), frame = Object.freeze({});
      frames.set(frame, { epoch, observedAt: observation.observedAt, expiresAt: observation.earliestExpiry, digest: observation.rowSetDigest });
      return freeze({ frame, observation });
    },
    assertFrameAt(handle, frame, observedAt) {
      // Pure private-state fence for a protected composer after its final root
      // observation. Deliberately no clock, allocator or source callback here.
      must(handle === collector, 'opaque_employment_collector_required'); return assertFrame(frame, observedAt);
    },
  } });
  services.set(service, { configuration: () => freeze({ ...coreCopy(c), runtimeTrustRootSHA256: sha256(trustedRootPublicKeySpkiBase64) }), assert: assertFrame });
  return service;
}

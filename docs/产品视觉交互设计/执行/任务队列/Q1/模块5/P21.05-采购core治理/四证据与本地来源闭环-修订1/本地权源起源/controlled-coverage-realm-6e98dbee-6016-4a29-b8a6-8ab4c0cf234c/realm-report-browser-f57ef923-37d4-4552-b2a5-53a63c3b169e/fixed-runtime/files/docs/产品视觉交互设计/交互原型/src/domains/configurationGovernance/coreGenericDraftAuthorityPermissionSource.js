import { coreCanonical, coreCopy } from './corePurchaseCodec.js';
import { sha256 } from './localDigest.js';
import { isCalendarDate } from '../../shared/calendarTime.js';
import { GENERIC_DRAFT_AUTHORITY_PROFILE } from './coreGenericDraftAuthorityProfile.js';

const NS = 'LOCAL-GENERIC-DRAFT-PERMISSION-SOURCE.1';
const ROW_NS = 'LOCAL-GENERIC-DRAFT-AUTHORITY-TARGET-INPUTS.1';
const services = new WeakMap(), origins = new Set();
const must = (value, reason) => { if (!value) throw Error(reason); };
const freeze = value => { if (value && typeof value === 'object') { Object.values(value).forEach(freeze); Object.freeze(value); } return value; };
const hash = value => sha256(coreCanonical(value));
const equal = (a, b) => coreCanonical(a) === coreCanonical(b);
const uuid = value => typeof value === 'string' && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iu.exec(value)?.[0] === value;
const digest = value => typeof value === 'string' && /^[0-9a-f]{64}$/u.exec(value)?.[0] === value;
const closed = (value, fields) => value && typeof value === 'object' && !Array.isArray(value)
  && Object.keys(value).sort().join('|') === [...fields].sort().join('|');
const utc6 = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z$/u.exec(value)?.[0] === value
  && isCalendarDate(value.slice(0, 10)) && +value.slice(11, 13) < 24 && +value.slice(14, 16) < 60 && +value.slice(17, 19) < 60;
const flags = freeze({ localSimulationOnly: true, enterpriseOwnershipVerified: false, productionExecutionAuthorized: false,
  nativeBindingSatisfied: false, authorityDecisionProduced: false });
const rowFields = ['namespace', 'carrierKind', 'id', 'tenantId', 'entryCode', 'entryVersion', 'requestRoleRef', 'capabilities',
  'purposeCode', 'version', 'localSimulationOnly', 'enterpriseOwnershipVerified', 'productionExecutionAuthorized', 'nativeBindingSatisfied'];

export function inspectActualGenericDraftPermissionSource(service) {
  const state = services.get(service); must(state, 'actual_generic_permission_source_required'); return state.descriptor;
}
export function captureActualGenericDraftPermissionFrame(service, handle, parameters) {
  const state = services.get(service); must(state, 'actual_generic_permission_source_required'); return state.capture(handle, parameters);
}
export function assertActualGenericDraftPermissionFrameAt(service, frame, observedAt) {
  const state = services.get(service); must(state, 'actual_generic_permission_source_required'); return state.assert(frame, observedAt);
}

// The protected host supplies original rows and its current session reader.
// Row bytes/version are immutable. Availability is a separate, genuinely mutable
// private Map; every availability transition advances this provider's own epoch.
export function createGenericDraftAuthorityPermissionSource({ tenantId, sourceId = crypto.randomUUID(), validFrom, validUntil,
  originals, authorizeRead }) {
  must(uuid(tenantId) && uuid(sourceId) && utc6(validFrom) && utc6(validUntil) && validFrom < validUntil
    && typeof authorizeRead === 'function', 'bounded_generic_permission_provider_required');
  tenantId = tenantId.toLowerCase(); sourceId = sourceId.toLowerCase();
  const key = tenantId + ':' + sourceId; must(!origins.has(key), 'generic_permission_origin_already_initialized');
  const fixed = coreCopy(originals);
  must(Array.isArray(fixed) && fixed.length > 0 && fixed.length <= 1000, 'actual_permission_originals_required');
  const rows = new Map();
  for (const row of fixed) {
    must(closed(row, rowFields) && row.namespace === ROW_NS && row.carrierKind === 'local_permission'
      && uuid(row.id) && uuid(row.tenantId) && row.tenantId.toLowerCase() === tenantId && !rows.has(row.id.toLowerCase())
      && GENERIC_DRAFT_AUTHORITY_PROFILE.commands.some(c => c.command === row.entryCode)
      && row.entryVersion === GENERIC_DRAFT_AUTHORITY_PROFILE.entryVersion && row.purposeCode === GENERIC_DRAFT_AUTHORITY_PROFILE.purposeCode
      && equal(row.capabilities, GENERIC_DRAFT_AUTHORITY_PROFILE.capabilities) && row.version === '1'
      && closed(row.requestRoleRef, ['revisionId', 'schemaRevisionId', 'sha256'])
      && uuid(row.requestRoleRef.revisionId) && uuid(row.requestRoleRef.schemaRevisionId) && digest(row.requestRoleRef.sha256)
      && row.localSimulationOnly === true && row.enterpriseOwnershipVerified === false
      && row.productionExecutionAuthorized === false && row.nativeBindingSatisfied === false, 'fixed_generic_permission_original_required');
    rows.set(row.id.toLowerCase(), freeze(row));
  }
  const available = new Map(rows), manager = Object.freeze({}), frames = new WeakMap();
  let active = true, epoch = 1n;
  const descriptor = freeze({ namespace: NS, sourceId, tenantId, validFrom, validUntil,
    originalRowsDigest: hash([...rows.values()].sort((a, b) => a.id.toLowerCase() < b.id.toLowerCase() ? -1 : 1)), ...flags });
  function authorize(handle) {
    const session = coreCopy(authorizeRead(handle));
    must(active && session && uuid(session.tenantId) && session.tenantId.toLowerCase() === tenantId
      && ['genesis', 'read-local-authority-targets'].includes(session.mode)
      && utc6(session.validFrom) && utc6(session.validUntil) && session.validFrom < session.validUntil,
    'current_permission_source_session_required'); return session;
  }
  function capture(handle, parameters) {
    const p = coreCopy(parameters);
    must(closed(p, ['permissionIds', 'notBefore']) && Array.isArray(p.permissionIds) && p.permissionIds.length > 0
      && p.permissionIds.every(uuid) && utc6(p.notBefore), 'exact_permission_capture_parameters_required');
    const session = authorize(handle);
    const ids = [...new Set(p.permissionIds.map(id => id.toLowerCase()))].sort();
    const selected = ids.map(id => { const row = available.get(id); must(row, 'generic_permission_currently_unavailable'); return row; });
    const from = validFrom > session.validFrom ? validFrom : session.validFrom;
    const until = validUntil < session.validUntil ? validUntil : session.validUntil;
    must(from <= p.notBefore && p.notBefore < until, 'permission_source_capture_window_required');
    const frame = Object.freeze({}), observation = freeze({ namespace: NS, sourceId, tenantId, epoch: String(epoch),
      permissionIds: ids, rows: selected, rowSetDigest: hash(selected), validFrom: from, validUntil: until,
      capturedNotBefore: p.notBefore, ...flags });
    frames.set(frame, { epoch, observation }); return freeze({ frame, observation });
  }
  function assert(frame, observedAt) {
    const saved = frames.get(frame);
    must(saved && active && saved.epoch === epoch && utc6(observedAt)
      && saved.observation.capturedNotBefore <= observedAt && saved.observation.validFrom <= observedAt
      && observedAt < saved.observation.validUntil, 'permission_source_frame_epoch_or_window_changed');
    return freeze({ namespace: NS, sourceId, tenantId, epoch: String(epoch), observedAt,
      rowSetDigest: saved.observation.rowSetDigest, validUntil: saved.observation.validUntil });
  }
  const service = freeze({ host: { managementCapability: manager,
    withdraw(handle, id) { must(handle === manager && active && uuid(id) && rows.has(id.toLowerCase()), 'actual_permission_availability_manager_required');
      if (available.delete(id.toLowerCase())) epoch++; },
    restore(handle, id) { must(handle === manager && active && uuid(id) && rows.has(id.toLowerCase()), 'actual_permission_availability_manager_required');
      if (!available.has(id.toLowerCase())) { available.set(id.toLowerCase(), rows.get(id.toLowerCase())); epoch++; } },
    close(handle) { must(handle === manager, 'actual_permission_availability_manager_required'); if (active) { active = false; epoch++; } },
    inspect() { return freeze({ ...descriptor, active, epoch: String(epoch), availableIds: [...available.keys()].sort(),
      originals: [...rows.values()], ...flags }); },
  }, reader: {
    readPermission(handle, id) { authorize(handle); must(uuid(id), 'permission_uuid_required'); const row = available.get(id.toLowerCase()); return row ? coreCopy(row) : null; },
    captureCurrent: capture,
  } });
  origins.add(key); services.set(service, { descriptor, capture, assert }); return service;
}

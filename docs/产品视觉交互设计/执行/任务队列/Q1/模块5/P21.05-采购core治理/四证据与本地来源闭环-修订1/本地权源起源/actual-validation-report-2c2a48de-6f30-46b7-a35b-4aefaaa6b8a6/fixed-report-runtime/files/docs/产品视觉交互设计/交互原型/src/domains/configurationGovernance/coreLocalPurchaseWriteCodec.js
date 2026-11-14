import imported from './coreLocalPurchaseWriteCatalog.json' with { type: 'json' };
import { coreCanonical, coreCopy } from './corePurchaseCodec.js';
import { sha256 } from './localDigest.js';
import { isCalendarDate } from '../../shared/calendarTime.js';

const freeze = x => { if (x && typeof x === 'object') { Object.values(x).forEach(freeze); Object.freeze(x); } return x; };
const must = (x, why) => { if (!x) throw Error(why); };
const catalog = freeze(coreCopy(imported));
must(sha256(coreCanonical(catalog)) === '5530eb89a2c18dea0f9db2d7d8265d9951db28076981446e10d8e6d801cbfe08', 'write_catalog_changed');
export const LOCAL_PURCHASE_WRITE_CATALOG = catalog;
export const LOCAL_PURCHASE_WRITE_TABLES = Object.freeze(Object.keys(catalog.tables));
const uuid = x => typeof x === 'string' && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iu.exec(x)?.[0] === x;
const positive = x => typeof x === 'string' && /^[1-9][0-9]{0,18}$/u.exec(x)?.[0] === x && BigInt(x) <= 9223372036854775807n;
export const exactUTC6 = x => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z$/u.exec(x)?.[0] === x
  && +x.slice(0, 4) > 0 && isCalendarDate(x.slice(0, 10)) && +x.slice(11, 13) < 24 && +x.slice(14, 16) < 60 && +x.slice(17, 19) < 60;
const digest = x => typeof x === 'string' && /^[0-9a-f]{64}$/u.exec(x)?.[0] === x;
function asciiKeys(value) {
  if (!value || typeof value !== 'object') return;
  if (!Array.isArray(value)) must(Object.keys(value).every(k => /^[\x20-\x7e]*$/u.exec(k)?.[0] === k), 'declared_ASCII_keys_required_for_physical_codec');
  Object.values(value).forEach(asciiKeys);
}
export function noPhysicalNUL(value) {
  if (typeof value === 'string') return !value.includes('\u0000');
  return !value || typeof value !== 'object' || Object.keys(value).every(k => !k.includes('\u0000') && noPhysicalNUL(value[k]));
}
// The root's finite adopted binding explicitly uses these same character rules.
// No role envelope, normalization, replay flag rewrite or old-profile relabeling.
export function encodePurchasePhysical(value) {
  const fixed = coreCopy(value); asciiKeys(fixed); const bytes = coreCanonical(fixed);
  return freeze({ bytes, sha256: sha256(bytes), byteSize: String(new TextEncoder().encode(bytes).length),
    bindingName: catalog.canonicalAdoption.bindingName, bindingSourceSHA256: catalog.canonicalAdoptionSHA256,
    jsonbRepresentable: noPhysicalNUL(fixed) });
}
function typeValid(type, value) {
  if (type === 'uuid') return uuid(value);
  if (type === 'bigint') return typeof value === 'string' && /^(?:0|-?[1-9][0-9]*)$/u.exec(value)?.[0] === value
    && BigInt(value) >= -(1n << 63n) && BigInt(value) <= (1n << 63n) - 1n;
  if (type === 'integer') return Number.isInteger(value) && value >= -2147483648 && value <= 2147483647;
  if (type === 'timestamptz') return exactUTC6(value);
  if (type === 'date') return typeof value === 'string' && +value.slice(0, 4) > 0 && isCalendarDate(value);
  if (type === 'text') return typeof value === 'string' && noPhysicalNUL(value);
  if (type === 'jsonb') return !!value && typeof value === 'object' && !Array.isArray(value) && noPhysicalNUL(value);
  if (type === 'bytea') return typeof value === 'string' && /^\\x(?:[0-9a-f]{2})*$/u.exec(value)?.[0] === value;
  const length = /^varchar\(([0-9]+)\)$/u.exec(type);
  return !!length && typeof value === 'string' && noPhysicalNUL(value) && [...value].length <= +length[1];
}
export function assertPurchaseWriteRow(table, row) {
  coreCanonical(row); // Reject lone surrogates, getters and non-JSON values even at this direct entry point.
  const def = catalog.tables[table]?.definition;
  must(def && row && typeof row === 'object' && !Array.isArray(row)
    && Object.keys(row).sort().join('|') === def.columns.map(c => c.name).sort().join('|'), 'exact_161_write_columns_required:' + table);
  for (const c of def.columns) {
    const value = row[c.name]; must(value === null ? c.nullable : typeValid(c.type, value), 'typed_161_write_value_required:' + table + '.' + c.name);
    if (value !== null && ['row_version', 'version', 'sequence_no', 'aggregate_version', 'route_epoch'].includes(c.name)) must(positive(value), 'positive_physical_version_required');
    if (['revision_no', 'line_no'].includes(c.name)) must(value > 0, 'positive_physical_ordinal_required');
    if (['content_digest', 'line_digest', 'payload_digest', 'response_digest', 'transport_digest', 'execution_digest', 'scope_digest', 'publisher_manifest_digest', 'sha256'].includes(c.name)) must(value === null || digest(value), 'exact_physical_digest_required');
  }
  if (table === 'domain_draft') must(['draft', 'submitted', 'approved', 'rejected', 'withdrawn', 'cancelled', 'converted'].includes(row.state), 'known_draft_state_required');
  if (table === 'domain_draft_revision') must(row.previous_revision_id === null || row.previous_revision_id.toLowerCase() !== row.id.toLowerCase(), 'revision_self_parent_forbidden');
  if (table === 'domain_draft_line') must(row.line_kind === 'flat' && row.parent_line_id === null && row.parent_line_kind === null, 'purchase_flat_line_required');
  if (table === 'domain_draft_reference') must(row.content_schema_revision_id === null && row.content_digest === null
    && (row.reference_mode === 'cas' && positive(row.expected_version) || row.reference_mode === 'immutable_identity' && row.expected_version === null), 'purchase_reference_mode_tuple_required');
  if (table === 'draft_reference_kind_mode') must(row.reference_mode === 'cas' ? ['version', 'row_version', 'lifecycle_version'].includes(row.version_column)
    : row.reference_mode === 'immutable_identity' && row.version_column === null, 'physical_kind_mode_binding_required');
  if (table === 'command_receipt') must(row.outcome === 'posted' && row.completed_at !== null, 'posted_receipt_has_completion_required');
  if (table === 'command_receipt_snapshot') must(row.receipt_outcome === 'posted' && row.canonicalization_code === 'mes.command-envelope.1'
    && row.request_json.idempotencyKey === row.idempotency_key && row.response_json.status === 'completed'
    && row.response_json.receipt.receiptId === row.receipt_id && row.response_json.receipt.commandCode === row.command_code
    && row.response_json.receipt.idempotencyKey === row.idempotency_key && row.response_json.receipt.completedAt === row.completed_at
    && row.response_json.receipt.replayed === false && encodePurchasePhysical(row.request_json).sha256 === row.payload_digest
    && encodePurchasePhysical(row.response_json).sha256 === row.response_digest, 'actual_original_snapshot_bytes_required');
  if (table === 'command_execution_binding') must(row.canonicalization_code === 'mes.execution-context.1'
    && encodePurchasePhysical(row.transport_json).sha256 === row.transport_digest
    && encodePurchasePhysical(row.execution_json).sha256 === row.execution_digest, 'actual_execution_bytes_required');
  if (table === 'outbox_event') must(row.status === 'pending' && row.published_at === null, 'new_outbox_must_be_pending');
  if (table === 'command_result_document') must(row.canonicalization_code === 'mes.execution-context.1'
    && ['committed_objects', 'draft_effect', 'transaction_evidence', 'source_used'].includes(row.role_code), 'registered_result_document_role_required');
  if (table === 'command_result_document_data') {
    must(BigInt(row.byte_size) >= 1n && BigInt(row.byte_size) <= 33554432n
      && BigInt((row.body_bytes.length - 2) / 2) === BigInt(row.byte_size), 'actual_document_byte_length_required');
    const hex = row.body_bytes.slice(2); must(!hex.startsWith('efbbbf'), 'canonical_document_BOM_forbidden');
    const decoded = new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(hex.match(/../gu) || [], v => parseInt(v, 16)));
    must(coreCanonical(JSON.parse(decoded)) === decoded && sha256(decoded) === row.content_digest, 'actual_canonical_document_SHA_required');
  }
  return true;
}
const keyValue = (def, key, row) => def.columns.find(c => c.name === key).type === 'uuid' && row[key] !== null ? row[key].toLowerCase() : row[key];
export function auditPurchaseWriteState(input) {
  const state = coreCopy(input), external = [];
  must(Object.keys(state).sort().join('|') === [...LOCAL_PURCHASE_WRITE_TABLES].sort().join('|'), 'complete_owned_write_table_set_required');
  for (const table of LOCAL_PURCHASE_WRITE_TABLES) {
    const def = catalog.tables[table].definition; must(Array.isArray(state[table]), 'actual_owned_write_collection_required');
    state[table].forEach(row => assertPurchaseWriteRow(table, row));
    for (const keys of [def.primary_key, ...def.unique, ...(def.nulls_not_distinct_uniques || [])]) {
      const seen = new Set(), nnd = (def.nulls_not_distinct_uniques || []).some(k => coreCanonical(k) === coreCanonical(keys));
      for (const row of state[table]) {
        const values = keys.map(k => keyValue(def, k, row)); if (!nnd && values.includes(null)) continue;
        const k = coreCanonical(values); must(!seen.has(k), 'physical_unique_conflict:' + table + ':' + keys.join(',')); seen.add(k);
      }
    }
    for (const fk of def.foreign_keys) {
      if (!Object.hasOwn(state, fk.target)) { external.push({ table, columns: fk.columns, target: fk.target, targetColumns: fk.target_columns }); continue; }
      const parent = catalog.tables[fk.target].definition;
      for (const row of state[table]) if (!fk.columns.some(k => row[k] === null)) must(state[fk.target].some(p => fk.columns.every((k, i) =>
        coreCanonical(keyValue(def, k, row)) === coreCanonical(keyValue(parent, fk.target_columns[i], p)))), 'physical_same_parent_fk_failed:' + table + '->' + fk.target);
    }
  }
  return freeze({ shapeAndOwnedInternalKeysVerified: true, externalParentObligations: external, nativeParentQualification: false });
}

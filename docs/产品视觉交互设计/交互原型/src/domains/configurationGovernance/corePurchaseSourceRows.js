import sourceCatalog from './corePurchaseSourceRowCatalog.json' with { type: 'json' };
import { CORE_PURCHASE_CODEC, coreCanonical, coreCopy, coreDigest, parseCoreJson } from './corePurchaseCodec.js';
import { isCalendarDate } from '../../shared/calendarTime.js';

// A new LOCAL transmission/digest profile, not a 161 column or 477 digest codec.
// A row can decode while CHECK/FK/typed jsonb remain unproven. No report issuance.
export const CORE_PURCHASE_SOURCE_ROW_PROFILE = 'q1.purchase.source-row.candidate.1';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const HASH = /^[0-9a-f]{64}$/;
const BIG_MIN = -(1n << 63n), BIG_MAX = (1n << 63n) - 1n;
const own = (x, key) => Object.hasOwn(x, key);
function frozen(x) {
  if (x && typeof x === 'object' && !Object.isFrozen(x)) {
    for (const value of Object.values(x)) frozen(value);
    Object.freeze(x);
  }
  return x;
}
frozen(sourceCatalog);
export const corePurchaseSourceRowSource = frozen({
  path: sourceCatalog.source, sha256: sourceCatalog.sha256, tableCount: sourceCatalog.tableCount,
  codec: CORE_PURCHASE_CODEC, rowProfile: CORE_PURCHASE_SOURCE_ROW_PROFILE,
  finalCompatibilityProven: false,
});
export const corePurchaseSourceRowTables = Object.freeze(Object.keys(sourceCatalog.tables));
const exact = (pattern, value) => typeof value === 'string' && pattern.exec(value)?.[0] === value;
const bigint = value => exact(/^(?:0|-?[1-9][0-9]*)$/, value) && BigInt(value) >= BIG_MIN && BigInt(value) <= BIG_MAX;
function noNul(x) {
  if (typeof x === 'string') return !x.includes('\u0000');
  if (x && typeof x === 'object') return Object.keys(x).every(k => !k.includes('\u0000') && noNul(x[k]));
  return true;
}
// Decimal numeric(p,s) profile: no rounding, no exponent, no leading plus/zero,
// no negative zero; scale may be 0..s. Exact values remain strings throughout.
function decimal(value, precision, scale) {
  if (!exact(/^-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?$/, value)) return false;
  const unsigned = value.startsWith('-') ? value.slice(1) : value;
  const [integer, fraction = ''] = unsigned.split('.');
  return integer.length <= precision - scale && fraction.length <= scale &&
    !(value.startsWith('-') && /^0(?:\.0+)?$/.test(unsigned));
}
function date(value) {
  return typeof value === 'string' && value.length === 10 && isCalendarDate(value);
}
function timestamp(value) {
  if (typeof value !== 'string') return null;
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.([0-9]{1,6}))?(Z|([+-])(\d{2}):(\d{2}))$/.exec(value);
  if (!m || m[0] !== value || !date(m[1]) || +m[2] > 23 || +m[3] > 59 || +m[4] > 59 || +(m[8] || 0) > 15 || +(m[9] || 0) > 59) return null;
  const secondsMs = Date.parse(`${m[1]}T${m[2]}:${m[3]}:${m[4]}Z`);
  if (!Number.isSafeInteger(secondsMs)) return null;
  const offsetMinutes = m[6] === 'Z' ? 0 : (+m[8] * 60 + +m[9]) * (m[7] === '+' ? 1 : -1);
  return BigInt(secondsMs) * 1000n + BigInt((m[5] || '').padEnd(6, '0')) - BigInt(offsetMinutes) * 60_000_000n;
}
export function corePurchaseSourceValueEqual(type, left, right) {
  if (left === null || right === null) return left === right;
  if (type === 'uuid') return exact(UUID, left) && exact(UUID, right) && left.toLowerCase() === right.toLowerCase();
  if (type === 'bigint') return bigint(left) && bigint(right) && BigInt(left) === BigInt(right);
  const numeric = /^numeric\(([0-9]+),([0-9]+)\)$/.exec(type);
  if (numeric) {
    const p = +numeric[1], s = +numeric[2];
    if (!decimal(left, p, s) || !decimal(right, p, s)) return false;
    const scaled = v => { const [i, f = ''] = v.split('.'); return BigInt(i.replace('-', '') + f.padEnd(s, '0')) * (v.startsWith('-') ? -1n : 1n); };
    return scaled(left) === scaled(right);
  }
  if (type === 'timestamptz') { const a = timestamp(left), b = timestamp(right); return a !== null && b !== null && a === b; }
  return coreCanonical(left) === coreCanonical(right);
}
function validType(type, value) {
  if (type === 'uuid') return exact(UUID, value);
  if (type === 'bigint') return bigint(value);
  if (type === 'integer') return Number.isInteger(value) && value >= -2147483648 && value <= 2147483647;
  if (type === 'boolean') return typeof value === 'boolean';
  if (type === 'date') return date(value);
  if (type === 'timestamptz') return timestamp(value) !== null;
  if (type === 'text') return typeof value === 'string' && noNul(value);
  if (type === 'jsonb') return noNul(value); // JSON grammar is checked before this; typed body is pending.
  const text = /^(?:varchar|char)\(([0-9]+)\)$/.exec(type);
  if (text) return typeof value === 'string' && noNul(value) && [...value].length <= +text[1];
  const numeric = /^numeric\(([0-9]+),([0-9]+)\)$/.exec(type);
  if (numeric) return decimal(value, +numeric[1], +numeric[2]);
  return null;
}
function checkOutcome(expression, row, columns) {
  let m;
  // Only these exact finite grammar forms are evaluated. Everything else is
  // returned verbatim as unresolved, never eval/SQL or silently true.
  if ((m = /^([a-z_]+)\s*(>=|>|<=|<|=|<>)\s*(-?[0-9]+)$/.exec(expression))) {
    const [, key, op, number] = m, value = row[key], type = columns.get(key)?.type;
    if (!['bigint', 'integer'].includes(type)) return { unresolved: 'comparison_type_not_implemented' };
    if (value === null) return { sqlUnknown: true };
    const a = BigInt(value), b = BigInt(number);
    return { valid: op === '>' ? a > b : op === '>=' ? a >= b : op === '<' ? a < b : op === '<=' ? a <= b : op === '=' ? a === b : a !== b };
  }
  if ((m = /^([a-z_]+) IN \(('(?:[a-z0-9_]+)'(?:,\s*'[a-z0-9_]+')*)\)$/.exec(expression))) {
    if (row[m[1]] === null) return { sqlUnknown: true };
    const values = [...m[2].matchAll(/'([a-z0-9_]+)'/g)].map(x => x[1]);
    return { valid: values.includes(row[m[1]]) };
  }
  if ((m = /^([a-z_]+) ~ '(\^\[0-9a-f\]\{64\}\$|\^\[a-z\]\[a-z0-9_\]\{0,63\}\$)'$/.exec(expression))) {
    return row[m[1]] === null ? { sqlUnknown: true } : { valid: exact(new RegExp(m[2]), row[m[1]]) };
  }
  if ((m = /^jsonb_typeof\(([a-z_]+)\)='object'$/.exec(expression))) {
    if (row[m[1]] === null) return { unresolved: 'sql-null-vs-json-null' };
    return { valid: typeof row[m[1]] === 'object' && !Array.isArray(row[m[1]]) };
  }
  if ((m = /^([a-z_]+) <> 'NaN'::numeric$/.exec(expression))) {
    return row[m[1]] === null ? { sqlUnknown: true } : { valid: true }; // prior exact numeric decoder excludes NaN.
  }
  if (expression === 'previous_revision_id IS NULL OR previous_revision_id<>id') {
    return { valid: row.previous_revision_id === null || !corePurchaseSourceValueEqual('uuid', row.previous_revision_id, row.id) };
  }
  return { unresolved: 'check_not_implemented' };
}
export function corePurchaseSourceRowDigest(table, row) {
  if (!own(sourceCatalog.tables, table)) throw Error('未注册58表');
  return coreDigest('input', { profile: CORE_PURCHASE_SOURCE_ROW_PROFILE, table, modelPointer: sourceCatalog.tables[table].pointer, row });
}
export function decodeCorePurchaseSourceRow(input) {
  const issues = [], unresolvedChecks = [], checksVerified = [], typedJsonbPending = [], externalFK = [];
  const issue = (code, path) => issues.push({ code, path });
  let envelope, row, table;
  const result = () => frozen({
    decoded: issues.length === 0 && !!row && !unresolvedChecks.some(c => c.reason === 'unsupported_type'),
    typeShapePassed: issues.length === 0 && !!row && !unresolvedChecks.some(c => c.reason === 'unsupported_type'),
    passed: false, authorSourcesComplete: false, reportAuthorized: false,
    row: issues.length === 0 && row ? row : null,
    issues, unresolvedChecks, checksVerified, externalFK, typedJsonbPending,
    source: corePurchaseSourceRowSource,
    scope: '58表有限原行列/type/nullability与指定CHECK解码；不证来源真实性/全CHECK/FK/typed正文/collector或final digest compatibility',
    unresolvedUniqueness: table ? { primaryKey: table.definition.primary_key, unique: table.definition.unique, nullsNotDistinct: table.definition.nulls_not_distinct_uniques || [], reason: 'single_row_decoder_has_no_complete_relation' } : null,
  });
  try { envelope = coreCopy(input); } catch { issue('non_json_envelope', '$'); return result(); }
  if (!envelope || typeof envelope !== 'object' || Array.isArray(envelope) ||
      Object.keys(envelope).sort().join(',') !== 'canonicalRowBytes,modelPointer,rowDigest,table') {
    issue('closed_envelope', '$'); return result();
  }
  if (typeof envelope.table !== 'string' || !own(sourceCatalog.tables, envelope.table)) { issue('unregistered_table', '$.table'); return result(); }
  table = sourceCatalog.tables[envelope.table];
  if (envelope.modelPointer !== table.pointer) issue('model_pointer', '$.modelPointer');
  if (!exact(HASH, envelope.rowDigest)) issue('digest_shape', '$.rowDigest');
  if (typeof envelope.canonicalRowBytes !== 'string') { issue('row_bytes_missing', '$.canonicalRowBytes'); return result(); }
  try { row = parseCoreJson(envelope.canonicalRowBytes); } catch { issue('non_json_row_bytes', '$.canonicalRowBytes'); return result(); }
  if (!row || typeof row !== 'object' || Array.isArray(row)) { row = null; issue('raw_row_object', '$.canonicalRowBytes'); return result(); }
  if (coreCanonical(row) !== envelope.canonicalRowBytes) issue('noncanonical_row_bytes', '$.canonicalRowBytes');
  if (!noNul(row)) issue('pg_nul', '$.canonicalRowBytes');
  const columns = new Map(table.definition.columns.map(c => [c.name, c]));
  for (const key of Object.keys(row)) if (!columns.has(key)) issue('unregistered_column', key);
  for (const [key, column] of columns) {
    if (!own(row, key)) { issue('missing_column', key); continue; }
    const value = row[key];
    if (column.type === 'jsonb') {
      typedJsonbPending.push({ column: key, reason: value === null ? 'sql-null-vs-json-null; named_content_schema_not_bound' : 'named_content_schema_not_bound' });
      if (value === null) {
        unresolvedChecks.push({ column: key, expression: 'SQL nullability of jsonb null', reason: 'sql-null-vs-json-null', nullable: column.nullable });
        continue; // Do not silently decide that a JSON literal null is SQL NULL.
      }
    } else if (value === null) {
      if (!column.nullable) issue('nonnullable', key);
      continue;
    }
    const valid = validType(column.type, value);
    if (valid === null) unresolvedChecks.push({ column: key, expression: column.type, reason: 'unsupported_type' });
    else if (!valid) issue('column_type', key);
  }
  if (issues.length === 0) {
    for (const check of table.definition.check_constraints || []) {
      const outcome = checkOutcome(check.expression, row, columns);
      if (outcome.unresolved) unresolvedChecks.push({ expression: check.expression, reason: outcome.unresolved });
      else if (outcome.sqlUnknown) checksVerified.push({ expression: check.expression, result: 'SQL_UNKNOWN_ACCEPTED_BY_CHECK' });
      else if (!outcome.valid) issue('check_failed', check.expression);
      else checksVerified.push({ expression: check.expression, result: 'TRUE' });
    }
  }
  for (const fk of table.definition.foreign_keys || []) {
    externalFK.push({ columns: fk.columns, target: fk.target, targetColumns: fk.target_columns,
      targetInCatalog: own(sourceCatalog.tables, fk.target),
      resolution: fk.columns.every(k => own(row, k)) && fk.columns.some(k => row[k] === null) ? 'SQL_MATCH_SIMPLE_NULL_NO_TARGET_REQUIRED' : 'target_rows_not_supplied_unproven' });
  }
  if (corePurchaseSourceRowDigest(envelope.table, row) !== envelope.rowDigest) issue('row_digest_mismatch', '$.rowDigest');
  return result();
}

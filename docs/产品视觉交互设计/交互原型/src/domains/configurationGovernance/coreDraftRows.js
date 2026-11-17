import importedCatalog from './coreDraftRowCatalog.json' with { type: 'json' };
import { coreCanonical, coreCopy } from './corePurchaseCodec.js';
import { isCalendarDate, isOffsetDateTime } from '../../shared/calendarTime.js';

// Finite preflight only. No report, source completeness, IAM or actual target
// existence is inferred from matching six rows/tables.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function freezeJson(x) { if (x && typeof x === 'object') { Object.values(x).forEach(freezeJson); Object.freeze(x); } return x; }
const catalog = freezeJson(coreCopy(importedCatalog));
const HASH = /^[0-9a-f]{64}$/;
const positive = x => typeof x === 'string' && /^[1-9][0-9]*$/.test(x) && BigInt(x) <= 9223372036854775807n;
const equal = (a, b) => coreCanonical(a) === coreCanonical(b);
const tableNames = Object.keys(catalog.tables);
export const coreRowAuditSource = Object.freeze({ path: catalog.source, sha256: catalog.sha256 });
const columnValue = (table, column, value) => catalog.tables[table].definition.columns.find(c => c.name === column)?.type === 'uuid' && typeof value === 'string' ? value.toLowerCase() : value;
function noPgNull(value) {
  if (typeof value === 'string') return !value.includes('\u0000');
  if (value && typeof value === 'object') return Object.keys(value).every(k => !k.includes('\u0000') && noPgNull(value[k]));
  return true;
}

function rowShape(name, row, issue) {
  const table = catalog.tables[name].definition;
  if (!row || typeof row !== 'object' || Array.isArray(row)) { issue('row_shape', name); return; }
  const columns = new Map(table.columns.map(c => [c.name, c]));
  for (const key of Object.keys(row)) if (!columns.has(key)) issue('unregistered_column', `${name}.${key}`);
  for (const [key, c] of columns) {
    const value = row[key], path = `${name}.${key}`;
    if (!Object.hasOwn(row, key)) { issue('missing_column', path); continue; }
    if (value === null) { if (!c.nullable) issue('nonnullable', path); continue; }
    let ok;
    if (c.type === 'uuid') ok = typeof value === 'string' && UUID.test(value);
    else if (c.type === 'bigint') ok = positive(value);
    else if (c.type === 'integer') ok = Number.isInteger(value) && value >= -2147483648 && value <= 2147483647;
    else if (c.type === 'timestamptz') ok = typeof value === 'string' && isOffsetDateTime(value);
    else if (c.type === 'date') ok = typeof value === 'string' && isCalendarDate(value);
    else if (c.type === 'jsonb') ok = !!value && typeof value === 'object' && !Array.isArray(value) && noPgNull(value);
    else if (/^varchar\([0-9]+\)$/.test(c.type)) ok = typeof value === 'string' && noPgNull(value) && [...value].length <= Number(c.type.match(/[0-9]+/)[0]);
    else { issue('unsupported_type', path); continue; }
    if (!ok) issue('column_type', path);
  }
}

export function auditCoreDraftRows(input) {
  const issues = [], issue = (code, path) => issues.push({ code, path });
  let rows;
  try { rows = coreCopy(input); } catch { return result([{ code: 'non_json_rows', path: '$' }]); }
  if (!rows || typeof rows !== 'object' || Array.isArray(rows)) return result([{ code: 'row_set_shape', path: '$' }]);
  for (const name of Object.keys(rows)) if (!tableNames.includes(name)) issue('unregistered_table', name);
  for (const name of tableNames) {
    if (!Array.isArray(rows[name])) { issue('missing_table', name); continue; }
    if (rows[name].length > 4000) { issue('audit_budget', name); continue; }
    for (const row of rows[name]) rowShape(name, row, issue);
    const t = catalog.tables[name].definition;
    for (const keys of [t.primary_key, ...t.unique, ...(t.nulls_not_distinct_uniques || [])]) {
      const seen = new Set(), nullEqual = (t.nulls_not_distinct_uniques || []).some(k => equal(k, keys));
      for (const row of rows[name]) {
        if (!row || !keys.every(k => Object.hasOwn(row, k))) continue;
        const values = keys.map(k => columnValue(name, k, row[k]));
        if (!nullEqual && values.some(v => v === null)) continue;
        const key = coreCanonical(values);
        if (seen.has(key)) issue('duplicate_key', `${name}(${keys.join(',')})`);
        seen.add(key);
      }
    }
  }
  if (issues.length) return result(issues);
  // FK verification is deliberately limited to the six present tables.
  // External FK obligations are reported, never silently counted as verified.
  const external = [];
  for (const name of tableNames) {
    const t = catalog.tables[name].definition;
    for (const fk of t.foreign_keys) {
      if (!tableNames.includes(fk.target)) { external.push({ table: name, columns: fk.columns, target: fk.target, targetColumns: fk.target_columns }); continue; }
      for (const row of rows[name]) {
        if (fk.columns.some(k => row[k] === null)) continue;
        if (!rows[fk.target].some(parent => fk.columns.every((k, i) => columnValue(name, k, row[k]) === columnValue(fk.target, fk.target_columns[i], parent[fk.target_columns[i]])))) issue('same_parent_fk', `${name}(${fk.columns.join(',')})`);
      }
    }
  }
  for (const d of rows.domain_draft) {
    if (!['draft', 'submitted', 'approved', 'rejected', 'withdrawn', 'cancelled', 'converted'].includes(d.state)) issue('draft_state', 'domain_draft.state');
    if (!positive(d.version)) issue('positive_version', 'domain_draft.version');
  }
  for (const r of rows.domain_draft_revision) {
    if (r.revision_no <= 0 || r.previous_revision_id?.toLowerCase() === r.id.toLowerCase() || !HASH.test(r.content_digest)) issue('revision_check', 'domain_draft_revision');
  }
  for (const l of rows.domain_draft_line) {
    if (l.line_no <= 0 || !HASH.test(l.line_digest)) issue('line_check', 'domain_draft_line');
    const root = ['flat', 'quality_group', 'profile_member'].includes(l.line_kind) && l.parent_line_id === null && l.parent_line_kind === null;
    const child = l.line_kind === 'quality_standard' && l.parent_line_id !== null && l.parent_line_kind === 'quality_group';
    if (!root && !child) issue('line_parent_kind', 'domain_draft_line');
  }
  for (const s of rows.business_subject) if (!/^[a-z][a-z0-9_]{0,63}$/.test(s.subject_kind) || !positive(s.row_version)) issue('subject_check', 'business_subject');
  for (const m of rows.draft_reference_kind_mode) {
    if (!HASH.test(m.publisher_manifest_digest) || !(m.reference_mode === 'cas' && ['version', 'row_version', 'lifecycle_version'].includes(m.version_column) || ['immutable_identity', 'content'].includes(m.reference_mode) && m.version_column === null)) issue('mode_registry_check', 'draft_reference_kind_mode');
  }
  for (const r of rows.domain_draft_reference) {
    const cas = r.reference_mode === 'cas' && positive(r.expected_version) && r.content_schema_revision_id === null && r.content_digest === null;
    const immutable = r.reference_mode === 'immutable_identity' && r.expected_version === null && r.content_schema_revision_id === null && r.content_digest === null;
    const content = r.reference_mode === 'content' && r.expected_version === null && r.content_schema_revision_id !== null && typeof r.content_digest === 'string' && HASH.test(r.content_digest);
    if (!cas && !immutable && !content) issue('reference_mode_null_guard', 'domain_draft_reference');
  }
  return result(issues, external);
}
function result(issues, externalForeignKeys = []) {
  return { structuralPassed: issues.length === 0, issues, externalForeignKeys,
    authorSourcesComplete: false, reportAuthorized: false,
    scope: '六表字段/唯一键/内部同父FK及指定CHECK有限预检；未核typed正文、真实领域目标、全来源/外部FK/IAM/collector，不签发报告' };
}

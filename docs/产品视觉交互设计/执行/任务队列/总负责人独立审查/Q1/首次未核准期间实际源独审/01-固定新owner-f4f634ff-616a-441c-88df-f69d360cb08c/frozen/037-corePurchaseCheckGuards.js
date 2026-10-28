import catalog from './corePurchaseCheckerCatalog.json' with { type: 'json' };
import { coreCanonical, coreCopy, coreDigest, parseCoreJson } from './corePurchaseCodec.js';
import { isCalendarDate, isOffsetDateTime } from '../../shared/calendarTime.js';
import { decodeCorePurchaseSourceRow } from './corePurchaseSourceRows.js';

function freezeJson(x) { if (x && typeof x === 'object') { Object.values(x).forEach(freezeJson); Object.freeze(x); } return x; }
// Never retain the shared, mutable imported JSON instance as an authority.
const fixedCatalog = freezeJson(coreCopy(catalog));
export const PURCHASE_CHECKS = Object.freeze([...fixedCatalog.inputs['validation-policy.body.json'].value.requiredChecks]);
const schemas = Object.fromEntries(['parameters', 'capture', 'comparison', 'result'].map(role => [role, fixedCatalog.inputs[`checker-${role}.schema.json`].value]));
const equal = (a, b) => coreCanonical(a) === coreCanonical(b);
const positive = x => typeof x === 'string' && /^[1-9][0-9]*$/.test(x) && BigInt(x) <= 9223372036854775807n;
const hash = x => typeof x === 'string' && /^[0-9a-f]{64}$/.test(x);
const dateTime = x => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.[0-9]{1,9})?(?:Z|[+-]\d{2}:\d{2})$/.test(x) && isOffsetDateTime(x);
const keywords = new Set(['$schema', '$id', '$comment', 'title', 'description', 'type', 'properties', 'required', 'additionalProperties', 'const', 'enum', 'format', 'pattern', 'minLength', 'maxLength', 'items', 'minItems', 'maxItems', 'minimum', 'maximum', 'anyOf']);
function inspect(schema) {
  if (typeof schema === 'boolean') return;
  if (!schema || typeof schema !== 'object' || Array.isArray(schema)) throw Error('无效候选Schema');
  for (const key of Object.keys(schema)) if (!keywords.has(key)) throw Error(`候选Schema关键字未证：${key}`);
  if (schema.format && !['uuid', 'date', 'date-time'].includes(schema.format)) throw Error('候选Schema format未证');
  if (schema.type && !['object', 'array', 'string', 'integer', 'number', 'boolean', 'null'].includes(schema.type)) throw Error('候选Schema type未证');
  if (schema.pattern) new RegExp(schema.pattern);
  Object.values(schema.properties || {}).forEach(inspect);
  for (const child of schema.anyOf || []) inspect(child);
  for (const key of ['items', 'additionalProperties']) if (key in schema) inspect(schema[key]);
}
Object.values(schemas).forEach(inspect);

// This fail-closed finite interpreter covers these exact candidate schemas only.
// It is not a standards-validator or raw-source semantic verification claim.
function shape(schema, value, path = '$') {
  if (schema === true) return [];
  if (schema === false) return [path + ':forbidden'];
  let issues = [];
  if ('const' in schema && !equal(value, schema.const)) issues.push(path + ':const');
  if (schema.enum && !schema.enum.some(x => equal(x, value))) issues.push(path + ':enum');
  if (schema.anyOf && !schema.anyOf.some(s => shape(s, value, path).length === 0)) issues.push(path + ':anyOf');
  const type = value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value === 'number' && Number.isInteger(value) ? 'integer' : typeof value;
  if (schema.type && schema.type !== type && !(schema.type === 'number' && type === 'integer')) return [...issues, path + ':type'];
  if (type === 'object') {
    const properties = schema.properties || {};
    for (const key of schema.required || []) if (!Object.hasOwn(value, key)) issues.push(path + '.' + key + ':required');
    for (const key of Object.keys(value)) {
      if (Object.hasOwn(properties, key)) issues.push(...shape(properties[key], value[key], path + '.' + key));
      else if ('additionalProperties' in schema) issues.push(...shape(schema.additionalProperties, value[key], path + '.' + key));
    }
  }
  if (type === 'array') {
    if (value.length < (schema.minItems || 0) || value.length > (schema.maxItems ?? Infinity)) issues.push(path + ':array_length');
    if (schema.items) value.forEach((x, i) => issues.push(...shape(schema.items, x, `${path}[${i}]`)));
  }
  if (type === 'string') {
    if ([...value].length < (schema.minLength || 0) || [...value].length > (schema.maxLength ?? Infinity)) issues.push(path + ':string_length');
    if (schema.pattern && !new RegExp(schema.pattern).test(value)) issues.push(path + ':pattern');
    if (schema.format === 'uuid' && !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value)) issues.push(path + ':uuid');
    if (schema.format === 'date' && !isCalendarDate(value)) issues.push(path + ':date');
    if (schema.format === 'date-time' && !dateTime(value)) issues.push(path + ':date_time');
  }
  if (type === 'integer' || type === 'number') if (value < (schema.minimum ?? -Infinity) || value > (schema.maximum ?? Infinity)) issues.push(path + ':number_bounds');
  return issues;
}

export function purchaseCandidateShapeIssues(role, value) {
  if (typeof role !== 'string' || !Object.hasOwn(schemas, role)) return ['unregistered_schema_role'];
  try { return shape(schemas[role], coreCopy(value)); } catch { return ['non_json_candidate_value']; }
}
function exactChecks(rows, path, issues) {
  const counts = new Map();
  for (const row of rows) counts.set(row.checkCode, (counts.get(row.checkCode) || 0) + 1);
  if (rows.length !== PURCHASE_CHECKS.length || counts.size !== PURCHASE_CHECKS.length || PURCHASE_CHECKS.some(code => counts.get(code) !== 1)) issues.push({ code: 'required_check_set_not_exact', path });
}
export function purchaseCandidateSetDigest(set) {
  // Capture timestamps are observations, not changes in business membership.
  // Predicate and actual source authority remain obligations of the collector.
  const projection = { checkCode: set.checkCode, parameters: set.parameters, completeness: set.completeness,
    notApplicablePolicyRevisionId: set.notApplicablePolicyRevisionId, emptyEvidence: set.emptyEvidence,
    rows: set.rows, members: set.members.map(({ observedAt, ...member }) => member), reasonCodes: set.reasonCodes };
  return coreDigest('set', projection);
}
export function guardPurchaseCheckEvidence(captureValue, comparisonValue, resultValue) {
  try { return guardEvidence(captureValue, comparisonValue, resultValue); }
  catch { return verdict([{ code: 'evidence_budget_or_decode_unavailable', path: '$' }]); }
}
function guardEvidence(captureValue, comparisonValue, resultValue) {
  const issues = [];
  let capture, comparison, result;
  try { [capture, comparison, result] = [captureValue, comparisonValue, resultValue].map(coreCopy); } catch { return verdict([{ code: 'non_json_evidence', path: '$' }]); }
  for (const [role, value] of [['capture', capture], ['comparison', comparison], ['result', result]]) {
    issues.push(...purchaseCandidateShapeIssues(role, value).map(path => ({ code: 'candidate_shape', path: role + ':' + path })));
  }
  if (issues.length) return verdict(issues);
  exactChecks(capture.sourceSets, 'capture.sourceSets', issues);
  exactChecks(comparison.sourceSetDigests, 'comparison.sourceSetDigests', issues);
  exactChecks(result.checks, 'result.checks', issues);
  const add = (code, path) => issues.push({ code, path });
  for (const key of ['checkerRevisionId', 'algorithmRevisionId', 'parameters', 'sourceCommandRevision', 'sourceSchemaRevision', 'targetCommandRevision', 'targetSchemaRevision', 'validationPolicyRevision', 'draftPolicyRevision', 'canonicalBusinessBytes']) if (!equal(capture[key], comparison[key])) add('capture_comparison_role_mismatch', key);
  if (capture.parameters.tenantId !== capture.context.tenantId || capture.parameters.siteId !== capture.context.siteId || capture.parameters.legalEntityId !== capture.context.legalEntityId) add('capture_context_scope_mismatch', 'parameters');
  if (capture.parameters.targetCommandRevisionId !== capture.targetCommandRevision.id) add('target_command_role_mismatch', 'targetCommandRevision');
  for (const key of ['canonicalBusinessBytes', 'canonicalDraftBytes']) {
    try { if (coreCanonical(parseCoreJson(capture[key])) !== capture[key]) add('noncanonical_original_bytes', key); } catch { add('invalid_original_bytes', key); }
  }
  for (const set of capture.sourceSets) {
    const path = 'capture.sourceSets.' + set.checkCode;
    if (!equal(set.parameters, capture.parameters)) add('set_parameter_scope_mismatch', path);
    if (set.capturedAt !== capture.context.capturedAt) add('torn_capture_frame', path);
    for (const row of set.rows) {
      const decoded = decodeCorePurchaseSourceRow(row);
      if (!decoded.decoded) add('raw_row_decode_failed', path);
    }
    if (set.setDigest !== purchaseCandidateSetDigest(set)) add('actual_set_digest_mismatch', path);
    const memberIds = new Set();
    for (const member of set.members) {
      const key = member.subjectId.toLowerCase();
      if (memberIds.has(key)) add('duplicate_dependency_subject', path);
      memberIds.add(key);
      if (member.observedAt !== set.capturedAt) add('torn_member_frame', path);
      const mutable = member.versionMode === 'mutable' && positive(member.observedVersion) && hash(member.observedDigest);
      const immutable = member.versionMode === 'immutable' && member.observedVersion === null && hash(member.observedDigest);
      const unknown = member.versionMode === 'unknown' && member.observedVersion === null && (member.observedDigest === null || hash(member.observedDigest));
      if (!mutable && !immutable && !unknown) add('dependency_version_mode_null_guard', path);
      if (member.versionMode === 'unknown' && set.completeness !== 'incomplete') add('unknown_member_requires_incomplete', path);
    }
    if (set.completeness === 'complete') {
      if (set.notApplicablePolicyRevisionId !== null || set.emptyEvidence !== (set.rows.length ? 'not_empty' : 'complete_predicate_empty')) add('complete_set_evidence_mismatch', path);
      if (!set.rows.length && set.members.length) add('empty_rows_have_dependency_members', path);
    } else if (set.completeness === 'incomplete') {
      if (set.notApplicablePolicyRevisionId !== null || set.emptyEvidence !== 'read_incomplete' || !set.reasonCodes.length) add('incomplete_set_evidence_missing', path);
    } else {
      if (!set.notApplicablePolicyRevisionId || set.emptyEvidence !== 'policy_not_applicable' || set.rows.length || set.members.length || !set.reasonCodes.length) add('not_applicable_evidence_missing', path);
    }
    const compared = comparison.sourceSetDigests.find(x => x.checkCode === set.checkCode);
    if (!compared || compared.setDigest !== set.setDigest) add('comparison_set_digest_mismatch', path);
    const check = result.checks.find(x => x.checkCode === set.checkCode);
    if (!check || check.completeness !== set.completeness) add('result_set_completeness_mismatch', path);
    if (check && (set.completeness === 'incomplete' && check.result !== 'incomplete' || set.completeness === 'not_applicable' && check.result !== 'not_applicable' || set.completeness === 'complete' && !['passed', 'failed'].includes(check.result))) add('check_result_completeness_mismatch', path);
    if (check && ['failed', 'incomplete', 'not_applicable'].includes(check.result) && !check.reasonCodes.length) add('check_reason_missing', path);
  }
  for (const check of result.checks) {
    const blocking = result.issues.filter(x => x.checkCode === check.checkCode && x.severity === 'blocking');
    if (check.result === 'failed' && !blocking.length) add('failed_check_without_blocking_issue', check.checkCode);
    if (blocking.length && ['passed', 'not_applicable'].includes(check.result)) add('blocking_issue_contradicts_check', check.checkCode);
  }
  const overall = result.checks.some(x => x.result === 'incomplete') ? 'incomplete' : result.checks.some(x => x.result === 'failed') || result.issues.some(x => x.severity === 'blocking') ? 'failed' : 'passed';
  if (result.outcome !== overall) add('overall_outcome_contradiction', 'result.outcome');
  if (result.comparisonDigest !== coreDigest('comparison', comparison)) add('comparison_digest_mismatch', 'result.comparisonDigest');
  return verdict(issues);
}
function verdict(issues) {
  return { evidenceConsistent: issues.length === 0, issues, standardValidatorCompile: false, authorSourcesComplete: false, reportAuthorized: false,
    pending: ['real_collector_predicates_and_all_raw_decode', 'independent_policy_control_iam_and_time_authority', 'actual_domain_checks_and_report_transaction'],
    scope: '候选四角色形状与跨项见证一致性守卫；不证明来源真实、完整、已执行算法或允许生成报告' };
}

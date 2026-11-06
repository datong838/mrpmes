import assert from 'node:assert/strict';
import { coreCanonical, coreCopy, coreDigest } from './corePurchaseCodec.js';
import { PURCHASE_CHECKS, guardPurchaseCheckEvidence, purchaseCandidateSetDigest, purchaseCandidateShapeIssues } from './corePurchaseCheckGuards.js';
import { corePurchaseSourceRowDigest } from './corePurchaseSourceRows.js';

const id = n => `d5000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const time = '2026-10-27T13:00:00.123456+08:00';
function evidence() {
  const parameters = { draftId: id(1), draftRevisionId: id(2), targetCommandRevisionId: id(3), tenantId: id(4), siteId: id(5), legalEntityId: id(6) };
  const pin = n => ({ id: id(n), digest: String(n % 10).repeat(64) });
  const capture = { checkerRevisionId: id(7), algorithmRevisionId: id(8), parameters,
    sourceCommandRevision: pin(10), sourceSchemaRevision: pin(11), targetCommandRevision: pin(3), targetSchemaRevision: pin(12),
    validationPolicyRevision: pin(13), draftPolicyRevision: pin(14), schemaManifestDigest: 'f'.repeat(64),
    canonicalDraftBytes: coreCanonical({ draftPolicyRevisionId: id(14), lines: [] }),
    canonicalBusinessBytes: coreCanonical({ businessDate: '2026-10-27', reason: '包装一致性测试，非真实采购', payload: {} }),
    context: { actorId: id(15), employeeId: id(16), purposeCode: 'local-guard-test', tenantId: id(4), siteId: id(5), legalEntityId: id(6), capturedAt: time, authorizationDigest: 'e'.repeat(64) },
    sourceSets: PURCHASE_CHECKS.map(checkCode => ({ checkCode, parameters: coreCopy(parameters), completeness: 'complete', notApplicablePolicyRevisionId: null, emptyEvidence: 'complete_predicate_empty', rows: [], members: [], setDigest: '0'.repeat(64), capturedAt: time, reasonCodes: [] })) };
  const comparison = Object.fromEntries(['checkerRevisionId', 'algorithmRevisionId', 'parameters', 'sourceCommandRevision', 'sourceSchemaRevision', 'targetCommandRevision', 'targetSchemaRevision', 'validationPolicyRevision', 'draftPolicyRevision', 'canonicalBusinessBytes'].map(key => [key, coreCopy(capture[key])]));
  comparison.scopeDigest = 'd'.repeat(64); comparison.sourceSetDigests = [];
  const result = { outcome: 'passed', checks: PURCHASE_CHECKS.map(checkCode => ({ checkCode, result: 'passed', completeness: 'complete', reasonCodes: [] })), issues: [], comparisonDigest: '0'.repeat(64) };
  return sync({ capture, comparison, result });
}
function sync(e) {
  for (const set of e.capture.sourceSets) set.setDigest = purchaseCandidateSetDigest(set);
  e.comparison.sourceSetDigests = e.capture.sourceSets.map(set => ({ checkCode: set.checkCode, setDigest: set.setDigest }));
  e.result.comparisonDigest = coreDigest('comparison', e.comparison);
  return e;
}
const guard = e => guardPurchaseCheckEvidence(e.capture, e.comparison, e.result);
const results = []; const test = (name, fn) => { fn(); results.push({ name, passed: true }); };
function reject(name, change, expected) {
  test(name, () => { const e = evidence(); change(e); const r = guard(e); assert.equal(r.evidenceConsistent, false, name); if (expected) assert(r.issues.some(i => i.code === expected), JSON.stringify(r.issues)); assert.equal(r.reportAuthorized, false); });
}
function addMember(e, mode = 'mutable') {
  const row = { id: id(20), tenant_id: id(4), created_at: time, row_version: '3', subject_kind: 'item', object_id: id(21) };
  const s = e.capture.sourceSets[0]; s.rows = [{ table: 'business_subject', modelPointer: '/tables/233', canonicalRowBytes: coreCanonical(row), rowDigest: corePurchaseSourceRowDigest('business_subject', row) }];
  s.emptyEvidence = 'not_empty'; s.members = [{ subjectId: id(20), sourceSchemaId: id(22), versionMode: mode, observedVersion: mode === 'mutable' ? '9007199254740995' : null, observedDigest: mode === 'unknown' ? null : 'b'.repeat(64), observedAt: time }];
  return sync(e);
}
test('包装正控只证见证一致，空集不证明真实collector', () => {
  const e = evidence(), r = guard(e); assert.equal(r.evidenceConsistent, true, JSON.stringify(r.issues));
  assert.equal(r.authorSourcesComplete, false); assert.equal(r.reportAuthorized, false); assert.equal(r.standardValidatorCompile, false);
});
reject('capture八条重复同check不能漏其它七类', e => { e.capture.sourceSets = Array.from({ length: 8 }, () => coreCopy(e.capture.sourceSets[0])); sync(e); }, 'required_check_set_not_exact');
reject('comparison八条重复同check拒', e => { e.comparison.sourceSetDigests = Array.from({ length: 8 }, () => coreCopy(e.comparison.sourceSetDigests[0])); e.result.comparisonDigest = coreDigest('comparison', e.comparison); }, 'required_check_set_not_exact');
reject('result八条重复同check拒', e => e.result.checks = Array.from({ length: 8 }, () => coreCopy(e.result.checks[0])), 'required_check_set_not_exact');
reject('result少一check拒', e => e.result.checks.pop(), 'candidate_shape');
reject('result多第九check拒', e => e.result.checks.push(coreCopy(e.result.checks[0])), 'required_check_set_not_exact');
reject('overall passed不能掩分项incomplete', e => { const s = e.capture.sourceSets[0]; Object.assign(s, { completeness: 'incomplete', emptyEvidence: 'read_incomplete', reasonCodes: ['source_missing'] }); Object.assign(e.result.checks[0], { result: 'incomplete', completeness: 'incomplete', reasonCodes: ['source_missing'] }); sync(e); }, 'overall_outcome_contradiction');
test('incomplete优先且原blocking保留', () => {
  const e = evidence(); Object.assign(e.capture.sourceSets[0], { completeness: 'incomplete', emptyEvidence: 'read_incomplete', reasonCodes: ['source_missing'] });
  Object.assign(e.result.checks[0], { result: 'incomplete', completeness: 'incomplete', reasonCodes: ['source_missing'] });
  Object.assign(e.result.checks[1], { result: 'failed', reasonCodes: ['quantity_zero'] });
  e.result.issues.push({ checkCode: PURCHASE_CHECKS[1], severity: 'blocking', reasonCode: 'quantity_zero' }); e.result.outcome = 'incomplete'; sync(e);
  const before = coreCanonical(e); assert.equal(guard(e).evidenceConsistent, true, JSON.stringify(guard(e).issues)); assert.equal(coreCanonical(e), before);
});
reject('mutable双NULL拒原503违约', e => { addMember(e); Object.assign(e.capture.sourceSets[0].members[0], { observedVersion: null, observedDigest: null }); sync(e); }, 'dependency_version_mode_null_guard');
reject('mutable有版本仍不能缺digest', e => { addMember(e); e.capture.sourceSets[0].members[0].observedDigest = null; sync(e); }, 'dependency_version_mode_null_guard');
reject('mutable零版拒', e => { addMember(e); e.capture.sourceSets[0].members[0].observedVersion = '0'; sync(e); }, 'candidate_shape');
test('mutable保精确大版与digest', () => { const e = addMember(evidence()); assert.equal(guard(e).evidenceConsistent, true, JSON.stringify(guard(e).issues)); });
test('immutable不造假版本1', () => { const e = addMember(evidence(), 'immutable'); assert.equal(guard(e).evidenceConsistent, true, JSON.stringify(guard(e).issues)); });
reject('immutable夹带版拒', e => { addMember(e, 'immutable'); e.capture.sourceSets[0].members[0].observedVersion = '1'; sync(e); }, 'dependency_version_mode_null_guard');
reject('unknown成员不能complete', e => { addMember(e, 'unknown'); sync(e); }, 'unknown_member_requires_incomplete');
test('unknown保incomplete且可保已有digest', () => {
  const e = addMember(evidence(), 'unknown'); const s = e.capture.sourceSets[0]; s.members[0].observedDigest = 'a'.repeat(64);
  Object.assign(s, { completeness: 'incomplete', emptyEvidence: 'read_incomplete', reasonCodes: ['unknown_version'] }); Object.assign(e.result.checks[0], { completeness: 'incomplete', result: 'incomplete', reasonCodes: ['unknown_version'] }); e.result.outcome = 'incomplete'; sync(e); assert.equal(guard(e).evidenceConsistent, true);
});
reject('同set主体大小写重复拒', e => { addMember(e); e.capture.sourceSets[0].members.push({ ...e.capture.sourceSets[0].members[0], subjectId: id(20).toUpperCase() }); sync(e); }, 'duplicate_dependency_subject');
reject('分项failed不能没有blocking原issue', e => { Object.assign(e.result.checks[0], { result: 'failed', reasonCodes: ['bad'] }); e.result.outcome = 'failed'; }, 'failed_check_without_blocking_issue');
reject('blocking不能藏在passed分项', e => { e.result.issues.push({ checkCode: PURCHASE_CHECKS[0], severity: 'blocking', reasonCode: 'blocked' }); e.result.outcome = 'failed'; }, 'blocking_issue_contradicts_check');
reject('完整空集不能有成员', e => { addMember(e); e.capture.sourceSets[0].rows = []; e.capture.sourceSets[0].emptyEvidence = 'complete_predicate_empty'; sync(e); }, 'empty_rows_have_dependency_members');
reject('incomplete缺原因或空集证据拒', e => { e.capture.sourceSets[0].completeness = 'incomplete'; Object.assign(e.result.checks[0], { result: 'incomplete', completeness: 'incomplete', reasonCodes: ['x'] }); e.result.outcome = 'incomplete'; sync(e); }, 'incomplete_set_evidence_missing');
reject('NA仅换标签不补policy原件拒', e => { Object.assign(e.capture.sourceSets[0], { completeness: 'not_applicable', emptyEvidence: 'policy_not_applicable', reasonCodes: ['na'] }); Object.assign(e.result.checks[0], { result: 'not_applicable', completeness: 'not_applicable', reasonCodes: ['na'] }); sync(e); }, 'not_applicable_evidence_missing');
reject('参数不能缩小set site', e => { e.capture.sourceSets[0].parameters.siteId = id(99); sync(e); }, 'set_parameter_scope_mismatch');
reject('comparison不能换target role', e => { e.comparison.targetCommandRevision.id = id(99); e.result.comparisonDigest = coreDigest('comparison', e.comparison); }, 'capture_comparison_role_mismatch');
reject('context不能换tenant范围', e => e.capture.context.tenantId = id(99), 'capture_context_scope_mismatch');
reject('parameter target不能与原target修订脱钩', e => { e.capture.parameters.targetCommandRevisionId = id(99); e.comparison.parameters.targetCommandRevisionId = id(99); sync(e); }, 'target_command_role_mismatch');
reject('集合跨帧时间拒', e => { e.capture.sourceSets[0].capturedAt = '2026-10-27T13:00:00.123457+08:00'; sync(e); }, 'torn_capture_frame');
reject('成员跨帧时间拒', e => { addMember(e); e.capture.sourceSets[0].members[0].observedAt = '2026-10-27T13:00:00.123457+08:00'; sync(e); }, 'torn_member_frame');
reject('假raw空对象不能仅hash即算原行', e => { addMember(e); const row = e.capture.sourceSets[0].rows[0]; row.canonicalRowBytes = '{}'; row.rowDigest = corePurchaseSourceRowDigest('business_subject', {}); sync(e); }, 'raw_row_decode_failed');
reject('集合摘要不能只互相抄同一伪digest', e => { e.capture.sourceSets[0].setDigest = 'a'.repeat(64); e.comparison.sourceSetDigests[0].setDigest = 'a'.repeat(64); e.result.comparisonDigest = coreDigest('comparison', e.comparison); }, 'actual_set_digest_mismatch');
reject('comparison摘要不能冒B角色摘要', e => e.result.comparisonDigest = coreDigest('B', e.comparison), 'comparison_digest_mismatch');
reject('B原bytes不能藏重复键', e => { e.capture.canonicalBusinessBytes = '{"a":1,"a":2}'; e.comparison.canonicalBusinessBytes = e.capture.canonicalBusinessBytes; sync(e); }, 'invalid_original_bytes');
reject('T原bytes不能非规范', e => e.capture.canonicalDraftBytes = '{ "a": 1 }', 'noncanonical_original_bytes');
test('候选shape未知role及非JSON硬拒', () => {
  for (const role of ['unknown', 'toString', 'constructor', '__proto__']) assert.deepEqual(purchaseCandidateShapeIssues(role, {}), ['unregistered_schema_role']);
  assert.equal(guardPurchaseCheckEvidence(undefined, {}, {}).evidenceConsistent, false);
});
reject('date-time不能省略秒', e => { e.capture.context.capturedAt = '2026-10-27T13:00+08:00'; for (const set of e.capture.sourceSets) set.capturedAt = e.capture.context.capturedAt; sync(e); }, 'candidate_shape');
test('观察时间不进入业务集合摘要，变业务版进入摘要', () => {
  const e = addMember(evidence()); const s = coreCopy(e.capture.sourceSets[0]), before = purchaseCandidateSetDigest(s);
  s.capturedAt = '2026-10-27T14:00:00+08:00'; s.members[0].observedAt = s.capturedAt; assert.equal(purchaseCandidateSetDigest(s), before);
  s.members[0].observedVersion = '9007199254740996'; assert.notEqual(purchaseCandidateSetDigest(s), before);
});
console.log(JSON.stringify({ scope: '候选四Schema与跨项一致性有限守卫；非完整checker或报告授权', results }, null, 2));

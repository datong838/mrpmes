import assert from 'node:assert/strict';
import catalog from './coreDraftRowCatalog.json' with { type: 'json' };
import { coreCopy } from './corePurchaseCodec.js';
import { createCoreDraftCollector } from './coreDraftCollector.js';

// Relationship-only private test frame, not an issued purchase source fixture.
const id = n => `c5000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
function testFrame() {
  const tables = {}; let next = 100;
  for (const [name, entry] of Object.entries(catalog.tables)) {
    const row = {};
    for (const c of entry.definition.columns) row[c.name] = c.nullable ? null : c.type === 'uuid' ? id(next++) : c.type === 'timestamptz' ? '2026-10-27T12:00:00.123456+08:00' : c.type === 'integer' ? 1 : c.type === 'bigint' ? '9007199254740995' : c.type === 'jsonb' ? {} : 'fixture';
    row.tenant_id = id(1); tables[name] = [row];
  }
  Object.assign(tables.domain_draft[0], { id: id(2), current_revision_id: id(3), state: 'draft' });
  Object.assign(tables.domain_draft_revision[0], { id: id(3), draft_id: id(2), content_digest: 'a'.repeat(64) });
  Object.assign(tables.domain_draft_line[0], { id: id(4), draft_revision_id: id(3), line_digest: 'a'.repeat(64), line_kind: 'flat' });
  Object.assign(tables.business_subject[0], { id: id(5), subject_kind: 'item' });
  Object.assign(tables.domain_draft_reference[0], { draft_revision_id: id(3), draft_line_id: id(4), subject_id: id(5), reference_path: '/lines/0/item', reference_kind: 'item', target_kind: 'item', reference_mode: 'cas', expected_version: '9' });
  Object.assign(tables.draft_reference_kind_mode[0], { subject_kind: 'item', reference_mode: 'cas', version_column: 'row_version', publisher_manifest_digest: 'a'.repeat(64) });
  return { context: { tenantId: id(1), actorId: id(10), employeeId: id(11), purposeCode: 'local-test-private-capture', capturedAt: '2026-10-27T12:00:00.123456+08:00' }, tables };
}
const selector = () => ({ draftId: id(2), draftRevisionId: id(3), expectedVersion: '9007199254740995' });
const results = []; const test = (name, fn) => { fn(); results.push({ name, passed: true }); };
test('一次同帧读取，原行私有，绝不授报告资格', () => {
  let calls = 0; const source = testFrame(), c = createCoreDraftCollector({ readSourceFrame: () => { calls++; return source; }, authorizePrivateRead: () => true });
  const attempt = c.capture(selector()); assert.equal(calls, 1); assert(attempt.token); assert.equal(attempt.summary.requestedFrameMatched, true);
  assert.equal(attempt.summary.reportAuthorized, false); assert.equal(attempt.summary.sourceCaptureComplete, false); assert.equal(Object.keys(attempt.token).length, 0);
  assert(!JSON.stringify(attempt.summary).includes(source.tables.domain_draft[0].create_key));
  const read = c.readPrivate(attempt.token); assert.equal(read.status, 'captured'); assert.equal(read.reportAuthorized, false);
});
test('来源与selector后改不重写原frame，返回副本也不能篡原', () => {
  const source = testFrame(), c = createCoreDraftCollector({ readSourceFrame: () => source, authorizePrivateRead: () => true });
  const s = selector(), a = c.capture(s), original = c.readPrivate(a.token); s.expectedVersion = '1'; source.tables.domain_draft[0].version = '1';
  const read = c.readPrivate(a.token); assert.deepEqual(read, original); read.data.rows.domain_draft[0].state = 'converted'; assert.deepEqual(c.readPrivate(a.token), original);
});
test('原frame不能经公开克隆或另owner重建', () => {
  const c = createCoreDraftCollector({ readSourceFrame: testFrame, authorizePrivateRead: () => true }); const a = c.capture(selector());
  const other = createCoreDraftCollector({ readSourceFrame: testFrame, authorizePrivateRead: () => true });
  assert.equal(c.readPrivate({ ...a.token }).reason, 'original_frame_owner_missing'); assert.equal(other.readPrivate(a.token).reason, 'original_frame_owner_missing');
});
test('每次私有读核当前观察，撤读不返回原行，恢复原frame不重捕', () => {
  let allowed = true, captures = 0;
  const c = createCoreDraftCollector({ readSourceFrame: () => { captures++; return testFrame(); }, authorizePrivateRead: context => { context.actorId = id(99); return allowed; } });
  const a = c.capture(selector()), original = c.readPrivate(a.token); allowed = false;
  assert.deepEqual(c.readPrivate(a.token), { status: 'unavailable', reason: 'current_private_read_denied', data: null }); allowed = true;
  assert.deepEqual(c.readPrivate(a.token), original); assert.equal(captures, 1); assert.equal(original.data.context.actorId, id(10));
});
test('缺表不改完整空集，未读原草稿不能成功匹配', () => {
  const f = testFrame(); delete f.tables.domain_draft_reference;
  const c = createCoreDraftCollector({ readSourceFrame: () => f }); const a = c.capture(selector()); assert.equal(a.token, null); assert(a.summary.issues.some(i => i.code === 'required_table_not_captured'));
  const empty = testFrame(); empty.tables.domain_draft = [];
  const b = createCoreDraftCollector({ readSourceFrame: () => empty }).capture(selector()); assert.equal(b.summary.requestedFrameMatched, false); assert(b.summary.issues.some(i => i.code === 'current_draft_not_captured'));
});
test('当前头CAS/修订冲突保原观察而不伪校验', () => {
  const f = testFrame(); f.tables.domain_draft[0].version = '3'; f.tables.domain_draft[0].current_revision_id = id(98);
  const a = createCoreDraftCollector({ readSourceFrame: () => f }).capture(selector()); assert.equal(a.summary.requestedFrameMatched, false);
  assert(a.summary.issues.some(i => i.code === 'draft_version_conflict')); assert(a.summary.issues.some(i => i.code === 'current_revision_changed')); assert.equal(a.summary.reportAuthorized, false);
});
test('caller不能缩tenant或传complete/rows', () => {
  let calls = 0; const c = createCoreDraftCollector({ readSourceFrame: () => { calls++; return testFrame(); } });
  for (const extra of [{ tenantId: id(99) }, { complete: true }, { rows: [] }, { passed: true }]) assert.equal(c.capture({ ...selector(), ...extra }).token, null);
  assert.equal(calls, 0);
});
test('异步或抛错source不拿半帧，授权异常拒读', () => {
  for (const readSourceFrame of [() => Promise.resolve(testFrame()), () => { throw Error('offline'); }]) assert.equal(createCoreDraftCollector({ readSourceFrame }).capture(selector()).summary.issues[0].code, 'source_frame_unavailable');
  const c = createCoreDraftCollector({ readSourceFrame: testFrame, authorizePrivateRead: () => { throw Error('denied'); } }); const a = c.capture(selector()); assert.equal(c.readPrivate(a.token).data, null);
});
test('同修订多出/少一行真实体现在原frame，不沿前次集合', () => {
  const f = testFrame(), c = createCoreDraftCollector({ readSourceFrame: () => f, authorizePrivateRead: () => true }); const a = c.capture(selector());
  f.tables.domain_draft_line.push({ ...coreCopy(f.tables.domain_draft_line[0]), id: id(97), client_line_key: 'extra' });
  const b = c.capture(selector()); assert.equal(c.readPrivate(a.token).data.rows.domain_draft_line.length, 1); assert.equal(c.readPrivate(b.token).data.rows.domain_draft_line.length, 2);
  f.tables.domain_draft_line = []; const d = c.capture(selector()); assert.equal(c.readPrivate(d.token).data.rows.domain_draft_line.length, 0); assert(d.summary.issues.some(i => i.code === 'same_parent_fk'));
});
test('无默认永久读权', () => { const c = createCoreDraftCollector({ readSourceFrame: testFrame }); const a = c.capture(selector()); assert.equal(c.readPrivate(a.token).data, null); });
console.log(JSON.stringify({ scope: '私有六表同帧collector有限核；无完整IAM/typed正文/业务来源或报告writer', results }, null, 2));

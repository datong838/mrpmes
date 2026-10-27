import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { coreCanonical, coreCopy } from './corePurchaseCodec.js';
import { corePurchaseSourceRowDigest } from './corePurchaseSourceRows.js';
import { createPurchaseAuthorCodec, purchaseAuthorDigest, PURCHASE_AUTHOR_PROFILE } from './corePurchaseAuthorCodec.js';

const id = n => `a5100000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const ref = n => ({ id: id(n), expectedVersion: '9007199254740995' });
const time = '2026-10-27T13:00:00.123456+08:00';
const wrap = (table, pointer, row) => ({ table, modelPointer: pointer, canonicalRowBytes: coreCanonical(row), rowDigest: corePurchaseSourceRowDigest(table, row) });
function fixture() {
  const line = (key, order, quantity) => ({ clientLineKey: key, item: ref(2), purpose: 'production', quantity: { value: quantity, uomId: id(4) }, neededOn: '2026-10-30', productionOrder: ref(order), currencyCode: 'CNY', requestedPriceUomId: null });
  const B = { businessDate: '2026-10-27', reason: '新本地作者codec，未生成业务原件', payload: { site: ref(3), requestedOn: '2026-10-27', draftPolicyRevisionId: id(11), lines: [
    { ...line('A', 12, '60.000001'), requestedSupplier: ref(9), requestedUnitPrice: '18.500000', requestedPriceUomId: id(4) },
    line('B', 13, '40.000002'),
    { clientLineKey: 'C', item: ref(7), purpose: 'maintenance', quantity: { value: '2', uomId: id(5) }, neededOn: '2026-10-30', currencyCode: 'CNY', requestedPriceUomId: null },
  ] } };
  const uom = (n, code, dimension, scale) => wrap('uom', '/tables/12', { id: id(n), tenant_id: id(1), created_at: time, updated_at: time, row_version: '9007199254740997', code, name: code, dimension, scale_digits: scale });
  return { B, frame: { tenantId: id(1), legalEntityId: id(6), currentHead: null, currentRevision: null, scopeObservation: null, uomRows: [uom(4, 'kg', 'mass', 6), uom(5, 'ea', 'count', 0)] } };
}
function revised(f) {
  f.B.payload.draft = ref(20); f.B.payload.contentDigest = 'a'.repeat(64);
  f.frame.currentHead = wrap('domain_draft', '/tables/276', { id: id(20), tenant_id: id(1), created_at: time, created_by: id(30), draft_kind: 'purchase.request', create_key: 'old-test-key', creator_id: id(30), current_revision_id: id(21), version: '9007199254740995', state: 'draft', converted_receipt_id: null });
  f.frame.currentRevision = wrap('domain_draft_revision', '/tables/277', { id: id(21), tenant_id: id(1), created_at: time, created_by: id(30), draft_id: id(20), revision_no: 2, command_revision_id: id(31), schema_revision_id: id(32), previous_revision_id: null, payload: { legacySchemaFixture: true, oldSupplier: id(99) }, content_digest: 'a'.repeat(64), legal_entity_id: id(6), business_date: '2026-10-26' });
  return f;
}
const run = (f, action = 'create', key = 'LOCAL-AUTHOR-1') => createPurchaseAuthorCodec({ readSourceFrame: () => f.frame }).prepare(action, f.B, key);
const results = []; const test = (name, fn) => { fn(); results.push({ name, passed: true }); };
test('三行全部引用从T遍历，UOM取真实行大版；仍不是raw或报告', () => {
  const r = run(fixture()); assert.equal(r.status, 'candidate-preimages-computed', JSON.stringify(r.issues)); assert.equal(r.projections.references.length, 12);
  assert(r.projections.references.filter(x => x.targetKind === 'uom').every(x => x.expectedVersion === '9007199254740997'));
  assert.notEqual(r.candidateDigests.T, r.candidateDigests.content); assert.equal(r.actualFixedContentDigest, null); assert.equal(r.scopeDigest, null); assert.equal(r.reportAuthorized, false); assert.equal(r.typedTargetsVerified, false);
});
test('独立Node crypto逐字核content角色封套', () => {
  const r = run(fixture()), bytes = coreCanonical({ codec: 'q1.purchase.core.canonical.1', role: 'content', projection: { profile: PURCHASE_AUTHOR_PROFILE, value: r.projections.content } });
  assert.equal(r.candidateDigests.content, createHash('sha256').update(bytes, 'utf8').digest('hex'));
});
test('原键仅影响新L，不混B/T/content，不声称旧477L', () => {
  const f = fixture(), a = run(f, 'create', 'KEY-1'), b = run(f, 'create', 'KEY-2'); assert.notEqual(a.candidateDigests.L, b.candidateDigests.L);
  for (const role of ['B', 'T', 'content']) assert.equal(a.candidateDigests[role], b.candidateDigests[role]);
  assert.equal(a.projections.L.authorRevision, 'Q1-PURCHASE-AUTHOR.local.1');
});
test('旧摘要仅观察，新T/content不含旧控制观察', () => {
  const f = revised(fixture()), r = run(f, 'revise'); assert.equal(r.status, 'candidate-preimages-computed'); assert.equal(r.oldObservation.fixedContentDigest, 'a'.repeat(64));
  assert(!Object.hasOwn(r.projections.T, 'draft')); assert(!Object.hasOwn(r.projections.T, 'contentDigest'));
  assert(!coreCanonical(r.projections.content).includes('old-test-key')); assert(!coreCanonical(r.projections.content).includes('legacySchemaFixture'));
});
test('旧观察错/新T摘要冒旧观察拒，原B保持', () => {
  const f = revised(fixture()), before = coreCanonical(f); f.B.payload.contentDigest = 'b'.repeat(64); const changed = coreCanonical(f);
  const r = run(f, 'revise'); assert(r.issues.some(x => x.code === 'old_fixed_digest_or_cas_mismatch')); assert.equal(r.candidateDigests.content, undefined); assert.equal(coreCanonical(f), changed); assert.notEqual(changed, before);
});
test('CAS错/current revision错/跨租户明确拒', () => {
  const cas = revised(fixture()); cas.B.payload.draft.expectedVersion = '3'; assert(run(cas, 'revise').issues.some(x => x.code === 'old_fixed_digest_or_cas_mismatch'));
  const parent = revised(fixture()); const row = JSON.parse(parent.frame.currentHead.canonicalRowBytes); row.current_revision_id = id(99); parent.frame.currentHead = wrap('domain_draft', '/tables/276', row); assert(run(parent, 'revise').issues.some(x => x.code === 'old_observation_same_parent_mismatch'));
  const tenant = revised(fixture()); tenant.frame.tenantId = id(99); assert(run(tenant, 'revise').issues.some(x => x.code === 'old_observation_same_parent_mismatch'));
});
test('不可编辑头不因旧digest相同准许修订', () => { const f = revised(fixture()), row = JSON.parse(f.frame.currentHead.canonicalRowBytes); row.state = 'submitted'; f.frame.currentHead = wrap('domain_draft', '/tables/276', row); assert(run(f, 'revise').issues.some(x => x.code === 'old_head_not_editable')); });
test('同父同版同摘要的非采购头仍拒旧观察', () => {
  const f = revised(fixture()), row = JSON.parse(f.frame.currentHead.canonicalRowBytes);
  row.draft_kind = 'quality.plan'; f.frame.currentHead = wrap('domain_draft', '/tables/276', row);
  const r = run(f, 'revise'); assert(r.issues.some(x => x.code === 'old_head_not_purchase_request'));
  assert.equal(r.oldObservation, null); assert.equal(r.candidateDigests.content, undefined);
});
test('缺/错raw原行不补观察字段或假schema', () => { const f = revised(fixture()); f.frame.currentRevision = null; assert(run(f, 'revise').issues.some(x => x.code === 'old_raw_head_revision_unavailable')); });
test('create不能用已有头bootstrap新作者', () => { const f = revised(fixture()); delete f.B.payload.draft; delete f.B.payload.contentDigest; assert(run(f).issues.some(x => x.code === 'create_does_not_replace_existing_head')); });
test('完整替代删除行/供方不合并回旧body', () => {
  const f = revised(fixture()); f.B.payload.lines = [f.B.payload.lines[2]]; const r = run(f, 'revise'); assert.equal(r.projections.T.lines.length, 1); assert.equal(r.projections.references.length, 4);
  assert(!r.projections.references.some(x => x.role === 'requestedSupplier')); assert(!coreCanonical(r.projections.T).includes(id(99)));
});
test('少一UOM源则不产content，不能掉非重复引用强行过', () => { const f = fixture(); f.frame.uomRows.pop(); const r = run(f); assert(r.issues.some(x => x.code === 'uom_actual_version_not_captured')); assert.equal(r.candidateDigests.content, undefined); assert.equal(r.logicalReferenceProjectionComplete, false); });
test('caller引用数组不能替固定T全集', () => { const f = fixture(); f.frame.references = []; const r = run(f); assert(r.issues.some(x => x.code === 'closed_source_frame_required')); assert.equal(r.candidateDigests.content, undefined); });
test('UOM raw版不从B默认1，缺版和重复id拒', () => {
  const f = fixture(); const row = JSON.parse(f.frame.uomRows[0].canonicalRowBytes); delete row.row_version; f.frame.uomRows[0] = wrap('uom', '/tables/12', row); assert(run(f).issues.some(x => x.code === 'uom_raw_source_unavailable'));
  const d = fixture(); d.frame.uomRows.push(coreCopy(d.frame.uomRows[0])); assert(run(d).issues.some(x => x.code === 'duplicate_uom_source_identity'));
});
test('业务日期影响content但不混入T；reason只影响B/L', () => {
  const f = fixture(), a = run(f); f.B.businessDate = '2026-10-28'; const b = run(f); assert.equal(a.candidateDigests.T, b.candidateDigests.T); assert.notEqual(a.candidateDigests.content, b.candidateDigests.content);
  f.B.reason = '另一个操作原因'; const c = run(f); assert.equal(b.candidateDigests.content, c.candidateDigests.content); assert.notEqual(b.candidateDigests.B, c.candidateDigests.B);
});
test('当前Schema规范摘要用于line/content，文件排版SHA不冒用', () => {
  const r = run(fixture()); assert.equal(r.projections.content.schemaPins.bodyDigest, '46bc76032585e461113d4a1cbed25633d02ad39b0d57b3891ea376d643c13481');
  assert.equal(r.projections.lines[0].lineSchema.digest, 'db4da81667032ff6957e216f74a1e103d75536ee0f2693cfa910db072f2623c9');
});
test('128上界/129明确保留原B拒，不截断', () => {
  const f = fixture(); f.B.payload.lines[0].clientLineKey = '😀'.repeat(128); assert.equal(run(f).status, 'candidate-preimages-computed'); f.B.payload.lines[0].clientLineKey += '😀'; const original = coreCanonical(f.B); const r = run(f);
  assert(r.issues.some(x => x.code === 'local128_or_stable_line_representation_rejected')); assert.equal(coreCanonical(f.B), original);
});
test('scope只候选摘要，不以同UUID自授真实scope', () => {
  const f = fixture(); f.frame.scopeObservation = { tenantId: id(1), legalEntityId: id(6), site: coreCopy(f.B.payload.site), purposeCode: 'local-author-test', fieldPurposeContextDigest: 'c'.repeat(64), authorizationContextDigest: 'd'.repeat(64) };
  const r = run(f); assert(r.candidateDigests.scope); assert.equal(r.scopeDigest, null); assert.equal(r.authorSourcesComplete, false);
  f.frame.scopeObservation.legalEntityId = id(99); assert(run(f).issues.some(x => x.code === 'candidate_scope_context_mismatch'));
});
test('完整意图在source callback前冻结，副本不能篡原', () => {
  const f = fixture(), original = coreCopy(f.B); let calls = 0;
  const codec = createPurchaseAuthorCodec({ readSourceFrame: () => { calls++; f.B.payload.lines[0].quantity.value = '9'; return f.frame; } });
  const r = codec.prepare('create', f.B, 'KEY'); assert.equal(calls, 1); assert.deepEqual(r.projections.B.originalBusiness, original);
  assert.throws(() => { r.projections.T.lines[0].quantity.value = '7'; }); assert.equal(f.B.payload.lines[0].quantity.value, '9');
});
test('异步/失source/非JSON拒，无写者回执或自签恢复', () => {
  const f = fixture(); for (const readSourceFrame of [() => Promise.resolve(f.frame), () => { throw Error('unavailable'); }]) assert(createPurchaseAuthorCodec({ readSourceFrame }).prepare('create', f.B, 'KEY').issues.some(x => x.code === 'source_frame_unavailable'));
  assert.equal(run(f, 'submit').candidateDigests.content, undefined); assert.throws(() => purchaseAuthorDigest('unregistered', {}));
});
console.log(JSON.stringify({ scope: '新local作者codec/旧观察/固定T遍历有限核；无实际登记、raw写者、scope/报告资格', results }, null, 2));

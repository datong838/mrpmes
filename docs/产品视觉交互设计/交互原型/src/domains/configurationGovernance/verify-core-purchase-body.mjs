import assert from 'node:assert/strict';
import { coreCopy, coreCanonical } from './corePurchaseCodec.js';
import { inspectPurchaseBusiness } from './corePurchaseBody.js';
import importedCatalog from './corePurchaseBodyCatalog.json' with { type: 'json' };

const id = n => `e5000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const ref = n => ({ id: id(n), expectedVersion: '9007199254740995' });
function business() {
  const line = (key, order, quantity) => ({ clientLineKey: key, item: ref(1), purpose: 'production', quantity: { value: quantity, uomId: id(2) }, neededOn: '2026-10-30', productionOrder: ref(order), currencyCode: 'CNY', requestedPriceUomId: null });
  return { businessDate: '2026-10-27', reason: '两生产来源和一维修来源的独立正文测试', payload: { site: ref(3), requestedOn: '2026-10-27', draftPolicyRevisionId: id(4), lines: [
    { ...line('production-A', 5, '60.000001'), requestedSupplier: ref(9), requestedUnitPrice: '18.500000', requestedPriceUomId: id(2) },
    line('production-B', 6, '40.000002'),
    { clientLineKey: 'maintenance-C', item: ref(7), purpose: 'maintenance', quantity: { value: '2', uomId: id(8) }, neededOn: '2026-10-30', currencyCode: 'CNY', requestedPriceUomId: null },
  ] } };
}
const results = []; const test = (name, fn) => { fn(); results.push({ name, passed: true }); };
function reject(name, mutate) { test(name, () => { const b = business(); mutate(b); const r = inspectPurchaseBusiness('create', b); assert.equal(r.originalBusinessShapePassed, false); assert.equal(r.reportAuthorized, false); }); }
test('准确475三行B有限正控；T/引用仅未采用候选', () => {
  const b = business(), r = inspectPurchaseBusiness('create', b); assert.equal(r.originalBusinessShapePassed, true, JSON.stringify(r.issues));
  assert.deepEqual(r.candidateDraftProjection.T, b.payload); assert.equal(r.candidateDraftProjection.lines.length, 3); assert.equal(r.referenceObligations.length, 12);
  assert.equal(r.candidateDraftProjection.adopted, false); assert.equal(r.candidateDraftProjection.revisionContentDigest, null); assert.equal(r.rawReferencesComplete, false); assert.equal(r.reportAuthorized, false);
  assert(r.referenceObligations.every(x => x.resolvedSubjectId === null && !x.registeredKindAndModeVerified));
});
test('同一物料不同工单不合并来源或kg与件', () => {
  const r = inspectPurchaseBusiness('create', business()), lines = r.candidateDraftProjection.lines;
  assert.equal(lines[0].linePayload.item.id, lines[1].linePayload.item.id); assert.notEqual(lines[0].linePayload.productionOrder.id, lines[1].linePayload.productionOrder.id);
  assert.notEqual(lines[1].linePayload.quantity.uomId, lines[2].linePayload.quantity.uomId);
});
test('revise完整替代正文投影剔除且仅剔除两个控制字段', () => {
  const b = business(), original = coreCopy(b.payload); b.payload.draft = ref(10); b.payload.contentDigest = 'a'.repeat(64);
  const r = inspectPurchaseBusiness('revise', b); assert.equal(r.originalBusinessShapePassed, true); assert.deepEqual(r.candidateDraftProjection.T, original);
  assert.equal(r.candidateDraftProjection.T.lines[0].requestedUnitPrice, '18.500000'); assert.equal(r.candidateDraftProjection.adopted, false);
});
test('submit B不冒T或完整477执行包', () => {
  const b = { businessDate: '2026-10-27', reason: '引用已有同稿校验', payload: { draft: ref(10), contentDigest: 'a'.repeat(64), validationReportId: id(11) } };
  const r = inspectPurchaseBusiness('submit', b); assert.equal(r.originalBusinessShapePassed, true); assert.equal(r.candidateDraftProjection, null); assert.equal(r.reportAuthorized, false);
  b.payload.approvalBindingRef = id(12); assert.equal(inspectPurchaseBusiness('submit', b).originalBusinessShapePassed, false);
});
reject('生产用途必须带原工单引用', b => delete b.payload.lines[0].productionOrder);
reject('普通用途不能夹带生产工单', b => b.payload.lines[2].productionOrder = ref(5));
reject('有参考价时计价单位不能NULL', b => b.payload.lines[0].requestedPriceUomId = null);
reject('缺必需NULL成员不能默认为NULL', b => delete b.payload.lines[2].requestedPriceUomId);
reject('版本尾LF原ECMA正则拒', b => b.payload.site.expectedVersion = '2\n');
reject('数量尾LF原ECMA正则拒', b => b.payload.lines[0].quantity.value = '2\n');
reject('数量不能float', b => b.payload.lines[0].quantity.value = 60.000001);
reject('金额超过六位精度拒', b => b.payload.lines[0].requestedUnitPrice = '18.0000001');
reject('BIGINT超过有符号63位拒', b => b.payload.site.expectedVersion = '9223372036854775808');
reject('无效日历日期拒', b => b.payload.requestedOn = '2026-02-30');
reject('closed B不接passed', b => b.passed = true);
reject('closed行不接现有raw库存字段', b => b.payload.lines[0].availableQuantity = '100');
test('原475行键2000字符可形状通过但超161的128明确拒表示', () => {
  const b = business(); b.payload.lines[0].clientLineKey = '😀'.repeat(129);
  const r = inspectPurchaseBusiness('create', b); assert.equal(r.originalBusinessShapePassed, true); assert(r.candidateDraftProjection.representationIssues.some(x => x.code === 'line_key_not_representable_in_161'));
});
test('重复稳定行键不因Shape允许而当raw可用', () => {
  const b = business(); b.payload.lines[1].clientLineKey = b.payload.lines[0].clientLineKey;
  const r = inspectPurchaseBusiness('create', b); assert.equal(r.originalBusinessShapePassed, true); assert(r.candidateDraftProjection.representationIssues.some(x => x.code === 'duplicate_stable_line_key'));
});
test('Schema共享JSON后改不换已冻结Shape', () => {
  const target = importedCatalog.entries.create.B, before = target.not;
  try { target.not = {}; assert.equal(inspectPurchaseBusiness('create', business()).originalBusinessShapePassed, true); }
  finally { if (before === undefined) delete target.not; else target.not = before; }
});
test('原B和返回投影不互相篡改，未知action拒', () => {
  const b = business(), before = coreCanonical(b), r = inspectPurchaseBusiness('create', b); r.candidateDraftProjection.T.lines[0].quantity.value = '9'; assert.equal(coreCanonical(b), before);
  for (const action of ['constructor', '__proto__', 'toString', 'unknown']) assert.equal(inspectPurchaseBusiness(action, b).originalBusinessShapePassed, false);
  assert.equal(inspectPurchaseBusiness('create', { ...b, get unknown() { throw Error('must reject descriptor'); } }).originalBusinessShapePassed, false);
});
console.log(JSON.stringify({ scope: '精确475 B有限Shape与新本地T投影；非已发行T Schema/477许可/完整raw来源', results }, null, 2));

import assert from 'node:assert/strict';
import { coreCopy, coreCanonical } from './corePurchaseCodec.js';
import { corePurchaseSourceRowDigest } from './corePurchaseSourceRows.js';
import { inspectPurchaseQuantitySources } from './corePurchaseQuantityChecks.js';

const id = n => `f5000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const time = '2026-10-27T13:00:00.123456+08:00';
const ref = n => ({ id: id(n), expectedVersion: '9007199254740995' });
function fixture() {
  const common = { tenant_id: id(1), created_at: time, updated_at: time, row_version: '9007199254740995' };
  const rows = {
    item: [
      { ...common, id: id(2), code: 'RAW-1', name: '合成原料', item_kind: 'raw', category_code: null, primary_uom_id: id(4), tracking_mode: 'lot', status: 'active' },
      { ...common, id: id(3), code: 'SPARE-1', name: '合成备件', item_kind: 'spare', category_code: null, primary_uom_id: id(5), tracking_mode: 'none', status: 'active' },
    ],
    uom: [{ ...common, id: id(4), code: 'kg', name: '千克', dimension: 'mass', scale_digits: 6 }, { ...common, id: id(5), code: 'ea', name: '件', dimension: 'count', scale_digits: 0 }],
    item_uom_conversion: [],
  };
  const line = (key, order, value) => ({ clientLineKey: key, item: ref(2), purpose: 'production', quantity: { value, uomId: id(4) }, neededOn: '2026-10-30', productionOrder: ref(order), currencyCode: 'CNY', requestedPriceUomId: null });
  const B = { businessDate: '2026-10-27', reason: '量值独立有限测试', payload: { site: ref(10), requestedOn: '2026-10-27', draftPolicyRevisionId: id(11), lines: [line('A', 12, '60.000001'), line('B', 13, '40.000002'), { clientLineKey: 'C', item: ref(3), purpose: 'maintenance', quantity: { value: '2.000000', uomId: id(5) }, neededOn: '2026-10-30', currencyCode: 'CNY', requestedPriceUomId: null }] } };
  return { rows, B };
}
function source(f) {
  const pointers = { item: '/tables/15', uom: '/tables/12', item_uom_conversion: '/tables/16' };
  return { tenantId: id(1), rows: Object.entries(f.rows).flatMap(([table, rows]) => rows.map(row => ({ table, modelPointer: pointers[table], canonicalRowBytes: coreCanonical(row), rowDigest: corePurchaseSourceRowDigest(table, row) }))) };
}
const run = f => inspectPurchaseQuantitySources('create', f.B, source(f));
const results = []; const test = (name, fn) => { fn(); results.push({ name, passed: true }); };
test('正常kg/件三行源不因CNY字样授币种许可', () => { const r = run(fixture()); assert.equal(r.outcome, 'incomplete'); assert.deepEqual(r.issues, []); assert(r.missingReasons.includes('currency_enablement_and_current_policy_source_not_bound')); assert.equal(r.reportAuthorized, false); });
test('零量真blocking与缺币种incomplete同时保', () => { const f = fixture(); f.B.payload.lines[0].quantity.value = '0'; const r = run(f); assert.equal(r.outcome, 'incomplete'); assert(r.issues.some(x => x.reasonCode === 'quantity_must_be_positive' && x.sourceLineKey === 'A')); });
test('件保零小数显示但不允许实质小数件', () => { const f = fixture(); f.B.payload.lines[2].quantity.value = '2.000001'; assert(run(f).issues.some(x => x.reasonCode === 'quantity_exceeds_uom_scale')); });
test('最大20,6字符串无需float仍精确核scale', () => { const f = fixture(); f.B.payload.lines[0].quantity.value = '99999999999999.000001'; const r = run(f); assert(!r.issues.some(x => x.reasonCode === 'quantity_must_be_positive')); assert.equal(r.reportAuthorized, false); });
test('物料真实大版变化不借目录版本/Number继续', () => { const f = fixture(); f.rows.item[0].row_version = '9007199254740996'; assert(run(f).missingReasons.includes('item_reference_version_changed')); });
test('物料停用真阻断而不是默认可用', () => { const f = fixture(); f.rows.item[0].status = 'inactive'; assert(run(f).issues.some(x => x.reasonCode === 'item_not_active')); });
test('缺物料与缺单位不补空行或0', () => { const f = fixture(); f.rows.item = []; f.rows.uom = []; const r = run(f); assert(r.missingReasons.includes('referenced_item_not_captured')); assert(r.missingReasons.includes('quantity_uom_not_captured')); });
test('跨tenant源拒当同名源', () => { const f = fixture(); f.rows.item[0].tenant_id = id(99); assert(run(f).missingReasons.includes('source_row_tenant_mismatch')); });
test('UUID重复源不以后一个覆盖', () => { const f = fixture(); f.rows.item.push({ ...f.rows.item[0], id: f.rows.item[0].id.toUpperCase() }); assert(run(f).missingReasons.includes('duplicate_source_identity')); });
test('非主单位有factor也不能静默恒等或采用', () => {
  const f = fixture(); f.B.payload.lines[0].quantity.uomId = id(5);
  f.rows.item_uom_conversion.push({ id: id(20), tenant_id: id(1), created_at: time, updated_at: time, row_version: '1', item_id: id(2), from_uom_id: id(5), to_uom_id: id(4), factor: '1.000000', valid_from: '2026-01-01', valid_to: null, basis: 'fixed' });
  assert(run(f).missingReasons.includes('nonprimary_quantity_conversion_policy_and_complete_predicate_required'));
});
test('参考价不同计价单位须独立basis不按quantity单位套', () => { const f = fixture(); Object.assign(f.B.payload.lines[0], { requestedUnitPrice: '18.500000', requestedPriceUomId: id(5) }); assert(run(f).missingReasons.includes('reference_price_quantity_unit_basis_not_bound')); });
test('零参考价不冒免费政策已有', () => { const f = fixture(); Object.assign(f.B.payload.lines[0], { requestedUnitPrice: '0', requestedPriceUomId: id(4) }); assert(run(f).missingReasons.includes('zero_reference_price_independent_basis_not_bound')); });
test('换USD不凭三字母正则默认启用', () => { const f = fixture(); f.B.payload.lines[0].currencyCode = 'USD'; assert.equal(run(f).outcome, 'incomplete'); });
test('raw缺列不能用观察字段或默认值填齐', () => { const f = fixture(); delete f.rows.item[0].primary_uom_id; const r = run(f); assert(r.missingReasons.includes('raw_item_uom_source_decode_or_table_failed')); });
test('私有source closed且不执行getter，不修改原B/源', () => {
  const f = fixture(), before = coreCanonical(f); run(f); assert.equal(coreCanonical(f), before);
  const raw = source(f); raw.complete = true; assert(inspectPurchaseQuantitySources('create', f.B, raw).missingReasons.includes('closed_private_source_frame_required'));
  let reads = 0; const getter = { tenantId: id(1), get rows() { reads++; return []; } };
  assert(inspectPurchaseQuantitySources('create', f.B, getter).missingReasons.includes('private_source_frame_not_json')); assert.equal(reads, 0);
});
console.log(JSON.stringify({ scope: '量值部分算法有限核；币种/换算政策与全源未齐，所有outcome仍incomplete且reportAuthorized=false', results }, null, 2));

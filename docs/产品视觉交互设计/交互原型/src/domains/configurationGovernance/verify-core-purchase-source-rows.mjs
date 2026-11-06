import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import catalog from './corePurchaseSourceRowCatalog.json' with { type: 'json' };
import { coreCanonical, coreCopy, coreDigest } from './corePurchaseCodec.js';
import { decodeCorePurchaseSourceRow as decode, corePurchaseSourceRowDigest as digest, corePurchaseSourceValueEqual as equal, CORE_PURCHASE_SOURCE_ROW_PROFILE as profile } from './corePurchaseSourceRows.js';
const results = [];
function test(name, run) { run(); results.push({ name, passed: true }); }
const uid = n => `baaaeeee-abcd-4bcd-8bcd-${n.toString(16).padStart(12, '0')}`;
const h = 'ab'.repeat(32), at = '2026-10-27T12:34:56.123456+08:00';
function wrap(table, row) { return { table, modelPointer: catalog.tables[table].pointer, canonicalRowBytes: coreCanonical(row), rowDigest: digest(table, row) }; }
function basic(table) {
  const row = {};
  for (const c of catalog.tables[table].definition.columns) {
    row[c.name] = c.nullable ? null : c.type === 'uuid' ? uid(1) : c.type === 'timestamptz' ? at : c.type === 'date' ? '2026-10-27' : c.type === 'bigint' ? '1' : c.type === 'integer' ? 1 : c.type === 'boolean' ? false : c.type === 'jsonb' ? {} : c.type.startsWith('numeric') ? '1.000001' : 'x';
  }
  return row;
}
const tenant = { id: uid(1), created_at: at, updated_at: at, row_version: '1', code: 'CASE', name: '本地原行', timezone: 'Asia/Shanghai', status: 'active' };
const line = { ...basic('purchase_request_line'), purpose: 'office', requested_currency_code: 'CNY' };
function reject(name, table, edit, expected) {
  test(name, () => { const row = coreCopy(table === 'tenant' ? tenant : line); edit(row); const r = decode(wrap(table, row)); assert.equal(r.typeShapePassed, false, JSON.stringify(r)); assert(r.issues.some(i => i.code === expected), JSON.stringify(r.issues)); assert.equal(r.passed, false); assert.equal(r.reportAuthorized, false); });
}
test('完整58表准确catalog，未知表拒绝', () => { assert.equal(Object.keys(catalog.tables).length, 58); assert.throws(() => digest('fake', {})); assert.equal(decode({ table: 'fake', modelPointer: '/tables/0', canonicalRowBytes: '{}', rowDigest: h }).typeShapePassed, false); });
test('正常无jsonb原行解码只有限通过', () => { const r = decode(wrap('tenant', tenant)); assert.equal(r.decoded, true, JSON.stringify(r)); assert.equal(r.typeShapePassed, true); assert.equal(r.passed, false); assert.equal(r.authorSourcesComplete, false); assert.equal(r.reportAuthorized, false); assert.equal(r.row.row_version, '1'); assert.equal(r.checksVerified.length, 2); assert(Object.isFrozen(r.row)); });
test('58表完整列/类型解码正控不冒业务CHECK全过', () => { for (const name of Object.keys(catalog.tables)) { const row = basic(name); const result = decode(wrap(name, row)); assert(!result.issues.some(i => ['column_type', 'missing_column', 'unregistered_column', 'nonnullable'].includes(i.code)), name + JSON.stringify(result.issues)); assert.equal(result.passed, false); assert.equal(result.reportAuthorized, false); } });
reject('缺列不填默认', 'tenant', r => delete r.row_version, 'missing_column');
reject('多观察列不当raw', 'tenant', r => r.observedVersion = '1', 'unregistered_column');
reject('非空NULL拒绝', 'tenant', r => r.row_version = null, 'nonnullable');
reject('bigint数值不当字符串', 'tenant', r => r.row_version = 1, 'column_type');
reject('bigint超64位上界拒绝', 'tenant', r => r.row_version = '9223372036854775808', 'column_type');
reject('bigint加号拒绝', 'tenant', r => r.row_version = '+1', 'column_type');
reject('bigint前导零拒绝', 'tenant', r => r.row_version = '01', 'column_type');
reject('bigint0有类型但已实现CHECK拒绝', 'tenant', r => r.row_version = '0', 'check_failed');
reject('UUID尾换行拒绝', 'tenant', r => r.id += '\n', 'column_type');
reject('char/varchar实际码点上界拒绝', 'tenant', r => r.code = '😀'.repeat(65), 'column_type');
reject('PG文本NUL拒绝', 'tenant', r => r.name = 'bad\u0000text', 'pg_nul');
reject('无效日历拒绝', 'tenant', r => r.created_at = '2026-02-30T01:00:00Z', 'column_type');
reject('不带时区拒绝', 'tenant', r => r.created_at = '2026-10-27T01:00:00', 'column_type');
reject('不静默舍入超微秒精度', 'tenant', r => r.created_at = '2026-10-27T01:00:00.1234567Z', 'column_type');
test('numeric最大值/最小值/六位精度保真', () => { for (const n of ['99999999999999.999999', '-99999999999999.999999', '0.000001', '-0.000001']) { const row = coreCopy(line); row.quantity = n; const r = decode(wrap('purchase_request_line', row)); assert.equal(r.typeShapePassed, true, JSON.stringify(r)); assert.equal(r.row.quantity, n); assert.equal(r.passed, false); } });
for (const n of ['100000000000000.000000', '-100000000000000', '1.0000001', '1e3', '+1.00', 'NaN', '-0.000000', '01.1']) reject('numeric拒绝'+n, 'purchase_request_line', r => r.quantity = n, 'column_type');
test('numeric等值及UUID语义不改原bytes', () => { assert.equal(equal('numeric(20,6)', '-0.1', '-0.100000'), true); assert.equal(equal('numeric(20,6)', '-0.000001', '0.000001'), false); assert.equal(equal('uuid', uid(7), uid(7).toUpperCase()), true); assert.equal(equal('bigint', '9223372036854775807', '9223372036854775807'), true); assert.equal(equal('timestamptz', '2026-10-27T12:00:00.000001+08:00', '2026-10-27T04:00:00.000001Z'), true); assert.equal(equal('timestamptz', '2026-10-27T04:00:00.000001Z', '2026-10-27T04:00:00.000002Z'), false); });
test('nullable非jsonb NULL保真且FK列空不造目标', () => { const row = basic('domain_draft_revision'); row.previous_revision_id = null; row.content_digest = h; const r = decode(wrap('domain_draft_revision', row)); assert.equal(r.row.previous_revision_id, null); assert(r.externalFK.some(f => f.columns.includes('previous_revision_id') && f.resolution === 'SQL_MATCH_SIMPLE_NULL_NO_TARGET_REQUIRED')); });
test('jsonb空对象未具名不得称typed完整', () => { const row = basic('domain_draft_revision'); row.content_digest = h; const r = decode(wrap('domain_draft_revision', row)); assert.equal(r.typeShapePassed, true); assert(r.typedJsonbPending.some(j => j.column === 'payload')); assert.equal(r.passed, false); });
test('jsonb NULL不得默认为已确认SQL NULL', () => { for (const [name, field] of [['business_rule_revision', 'parameter_payload'], ['domain_draft_revision', 'payload']]) { const row = basic(name); row[field] = null; if (name === 'domain_draft_revision') row.content_digest = h; const r = decode(wrap(name, row)); assert(r.unresolvedChecks.some(x => x.reason === 'sql-null-vs-json-null')); assert(r.typedJsonbPending.some(x => x.column === field && x.reason.includes('sql-null-vs-json-null'))); assert.equal(r.passed, false); } });
test('未实现复合CHECK精确列未证', () => { const row = basic('approval_route_node'); const r = decode(wrap('approval_route_node', row)); assert(r.unresolvedChecks.some(c => c.expression.includes('approver_role_id'))); assert.equal(r.passed, false); assert(r.externalFK.length > 0); });
test('JSONB原键和值NUL均拒绝', () => { for (const payload of [{ 'bad\u0000key': 1 }, { nested: ['bad\u0000value'] }]) { const row = basic('domain_draft_revision'); row.payload = payload; row.content_digest = h; assert(decode(wrap('domain_draft_revision', row)).issues.some(i => i.code === 'pg_nul')); } });
test('包装封闭/指针/摘要角色不混', () => { const envelope = wrap('tenant', tenant); for (const edit of [x => x.extra = true, x => x.modelPointer = '/tables/1', x => x.rowDigest = coreDigest('T', tenant), x => x.rowDigest = h]) { const x = coreCopy(envelope); edit(x); assert.equal(decode(x).typeShapePassed, false); } const r = decode(envelope); const digestBytes = coreCanonical({ codec: 'q1.purchase.core.canonical.1', role: 'input', projection: { profile, table: 'tenant', modelPointer: '/tables/0', row: tenant } }); assert.equal(envelope.rowDigest, createHash('sha256').update(digestBytes).digest('hex')); assert.equal(r.source.finalCompatibilityProven, false); });
test('重复JSON成员/非JSON/非规范bytes拒绝', () => { for (const bytes of ['{"id":null,"id":null}', '{"id":null,"\\u0069d":null}', '{', 'null', '[]', 'NaN', '{ "x": 1 }']) { const x = wrap('tenant', tenant); x.canonicalRowBytes = bytes; assert.equal(decode(x).typeShapePassed, false); } });
test('访问器不执行且返回明确错误', () => { let calls = 0; const r = decode({ get table() { calls++; return 'tenant'; } }); assert.equal(calls, 0); assert(r.issues.some(i => i.code === 'non_json_envelope')); });
test('不修改原行/原bytes/历史，原行UUID保原大小写', () => { const row = coreCopy(tenant); row.id = row.id.toUpperCase(); const input = wrap('tenant', row); const before = JSON.stringify(input); const r = decode(input); assert.equal(JSON.stringify(input), before); assert.equal(r.row.id, row.id); });
console.log(JSON.stringify({ scope: '58表原行有限解码作者核，非collector/typed正文/FK全核或final digest兼容', count: results.length, results }, null, 2));

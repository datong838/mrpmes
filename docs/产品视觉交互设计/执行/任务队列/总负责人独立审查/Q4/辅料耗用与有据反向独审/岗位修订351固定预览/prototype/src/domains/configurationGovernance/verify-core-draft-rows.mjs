import assert from 'node:assert/strict';
import catalog from './coreDraftRowCatalog.json' with { type: 'json' };
import { auditCoreDraftRows } from './coreDraftRows.js';
import { coreCopy } from './corePurchaseCodec.js';

// These generated rows exercise table relationships, not an issued purchase
// source fixture. Source writer/collector will supply a separate full case.
const id = n => `b5000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const hash = 'a'.repeat(64);
const rows = {};
let serial = 100;
for (const [name, entry] of Object.entries(catalog.tables)) {
  const row = {};
  for (const c of entry.definition.columns) {
    row[c.name] = c.nullable ? null : c.type === 'uuid' ? id(serial++) : c.type === 'timestamptz' ? '2026-10-27T10:00:00.123456+08:00' : c.type === 'integer' ? 1 : c.type === 'bigint' ? '9007199254740995' : c.type === 'jsonb' ? {} : 'fixture';
  }
  row.tenant_id = id(1); rows[name] = [row];
}
Object.assign(rows.domain_draft[0], { id: id(2), current_revision_id: id(3), state: 'draft' });
Object.assign(rows.domain_draft_revision[0], { id: id(3), draft_id: id(2), content_digest: hash });
Object.assign(rows.domain_draft_line[0], { id: id(4), draft_revision_id: id(3), line_digest: hash, line_kind: 'flat' });
Object.assign(rows.business_subject[0], { id: id(5), subject_kind: 'item' });
Object.assign(rows.domain_draft_reference[0], { draft_revision_id: id(3), draft_line_id: id(4), subject_id: id(5), reference_path: '/lines/0/item', reference_kind: 'item', target_kind: 'item', reference_mode: 'cas', expected_version: '9007199254740995' });
Object.assign(rows.draft_reference_kind_mode[0], { subject_kind: 'item', reference_mode: 'cas', version_column: 'row_version', publisher_manifest_digest: hash });

const results = [];
const test = (name, fn) => { fn(); results.push({ name, passed: true }); };
function mutation(name, change, code) {
  test(name, () => { const x = coreCopy(rows); change(x); const r = auditCoreDraftRows(x); assert.equal(r.structuralPassed, false); assert(r.issues.some(i => i.code === code)); assert.equal(r.reportAuthorized, false); });
}
test('正常六表有限同父关系且不授报告资格', () => {
  const r = auditCoreDraftRows(rows); assert.equal(r.structuralPassed, true, JSON.stringify(r.issues));
  assert.equal(r.authorSourcesComplete, false); assert.equal(r.reportAuthorized, false);
  assert(r.externalForeignKeys.some(f => f.target === 'user_account'));
  assert(r.externalForeignKeys.some(f => f.target === 'contract_schema_revision'));
});
mutation('缺表不当作空集', x => delete x.domain_draft_reference, 'missing_table');
mutation('草稿当前修订跨父拒', x => x.domain_draft_revision[0].draft_id = id(99), 'same_parent_fk');
mutation('行引用跨修订拒', x => x.domain_draft_reference[0].draft_revision_id = id(99), 'same_parent_fk');
mutation('主体桥kind不符拒', x => x.domain_draft_reference[0].target_kind = 'site', 'same_parent_fk');
mutation('跨租户桥拒', x => x.business_subject[0].tenant_id = id(99), 'same_parent_fk');
mutation('路径重复拒', x => x.domain_draft_reference.push({ ...x.domain_draft_reference[0], id: id(98) }), 'duplicate_key');
mutation('flat根稳定行键NULLS NOT DISTINCT拒', x => x.domain_draft_line.push({ ...x.domain_draft_line[0], id: id(98) }), 'duplicate_key');
mutation('隐含默认或缺NULL列拒', x => delete x.domain_draft_reference[0].content_digest, 'missing_column');
mutation('未知旧字段不当raw', x => x.domain_draft[0].row_version = '1', 'unregistered_column');
mutation('大版本不接受JS number', x => x.domain_draft[0].version = 2, 'column_type');
mutation('CAS不能混content摘要', x => x.domain_draft_reference[0].content_digest = hash, 'reference_mode_null_guard');
mutation('content不能缺规范Schema', x => { const r = x.domain_draft_reference[0]; r.reference_mode = 'content'; r.expected_version = null; r.content_digest = hash; }, 'reference_mode_null_guard');
mutation('不可变身份不能带假CAS', x => x.domain_draft_reference[0].reference_mode = 'immutable_identity', 'reference_mode_null_guard');
mutation('产品准入镜像真实版列不能随意指定', x => x.draft_reference_kind_mode[0].version_column = 'epoch', 'mode_registry_check');
mutation('根行不能夹带quality父', x => x.domain_draft_line[0].parent_line_kind = 'quality_group', 'line_parent_kind');
mutation('无效日历日期拒', x => x.domain_draft_revision[0].business_date = '2026-02-30', 'column_type');
mutation('PostgreSQL文本不能含NUL', x => x.domain_draft_line[0].client_line_key = '独立\u0000行', 'column_type');
mutation('jsonb值不能含NUL', x => x.domain_draft_revision[0].payload = { note: 'a\u0000b' }, 'column_type');
mutation('jsonb键不能含NUL', x => x.domain_draft_revision[0].payload = { ['a\u0000b']: 1 }, 'column_type');
test('UUID大小写按PG同身份比较', () => {
  const x = coreCopy(rows); x.domain_draft_revision[0].draft_id = x.domain_draft_revision[0].draft_id.toUpperCase();
  assert.equal(auditCoreDraftRows(x).structuralPassed, true);
});
mutation('UUID大小写不能绕过主键唯一', x => x.business_subject.push({ ...x.business_subject[0], id: x.business_subject[0].id.toUpperCase(), object_id: id(97) }), 'duplicate_key');
test('审计不修改原行', () => { const before = JSON.stringify(rows); auditCoreDraftRows(rows); assert.equal(JSON.stringify(rows), before); });
console.log(JSON.stringify({ scope: '六表结构与部分CHECK/FK有限核；非真实采购源或全部SQL执行', results }, null, 2));

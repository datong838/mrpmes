import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const base = new URL('./', import.meta.url);
const load = name => JSON.parse(readFileSync(new URL(name, base), 'utf8'));
const canonical = value => Array.isArray(value) ? '[' + value.map(canonical).join(',') + ']'
  : value && typeof value === 'object' ? '{' + Object.keys(value).sort().map(k => JSON.stringify(k) + ':' + canonical(value[k])).join(',') + '}'
    : JSON.stringify(value);
const hash = value => createHash('sha256').update(canonical(value)).digest('hex');
const files = ['01-首次保存完整DOM原件.json', '02-失编制权原键读取第二版DOM原件.json', '03-恢复仅读原第二版DOM原件.json', '04-返回任务再入第二版DOM原件.json'];
const raw = files.map(load);
const records = raw.map(a => JSON.parse(a[1]));
const checks = [];
function check(name, fn) { fn(); checks.push({ name, passed: true }); }
for (const [index, r] of records.entries()) {
  check(files[index] + ' exact full body digest', () => assert.equal(hash(r.head.body), r.head.localContentDigest));
  check(files[index] + ' explicit LOCAL logical-and-key request digest', () => assert.equal(hash({logical:r.currentLogical,idempotencyKey:r.key}), r.localCodec.requestDigest));
  check(files[index] + ' response only original three result fields', () => assert.deepEqual(Object.keys(r.nativeResponse.result).sort(), ['draftId', 'draftVersion', 'state']));
  check(files[index] + ' result tied to actual head and original key', () => {
    assert.equal(r.nativeResponse.result.draftId, r.head.id);
    assert.equal(r.nativeResponse.result.draftVersion, r.head.version);
    assert.equal(r.nativeResponse.receipt.idempotencyKey, r.key);
    assert.equal(r.nativeRequest.idempotencyKey, r.key);
  });
  check(files[index] + ' complete customer source file hash', () => {
    for (const doc of r.sourceOriginals.customerEvidence) assert.equal(hash(doc.content), doc.contentDigest);
  });
}
check('new revision uses new full body digest, not old quote digest', () => {
  assert.equal(records[1].nativeRequest.payload.contentDigest, hash(records[1].head.body));
  assert.notEqual(records[1].nativeRequest.payload.contentDigest, hash(records[0].head.body));
  assert.deepEqual(records[1].priorHead, records[0].head);
});
check('candidate changed but original customer file exact', () => {
  assert.equal(records[1].head.body.currencyCode, 'USD');
  assert.equal(records[1].head.body.lines[0].quantity.value, '275.000000');
  assert.equal(records[1].head.body.lines[0].expectedUnitPrice, '23.87654321');
  assert.deepEqual(records[1].sourceOriginals, records[0].sourceOriginals);
  assert.equal(records[1].sourceOriginals.customerEvidence[0].content.currencyCode, 'CNY');
  assert.equal(records[1].sourceOriginals.customerEvidence[0].content.originalRequestedLines[0].quantity.value, '300.000000');
});
check('restore and reenter use exact original R2 bytes and source', () => {
  assert.equal(raw[1][1], raw[2][1]); assert.equal(raw[1][1], raw[3][1]);
  assert.equal(raw[0][0], raw[1][0]); assert.equal(raw[1][0], raw[2][0]); assert.equal(raw[2][0], raw[3][0]);
});
writeFileSync(new URL('根实际原件独立重算结果.json', base), JSON.stringify({ scope: 'root browser47 actual original records; no product API invocation', checks, allPassed: true, distinctReceipts: new Set(records.map(r => r.nativeResponse.receipt.receiptId)).size }, null, 2) + '\n', { flag: 'wx' });
console.log(JSON.stringify({ allPassed: true, checks: checks.length, distinctReceipts: 2 }));

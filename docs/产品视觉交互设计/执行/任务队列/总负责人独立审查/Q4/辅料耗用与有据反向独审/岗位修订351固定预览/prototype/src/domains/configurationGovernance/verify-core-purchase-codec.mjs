import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { CORE_PURCHASE_CODEC, coreCanonical, coreCopy, coreDigest, coreLogicalRequest, parseCoreJson } from './corePurchaseCodec.js';

const results = [];
function test(name, fn) { fn(); results.push({ name, passed: true }); }
test('独立SHA256对固定编码逐字核对', () => {
  const projection = { z: null, a: ['60.000001', false, '中文😀', 3] };
  const expected = '{"codec":"q1.purchase.core.canonical.1","projection":{"a":["60.000001",false,"中文😀",3],"z":null},"role":"T"}';
  assert.equal(coreCanonical({ codec: CORE_PURCHASE_CODEC, role: 'T', projection }), expected);
  assert.equal(coreDigest('T', projection), createHash('sha256').update(expected, 'utf8').digest('hex'));
});
test('键顺序等价及数组顺序有别', () => {
  assert.equal(coreCanonical({ b: 2, a: 1 }), '{"a":1,"b":2}');
  assert.notEqual(coreDigest('content', [1, 2]), coreDigest('content', [2, 1]));
});
test('NULL false 空串 0 缺键保持区别', () => {
  assert.equal(new Set([null, false, '', 0, {}].map(v => coreDigest('T', v))).size, 5);
  assert.notEqual(coreDigest('T', { a: null }), coreDigest('T', {}));
});
test('大数版本与六位精度字符串保真', () => {
  const x = { version: '9007199254740995', quantity: '99999999999999.000001', negative: '-0.000001' };
  assert.deepEqual(coreCopy(x), x);
  for (const source of ['9007199254740993', '1.000001', '1e3', '-0']) assert.throws(() => parseCoreJson(source));
  for (const x of [9007199254740992, Infinity, NaN, -0, 1.1]) assert.throws(() => coreCanonical(x));
});
test('不规范化Unicode且拒孤立代理项', () => {
  assert.notEqual(coreDigest('T', 'é'), coreDigest('T', 'é'));
  assert.equal(parseCoreJson('"\\ud83d\\ude00"'), '😀');
  for (const source of ['"\\ud800"', '"\\udc00"', '"\\ud800x"']) assert.throws(() => parseCoreJson(source));
  assert.throws(() => coreCanonical('\ud800'));
});
test('重复键含转义与嵌套拒绝', () => {
  for (const source of ['{"a":1,"a":2}', '{"a":1,"\\u0061":2}', '[{"x":0,"x":false}]']) assert.throws(() => parseCoreJson(source));
});
test('严格JSON语法和尾部拒绝', () => {
  for (const source of ['', ' ', '01', 'true false', '{"x":1,}', '[1,]', '/*x*/null', 'undefined', 'NaN', '"a\nb"']) assert.throws(() => parseCoreJson(source));
  assert.deepEqual(parseCoreJson(' \n { "ok": [true,false,null,-1,0,9007199254740991] }\t'), { ok: [true, false, null, -1, 0, 9007199254740991] });
});
test('原型污染键作为普通数据保真', () => {
  const x = parseCoreJson('{"__proto__":{"polluted":true},"constructor":null}');
  assert.equal(Object.getPrototypeOf(x), Object.prototype);
  assert.equal({}.polluted, undefined);
  assert.equal(coreCanonical(x), '{"__proto__":{"polluted":true},"constructor":null}');
});
test('非JSON对象 循环 稀疏数组 访问器拒绝', () => {
  const cycle = {}; cycle.self = cycle;
  const hidden = {}; Object.defineProperty(hidden, 'x', { value: 1 });
  let reads = 0; const getter = { get x() { reads++; return 1; } };
  const extra = [1]; extra.key = 2;
  for (const x of [new Date(), new Map(), new Set(), undefined, 1n, () => 1, Symbol(), cycle, [, 1], extra, hidden, getter, { [Symbol()]: 1 }, { a: undefined }]) assert.throws(() => coreCanonical(x));
  assert.equal(reads, 0);
});
test('深度与字节预算拒绝且不调用toJSON', () => {
  assert.throws(() => coreCanonical('x'.repeat(2 * 1024 * 1024)));
  assert.throws(() => parseCoreJson('"' + 'x'.repeat(2 * 1024 * 1024) + '"'));
  assert.throws(() => parseCoreJson('['.repeat(66) + '0' + ']'.repeat(66)));
  let calls = 0; assert.throws(() => coreCanonical({ toJSON() { calls++; return {}; } })); assert.equal(calls, 0);
});
test('B L T三种投影与角色不混', () => {
  const identity = { unit: 'UNIT515-ea3cb6e313dcd1a5a5dc6525', av: 'AV460-f8a6be3f92c17db8d4d6', command: 'draft.validateCurrent' };
  const a = coreLogicalRequest(identity, 'ORIGINAL-1', { reason: '校验', payload: { draftRevisionId: 'A' } });
  const b = coreLogicalRequest(identity, 'ORIGINAL-2', a.B);
  assert.equal(a.businessDigest, b.businessDigest);
  assert.notEqual(a.logicalDigest, b.logicalDigest);
  assert.notEqual(coreDigest('B', a.B), coreDigest('T', a.B));
  assert.throws(() => coreDigest('arbitrary', {}));
  assert.throws(() => coreLogicalRequest({ ...identity, extra: true }, 'KEY', {}));
  let reads = 0;
  assert.throws(() => coreLogicalRequest({ ...identity, get av() { reads++; return identity.av; } }, 'KEY', {}));
  assert.equal(reads, 0);
});
console.log(JSON.stringify({ scope: '模块5新本地候选codec有限核；非完整producer或现行采购477摘要兼容证明', results }, null, 2));

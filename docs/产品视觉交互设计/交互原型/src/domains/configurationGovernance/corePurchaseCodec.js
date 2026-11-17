import { sha256 } from './localDigest.js';

// New local candidate codec. Does not alter any existing contract or old receipt.
// Decimal quantities, money and bigint versions are strings in this profile.
export const CORE_PURCHASE_CODEC = 'q1.purchase.core.canonical.1';
const MAX_BYTES = 2 * 1024 * 1024;
function scalarText(s) {
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c >= 0xd800 && c <= 0xdbff) {
      const next = s.charCodeAt(++i);
      if (!(next >= 0xdc00 && next <= 0xdfff)) throw Error('孤立Unicode高代理项');
    } else if (c >= 0xdc00 && c <= 0xdfff) throw Error('孤立Unicode低代理项');
  }
  return s;
}

// Parse before JSON duplicate keys collapse, including escaped duplicate names.
export function parseCoreJson(text) {
  if (typeof text !== 'string' || new TextEncoder().encode(text).length > MAX_BYTES) throw Error('JSON原文缺失或超过2MiB');
  scalarText(text);
  let at = 0;
  const fail = () => { throw Error('不是严格完整JSON'); };
  const ws = () => { while (/[\x20\x09\x0a\x0d]/.test(text[at] || 'X')) at++; };
  function string() {
    const start = at++;
    let escaped = false;
    while (at < text.length) {
      const c = text[at++];
      if (!escaped && c === '"') {
        try { return scalarText(JSON.parse(text.slice(start, at))); } catch { fail(); }
      }
      escaped = !escaped && c === '\\';
    }
    fail();
  }
  function value(depth) {
    if (depth > 64) throw Error('JSON超过64层');
    ws();
    if (text[at] === '"') return string();
    if (text[at] === '{') {
      at++;
      const out = {}, keys = new Set();
      ws();
      if (text[at] === '}') { at++; return out; }
      while (true) {
        ws(); if (text[at] !== '"') fail();
        const key = string();
        if (keys.has(key)) throw Error('JSON重复成员');
        keys.add(key); ws(); if (text[at++] !== ':') fail();
        Object.defineProperty(out, key, { value: value(depth + 1), enumerable: true, writable: true, configurable: true });
        ws(); const end = text[at++];
        if (end === '}') return out;
        if (end !== ',') fail();
      }
    }
    if (text[at] === '[') {
      at++; const out = []; ws();
      if (text[at] === ']') { at++; return out; }
      while (true) {
        out.push(value(depth + 1)); ws(); const end = text[at++];
        if (end === ']') return out;
        if (end !== ',') fail();
      }
    }
    for (const [literal, result] of [['true', true], ['false', false], ['null', null]]) {
      if (text.slice(at, at + literal.length) === literal) { at += literal.length; return result; }
    }
    const token = /^-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/.exec(text.slice(at));
    if (!token) fail();
    // Reject decimal/exponent tokens rather than round them through Number.
    if (!/^-?(?:0|[1-9][0-9]*)$/.test(token[0]) || token[0] === '-0') throw Error('本候选数值仅安全整数；精确量/金额/版本使用字符串');
    const number = Number(token[0]);
    if (!Number.isSafeInteger(number)) throw Error('JSON整数超出安全范围');
    at += token[0].length;
    return number;
  }
  const result = value(0); ws(); if (at !== text.length) fail();
  return result;
}

export function coreCanonical(value) {
  const ancestors = new Set();
  function encode(x, depth) {
    if (depth > 64) throw Error('JSON超过64层');
    if (x === null) return 'null';
    if (typeof x === 'string') return JSON.stringify(scalarText(x));
    if (typeof x === 'boolean') return String(x);
    if (typeof x === 'number') {
      if (!Number.isSafeInteger(x) || Object.is(x, -0)) throw Error('仅允许安全整数；精确量/金额/版本使用字符串');
      return String(x);
    }
    if (typeof x !== 'object') throw Error('不是JSON数据');
    if (ancestors.has(x)) throw Error('JSON循环引用');
    if (!Array.isArray(x) && ![Object.prototype, null].includes(Object.getPrototypeOf(x))) throw Error('仅允许普通JSON对象');
    ancestors.add(x);
    const keys = Reflect.ownKeys(x);
    if (keys.some(k => typeof k !== 'string')) throw Error('不接受Symbol成员');
    const descriptors = Object.getOwnPropertyDescriptors(x);
    for (const key of keys) {
      if (Array.isArray(x) && key === 'length') continue;
      const d = descriptors[key];
      if (!('value' in d) || !d.enumerable) throw Error('不接受访问器或隐藏成员');
    }
    let result;
    if (Array.isArray(x)) {
      if (keys.length !== x.length + 1 || !keys.every(k => k === 'length' || /^(?:0|[1-9][0-9]*)$/.test(k) && Number(k) < x.length)) throw Error('数组必须稠密且没有附加成员');
      result = '[' + Array.from({ length: x.length }, (_, i) => encode(descriptors[String(i)].value, depth + 1)).join(',') + ']';
    } else {
      // UTF-16 code unit order, no locale sort and no Unicode normalization.
      result = '{' + keys.sort().map(k => JSON.stringify(scalarText(k)) + ':' + encode(descriptors[k].value, depth + 1)).join(',') + '}';
    }
    ancestors.delete(x);
    return result;
  }
  const result = encode(value, 0);
  if (new TextEncoder().encode(result).length > MAX_BYTES) throw Error('规范JSON超过2MiB');
  return result;
}

// Roles are fixed. Call sites supply an explicit projection, never an entire
// state object that could include the report/binding being produced.
const ROLES = new Set(['B', 'L', 'T', 'content', 'line', 'scope', 'reference', 'set', 'input', 'schema-manifest', 'comparison']);
export function coreDigest(role, projection) {
  if (!ROLES.has(role)) throw Error('未注册摘要角色');
  return sha256(coreCanonical({ codec: CORE_PURCHASE_CODEC, role, projection }));
}
export const coreCopy = value => parseCoreJson(coreCanonical(value));

export function coreLogicalRequest(identity, key, business) {
  const fixedIdentity = coreCopy(identity);
  if (!fixedIdentity || Object.keys(fixedIdentity).sort().join(',') !== 'av,command,unit' ||
      !Object.values(fixedIdentity).every(v => typeof v === 'string' && v.length) || typeof key !== 'string' || !key.length) throw Error('缺准确身份或原请求号');
  const B = coreCopy(business);
  const L = { identity: fixedIdentity, key, business: B };
  return { B, L, businessDigest: coreDigest('B', B), logicalDigest: coreDigest('L', L) };
}

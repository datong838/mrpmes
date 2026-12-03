#!/usr/bin/env node
// 探针：反推 4,461 条「有 line 无 data」报工行的来源源表。
// 原理：load_911 的 id 公式 = uuid5(`${TENANT}|${entity}|legacy.full.${srcTable}|${key}`)。
// 枚举所有 P3 源表的 JSONL 行 key，逐一计算命中即定位。
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const require = createRequire(import.meta.url);
const { Client } = require('../../cloud/server/node_modules/pg');

const NS = '6ba7b981-9dad-11d1-80b4-00c04fd430c8'; // 与 load_911 一致（待核对）
const TENANT = '11111111-1111-4111-8111-111111111111';
const ROOT = path.join(import.meta.dirname, '..', '..');
const JSONL_DIR = path.join(ROOT, 'cloud/db/import/full-legacy/_jsonl');

function uuid5(name) {
  const ns = Buffer.from(NS.replace(/-/g, ''), 'hex');
  const h = crypto.createHash('sha1').update(ns).update(name, 'utf8').digest();
  const b = Buffer.from(h.subarray(0, 16));
  b[6] = (b[6] & 0x0f) | 0x50;
  b[8] = (b[8] & 0x3f) | 0x80;
  const hex = b.toString('hex');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

const c = new Client({ connectionString: process.env.DATABASE_URL || 'postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe', statement_timeout: 600000 });
await c.connect();
const bad = (await c.query(`select id::text from production_report_line l
  where not exists (select 1 from production_report_line_data d where d.tenant_id=l.tenant_id and d.id=l.id)`)).rows.map(r => r.id);
const badSet = new Set(bad);
console.log('坏行', badSet.size);
await c.end();

// 与 load_911 的 NS 对齐：先读它的定义
const src = fs.readFileSync(path.join(import.meta.dirname, 'load_911.mjs'), 'utf8');
const nsMatch = src.match(/const NS = ['"]([^'"]+)['"]/);
const NS_REAL = nsMatch ? nsMatch[1] : NS;
console.log('NS =', NS_REAL);

function uuid5Real(name) {
  const ns = Buffer.from(NS_REAL.replace(/-/g, ''), 'hex');
  const h = crypto.createHash('sha1').update(ns).update(name, 'utf8').digest();
  const b = Buffer.from(h.subarray(0, 16));
  b[6] = (b[6] & 0x0f) | 0x50;
  b[8] = (b[8] & 0x3f) | 0x80;
  const hex = b.toString('hex');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

const hits = new Map(); // srcTable -> count
const tables = fs.readdirSync(JSONL_DIR).filter(f => f.endsWith('.jsonl')).map(f => f.replace('.jsonl', ''));
for (const t of tables) {
  const fp = path.join(JSONL_DIR, `${t}.jsonl`);
  const rl = require('readline').createInterface({ input: fs.createReadStream(fp), crlfDelay: Infinity });
  let i = 0;
  for await (const line of rl) {
    if (!line.trim()) continue;
    i++;
    let key;
    try { const rec = JSON.parse(line); key = rec.key ?? String(i); } catch { key = String(i); }
    const id = uuid5Real(`${TENANT}|production_report_line|legacy.full.${t}|${key}`);
    if (badSet.has(id)) hits.set(t, (hits.get(t) || 0) + 1);
  }
  rl.close();
}
console.log('命中分布:', [...hits.entries()]);

#!/usr/bin/env node
import fs from 'node:fs';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const NS = '6f0c9a1e-6b1d-5f4c-a2e3-7d8c9b0a1f23';
const TENANT = '11111111-1111-4111-8111-111111111111';
function uuid5(name) {
  const ns = Buffer.from(NS.replace(/-/g, ''), 'hex');
  const h = crypto.createHash('sha1').update(ns).update(name, 'utf8').digest();
  const b = Buffer.from(h.subarray(0, 16));
  b[6] = (b[6] & 0x0f) | 0x50; b[8] = (b[8] & 0x3f) | 0x80;
  const hex = b.toString('hex');
  return hex.slice(0,8)+'-'+hex.slice(8,12)+'-'+hex.slice(12,16)+'-'+hex.slice(16,20)+'-'+hex.slice(20);
}
const { Client } = require('../../cloud/server/node_modules/pg');
const c = new Client({ connectionString: process.env.DATABASE_URL || 'postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe', statement_timeout: 600000 });
await c.connect();
// 取一条好行（有 data 的）
const good = (await c.query(`select l.id::text from production_report_line l
  where exists (select 1 from production_report_line_data d where d.tenant_id=l.tenant_id and d.id=l.id) limit 1`)).rows[0].id;
console.log('好行id:', good);
const rl = require('readline').createInterface({ input: fs.createReadStream('../../cloud/db/import/full-legacy/_jsonl/produceFinishDetails.jsonl'), crlfDelay: Infinity });
let n = 0; const ids = new Map();
for await (const line of rl) {
  if (!line.trim()) continue;
  n++;
  let key; try { const rec = JSON.parse(line); key = rec.key ?? String(n); } catch { key = String(n); }
  const id = uuid5(`${TENANT}|production_report_line|legacy.full.produceFinishDetails|${String(key)}`);
  if (id === good) { console.log('命中 key =', key, '行号', n); break; }
}
rl.close();
await c.end();

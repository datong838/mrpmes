#!/usr/bin/env node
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
const rows = (await c.query(`select id::text, line_no from production_report_line l
  where not exists (select 1 from production_report_line_data d where d.tenant_id=l.tenant_id and d.id=l.id) limit 5`)).rows;
for (const r of rows) {
  const anchorId = uuid5(`${TENANT}|production_report_line|anchor|${r.line_no}`);
  console.log(r.line_no, r.id, '锚点公式=', anchorId, r.id === anchorId ? '★命中' : '✗');
}
await c.end();

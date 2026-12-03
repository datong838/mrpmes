#!/usr/bin/env node
// 联立验证：坏报工行的 id 与 line_no 是否同源于某个 anchor code。
// line_no = 900000 + (parseInt(shortHash(`production_report_line|line_no|${code}`).slice(0,6),16) % 99999)
// id      = uuid5(`${TENANT}|production_report_line|anchor|${code}`)
// 枚举若干候选源表的行 key（及其字段值）作为 code 候选，双向都对上即锁定。
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const NS = '6f0c9a1e-6b1d-5f4c-a2e3-7d8c9b0a1f23';
const TENANT = '11111111-1111-4111-8111-111111111111';
const shortHash = (s) => crypto.createHash('sha1').update(String(s), 'utf8').digest('hex').slice(0, 10);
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
const bad = (await c.query(`select l.id::text id, l.line_no from production_report_line l
  where not exists (select 1 from production_report_line_data d where d.tenant_id=l.tenant_id and d.id=l.id)`)).rows;
const byLine = new Map(bad.map(r => [r.line_no, r.id]));
console.log('坏行', byLine.size);

const JSONL_DIR = path.join(import.meta.dirname, '../../cloud/db/import/full-legacy/_jsonl');
const CAND_TABLES = ['wlxhFinishedQuan','produceFinishCata','produceComGy','produceRoadMap','materialNeedDetails','outDoCkDetails','outDoRkDetails','khddnr','khddml','clrkdnr','czrz','fhdnr','xsfhdFlow'];
const hits = [];
for (const t of CAND_TABLES) {
  const fp = path.join(JSONL_DIR, `${t}.jsonl`);
  if (!fs.existsSync(fp)) continue;
  const rl = require('readline').createInterface({ input: fs.createReadStream(fp), crlfDelay: Infinity });
  let i = 0;
  for await (const line of rl) {
    if (!line.trim()) continue;
    i++;
    let rec; try { rec = JSON.parse(line); } catch { continue; }
    const key = String(rec.key ?? i);
    const candidates = [key, `${t}:${key}`];
    // 字段值也试一遍（resolveFk 的 anchorCode=String(rawValue)）
    if (rec.doc) for (const [f, v] of Object.entries(rec.doc)) {
      if (v !== null && v !== undefined && v !== '') candidates.push(String(v));
    }
    for (const code of candidates) {
      const id = uuid5(`${TENANT}|production_report_line|anchor|${code}`);
      const k = `production_report_line|line_no|${code}`;
      const seq = 900000 + (parseInt(shortHash(k).slice(0, 6), 16) % 99999);
      if (byLine.get(seq) === id) { hits.push([t, code, seq]); if (hits.length >= 10) break; }
    }
    if (hits.length >= 10) break;
  }
  rl.close();
  if (hits.length >= 10) break;
}
console.log('命中:', hits.slice(0, 10));
await c.end();

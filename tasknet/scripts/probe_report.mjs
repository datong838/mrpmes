import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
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
// 坏行的 report_id 集合（抽样 500）
const reps = (await c.query(`select distinct l.report_id::text id from production_report_line l
  where not exists (select 1 from production_report_line_data d where d.tenant_id=l.tenant_id and d.id=l.id) limit 500`)).rows.map(r=>r.id);
console.log('坏行父报工抽样', reps.length);
// 这些 report 在 production_report 表里有几条
const exist = (await c.query(`select count(*)::int n from production_report p where p.id = any($1::uuid[])`, [reps])).rows[0].n;
console.log('其中真实存在于报工主表:', exist);
// 反推：遍历全部源表 JSONL，production_report 普通公式或 biz 公式命中
const JSONL_DIR = path.join(import.meta.dirname, '../../cloud/db/import/full-legacy/_jsonl');
const repSet = new Set(reps);
const tables = fs.readdirSync(JSONL_DIR).filter(f => f.endsWith('.jsonl')).map(f => f.replace('.jsonl',''));
const hits = new Map();
for (const t of tables) {
  const rl = require('readline').createInterface({ input: fs.createReadStream(path.join(JSONL_DIR, t + '.jsonl')), crlfDelay: Infinity });
  let i = 0;
  for await (const line of rl) {
    if (!line.trim()) continue;
    i++;
    let rec; try { rec = JSON.parse(line); } catch { continue; }
    const key = String(rec.key ?? i);
    // 普通公式
    if (repSet.has(uuid5(`${TENANT}|production_report|legacy.full.${t}|${key}`))) hits.set(t, (hits.get(t)||0)+1);
    // 锚点公式（code 候选：flowVouId / wfddbh / ddhc）
    for (const f of ['flowVouId','wfddbh','ddhc','gydm']) {
      if (rec.doc && rec.doc[f] != null && rec.doc[f] !== '') {
        if (repSet.has(uuid5(`${TENANT}|production_report|anchor|${rec.doc[f]}`))) hits.set(t+':anchor:'+f, (hits.get(t+':anchor:'+f)||0)+1);
      }
    }
  }
  rl.close();
}
console.log('命中分布:', [...hits.entries()].slice(0, 20));
await c.end();

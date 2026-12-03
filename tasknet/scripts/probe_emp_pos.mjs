#!/usr/bin/env node
// 反推 employment_assignment 悬空行：来源表（按行键公式）+ 幽灵 position id 公式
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
const bad = (await c.query(`select ea.id::text id, ea.position_id::text pid, ea.employee_id::text eid from employment_assignment ea
  where not exists (select 1 from position p where p.tenant_id=ea.tenant_id and p.id=ea.position_id)`)).rows;
console.log('悬空', bad.length, JSON.stringify(bad.map(r=>r.pid)));
const ghostSet = new Set(bad.map(r => r.pid));
const empIds = new Set(bad.map(r => r.id));
const JSONL_DIR = path.join(import.meta.dirname, '../../cloud/db/import/full-legacy/_jsonl');
for (const t of ['pubygxx', 'pubYgxxTips', 'employeeStation', 'employeeTrans']) {
  const fp = path.join(JSONL_DIR, `${t}.jsonl`);
  if (!fs.existsSync(fp)) continue;
  const rl = require('readline').createInterface({ input: fs.createReadStream(fp), crlfDelay: Infinity });
  let i = 0; let hits = 0;
  for await (const line of rl) {
    if (!line.trim()) continue;
    i++;
    let rec; try { rec = JSON.parse(line); } catch { continue; }
    const key = String(rec.key ?? i);
    if (empIds.has(uuid5(`${TENANT}|employment_assignment|legacy.full.${t}|${key}`))) {
      hits++;
      console.log(`${t} 命中 key=${key}`);
      // 找该行的 position 候选值，反推幽灵公式
      const doc = rec.doc || {};
      console.log('  doc:', JSON.stringify(doc).slice(0, 300));
      for (const f of ['stationId', 'zw', 'bzdm', 'bmdm']) {
        if (doc[f] != null && doc[f] !== '') {
          const g = uuid5(`${TENANT}|position|anchor|${doc[f]}`);
          console.log(`  ${f}=${doc[f]} anchor公式=${g} ${ghostSet.has(g) ? '★命中幽灵' : ''}`);
        }
      }
      for (const [f, v] of Object.entries(doc)) {
        if (v === null || v === undefined || v === '') continue;
        for (const [kind, col] of [['anchor', 'position'], ['row', 'position']]) {
          const g = kind === 'anchor' ? uuid5(`${TENANT}|position|anchor|${v}`) : null;
          if (g && ghostSet.has(g)) { console.log(`${t} key=${key} 字段 ${f}=${v} ⟶ anchor 公式命中幽灵`); }
        }
      }
    }
  }
  rl.close();
  if (hits) console.log(`${t}: 命中 ${hits} 行`);
}
// 幽灵公式暴力：对 2 个 ghost，试 anchor|code 与 legacy.full.<t>|key 的常见值
await c.end();

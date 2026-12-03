#!/usr/bin/env node
import crypto from 'node:crypto';
import fs from 'node:fs';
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
const ghosts = new Set(['baa1ef35-b531-582c-aa44-dd29a389964b','9baec215-d2cf-5716-862e-634916ea57c9']);
const rl = require('readline').createInterface({ input: fs.createReadStream('../../cloud/db/import/full-legacy/_jsonl/pubygxx.jsonl'), crlfDelay: Infinity });
let i = 0;
for await (const line of rl) {
  i++;
  let rec; try { rec = JSON.parse(line); } catch { continue; }
  const key = String(rec.key ?? i);
  if (ghosts.has(uuid5(`${TENANT}|employment_assignment|legacy.full.pubygxx|${key}`))) {
    console.log('key=', key, JSON.stringify(rec.doc).slice(0, 300));
  }
}
rl.close();

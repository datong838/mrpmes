#!/usr/bin/env node
// 坑 122 修复：khddcpzpgxb / khddPmDetails 旁挂规格版本曾按「源行键」派生 id，
// 跨进程 revision_no 序号互撞 → 实体被 ON CONFLICT 静默跳过 → 工单的 spec_revision_id
// 指向从未落地的幽灵行（实测 3,193 张）。
// 修复口径与加载器坑 122c 一致（幂等，可重复执行）：
//   按源行产品码（cpdm）查现有规格版本（product_spec.code 关联，主实体源落的行）；
//   查到 → 引用真实行 id；查不到 → LEGACY_DEFAULT_product_spec_revision 锚点。
// 只 UPDATE，不删除。老旁挂行的清理由 cleanup 脚本单独做、单独审。
// 用法：node scripts/repair_911_spec_ref.mjs [--dry-run]
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import crypto from 'node:crypto';

const require = createRequire(import.meta.url);
const { Client } = require('../../cloud/server/node_modules/pg');

const DRY = process.argv.includes('--dry-run');
const NS = '6f0c9a1e-6b1d-5f4c-a2e3-7d8c9b0a1f23';
const TENANT = '11111111-1111-4111-8111-111111111111';
const JSONL_DIR = path.resolve(import.meta.dirname, '../../cloud/db/import/full-legacy/_jsonl');

function uuid5(name) {
  const ns = Buffer.from(NS.replace(/-/g, ''), 'hex');
  const h = crypto.createHash('sha1').update(ns).update(name, 'utf8').digest();
  const b = Buffer.from(h.subarray(0, 16));
  b[6] = (b[6] & 0x0f) | 0x50;
  b[8] = (b[8] & 0x3f) | 0x80;
  const s = b.toString('hex');
  return `${s.slice(0, 8)}-${s.slice(8, 12)}-${s.slice(12, 16)}-${s.slice(16, 20)}-${s.slice(20)}`;
}
const LEGACY_DEFAULT_SPEC_REV = uuid5(`${TENANT}|product_spec_revision|anchor|LEGACY_DEFAULT_product_spec_revision`);

const SOURCES = [
  { file: 'khddcpzpgxb.jsonl', orderField: 'wfddbh', cpdmField: 'cpdm' },
  { file: 'khddPmDetails.jsonl', orderField: 'prjNo', cpdmField: 'cpdm' },
];

const orderCpdm = new Map(); // 工单号 → cpdm（首个非空）
for (const { file, orderField, cpdmField } of SOURCES) {
  const p = path.join(JSONL_DIR, file);
  if (!fs.existsSync(p)) { console.error(`[缺源] ${p}`); process.exit(1); }
  const rl = readline.createInterface({ input: fs.createReadStream(p, 'utf8'), crlfDelay: Infinity });
  let n = 0;
  for await (const line of rl) {
    const d = JSON.parse(line).doc;
    n++;
    const ono = String(d[orderField] ?? '').trim();
    if (!ono || orderCpdm.has(ono)) continue;
    orderCpdm.set(ono, String(d[cpdmField] ?? '').trim());
  }
  console.log(`[map] ${file}: ${n} 行 → 工单映射累计 ${orderCpdm.size}`);
}

const c = new Client({ connectionString: process.env.DATABASE_URL || 'postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe' });
await c.connect();

const anchorOk = (await c.query(`SELECT 1 FROM product_spec_revision WHERE id = $1`, [LEGACY_DEFAULT_SPEC_REV])).rowCount > 0;
if (!anchorOk) { console.error(`[缺锚点] LEGACY_DEFAULT_product_spec_revision 不在库（${LEGACY_DEFAULT_SPEC_REV}），先跑加载器`); process.exit(1); }

const specCache = new Map(); // cpdm → id | null（null=走锚点）
async function resolveSpec(cpdm) {
  if (specCache.has(cpdm)) return specCache.get(cpdm);
  let id = null;
  if (cpdm) {
    const r = await c.query(
      `SELECT s.id::text AS id FROM product_spec_revision s
       JOIN product_spec ps ON ps.id = s.spec_id
       WHERE s.tenant_id = $1 AND ps.code = $2
       ORDER BY s.revision_no DESC LIMIT 1`, [TENANT, cpdm]);
    if (r.rowCount) id = r.rows[0].id;
  }
  specCache.set(cpdm, id);
  return id;
}

const dangling = (await c.query(`
  SELECT p.id::text AS id, p.order_no FROM production_order p
  WHERE NOT EXISTS (SELECT 1 FROM product_spec_revision r WHERE r.id = p.spec_revision_id)`)).rows;
console.log(`[悬空工单] ${dangling.length}`);

let realSpec = 0, anchorRef = 0, noSource = 0;
const upd = [];
for (const { id, order_no } of dangling) {
  const cpdm = orderCpdm.get(String(order_no).trim());
  if (cpdm === undefined) { noSource++; if (noSource <= 5) console.error(`[无源映射] ${order_no}`); continue; }
  let target = await resolveSpec(cpdm);
  if (target) realSpec++;
  else { target = LEGACY_DEFAULT_SPEC_REV; anchorRef++; }
  upd.push([id, target]);
}
console.log(`[可修复] ${upd.length}（引用真实规格 ${realSpec}，走锚点 ${anchorRef}，无源映射 ${noSource}）`);
if (DRY) { console.log('[dry-run] 不执行 UPDATE'); await c.end(); process.exit(0); }

await c.query('BEGIN');
for (const [id, target] of upd) {
  await c.query(`UPDATE production_order SET spec_revision_id = $2::uuid WHERE id = $1::uuid`, [id, target]);
}
await c.query('COMMIT');
const left = (await c.query(`
  SELECT count(*)::int n FROM production_order p
  WHERE NOT EXISTS (SELECT 1 FROM product_spec_revision r WHERE r.id = p.spec_revision_id)`)).rows[0].n;
console.log(`[完成] 已修复 ${upd.length} 张工单，剩余悬空 ${left}`);
await c.end();

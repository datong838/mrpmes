/**
 * 维护：把 goods_receipt_line 的采购行引用从「占位行」重指到真实 purchase_order_line
 *
 *   node tasknet/scripts/fix_receipt_line_po_ref.mjs            # dry-run
 *   node tasknet/scripts/fix_receipt_line_po_ref.mjs --commit   # 写库
 *   node tasknet/scripts/fix_receipt_line_po_ref.mjs --commit --purge-placeholders
 *
 * 背景（2026-12-03 实测）：
 *   - purchase_order_line 18,225 行 = 真实 9,209 + 占位 9,016（line_no>10000、quantity=0）。
 *   - 占位行是 clrkdnr 导入时 placeholder 策略造的：clrkdnr.cgdh 是复合串
 *     `<采购单号#行号=次数>`，其中「行号」并不是 cljhcgdnr.cx（实测 PO 2025040031 只有
 *     3 行 cx=1..3，而明细写的是 #100/#8/#30），按它做父键必然造锚点。
 *   - 正确的关联键是 (采购单号, 物料代码)：clrkdnr.cldm 与 cljhcgdnr.cldm 同一编码空间，
 *     实测 8,689 行有采购号的明细里 8,530 行命中（98.2%），只有 174 个 (单号,物料) 组重复。
 *
 * 不做的事：不猜价格、不改数量、不删真实行。占位行只有在 --purge-placeholders 且
 * 「已无任何引用」时才删，删前导出 CSV。
 */
import pg from './node_modules/pg/lib/index.js';
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';

const TENANT = process.env.TENANT_ID || '11111111-1111-4111-8111-111111111111';
const URL_ = process.env.DATABASE_URL || 'postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe';
const COMMIT = process.argv.includes('--commit');
const PURGE = process.argv.includes('--purge-placeholders');
const JSONL = path.resolve(import.meta.dirname, '../../cloud/db/import/full-legacy/_jsonl');
const OUTDIR = path.resolve(import.meta.dirname, '..', '911-采购行重指-20261203');

const readJsonl = (t) => fs.readFileSync(path.join(JSONL, `${t}.jsonl`), 'utf8')
  .trim().split('\n').map(l => JSON.parse(l).doc);

const c = new pg.Client({ connectionString: URL_ });
await c.connect();

// 1) 真实行索引：(单号,物料) -> [行]
// 用导入器同一条 id 公式直接算 id（uuid5(租户|purchase_order_line|legacy.full.cljhcgdnr|行键)），
// 再问库「这行在不在」。绕开 item 关联——物料被锚点化时 join item.code 会全部落空（实测 48 行）。
const NS = '6f0c9a1e-6b1d-5f4c-a2e3-7d8c9b0a1f23';
const uuid5 = (name) => {
  const ns = Buffer.from(NS.replace(/-/g, ''), 'hex');
  const h = crypto.createHash('sha1').update(ns).update(name, 'utf8').digest();
  const b = Buffer.from(h.subarray(0, 16));
  b[6] = (b[6] & 0x0f) | 0x50; b[8] = (b[8] & 0x3f) | 0x80;
  const hex = b.toString('hex');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
};
// 采购行源表（带行键 rec.key，id 公式要用它）
const cgLines = fs.readFileSync(path.join(JSONL, 'cljhcgdnr.jsonl'), 'utf8')
  .trim().split('\n').map(l => JSON.parse(l));
const cgIds = new Map(); // id -> {cgdh, cldm, cx, qty}
for (const rec of cgLines) {
  const d = rec.doc || {};
  const id = uuid5(`${TENANT}|purchase_order_line|legacy.full.cljhcgdnr|${rec.key ?? ''}`);
  cgIds.set(id, { cgdh: String(d.cgdh ?? ''), cldm: String(d.cldm ?? ''), cx: Number(d.cx ?? 0), qty: Number(d.sl ?? NaN) });
}
const existing = new Set((await c.query(
  `select id::text id from purchase_order_line where tenant_id=$1 and line_no <= 10000`, [TENANT])).rows.map(r => r.id));
const byPOItem = new Map();
for (const [id, info] of cgIds) {
  if (!existing.has(id)) continue;
  const k = `${info.cgdh}\u0001${info.cldm}`;
  if (!byPOItem.has(k)) byPOItem.set(k, []);
  byPOItem.get(k).push({ lid: id, line_no: info.cx, qty: info.qty });
}
console.log(`源采购行 ${cgIds.size}｜库内真实行 ${existing.size}｜(单号,物料) 组 ${byPOItem.size}｜重复组 ${[...byPOItem.values()].filter(v => v.length > 1).length}`);

// 2) 来源明细：clrkdnr (rkdh, cx) -> {po, mid, times, cldm, sl}
const PAT = /^<(.+?)#([\d.]+)=(\d+)>$/;
const srcMap = new Map();
const stat = { 无采购号: 0, 格式不符: 0, 命中唯一: 0, 命中多个: 0, 未命中: 0 };
for (const d of readJsonl('clrkdnr')) {
  const cg = d.cgdh;
  if (!cg) { stat.无采购号++; continue; }
  const m = PAT.exec(String(cg));
  if (!m) { stat.格式不符++; continue; }
  const po = m[1], mid = Number(m[2]), times = Number(m[3]);
  const cands = byPOItem.get(`${po}\u0001${d.cldm}`) || [];
  let pick = null;
  if (cands.length === 1) pick = cands[0];
  else if (cands.length > 1) {
    // 同一单同物料多行：优先用复合串里的行号精确匹配；再退化为数量匹配
    const byNo = cands.filter(x => Number(x.line_no) === mid);
    if (byNo.length === 1) pick = byNo[0];
    else {
      const q = d.sl == null ? null : Number(d.sl);
      const byQty = q == null ? [] : cands.filter(x => Number(x.qty) === q);
      if (byQty.length === 1) pick = byQty[0];
    }
    if (pick) stat.命中多个++; else stat.未命中++;
  } else stat.未命中++;
  if (pick) { if (cands.length === 1) stat.命中唯一++; srcMap.set(`${d.rkdh}\u0001${Number(d.cx)}`, pick.lid); }
  else if (cands.length === 0) { /* 已计入未命中 */ }
}

// 3) 现有引用
const lines = (await c.query(`
  select l.id::text lid, l.receipt_id::text rid, l.line_no, l.purchase_order_line_id::text pol,
         g.receipt_no,
         (select line_no from purchase_order_line p where p.tenant_id=l.tenant_id and p.id=l.purchase_order_line_id) pol_no
  from goods_receipt_line l
  join goods_receipt g on g.tenant_id=l.tenant_id and g.id=l.receipt_id`)).rows;
console.log(`入库明细 ${lines.length}｜当前挂占位行 ${lines.filter(x => x.pol_no > 10000).length}｜挂真实行 ${lines.filter(x => x.pol_no && x.pol_no <= 10000).length}｜空 ${lines.filter(x => !x.pol).length}`);
console.log('来源解析:', JSON.stringify(stat));

const todo = [], keep = [], missing = [], nulls = [];
for (const r of lines) {
  const want = srcMap.get(`${r.receipt_no}\u0001${Number(r.line_no)}`);
  if (!want) {
    // 有占位引用但推不出真实采购行 → 该引用是 placeholder 造的假父键，置空（不造假引用）
    if (r.pol_no > 10000) nulls.push(r);
    (r.pol ? keep : missing).push(r);
    continue;
  }
  if (want === r.pol) { keep.push(r); continue; }
  todo.push({ ...r, want });
}
console.log(`待重指 ${todo.length}｜已正确 ${keep.length}｜占位引用置空 ${nulls.length}｜无来源且无引用 ${missing.length}`);
for (const t of todo.slice(0, 5)) console.log(`  ${t.receipt_no}/${t.line_no} ${t.pol || 'NULL'} → ${t.want}`);

const placeholders = (await c.query(`
  select id::text id from purchase_order_line where tenant_id=$1 and line_no > 10000`, [TENANT])).rows.map(x => x.id);
const refAfter = (await c.query(`
  select count(*)::int n from goods_receipt_line
  where purchase_order_line_id = any($1::uuid[])`, [placeholders])).rows[0].n;

fs.mkdirSync(OUTDIR, { recursive: true });
const snap = ['\uFEFF入库明细id,入库单号,行号,原采购行id,新采购行id'];
for (const t of todo) snap.push([t.lid, t.receipt_no, t.line_no, t.pol || '', t.want].join(','));
fs.writeFileSync(path.join(OUTDIR, 'goods_receipt_line_po_repoint.csv'), snap.join('\n') + '\n');

if (!COMMIT) { console.log('[dry-run] 未写库。'); await c.end(); process.exit(0); }

await c.query('BEGIN');
let n = 0;
for (const t of todo) {
  const r = await c.query(`update goods_receipt_line set purchase_order_line_id=$1, updated_at=now()
    where tenant_id=$2 and id=$3`, [t.want, TENANT, t.lid]);
  n += r.rowCount;
}
console.log(`[commit] 重指 ${n} 行`);
let nNull = 0;
for (const t of nulls) {
  const r = await c.query(`update goods_receipt_line set purchase_order_line_id=null, updated_at=now()
    where tenant_id=$2 and id=$1`, [t.lid, TENANT]);
  nNull += r.rowCount;
}
console.log(`[commit] 占位引用置空 ${nNull} 行`);

let purged = 0;
if (PURGE) {
  const stillRef = (await c.query(`select count(*)::int n from goods_receipt_line where purchase_order_line_id = any($1::uuid[])`, [placeholders])).rows[0].n;
  const others = (await c.query(`
    select (select count(*) from purchase_commercial_revision where purchase_order_line_id = any($1::uuid[]))
         + (select count(*) from purchase_order_line_quantity_revision where purchase_order_line_id = any($1::uuid[]))
         + (select count(*) from fund_plan_source where purchase_order_line_id = any($1::uuid[]))
         + (select count(*) from receipt_confirmation where purchase_order_line_id = any($1::uuid[]))
         + (select count(*) from receipt_source_binding where purchase_order_line_id = any($1::uuid[]))
         + (select count(*) from purchase_demand_allocation where purchase_order_line_id = any($1::uuid[]))
         + (select count(*) from purchase_quote_adoption where purchase_order_line_id = any($1::uuid[]))
         + (select count(*) from subcontract_direct_handover where purchase_order_line_id = any($1::uuid[]))
         + (select count(*) from exposure_economic_source where purchase_order_line_id = any($1::uuid[]))
         + (select count(*) from goods_receipt_line where purchase_order_line_id = any($1::uuid[])) as n`, [placeholders])).rows[0].n;
  console.log(`[purge] 占位行 ${placeholders.length}｜仍被引用 入库明细 ${stillRef} / 其它表 ${others}`);
  // pg 把 bigint 求和返回成字符串，必须转数字再比（否则 '0' === 0 为 false，永远不删）
  if (Number(stillRef) === 0 && Number(others) === 0) {
    const dump = (await c.query(`
      select l.* from purchase_order_line l where l.tenant_id=$1 and l.line_no > 10000`, [TENANT])).rows;
    if (dump.length) {
      const cols = Object.keys(dump[0]);
      fs.writeFileSync(path.join(OUTDIR, 'purged_purchase_order_line.csv'),
        '\uFEFF' + cols.join(',') + '\n' + dump.map(x => cols.map(k => `"${x[k] ?? ''}"`).join(',')).join('\n') + '\n');
    }
    const d = await c.query(`delete from purchase_order_line where tenant_id=$1 and line_no > 10000`, [TENANT]);
    purged = d.rowCount;
    console.log(`[purge] 已删占位行 ${purged}（快照 purged_purchase_order_line.csv）`);
  } else {
    console.log('[purge] 仍有引用，取消删除');
  }
}
await c.query('COMMIT');

const after = (await c.query(`
  select (select count(*)::int from purchase_order_line) lines,
         (select count(*)::int from purchase_order_line where line_no > 10000) ph,
         (select count(*)::int from goods_receipt_line l
            where l.purchase_order_line_id is not null
              and not exists (select 1 from purchase_order_line p where p.tenant_id=l.tenant_id and p.id=l.purchase_order_line_id)) orphan`)).rows[0];
console.log('[verify]', JSON.stringify(after));
fs.writeFileSync(path.join(OUTDIR, 'README.txt'),
  `采购行重指 ${new Date().toISOString()}\n重指 ${n} 行｜删除占位 ${purged} 行\n来源解析 ${JSON.stringify(stat)}\n`);
await c.end();

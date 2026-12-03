/**
 * 发货明细 → 销售订单行 回指（后处理）
 *
 * 问题（2026-12-03 查实）：
 *   `delivery_line.sales_order_line_id` 55,007 行全部有值，但只指向 61 个订单行——
 *   因为这些值是 placeholder 策略造的锚点，不是真实订单行。
 *   源头其实有键：`fhdnr.ddbh/ddhc` 与 `xsfhdnr.ddbh/ddhc`（订单号 + 订单行号），
 *   抽样 300 行按 (订单号, 行号) 全部命中库内 sales_order_line。
 *
 * 做法：按「发货单号 + 行号」定位 delivery_line，按源文件里的 (ddbh, ddhc)
 *   查到真实 order line，再 UPDATE 回指。只改引用，不动数量金额等业务值。
 *
 * 幂等：重跑只会把已经正确的行跳过（比较目标 id）。
 * 用法：
 *   node scripts/link_delivery_order_line.mjs           # 干跑
 *   node scripts/link_delivery_order_line.mjs --commit  # 写库
 */
import fs from 'node:fs';
import path from 'node:path';
import pg from './node_modules/pg/lib/index.js';

const arg = (k, d) => {
  const i = process.argv.indexOf(`--${k}`);
  return i > 0 ? process.argv[i + 1] : d;
};
const COMMIT = process.argv.includes('--commit');
const DB = process.env.DATABASE_URL || 'postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe';
const TENANT = process.env.TENANT_ID || '11111111-1111-4111-8111-111111111111';
const JSONL = arg('jsonl', path.resolve(process.cwd(), '../cloud/db/import/full-legacy/_jsonl'));

const readJsonl = (t) =>
  fs
    .readFileSync(path.join(JSONL, `${t}.jsonl`), 'utf8')
    .trim()
    .split('\n')
    .map((l) => JSON.parse(l))
    .map((r) => r.doc ?? r);

const c = new pg.Client({ connectionString: DB });
await c.connect();

// 1) 源侧：(发货单号, 行号) -> (ddbh, ddhc)
const src = new Map();
let srcNoOrder = 0;
for (const [table, docNoField] of [
  ['fhdnr', 'fhdh'],
  ['xsfhdnr', 'xsfhdh'],
]) {
  for (const d of readJsonl(table)) {
    const key = `${String(d[docNoField] ?? '').trim()}#${Number(d.cx ?? 0)}`;
    const ddbh = String(d.ddbh ?? '').trim();
    if (!ddbh) {
      srcNoOrder += 1;
      continue;
    }
    src.set(key, { ddbh, ddhc: Number(d.ddhc ?? 0) });
  }
}
console.log(`源侧可用键 ${src.size}｜无订单号行 ${srcNoOrder}`);

// 2) 订单行索引：(order_no, line_no) -> id
const lines = (
  await c.query(
    `select l.id::text id, o.order_no, l.line_no
       from sales_order_line l
       join sales_order o on o.tenant_id = l.tenant_id and o.id = l.order_id
      where l.tenant_id = $1`,
    [TENANT],
  )
).rows;
const lineIdx = new Map(lines.map((r) => [`${r.order_no}#${Number(r.line_no)}`, r.id]));
console.log(`订单行索引 ${lineIdx.size}`);

// 3) 库内发货明细：(delivery_no, line_no) -> 现有引用
const dbRows = (
  await c.query(
    `select d.delivery_no, l.line_no, l.id::text lid, l.sales_order_line_id::text cur
       from delivery_line l
       join delivery d on d.tenant_id = l.tenant_id and d.id = l.delivery_id
      where l.tenant_id = $1`,
    [TENANT],
  )
).rows;
console.log(`库内发货明细 ${dbRows.length}`);

const todo = [];
const keep = [];
const noSrc = [];
const noLine = [];
const seen = new Set();

for (const r of dbRows) {
  const key = `${r.delivery_no}#${Number(r.line_no)}`;
  seen.add(key);
  const s = src.get(key);
  if (!s) {
    noSrc.push(r);
    continue;
  }
  const want = lineIdx.get(`${s.ddbh}#${s.ddhc}`);
  if (!want) {
    noLine.push({ ...r, ddbh: s.ddbh, ddhc: s.ddhc });
    continue;
  }
  if (want === r.cur) keep.push(r);
  else todo.push({ ...r, want });
}

console.log(
  `待回指 ${todo.length}｜已正确 ${keep.length}｜源无订单号 ${noSrc.length}｜订单行查不到 ${noLine.length}`,
);
if (noLine.length) {
  const sample = noLine.slice(0, 5).map((x) => `${x.ddbh}#${x.ddhc}`);
  console.log(`  查不到样例（订单号#行号）：${sample.join(', ')}`);
}
const srcOnly = [...src.keys()].filter((k) => !seen.has(k)).length;
console.log(`源有但库里没有对应明细行 ${srcOnly}`);

if (!COMMIT) {
  console.log('\n[dry-run] 未写库。加 --commit 执行。');
  await c.end();
  process.exit(0);
}

if (!todo.length) {
  console.log('[commit] 无需更新（幂等）');
  await c.end();
  process.exit(0);
}

await c.query('BEGIN');
let n = 0;
try {
  for (const t of todo) {
    const r = await c.query(
      `update delivery_line set sales_order_line_id = $1, updated_at = now()
        where tenant_id = $2 and id = $3`,
      [t.want, TENANT, t.lid],
    );
    n += r.rowCount;
  }
  await c.query('COMMIT');
} catch (e) {
  await c.query('ROLLBACK');
  console.error('[commit] 回滚：', e.message);
  await c.end();
  process.exit(1);
}
console.log(`[commit] 回指 ${n} 行`);

const after = (
  await c.query(
    `select count(*)::int total,
            count(distinct sales_order_line_id)::int distinct_lines,
            count(*) filter (where not exists (
              select 1 from sales_order_line l
               where l.tenant_id = delivery_line.tenant_id and l.id = delivery_line.sales_order_line_id
            ))::int orphan
       from delivery_line where tenant_id = $1`,
    [TENANT],
  )
).rows[0];
console.log(
  `[verify] 明细 ${after.total}｜指向订单行种类 ${after.distinct_lines}｜悬空 ${after.orphan}`,
);
await c.end();

/**
 * 给所有分区父表补 DEFAULT 分区（幂等）
 *
 * 背景（2026-12-03）：`0001_911_full.sql` 里 88 张表是 `PARTITION BY RANGE(created_at)`，
 * 但 DDL 不建任何分区。导入一行 2026 年的数据就会报
 *   "no partition of relation \"labor_entry_data\" found for row"
 * 演练库当年是手工补的 `<表>_default`，所以这个问题一直没暴露——
 * 直到在全新库上跑 fresh + p1/p2 才炸出来。
 *
 * 做法：遍历 relkind='p' 且没有任何分区子表的表，建 `<表名>_default` DEFAULT 分区；
 * 已有子表的跳过（不覆盖真实月度分区）。
 */
import pg from './node_modules/pg/lib/index.js';

const DSN = process.env.DATABASE_URL || 'postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe';
const c = new pg.Client({ connectionString: DSN });
await c.connect();

const parents = (
  await c.query(
    `select c.relname
       from pg_class c
       join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relkind = 'p'
        and not exists (select 1 from pg_inherits i where i.inhparent = c.oid)
      order by 1`,
  )
).rows.map((r) => r.relname);

console.log(`无分区的父表 ${parents.length} 张`);
let made = 0;
for (const t of parents) {
  const child = `${t}_default`;
  try {
    await c.query(`CREATE TABLE IF NOT EXISTS "${child}" PARTITION OF "${t}" DEFAULT`);
    made += 1;
  } catch (e) {
    console.error(`  [FAIL] ${t}: ${e.message}`);
  }
}
const total = (await c.query(`select count(*)::int n from pg_inherits`)).rows[0].n;
console.log(`[done] 新建 ${made} 个 DEFAULT 分区｜分区子表合计 ${total}`);
await c.end();

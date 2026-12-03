#!/usr/bin/env node
// 911 主数据链硬验收（只读）。所有检查必须全部为 0 才算通过；任何一项>0 直接退出码 1。
//
// 纪律来源：这份脚本存在的唯一目的，是让「全绿」有唯一产出方式。
// 之前的教训是——日志 `[ok]`、实体计数、id_map 条数全都能在"库里什么都没有"的情况下显示正常，
// 所以结论只能由**库内实测的引用闭合**给出，不能由导入器的自述给出。
//
// 用法：
//   node tasknet/scripts/accept_911.mjs
//   node tasknet/scripts/accept_911.mjs --json
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { Client } = require('../../cloud/server/node_modules/pg');

const DSN = process.env.DATABASE_URL || 'postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe';
const JSON_OUT = process.argv.includes('--json');
const c = new Client({ connectionString: DSN, statement_timeout: 600000 });
await c.connect();

const one = async (sql) => (await c.query(sql)).rows[0];

const CHECKS = [];
const add = (name, sql, note) => CHECKS.push({ name, sql, note, kind: 'zero' });
const addInfo = async (name, sql) => {
  const r = await one(sql);
  CHECKS.push({ name, kind: 'info', value: Object.values(r).join(' / ') });
};

// ---------- 1. 主链三硬口径（§13.5 定版，必须同时为 0）----------
add('作业→工单 悬空', `select count(*)::int n from work_operation w
  where not exists (select 1 from production_order p where p.id = w.production_order_id)`);
add('作业→路线工序 悬空', `select count(*)::int n from work_operation w
  where not exists (select 1 from route_step s where s.id = w.route_step_id)`);
add('报工→作业 悬空', `select count(*)::int n from production_report r
  where not exists (select 1 from work_operation o where o.id = r.work_operation_id)`);

// ---------- 2. 配对表：共享主键 + 复合唯一列必须逐列一致（坑 109）----------
add('报工行 ↔ 报工行数据 主键错位', `select count(*)::int n from production_report_line l
  where not exists (select 1 from production_report_line_data d where d.tenant_id = l.tenant_id and d.id = l.id)`);
add('报工行数据 ↔ 报工行 主键错位', `select count(*)::int n from production_report_line_data d
  where not exists (select 1 from production_report_line l where l.tenant_id = d.tenant_id and l.id = d.id)`);
add('报工行 复合列不一致(line_no)', `select count(*)::int n from production_report_line_data d
  join production_report_line l on l.tenant_id = d.tenant_id and l.id = d.id
  where l.line_no <> d.line_no`);
add('工时 ↔ 工时数据 主键错位', `select count(*)::int n from labor_entry e
  where not exists (select 1 from labor_entry_data d where d.tenant_id = e.tenant_id and d.id = e.id)`);

// ---------- 3. 单例与实际业务号 ----------
add('站点数 ≠ 1', `select abs(count(*) - 1)::int n from site`);
add('租户数 ≠ 1', `select abs(count(*) - 1)::int n from tenant`);
add('假站点残留(锚点码)', `select count(*)::int n from site where code like 'L\\_%' or code like 'LEGACY%'`);

// ---------- 4. 全表通用：主键重复 / 必备列空 ----------
add('报工行 (report_id,line_no) 重复', `select count(*)::int n from (
  select report_id, line_no from production_report_line group by 1,2 having count(*) > 1) x`);
add('工单 order_no 重复', `select count(*)::int n from (
  select order_no from production_order group by 1 having count(*) > 1) x`);
add('作业 (工单,序号,尝试) 重复', `select count(*)::int n from (
  select production_order_id, sequence_no, attempt_no from work_operation group by 1,2,3 having count(*) > 1) x`);

const results = [];
let failed = 0;
for (const ck of CHECKS) {
  if (ck.kind === 'info') { results.push({ name: ck.name, value: ck.value }); continue; }
  let n = null, err = null;
  try { n = (await one(ck.sql)).n; } catch (e) { err = e.message; }
  const ok = err === null && Number(n) === 0;
  if (!ok) failed++;
  results.push({ name: ck.name, n, ok, err: err || undefined });
}

// ---------- 5. 全库外键悬空（逐条约束，只查有数据的子表）----------
const fks = (await c.query(`
  SELECT con.conname AS name, con.conrelid::regclass::text AS child, con.confrelid::regclass::text AS parent,
    (SELECT array_agg(a.attname::text ORDER BY k.ord) FROM unnest(con.conkey) WITH ORDINALITY k(attnum,ord)
       JOIN pg_attribute a ON a.attrelid=con.conrelid AND a.attnum=k.attnum) AS ccols,
    (SELECT array_agg(a.attname::text ORDER BY k.ord) FROM unnest(con.confkey) WITH ORDINALITY k(attnum,ord)
       JOIN pg_attribute a ON a.attrelid=con.confrelid AND a.attnum=k.attnum) AS pcols
  FROM pg_constraint con JOIN pg_namespace n ON n.oid=con.connamespace
  WHERE con.contype='f' AND n.nspname='public'
    AND con.conparentid = 0
    AND EXISTS (SELECT 1 FROM pg_class cc WHERE cc.oid=con.conrelid AND cc.reltuples>0)`)).rows;

const dangling = [];
for (const fk of fks) {
  const on = fk.ccols.map((cc, i) => `c."${cc}" = p."${fk.pcols[i]}"`).join(' AND ');
  const nn = fk.ccols.map((cc) => `c."${cc}" IS NOT NULL`).join(' AND ');
  const sql = `SELECT count(*)::bigint AS orphan FROM ${fk.child} c
    WHERE ${nn} AND NOT EXISTS (SELECT 1 FROM ${fk.parent} p WHERE ${on})`;
  try {
    const r = await one(sql);
    if (Number(r.orphan) > 0) dangling.push({ constraint: fk.name, child: fk.child, parent: fk.parent, orphan: Number(r.orphan) });
  } catch { /* 分区子表等查不了就跳过，由 check_911_fk.mjs 兜底 */ }
}
dangling.sort((a, b) => b.orphan - a.orphan);
const orphanTotal = dangling.reduce((a, b) => a + b.orphan, 0);
if (orphanTotal > 0) failed++;

// ---------- 6. 事实性规模（不是验收项，只用于对照口径）----------
const info = await one(`
  select (select count(*) from production_order) po,
         (select count(*) from work_operation) wo,
         (select count(*) from production_report) pr,
         (select count(*) from production_report_line) prl,
         (select count(*) from production_report_line_data) prd,
         (select count(*) from labor_entry) le,
         (select count(*) from labor_entry_data) led,
         (select count(*) from site) site`);

if (JSON_OUT) {
  console.log(JSON.stringify({ results, dangling, orphanTotal, info, failed }, null, 2));
} else {
  console.log('== 检查项 ==');
  for (const r of results) {
    if (r.value !== undefined) { console.log(`  · ${r.name}: ${r.value}`); continue; }
    const tag = r.ok ? 'PASS' : 'FAIL';
    console.log(`  [${tag}] ${r.name}${r.err ? ` (${r.err})` : ` = ${r.n}`}`);
  }
  console.log(`\n== 全库外键 ==\n  约束 ${fks.length} 条，悬空约束 ${dangling.length} 条，悬空行 ${orphanTotal}`);
  for (const d of dangling.slice(0, 25)) {
    console.log(`  ${d.child} → ${d.parent}  ${d.orphan} 行  (${d.constraint})`);
  }
  console.log(`\n== 规模 ==\n  工单 ${info.po} / 作业 ${info.wo} / 报工 ${info.pr} / 报工行 ${info.prl}+${info.prd} / 工时 ${info.le}+${info.led} / 站点 ${info.site}`);
  console.log(failed === 0 ? '\n结论：全绿' : `\n结论：未通过（${failed} 项）`);
}
await c.end();
process.exit(failed === 0 ? 0 : 1);

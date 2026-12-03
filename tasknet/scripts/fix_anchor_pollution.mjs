#!/usr/bin/env node
// 锚点污染清理：假站点 / 假部门归并（演练库专用，可重复执行）
//
// 背景（坑 112）：旧版 ensureAnchor 为了避开「同父锚点撞唯一键」，给每条锚点造了一个
// 独一无二的假父键（childAnchorCode）。假父键本身也是锚点，于是又需要假祖父……层层繁殖。
// 实测 2,000 行的小窗口就灌出 4,392 条假站点、3,050 条假部门。
// 代码已改成「占位序号承担唯一性、父键共享」，但库里已有的污染必须清掉，
// 否则「全站点单例」的约定在数据上根本不成立。
//
// 清理原则（按风险从低到高，每一步都可核对）：
//   ① 部门若与 XIDE-01 下的真实部门同码 → 把引用它的子行改指真实行，再删假行；
//   ② 部门若在 XIDE-01 下无同码 → 直接改挂 XIDE-01（保留行与 id，不动任何引用）；
//   ③ 站点除 XIDE-01 外全部删除（此时应当已无子行引用）。
//
// 用法：
//   node tasknet/scripts/fix_anchor_pollution.mjs --dry-run      # 只报告
//   node tasknet/scripts/fix_anchor_pollution.mjs               # 执行
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { Client } = require('../../cloud/server/node_modules/pg');

const DRY = process.argv.includes('--dry-run');
const DSN = process.env.DATABASE_URL || 'postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe';
const SITE_CODE = 'XIDE-01';

const c = new Client({ connectionString: DSN });
await c.connect();

const one = async (sql, params = []) => (await c.query(sql, params)).rows[0];
const all = async (sql, params = []) => (await c.query(sql, params)).rows;

const site = await one(`SELECT id::text AS id FROM site WHERE code = $1 LIMIT 1`, [SITE_CODE]);
if (!site) { console.error(`找不到站点 ${SITE_CODE}，中止`); process.exit(1); }
const REAL = site.id;
console.log(`真实站点 ${SITE_CODE} = ${REAL}`);

// 引用 department 的外键列（从库内元数据取，不硬编码表名）
const deptRefs = (await all(`
  SELECT con.conrelid::regclass::text AS child, a.attname::text AS col
  FROM pg_constraint con
  JOIN LATERAL unnest(con.conkey) k(attnum) ON TRUE
  JOIN pg_attribute a ON a.attrelid = con.conrelid AND a.attnum = k.attnum
  WHERE con.contype = 'f' AND con.confrelid = 'department'::regclass AND a.attname = 'department_id'`));
// 引用 site 的外键列
const siteRefs = (await all(`
  SELECT con.conrelid::regclass::text AS child
  FROM pg_constraint con
  WHERE con.contype = 'f' AND con.confrelid = 'site'::regclass
    AND EXISTS (SELECT 1 FROM pg_attribute a WHERE a.attrelid = con.conrelid AND a.attname = 'site_id')`));

const before = await one(`SELECT count(*)::int n FROM site`);
console.log(`清理前站点数 ${before.n}`);

if (DRY) {
  const dup = await one(`
    SELECT count(*)::int n FROM department d
    WHERE d.site_id <> $1 AND EXISTS (
      SELECT 1 FROM department r WHERE r.site_id = $1 AND r.code = d.code)`, [REAL]);
  const mv = await one(`
    SELECT count(*)::int n FROM department d
    WHERE d.site_id <> $1 AND NOT EXISTS (
      SELECT 1 FROM department r WHERE r.site_id = $1 AND r.code = d.code)`, [REAL]);
  console.log(`待归并（同码已存在，需改指真实行）: ${dup.n}`);
  console.log(`待改挂（XIDE-01 下无同码，直接改 site_id）: ${mv.n}`);
  for (const r of siteRefs) {
    const x = await one(`SELECT count(*)::int n FROM ${r.child} WHERE site_id <> $1`, [REAL]);
    if (x.n) console.log(`  引用假站点: ${r.child} = ${x.n}`);
  }
  await c.end();
  process.exit(0);
}

await c.query('BEGIN');
// 关掉触发器，改指向期间避免 RESTRICT 阻断（本次只在演练库执行）
await c.query(`SET LOCAL session_replication_role = replica`);

// ① 同码归并
const dups = await all(`
  SELECT d.id::text AS fake, r.id::text AS real
  FROM department d
  JOIN department r ON r.site_id = $1 AND r.code = d.code AND r.id <> d.id
  WHERE d.site_id <> $1`, [REAL]);
let moved = 0;
for (const { fake, real } of dups) {
  for (const ref of deptRefs) {
    const res = await c.query(`UPDATE ${ref.child} SET department_id = $1 WHERE department_id = $2`, [real, fake]);
    moved += res.rowCount;
  }
  await c.query(`DELETE FROM department WHERE id = $1`, [fake]);
}
console.log(`① 同码归并：${dups.length} 组，改指子行 ${moved} 行`);

// ② 无同码的直接改挂
const mv = await c.query(`UPDATE department SET site_id = $1 WHERE site_id <> $1`, [REAL]);
console.log(`② 改挂 XIDE-01：${mv.rowCount} 行`);

// ③ 删假站点
let removedSiteRefs = 0;
for (const ref of siteRefs) {
  const res = await c.query(`UPDATE ${ref.child} SET site_id = $1 WHERE site_id <> $1`, [REAL]);
  if (res.rowCount) { removedSiteRefs += res.rowCount; console.log(`   改指 ${ref.child} ${res.rowCount} 行`); }
}
const del = await c.query(`DELETE FROM site WHERE id <> $1`, [REAL]);
console.log(`③ 删除假站点 ${del.rowCount} 条（子行改指 ${removedSiteRefs} 行）`);

await c.query('COMMIT');
await c.query(`SET session_replication_role = origin`);

const after = await one(`SELECT count(*)::int n FROM site`);
const dept = await one(`SELECT count(*)::int n FROM department`);
console.log(`清理后：站点 ${after.n} 条，部门 ${dept.n} 条`);
await c.end();

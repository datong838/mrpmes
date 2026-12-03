#!/usr/bin/env node
// 911 演练库外键完整性核查（只读）
//
// 背景：导入会话用 `session_replication_role = replica` 关掉了外键触发器（坑 2/3），
// 所以「导入成功」不等于「引用闭合」——必须事后逐条 LEFT JOIN 数悬空行。
// 文档 §1 提到的验收指标「FK 未验证 = 0」在占位策略下永远是 0，不能用作证据；本脚本才是。
//
// 用法：
//   node tasknet/scripts/check_911_fk.mjs                 # 只查有数据的子表
//   node tasknet/scripts/check_911_fk.mjs --all           # 全部 911 表（慢）
//   node tasknet/scripts/check_911_fk.mjs --min-rows 1 --csv out.csv
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { Client } = require('../../cloud/server/node_modules/pg');
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');

const ARGV = process.argv.slice(2);
const argOf = (n, d) => { const i = ARGV.indexOf(n); return i >= 0 ? ARGV[i + 1] : d; };
const has = (n) => ARGV.includes(n);
const DSN = argOf('--dsn', process.env.DATABASE_URL || 'postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe');
const CSV = argOf('--csv', '');
const ALL = has('--all');
const TIMEOUT_MS = Number(argOf('--timeout', '600000'));

const c = new Client({ connectionString: DSN, statement_timeout: TIMEOUT_MS });
await c.connect();

// 子表有数据的才查（--all 时全查）
// 坑 114（已修正结论）：曾以为「指向 _default 的外键」是建库 bug，准备删掉。
// 复核后确认是 PostgreSQL **自动生成的克隆约束**：当外键引用的是分区表（relkind='p'）时，
// PG 会为每个分区各建一条 conislocal=false、conparentid 指向父约束的克隆。
// 它们不能单独 DROP（cannot drop inherited constraint），也不该被算两次。
// 正确口径：排除 conparentid 非空的派生约束 —— 父约束查一次已覆盖全部分区。
const childFilter = ALL
  ? `AND con.conparentid = 0`
  : `AND con.conparentid = 0
     AND EXISTS (SELECT 1 FROM pg_class cc WHERE cc.oid = con.conrelid AND cc.reltuples > 0)`;

const fks = (await c.query(`
  SELECT con.conname AS name,
         con.conrelid::regclass::text  AS child,
         con.confrelid::regclass::text AS parent,
         (SELECT array_agg(a.attname::text ORDER BY k.ord)
            FROM unnest(con.conkey) WITH ORDINALITY k(attnum, ord)
            JOIN pg_attribute a ON a.attrelid = con.conrelid AND a.attnum = k.attnum) AS ccols,
         (SELECT array_agg(a.attname::text ORDER BY k.ord)
            FROM unnest(con.confkey) WITH ORDINALITY k(attnum, ord)
            JOIN pg_attribute a ON a.attrelid = con.confrelid AND a.attnum = k.attnum) AS pcols
  FROM pg_constraint con
  JOIN pg_namespace n ON n.oid = con.connamespace
  WHERE con.contype = 'f' AND n.nspname = 'public'
  ${childFilter}
  ORDER BY 2, 1`)).rows;

const rows = [];
let idx = 0;
for (const fk of fks) {
  idx++;
  const on = fk.ccols.map((cc, i) => `c."${cc}" = p."${fk.pcols[i]}"`).join(' AND ');
  const notNull = fk.ccols.map((cc) => `c."${cc}" IS NOT NULL`).join(' AND ');
  const sql = `SELECT count(*)::bigint AS orphan FROM ${fk.child} c
               WHERE ${notNull}
                 AND NOT EXISTS (SELECT 1 FROM ${fk.parent} p WHERE ${on})`;
  try {
    const r = await c.query(sql);
    const orphan = Number(r.rows[0].orphan);
    if (orphan > 0) rows.push({ child: fk.child, parent: fk.parent, fk: fk.name, cols: fk.ccols.join('+'), orphan });
  } catch (e) {
    rows.push({ child: fk.child, parent: fk.parent, fk: fk.name, cols: fk.ccols.join('+'), orphan: -1, err: e.message.slice(0, 80) });
  }
  if (idx % 50 === 0) process.stdout.write(`  已查 ${idx}/${fks.length}\r`);
}

const bad = rows.filter((r) => r.orphan > 0).sort((a, b) => b.orphan - a.orphan);
const err = rows.filter((r) => r.orphan === -1);

console.log(`\n外键总数 ${fks.length}｜悬空 ${bad.length} 条约束｜合计悬空行 ${bad.reduce((s, r) => s + r.orphan, 0)}`);
if (err.length) console.log(`查询失败 ${err.length} 条：`, err.slice(0, 5));
if (bad.length) {
  console.log('\n子表\t父表\t约束\t列\t悬空行');
  for (const r of bad.slice(0, 40)) console.log(`${r.child}\t${r.parent}\t${r.fk}\t${r.cols}\t${r.orphan}`);
  if (bad.length > 40) console.log(`… 其余 ${bad.length - 40} 条见 ${CSV || '（加 --csv 落盘）'}`);
}
if (CSV) {
  const esc = (s) => `"${String(s).replace(/"/g, '""')}"`;
  fs.writeFileSync(CSV, '\ufeff' + ['子表,父表,约束,列,悬空行', ...rows.map((r) => [r.child, r.parent, r.fk, r.cols, r.orphan].map(esc).join(','))].join('\n') + '\n');
  console.log('→', CSV);
}
await c.end();

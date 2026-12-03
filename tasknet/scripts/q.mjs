#!/usr/bin/env node
// 演练库/正式库通用查询小工具（替代本机缺失的 psql）
// 用法：
//   node tasknet/scripts/q.mjs "select 1"                  # 默认连 mes_911_ddl_probe
//   node tasknet/scripts/q.mjs -d mes_shard_01 "select 1"
//   node tasknet/scripts/q.mjs -f file.sql
//   DATABASE_URL=... node tasknet/scripts/q.mjs "..."
// 输出：TSV（-t 关闭表头）；-j 输出 JSON；-c 输出单值（第一行第一列）
import { createRequire } from 'node:module';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
const { Client } = require('../../cloud/server/node_modules/pg');

const argv = process.argv.slice(2);
let db = 'mes_911_ddl_probe';
let file = null;
let json = false;
let scalar = false;
const sqlParts = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '-d') db = argv[++i];
  else if (a === '-f') file = argv[++i];
  else if (a === '-j') json = true;
  else if (a === '-c') scalar = true;
  else sqlParts.push(a);
}
const sql = file ? fs.readFileSync(file, 'utf8') : sqlParts.join(' ');
if (!sql.trim()) { console.error('用法: q.mjs [-d db] [-j|-c] "<sql>" | -f file.sql'); process.exit(2); }

const dsn = process.env.DATABASE_URL || `postgres://mrpmes@127.0.0.1:5432/${db}`;
const c = new Client({ connectionString: dsn });
await c.connect();
try {
  const r = await c.query(sql);
  const rows = Array.isArray(r) ? r[r.length - 1].rows : r.rows;
  const fields = Array.isArray(r) ? r[r.length - 1].fields : r.fields;
  if (scalar) {
    const first = rows[0] || {};
    console.log(Object.values(first)[0] ?? '');
  } else if (json) {
    console.log(JSON.stringify(rows, null, 2));
  } else {
    if (fields?.length) console.log(fields.map((f) => f.name).join('\t'));
    for (const row of rows) console.log(fields.map((f) => (row[f.name] === null ? '\\N' : String(row[f.name]))).join('\t'));
  }
} catch (e) {
  console.error('SQL ERROR:', e.message);
  process.exitCode = 1;
} finally {
  await c.end();
}

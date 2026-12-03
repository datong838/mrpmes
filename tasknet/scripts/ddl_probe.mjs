// 911 阶段③DDL 演练器：在空库上逐语句执行 0001_911_full.sql 的 UP/DOWN，
// 并统计 PG 实际建成的对象数。用法：
//   node ddl_probe.mjs <dbname> [up|down|both]   (默认 both：up→统计→down→统计)
// 注意：必须逐语句执行，p.query(整段多语句) 在 PG 里只执行最后一条，会假成功。
import pg from 'pg';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
const SQL = path.join(ROOT, 'cloud/db/migration/0001_911_full.sql');

const db = process.argv[2] || 'mes_911_ddl_probe';
const mode = process.argv[3] || 'both';
const DSN = process.env.MES_PG_DSN || `postgres://mrpmes@127.0.0.1:5432/${db}`;
const p = new pg.Pool({ connectionString: DSN });
const sql = fs.readFileSync(SQL, 'utf8');

function splitUpDown(sql) {
  const [up, down] = sql.split('-- +migrate Down');
  return [up.replace('-- +migrate Up', ''), down];
}

async function runStatements(section, label) {
  let buf = '', n = 0;
  const t0 = Date.now();
  for (const line of section.split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('--')) continue;
    buf += line + '\n';
    if (t.endsWith(';')) {
      try { await p.query(buf); n++; }
      catch (e) {
        console.log(`FAIL ${label} 语句#${n + 1}:`, buf.trim().slice(0, 220));
        console.log('  错误:', e.message.slice(0, 250));
        throw e;
      }
      buf = '';
    }
  }
  console.log(`${label} 成功：${n} 条语句，${((Date.now() - t0) / 1000).toFixed(1)}s`);
}

async function stats(label) {
  const q = async (s) => (await p.query(s)).rows[0].n;
  console.log(`--- ${label} ---`);
  console.log('  表:', await q(`select count(*)::int as n from information_schema.tables where table_schema='public'`));
  console.log('  列:', await q(`select count(*)::int as n from information_schema.columns where table_schema='public'`));
  console.log('  主键表:', await q(`select count(*)::int as n from information_schema.table_constraints where constraint_type='PRIMARY KEY' and table_schema='public'`));
  console.log('  UNIQUE:', await q(`select count(*)::int as n from information_schema.table_constraints where constraint_type='UNIQUE' and table_schema='public'`));
  console.log('  CHECK:', await q(`select count(*)::int as n from pg_constraint where contype='c'`));
  console.log('  FK:', await q(`select count(*)::int as n from pg_constraint where contype='f'`));
  console.log('  EXCLUDE:', await q(`select count(*)::int as n from pg_constraint where contype='x'`));
  console.log('  索引:', await q(`select count(*)::int as n from pg_indexes where schemaname='public' and indexname not like '%_pkey'`));
}

const [up, down] = splitUpDown(sql);
try {
  if (mode === 'up' || mode === 'both') { await runStatements(up, 'UP'); await stats('UP 后'); }
  if (mode === 'down' || mode === 'both') { await runStatements(down, 'DOWN'); await stats('DOWN 后'); }
} finally {
  await p.end();
}

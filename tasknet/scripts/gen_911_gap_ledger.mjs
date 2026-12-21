#!/usr/bin/env node
// 911 承接归因台账生成器（只读，不写业务库）
//
// 目的：回答一个问题——「老系统 182 张表，每一张到底承接了多少、没承接的是什么原因」。
// 口径全部来自库内真实产物：
//   legacy.load_log   每条源表的 src_rows / entity_rows / attr_rows（真跑时写入）
//   legacy.unmapped   每行未入表的 reason + detail（required_missing / code_value_pending / …）
// 加上源表 jsonl 的列名，用来区分「映射待补」（老表有这列但没登记）与「结构性不可承接」
//（老系统压根没有这个字段）。这个区分决定了下一步是写代码还是找业务确认。
//
// 用法：
//   node tasknet/scripts/gen_911_gap_ledger.mjs [--out 911-逐表归因台账.csv]
//   DATABASE_URL=... TENANT_ID=...  仍按 load_911.mjs 的约定
//
// 输出：
//   CSV  老表,源行,实体行,旁表行,承接率,归因类别,主因,主因明细,源表列数
//   控制台  分类汇总 + 体量 TOP 缺口
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const { Client } = require('../../cloud/server/node_modules/pg');

const JSONL_DIR = path.join(ROOT, 'cloud/db/import/full-legacy/_jsonl');
const argv = process.argv.slice(2);
const arg = (n, d) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : d; };
const OUT = arg('--out', path.join(ROOT, 'tasknet/911-逐表归因台账.csv'));

const DSN = process.env.DATABASE_URL || 'postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe';
const TENANT = process.env.TENANT_ID || '11111111-1111-4111-8111-111111111111';

// 源表首行的列名（只读文件头部，182 张表最重的 422MB 文件也只读 1MB 内）
// 不用 readline：迭代中 close() 在部分 Node 版本会抛 ERR_USE_AFTER_CLOSE，这里直接读块。
function sourceColumns(table) {
  const f = path.join(JSONL_DIR, `${table}.jsonl`);
  if (!fs.existsSync(f)) return null;
  const fd = fs.openSync(f, 'r');
  try {
    const buf = Buffer.alloc(1024 * 1024);
    const n = fs.readSync(fd, buf, 0, buf.length, 0);
    const text = buf.subarray(0, n).toString('utf8');
    const nl = text.indexOf('\n');
    const line = nl >= 0 ? text.slice(0, nl) : text;
    try { return new Set(Object.keys(JSON.parse(line).doc || {})); } catch { return null; }
  } finally { fs.closeSync(fd); }
}

const c = new Client({ connectionString: DSN });
await c.connect();

// load_log 是 append-only（每次导入插一行、不更新旧行），一次 wipe 中断就会留下多轮记录。
// 归因必须只认「每张源表最近一次导入」，否则同一张表会被重复计数（实测 pubclxx 同时有 0 行和 9,852 行两条）。
const log = (await c.query(
  `select distinct on (source_table) source_table t, src_rows s,
          coalesce(entity_rows,0) e, coalesce(attr_rows,0) a
     from legacy.load_log
    where tenant_id = $1
    order by source_table, ran_at desc`, [TENANT])).rows;
const unm = (await c.query(
  `select source_table t, reason, coalesce(detail,'') d, count(*)::int n
     from legacy.unmapped where tenant_id = $1 group by 1,2,3`, [TENANT])).rows;

// 源表 → { reason|detail → 次数 }
const byTab = new Map();
for (const r of unm) {
  if (!byTab.has(r.t)) byTab.set(r.t, []);
  byTab.get(r.t).push(r);
}

// 承接台账：老表 → Set(`目标实体.目标字段`)。用来区分「台账登记过但值给不出」与「老系统没这个概念」。
// 只认非 EXTENSION 的行——EXTENSION 表示"该老列没有对应的新字段"。
const COLLEDGER = path.join(ROOT, 'tasknet/散文件归档-20261221/收尾探查族/收尾探查-列级承接台账.csv');
function parseCsvLine(line) {
  const out = []; let cur = '', q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (q) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') q = false;
      else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') { out.push(cur); cur = ''; }
    else cur += ch;
  }
  out.push(cur);
  return out;
}
const ledgerKeys = new Map();
if (fs.existsSync(COLLEDGER)) {
  const lines = fs.readFileSync(COLLEDGER, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/);
  const head = parseCsvLine(lines[0]);
  const iSrc = head.indexOf('老表'), iTgt = head.indexOf('目标表'), iFld = head.indexOf('目标字段');
  for (let i = 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    const f = parseCsvLine(lines[i]);
    const src = f[iSrc], tgt = f[iTgt], fld = f[iFld];
    if (!src || !tgt || tgt === 'EXTENSION') continue;
    if (!ledgerKeys.has(src)) ledgerKeys.set(src, new Set());
    ledgerKeys.get(src).add(`${tgt}.${fld}`);
  }
}

const rows = [];
for (const r of log) {
  const cols = await sourceColumns(r.t);
  const list = (byTab.get(r.t) || []).sort((x, y) => y.n - x.n);
  const top = list[0] || null;

  // 归因：先看有没有实体行，再看主因
  let cat = '已承接';
  let why = '';
  let detail = '';
  if (r.e === 0) {
    const codeRows = list.filter(x => x.reason === 'code_value_pending');
    const req = list.find(x => x.reason === 'required_missing');
    // 关键判据不是「目标列名在老表里有没有同名」——新老命名天然不同，那样会把所有缺口都判成结构性。
    // 正确判据：这条 (源表, 实体.列) 在承接台账里**登记过映射**吗？
    //   登记过 → 老系统有这个字段，只是值/派生给不出 → 待码值确认 or 映射待补
    //   没登记 → 老系统压根没有这个概念 → 结构性不可承接
    const mapped = new Set(ledgerKeys.get(r.t) || []);
    if (req) {
      const ent = String(req.d).split(':')[0];
      const missCols = String(req.d).split(':')[1]?.split(',') || [];
      const noLedger = missCols.filter(m => {
        const base = m.replace(/\(.*\)$/, '').trim();
        return base && !mapped.has(`${ent}.${base}`);
      });
      const codeCols = new Set(codeRows.map(x => String(x.d).split('=')[0]));
      const hasCodeForMissing = missCols.some(m => codeCols.has(`${ent}.${m.replace(/\(.*\)$/, '').trim()}`));
      if (hasCodeForMissing || codeRows.length) cat = '待码值确认';
      else if (noLedger.length === missCols.length) cat = '结构性不可承接';
      else cat = '映射待补';
      why = req.reason;
      detail = req.d;
    } else if (codeRows.length) {
      cat = '待码值确认';
      why = 'code_value_pending';
      detail = codeRows.slice(0, 2).map(x => x.d).join('; ');
    } else if (top) {
      cat = top.reason === 'all_entities_skipped' ? '结构性不可承接' : '其它';
      why = top.reason;
      detail = top.d;
    } else {
      cat = '无缺口记录';
    }
  } else if (r.e < r.s) {
    cat = '部分承接';
    why = top?.reason || '';
    detail = top ? `${top.reason}:${top.d}` : '';
  }

  rows.push({
    tab: r.t, src: r.s, ent: r.e, attr: r.a,
    rate: r.s ? (r.e / r.s).toFixed(2) : '-',
    cat, why, detail: String(detail).slice(0, 160),
    colCount: cols ? cols.size : -1,
  });
}

rows.sort((a, b) => b.src - a.src);

const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
const lines = ['老表,源行,实体行,旁表行,实体/源行,归因类别,主因,主因明细,源表列数'];
for (const r of rows) {
  lines.push([r.tab, r.src, r.ent, r.attr, r.rate, r.cat, r.why, esc(r.detail), r.colCount].join(','));
}
fs.writeFileSync(OUT, '\ufeff' + lines.join('\n') + '\n', 'utf8');

const sum = new Map();
for (const r of rows) {
  const k = r.cat;
  const v = sum.get(k) || { tabs: 0, src: 0, ent: 0 };
  v.tabs++; v.src += r.src; v.ent += r.ent;
  sum.set(k, v);
}
console.log(`\n逐表归因台账 → ${OUT}（${rows.length} 张源表）`);
console.log('\n=== 按归因类别 ===');
for (const [k, v] of [...sum.entries()].sort((a, b) => b[1].src - a[1].src)) {
  console.log(`${k.padEnd(12)} ${String(v.tabs).padStart(4)} 张 | 源行 ${String(v.src).padStart(9)} | 实体行 ${String(v.ent).padStart(9)}`);
}
const total = rows.reduce((a, r) => ({ s: a.s + r.src, e: a.e + r.ent }), { s: 0, e: 0 });
console.log(`\n合计：源行 ${total.s} / 实体行 ${total.e}（每源行平均产出 ${(total.e / (total.s || 1)).toFixed(2)} 个实体行）`);

console.log('\n=== 完全未承接 · 体量 TOP 20 ===');
for (const r of rows.filter(x => x.ent === 0).slice(0, 20)) {
  console.log(`${r.tab.padEnd(26)} ${String(r.src).padStart(7)} 行  ${r.cat.padEnd(8)} ${r.detail.slice(0, 80)}`);
}

await c.end();

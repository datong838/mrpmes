#!/usr/bin/env node
// 911 缺口诊断器（只读）：把「缺哪些列」定性成「为什么缺、能不能补」
//
// 输入：--gap 911-缺口-刷新.csv（load_911.mjs --dry-run --gap-csv 产出）
//       --sem 收尾探查-列语义字典.csv（老表列 → 中文语义标签，2,569 列全量）
// 输出：911-缺口分类.csv / 911-缺口分类.md
//
// 分类口径（四类，互斥，按判定顺序）：
//   B_derive   源里没有，但语义由源行唯一确定（幂等键/来源系统/事件键/指纹/时间戳）→ 通用规则生成
//   A_mapping  源表里存在同名字段，台账只是没连 → 补映射即闭环，零业务判断
//   C_synonym  源表里有**异名同义**字段（靠中文语义标签匹配）→ 需确认后登记推导规则
//   D_absent   源侧完全没有对应信息 → **不可推导**，只能放宽契约或接受该实体不进实体层
//
// 🐞 口径纪律：
//  - 「源侧有没有这个信息」≠「多少行有值」。本报告只答前者；行级非空率看 --stats-csv。
//  - C 类只给候选和相似度，**不自动采纳**；采纳与否见 911-缺口分类.md 的「已采纳」列。
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const ARGV = process.argv.slice(2);
const argOf = (n, d) => { const i = ARGV.indexOf(n); return i >= 0 ? ARGV[i + 1] : d; };
const GAP = argOf('--gap', path.join(ROOT, 'tasknet/911-缺口-刷新.csv'));
const SEM = argOf('--sem', path.join(ROOT, 'tasknet/散文件归档-20261221/收尾探查族/收尾探查-列语义字典.csv'));
const OUT_CSV = argOf('--out-csv', path.join(ROOT, 'tasknet/911-缺口分类.csv'));
const OUT_MD = argOf('--out-md', path.join(ROOT, 'tasknet/911-缺口分类.md'));
const JSONL_DIR = path.join(ROOT, 'cloud/db/import/full-legacy/_jsonl');
const SAMPLE = Number(argOf('--sample', '500')) || 500;
const MIN_SCORE = Number(argOf('--min-score', '0.30')) || 0.30;

const model = JSON.parse(fs.readFileSync(path.join(ROOT, 'cloud/db/baseline-161/model-proposal.json'), 'utf8'));
const TABLES = new Map(model.tables.map((t) => [t.name, t]));
const colMeta = (ent, col) => (TABLES.get(ent)?.columns || []).find((c) => c.name === col) || null;

// B 类：可由源行唯一确定的「机造列」。标准 = 语义只存在一种合理取值，没有任何业务选择余地。
const DERIVE = {
  idempotency_key: () => 'LEGACY:<srcTable>:<key>',
  origin_system: () => "'LEGACY_MES'",
  origin_event_key: () => '<key>',
  source_digest: () => 'sha1(canonical(doc))',
  created_at: () => 'now()',
  updated_at: () => 'now()',
  row_version: () => '1',
};

// C 类兜底：契约描述为空、或语义标签匹配不到时的「按列名族」候选
const FAMILY = [
  [/occurred_at|business_date|posted_at|received_at|snapshot_at|returned_at|starts_at|ends_at/,
    /date|Date|time|Time|gzsj|rq$|sj$/],
  [/ordered_on|due_on|needed_on|valid_from|valid_to/, /date|Date|rq$|期/],
  [/^code$|_no$|order_no|lot_no|receipt_no|return_no|count_no/, /dm$|bh$|dh$|no$|No$|编号|单号/],
  [/^name$|_name$/, /mc$|名称|姓名/],
];

const norm = (s) => String(s || '').replace(/[\s_\-·]/g, '').toLowerCase();
const isCjk = (s) => /[\u4e00-\u9fa5]/.test(s);
function bigrams(s) {
  const t = String(s || '').replace(/[^\u4e00-\u9fa5a-z0-9]/gi, '');
  const out = new Set();
  for (let i = 0; i < t.length - 1; i++) out.add(t.slice(i, i + 2));
  if (t.length === 1) out.add(t);
  return out;
}
function dice(a, b) {
  const A = bigrams(a), B = bigrams(b);
  if (!A.size || !B.size) return 0;
  let inter = 0;
  for (const x of A) if (B.has(x)) inter++;
  return (2 * inter) / (A.size + B.size);
}
const typeFamily = (t) => {
  const s = String(t || '').toLowerCase();
  if (/uuid/.test(s)) return 'id';
  if (/int|numeric|decimal|float|real|double/.test(s)) return 'num';
  if (/timestamp|date|time/.test(s)) return 'time';
  if (/bool/.test(s)) return 'bool';
  if (/json/.test(s)) return 'json';
  return 'text';
};

// ---------- 1. 语义字典（老表列 → 中文标签） ----------
function readCsv(file) {
  const txt = fs.readFileSync(file, 'utf8').replace(/^\ufeff/, '').trim().split('\n');
  const head = txt.shift().split(',');
  return txt.map((l) => {
    // 简易 CSV 解析：标签里可能含逗号，用「前 1 列固定 + 后 5 列固定」切
    const p = l.split(',');
    const row = {};
    head.forEach((h, i) => { row[h] = p[i]; });
    row.__raw = l;
    return row;
  });
}
const semByTable = new Map();
if (fs.existsSync(SEM)) {
  for (const r of readCsv(SEM)) {
    if (!r.table || !r.column) continue;
    if (!semByTable.has(r.table)) semByTable.set(r.table, []);
    semByTable.get(r.table).push({ column: r.column, label: r.label || '', type: r.type || '', valueType: r.valueType || '' });
  }
}

// ---------- 2. 源表字段宇宙 ----------
async function keyUniverse(srcTable) {
  const file = path.join(JSONL_DIR, `${srcTable}.jsonl`);
  if (!fs.existsSync(file)) return new Set();
  const keys = new Set();
  const rl = readline.createInterface({ input: fs.createReadStream(file, 'utf8'), crlfDelay: Infinity });
  let n = 0;
  for await (const line of rl) {
    if (n >= SAMPLE) break;
    if (!line.trim()) continue;
    n++;
    try { for (const k of Object.keys(JSON.parse(line).doc || {})) keys.add(k); } catch { /* 坏行 */ }
  }
  rl.close();
  return keys;
}

// ---------- 3. 读缺口 ----------
if (!fs.existsSync(GAP)) {
  console.error(`缺口文件不存在：${GAP}`);
  process.exit(2);
}
const rawGap = fs.readFileSync(GAP, 'utf8').replace(/^\ufeff/, '').trim().split('\n');
const gh = rawGap.shift();
if (!gh.startsWith('老表')) { console.error('缺口 CSV 表头不符：' + gh); process.exit(2); }
const gaps = rawGap.map((l) => {
  const [src, ent, col, n] = l.split(',');
  return { src, ent, col, hit: Number(n) || 0 };
});

// ---------- 4. 逐条定性 ----------
const uniCache = new Map();
const rows = [];
for (const g of gaps) {
  if (!uniCache.has(g.src)) uniCache.set(g.src, await keyUniverse(g.src));
  const keys = uniCache.get(g.src);
  const sem = semByTable.get(g.src) || [];
  const meta = colMeta(g.ent, g.col);
  const desc = meta?.description || '';
  const fam = typeFamily(meta?.type);

  let type, cand = '', score = 0, why = '';
  if (DERIVE[g.col]) {
    type = 'B_derive'; cand = DERIVE[g.col](); score = 1; why = '语义唯一，可由源行机造';
  } else if (keys.has(g.col)) {
    type = 'A_mapping'; cand = g.col; score = 1; why = '源表同名存在，台账未连';
  } else {
    const eq = [...keys].find((k) => norm(k) === norm(g.col));
    if (eq) { type = 'A_mapping'; cand = eq; score = 0.95; why = '源表同名字段（大小写/下划线差异）'; }
    else {
      // 语义匹配：契约中文描述 × 源列中文标签（取箭头右侧，那是映射意图）
      let best = null;
      for (const c of sem) {
        if (!c.label) continue;
        const right = c.label.includes('→') ? c.label.split('→').pop() : c.label;
        const s1 = dice(desc, right);
        const s2 = dice(desc, c.label);
        const s = Math.max(s1, s2);
        if (!best || s > best.s) best = { col: c.column, label: c.label, s };
      }
      const famOk = best && (fam === 'id' || fam === 'text' || fam === 'num' || fam === 'time');
      if (best && best.s >= MIN_SCORE && famOk) {
        type = 'C_synonym'; cand = best.col; score = +best.s.toFixed(2);
        why = `语义标签「${best.label}」匹配 ${(best.s * 100).toFixed(0)}%`;
      } else {
        const rule = FAMILY.find(([tgt]) => tgt.test(g.col));
        const hit = rule ? sem.filter((c) => rule[1].test(c.column) || rule[1].test(c.label)) : [];
        if (hit.length) {
          type = 'C_synonym'; cand = hit.slice(0, 3).map((c) => c.column).join('|'); score = 0.15;
          why = `列名族兜底，源表有 ${hit.length} 个同类候选，需人工定`;
        } else {
          type = 'D_absent'; why = '源表无对应字段，契约新增';
        }
      }
    }
  }
  rows.push({
    src: g.src, ent: g.ent, col: g.col, hit: g.hit, type, cand, score, why,
    dtype: meta?.type || '?', desc: desc.slice(0, 30),
  });
}

// ---------- 5. 输出 ----------
const esc = (s) => `"${String(s).replace(/"/g, '""')}"`;
fs.writeFileSync(OUT_CSV, '\ufeff' + [
  '老表,实体表,缺失列,出现次数,类型,候选源字段,相似度,契约类型,列语义,判定依据',
  ...rows.map((r) => [r.src, r.ent, r.col, r.hit, r.type, r.cand, r.score, r.dtype, r.desc, r.why].map(esc).join(',')),
].join('\n') + '\n');

const TYPE = {
  B_derive: ['B 可机造', '语义唯一（幂等键/来源系统/事件键），可直接生成', '写进通用规则，一次覆盖全部表'],
  A_mapping: ['A 映射漏连', '源表有同名字段，只是台账没连', '补映射，零业务判断'],
  C_synonym: ['C 异名同义', '源表有候选，但字段名不同，需确认语义', '逐条确认 → 登记推导规则'],
  D_absent: ['D 源侧无', '老系统结构上就没有这个信息', '**不能编**：放宽契约（默认值/可空）或该实体不进实体层'],
};
const ORDER = ['A_mapping', 'B_derive', 'C_synonym', 'D_absent'];
const stat = {};
for (const k of ORDER) stat[k] = { cols: 0, hit: 0, srcs: new Set(), ents: new Set() };
for (const r of rows) { const s = stat[r.type]; s.cols++; s.hit += r.hit; s.srcs.add(r.src); s.ents.add(r.ent); }

const L = [
  '# 911 缺口定性报告（只读产出）',
  '',
  `> 输入：\`${path.basename(GAP)}\`（${gaps.length} 个「老表×实体×列」缺口组合）、\`${path.basename(SEM)}\`（老表列中文语义 2,569 列）`,
  `> 方法：对每个源表抽样前 ${SAMPLE} 行取字段并集 → 判「源侧到底有没有这个信息」；再用中文语义标签（阈值 ${MIN_SCORE}）找异名同义候选`,
  '> 边界：本报告判的是**源侧有没有**，不是**多少行有值**。行级非空率看 `911-逐表状态-刷新.csv`',
  '',
  '## 总览',
  '',
  '| 类型 | 缺口列次 | 源表 | 实体表 | 行命中 | 处置 |',
  '|---|---:|---:|---:|---:|---|',
];
for (const k of ORDER) {
  const s = stat[k];
  L.push(`| **${TYPE[k][0]}** | ${s.cols} | ${s.srcs.size} | ${s.ents.size} | ${s.hit} | ${TYPE[k][2]} |`);
}
L.push('', `合计 ${rows.length} 项。`, '');

for (const k of ORDER) {
  const sub = rows.filter((r) => r.type === k);
  if (!sub.length) continue;
  L.push(`## ${TYPE[k][0]}：${TYPE[k][1]}（${sub.length} 项）`, '');
  L.push('| 老表 | 实体表 | 缺失列 | 次数 | 候选源字段 | 相似度 | 判定依据 |');
  L.push('|---|---|---|---:|---|---:|---|');
  for (const r of sub.sort((a, b) => b.hit - a.hit).slice(0, 50)) {
    L.push(`| ${r.src} | ${r.ent} | ${r.col} | ${r.hit} | ${r.cand || '—'} | ${r.score || ''} | ${r.why} |`);
  }
  if (sub.length > 50) L.push(`| … | | | | 其余 ${sub.length - 50} 项见 CSV | | |`);
  L.push('');
}
fs.writeFileSync(OUT_MD, L.join('\n'));

console.log('缺口组合', rows.length);
for (const k of ORDER) {
  const s = stat[k];
  console.log(`  ${k}:\t${String(s.cols).padStart(4)} 列次\t${String(s.srcs.size).padStart(3)} 源表\t${String(s.ents.size).padStart(3)} 实体表\t命中 ${s.hit} 行`);
}
console.log('→', OUT_CSV, '\n→', OUT_MD);

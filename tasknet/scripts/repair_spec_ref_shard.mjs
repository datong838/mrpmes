#!/usr/bin/env node
/**
 * repair_spec_ref_shard.mjs —— 把「指向锚点」的引用补迁到真实主数据（2026-12-10）
 *
 * 背景：`mes_shard_01` 里 4 类引用全部落在迁移锚点上，属于「字段从未赋值」的遗漏，不是数据缺失：
 *   ① product_spec.item_id           10,473（全部）    ← item.code = code 或 split_part(code,'#',1)
 *   ② production_order.item_id       35,842           ← 源 cpdm → item.code
 *   ③ production_order.spec_revision_id 39,035（全部） ← 源 cpdm → product_spec → 最佳版本
 *   ④ route_revision.spec_revision_id 16,661（全部）   ← split_part(code,'#',1) → 同上
 *
 * 纪律（照用户 12-09/12-10 的铁律，逐条落实）：
 *   · **只补、不猜**：源里一单多产品码（ambiguous）一律跳过，不按顺序硬配；
 *   · **只动锚点**：已指真实行的行不覆盖；无源的行保持锚点（诚实占位，不编数据）；
 *   · **默认 dry-run**：不加 `--apply` 只统计不写；
 *   · **单事务 + 分批 500**：`--apply` 时失败整体回滚；
 *   · 备份由调用方先做（脚本启动前会检查备份文件存在，缺备份拒绝 --apply）。
 *
 * 用法：
 *   node tasknet/scripts/repair_spec_ref_shard.mjs                 # dry-run，看 4 组计数
 *   node tasknet/scripts/repair_spec_ref_shard.mjs --sample=10     # 附带抽样明细
 *   node tasknet/scripts/repair_spec_ref_shard.mjs --apply --backup dist/backup-20261210.sql
 *
 * 复核（跑完执行）见 tasknet/数据疑点-D2-20261210.md §六 ①②④⑤。
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { Client } = require('../../cloud/server/node_modules/pg');

const ROOT = path.resolve(import.meta.dirname, '../..');
const APPLY = process.argv.includes('--apply');
const arg = (name, dflt = '') => {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : dflt;
};
const BACKUP = arg('backup');
const SAMPLE = Number(arg('sample', '0'));
const BATCH = 500;
const TENANT = process.env.DEV_TENANT_ID || '11111111-1111-4111-8111-111111111111';
const DSN = process.env.MES_DATABASE_URL || 'postgres://mrpmes@127.0.0.1:5432/mes_shard_01';

const ANCHOR_ITEM = 'LEGACY_DEFAULT_item';
const ANCHOR_SPEC = 'LEGACY_DEFAULT_product_spec';

const log = (...a) => console.log(...a);
function die(msg) { console.error(`✗ ${msg}`); process.exit(1); }

// ── 前置：--apply 必须有备份 ──────────────────────────────
if (APPLY) {
  if (!BACKUP) die('--apply 必须带 --backup=<pg_dump 文件>，先备份再改库');
  if (!fs.existsSync(BACKUP)) die(`备份文件不存在：${BACKUP}`);
  const st = fs.statSync(BACKUP);
  if (st.size < 1024) die(`备份文件过小（${st.size}B），疑似未成功，拒绝执行`);
  log(`[备份] ${BACKUP}（${(st.size / 1048576).toFixed(1)} MB）`);
}

const c = new Client({ connectionString: DSN });
await c.connect();
log(`[库] ${DSN}`);
log(`[租户] ${TENANT}`);
log(`[模式] ${APPLY ? 'APPLY（单事务写入）' : 'DRY-RUN（只读）'}\n`);

// ── 1. 锚点 id ──────────────────────────────────────────
const q1 = async (sql, p) => (await c.query(sql, p)).rows;
const [anchorItem] = await q1(`select id::text from item where tenant_id=$1 and code=$2`, [TENANT, ANCHOR_ITEM]);
const [anchorSpec] = await q1(`select id::text from product_spec where tenant_id=$1 and code=$2`, [TENANT, ANCHOR_SPEC]);
if (!anchorItem || !anchorSpec) die('锚点不存在（LEGACY_DEFAULT_item / LEGACY_DEFAULT_product_spec），先跑加载器');
log(`[锚点] item=${anchorItem.id}  spec=${anchorSpec.id}`);

// ── 2. 主数据索引：code → item.id / code → 最佳版本 id ──
const itemByCode = new Map();
for (const r of await q1(`select id::text id, code from item where tenant_id=$1 and code <> $2`, [TENANT, ANCHOR_ITEM])) {
  if (!itemByCode.has(r.code)) itemByCode.set(r.code, r.id);
}
log(`[索引] item code → id：${itemByCode.size}`);

// 每个规格 code 取「有实质字段的版本最多」那行，再取该行里内容优先的最新版
const revByCode = new Map();
for (const r of await q1(`
  with best as (
    select s.id spec_id, s.code, count(r.alloy_grade) content, max(r.revision_no) mx
      from product_spec s
      join product_spec_revision r on r.spec_id = s.id and r.tenant_id = s.tenant_id
     where s.tenant_id = $1 and coalesce(s.code,'') <> '' and s.code <> $2
     group by s.id, s.code
  ), pick as (
    select distinct on (code) code, spec_id from best order by code, content desc, mx desc
  )
  select p.code,
         (select r.id::text from product_spec_revision r
           where r.spec_id = p.spec_id
           order by (r.alloy_grade is not null) desc, r.revision_no desc
           limit 1) rev_id
    from pick p`, [TENANT, ANCHOR_SPEC])) {
  if (r.rev_id) revByCode.set(r.code, r.rev_id);
}
log(`[索引] product_spec code → 最佳版本 id：${revByCode.size}`);

// ── 3. 源：工单/订单号 → 产品码（三源并集，记录是否唯一） ──
const cpdmSets = new Map(); // ono → Set(cpdm)
const srcSql = `
  with src as (
    select btrim(doc->>'wfddbh') ono, btrim(coalesce(doc->>'cpdm','')) cpdm
      from records_data where tenant_id=$1 and kind='legacy.full.khddnr'
    union all
    select btrim(doc->>'wfddbh'), btrim(coalesce(doc->>'cpdm',''))
      from records_data where tenant_id=$1 and kind='legacy.full.khddcpzpgxb'
    union all
    select btrim(doc->>'prjNo'), btrim(coalesce(doc->>'cpdm',''))
      from records_data where tenant_id=$1 and kind='legacy.full.khddPmDetails'
  )
  select ono, cpdm from src where coalesce(ono,'')<>'' and coalesce(cpdm,'')<>''`;
for (const r of await q1(srcSql, [TENANT])) {
  const s = cpdmSets.get(r.ono) ?? new Set();
  s.add(r.cpdm);
  cpdmSets.set(r.ono, s);
}
log(`[源] 单号 → 产品码：${cpdmSets.size}（多产品单号 ${[...cpdmSets.values()].filter((s) => s.size > 1).length} 个，将跳过）\n`);

/** ono → { cpdm } 仅当唯一；否则 ambiguous */
function uniqCpdm(ono) {
  const s = cpdmSets.get(String(ono ?? '').trim());
  if (!s) return { kind: 'none' };
  if (s.size > 1) return { kind: 'ambiguous', n: s.size };
  return { kind: 'unique', cpdm: [...s][0] };
}
/** 目标规格版本：cpdm → product_spec.code → 最佳版本
 *
 * **语义边界（必须知道）**：老库没有「工单 → 当时生效版本」的任何记录，
 * 所以补进去的是「该产品当前可用且内容最全的版本」，**不是历史版本**。
 * 它能让工单具备可用的规格引用，但不能当作「这张工单当初就是按这版做的」的证据。
 */
function revOf(cpdm) {
  if (revByCode.has(cpdm)) return revByCode.get(cpdm);
  const base = cpdm.split('#')[0];
  return base !== cpdm && revByCode.has(base) ? revByCode.get(base) : null;
}

// ── 4. 四组待处理行 ────────────────────────────────────
const plans = [];  // { label, sqlSelect, resolve(row) → targetId|{skip:reason} }

plans.push({
  label: '① product_spec.item_id',
  rows: await q1(`select id::text id, code from product_spec
                   where tenant_id=$1 and item_id = $2 and code <> $3`, [TENANT, anchorItem.id, ANCHOR_SPEC]),
  resolve: (r) => {
    const direct = itemByCode.get(r.code);
    if (direct) return { id: direct, how: '精确' };
    const base = r.code.split('#')[0];
    const p = base !== r.code ? itemByCode.get(base) : null;
    return p ? { id: p, how: '组合码前缀' } : { skip: 'none' };
  },
});

const poItemRows = await q1(`
  select p.id::text id, p.order_no from production_order p
   where p.tenant_id=$1 and p.item_id=$2 and p.order_no <> $3`, [TENANT, anchorItem.id, 'LEGACY_DEFAULT_production_order']);
plans.push({
  label: '② production_order.item_id',
  rows: poItemRows,
  resolve: (r) => {
    const u = uniqCpdm(r.order_no);
    if (u.kind === 'none') return { skip: 'none' };
    if (u.kind === 'ambiguous') return { skip: 'ambiguous' };
    const id = itemByCode.get(u.cpdm);
    return id ? { id, how: u.cpdm } : { skip: 'no_item' };
  },
});

const poSpecRows = await q1(`
  select p.id::text id, p.order_no from production_order p
   where p.tenant_id=$1 and p.order_no <> $2
     and exists (select 1 from product_spec_revision r
                  where r.id = p.spec_revision_id and r.spec_id = $3)`,
  [TENANT, 'LEGACY_DEFAULT_production_order', anchorSpec.id]);
plans.push({
  label: '③ production_order.spec_revision_id',
  rows: poSpecRows,
  resolve: (r) => {
    const u = uniqCpdm(r.order_no);
    if (u.kind === 'none') return { skip: 'none' };
    if (u.kind === 'ambiguous') return { skip: 'ambiguous' };
    const id = revOf(u.cpdm);
    return id ? { id, how: u.cpdm } : { skip: 'no_spec' };
  },
});

plans.push({
  label: '④ route_revision.spec_revision_id',
  rows: await q1(`select id::text id, code from route_revision
                   where tenant_id=$1 and code <> $2
                     and exists (select 1 from product_spec_revision r
                                  where r.id = spec_revision_id and r.spec_id = $3)`,
    [TENANT, 'LEGACY_DEFAULT_route_revision', anchorSpec.id]),
  resolve: (r) => {
    const id = revOf(r.code);
    return id ? { id, how: r.code.split('#')[0] } : { skip: 'no_spec' };
  },
});

// ── 5. 汇总 ────────────────────────────────────────────
const COLUMN = {
  '① product_spec.item_id': 'item_id',
  '② production_order.item_id': 'item_id',
  '③ production_order.spec_revision_id': 'spec_revision_id',
  '④ route_revision.spec_revision_id': 'spec_revision_id',
};
const TABLE = {
  '① product_spec.item_id': 'product_spec',
  '② production_order.item_id': 'production_order',
  '③ production_order.spec_revision_id': 'production_order',
  '④ route_revision.spec_revision_id': 'route_revision',
};

let grandFix = 0;
const work = [];
const ambiguousOut = [['组', '行id', '业务号', '产品码数量', '产品码']];
for (const p of plans) {
  const stat = { fix: 0, none: 0, ambiguous: 0, no_item: 0, no_spec: 0 };
  const updates = [];
  for (const r of p.rows) {
    const t = p.resolve(r);
    if (t.skip) {
      stat[t.skip] = (stat[t.skip] ?? 0) + 1;
      if (t.skip === 'ambiguous') {
        const s = cpdmSets.get(String(r.order_no ?? r.code ?? '').trim());
        ambiguousOut.push([p.label, r.id, String(r.order_no ?? r.code ?? ''), s?.size ?? '', [...(s ?? [])].join(' | ')]);
      }
      continue;
    }
    stat.fix++;
    updates.push([r.id, t.id]);
  }
  grandFix += stat.fix;
  log(`${p.label}`);
  log(`   待处理 ${p.rows.length} → 可补 ${stat.fix}｜无源 ${stat.none}｜一单多产品(跳过) ${stat.ambiguous}`
    + `${stat.no_item ? `｜无对应 item ${stat.no_item}` : ''}${stat.no_spec ? `｜无对应规格 ${stat.no_spec}` : ''}`);
  if (SAMPLE > 0 && updates.length) {
    for (const [id, target] of updates.slice(0, SAMPLE)) log(`   · ${id} → ${target}`);
  }
  work.push({ label: p.label, updates });
  if (!APPLY) continue;
  // 写入：单事务，分批 500
  await c.query('BEGIN');
  try {
    for (let i = 0; i < updates.length; i += BATCH) {
      const chunk = updates.slice(i, i + BATCH);
      const ids = chunk.map((x) => x[0]);
      const tids = chunk.map((x) => x[1]);
      await c.query(
        `update ${TABLE[p.label]} t set ${COLUMN[p.label]} = v.tid, updated_at = now(), row_version = t.row_version + 1
           from (select unnest($1::uuid[]) id, unnest($2::uuid[]) tid) v
          where t.id = v.id`, [ids, tids]);
    }
    await c.query('COMMIT');
    log('   ✓ 已提交');
  } catch (e) {
    await c.query('ROLLBACK');
    die(`${p.label} 写入失败，已回滚：${e.message}`);
  }
}

log(`\n合计可补：${grandFix}`);
const AMB_CSV = path.join(ROOT, 'tasknet/数据契约卡/补迁-歧义明细-20261210.csv');
fs.mkdirSync(path.dirname(AMB_CSV), { recursive: true });
fs.writeFileSync(AMB_CSV, ambiguousOut.map((r) => r.map((v) => `"${String(v).replace(/"/g, "'")}"`).join(',')).join('\n') + '\n');
log(`歧义明细（一单多产品，未补）：${ambiguousOut.length - 1} 行 → ${AMB_CSV}`);
if (!APPLY) {
  log('[dry-run] 未写入任何数据。加 --apply --backup=<文件> 执行。');
} else {
  // ── 6. 复核（只读）──────────────────────────────────
  const after = await q1(`
    select
      (select count(*) from product_spec where item_id=$1) spec_item,
      (select count(*) from production_order where item_id=$1) po_item,
      (select count(*) from production_order p where exists (select 1 from product_spec_revision r where r.id=p.spec_revision_id and r.spec_id=$2)) po_spec,
      (select count(*) from route_revision r where exists (select 1 from product_spec_revision x where x.id=r.spec_revision_id and x.spec_id=$2)) rt_spec`,
    [anchorItem.id, anchorSpec.id]);
  const a = after[0];
  log('\n[复核] 剩余锚点引用');
  log(`   product_spec.item_id            = ${a.spec_item}（期望 2）`);
  log(`   production_order.item_id        = ${a.po_item}（期望 27,160）`);
  log(`   production_order.spec_revision_id = ${a.po_spec}（期望 27,160）`);
  log(`   route_revision.spec_revision_id = ${a.rt_spec}（期望 241）`);
}
await c.end();

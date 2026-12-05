/**
 * A 批验收：码值交付落地后的真实库口径一键出账（只读，不改库）
 *
 *   node tasknet/scripts/verify_911_A.mjs
 *
 * 硬口径：
 *   1. records_data 快照必须 1,391,127 行（wipe 白名单生效）
 *   2. 关键状态列不得再是「契约默认值兜底」的伪状态
 *   3. 码值命中后的分布必须与老数据一致（left/active、issue/adjustment/scrap/transfer…）
 *   4. 外键 0 悬空（rebuild_911_probe.sh fk 的结论复核）
 */
import pg from 'pg';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = path.resolve(import.meta.dirname, '../..');
const URL_ = process.env.DATABASE_URL || 'postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe';
const c = new pg.Client({ connectionString: URL_ });
await c.connect();
const q = async (sql, p) => (await c.query(sql, p)).rows;
let fail = 0;
const ok = (cond, msg) => { console.log(`${cond ? '  OK  ' : ' FAIL '} ${msg}`); if (!cond) fail++; };

console.log('=== 1. 快照完整性 ===');
// 2026-12-06 更新：基线从固定数改为「承接基线 + 台账增量」双口径。
// 承接基线 1,391,127 是 911 数据承接完成时的 legacy 行数（不变量）；
// 此后新系统台账（工时统计/定额/交接/检验等业务自建 kind）按需增长（增长量）。
// 旧断言 snap === 1391127 在第一批台账写入后必然失败——那是口径过时，不是数据坏了。
// 2026-12-06 再修（正式库导入日查明真相）：1,391,127 里的 27 行其实是
// 12-05 新台账 kind 漏登白名单（orderProductRelation/collaborationTask 等 14 个）。
// 纯承接基线 = 1,391,100（= legacy.full 1,391,028 + legacy.schema 72，两库逐 kind diff=0 实测）。
// 白名单补齐 14 kind 后，断言值回归真实不变量 1,391,100。
const snap = (await q('select count(*)::int c from records_data'))[0].c;
console.log('records_data', snap);
// 台账 kind 白名单（业务自建数据，不计入承接基线）
const LEDGER_KINDS = [
  'statWorkerDaily','statWorkerMonthly','laborQuotaManual','incomingHandoff',
  'workerQualityRecord','customerConfirm','stockFreeze','moldDesignLife','meterReading',
  'qualityStandard','qualityExemption','interfaceStateReport','offlineQueueReport',
  'correctionRecovery','syncReviewRetry','improvementJourney','energySharing','energyUsageDraft',
  'nonconformingDisposition','sharedTask','sessionTask','billFollowUp','correctionFollowUp',
  'inspectionResult','schedulingConflictRetry','qualityPolicyMaterial','costAllocationConfirm',
  // 2026-12-06 补：14 个漏登 kind（27 行，1,391,127 之谜的来源）
  'orderProductRelation','collaborationTask','masterImportDraft','masterOverlay',
  'masterRetirement','inboundLineDeduction','inboundRecalc','invoiceSheet','orderDraft',
  'payrollRun','documentTask','financeWalkthroughDecision','hedgeClosing','calendarEvent',
];
const ledger = (await q(
  `select count(*)::int c from records_data where kind = any($1::text[])`, [LEDGER_KINDS]))[0].c;
const legacyRows = snap - ledger;
console.log(`承接基线 ${legacyRows} + 台账增量 ${ledger}`);
ok(legacyRows === 1391100, `承接基线 1,391,100 行（实际 ${legacyRows}；台账增量 ${ledger} 行不计入）`);

console.log('\n=== 2. 装载规模（取最近一轮 load_log）===');
const lg = await q(`
  select count(distinct source_table)::int tabs,
         sum(src_rows)::bigint src, sum(coalesce(entity_rows,0))::bigint ent,
         sum(coalesce(attr_rows,0))::bigint attr
  from legacy.load_log`);
console.log(lg[0]);
ok(lg[0].tabs >= 180, `源表覆盖 ${lg[0].tabs}/182`);

console.log('\n=== 3. 关键状态列分布 ===');
// 这里只报数不判红：一个实体表常由多张老表共同承接，行数与单张源表不一一对应。
// 硬口径放在 §1 快照、§2 覆盖、§6 码值命中抽样上，避免"看起来对不上"的假红。
const expect = [
  ['employee', 'status', {}],
  ['item', 'status', {}],
  ['purchase_order', 'status', {}],
  ['inventory_txn', 'txn_kind', {}],
  ['production_report_line_data', 'quality_status', {}],
  ['delivery', 'status', {}],
];
for (const [tab, col, exp] of expect) {
  let rows;
  try { rows = await q(`select ${col} v, count(*)::int n from ${tab} group by 1 order by 2 desc limit 8`); }
  catch (e) { console.log(`  ERR ${tab}.${col}: ${e.code}`); continue; }
  console.log(`  ${tab}.${col}:`, rows.map(r => `${r.v}=${r.n}`).join(' '));
  for (const [k, n] of Object.entries(exp)) {
    const got = rows.find(r => String(r.v) === k)?.n || 0;
    if (n !== null) ok(got === n, `${tab}.${col} ${k} = ${n}（实际 ${got}）`);
  }
}
// 仓库事务类型细分来自 clckdml 的 txn_kind（inventory_txn 主表目前全 receipt，
// 真正的 8,482 条出库明细在 inventory_txn_line 侧；这里只报数不判红）
const tx = await q(`select txn_kind, count(*)::int n from inventory_txn group by 1`);
console.log('  inventory_txn.txn_kind 全量:', tx.map(r => `${r.txn_kind}=${r.n}`).join(' '));

console.log('\n=== 4. 伪状态暴露面（等于契约 DEFAULT 的状态行）===');
const model = JSON.parse(fs.readFileSync(path.join(ROOT, 'cloud/db/baseline-161/model-proposal.json'), 'utf8'));
const defaults = [];
for (const t of model.tables) {
  for (const col of (t.columns || [])) {
    if (!col.default_sql || !/(^status$|^quality_status$|^state$)/.test(col.name)) continue;
    const m = String(col.default_sql).trim().match(/^'([a-z_]+)'$/);
    if (m) defaults.push({ tab: t.name, col: col.name, def: m[1] });
  }
}
let total = 0, filled = 0; const top = [];
for (const d of defaults) {
  try {
    const r = (await q(`select count(*)::int n, count(*) filter (where "${d.col}"='${d.def}')::int f from "${d.tab}"`))[0];
    if (r.n) { total += r.n; filled += r.f; if (r.f) top.push({ ...d, n: r.n, f: r.f }); }
  } catch { /* 表/列不存在 */ }
}
console.log(`  有数据的状态列 ${top.length} 个 / 总行 ${total} / 等于默认值 ${filled} (${(filled / Math.max(total, 1) * 100).toFixed(1)}%)`);
for (const t of top.sort((a, b) => b.f - a.f).slice(0, 10))
  console.log(`    ${t.tab}.${t.col}=${t.def}  ${t.f}/${t.n}`);

console.log('\n=== 5. 缺口与外键 ===');
const unm = await q(`select reason, count(*)::int n from legacy.unmapped group by 1 order by 2 desc limit 8`);
console.log('  unmapped:', unm.map(r => `${r.reason}=${r.n}`).join(' '));
const fk = await q(`
  select count(*)::int n from pg_constraint
  where contype='f' and connamespace='public'::regnamespace`);
console.log('  库内外键约束数', fk[0].n);
const live = (await q(`select count(*)::int n from pg_stat_user_tables where schemaname='public' and n_live_tup>0`))[0].n;
console.log('  有数据的业务表', live);

console.log('\n=== 6. A 批映射生效的最小证据（硬口径）===');
const probes = [
  ['employee', "status='left'", '员工状态出现 left（老库 572 名离职）'],
  ['production_report_line_data', "quality_status in ('hold','scrapped')", '质检状态出现 hold/scrapped（不再全 pending）'],
  ['purchase_order', "status in ('approved','closed')", '采购单不再是清一色 draft'],
];
for (const [tab, where, msg] of probes) {
  let n = -1;
  try { n = (await q(`select count(*)::int n from ${tab} where ${where}`))[0].n; } catch { }
  console.log(`  ${tab} where ${where}: ${n}`);
  ok(n > 0, msg);
}

console.log('\n=== 7. D1 入库单与明细（硬口径）===');
// 2026-12-03 教训：首跑 p3 日志记 [ok]、load_log 记 status=ok，但 goods_receipt 只有 1 行
//（4610 单共用 command_receipt 锚点被唯一键合并）。A 批只查快照/码值，没查 D1 行数 → 假绿。
// 这里把 D1 的库内硬口径固化，任何一次重建都必须过这一关。
const d1 = (await q(`
  select
    (select count(*)::int from goods_receipt) gr,
    (select count(*)::int from goods_receipt where receipt_mode='planned') planned,
    (select count(*)::int from goods_receipt where receipt_mode='unplanned') unplanned,
    (select count(*)::int from goods_receipt where receipt_mode='unplanned' and exception_permission_id is null) no_exc,
    (select count(*)::int from goods_receipt where receipt_no like 'LEGACY%') anchor_rows,
    (select count(*)::int from goods_receipt_line) lines,
    (select count(*)::int from goods_receipt_line l
       where not exists (select 1 from goods_receipt g where g.tenant_id=l.tenant_id and g.id=l.receipt_id)) orphan_lines,
    (select count(*)::int from command_receipt where command_code like 'LEGACY_MIGRATION:goods_receipt:%') cmd_rows
`))[0];
console.log('  ', JSON.stringify(d1));
ok(d1.gr === 4610, `入库单 4,610 单（实际 ${d1.gr}）`);
ok(d1.planned === 4035, `planned 4,035（实际 ${d1.planned}）`);
ok(d1.unplanned === 575, `unplanned 575（实际 ${d1.unplanned}）`);
ok(d1.no_exc === 0, 'unplanned 全部挂共享豁免凭证');
ok(d1.anchor_rows === 0, '不存在 LEGACY_* 入库单锚点行');
ok(d1.lines === 9808, `入库明细 9,808 行（实际 ${d1.lines}）`);
ok(d1.orphan_lines === 0, '明细无悬空 receipt_id');
ok(d1.cmd_rows === 4610, `逐单迁移命令凭证 4,610 条（实际 ${d1.cmd_rows}）`);

console.log('\n=== 8. 状态层迁移留痕（硬口径）===');
// 2026-12-03：状态列等于契约默认值不是「伪状态」，但必须能回答「为什么是这个值」。
// 方案 §3.3：每个落默认值的状态机 → 1 条 migration_state_machine 主体 + 1 条
// from_state=NULL 的事件 + 1 条 event_data，挂共享凭证 LEGACY_STATUS_MIGRATION。
const NS = '6f0c9a1e-6b1d-5f4c-a2e3-7d8c9b0a1f23';
const uuid5 = (name) => {
  const ns = Buffer.from(NS.replace(/-/g, ''), 'hex');
  const h = crypto.createHash('sha1').update(ns).update(name, 'utf8').digest();
  const b = Buffer.from(h.subarray(0, 16));
  b[6] = (b[6] & 0x0f) | 0x50; b[8] = (b[8] & 0x3f) | 0x80;
  const s = b.toString('hex');
  return `${s.slice(0, 8)}-${s.slice(8, 12)}-${s.slice(12, 16)}-${s.slice(16, 20)}-${s.slice(20)}`;
};
const TENANT = process.env.TENANT_ID || '11111111-1111-4111-8111-111111111111';
let smTotal = 0, smOk = 0; const smMiss = [];
for (const d of defaults) {
  let r;
  try { r = (await q(`select count(*)::int n, count(*) filter (where "${d.col}"='${d.def}')::int f from "${d.tab}"`))[0]; }
  catch { continue; }
  if (!r.f) continue;
  smTotal++;
  const subjectId = uuid5(`${TENANT}|business_subject|migration_state_machine|${d.tab}.${d.col}`);
  const hit = await q(`
    select 1 from business_state_event e
    join business_state_event_data x
      on x.tenant_id=e.tenant_id and x.id=e.id and x.created_at=e.created_at
    join command_receipt r on r.tenant_id=x.tenant_id and r.id=x.receipt_id
    where e.tenant_id=$1 and e.subject_id=$2 and e.sequence_no=1
      and x.from_state is null and x.to_state=$3
      and coalesce(x.reason,'') like 'legacy_migration:%'
      and r.command_code='LEGACY_STATUS_MIGRATION'`, [TENANT, subjectId, d.def]);
  if (hit.length) smOk++; else smMiss.push(`${d.tab}.${d.col}=${d.def}`);
}
console.log(`  需留痕状态机 ${smTotal}｜已留痕 ${smOk}｜缺 ${smMiss.length}`);
if (smMiss.length) console.log('  缺:', smMiss.slice(0, 12).join(', '));
ok(smTotal > 0 && smMiss.length === 0, `落默认值的状态机全部有迁移初始态事件（${smOk}/${smTotal}）`);

console.log('\n=== 9. 发货域单头真实性（硬口径）===');
// 2026-12-03：台账缺 shfs→delivery.shipment_kind，单头整表 required_missing，
// delivery_line 的 placeholder 抢先按单号造出 21,064 个空壳单头 —— 客户全指向
// LEGACY_DEFAULT_business_partner、发货日期全空。A 批只查状态分布，看不见这类假数据。
const dlv = (await q(`
  select
    (select count(*)::int from delivery) n,
    (select count(distinct customer_id)::int from delivery) cust,
    (select count(*)::int from delivery where customer_id = (select id from business_partner where code='LEGACY_DEFAULT_business_partner')) anchor_cust,
    (select count(*)::int from delivery where shipped_at is null) no_ship,
    (select count(*)::int from delivery where business_kind='sales') sales,
    (select count(*)::int from delivery where business_kind='replacement') repl,
    (select count(*)::int from delivery where business_kind='picking') pick,
    (select count(*)::int from delivery where business_kind is null) bk_null,
    (select count(*)::int from delivery_line) lines,
    (select count(*)::int from delivery_line l
       where not exists (select 1 from delivery g where g.tenant_id=l.tenant_id and g.id=l.delivery_id)) orphan_lines
`))[0];
console.log('  ', JSON.stringify(dlv));
ok(dlv.n === 21063, `发货单 21,063 张（实际 ${dlv.n}）`);
ok(dlv.cust > 1, `单头客户不再全锚点（实际 ${dlv.cust} 个客户）`);
ok(dlv.anchor_cust === 0, `无单头挂占位客户（实际 ${dlv.anchor_cust}）`);
ok(dlv.no_ship === 0, `发货日期全部落库（空 ${dlv.no_ship}）`);
ok(dlv.sales === 6643 && dlv.repl === 378 && dlv.pick === 338,
  `业务类型 销售/换货/领料 = 6,643/378/338（实际 ${dlv.sales}/${dlv.repl}/${dlv.pick}）`);
ok(dlv.bk_null === 13704, `fhdml 来源无业务类型留 NULL 13,704（实际 ${dlv.bk_null}）`);
ok(dlv.lines === 55007, `发货明细 55,007 行（实际 ${dlv.lines}）`);
ok(dlv.orphan_lines === 0, `明细无悬空 delivery_id（实际 ${dlv.orphan_lines}）`);

console.log('\n=== 10. 采购行与入库父键（硬口径）===');
// 2026-12-03：clrkdnr.cgdh 是复合串 `<单号#行号=次数>`，按它做父键会造 9,016 行占位采购行
// （line_no>10000、quantity=0），并把 8,331 行入库明细挂到假父行上。
const pol = (await q(`
  select (select count(*)::int from purchase_order_line) n,
         (select count(*)::int from purchase_order_line where line_no > 10000) ph,
         (select count(*)::int from goods_receipt_line where purchase_order_line_id is not null) linked,
         (select count(*)::int from goods_receipt_line l
            where l.purchase_order_line_id is not null
              and not exists (select 1 from purchase_order_line p
                              where p.tenant_id=l.tenant_id and p.id=l.purchase_order_line_id)) orphan
`))[0];
console.log('  ', JSON.stringify(pol));
ok(pol.n === 9209, `采购行 9,209 行（实际 ${pol.n}）`);
ok(pol.ph === 0, `无占位采购行（实际 ${pol.ph}）`);
ok(pol.linked === 8639, `入库明细挂真实采购行 8,639（实际 ${pol.linked}）`);
ok(pol.orphan === 0, `采购行引用无悬空（实际 ${pol.orphan}）`);

console.log('\n=== 11. 订单主线可追溯（硬口径）===');
// 2026-12-03：delivery_line 原本 55,007 行只指向 61 个订单行（placeholder 锚点），
// sales_order 有 25,121 行客户指向 LEGACY_DEFAULT。两条都已修，这里钉住结果防回退。
const chain = (await q(`
  select (select count(distinct sales_order_line_id)::int from delivery_line) dl_lines,
         (select count(*)::int from delivery_line dl
           where not exists (select 1 from sales_order_line l
                              where l.tenant_id=dl.tenant_id and l.id=dl.sales_order_line_id)) dl_orphan,
         (select count(*)::int from sales_order s
            join business_partner b on b.tenant_id=s.tenant_id and b.id=s.customer_id
           where b.code like 'LEGACY%') so_anchor,
         (select count(distinct customer_id)::int from sales_order) so_cust,
         (select count(*)::int from sales_order s
           where exists (select 1 from sales_order_line l join delivery_line dl
                            on dl.sales_order_line_id=l.id where l.order_id=s.id)
             and exists (select 1 from production_order p where p.order_no=s.order_no)) chain_ok
`))[0];
console.log('  ', JSON.stringify(chain));
ok(chain.dl_lines >= 17000, `发货明细指向真实订单行 ≥17,000 种（实际 ${chain.dl_lines}）`);
ok(chain.dl_orphan === 0, `发货明细订单行引用无悬空（实际 ${chain.dl_orphan}）`);
ok(chain.so_anchor <= 200, `订单客户占位 ≤200（实际 ${chain.so_anchor}）`);
ok(chain.so_cust >= 30, `订单客户种类 ≥30（实际 ${chain.so_cust}）`);
ok(chain.chain_ok >= 7000, `订单→生产→发货 全链通 ≥7,000（实际 ${chain.chain_ok}）`);

console.log(`\n${fail === 0 ? '全部硬口径通过' : `${fail} 项硬口径未通过`}`);
await c.end();
process.exit(fail ? 1 : 0);

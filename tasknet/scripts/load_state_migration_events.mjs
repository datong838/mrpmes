/**
 * 911 状态层留痕：为「落在契约默认值的状态行」登记迁移初始态事件（方案 §3.3）
 *
 *   node tasknet/scripts/load_state_migration_events.mjs          # dry-run
 *   node tasknet/scripts/load_state_migration_events.mjs --commit # 写库
 *
 * 口径（与 verify_911_A.mjs §4 同源）：
 *   - 状态列集合 = model-proposal.json 中列名匹配 ^status$|^quality_status$|^state$
 *     且 default_sql 为字符串字面量的列；
 *   - 只为「库内有行停在默认值」(f>0) 的状态机发事件；
 *   - 事件语义：from_state=NULL → to_state=<契约默认值>，reason 写明
 *     <f>/<n> 行停在初始态；混合分布的表在 reason 里声明其余行是老系统真实映射值。
 *   - 不给每行造事件（红线 5），每状态机 1 条 subject + 1 条 event + 1 条 event_data。
 *
 * 锚点（复用，不新造）：
 *   - actor_id  = user_account.LEGACY_DEFAULT_user_account（系统迁移账号）
 *   - receipt   = command_receipt.LEGACY_STATUS_MIGRATION（本脚本自建 1 条共享）
 */
import pg from 'pg';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = path.resolve(import.meta.dirname, '../..');
const TENANT = process.env.TENANT_ID || '11111111-1111-4111-8111-111111111111';
const URL_ = process.env.DATABASE_URL || 'postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe';
const COMMIT = process.argv.includes('--commit');
const NS = '6f0c9a1e-6b1d-5f4c-a2e3-7d8c9b0a1f23';

const uuid5 = (name) => {
  const ns = Buffer.from(NS.replace(/-/g, ''), 'hex');
  const h = crypto.createHash('sha1').update(ns).update(name, 'utf8').digest();
  const b = Buffer.from(h.subarray(0, 16));
  b[6] = (b[6] & 0x0f) | 0x50;
  b[8] = (b[8] & 0x3f) | 0x80;
  const s = b.toString('hex');
  return `${s.slice(0, 8)}-${s.slice(8, 12)}-${s.slice(12, 16)}-${s.slice(16, 20)}-${s.slice(20)}`;
};

const c = new pg.Client({ connectionString: URL_ });
await c.connect();

// ---------- 1. 状态机清单（与验收 §4 同源） ----------
const model = JSON.parse(fs.readFileSync(path.join(ROOT, 'cloud/db/baseline-161/model-proposal.json'), 'utf8'));
const defs = [];
for (const t of model.tables) {
  for (const col of (t.columns || [])) {
    if (!col.default_sql || !/(^status$|^quality_status$|^state$)/.test(col.name)) continue;
    const m = String(col.default_sql).trim().match(/^'([a-z_]+)'$/);
    if (m) defs.push({ tab: t.name, col: col.name, def: m[1] });
  }
}
const sms = [];
for (const d of defs) {
  try {
    const r = (await c.query(
      `select count(*)::int n, count(*) filter (where "${d.col}"='${d.def}')::int f from "${d.tab}"`)).rows[0];
    if (r.f > 0) sms.push({ ...d, n: r.n, f: r.f, kind: r.f === r.n ? 'full' : 'mixed' });
  } catch { /* 表/列不存在 */ }
}
console.log(`状态机 ${sms.length} 个（full ${sms.filter(s => s.kind === 'full').length} / mixed ${sms.filter(s => s.kind === 'mixed').length}）`);

// ---------- 2. 锚点 ----------
const actor = (await c.query(
  `select id::text from user_account where tenant_id=$1 and login_name='LEGACY_DEFAULT_user_account'`, [TENANT])).rows;
if (!actor.length) { console.error('FATAL 缺少系统迁移账号 LEGACY_DEFAULT_user_account'); process.exit(1); }
const actorId = actor[0].id;
const receiptId = uuid5(`${TENANT}|command_receipt|anchor|LEGACY_STATUS_MIGRATION`);
const MIG_AT = new Date(); // 本次批次执行时刻；同一次运行内所有行一致

const receiptExists = (await c.query(
  `select 1 from command_receipt where tenant_id=$1 and id=$2`, [TENANT, receiptId])).rowCount > 0;

const plan = sms.map(s => {
  const smKey = `${s.tab}.${s.col}`;
  const subjectId = uuid5(`${TENANT}|business_subject|migration_state_machine|${smKey}`);
  const eventId = uuid5(`${TENANT}|business_state_event|migration_state_machine|${smKey}`);
  const reason = s.kind === 'full'
    ? `legacy_migration: 老系统无状态流转数据；${smKey} 迁移后全部 ${s.n} 行停在契约初始态 ${s.def}`
    : `legacy_migration: 老系统无状态流转数据；${smKey} 迁移后 ${s.f}/${s.n} 行停在契约初始态 ${s.def}，其余 ${s.n - s.f} 行为老系统真实映射值，不适用本初始态事件`;
  return { ...s, smKey, subjectId, eventId, reason };
});

// 已存在的事件（幂等跳过；但行数变化的表要把 reason 刷成当前口径）
const existingRows = (await c.query(
  `select subject_id::text sid, coalesce(reason,'') reason from business_state_event_data where tenant_id=$1`, [TENANT])).rows;
const existing = new Map(existingRows.map(r => [r.sid, r.reason]));
const todo = plan.filter(p => !existing.has(p.subjectId));
const stale = plan.filter(p => existing.has(p.subjectId) && existing.get(p.subjectId) !== p.reason);
console.log(`待写入 ${todo.length}（已存在 ${plan.length - todo.length}）｜reason 需刷新 ${stale.length}｜共享凭证 ${receiptExists ? '已存在' : '待建'}`);

console.log('--- 明细 ---');
for (const p of plan) console.log(`  ${p.tab}.${p.col}=${p.def}  ${p.f}/${p.n} ${p.kind}${existing.has(p.subjectId) ? '  [skip]' : ''}`);

const CSV_OUT = path.join(import.meta.dirname, '..', '911-状态迁移事件登记.csv');
const lines = ['表,列,默认值,总行数,初始态行数,类别,subject_id,event_id,to_state,reason'];
for (const p of plan) {
  lines.push([p.tab, p.col, p.def, p.n, p.f, p.kind, p.subjectId, p.eventId, p.def, `"${p.reason}"`].join(','));
}
fs.writeFileSync(CSV_OUT, '\uFEFF' + lines.join('\n') + '\n');
console.log('登记 CSV:', CSV_OUT, plan.length, '行');

if (!COMMIT) { console.log('[dry-run] 未写库。加 --commit 落库。'); await c.end(); process.exit(0); }

// ---------- 3. 落库（单事务） ----------
await c.query('BEGIN');
try {
  let nS = 0, nE = 0, nD = 0, nR = 0, nR2 = 0;
  if (!receiptExists) {
    await c.query(
      `insert into command_receipt (id, tenant_id, created_at, row_version, command_code, idempotency_key, payload_digest, actor_id, outcome, completed_at)
       values ($1,$2,$3,1,'LEGACY_STATUS_MIGRATION','LEGACY_STATUS_MIGRATION','LEGACY_STATUS_MIGRATION',$4,'completed',$3)
       on conflict do nothing`, [receiptId, TENANT, MIG_AT, actorId]);
    nR = 1;
  }
  for (const p of stale) {
    await c.query(
      `update business_state_event_data set reason=$1, row_version=row_version+1
        where tenant_id=$2 and subject_id=$3 and sequence_no=1`, [p.reason, TENANT, p.subjectId]);
    nR2++;
  }
  for (const p of todo) {
    await c.query(
      `insert into business_subject (id, tenant_id, created_at, row_version, subject_kind, object_id)
       values ($1,$2,$3,1,'migration_state_machine',$4)
       on conflict do nothing`, [p.subjectId, TENANT, MIG_AT, uuid5(`${TENANT}|state_machine|${p.smKey}`)]);
    nS++;
    await c.query(
      `insert into business_state_event (id, tenant_id, created_at, subject_id, sequence_no)
       values ($1,$2,$3,$4,1)
       on conflict (tenant_id, subject_id, sequence_no) do nothing`, [p.eventId, TENANT, MIG_AT, p.subjectId]);
    nE++;
    await c.query(
      `insert into business_state_event_data (id, tenant_id, created_at, row_version, subject_id, sequence_no, from_state, to_state, actor_id, occurred_at, reason, receipt_id)
       values ($1,$2,$3,1,$4,1,NULL,$5,$6,$7,$8,$9)
       on conflict do nothing`, [p.eventId, TENANT, MIG_AT, p.subjectId, p.def, actorId, MIG_AT, p.reason, receiptId]);
    nD++;
  }
  await c.query('COMMIT');
  console.log(`[commit] subject ${nS}｜event ${nE}｜event_data ${nD}｜receipt ${nR}｜reason 刷新 ${nR2}`);
} catch (e) { await c.query('ROLLBACK'); throw e; }

const after = await c.query(
  `select (select count(*) from business_state_event)::int ev,
          (select count(*) from business_state_event_data)::int ed,
          (select count(*) from business_subject where subject_kind='migration_state_machine')::int subj`);
console.log('[verify] event', after.rows[0].ev, '｜event_data', after.rows[0].ed, '｜迁移状态机主体', after.rows[0].subj);
await c.end();

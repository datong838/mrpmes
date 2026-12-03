/**
 * 销售订单客户回填（后处理）
 *
 * 问题（2026-12-03 查实）：
 *   `sales_order` 31,734 行里有 25,121 行（79%）的 customer_id 指向
 *   `LEGACY_DEFAULT_business_partner` 占位值，等于客户维度整体失真。
 *
 * 根因：
 *   订单头来自两张源表——
 *     ① khddml（11,149 行，带 khdm 客户代码）→ 走 id_map 的订单客户 100% 正确（6,759 行 0 占位）；
 *     ② khddcpzpgxb（排产表，67,379 行，khdm 字段 0/67,379 全空）→ 建单时拿不到客户只能落占位。
 *
 * 恢复依据（实测）：
 *   khddcpzpgxb 的 `wfddbh` 与 khddml 的 `wfddbh` 同键，3,064 个唯一单号 **100% 命中** khddml，
 *   并且对应 khdm 有值；khdm → business_partner.code 也已验证可换码。
 *
 * 原则：只填空（当前是占位或 NULL 的行），已正确的行一律不动；解析不出来的保持原样并在输出里计数，
 *       不猜、不按客户名模糊匹配。
 *
 * 用法：
 *   node scripts/fix_sales_order_customer.mjs           # 干跑
 *   node scripts/fix_sales_order_customer.mjs --commit  # 写库
 */
import fs from 'node:fs';
import path from 'node:path';
import pg from './node_modules/pg/lib/index.js';

const COMMIT = process.argv.includes('--commit');
const DB = process.env.DATABASE_URL || 'postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe';
const TENANT = process.env.TENANT_ID || '11111111-1111-4111-8111-111111111111';
const JSONL = path.resolve(process.cwd(), '../cloud/db/import/full-legacy/_jsonl');
const ANCHOR = 'ae0ff3e4-3abc-55f1-a8ad-7807b0d48d'; // 仅用于文档说明，实际按 code 前缀判定

const readJsonl = (t) =>
  fs
    .readFileSync(path.join(JSONL, `${t}.jsonl`), 'utf8')
    .trim()
    .split('\n')
    .map((l) => JSON.parse(l))
    .map((r) => r.doc ?? r);

const c = new pg.Client({ connectionString: DB });
await c.connect();

// 1) 源侧：wfddbh / khddbh → khdm
const khddml = readJsonl('khddml');
const byWf = new Map();
const byNo = new Map();
for (const d of khddml) {
  const khdm = String(d.khdm ?? '').trim();
  if (!khdm) continue;
  const wf = String(d.wfddbh ?? '').trim();
  const no = String(d.khddbh ?? '').trim();
  if (wf) byWf.set(wf, khdm);
  if (no) byNo.set(no, khdm);
}
console.log(`khddml 源：wfddbh 索引 ${byWf.size}｜khddbh 索引 ${byNo.size}`);

// 2) 客户代码 → UUID
const partners = (
  await c.query(`select id::text id, code from business_partner where tenant_id=$1 and code is not null`, [TENANT])
).rows;
const byCode = new Map(partners.map((p) => [String(p.code).trim(), p.id]));
console.log(`business_partner 有码 ${byCode.size}`);

// 3) 需要修的订单（客户是占位）
const orders = (
  await c.query(
    `select s.id::text id, s.order_no, s.customer_id::text cur, b.code cur_code
       from sales_order s
       left join business_partner b on b.tenant_id=s.tenant_id and b.id=s.customer_id
      where s.tenant_id=$1 and (s.customer_id is null or b.code like 'LEGACY%')`,
    [TENANT],
  )
).rows;
console.log(`客户为占位/空的订单 ${orders.length}`);

const todo = [];
const miss = [];
for (const o of orders) {
  const no = String(o.order_no ?? '').trim();
  // 拆单会带 -1/-2 后缀（如 22201-2408170010-1），基单号才是 khddml 的键；
  // 只剥尾部纯数字段，最多两层，避免误伤本身带数字的单号。
  const bases = [no];
  let cur = no;
  for (let i = 0; i < 2; i += 1) {
    const next = cur.replace(/-\d+$/, '');
    if (next === cur) break;
    bases.push(next);
    cur = next;
  }
  let khdm;
  for (const b of bases) {
    khdm = byWf.get(b) ?? byNo.get(b);
    if (khdm) break;
  }
  if (!khdm) {
    miss.push({ ...o, why: '源码表无 khdm' });
    continue;
  }
  const pid = byCode.get(khdm);
  if (!pid) {
    miss.push({ ...o, why: `客户代码 ${khdm} 不在 business_partner` });
    continue;
  }
  todo.push({ ...o, want: pid, khdm });
}
console.log(`可回填 ${todo.length}｜解析不出 ${miss.length}`);
if (miss.length) {
  const reasons = {};
  for (const m of miss) reasons[m.why] = (reasons[m.why] || 0) + 1;
  for (const [k, v] of Object.entries(reasons).sort((a, b) => b[1] - a[1]).slice(0, 5)) console.log(`  ${v}  ${k}`);
  console.log(`  样例订单号：${miss.slice(0, 5).map((m) => m.order_no).join(', ')}`);
}

if (!COMMIT) {
  console.log('\n[dry-run] 未写库。加 --commit 执行。');
  await c.end();
  process.exit(0);
}
if (!todo.length) {
  console.log('[commit] 无需更新（幂等）');
  await c.end();
  process.exit(0);
}

await c.query('BEGIN');
let n = 0;
try {
  for (const t of todo) {
    const r = await c.query(`update sales_order set customer_id=$1, updated_at=now() where tenant_id=$2 and id=$3`, [
      t.want,
      TENANT,
      t.id,
    ]);
    n += r.rowCount;
  }
  await c.query('COMMIT');
} catch (e) {
  await c.query('ROLLBACK');
  console.error('[commit] 回滚：', e.message);
  await c.end();
  process.exit(1);
}
console.log(`[commit] 回填 ${n} 行`);

const after = (
  await c.query(
    `select count(*)::int total,
            count(distinct customer_id)::int cust,
            count(*) filter (where b.code like 'LEGACY%' or b.id is null)::int anchor
       from sales_order s
       left join business_partner b on b.tenant_id=s.tenant_id and b.id=s.customer_id
      where s.tenant_id=$1`,
    [TENANT],
  )
).rows[0];
console.log(`[verify] 订单 ${after.total}｜客户种类 ${after.cust}｜仍是占位 ${after.anchor}`);
await c.end();

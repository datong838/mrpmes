#!/usr/bin/env node
/**
 * verify_q11_convert_rollback.mjs —— Q11 核心验证：四表落单事务**能做对**，且**不留数据**
 *
 * 做法（关键）：整段在一个显式事务里跑完 5 步，验证「写后读回」，然后 **ROLLBACK**。
 * 所以：能证明 SQL / 约束 / 外键 / 行数增量都对，同时库里一行不留。
 *
 * 五步（与 evidence/Q11-落单写入方案.md 一致）：
 *   ① insert sales_order（status=draft，单号带 Q11-VERIFY- 前缀）
 *   ② insert sales_order_line（外键取自真实订单行，避免造假 FK）
 *   ③ insert demand_conversion（指向刚写的订单行）
 *   ④ 写后读回四条校验
 *   ⑤ ROLLBACK 后再查行数，必须与开跑前一致
 *
 * 用法：cd cloud/server && node ../../tasknet/scripts/verify_q11_convert_rollback.mjs
 */
import { Client } from 'pg';

const DSN = process.env.DSN || 'postgres://mrpmes@127.0.0.1:5432/mes_shard_01';
const TENANT = '11111111-1111-4111-8111-111111111111';
const ORDER_NO = `Q11-VERIFY-${Date.now()}`;

let fail = 0;
const ok = (m) => console.log(`  ✅ ${m}`);
const ng = (m) => { console.log(`  ❌ ${m}`); fail = 1; };

const client = new Client({ connectionString: DSN });
await client.connect();

const count = async () => {
  const q = async (sql) => Number((await client.query(sql)).rows[0].c);
  return {
    sales_order: await q('select count(*) c from sales_order'),
    sales_order_line: await q('select count(*) c from sales_order_line'),
    demand_conversion: await q('select count(*) c from demand_conversion'),
    demand_request: await q('select count(*) c from demand_request'),
  };
};

const before = await count();
console.log(`=== 开跑前：sales_order=${before.sales_order} line=${before.sales_order_line} conversion=${before.demand_conversion} demand_request=${before.demand_request}`);

// 取一条真实订单行作为外键样例（不编造 item/uom/customer）
const sample = (await client.query(
  `select o.customer_id, o.site_id, o.legal_entity_id, o.tenant_id,
          l.item_id, l.uom_id, l.due_on
     from sales_order_line l join sales_order o on o.id = l.order_id
    where o.tenant_id = $1
    limit 1`, [TENANT])).rows[0];
if (!sample) { console.log('❌ 找不到真实订单行做外键样例，无法验证'); process.exit(1); }
const pick = async (sql) => (await client.query(sql)).rows[0]?.id;
const who = await pick('select id from user_account limit 1');
const partner = await pick('select id from business_partner limit 1');
const itemId = await pick('select id from item limit 1');
const uomId = await pick('select id from uom limit 1');
if (!who || !partner || !itemId || !uomId) {
  console.log('❌ demand_request 需要的真实外键缺失（user/partner/item/uom），无法验证');
  await client.end(); process.exit(1);
}
console.log(`    样例外键：customer=${sample.customer_id.slice(0, 8)}… item=${sample.item_id.slice(0, 8)}… uom=${sample.uom_id.slice(0, 8)}…`);
console.log(`    demand_request 外键：user=${who.slice(0, 8)}… partner=${partner.slice(0, 8)}… item=${itemId.slice(0, 8)}… uom=${uomId.slice(0, 8)}…`);

try {
  await client.query('BEGIN');

  // ⓪ 需求（conversion.demand_id 要指向真实 demand_request）
  const demand = (await client.query(
    `insert into demand_request
       (id, tenant_id, created_at, created_by, version, status, partner_id, kind,
        item_id, quantity, uom_id, source_key)
     values (gen_random_uuid(),$1,now(),$2,1,'draft',$3,'forecast',$4,$5,$6,$7)
     returning id`,
    [TENANT, who, partner, itemId, 120, uomId, ORDER_NO])).rows[0];
  ok(`⓪ demand_request 写入 id=${demand.id.slice(0, 8)}…`);

  // ① 订单头
  const order = (await client.query(
    `insert into sales_order
       (id, tenant_id, site_id, order_no, customer_id, ordered_on, due_on,
        currency_code, status, legal_entity_id)
     values (gen_random_uuid(),$1,$2,$3,$4,current_date,current_date,'CNY','draft',$5)
     returning id`,
    [TENANT, sample.site_id, ORDER_NO, sample.customer_id, sample.legal_entity_id])).rows[0];
  ok(`① sales_order 写入 id=${order.id.slice(0, 8)}…（order_no=${ORDER_NO}）`);

  // ② 订单行
  const line = (await client.query(
    `insert into sales_order_line
       (id, tenant_id, order_id, line_no, item_id, ordered_qty, uom_id, due_on, status)
     values (gen_random_uuid(),$1,$2,1,$3,$4,$5,current_date,'open')
     returning id`,
    [TENANT, order.id, sample.item_id, 120, sample.uom_id])).rows[0];
  ok(`② sales_order_line 写入 id=${line.id.slice(0, 8)}…（qty=120）`);

  // ③ 转单记录
  const conv = (await client.query(
    `insert into demand_conversion
       (id, tenant_id, created_at, created_by, version, status, demand_id, order_line_id, quantity, uom_id)
     values (gen_random_uuid(),$1,now(),$2,1,'recorded',$3,$4,$5,$6)
     returning id`,
    [TENANT, who, demand.id, line.id, 120, uomId])).rows[0];
  ok(`③ demand_conversion 写入 id=${conv.id.slice(0, 8)}…`);

  console.log('=== 写后读回四条 ===');
  // 1) 三张表各 +1
  const mid = await count();
  (mid.sales_order === before.sales_order + 1) ? ok('行数 sales_order +1') : ng(`sales_order ${before.sales_order}→${mid.sales_order}`);
  (mid.sales_order_line === before.sales_order_line + 1) ? ok('行数 sales_order_line +1') : ng('line 未 +1');
  (mid.demand_conversion === before.demand_conversion + 1) ? ok('行数 demand_conversion +1') : ng('conversion 未 +1');
  (mid.demand_request === before.demand_request + 1) ? ok('行数 demand_request +1') : ng('demand_request 未 +1');

  // 2) 外键值与请求一致（从库里读回来比）
  const rb = (await client.query(
    `select o.customer_id, o.site_id, o.legal_entity_id, l.ordered_qty::text qty, l.item_id, l.uom_id
       from sales_order o join sales_order_line l on l.order_id = o.id
      where o.order_no = $1`, [ORDER_NO])).rows[0];
  (rb.customer_id === sample.customer_id && rb.site_id === sample.site_id && rb.legal_entity_id === sample.legal_entity_id)
    ? ok('外键回读一致（customer/site/legal_entity）') : ng('外键回读不一致');

  // 3) demand_conversion 不悬空
  const dangling = (await client.query(
    `select count(*) c from demand_conversion dc
      where dc.id = $1 and not exists (select 1 from sales_order_line l where l.id = dc.order_line_id)`, [conv.id])).rows[0];
  Number(dangling.c) === 0 ? ok('demand_conversion.order_line_id 无悬空') : ng('存在悬空 order_line_id');

  // 4) 数量回读一致（本次转入 120）
  (rb.qty === '120.000000' || Number(rb.qty) === 120) ? ok('数量回读一致（120）') : ng(`数量回读异常：${rb.qty}`);
} catch (error) {
  ng(`事务中断：${error.message}`);
} finally {
  // ⑤ 一律回滚：不管成功失败，库里不留数据
  await client.query('ROLLBACK');
  const after = await count();
  const same = after.sales_order === before.sales_order
    && after.sales_order_line === before.sales_order_line
    && after.demand_conversion === before.demand_conversion
    && after.demand_request === before.demand_request;
  console.log(`=== 回滚后：sales_order=${after.sales_order} line=${after.sales_order_line} conversion=${after.demand_conversion} demand_request=${after.demand_request}`);
  same ? ok('已回滚，三张表行数与开跑前一致（零残留）') : ng('回滚后行数不一致，可能留了数据');
  await client.end();
  console.log();
  console.log(fail === 0 ? 'Q11 事务验证通过（可写对、且零残留）' : 'Q11 事务验证失败');
  process.exit(fail === 0 ? 0 : 1);
}

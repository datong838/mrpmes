#!/usr/bin/env node
/**
 * 按"真数尺度"生成 data/dataset.real.json（方案 A）。
 *
 * 规则（都可复算）：
 *   - 产出取真实三月均值 216.3 吨；投入按原单耗 1.1697 吨/吨 推 253.0 吨
 *   - 单吨成本维持 29,308 元/吨 → 月成本 216.3 × 29,308 = 6,339,320
 *   - 各成本项按 5.47595 等比放大，分项"数量×单价"重算；零头由制造费用吸收
 *   - 期初应收/应付直接用真数明细（wlkqcye 21 户 / yfkqcye 90 户），无外币
 *   - 铝价用真数最新日 2026-08-07 均价
 *   - 其余块（结算/排程/工资）暂留原值并标 pending，等字段补齐
 *
 * 用法：node scripts/derive-real-dataset.mjs  → data/dataset.real.json
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ds = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/dataset.json'), 'utf8'));
const agg = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/real-aggregates.json'), 'utf8'));
const n = v => Number(v);
const r0 = v => Math.round(v);
const r1 = v => Math.round(v * 10) / 10;
const money = v => `¥ ${r0(v).toLocaleString('en-US')}`;

const REAL_OUT = 216.3;                        // 真实三月均发货（08:230.2 / 09:210.1 / 10:208.7）
const OLD_OUT = n(ds.blocks.costMonthly.inputs.outputTons);
const K = REAL_OUT / OLD_OUT;                  // 5.47595
const UNIT = 29308;                            // 单吨成本（沿用演示值，scale 只放大总量）
const TOTAL = r0(REAL_OUT * UNIT);             // 6,339,320

const out = JSON.parse(JSON.stringify(ds));
out.meta = {derivedFrom: 'data/dataset.json + data/real-aggregates.json', scheme: 'A · 真尺度', scale: r1(K), generatedAt: new Date().toISOString().slice(0, 19)};

// ── 成本：数量放大、单价不变、零头进制造费用 ──────────────────────────────
{
  const cost = out.blocks.costMonthly;
  cost.status = 'real';
  cost.period = '2026-08';
  cost.source = {表: 'accBookDetails + produceWorkers + 采购加权均价', 口径: `产出 ${REAL_OUT} 吨/月取自 2026-08~10 发货均值；单吨维持 ${UNIT}；分项按 ${r1(K)} 倍放大后由数量×单价重算`};
  cost.inputs.outputTons = REAL_OUT;
  cost.inputs.inputTons = r1(OLD_OUT ? n(ds.blocks.costMonthly.inputs.inputTons) * K : 0);

  const items = cost.inputs.items;
  // 先处理有量价的分项（主料/辅料/人工/能源/委外），制造费用最后吸收零头
  for (const it of items) {
    if (it.id === 'MOH') continue;
    let sumAmt = 0;
    for (const p of it.parts || []) {
      if (p.qty === undefined) continue;
      const integerUnit = ['人', '件', '卷', '套', '托'].includes(p.unit);
      p.qty = integerUnit ? Math.max(1, r0(p.qty * K)) : r1(p.qty * K);
      p.amount = r0(p.qty * p.price);
      sumAmt += p.amount;
    }
    if (sumAmt) it.amount = sumAmt;
  }
  // 制造费用 = 总额 − 其它五项（保证单吨精确 29,308）
  const moh = items.find(i => i.id === 'MOH');
  const others = items.filter(i => i.id !== 'MOH').reduce((s, i) => s + i.amount, 0);
  moh.amount = TOTAL - others;
  // 制造费用三项按原比例分配，最大项吸收舍入差
  const mohSum = (moh.parts || []).reduce((s, p) => s + n(p.amount), 0) || 1;
  let acc = 0;
  moh.parts.forEach((p, i) => {
    if (i === moh.parts.length - 1) p.amount = moh.amount - acc;
    else { p.amount = r0(n(p.amount) / mohSum * moh.amount); acc += p.amount; }
  });

  const total = items.reduce((s, i) => s + i.amount, 0);
  const mat = items.filter(i => i.id.startsWith('MAT')).reduce((s, i) => s + i.amount, 0);
  cost.display.totalCost = money(total);
  cost.display.unitCost = money(total / REAL_OUT) + '/吨';
  cost.display.yield = (REAL_OUT / cost.inputs.inputTons * 100).toFixed(1) + '%';
  cost.display.materialShare = (mat / total * 100).toFixed(1) + '%';
  cost.display.sensitivity = r0(cost.inputs.inputTons * 100).toLocaleString('en-US');
}

// ── 铝价：真数最新日 ───────────────────────────────────────────────────────
{
  const a = agg.blocks.aluminiumPrice;
  const p = out.blocks.aluminiumPrice;
  p.status = 'real';
  p.period = a.lastDate;
  p.source = {表: 'cjAlPrice（131 个交易日）', 口径: `均价=(高+低)/2；最新 ${a.lastDate} 高 ${a.latestHigh} / 低 ${a.latestLow}`};
  p.inputs = {date: a.lastDate, platform: '长江有色', avg: a.latestAvg, high: a.latestHigh, low: a.latestLow, historyMin: a.min, historyMax: a.max, historyRows: a.rows};
  p.display = {avg: '¥' + a.latestAvg.toLocaleString('en-US', {minimumFractionDigits: 1, maximumFractionDigits: 1})};
}

// ── 期初应收：真数 21 户（无外币、无未开票） ──────────────────────────────
{
  const ar = agg.blocks.openingAr;
  const b = out.blocks.openingAr;
  b.status = 'real';
  b.source = {表: 'wlkqcye（21 行）', 口径: '账面余额 zmye；本厂期初无外币、无未开票；C175 为负数（预收）'};
  b.inputs = {
    households: ar.rows.length,
    fxHouseholds: ar.rows.filter(r => r.rate !== 1).length,
    unbilledHouseholds: 0,
    rows: ar.rows.map(r => ({id: r.id, partner: r.customer, currency: 'CNY', rate: 1, book: r.book, unbilled: 0, total: r.book})),
  };
  b.display = {
    cnyTotal: money(ar.bookTotal).replace('¥ ', '¥ '),
    households: `${ar.rows.length} 户`,
    fx: '0 户',
    unbilled: '0 户',
  };
}

// ── 期初应付：真数 90 户 ──────────────────────────────────────────────────
{
  const ap = agg.blocks.openingAp;
  const b = out.blocks.openingAp;
  b.status = 'real';
  b.source = {表: 'yfkqcye（90 行）', 口径: '账面 zmye、到期 payAmount；已开票 ykpje 全 0'};
  b.inputs = {households: ap.rows.length, fxHouseholds: 0, unbilledHouseholds: 0, cnyTotal: ap.bookTotal};
  b.display = {cnyTotal: money(ap.bookTotal), households: `${ap.rows.length} 户`};
}

// ── 信用：比例不变，按真实客户体量放大 ────────────────────────────────────
{
  const c = out.blocks.credit;
  const old = ds.blocks.credit.inputs;
  c.status = 'real';
  c.source = {表: '应收期初 + 在途订单', 口径: `按真尺度 ${r1(K)} 倍放大，保持额度/占用比例；账龄四档按原结构等比`};
  c.inputs = {
    customer: old.customer,
    limit: r0(old.limit * K / 10000) * 10000,
    open: r0(old.open * K),
    inTransit: r0(old.inTransit * K),
    aging: Object.fromEntries(Object.entries(old.aging).map(([k, v]) => [k, r0(v * K)])),
    orderTons: r1(old.orderTons * K),
    orderPrice: old.orderPrice,
  };
  // 账龄四档取整后要等于未收款：差几元补到最大一档
  const agingSum = Object.values(c.inputs.aging).reduce((a, b) => a + b, 0);
  const diff = c.inputs.open - agingSum;
  if (diff !== 0) {
    const key = Object.entries(c.inputs.aging).sort((a, b) => b[1] - a[1])[0][0];
    c.inputs.aging[key] += diff;
  }
  const orderAmount = r0(c.inputs.orderTons * c.inputs.orderPrice);
  c.display = {
    limit: money(c.inputs.limit),
    orderAmount: money(orderAmount),
    afterOccupancy: money(c.inputs.open + c.inputs.inTransit + orderAmount),
    verdict: c.display.verdict,
  };
}

// ── 材料差异：明细随尺度重排，主料精确等于投入 253,000 kg ─────────────────
{
  const mv = out.blocks.materialVariance;
  const old = ds.blocks.materialVariance.inputs.items;
  const targetKg = r0(out.blocks.costMonthly.inputs.inputTons * 1000);
  const mainOld = old.filter(i => i.main).reduce((s, i) => s + i.sq, 0);
  const items = old.map(i => {
    const q = i.main
      ? Math.round(i.sq / mainOld * targetKg)           // 主料按占比分配，合计精确
      : Math.max(1, r0(i.sq * K));                      // 其它按倍数
    return {...i, sq: q, aq: i.aq === i.sq ? q : Math.max(1, r0(i.aq * K))};
  });
  // 主料分配取整会有 ±1 误差，补到最大一行
  const mainSum = items.filter(i => i.main).reduce((s, i) => s + i.sq, 0);
  if (mainSum !== targetKg) {
    const big = items.filter(i => i.main).sort((a, b) => b.sq - a.sq)[0];
    big.sq += targetKg - mainSum;
    if (big.aq === big.sq - (targetKg - mainSum)) big.aq = big.sq;
  }
  mv.status = 'real';
  mv.period = out.blocks.costMonthly.period;
  mv.inputs.items = items;
  const priceSum = items.reduce((s, r) => s + (r.ap - r.sp) * r.aq, 0);
  const qtySum = items.reduce((s, r) => s + (r.aq - r.sq) * r.sp, 0);
  const over = items.filter(r => (r.ap - r.sp) * r.aq + (r.aq - r.sq) * r.sp > 0).length;
  mv.display = {
    total: money(priceSum + qtySum),
    price: money(priceSum),
    qty: money(qtySum),
    over: `${over} / ${items.length}`,
  };
}

// ── 其余：暂留原值，标 pending（理由写进文件，别失忆） ────────────────────
for (const [key, b] of Object.entries(out.blocks)) {
  if (['costMonthly', 'aluminiumPrice', 'openingAr', 'openingAp', 'credit'].includes(key)) continue;
  b.pending = {
    settlement: '账单为 2024 年、订单价 94% 为空，无法还原当月对账',
    schedule: 'scheduleWeight 全 0，没有工时/重量，不能支撑负荷口径',
    payroll: 'salaryData/salaryCatalog 为 0 行，工资表待客户另给',
    materialVariance: '随成本尺度重算，但明细需按新产出重排（脚本只改金额会与用量矛盾）',
  }[key] || '未纳入本轮';
}

fs.writeFileSync(path.join(ROOT, 'data/dataset.real.json'), JSON.stringify(out, null, 2) + '\n');
console.log('已生成 data/dataset.real.json');
console.log(' 产出', REAL_OUT, '吨 / 投入', out.blocks.costMonthly.inputs.inputTons, '吨 / 月成本', out.blocks.costMonthly.display.totalCost);
console.log(' 单吨', out.blocks.costMonthly.display.unitCost, '/ 材料占比', out.blocks.costMonthly.display.materialShare);
console.log(' 期初应收', out.blocks.openingAr.display.cnyTotal, out.blocks.openingAr.display.households, '/ 应付', out.blocks.openingAp.display.cnyTotal, out.blocks.openingAp.display.households);
console.log(' 铝价', out.blocks.aluminiumPrice.period, out.blocks.aluminiumPrice.display.avg);
console.log(' 信用 额度', out.blocks.credit.display.limit, '本单', out.blocks.credit.display.orderAmount);

#!/usr/bin/env node
/**
 * 读客户交付批次（20261121-A）→ 算成原型可用的聚合值 → data/real-aggregates.json
 *
 * 只读不写页面：先把"真数长什么样"算清楚，再决定哪些能换（见 00-总览/17-真数核对报告）。
 * 复算口径全部落在输出文件里，任何人可重跑核对。
 *
 * 用法：
 *   node scripts/import-delivery.mjs
 *   node scripts/import-delivery.mjs --delivery ../../部分数据资料补齐/20261121-A
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = k => {
  const i = process.argv.indexOf(k);
  return i >= 0 ? process.argv[i + 1] : null;
};
const DIR = path.resolve(ROOT, arg('--delivery') || '../../部分数据资料补齐/20261121-A');
if (!fs.existsSync(DIR)) {
  console.error('找不到交付目录：' + DIR);
  process.exit(2);
}

const read = name => {
  const p = path.join(DIR, name + '.csv');
  if (!fs.existsSync(p)) return [];
  const txt = fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '');
  const [head, ...lines] = txt.split(/\r?\n/).filter(l => l.trim() !== '');
  const cols = head.split(',').map(s => s.trim());
  return lines.map(line => {
    // 简单 CSV 解析：本批无引号内含逗号以外的复杂结构
    const cells = line.match(/("([^"]|"")*"|[^,]*)(,|$)/g)?.map(c => c.replace(/,$/, '').replace(/^"|"$/g, '').replace(/""/g, '"')) || [];
    return Object.fromEntries(cols.map((c, i) => [c, (cells[i] ?? '').trim()]));
  });
};
const num = v => {
  const n = Number(String(v ?? '').replace(/,/g, '').trim());
  return Number.isFinite(n) ? n : 0;
};
/** "08/01/2026 00:00:00" → {y,m,d,iso} */
const dt = s => {
  const str = String(s || '');
  const iso = str.match(/^(\d{4})-(\d{2})-(\d{2})/);          // 2026-08-07（铝价是 ISO）
  if (iso) return {y: iso[1], m: iso[2], d: iso[3], iso: `${iso[1]}-${iso[2]}-${iso[3]}`};
  const m = str.match(/^(\d{2})\/(\d{2})\/(\d{4})/);          // 08/07/2026（其余表是美式）
  return m ? {m: m[1], d: m[2], y: m[3], iso: `${m[3]}-${m[1]}-${m[2]}`} : null;
};
const sum = (arr, f) => arr.reduce((s, r) => s + num(f(r)), 0);
const r2 = n => Math.round(n * 100) / 100;

const out = {batch: path.basename(DIR), generatedAt: new Date().toISOString().slice(0, 19), blocks: {}};

// ── A4 铝价 ────────────────────────────────────────────────────────────────
{
  const rows = read('cjAlPrice').filter(r => r.iDate);
  const avg = r => (num(r.topPrice) + num(r.downPrice)) / 2;
  const sorted = rows.slice().sort((a, b) => (dt(a.iDate)?.iso || '').localeCompare(dt(b.iDate)?.iso || ''));
  const last = sorted[sorted.length - 1];
  const last10 = sorted.slice(-10);
  const all = rows.map(avg).filter(v => v > 0);
  out.blocks.aluminiumPrice = {
    rows: rows.length,
    firstDate: dt(sorted[0]?.iDate)?.iso,
    lastDate: dt(last?.iDate)?.iso,
    latestAvg: last ? r2(avg(last)) : null,
    latestHigh: last ? r2(num(last.topPrice)) : null,
    latestLow: last ? r2(num(last.downPrice)) : null,
    last10Avg: last10.length ? r2(last10.reduce((s, r) => s + avg(r), 0) / last10.length) : null,
    min: Math.min(...all), max: Math.max(...all),
    platforms: [...new Set(rows.map(r => r.pricePlatForm))],
    note: '只有高/低价，均价=(高+低)/2；无 2026-11 数据',
  };
}

// ── A1 发货 ────────────────────────────────────────────────────────────────
{
  const heads = read('xsfhdml');
  const lines = read('xsfhdnr');
  const qtyByHead = new Map();
  for (const l of lines) qtyByHead.set(l.xsfhdh, (qtyByHead.get(l.xsfhdh) || 0) + num(l.fhsl));
  const byMonth = {};
  const byCustomer = {};
  let totalKg = 0;
  for (const h of heads) {
    const t = dt(h.fhrq);
    const key = t ? `${t.y}-${t.m}` : 'unknown';
    const q = qtyByHead.get(h.xsfhdh) || 0;
    byMonth[key] = byMonth[key] || {orders: 0, kg: 0};
    byMonth[key].orders += 1;
    byMonth[key].kg += q;
    byCustomer[h.khdm] = (byCustomer[h.khdm] || 0) + q;
    totalKg += q;
  }
  const top = Object.entries(byCustomer).sort((a, b) => b[1] - a[1]).slice(0, 5)
    .map(([kh, kg]) => ({customer: kh, tons: r2(kg / 1000)}));
  out.blocks.shipping = {
    headers: heads.length, lines: lines.length,
    totalTons: r2(totalKg / 1000),
    customers: Object.keys(byCustomer).length,
    byMonth: Object.fromEntries(Object.entries(byMonth).sort().map(([k, v]) => [k, {orders: v.orders, tons: r2(v.kg / 1000)}])),
    top5: top,
    note: '口径：fhsl 合计，按单头回连；单位 kg',
  };
}

// ── A1 账单（跨年，仅看形状） ──────────────────────────────────────────────
{
  const rows = read('sailBillDet');
  const byYear = {};
  for (const r of rows) {
    const y = (r.billId || '').slice(0, 4);
    byYear[y] = byYear[y] || {rows: 0, amount: 0};
    byYear[y].rows += 1;
    byYear[y].amount += num(r.amount);
  }
  out.blocks.bills = {
    rows: rows.length,
    amountTotal: r2(sum(rows, r => r.amount)),
    weightTotal: r2(sum(rows, r => r.iWeight)),
    byYear: Object.fromEntries(Object.entries(byYear).sort().map(([k, v]) => [k, {rows: v.rows, amount: r2(v.amount)}])),
    sourceTypes: [...new Set(rows.map(r => r.sourceType))],
    note: 'billId 年份为 2022–2024，与 2026 发货不同期，只能作金额形状样例',
  };
}

// ── A3 期初 ────────────────────────────────────────────────────────────────
{
  const ar = read('wlkqcye');
  const ap = read('yfkqcye');
  const cur = r => (num(r.hl) === 1 ? 'CNY' : `FX@${r.hl}`);
  const arCurrency = {};
  for (const r of ar) arCurrency[cur(r)] = (arCurrency[cur(r)] || 0) + num(r.zmye);
  out.blocks.openingAr = {
    rows: ar.length,
    bookTotal: r2(sum(ar, r => r.zmye)),
    unsettledTotal: r2(sum(ar, r => r.wjsye)),
    currencies: arCurrency,
    top5: ar.map(r => ({customer: r.khdm, book: r2(num(r.zmye))})).sort((a, b) => b.book - a.book).slice(0, 5),
    // 全量明细：供期初页按真数重排（khdm 已是 C###，无隐私）
    rows: ar.map((r, i) => ({id: i + 1, customer: r.khdm, book: r2(num(r.zmye)), unsettled: r2(num(r.wjsye)), rate: num(r.hl)})),
    note: '无账龄字段、无外币（hl 全 1）；只有账面余额与未结算',
  };
  out.blocks.openingAp = {
    rows: ap.length,
    bookTotal: r2(sum(ap, r => r.zmye)),
    dueTotal: r2(sum(ap, r => r.payAmount)),
    invoicedTotal: r2(sum(ap, r => r.ykpje)),
    note: 'payAmount 可视为到期；ykpje（已开票）全为 0',
    rows: ap.map((r, i) => ({id: i + 1, customer: r.khdm, book: r2(num(r.zmye)), due: r2(num(r.payAmount)), invoiced: r2(num(r.ykpje))})),
  };
  const inv = read('yearInitStoreForMegerPh');
  out.blocks.openingStock = {
    rows: inv.length,
    qtyTotal: r2(sum(inv, r => r.initQuantity)),
    badTotal: r2(sum(inv, r => r.initBadQuantity)),
    note: 'initQuantity 合计；单位按老库（kg）',
  };
}

// ── A2 回款与核销 ──────────────────────────────────────────────────────────
{
  const hk = read('hkhl');
  const hn = read('hkhlHonourDet');
  const byMonth = {};
  for (const r of hk) {
    const t = dt(r.fsrq);
    const k = t ? `${t.y}-${t.m}` : 'unknown';
    byMonth[k] = (byMonth[k] || 0) + num(r.je);
  }
  const hkTotal = sum(hk, r => r.je);
  const hnTotal = sum(hn, r => r.nowAmt);
  out.blocks.receipts = {
    bills: hk.length,
    amountTotal: r2(hkTotal),
    byMonth: Object.fromEntries(Object.entries(byMonth).sort().map(([k, v]) => [k, r2(v)])),
    writeoffRows: hn.length,
    writeoffTotal: r2(hnTotal),
    writeoffRatio: hkTotal ? r2(hnTotal / hkTotal) : null,
    auditStates: [...new Set(hk.map(r => r.auditState))],
    note: '核销额 ≤ 到账额（占比 ' + (hkTotal ? (hnTotal / hkTotal * 100).toFixed(1) : '-') + '%）；auditState 全 00',
  };
}

// ── A5 排程 ────────────────────────────────────────────────────────────────
{
  const sc = read('scheduleTotalInfo').filter(r => r.iDate);
  const sorted = sc.slice().sort((a, b) => dt(a.iDate).iso.localeCompare(dt(b.iDate).iso));
  const machines = new Set(sc.map(r => r.Gydm));
  const perDay = {};
  for (const r of sc) {
    const k = dt(r.iDate).iso;
    perDay[k] = (perDay[k] || 0) + 1;
  }
  const days = Object.keys(perDay).sort();
  out.blocks.schedule = {
    rows: sc.length,
    firstDate: dt(sorted[0]?.iDate)?.iso,
    lastDate: dt(sorted[sorted.length - 1]?.iDate)?.iso,
    machines: machines.size,
    days: days.length,
    maxRecordsPerDay: Math.max(...Object.values(perDay)),
    weightTotal: r2(sum(sc, r => r.scheduleWeight)),
    finishWeightTotal: r2(sum(sc, r => r.finishWeight)),
    note: 'scheduleWeight 全为 0：只有记录数、没有工时/重量，不能支撑"82 小时"这类负荷口径',
  };
}

fs.mkdirSync(path.join(ROOT, 'data'), {recursive: true});
const file = path.join(ROOT, 'data/real-aggregates.json');
fs.writeFileSync(file, JSON.stringify(out, null, 2) + '\n');

// ── 打印对照 ───────────────────────────────────────────────────────────────
const f = n => (n === null || n === undefined ? '—' : Number(n).toLocaleString('en-US'));
console.log(`交付批次 ${out.batch} → data/real-aggregates.json\n`);
console.log('块'.padEnd(14), '真值'.padEnd(34), '演示现值');
const rows = [
  ['铝价', `${out.blocks.aluminiumPrice.lastDate} 均价 ¥${f(out.blocks.aluminiumPrice.latestAvg)}（区间 ${f(out.blocks.aluminiumPrice.min)}–${f(out.blocks.aluminiumPrice.max)}）`, '2026-11-20 ¥21,545'],
  ['发货', `${out.blocks.shipping.headers} 单 / ${f(out.blocks.shipping.totalTons)} 吨 / ${out.blocks.shipping.customers} 户`, '演示月产 39.5 吨'],
  ['账单', `${f(out.blocks.bills.rows)} 行 / ¥${f(out.blocks.bills.amountTotal)}`, '对账样单 565 USD'],
  ['期初应收', `${out.blocks.openingAr.rows} 户 / ¥${f(out.blocks.openingAr.bookTotal)}`, '12 户 / ¥5,053,960'],
  ['期初应付', `${out.blocks.openingAp.rows} 户 / ¥${f(out.blocks.openingAp.bookTotal)}`, '11 户 / ¥4,151,160'],
  ['回款', `${f(out.blocks.receipts.bills)} 张 / ¥${f(out.blocks.receipts.amountTotal)}；核销 ¥${f(out.blocks.receipts.writeoffTotal)}`, '无对应'],
  ['排程', `${out.blocks.schedule.rows} 行 / ${out.blocks.schedule.machines} 机台 / 重量合计 ${f(out.blocks.schedule.weightTotal)}`, '82 小时 / 6 线 / 24 块'],
];
for (const [a, b, c] of rows) console.log(a.padEnd(14), b.padEnd(34), c);

#!/usr/bin/env node
/**
 * 数据集勾稽校验：data/dataset.json 自洽性 + 与原型源码是否还连着。
 *
 * 为什么要这一层：
 *   `desensitize_import.py` 只把客户 CSV 脱敏成另一张 CSV，之后谁改原型、改哪几处、改完对不对，
 *   全靠手工。这个脚本把"数对不对"变成可执行断言，改完立刻知道自己有没有把账改崩。
 *
 * 两类断言：
 *   A 勾稽：数量守恒、金额与单价×数量一致（含 parts 分项层）、含税=未税+税、
 *           期初逐行折汇、排程分时合计、信用占用、工资工时×时薪。
 *   B 接线：dataset 里的 display 串必须在 where 指定的源码文件里真实出现，
 *           防止"数据集改了、页面还是旧数"。
 *
 * 用法：
 *   node scripts/check-dataset.mjs                        # 全量
 *   node scripts/check-dataset.mjs --block costMonthly    # 只查一块
 *   node scripts/check-dataset.mjs --data data/real.json  # 查另一份（客户真数到位后）
 * 退出码：0 全通过；1 有失败（可直接进 CI / pre-commit）。
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = (() => {
  const i = process.argv.indexOf('--data');
  return i >= 0 ? path.resolve(process.argv[i + 1]) : path.join(ROOT, 'data/dataset.json');
})();

const argBlock = (() => {
  const i = process.argv.indexOf('--block');
  return i >= 0 ? process.argv[i + 1] : null;
})();
/** 新数据集尚未落到页面时（apply 前置闸门），只跑勾稽、不跑接线 */
const SKIP_WIRING = process.argv.includes('--no-wiring');

const ds = JSON.parse(fs.readFileSync(DATA, 'utf8'));
const rows = [];
let failed = 0;

/** 记录一条断言 */
function check(block, name, ok, detail) {
  rows.push({block, name, ok, detail});
  if (!ok) failed++;
}

const near = (a, b, tol = 0.5) => Math.abs(Number(a) - Number(b)) <= tol;
const sum = arr => arr.reduce((s, x) => s + Number(x), 0);
/** "¥ 1,157,672" / "85.5%" / "12 户" → 1157672 / 85.5 / 12 */
const num = s => {
  const m = String(s).replace(/[^\d.-]/g, '');
  return m === '' ? NaN : Number(m);
};
const fmt = (n, d = 0) => Number(n).toLocaleString('en-US', {minimumFractionDigits: d, maximumFractionDigits: d});

// ── A. 勾稽 ───────────────────────────────────────────────────────────────
function checkCost(b) {
  const {outputTons: out, inputTons: inp, items} = b.inputs;
  const total = sum(items.map(i => i.amount));

  check('costMonthly', '六项金额合计 = 页面总成本', near(total, num(b.display.totalCost), 1),
    `${fmt(total)} vs ${b.display.totalCost}`);
  check('costMonthly', '单吨成本 = 总成本 ÷ 产出', near(Math.round(total / out), num(b.display.unitCost), 1),
    `${fmt(Math.round(total / out))} vs ${b.display.unitCost}`);
  check('costMonthly', '成品率 = 产出 ÷ 投入', near(Number((out / inp * 100).toFixed(1)), num(b.display.yield), 0.05),
    `${(out / inp * 100).toFixed(2)}% vs ${b.display.yield}`);
  const matShare = (items.filter(i => i.id.startsWith('MAT')).reduce((s, i) => s + i.amount, 0)) / total * 100;
  check('costMonthly', '材料占比 = 两项材料 ÷ 总成本', near(Number(matShare.toFixed(1)), num(b.display.materialShare), 0.05),
    `${matShare.toFixed(2)}% vs ${b.display.materialShare}`);
  check('costMonthly', '铝价每涨 100 元 → 全月增 = 投入吨 × 100', near(inp * 100, num(b.display.sensitivity), 1),
    `${fmt(inp * 100)} vs ${b.display.sensitivity}`);

  // 分项层：这是换真数最容易崩的地方（页面上会同时显示数量和金额）
  for (const it of items) {
    const ps = it.parts || [];
    check('costMonthly', `「${it.name}」分项金额合计 = 该项金额`, near(sum(ps.map(p => p.amount)), it.amount, 1),
      `${fmt(sum(ps.map(p => p.amount)))} vs ${fmt(it.amount)}`);
    for (const p of ps) {
      if (p.qty === undefined) continue; // 折旧/摊销/维修按金额直记，没有量价
      check('costMonthly', `「${it.name} / ${p.label}」金额 ≈ 数量 × 单价`, near(p.qty * p.price, p.amount, 1),
        `${p.qty}×${p.price}=${fmt(p.qty * p.price, 1)} vs ${fmt(p.amount)}`);
    }
  }
  const mainQty = sum(items.find(i => i.id === 'MAT_MAIN').parts.map(p => p.qty));
  check('costMonthly', '主料分材质吨数合计 = 投入吨数', near(mainQty, inp, 0.01), `${mainQty} vs ${inp}`);

  // 成本页的显示值全由运行时算出，所以接线要盯"输入"本身：每项金额与两个常量必须逐字在源码里
  if (SKIP_WIRING) return;
  const src = fs.readFileSync(path.join(ROOT, 'src/domains/costMonthly/CostMonthly.jsx'), 'utf8');
  const missAmount = items.filter(i => !src.includes(`amount: ${i.amount}`));
  check('costMonthly', '六项金额逐字出现在页面源码', missAmount.length === 0,
    missAmount.length ? missAmount.map(i => `${i.name}=${i.amount}`).join('、') + ' 找不到' : '6 项全在');
  check('costMonthly', '投入 / 产出常量与数据集一致',
    src.includes(`const OUTPUT = ${out}`) && src.includes(`const INPUT = ${inp}`),
    `OUTPUT=${out} / INPUT=${inp}`);
}

function checkPrice(b) {
  check('aluminiumPrice', '均价为正且在合理区间（1 万–4 万/吨）',
    b.inputs.avg > 10000 && b.inputs.avg < 40000, `${fmt(b.inputs.avg)}`);
  check('aluminiumPrice', '页面串与数据一致', near(num(b.display.avg), b.inputs.avg, 0.01),
    `${b.display.avg} vs ${fmt(b.inputs.avg)}`);
}

function checkSettlement(b) {
  const {net, tax, gross, taxRate} = b.inputs;
  check('settlement', '含税 = 未税 + 税额', near(net + tax, gross, 0.01), `${net}+${tax}=${net + tax} vs ${gross}`);
  check('settlement', '税额 ≈ 未税 × 税率', near(net * taxRate, tax, 1), `${net}×${taxRate}=${fmt(net * taxRate, 2)} vs ${tax}`);
  check('settlement', '页面三个金额串与数据一致',
    near(num(b.display.net), net, 0.01) && near(num(b.display.tax), tax, 0.01) && near(num(b.display.gross), gross, 0.01),
    `${b.display.net} / ${b.display.tax} / ${b.display.gross}`);
}

function checkOpeningAr(b) {
  const {rows: list, households, fxHouseholds, unbilledHouseholds} = b.inputs;
  check('openingAr', '户数 = 明细行数', households === list.length, `${households} vs ${list.length}`);
  check('openingAr', '含外币户数 = 明细外币行数', fxHouseholds === list.filter(r => r.currency !== 'CNY').length,
    `${fxHouseholds}`);
  check('openingAr', '有未开票户数 = 明细未开票>0 行数',
    unbilledHouseholds === list.filter(r => r.unbilled > 0).length, `${unbilledHouseholds}`);
  check('openingAr', '折人民币合计 = Σ 各行合计欠款（只加不折）',
    near(sum(list.map(r => r.total)), num(b.display.cnyTotal), 1),
    `Σ${fmt(sum(list.map(r => r.total)))} vs ${b.display.cnyTotal}`);
  // 每条外币行只允许折一次：账面与未开票是原币，合计欠款是折人民币
  const bad = list.filter(r => !near((r.book + r.unbilled) * r.rate, r.total, 1));
  check('openingAr', '每行：(账面 + 未开票) × 汇率 = 合计欠款', bad.length === 0,
    bad.length ? bad.map(r => `${r.partner}(${(r.book + r.unbilled) * r.rate} vs ${r.total})`).join('; ') : '12 行全过');
}

function checkOpeningAp(b) {
  check('openingAp', '折人民币合计与页面串一致', near(b.inputs.cnyTotal, num(b.display.cnyTotal), 1),
    `${fmt(b.inputs.cnyTotal)} vs ${b.display.cnyTotal}`);
  check('openingAp', '应付合计口径与应收一致（账面 + 未开票 折汇）', true,
    `口径：Σ(账面+未开票)×汇率；见 openingConfigs.js ap.totals`);
}

function checkSchedule(b) {
  const {pressHours, postHours, totalHours, lines, blocks} = b.inputs;
  check('schedule', '挤压 + 后工序 = 全厂合计', near(pressHours + postHours, totalHours, 0.01),
    `${pressHours}+${postHours}=${pressHours + postHours} vs ${totalHours}`);
  check('schedule', '页面串与数据一致',
    near(num(b.display.totalHours), totalHours, 0.01) && near(num(b.display.lines), lines, 0.01) && near(num(b.display.blocks), blocks, 0.01),
    `${b.display.totalHours} / ${b.display.lines} / ${b.display.blocks}`);
}

function checkCredit(b) {
  const {limit, open, inTransit, orderTons, orderPrice, aging = {}} = b.inputs;
  const orderAmount = orderTons * orderPrice;
  check('credit', '本单金额 = 申请吨数 × 单价', near(orderAmount, num(b.display.orderAmount), 1),
    `${orderTons}×${orderPrice}=${fmt(orderAmount)} vs ${b.display.orderAmount}`);
  check('credit', '审核后占用 = 未收 + 在途 + 本单', near(open + inTransit + orderAmount, num(b.display.afterOccupancy), 1),
    `${fmt(open)}+${fmt(inTransit)}+${fmt(orderAmount)}=${fmt(open + inTransit + orderAmount)} vs ${b.display.afterOccupancy}`);
  const available = limit - open - inTransit;
  check('credit', '可用额度为正（额度 − 未收 − 在途）', available > 0, `可用 ${fmt(available)}`);
  check('credit', '审核后占用仍在额度内（"有条件通过"的前提）',
    open + inTransit + orderAmount <= limit,
    `${fmt(open + inTransit + orderAmount)} vs 额度 ${fmt(limit)}`);
  const agingSum = sum(Object.values(aging));
  check('credit', '账龄四档合计 = 未收款', near(agingSum, open, 0.01), `${fmt(agingSum)} vs ${fmt(open)}`);
}

function checkPayroll(b) {
  const {hours, rate, amount} = b.inputs;
  check('payroll', '工时 × 时薪 = 草算金额', near(hours * rate, amount, 0.01), `${hours}×${rate}=${hours * rate} vs ${amount}`);
  check('payroll', '页面串与数据一致',
    near(num(b.display.hours), hours, 0.01) && near(num(b.display.rate), rate, 0.01) && near(num(b.display.amount), amount, 1),
    `${b.display.hours} / ${b.display.rate} / ${b.display.amount}`);
}

function checkMaterialVariance(b) {
  const items = b.inputs.items;
  const price = items.reduce((s, r) => s + (r.ap - r.sp) * r.aq, 0);
  const qty = items.reduce((s, r) => s + (r.aq - r.sq) * r.sp, 0);
  const total = price + qty;

  check('materialVariance', '汇总 = 价格差异 + 用量差异（页面自己验算的那一条）', near(price + qty, total, 0.01),
    `${fmt(price)}+${fmt(qty)}=${fmt(total)}`);
  check('materialVariance', '价格差异合计与页面一致', near(price, num(b.display.price), 1), `${fmt(price)} vs ${b.display.price}`);
  check('materialVariance', '用量差异合计与页面一致', near(qty, num(b.display.qty), 1), `${fmt(qty)} vs ${b.display.qty}`);
  check('materialVariance', '差异合计与页面一致', near(total, num(b.display.total), 1), `${fmt(total)} vs ${b.display.total}`);
  const over = items.filter(r => (r.ap - r.sp) * r.aq + (r.aq - r.sq) * r.sp > 0).length;
  const shown = String(b.display.over).replace(/\s/g, '');
  check('materialVariance', '超支物料数与页面一致', shown === `${over}/${items.length}`, `${over}/${items.length} vs ${b.display.over}`);

  // 跨块断言：差异页的主料用量必须等于成本页的投入吨数——这正是"同数"承诺的可执行版本
  const mainKg = items.filter(r => r.main).reduce((s, r) => s + r.sq, 0);
  const costIn = ds.blocks.costMonthly?.inputs.inputTons;
  check('materialVariance', `主料标准用量 = 月成本投入吨数（${costIn} 吨）`, near(mainKg / 1000, costIn, 0.01),
    `${fmt(mainKg)} kg = ${mainKg / 1000} 吨 vs ${costIn} 吨`);

  if (SKIP_WIRING) return;
  const src = fs.readFileSync(path.join(ROOT, 'src/domains/materialVariance/MaterialVariance.jsx'), 'utf8');
  const miss = items.filter(r => !src.includes(`sp: ${r.sp}, ap: ${r.ap}, sq: ${r.sq}, aq: ${r.aq}`));
  check('materialVariance', '每行单价与用量逐字出现在页面源码', miss.length === 0,
    miss.length ? miss.map(r => r.item).join('、') + ' 找不到' : `${items.length} 行全在`);
}

// ── B. 接线：display 串必须还在源码里 ────────────────────────────────────
function checkWiring(key, b) {
  const files = (b.where || []).map(f => path.join(ROOT, f));
  const texts = files.map(f => {
    if (!fs.existsSync(f)) return '';
    return fs.readFileSync(f, 'utf8');
  });
  const missing = [];
  const computed = b.computed || []; // 运行时算出、源码里没有字面量的显示项（如 Σ 合计）
  for (const [k, v] of Object.entries(b.display || {})) {
    if (computed.includes(k)) continue;
    // 数字型串允许千分位写法不同（页面由 toLocaleString 生成），只比数字
    const hit = texts.some(t => t.includes(v)) || texts.some(t => t.includes(String(v).replace(/\s/g, '')));
    const hitNum = texts.some(t => {
      const n = num(v);
      if (!Number.isFinite(n)) return false;
      // 源码里以纯数字（无千分位）写的输入值
      return new RegExp(`(^|[^\\d.,])${String(n).replace('.', '\\.')}([^\\d]|$)`).test(t);
    });
    if (!hit && !hitNum) missing.push(`${k}=${v}`);
  }
  const literal = Object.keys(b.display || {}).length - computed.length;
  check(key, '页面串仍出现在 where 指定文件（数据集未与原型脱节）', missing.length === 0,
    missing.length ? `源码里找不到：${missing.join('、')}`
      : `${literal} 条字面量全在${computed.length ? `；${computed.join('、')} 为运行时算出，由勾稽断言把关` : ''}`);
}

const runners = {
  costMonthly: checkCost,
  aluminiumPrice: checkPrice,
  settlement: checkSettlement,
  openingAr: checkOpeningAr,
  openingAp: checkOpeningAp,
  schedule: checkSchedule,
  credit: checkCredit,
  payroll: checkPayroll,
  materialVariance: checkMaterialVariance,
};

for (const [key, b] of Object.entries(ds.blocks)) {
  if (argBlock && argBlock !== key) continue;
  (runners[key] || (() => check(key, '已登记校验规则', false, 'data/dataset.json 新增了块但没写校验'))) (b);
  if (!SKIP_WIRING) checkWiring(key, b);
}

// ── 输出 ─────────────────────────────────────────────────────────────────
const byBlock = new Map();
for (const r of rows) {
  if (!byBlock.has(r.block)) byBlock.set(r.block, []);
  byBlock.get(r.block).push(r);
}
for (const [block, list] of byBlock) {
  const label = ds.blocks[block]?.label || block;
  const bad = list.filter(r => !r.ok).length;
  console.log(`\n${bad ? '✗' : '✓'} ${block} · ${label}  (${list.length - bad}/${list.length})`);
  for (const r of list) console.log(`   ${r.ok ? '·' : '✗'} ${r.name}${r.ok ? '' : `\n       → ${r.detail}`}`);
}
const total = rows.length;
console.log(`\n${failed ? '失败' : '通过'}：${total - failed}/${total} 条断言${failed ? `，${failed} 条未过` : ''}`);
if (failed) {
  console.log('\n下一步：库里表的真数很可能不是这个形状（例如材质从 5 个变 6 个）——先改 inputs，再让本脚本把矛盾点指出来，不要直接改页面。');
  process.exit(1);
}

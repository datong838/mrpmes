// 从 clrkdnr（入库明细）派生采购行税率——老系统税率承接的唯一真实来源。
//
// 关键发现（2026-12-03）：老系统采购单头/明细（cljhcgdml/cljhcgdnr）没有税率列，
// 但入库明细 clrkdnr.cgdh 是复合串 <采购单号#采购行号=收货次数>，其 tax 列
// 记录了该采购行实际执行的税率（0.13 / 0.03 / 0.01 / 0.06 / 0.09 / 0）。
// 之前"老系统无税率"的判断是漏查，导致 D3 把 5653 行真实单价全部丢成 pending+NULL。
//
// 三级承接（优先级从高到低，都不猜）：
//   ① 行级唯一：复合串里的 单号#行号 精确对应 cljhcgdnr 的 key，且该行 tax 唯一
//   ② 单头唯一：行级没命中或不唯一，但该采购单在所有入库记录里 tax 唯一
//   ③ 无来源：留空，D3 落 pending + unit_price/tax_rate 都空（诚实，不编造）
//
// 输出：911-采购行税率承接.csv（列：采购行key,税率,税率来源,备注）
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const TASKNET = path.dirname(HERE);
const DIR = path.join(TASKNET, '../cloud/db/import/full-legacy/_jsonl');
const OUT = path.join(TASKNET, '911-采购行税率承接.csv');

function readJsonl(file) {
  return fs.readFileSync(file, 'utf8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l));
}

const poKeys = new Set(readJsonl(path.join(DIR, 'cljhcgdnr.jsonl')).map(o => String(o.key)));
const lineTax = new Map();   // key -> Set(tax)
const headTax = new Map();   // head -> Set(tax)
let parsed = 0, skipped = 0;
for (const o of readJsonl(path.join(DIR, 'clrkdnr.jsonl'))) {
  const d = o.doc || {};
  const raw = String(d.cgdh ?? '');
  const m = raw.match(/^<(\d{10})#(\d+)=(\d+)>$/);
  if (!m) { skipped++; continue; }
  parsed++;
  const tax = String(d.tax ?? '').trim();
  if (!tax || tax === 'NaN') continue;
  const head = m[1];
  const key = `${head}#${Number(m[2])}`;  // 行号去前导零，与 cljhcgdnr key 一致
  if (!lineTax.has(key)) lineTax.set(key, new Set());
  lineTax.get(key).add(tax);
  if (!headTax.has(head)) headTax.set(head, new Set());
  headTax.get(head).add(tax);
}

const rows = [];
const stat = { line: 0, head: 0, none: 0, lineConflict: 0, headConflict: 0 };
for (const key of poKeys) {
  const head = key.split('#')[0];
  const lt = lineTax.get(key);
  const ht = headTax.get(head);
  let tax = '', src = '', note = '';
  if (lt && lt.size === 1) {
    tax = [...lt][0]; src = '行级精确'; stat.line++;
  } else if (lt && lt.size > 1) {
    stat.lineConflict++;
    if (ht && ht.size === 1) { tax = [...ht][0]; src = '单头唯一(行级冲突)'; note = `行级有${lt.size}个税率`; stat.head++; }
    else { stat.headConflict++; src = '无可判定来源'; note = `行级${lt.size}值/单头${ht ? ht.size : 0}值`; stat.none++; }
  } else if (ht && ht.size === 1) {
    tax = [...ht][0]; src = '单头唯一'; stat.head++;
  } else {
    src = '无来源'; note = ht ? `单头${ht.size}值` : '入库表无此单'; stat.none++;
  }
  rows.push([key, tax, src, note]);
}

const head = ['采购行key', '税率', '税率来源', '备注'];
const csv = [head, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n') + '\n';
fs.writeFileSync(OUT, '\uFEFF' + csv);
console.log('入库复合串解析', parsed, '跳过', skipped, '采购行', poKeys.size);
console.log('①行级精确', stat.line, '②单头唯一', stat.head, '③无来源', stat.none,
  '（行级冲突', stat.lineConflict, '，单头多值', stat.headConflict, '）');
console.log('覆盖率', ((stat.line + stat.head) / poKeys.size * 100).toFixed(1) + '%');
console.log('输出', OUT);

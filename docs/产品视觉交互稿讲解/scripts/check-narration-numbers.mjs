#!/usr/bin/env node
/**
 * 口播数字检测：讲稿的"口播"里不许念业务数字。
 *
 * 规则（2026-11-21 定，见 01 讲法总纲末节）：
 *   - 口播讲**语义与字段名**（"看『投入 / 产出』这两格""这一栏叫折人民币合计"）；
 *   - **金额 / 单价 / 汇率 / 百分比 / 户数笔数 一律不念**——念金额像读财报，也把虚构数说成业绩；
 *   - **单笔的量可以说**（12 吨、300 支、还剩 106 天），因为故事靠它，但同句不要再报金额；
 *   - 数字允许出现在：**操作 / 定位**（指给人看）、依据表、内部核对清单（不进画面）。
 *
 * 用法：
 *   node scripts/check-narration-numbers.mjs                # 只报必须改的（金额/百分比/计数）
 *   node scripts/check-narration-numbers.mjs --all          # 连"情节量"一起列（复核用）
 *   node scripts/check-narration-numbers.mjs --file=B5-,A3- # 只看某几集（改完一集核一集）
 *   node scripts/check-narration-numbers.mjs --full         # 不打折，列出每一条
 *   node scripts/check-narration-numbers.mjs --strict       # 有必须改的即退出码 1（封版前跑）
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const STRICT = process.argv.includes('--strict');
const SHOW_ALL = process.argv.includes('--all');
const FULL = process.argv.includes('--full');
// --file=<子串> 只看某几集/某几个文件
const FILE_FILTERS = process.argv
  .filter((a) => a.startsWith('--file='))
  .flatMap((a) => a.slice('--file='.length).split(',')).filter(Boolean);

const dirs = ['A-高层总览', 'B-业务主链路', 'C-岗位实操', 'D-域与页面', 'E-通用机制与AI'];

// 一次抓全：金额（¥/$/千分位/万）、百分比、计数（户/张/笔/人）、情节量（吨/kg/件/支/卷/手/天/小时）
const NUM = /(?:[¥$￥]\s*\d[\d,]*(?:\.\d+)?)|(?:\d{1,3}(?:,\d{3})+(?:\.\d+)?)|(?:\d+(?:\.\d+)?\s*万)|(?:\d+(?:\.\d+)?\s*(?:%|％))|(?:\d+(?:\.\d+)?\s*(?:户|张|笔|人))|(?:\d+(?:\.\d+)?\s*(?:吨|kg|公斤|件|支|卷|挂|手|天|小时|分钟))/;
// 允许保留的：日期、时间码、集号、编号（XS/DEL/SC/SH/JS-）、页码、第 N 条
const ALLOW = [
  /\d{4}-\d{2}-\d{2}/g,          // 日期
  /\d+:\d{2}/g,                  // 时间码
  /[A-Z]{2,4}-\d{4}-\d{3,4}/g,   // 单据号
  /第\s*\d+\s*[条步格行]/g,       // 第 N 条/步
  /[一二三四五六七八九十]+/g,     // 中文数字
];

// 分类：金额 / 百分比 = 必须改；户数（汇总计数）= 必须改；
// 单笔的量（吨/kg/件/支/米/mm/立方米/模次/天/小时/张/笔/人）= 情节量，可说
function classify(num, suffix) {
  if (/%|％/.test(num)) return 'pct';
  if (/[¥$￥]/.test(num)) return 'money';
  // 数字后面紧跟物理单位 / 单笔张笔人 → 情节量（"6,000 mm 长度""4,200 立方米""8 万模次"）
  if (/^\s*(立方米|立方|平方米|米|mm|毫米|模次|吨|公斤|kg|件|支|卷|张|笔|人|天|小时|分钟|次)/.test(suffix)) return 'qty';
  if (/万/.test(num)) return 'money';
  if (/户/.test(num)) return 'count';          // 户数是汇总口径，不念
  if (/,/.test(num)) return 'money';           // 千分位默认是金额
  return 'qty';
}

const hits = [];
for (const d of dirs) {
  const dir = path.join(ROOT, d);
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.md')) continue;
    if (FILE_FILTERS.length && !FILE_FILTERS.some((s) => `${d}/${f}`.includes(s))) continue;
    const p = path.join(dir, f);
    const raw = fs.readFileSync(p, 'utf8');
    // 素材单/清单类文档没有镜头、没有口播（里面的 > 是规则说明，不是念稿）
    if (!/^## 镜头 /m.test(raw)) continue;
    const lines = raw.split('\n');
    lines.forEach((line, i) => {
      if (!line.trim().startsWith('>')) return;            // 只看口播（引用块）
      // 状态横幅、依据行、录制提示/备查页都不算口播——它们是给剪辑和演示看的操作说明，
      // 里面出现"¥900""2,690"是为了指到屏幕上的那一格，不是要念出来。
      if (/\*\*操作\*\*|\*\*定位\*\*|^>\s*依据[:：]|^>\s*来源[:：]|^>\s*(✅|⚠️|📌)|^>\s*\*\*录制提示\*\*|^>\s*\*\*备查/.test(line)) return;
      let probe = line;
      for (const re of ALLOW) probe = probe.replace(re, '§');
      // 整行扫全：一行里既有"1.02 吨"又有"2,790 元"时，必须改的那个不能被前者遮住
      const found = [];
      for (const m of probe.matchAll(new RegExp(NUM.source, 'g'))) {
        const suffix = probe.slice(m.index + m[0].length, m.index + m[0].length + 6);
        found.push({num: m[0].trim(), kind: classify(m[0], suffix)});
      }
      if (!found.length) return;
      const bad = found.filter((x) => x.kind !== 'qty');
      const pick = bad.length ? bad : found.slice(0, 1);
      for (const x of pick) {
        hits.push({file: `${d}/${f}`, line: i + 1, num: x.num, kind: x.kind, text: line.replace(/^>\s*/, '').slice(0, 110)});
      }
    });
  }
}

const must = hits.filter((h) => h.kind !== 'qty');
const shown = SHOW_ALL ? hits : must;

const byFile = new Map();
for (const h of shown) {
  if (!byFile.has(h.file)) byFile.set(h.file, []);
  byFile.get(h.file).push(h);
}
console.log(`必须改（金额/百分比/计数）：${must.length} 处，涉及 ${new Set(must.map((h) => h.file)).size} 个文件`);
if (SHOW_ALL) console.log(`另有情节量（可说）：${hits.length - must.length} 处\n`);
else console.log('');
for (const [f, list] of [...byFile].sort((a, b) => b[1].length - a[1].length)) {
  console.log(`${String(list.length).padStart(3)}  ${f}`);
  for (const h of list.slice(0, FULL ? list.length : 2)) console.log(`      L${h.line} [${h.kind}:${h.num}] ${h.text}`);
}
if (FULL && FILE_FILTERS.length === 0) {
  console.log('\n（--full 未加 --file 时会很长，建议配 --file=B5- 一集一集看）');
}
console.log('\n改法：金额改成「看合计那一格」；百分比改成「看占比那一栏」；户数改成「客户户数这一栏」。指得到格子，就不必念数。');
if (STRICT && must.length) process.exit(1);

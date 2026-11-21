#!/usr/bin/env node
/**
 * 替换影响面扫描：把 dataset.json 里每个数值在源码中出现的**所有位置**列出来。
 *
 * 为什么需要：
 *   直接 `grep 565` 会命中 44 个文件——里面绝大多数是巧合（版本号、像素、其它金额）。
 *   换真数时如果按字符串全局替换，会把无关代码一起改坏。
 *   本脚本按"数据集 → 数值 → 出现位置 + 上下文"输出清单，供人工确认哪些是业务数字。
 *
 * 输出：
 *   data/dataset-spread.csv   每行一处出现（block, key, needle, file, line, col, context）
 *   终端按 needle 汇总：出现次数、涉及文件数、是否高噪声（>20 次不建议自动替换）
 *
 * 用法：
 *   node scripts/dataset-spread.mjs
 *   node scripts/dataset-spread.mjs --block credit
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ds = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/dataset.json'), 'utf8'));
const argBlock = (() => {
  const i = process.argv.indexOf('--block');
  return i >= 0 ? process.argv[i + 1] : null;
})();

const SCAN_EXT = new Set(['.jsx', '.js', '.mjs', '.json', '.css']);
const SKIP_DIR = new Set(['node_modules', 'dist', '.git', 'data']);

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, {withFileTypes: true})) {
    if (e.isDirectory()) {
      if (SKIP_DIR.has(e.name)) continue;
      walk(path.join(dir, e.name), out);
    } else if (SCAN_EXT.has(path.extname(e.name))) {
      out.push(path.join(dir, e.name));
    }
  }
  return out;
}

const files = walk(path.join(ROOT, 'src'));
const cache = new Map();
for (const f of files) cache.set(f, fs.readFileSync(f, 'utf8').split('\n'));

/** 收集 needle：够长/带小数的数才值得追（避免 3、5 这种人人都有） */
const needles = new Map(); // needle -> [{block, key}]
function addNeedle(v, block, key) {
  if (typeof v !== 'number' || !Number.isFinite(v)) return;
  const isInteresting = Math.abs(v) >= 100 || String(v).includes('.');
  if (!isInteresting) return;
  const variants = new Set([String(v)]);
  if (Math.abs(v) >= 1000) variants.add(v.toLocaleString('en-US'));
  if (Number.isInteger(v) && Math.abs(v) >= 1000) variants.add(String(v));
  for (const n of variants) {
    if (!needles.has(n)) needles.set(n, []);
    const list = needles.get(n);
    if (!list.some(x => x.block === block && x.key === key)) list.push({block, key});
  }
}

function collect(obj, block, keyPath, depth = 0) {
  if (depth > 6 || obj === null) return;
  if (typeof obj === 'number') return addNeedle(obj, block, keyPath);
  if (Array.isArray(obj)) return obj.forEach((v, i) => collect(v, block, `${keyPath}[${i}]`, depth + 1));
  if (typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      if (k === 'display' || k === 'computed') continue;
      collect(v, block, keyPath ? `${keyPath}.${k}` : k, depth + 1);
    }
  }
}
for (const [block, b] of Object.entries(ds.blocks)) {
  if (argBlock && argBlock !== block) continue;
  collect(b.inputs, block, '');
  for (const v of Object.values(b.display || {})) {
    const m = String(v).match(/\d[\d,]*(\.\d+)?/);
    if (m) addNeedle(Number(m[0].replace(/,/g, '')), block, 'display');
  }
}

// 主战场：该块 where 指定的文件（真正要改的地方）；其余为溢出命中（只统计，不逐条列）
const primary = new Set();
for (const [block, b] of Object.entries(ds.blocks)) {
  if (argBlock && argBlock !== block) continue;
  for (const f of b.where || []) primary.add(path.join(ROOT, f));
}

const esc = s => `"${String(s).replace(/"/g, '""')}"`;
const rows = [];
const spill = new Map(); // needle -> 溢出命中数
for (const [needle, uses] of needles) {
  for (const f of cache.keys()) {
    const lines = cache.get(f);
    lines.forEach((line, i) => {
      let idx = line.indexOf(needle);
      while (idx >= 0) {
        // 数字边界：左边不能是数字/小数点/千分位逗号；右边不能紧跟数字，也不能是"逗号+数字"（千分位）
        const beforeStr = line.slice(Math.max(0, idx - 2), idx);
        const afterStr = line.slice(idx + needle.length, idx + needle.length + 2);
        const leftOk = !/[\d.,]$/.test(beforeStr);
        const rightOk = !/^\d/.test(afterStr) && !/^,\d/.test(afterStr);
        if (leftOk && rightOk) {
          if (!primary.has(f)) {
            spill.set(needle, (spill.get(needle) || 0) + uses.length);
          } else {
            const ctx = line.slice(Math.max(0, idx - 46), idx + needle.length + 46).replace(/\s+/g, ' ').trim();
            for (const u of uses) {
              rows.push({block: u.block, key: u.key, needle, file: path.relative(ROOT, f), line: i + 1, col: idx + 1, scope: 'primary', ctx});
            }
          }
        }
        idx = line.indexOf(needle, idx + needle.length);
      }
    });
  }
}

fs.mkdirSync(path.join(ROOT, 'data'), {recursive: true});
const csv = ['block,key,needle,file,line,col,scope,context',
  ...rows.map(r => [esc(r.block), esc(r.key), esc(r.needle), esc(r.file), r.line, r.col, r.scope, esc(r.ctx)].join(','))].join('\n');
fs.writeFileSync(path.join(ROOT, 'data/dataset-spread.csv'), csv + '\n');

const perNeedle = new Map();
for (const r of rows) {
  const k = r.needle;
  if (!perNeedle.has(k)) perNeedle.set(k, {count: 0, files: new Set(), blocks: new Set(), key: r.key});
  const o = perNeedle.get(k);
  o.count++; o.files.add(r.file); o.blocks.add(r.block);
}
console.log(`扫描 ${cache.size} 个文件 → 主战场命中 ${rows.length} 处写入 data/dataset-spread.csv\n`);
console.log('needle'.padEnd(14), '主战场'.padEnd(8), '溢出'.padEnd(7), '判定');
for (const [n, o] of [...perNeedle].sort((a, b) => (spill.get(b[0]) || 0) - (spill.get(a[0]) || 0))) {
  const sp = spill.get(n) || 0;
  const tag = o.count === 1 ? '✓ 唯一定点，可安全替换' : o.count <= 4 ? '定点替换（同文件多处）' : '⚠ 同文件多处，需按上下文';
  console.log(String(n).padEnd(14), String(o.count).padEnd(8), String(sp).padEnd(7), tag);
}
const risky = [...perNeedle.values()].filter(o => o.count > 4).length;
console.log(`\n共 ${perNeedle.size} 个数值；${risky} 个在同文件出现 >4 次，必须按上下文定位（"${'溢出'}"列是库内其它地方的命中数，全局替换会改坏它们）。`);

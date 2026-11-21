#!/usr/bin/env node
// 跨集重复句检查：B（一条活）/ C（岗位）/ D（域）讲同一批页面，容易写成三份同样的话。
// 找出在两集以上逐字出现的口播句（长度 ≥ 20 字），列出重复次数与所在集。
// 用法：node scripts/check-duplicate.mjs [--min=20] [--show=20]
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIRS = ['A-高层总览', 'B-业务主链路', 'C-岗位实操', 'D-域与页面', 'E-通用机制与AI'];
const MIN = Number((process.argv.find((a) => a.startsWith('--min=')) || '--min=20').slice(6));
const SHOW = Number((process.argv.find((a) => a.startsWith('--show=')) || '--show=18').slice(7));

const norm = (s) => s
  .replace(/^>\s*/, '').replace(/[`*_]/g, '').replace(/【[^】]*】/g, '')
  .replace(/\s/g, '').trim();

const map = new Map();   // 句子 → Set(集)
let total = 0;

for (const d of DIRS) {
  const dir = path.join(ROOT, d);
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir).sort()) {
    if (!f.endsWith('.md')) continue;
    const ep = f.replace(/\.md$/, '');
    const lines = fs.readFileSync(path.join(dir, f), 'utf8').split('\n');
    for (const l of lines) {
      if (!l.trim().startsWith('>')) continue;
      if (/^\>\s*(\*\*操作\*\*|\*\*定位\*\*|依据[:：]|来源[:：]|录制提示|路由提示|数据自检|口径提示|✅|⚠️|📌)/.test(l)) continue;
      const txt = l.replace(/^>\s*/, '');
      for (const s of txt.split(/(?<=[。；！？])/)) {
        const n = norm(s);
        if (n.length < MIN) continue;
        total++;
        if (!map.has(n)) map.set(n, new Set());
        map.get(n).add(ep);
      }
    }
  }
}

const dup = [...map.entries()].filter(([, eps]) => eps.size > 1)
  .sort((a, b) => b[1].size - a[1].size || b[0].length - a[0].length);

console.log(`口播句 ${total} 条（≥${MIN} 字）· 跨集重复 ${dup.length} 条 · 重复句涉及 ${new Set(dup.flatMap(([, s]) => [...s])).size} 集`);
for (const [s, eps] of dup.slice(0, SHOW)) {
  console.log(`  ×${eps.size} ${s.slice(0, 44)}`);
  console.log(`      ${[...eps].join(' / ')}`);
}
if (dup.length > SHOW) console.log(`  …还有 ${dup.length - SHOW} 条`);
if (!dup.length) console.log('没有跨集重复句。');

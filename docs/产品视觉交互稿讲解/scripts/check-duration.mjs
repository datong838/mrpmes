#!/usr/bin/env node
// 口播时长核对：按中文口播约 220 字/分钟，检查每集口播字数是否超出该集时长容量。
// 用法：node scripts/check-duration.mjs [--rate=220] [--file=B5]
// 退出码：0 = 都在容量内；1 = 有集超容量（打印超出比例）
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIRS = ['A-高层总览', 'B-业务主链路', 'C-岗位实操', 'D-域与页面', 'E-通用机制与AI'];
const only = (process.argv.find((a) => a.startsWith('--file=')) || '').slice(7);
const filters = only ? only.split(',').map((s) => s.trim()).filter(Boolean) : [];
const RATE = Number((process.argv.find((a) => a.startsWith('--rate=')) || '--rate=220').slice(7));

const toSec = (t) => {
  const m = /^(\d+):(\d{2})$/.exec(t.trim());
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};
// 只数"会念出来的字"：去掉 markdown 标记、代码、括号注
const countChars = (line) =>
  line
    .replace(/^>\s*/, '')
    .replace(/【[^】]*】/g, '')
    .replace(/`[^`]*`/g, '')
    .replace(/[*_#>|]/g, '')
    .replace(/[（(][^）)]*[）)]/g, '')
    .replace(/[A-Z]{2,}-?\d[\w-]*/g, '')
    .replace(/\s/g, '').length;

const rows = [];
for (const d of DIRS) {
  const dir = path.join(ROOT, d);
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir).sort()) {
    if (!f.endsWith('.md')) continue;
    const ep = f.replace(/\.md$/, '');
    if (filters.length && !filters.some((x) => ep.startsWith(x))) continue;
    const lines = fs.readFileSync(path.join(dir, f), 'utf8').split('\n');
    let end = 0, chars = 0, shots = 0;
    for (const line of lines) {
      const h = /^## 镜头 .*?(\d+:\d{2})[–-](\d+:\d{2})/.exec(line);
      if (h) { end = Math.max(end, toSec(h[2]) || 0); shots++; continue; }
      if (line.trim().startsWith('>') && !/^\>\s*(\*\*操作\*\*|\*\*定位\*\*|依据[:：]|来源[:：]|\*\*?录制提示|\*\*?路由提示|数据自检|口径提示|✅|⚠️|📌)/.test(line)) {
        chars += countChars(line);
      }
    }
    if (!shots) continue;
    const cap = Math.round((end / 60) * RATE);
    rows.push({ep, shots, sec: end, chars, cap, ratio: chars / Math.max(cap, 1)});
  }
}

const bad = rows.filter((r) => r.ratio > 1.05).sort((a, b) => b.ratio - a.ratio);
const totChars = rows.reduce((a, r) => a + r.chars, 0);
const totSec = rows.reduce((a, r) => a + r.sec, 0);
console.log(`集数 ${rows.length} · 口播 ${totChars} 字 · 总时长 ${(totSec / 60).toFixed(1)} 分钟 · 平均语速 ${Math.round(totChars / (totSec / 60))} 字/分（按 ${RATE} 计容量）`);
for (const r of rows.slice().sort((a, b) => b.ratio - a.ratio).slice(0, 8)) {
  console.log(`  ${r.ratio > 1.05 ? '✗' : '·'} ${r.ep}：${r.chars} 字 / ${Math.floor(r.sec / 60)}:${String(r.sec % 60).padStart(2, '0')}（容量 ${r.cap}）→ ${(r.ratio * 100).toFixed(0)}%`);
}
if (bad.length) {
  console.log(`\n${bad.length} 集超容量（>105%）——录制时要么删句、要么把镜头时长改长。`);
  process.exit(1);
}
console.log('\n全部在容量内。');

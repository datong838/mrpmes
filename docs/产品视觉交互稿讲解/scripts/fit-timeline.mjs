#!/usr/bin/env node
// 把超出镜头时长的同步表时间按比例压缩回区间（只动越界的镜头）。
// 用法：node scripts/fit-timeline.mjs [--write] [--file=B5]
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIRS = ['A-高层总览', 'B-业务主链路', 'C-岗位实操', 'D-域与页面', 'E-通用机制与AI'];
const WRITE = process.argv.includes('--write');
const only = (process.argv.find((a) => a.startsWith('--file=')) || '').slice(7);
const filters = only ? only.split(',').map((s) => s.trim()).filter(Boolean) : [];
const TOL = 8;

const toSec = (t) => {
  const m = /^(\d+):(\d{2})$/.exec(t.trim());
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

let fixedShots = 0;

for (const d of DIRS) {
  const dir = path.join(ROOT, d);
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.md')) continue;
    const ep = f.replace(/\.md$/, '');
    if (filters.length && !filters.some((x) => ep.startsWith(x))) continue;
    const file = path.join(dir, f);
    let lines = fs.readFileSync(file, 'utf8').split('\n');

    // 分块：镜头标题 → 下个标题
    const heads = [];
    lines.forEach((l, i) => {
      const h = /^## 镜头 .*?(\d+:\d{2})[–-](\d+:\d{2})/.exec(l);
      if (h) heads.push({i, start: toSec(h[1]), end: toSec(h[2])});
    });

    let changed = false;
    for (let k = 0; k < heads.length; k++) {
      const from = heads[k].i, to = k + 1 < heads.length ? heads[k + 1].i : lines.length;
      const dur = heads[k].end - heads[k].start;
      if (!(dur > 0)) continue;
      const idx = [];
      for (let i = from; i < to; i++) if (/^\|\s*\d+:\d{2}\s*\|/.test(lines[i])) idx.push(i);
      if (!idx.length) continue;
      const times = idx.map((i) => toSec(/^\|\s*(\d+:\d{2})\s*\|/.exec(lines[i])[1]));
      const maxT = Math.max(...times);
      if (maxT <= dur - 5 + TOL) continue;      // 还装得下，不动
      const scale = (dur - 5) / maxT;
      idx.forEach((i, n) => {
        const t = Math.round((times[n] * scale) / 5) * 5;   // 取 5 秒整数倍
        lines[i] = lines[i].replace(/^\|\s*\d+:\d{2}\s*\|/, `| ${fmt(Math.max(0, Math.min(t, dur - 5)))} |`);
      });
      fixedShots++;
      changed = true;
    }
    if (changed && WRITE) fs.writeFileSync(file, lines.join('\n'));
    if (changed) console.log(`${WRITE ? '已改' : '待改'} ${ep}`);
  }
}

console.log(`\n${WRITE ? '已压缩' : '需压缩'} ${fixedShots} 个镜头的同步表时间。${WRITE ? '' : ' 加 --write 才会落盘。'}`);

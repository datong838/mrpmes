#!/usr/bin/env node
// 时间线核对：同步表用「镜头内相对时间」（0:00 = 本镜开头），须单调递增且不超本镜时长。
// 绝对时间 = 镜头标题起点 + 表内时间；剪片前按此换算。
// 用法：node scripts/check-timeline.mjs [--file=D04] [--tol=8]
// 退出码：0 = 全部可用；1 = 有越界/倒序（打印到集/镜头/行）
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIRS = ['A-高层总览', 'B-业务主链路', 'C-岗位实操', 'D-域与页面', 'E-通用机制与AI'];
const only = (process.argv.find((a) => a.startsWith('--file=')) || '').slice(7);
const filters = only ? only.split(',').map((s) => s.trim()).filter(Boolean) : [];
const TOL = Number((process.argv.find((a) => a.startsWith('--tol=')) || '--tol=8').slice(6));

const toSec = (t) => {
  const m = /^(\d+):(\d{2})$/.exec(t.trim());
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};
const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

let shots = 0, cues = 0;
const problems = [];

for (const d of DIRS) {
  const dir = path.join(ROOT, d);
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.md')) continue;
    const ep = f.replace(/\.md$/, '');
    if (filters.length && !filters.some((x) => ep.startsWith(x))) continue;
    const lines = fs.readFileSync(path.join(dir, f), 'utf8').split('\n');

    let cur = null;
    let prev = null;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const h = /^## 镜头 .*?(\d+:\d{2})[–-](\d+:\d{2})/.exec(line);
      if (h) {
        if (cur) shots++;
        cur = {ep, head: line.replace(/^## /, '').slice(0, 44), start: toSec(h[1]), end: toSec(h[2]), line: i + 1};
        cur.dur = cur.start !== null && cur.end !== null ? cur.end - cur.start : null;
        prev = null;
        if (cur.start === null || cur.end === null) {
          problems.push(`${ep} L${i + 1} 镜头时间解析失败：${line.slice(0, 50)}`);
        }
        continue;
      }
      if (!cur) continue;
      // 同步表数据行：| 0:00 | ... |
      const row = /^\|\s*(\d+:\d{2})\s*\|/.exec(line);
      if (!row) continue;
      cues++;
      const t = toSec(row[1]);
      if (t === null) continue;
      if (prev !== null && t < prev) {
        problems.push(`${ep} · ${cur.head} L${i + 1} 时间倒序：${row[1]} 在 ${fmt(prev)} 之后`);
      }
      prev = t;
      // 同步表用的是「镜头内相对时间」：0:00 = 本镜开头，上限是本镜时长
      if (t > cur.dur + TOL) {
        problems.push(`${ep} · ${cur.head} L${i + 1} 超出本镜时长（${row[1]} > ${fmt(cur.dur)}）`);
      }
    }
    if (cur) shots++;
  }
}

console.log(`镜头 ${shots} · 同步点 ${cues} · 越界/倒序 ${problems.length}（容差 ±${TOL}s）`);
for (const p of problems.slice(0, 40)) console.log('  ✗', p);
if (problems.length > 40) console.log(`  …还有 ${problems.length - 40} 条`);
if (problems.length) process.exit(1);
console.log('\n时间线可用：每条都在本镜头区间内、且单调递增。');

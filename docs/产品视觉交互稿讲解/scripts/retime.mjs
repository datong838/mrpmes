#!/usr/bin/env node
// 按口播字数重新定时：把每集时长按各镜头字数重新分配（220 字/分 + 10% 余量，最小 25 秒），
// 同步重写镜头标题时间与同步表时间，使"时长"与"内容"匹配。
// 用法：node scripts/retime.mjs            查看会改什么（不落盘）
//      node scripts/retime.mjs --write    落盘（改完要重跑 export-cutlist）
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIRS = ['A-高层总览', 'B-业务主链路', 'C-岗位实操', 'D-域与页面', 'E-通用机制与AI'];
const WRITE = process.argv.includes('--write');
const RATE = Number((process.argv.find((a) => a.startsWith('--rate=')) || '--rate=220').slice(7));
const PAD = Number((process.argv.find((a) => a.startsWith('--pad=')) || '--pad=1.1').slice(6));
const MIN = 25;

const toSec = (t) => {
  const m = /^(\d+):(\d{2})$/.exec(t.trim());
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
const countChars = (line) =>
  line.replace(/^>\s*/, '').replace(/【[^】]*】/g, '').replace(/`[^`]*`/g, '')
    .replace(/[*_#>|]/g, '').replace(/[（(][^）)]*[）)]/g, '')
    .replace(/[A-Z]{2,}-?\d[\w-]*/g, '').replace(/\s/g, '').length;

let oldTotal = 0, newTotal = 0, changed = 0;
const report = [];

for (const d of DIRS) {
  const dir = path.join(ROOT, d);
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir).sort()) {
    if (!f.endsWith('.md')) continue;
    const file = path.join(dir, f);
    const lines = fs.readFileSync(file, 'utf8').split('\n');

    // 切镜头块
    const heads = [];
    lines.forEach((l, i) => {
      const h = /^## 镜头 .*?(\d+:\d{2})[–-](\d+:\d{2})/.exec(l);
      if (h) heads.push({i, start: toSec(h[1]), end: toSec(h[2])});
    });
    if (!heads.length) continue;

    // 每镜字数
    const blocks = heads.map((h, k) => {
      const to = k + 1 < heads.length ? heads[k + 1].i : lines.length;
      let chars = 0;
      for (let i = h.i; i < to; i++) {
        const line = lines[i];
        if (line.trim().startsWith('>') && !/^\>\s*(\*\*操作\*\*|\*\*定位\*\*|依据[:：]|来源[:：]|录制提示|路由提示|数据自检|口径提示|✅|⚠️|📌)/.test(line)) {
          chars += countChars(line);
        }
      }
      return {...h, to, chars};
    });

    const oldSec = heads[heads.length - 1].end;
    oldTotal += oldSec;

    // 新时长：按字数，最小 25 秒，5 秒对齐
    let t = 0;
    for (const b of blocks) {
      const need = Math.max(MIN, Math.round(((b.chars / RATE) * 60 * PAD) / 5) * 5);
      b.newStart = t;
      b.newEnd = t + need;
      t += need;
    }
    newTotal += t;

    const ratio = t / Math.max(oldSec, 1);
    if (Math.abs(ratio - 1) > 0.03) {
      changed++;
      report.push(`${f.replace(/\.md$/, '')}：${fmt(oldSec)} → ${fmt(t)}（×${ratio.toFixed(2)}，${blocks.reduce((a, b) => a + b.chars, 0)} 字）`);
    }

    if (!WRITE) continue;

    // 重写标题时间
    for (const b of blocks) {
      lines[b.i] = lines[b.i].replace(/(\d+:\d{2})[–-](\d+:\d{2})/, `${fmt(b.newStart)}–${fmt(b.newEnd)}`);
    }
    // 重排同步表时间：按原表内相对位置映射到新时长
    for (const b of blocks) {
      const oldDur = b.end - b.start;
      const newDur = b.newEnd - b.newStart;
      const idx = [];
      for (let i = b.i; i < b.to; i++) if (/^\|\s*\d+:\d{2}\s*\|/.test(lines[i])) idx.push(i);
      if (!idx.length) continue;
      const times = idx.map((i) => toSec(/^\|\s*(\d+:\d{2})\s*\|/.exec(lines[i])[1]));
      const maxT = Math.max(...times, 1);
      idx.forEach((i, n) => {
        const rel = oldDur > 0 ? (times[n] / Math.max(oldDur, 1)) : (times[n] / maxT);
        const nt = Math.round((rel * (newDur - 3)) / 5) * 5;
        lines[i] = lines[i].replace(/^\|\s*\d+:\d{2}\s*\|/, `| ${fmt(Math.max(0, Math.min(nt, newDur - 3)))} |`);
      });
    }
    fs.writeFileSync(file, lines.join('\n'));
  }
}

console.log(`按 ${RATE} 字/分 × ${PAD} 余量重新定时`);
console.log(`总时长：${fmt(oldTotal)} → ${fmt(newTotal)}（${(newTotal / 60).toFixed(1)} 分钟）；${WRITE ? '已改' : '需改'} ${changed} 集`);
for (const r of report.slice(0, 20)) console.log('  ' + r);
if (report.length > 20) console.log(`  …还有 ${report.length - 20} 集`);
if (!WRITE) console.log('\n加 --write 才会落盘；落盘后要跑 export-cutlist 重生成剪辑工作单。');

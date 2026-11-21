#!/usr/bin/env node
// 导出剪辑工作单：把 67 集同步表汇总成 CSV（绝对时间已换算），外加按集统计。
// 用法：node scripts/export-cutlist.mjs [--out=00-总览]
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, (process.argv.find((a) => a.startsWith('--out=')) || '--out=00-总览').slice(6));
const DIRS = ['A-高层总览', 'B-业务主链路', 'C-岗位实操', 'D-域与页面', 'E-通用机制与AI'];

const toSec = (t) => {
  const m = /^(\d+):(\d{2})$/.exec(t.trim());
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
const esc = (v) => {
  const s = String(v ?? '').replace(/\s+/g, ' ').trim();
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

const rows = [];
const perEp = [];

for (const d of DIRS) {
  const dir = path.join(ROOT, d);
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir).sort()) {
    if (!f.endsWith('.md')) continue;
    const ep = f.replace(/\.md$/, '');
    const lines = fs.readFileSync(path.join(dir, f), 'utf8').split('\n');
    let cur = null;
    let n = 0;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const h = /^## (镜头 .*?(\d+:\d{2})[–-](\d+:\d{2}).*)$/.exec(line);
      if (h) {
        cur = {head: h[1].replace(/^镜头 /, '').slice(0, 40), start: toSec(h[2]), end: toSec(h[3])};
        continue;
      }
      if (!cur) continue;
      const row = /^\|\s*(\d+:\d{2})\s*\|\s*([^|]*)\|\s*([^|]*)\|\s*([^|]*)\|/.exec(line);
      if (!row) continue;
      const rel = toSec(row[1]);
      const anchor = row[4].trim();
      const kind = anchor.includes('画面') ? '画面' : '页面';
      const route = (anchor.match(/`#([a-z0-9-]+)`/) || (row[3].match(/`#([a-z0-9-]+)`/) || []))[1] || '';
      rows.push({
        ep, shot: cur.head, abs: cur.start + rel, rel,
        say: row[2], target: row[3], anchor, kind, route,
      });
      n++;
    }
    if (n) perEp.push({ep, shots: 0, cues: n});
  }
}

// 补每集镜头数
for (const e of perEp) {
  const f = DIRS.map((d) => path.join(ROOT, d, `${e.ep}.md`)).find((p) => fs.existsSync(p));
  if (f) e.shots = (fs.readFileSync(f, 'utf8').match(/^## 镜头 /gm) || []).length;
}

const header = ['集', '镜头', '绝对时间', '镜头内', '口播（念这一句时）', '鼠标指到', '锚点', '类型', '路由'];
const csv = [header.join(',')]
  .concat(rows.map((r) => [r.ep, r.shot, fmt(r.abs), fmt(r.rel), r.say, r.target, r.anchor, r.kind, r.route].map(esc).join(',')))
  .join('\n');

fs.mkdirSync(OUT, {recursive: true});
const csvPath = path.join(OUT, '21-剪辑工作单.csv');
fs.writeFileSync(csvPath, csv + '\n');

// 按集统计
const head = perEp.sort((a, b) => a.ep.localeCompare(b.ep));
const md = [
  '# 21 · 剪辑工作单（从同步表导出，绝对时间已换算）',
  '',
  '> 由 `scripts/export-cutlist.mjs` 生成，**改稿后重跑一次**。明细见同目录 `21-剪辑工作单.csv`。',
  '> 时间口径：`绝对时间` = 镜头起点 + 表内相对时间，可直接对时间轴；`镜头内` 是稿里写的那列。',
  '> `类型`：页面 = 鼠标要落在真实控件上（有锚点可验）；画面 = 概念/交互集，按剪辑卡点对齐。',
  '',
  `## 总量：${head.length} 集 / ${rows.length} 条卡点`,
  '',
  '| 集 | 镜头 | 卡点 |',
  '|---|---:|---:|',
  ...head.map((e) => `| ${e.ep} | ${e.shots} | ${e.cues} |`),
  '',
  '## 用法',
  '',
  '1. 按集打开 CSV，筛 `集 = B5-1-结算与开票`，得到这一集的时间轴；',
  '2. 录屏时按 `绝对时间` 提前 0.3 秒把鼠标停到 `鼠标指到` 那处，再开口念 `口播`；',
  '3. `类型 = 画面` 的行不进页面校验，按 `锚点` 做标题卡/字幕卡。',
].join('\n');
fs.writeFileSync(path.join(OUT, '21-剪辑工作单.md'), md + '\n');

console.log(`已导出：${head.length} 集 / ${rows.length} 条卡点 → 00-总览/21-剪辑工作单.csv`);

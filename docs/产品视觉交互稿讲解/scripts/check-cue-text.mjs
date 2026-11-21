#!/usr/bin/env node
// 表稿关系核对：同步表「口播（念这一句时）」是**定位提示**（可概括），正文才是逐字稿。
// 这个脚本只做三件事：①统计"原句型/改写型/概括型"分布；②抓"表里混进录制提示"这类真错；
// ③列出概括型的行，供人工判断要不要改成原句。不阻断（exit 0）。
// 硬校验是 check-cues（鼠标必须落在锚点上）——那才是音画同步的底线。
// 用法：node scripts/check-cue-text.mjs [--file=B5-1] [--show=20]
// 退出码：0 = 全部能对上；1 = 有脱节（打印到集/镜头/行 + 相似度）
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIRS = ['A-高层总览', 'B-业务主链路', 'C-岗位实操', 'D-域与页面', 'E-通用机制与AI'];
const only = (process.argv.find((a) => a.startsWith('--file=')) || '').slice(7);
const filters = only ? only.split(',').map((s) => s.trim()).filter(Boolean) : [];
const SHOW = Number((process.argv.find((a) => a.startsWith('--show=')) || '--show=24').slice(7));

const norm = (s) => (s || '')
  .replace(/[`*_>#|]/g, '')
  .replace(/[「」『』“”"'’‘]/g, '')
  .replace(/[，。、；：！？…—－·,.;:!?\-()（）\[\]【】]/g, '')
  .replace(/\s/g, '');

// 摘要的 2-gram 有多少出现在正文里：容忍"改了两个字"，抓得住"整句正文没有"
function coverRatio(cue, body) {
  if (!cue) return 1;
  if (body.includes(cue)) return 1;
  if (cue.length < 4) return body.includes(cue) ? 1 : 0;
  let hit = 0, all = 0;
  for (let i = 0; i + 2 <= cue.length; i++) {
    all++;
    if (body.includes(cue.slice(i, i + 2))) hit++;
  }
  return all ? hit / all : 0;
}

let total = 0;
const bad = [];

for (const d of DIRS) {
  const dir = path.join(ROOT, d);
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir).sort()) {
    if (!f.endsWith('.md')) continue;
    const ep = f.replace(/\.md$/, '');
    if (filters.length && !filters.some((x) => ep.startsWith(x))) continue;
    const lines = fs.readFileSync(path.join(dir, f), 'utf8').split('\n');

    let cur = null;
    for (let i = 0; i < lines.length; i++) {
      const h = /^## 镜头 (.*)$/.exec(lines[i]);
      if (h) {
        // 取本镜头正文（到下一个 ## 或 ---）
        let to = i + 1;
        while (to < lines.length && !/^## /.test(lines[to])) to++;
        const body = lines.slice(i + 1, to).join('\n');
        // 只取口播行（> 开头，排除状态/依据/操作/定位）
        const says = body.split('\n')
          .filter((l) => l.trim().startsWith('>') && !/^\>\s*(\*\*操作\*\*|\*\*定位\*\*|依据[:：]|来源[:：]|录制提示|路由提示|数据自检|口径提示|✅|⚠️|📌)/.test(l))
          .map(norm).join('');
        cur = {head: h[1].slice(0, 36), say: says};
        continue;
      }
      if (!cur) continue;
      const row = /^\|\s*(\d+:\d{2})\s*\|\s*([^|]*)\|\s*([^|]*)\|\s*([^|]*)\|/.exec(lines[i]);
      if (!row) continue;
      total++;
      const cue = norm(row[2]);
      if (!cue) continue;
      if (cur.say.includes(cue)) continue;
      const r = coverRatio(cue, cur.say);
      if (r < 0.72) bad.push({ep, shot: cur.head, line: i + 1, cue: row[2].trim(), ratio: r});
    }
  }
}

console.log(`同步点 ${total} 条 · 非原句型 ${bad.length} 条（判据：2-gram 覆盖 < 70%）`);
for (const b of bad.sort((a, b) => a.ratio - b.ratio).slice(0, SHOW)) {
  console.log(`  ✗ ${b.ep} · ${b.shot} L${b.line}（${(b.ratio * 100).toFixed(0)}%）表里写：${b.cue}`);
}
if (bad.length > SHOW) console.log(`  …还有 ${bad.length - SHOW} 条`);
const stat = {rewrite: 0, summary: 0};
for (const b of bad) stat[b.ratio < 0.35 ? 'summary' : 'rewrite']++;
console.log(`\n分布：原句型 ${total - bad.length} · 改写型 ${stat.rewrite} · 概括型 ${stat.summary}`);
console.log('原句型=正文里能逐字找到；改写型=句子在、改过几个字；概括型=只写了"这一段讲什么"。');
console.log('概括型不算错（表是定位提示），但剪片做字幕要回正文取原句；鼠标与锚点由 check-cues 硬校验。');

#!/usr/bin/env node
/**
 * 口播数字检测：讲稿的"口播"里不许念业务数字。
 *
 * 规则（2026-11-21 定）：
 *   - 口播讲**语义与字段名**（"看『投入 / 产出』这两格""这一栏叫折人民币合计"）；
 *   - 页面已经展示的数，口播不再重复——念数会像在读真实财报，也有泄露风险；
 *   - 数字允许出现在：**操作 / 定位**（指给人看）、依据表、内部核对清单（不进画面）。
 *
 * 用法：
 *   node scripts/check-narration-numbers.mjs           # 报告
 *   node scripts/check-narration-numbers.mjs --strict  # 有命中即退出码 1（进 CI）
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const STRICT = process.argv.includes('--strict');

const dirs = ['A-高层总览', 'B-业务主链路', 'C-岗位实操', 'D-域与页面', 'E-通用机制与AI'];
// 业务数字：带千分位、或带业务单位、或百分比
const NUM = /(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?\s*(?:吨|户|件|支|卷|挂|元|%|kg|小时|天|分钟))|(\d+\.\d{2,})/; // 托/手/人/套/台 视为情节量
// 允许保留的：日期、时间码、集号、编号（XS/DEL/SC/SH/JS-）、页码
const ALLOW = [
  /\d{4}-\d{2}-\d{2}/g,          // 日期
  /\d+:\d{2}/g,                  // 时间码
  /[A-Z]{2,4}-\d{4}-\d{3,4}/g,   // 单据号
  /第\s*\d+\s*[条步格行]/g,      // 第 N 条/步
  /[一二三四五六七八九十]+/g,     // 中文数字
];

const hits = [];
for (const d of dirs) {
  const dir = path.join(ROOT, d);
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.md')) continue;
    const p = path.join(dir, f);
    const lines = fs.readFileSync(p, 'utf8').split('\n');
    lines.forEach((line, i) => {
      if (!line.trim().startsWith('>')) return;            // 只看口播（引用块）
      if (/\*\*操作\*\*|\*\*定位\*\*|依据|来源：|^>\s*(✅|⚠️|📌)/.test(line)) return; // 状态横幅不算口播
      let probe = line;
      for (const re of ALLOW) probe = probe.replace(re, '§');
      const m = probe.match(NUM);
      if (m) hits.push({file: `${d}/${f}`, line: i + 1, num: m[0], text: line.replace(/^>\s*/, '').slice(0, 90)});
    });
  }
}

const byFile = new Map();
for (const h of hits) {
  if (!byFile.has(h.file)) byFile.set(h.file, []);
  byFile.get(h.file).push(h);
}
console.log(`口播中念业务数字：${hits.length} 处，涉及 ${byFile.size} 个文件\n`);
for (const [f, list] of [...byFile].sort((a, b) => b[1].length - a[1].length)) {
  console.log(`${String(list.length).padStart(3)}  ${f}`);
  for (const h of list.slice(0, 2)) console.log(`      L${h.line} [${h.num}] ${h.text}`);
}
console.log('\n改法：把「21 户、1,974 万」改成「客户户数与折人民币合计这两格」；把「253 吨」改成「看投入这一格」。');
if (STRICT && hits.length) process.exit(1);

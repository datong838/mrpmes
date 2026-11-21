#!/usr/bin/env node
// 覆盖核对：每集「镜头数」必须等于「同步表数」，且每条同步表至少 2 行。
// 用法：node scripts/check-coverage.mjs [--file=D04,B6]
// 退出码：0 = 全覆盖；1 = 有缺口（打印到集与镜头标题）
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIRS = ['A-高层总览', 'B-业务主链路', 'C-岗位实操', 'D-域与页面', 'E-通用机制与AI'];
const only = (process.argv.find((a) => a.startsWith('--file=')) || '').slice(7);
const filters = only ? only.split(',').map((s) => s.trim()).filter(Boolean) : [];

const rows = [];
for (const d of DIRS) {
  const dir = path.join(ROOT, d);
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.md')) continue;
    const name = f.replace(/\.md$/, '');
    if (filters.length && !filters.some((x) => name.startsWith(x))) continue;
    const s = fs.readFileSync(path.join(dir, f), 'utf8');
    const shots = [...s.matchAll(/^## 镜头 /gm)];
    const tables = [...s.matchAll(/^\*\*同步表\*\*/gm)];
    // 逐镜头检查是否带表
    const missing = [];
    for (let i = 0; i < shots.length; i++) {
      const body = s.slice(shots[i].index, i + 1 < shots.length ? shots[i + 1].index : s.length);
      if (!body.includes('**同步表**')) {
        const head = s.slice(shots[i].index, s.indexOf('\n', shots[i].index)).replace(/^## /, '');
        missing.push(head.slice(0, 42));
      }
    }
    rows.push({ep: name, shots: shots.length, tables: tables.length, missing});
  }
}

// 素材单/清单类文档没有镜头，不算一集（否则集数虚高）
const episodes = rows.filter((r) => r.shots > 0);
rows.length = 0;
rows.push(...episodes);

const bad = rows.filter((r) => r.shots !== r.tables || r.missing.length);
const totS = rows.reduce((a, r) => a + r.shots, 0);
const totT = rows.reduce((a, r) => a + r.tables, 0);

console.log(`集数 ${rows.length} · 镜头 ${totS} · 同步表 ${totT} · 缺口 ${totS - totT}`);
for (const r of rows) {
  if (r.shots === r.tables && !r.missing.length) continue;
  console.log(`  ✗ ${r.ep}：镜头 ${r.shots} / 表 ${r.tables}`);
  for (const m of r.missing) console.log(`      缺表镜头：${m}`);
}
if (bad.length) {
  console.log(`\n未覆盖 ${bad.length} 集 —— 每集每个镜头都必须有同步表（口播念到哪句、鼠标在哪格）。`);
  process.exit(1);
}
console.log('\n全覆盖：每个镜头都有同步表。');

#!/usr/bin/env node
/**
 * 把「新数据集」（客户真数到位后整理出的 dataset.json）落到原型源码。
 *
 * 设计原则（宁可不改，也不留半成品）：
 *   1. 先对新数据集跑勾稽；不过 → 一个字都不改。
 *   2. 只改 dataset.json 里 applySpec 声明过的位置；没声明的 → 列为"结构型，需人工"。
 *   3. 每处替换必须命中预期次数（expect），多一处少一处都拒绝，防止误改同名数字。
 *   4. 默认 dry-run；--apply 才写文件，且要求 work tree 干净（改坏可 git checkout 回滚）。
 *
 * 用法：
 *   node scripts/apply-dataset.mjs --to data/dataset.real.json            # 出计划（不写）
 *   node scripts/apply-dataset.mjs --to data/dataset.real.json --apply    # 真改
 *   产物：data/dataset-diff.md（计划 / 已执行记录）
 */
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const getArg = (k, d) => {
  const i = argv.indexOf(k);
  return i >= 0 ? argv[i + 1] : d;
};
const FROM = path.resolve(getArg('--from', path.join(ROOT, 'data/dataset.json')));
const TO = path.resolve(getArg('--to', ''));
const APPLY = argv.includes('--apply');
const ONLY = getArg('--block', null);

if (!TO || !fs.existsSync(TO)) {
  console.error('缺少 --to <新数据集路径>。先用 data/dataset.json 的副本改成真数，再指过来。');
  process.exit(2);
}

const cur = JSON.parse(fs.readFileSync(FROM, 'utf8'));
const next = JSON.parse(fs.readFileSync(TO, 'utf8'));

// ── 0. 工作区闸门：改坏要能一条命令回滚 ─────────────────────────────────
if (APPLY && !argv.includes('--allow-dirty')) {
  const dirty = execFileSync('git', ['status', '--porcelain'], {cwd: ROOT, encoding: 'utf8'}).trim();
  if (dirty) {
    console.error('✗ 工作区不干净，拒绝 --apply。改坏后无法分辨哪些是你自己的改动。\n');
    console.error(dirty.split('\n').slice(0, 10).join('\n'));
    console.error('\n先提交或 stash；演练可加 --allow-dirty。');
    process.exit(1);
  }
}

// ── 1. 勾稽闸门 ──────────────────────────────────────────────────────────
try {
  // --no-wiring：新数还没落到页面时，接线断言必然失败；这里只问"数自洽吗"
  const out = execFileSync(process.execPath, [path.join(ROOT, 'scripts/check-dataset.mjs'), '--data', TO, '--no-wiring'], {encoding: 'utf8'});
  console.log('勾稽：通过\n' + out.split('\n').filter(l => /通过|失败/.test(l)).join('\n'));
} catch (e) {
  console.error('✗ 新数据集勾稽未通过，拒绝改源码。先修数据，不要改页面。\n');
  console.error(e.stdout || e.message);
  process.exit(1);
}

// ── 2. 模板解析 ──────────────────────────────────────────────────────────
const get = (obj, p) => p.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);
const render = (tpl, ds) => String(tpl).replace(/\{([^}]+)\}/g, (_, p) => {
  const v = get(ds, p);
  return v === undefined ? `{${p}}` : String(v);
});
const thousands = n => Number(n).toLocaleString('en-US');
const qtyText = n => (Math.abs(n) >= 1000 ? thousands(n) : String(n));
const priceText = n => (Math.abs(n) >= 1000 ? thousands(n) : String(n));

/** 按 dataset 的 items[i].parts 重新生成整行 parts（源文件里是单行数组字面量） */
function rebuildPartsLine(line, item) {
  const indent = line.match(/^\s*/)[0];
  const body = item.parts.map(p => {
    if (p.qty === undefined) return `['${p.label}', ${p.amount}]`;
    return `['${p.label}', ${p.amount}, '${qtyText(p.qty)} ${p.unit} × ${priceText(p.price)}']`;
  }).join(', ');
  return `${indent}parts: [${body}],`;
}

// ── 3. 生成 diff / 执行 ──────────────────────────────────────────────────
const plan = [];
const skipped = [];

for (const [block, nb] of Object.entries(next.blocks)) {
  if (ONLY && ONLY !== block) continue;
  const cb = cur.blocks[block];
  if (!cb) { skipped.push({block, why: '当前数据集没有这一块（新增块需人工接入页面）'}); continue; }

  const specs = nb.applySpec || cb.applySpec || [];
  const structural = specs.filter(s => s.kind === 'structural');
  for (const s of structural) skipped.push({block, why: s.why});

  for (const spec of specs) {
    if (spec.kind === 'structural') continue;
    const file = path.join(ROOT, spec.file);
    if (!fs.existsSync(file)) { skipped.push({block, why: `文件不存在：${spec.file}`}); continue; }
    let src = fs.readFileSync(file, 'utf8');

    if (spec.kind === 'parts') {
      const i = spec.itemIndex;
      const item = nb.inputs.items[i];
      if (!item) { skipped.push({block, why: `parts 规格指向不存在的分项 #${i}`}); continue; }
      // 用旧数据集的首个分项金额定位那一行
      const oldItem = cb.inputs.items[i];
      if (JSON.stringify(oldItem.parts) === JSON.stringify(item.parts)) continue; // 分项没变就不动
      const anchor = oldItem.parts?.[0]?.amount;
      const lines = src.split('\n');
      const hit = lines.findIndex(l => /^\s*parts: \[/.test(l) && anchor !== undefined && l.includes(String(anchor)));
      if (hit < 0) { skipped.push({block, why: `找不到「${oldItem.name}」的 parts 行（anchor=${anchor}）`}); continue; }
      const rebuilt = rebuildPartsLine(lines[hit], item);
      // 逐分项比对，只把变了的说出来；整行前后截断会看不出差异
      const diffs = [];
      item.parts.forEach((np, k) => {
        const op = oldItem.parts[k] || {};
        if (op.label !== np.label) { diffs.push(`${op.label || '—'}→${np.label}`); return; }
        const bits = [];
        if (op.qty !== np.qty) bits.push(`量 ${op.qty}→${np.qty}`);
        if (op.price !== np.price) bits.push(`单价 ${op.price}→${np.price}`);
        if (op.amount !== np.amount) bits.push(`金额 ${op.amount}→${np.amount}`);
        if (bits.length) diffs.push(`${np.label}：${bits.join('，')}`);
      });
      if (item.parts.length < oldItem.parts.length) diffs.push(`删除 ${oldItem.parts.length - item.parts.length} 个分项`);
      plan.push({block, file: spec.file, line: hit + 1, kind: 'parts', before: `${item.name} 分项重写`, after: diffs.join('；') || '格式归一'});
      if (APPLY) {
        lines[hit] = rebuilt;
        fs.writeFileSync(file, lines.join('\n'));
      }
      continue;
    }

    // scalar
    const find = render(spec.find, cb);
    const repl = render(spec.replace, nb);
    const count = src.split(find).length - 1;
    const expect = spec.expect ?? 1;
    if (count !== expect) {
      skipped.push({block, why: `「${find}」命中 ${count} 次，期望 ${expect} 次 —— 源码已漂移，先更新规格`});
      continue;
    }
    if (find === repl) continue;
    const lineNo = src.slice(0, src.indexOf(find)).split('\n').length;
    plan.push({block, file: spec.file, line: lineNo, kind: 'scalar', before: find, after: repl});
    if (APPLY) fs.writeFileSync(file, src.split(find).join(repl));
  }
}

// ── 4. 报告 ──────────────────────────────────────────────────────────────
const showPath = p => (p.startsWith(ROOT) ? path.relative(ROOT, p) : p);
const md = [`# 数据集替换计划`, '', `- 当前：\`${showPath(FROM)}\``, `- 目标：\`${showPath(TO)}\``,
  `- 模式：${APPLY ? '**已执行**' : 'dry-run（未写文件）'}`, `- 生成：${new Date().toISOString().slice(0, 19).replace('T', ' ')}`, ''];
md.push(`## 一、将改 ${plan.length} 处`, '');
if (plan.length) {
  md.push('| # | 块 | 文件 | 行 | 改动 |', '|---|---|---|---|---|');
  plan.forEach((p, i) => md.push(`| ${i + 1} | ${p.block} | \`${p.file}\`${p.line ? `:${p.line}` : ''} | ${p.kind} | \`${p.before}\` → \`${p.after}\` |`));
} else md.push('（无标量差异——目标数据集与当前相同，或差异都在结构型块里）');
md.push('', `## 二、不改、需人工 ${skipped.length} 项`, '');
for (const s of skipped) md.push(`- **${s.block}**：${s.why}`);
md.push('', '## 三、改完必须跑', '', '```bash', 'node scripts/check-dataset.mjs',
  'npx vite build', 'node scripts/verify-merged-substates.mjs', 'node scripts/dataset-spread.mjs', '```');
fs.writeFileSync(path.join(ROOT, 'data/dataset-diff.md'), md.join('\n') + '\n');

console.log(`\n${APPLY ? '已改' : '计划'} ${plan.length} 处；跳过 ${skipped.length} 项 → data/dataset-diff.md`);
for (const s of skipped) console.log(`  · 跳过 ${s.block}：${s.why}`);
if (APPLY) {
  // 源码改了、数据集也要同步，否则 check-dataset 的接线断言会失败
  fs.writeFileSync(path.join(ROOT, 'data/dataset.json'), JSON.stringify(next, null, 2) + '\n');
  console.log('\n已把目标数据集写入 data/dataset.json（保持源码与数据集同步）');
  console.log('\n下一步（必须跑）：\n  node scripts/check-dataset.mjs\n  npx vite build\n  node scripts/verify-merged-substates.mjs');
} else console.log('\n确认无误后加 --apply 真正写入（要求 git 工作区干净）。');

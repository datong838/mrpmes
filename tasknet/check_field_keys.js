/**
 * 静态检查：后端 handler 里引用的 `doc->>'字段'`，在**对应的源表**里到底存不存在。
 *
 * 为什么需要它：本项目已三次踩同一个坑——拿 A 表的键名去 B 表取数，页面不报错、只是整列空着，
 * 然后被误判成「后端没这个字段」（czrz 的 czr/cztype、wlmz 的 lenErrScope、khddml 的 zdr 全是这样）。
 * 静态检查能在「跑页面」之前就把这类问题抓出来。
 *
 * 做法（比「按行就近归属」准得多）：
 *   1. 把源码按 SQL 模板字符串切块（反引号块），只在块内建映射；
 *   2. 块内先收集 `别名.kind='legacy.full.X'` 建 别名→表 映射；
 *   3. 收集 `别名.doc->>'k'`，按别名归属；裸 `doc->>'k'` 只在块内**唯一确定**一张表时归属；
 *   4. 与库里的真实键集合比对（tasknet/kind-actual-keys.tsv）。
 *
 * 用法：
 *   node check_field_keys.js                 # 全量检查，打印不存在的键
 *   node check_field_keys.js --check         # Gate：有问题退出码 1
 *   node check_field_keys.js --kind khddml   # 只看某张表
 */
const fs = require('fs');
const path = require('path');

const ROOT = '/Users/ddt/work/projects/aiagent/mrpmes';
const SERVER_SRC = path.join(ROOT, 'cloud/server/src');
const KEYS_FILE = path.join(ROOT, 'tasknet/kind-actual-keys.tsv');

const argv = process.argv.slice(2);
const ONLY_KIND = (argv.find((a) => a.startsWith('--kind=')) || '').split('=')[1] || '';
const AS_GATE = argv.includes('--check');

function loadActualKeys() {
  const map = new Map();
  for (const line of fs.readFileSync(KEYS_FILE, 'utf8').split('\n')) {
    if (!line.trim()) continue;
    const [kind, keys] = line.split('\t');
    map.set(kind, new Set((keys || '').split(',').filter(Boolean)));
  }
  return map;
}

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name !== 'node_modules') walk(p, out);
    } else if (e.name.endsWith('.ts') && !e.name.endsWith('.test.ts')) {
      out.push(p);
    }
  }
  return out;
}

const RE_BLOCK = /`[\s\S]*?`/g;
const RE_ALIAS_KIND = /(\w+)\.kind\s*=\s*'legacy\.full\.(\w+)'/g;
const RE_ALIAS_KIND2 = /(\w+)\.kind\s*=\s*\$\d/g; // kind 走参数时无法静态确定，跳过
const RE_ALIAS_KEY = /(\w+)\.doc->>'(\w+)'/g;
const RE_BARE_KEY = /(?<![.\w])doc->>'(\w+)'/g;
const RE_BARE_KIND = /kind\s*=\s*'legacy\.full\.(\w+)'/g;
const RE_BARE_KIND_PARAM = /kind\s*=\s*\$\d/g;

const actual = loadActualKeys();
const problems = [];
let problemsFn = [];
let checkedBlocks = 0;
let skippedParamBlocks = 0;

for (const file of walk(SERVER_SRC)) {
  const text = fs.readFileSync(file, 'utf8');
  const rel = path.relative(path.join(ROOT, 'cloud/server'), file);
  for (const m of text.matchAll(RE_BLOCK)) {
    const block = m[0];
    const lineNo = text.slice(0, m.index).split('\n').length;

    const aliasKind = new Map();
    for (const a of block.matchAll(RE_ALIAS_KIND)) aliasKind.set(a[1], a[2]);
    const bareKinds = new Set([...block.matchAll(RE_BARE_KIND)].map((a) => a[1]));
    const hasParamKind = RE_BARE_KIND_PARAM.test(block);
    RE_BARE_KIND_PARAM.lastIndex = 0;
    if (hasParamKind || bareKinds.size === 0) {
      // kind 是参数 / 块内没有 kind：无法静态归属
      if (hasParamKind) skippedParamBlocks += 1;
    }
    if (aliasKind.size === 0 && bareKinds.size === 0) continue;
    checkedBlocks += 1;

    const report = (kind, key, how) => {
      if (!kind) return;
      if (ONLY_KIND && kind !== ONLY_KIND) return;
      const real = actual.get(kind);
      if (!real || real.size === 0) return; // 表不存在/没数据，跳过
      if (real.has(key)) return;
      problems.push({ file: rel, line: lineNo, kind, key, how });
    };

    for (const a of block.matchAll(RE_ALIAS_KEY)) {
      report(aliasKind.get(a[1]), a[2], `${a[1]}.doc->>'${a[2]}'`);
    }
    // 裸 doc->>'k' 的归属：块内有表别名时，裸引用通常属主表（别名没写全），归给"唯一非 join 表"太脆；
    // 只保留两种可靠情形：块内只有一张表（无论有无别名）。多表混写时宁可漏报，不要误报。
    const bareTargets = bareKinds.size === 1 ? [...bareKinds] : [];
    if (bareTargets.length > 0) {
      for (const a of block.matchAll(RE_BARE_KEY)) {
        for (const kind of bareTargets) report(kind, a[1], `doc->>'${a[1]}'`);
      }
    }
  }
}


// ── 第二遍：按 handler 函数归属 ────────────────────────────────
// 有些 handler 的 kind 是查询参数（`kind=$2`），反引号块内看不到表名，第一遍会整块跳过。
// 这类 handler 的表名字面量一定出现在同一函数里（调用处传参），所以按函数切成段：
// 段内**恰好只有一张** legacy 表时归给它；多张时不猜（宁可漏报）。
const problems2 = [];
let fnScanned = 0;
for (const file of walk(SERVER_SRC)) {
  const text = fs.readFileSync(file, 'utf8');
  const rel = path.relative(path.join(ROOT, 'cloud/server'), file);
  const marks = [...text.matchAll(/routes\.set\(/g)].map((m) => m.index);
  for (let i = 0; i < marks.length; i += 1) {
    const seg = text.slice(marks[i], marks[i + 1] ?? text.length);
    const kinds = new Set([...seg.matchAll(/legacy\.full\.(\w+)/g)].map((m) => m[1]));
    if (kinds.size !== 1) continue;
    fnScanned += 1;
    const kind = [...kinds][0];
    const baseLine = text.slice(0, marks[i]).split('\n').length;
    for (const m of seg.matchAll(/(?<![.\w])doc->>'(\w+)'/g)) {
      const real = actual.get(kind);
      if (!real || real.size === 0) continue;
      if (real.has(m[1])) continue;
      if (ONLY_KIND && kind !== ONLY_KIND) continue;
      problems2.push({
        file: rel,
        line: baseLine + seg.slice(0, m.index).split('\n').length - 1,
        kind,
        key: m[1],
        how: `函数级归属（本函数只有 ${kind} 一张 legacy 表）`,
      });
    }
  }
}
console.log(`\n[函数级归属] 扫描 handler ${fnScanned} 个，可疑 ${problems2.length} 处`);
for (const p of problems2.slice(0, 25)) console.log(`   ${p.kind}.${p.key.padEnd(20)} ${p.file}:${p.line}`);

// 同一 (file,line,kind,key) 去重
for (const p of problems2) problems.push(p);
const seen = new Set();
const uniq = problems.filter((p) => {
  const k = `${p.file}:${p.line}:${p.kind}:${p.key}`;
  if (seen.has(k)) return false;
  seen.add(k);
  return true;
});

const byKind = new Map();
for (const p of uniq) {
  if (!byKind.has(p.kind)) byKind.set(p.kind, []);
  byKind.get(p.kind).push(p);
}

console.log(`扫描 SQL 块：${checkedBlocks} 个（kind 走参数的块跳过 ${skippedParamBlocks} 个）`);
console.log(`引用了源表不存在字段：${uniq.length} 处，涉及 ${byKind.size} 张表\n`);
const sorted = [...byKind.entries()].sort((a, b) => b[1].length - a[1].length);
for (const [kind, list] of sorted) {
  console.log(`■ ${kind}  —— ${list.length} 处`);
  for (const p of list.slice(0, 12)) {
    console.log(`   ${p.key.padEnd(22)} ${p.file}:${p.line}`);
  }
  if (list.length > 12) console.log(`   … 另 ${list.length - 12} 处`);
}
const outFile = path.join(ROOT, 'tasknet/field-key-mismatch.json');
fs.writeFileSync(outFile, JSON.stringify(uniq, null, 1));
console.log(`\n结果写入 ${path.relative(ROOT, outFile)}`);
if (AS_GATE && uniq.length > 0) process.exit(1);

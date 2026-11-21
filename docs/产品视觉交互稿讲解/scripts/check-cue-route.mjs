#!/usr/bin/env node
/**
 * 路由继承检查：同步表里没写 `#路由`、镜头标题/操作里也没有的行，
 * 会被 check-cues 按"上一个出现过的路由"去验——跨页时就是静默指错
 * （E2 镜头 4 的「合计」曾在上一页的对账表列头上命中，看着全绿）。
 *
 * 口径：
 *   · 画面点（〔画面 · …〕）不参与，它们本来就不在页面上；
 *   · 镜头标题或「操作」行写了 `#路由` → 本镜头自带路由；
 *   · 行内写了 `#路由` → 该行自带路由；
 *   · 都没有 → 继承"最近一次出现过的路由"，本脚本把这些行列出来人工确认。
 *
 * 用法：
 *   node scripts/check-cue-route.mjs
 *   node scripts/check-cue-route.mjs --file=E2,B6
 *   node scripts/check-cue-route.mjs --strict   # 有继承行即退出码 1（封版前跑）
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIRS = ['A-高层总览', 'B-业务主链路', 'C-岗位实操', 'D-域与页面', 'E-通用机制与AI'];
const filters = (process.argv.find((a) => a.startsWith('--file=')) || '').slice(7).split(',').filter(Boolean);
const STRICT = process.argv.includes('--strict');
const LINES = process.argv.includes('--lines');   // 逐行列出继承行（核稿时用）

const out = [];
for (const d of DIRS) {
  const dir = path.join(ROOT, d);
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir).sort()) {
    if (!f.endsWith('.md')) continue;
    const ep = f.replace(/\.md$/, '');
    if (filters.length && !filters.some((x) => ep.includes(x))) continue;
    const raw = fs.readFileSync(path.join(dir, f), 'utf8');
    if (!/^## 镜头 /m.test(raw)) continue;      // 素材单类不算
    let shot = '', shotRoute = '', prevRoute = '', inTable = false;
    raw.split('\n').forEach((line, i) => {
      const h = line.match(/^##\s*(镜头.*)$/);
      if (h) {
        shot = h[1].slice(0, 34); inTable = false;
        const rh = h[1].match(/`#([a-z0-9-]+)`/);
        shotRoute = rh ? rh[1] : '';
        if (shotRoute) prevRoute = shotRoute;
        return;
      }
      const op = line.match(/^\*\*(?:操作|定位)\*\*.*?`#([a-z0-9-]+)`/);
      if (op) { shotRoute = op[1]; prevRoute = op[1]; return; }
      if (/^\*\*同步表\*\*/.test(line)) { inTable = true; return; }
      if (!inTable) return;
      if (!line.trim()) return;
      if (!line.trim().startsWith('|')) { inTable = false; return; }
      if (/^\|\s*-{2,}/.test(line) || /\|\s*时间\s*\|/.test(line)) return;
      const a = line.match(/〔([^〕]+)〕/);
      if (!a) return;
      if (/^画面|^【画面】/.test(a[1].trim())) return;        // 画面点跳过
      const inline = (line.match(/`#([a-z0-9-]+)`/) || [])[1];
      if (inline) { prevRoute = inline; return; }
      if (!shotRoute && !prevRoute) {
        out.push({ep, line: i + 1, shot, kind: 'none', route: '', anchor: a[1]});
      } else if (!shotRoute) {
        out.push({ep, line: i + 1, shot, kind: 'inherited', route: prevRoute, anchor: a[1]});
      }
    });
  }
}

const none = out.filter((r) => r.kind === 'none');
const inherited = out.filter((r) => r.kind === 'inherited');
console.log(`没写路由的同步行：${out.length} 条（继承上一页 ${inherited.length} / 完全无路由 ${none.length}）`);
if (none.length) {
  console.log('\n【完全没路由：check-cues 直接跳过，等于没验】');
  for (const r of none) console.log(`  ${r.ep} L${r.line} 〔${r.anchor.slice(0, 18)}〕  ${r.shot}`);
}
const byEp = new Map();
for (const r of inherited) {
  if (!byEp.has(r.ep)) byEp.set(r.ep, []);
  byEp.get(r.ep).push(r);
}
console.log('\n【继承上一页：只在"这一镜确实还在同一页"时才算合格】');
for (const [ep, list] of byEp) {
  const routes = [...new Set(list.map((r) => r.route))];
  console.log(`  ${ep}：${list.length} 条 ← ${routes.join(' / ')}`);
  if (LINES) for (const r of list) console.log(`      L${r.line} 〔${r.anchor.slice(0, 20)}〕 ${r.shot}`);
}
console.log('\n判读：同一集里连着几镜停在同一页（如 B6-1 镜 5→6 都在 #payroll-settlement）属于正常；');
console.log('      若上一镜已经换页、本镜没说去哪，就是漏写路由——要补 `#路由`，否则锚点在错的页上验。');
if (STRICT && out.length) process.exit(1);

// 分档体检：480 / 390 这两个窄档没有常态覆盖，复审每次都要人工抽测。
// 这个脚本把三档串起来跑，输出每档「有问题路由」数，任一一档有问题就以非零退出。
// 用法：
//   node audit-tiers.mjs                  # 默认 1440x900,480x900,390x844
//   TIERS=480x900,390x844 node audit-tiers.mjs
// 1440 档已有 `full-audit` 单跑入口，这里保留是为了「一条命令看全三档」。
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {dirname, join} from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const tiers = (process.env.TIERS || '1440x900,480x900,390x844').split(',').map(item => item.trim()).filter(Boolean);
const basePort = Number(process.env.PORT || 9450);

const run = (tier, port) => new Promise(resolve => {
  const [width, height] = tier.split('x');
  const child = spawn(process.execPath, [join(here, 'full-audit.mjs')], {
    env: {...process.env, WIDTH: width, HEIGHT: height, PORT: String(port)},
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let out = '';
  child.stdout.on('data', chunk => { out += chunk; });
  child.stderr.on('data', chunk => { out += chunk; });
  child.on('close', () => {
    const routes = out.match(/路由\s+(\d+)\s+｜\s+有问题路由\s+(\d+)/);
    const dist = out.match(/问题分布\s+(\{[^}]*\})/);
    const lines = out.split('\n').filter(line => /^\s*\d+\s\|/.test(line));
    resolve({
      tier,
      total: routes ? Number(routes[1]) : 0,
      bad: routes ? Number(routes[2]) : -1,
      dist: dist ? dist[1] : '（无汇总行，可能中断）',
      lines,
      raw: out,
    });
  });
});

const results = [];
for (let i = 0; i < tiers.length; i++) {
  const tier = tiers[i];
  process.stdout.write(`\n=== ${tier} 体检中 ===\n`);
  const result = await run(tier, basePort + i);
  results.push(result);
  console.log(`路由 ${result.total} ｜ 有问题路由 ${result.bad} ｜ ${result.dist}`);
  result.lines.slice(0, 12).forEach(line => console.log(line));
}

console.log('\n--- 分档汇总 ---');
results.forEach(item => console.log(`${item.tier.padEnd(10)} 路由 ${String(item.total).padStart(3)} ｜ 有问题路由 ${item.bad} ｜ ${item.dist}`));
const failed = results.filter(item => item.bad !== 0);
if (failed.length) {
  console.log(`\n有问题的档位：${failed.map(item => item.tier).join('、')}`);
  process.exit(1);
}
console.log(`\n${results.length} 档均 0 问题。`);

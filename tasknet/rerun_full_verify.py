#!/usr/bin/env python3
"""
rerun_full_verify.py —— 环境恢复后一键补跑全量验证（2026-12-05）

为什么需要它：2026-12-05 14:00 左右，本会话的沙箱 broker 记录容量耗尽
（`Broker record capacity exhausted ... (8192/8192)`），导致：
  - 后端全量 vitest 立即 `no tests`（读不到文件）；
  - 分目录跑也会部分「failed」（不是测试失败，是文件加载失败）；
  - Playwright 巡检脚本无输出。
**单文件测试还能跑通**，所以当时的结论只到「受影响文件绿」，没到「全量绿」。

这个脚本做三件事，一条命令跑完，避免再逐条手敲：
  1) 后端全量单测
  2) 前端全量单测
  3) 全站巡检（route-list.json 里的全部路由）

用法：
    python3 tasknet/rerun_full_verify.py            # 全跑
    python3 tasknet/rerun_full_verify.py --skip-patrol   # 只跑测试（巡检约 8 分钟）

判定：三段都退出码 0 才算通过；任何一段失败都会把它的尾部输出打出来，方便定位。
基线（2026-12-05 13:30 时的数字，供对照）：
    后端 671 文件 / 3,875 测试 · 前端 389 文件 / 3,392 测试 · 巡检 196 路由 0 问题
"""
from __future__ import annotations

import subprocess
import sys
from pathlib import Path

ROOT = Path('/Users/ddt/work/projects/aiagent/mrpmes')
STEPS = [
    ('后端全量单测', ROOT / 'cloud/server', ['npx', 'vitest', 'run', '--reporter=dot']),
    ('前端全量单测', ROOT / 'client/renderer', ['npx', 'vitest', 'run', '--reporter=dot']),
    ('全站巡检', ROOT / 'tasknet', ['node', 'patrol_routes.js']),
]


def tail(text: str, n: int = 12) -> str:
    lines = [ln for ln in text.strip().splitlines() if ln.strip()]
    return '\n'.join(lines[-n:])


def main() -> int:
    skip_patrol = '--skip-patrol' in sys.argv
    results: list[tuple[str, bool, str]] = []
    for name, cwd, cmd in STEPS:
        if skip_patrol and name == '全站巡检':
            results.append((name, True, '(skipped)'))
            continue
        print(f'\n=== {name} ===', flush=True)
        print(f'$ cd {cwd} && {" ".join(cmd)}', flush=True)
        try:
            r = subprocess.run(cmd, cwd=str(cwd), capture_output=True, text=True, timeout=3600)
            out = (r.stdout or '') + (r.stderr or '')
            ok = r.returncode == 0
        except subprocess.TimeoutExpired:
            out, ok = 'timeout(3600s)', False
        except Exception as exc:  # 命令都起不来（比如 node_modules 丢了）
            out, ok = f'启动失败：{exc}', False
        print(tail(out), flush=True)
        results.append((name, ok, tail(out, 4)))

    print('\n=== 汇总 ===')
    for name, ok, brief in results:
        print(f'{"✓" if ok else "✗"} {name}' + ('' if ok else f'\n    {brief}'))
    failed = [n for n, ok, _ in results if not ok]
    if failed:
        print(f'\n未通过：{", ".join(failed)}')
        return 1
    print('\n全绿。')
    return 0


if __name__ == '__main__':
    sys.exit(main())

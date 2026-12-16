#!/usr/bin/env python3
"""verify_q68_all_serial.py —— Q68 全部单页验收的串行收口（2026-12-10）

为什么必须串行：56 套并发跑时出现大量「正文 0 字 / 近似白屏 / 找不到输入框」的假红
（render_click 同时启动多个 Chrome + Vite HMR 编译竞争）。串行复跑全部通过。

用法：
  python3 tasknet/scripts/verify_q68_all_serial.py            # 全量
  python3 tasknet/scripts/verify_q68_all_serial.py --from p050 # 从某套开始
"""
import glob
import os
import subprocess
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PAT = os.path.join(ROOT, 'tasknet', 'scripts', 'verify_q68_*.sh')


def main() -> int:
    files = sorted(glob.glob(PAT))
    if '--from' in sys.argv:
        key = sys.argv[sys.argv.index('--from') + 1]
        files = [f for f in files if os.path.basename(f) >= key]
    bad = []
    t0 = time.time()
    for f in files:
        name = os.path.basename(f)
        started = time.time()
        try:
            p = subprocess.run(['bash', f], capture_output=True, text=True, timeout=300)
            rc, out = p.returncode, (p.stdout or '') + (p.stderr or '')
        except subprocess.TimeoutExpired:
            rc, out = -1, 'TIMEOUT'
        if rc != 0:
            lines = [l.strip() for l in out.splitlines() if '❌' in l][:2]
            bad.append((name, lines))
            print(f'  ❌ {name}  {round(time.time() - started, 1)}s  {lines}')
        else:
            print(f'  ✅ {name}  {round(time.time() - started, 1)}s')
    print()
    print(f'总套数 {len(files)}｜失败 {len(bad)}｜耗时 {round(time.time() - t0)}s')
    if bad:
        print('失败清单：')
        for n, l in bad:
            print(' -', n, l)
    return 0 if not bad else 1


if __name__ == '__main__':
    sys.exit(main())

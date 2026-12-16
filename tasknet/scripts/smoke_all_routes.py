#!/usr/bin/env python3
"""Q77 全量 smoke：逐路由渲染，记录正文长度 / 是否近似白屏 / 是否有报错字样。

用 render_click.mjs 单次命中一条路由（--print-text 落文件），串行跑，避免并发造成假红。
用法：python3 tasknet/scripts/smoke_all_routes.py [--limit N] [--only substr]
"""
import subprocess, sys, os, glob, time

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))

def arg(name, default=None):
    if name in sys.argv:
        i = sys.argv.index(name)
        if i + 1 < len(sys.argv):
            return sys.argv[i + 1]
    return default

limit = int(arg('--limit', '0') or 0)
only = arg('--only', '')
routes = [l.strip() for l in open('/tmp/routes.txt', encoding='utf-8') if l.strip()]
if only:
    routes = [r for r in routes if only in r]
if limit:
    routes = routes[:limit]

out_dir = '/tmp/q77-smoke'
os.makedirs(out_dir, exist_ok=True)

rows, bad = [], []
t0 = time.time()
for idx, route in enumerate(routes, 1):
    name = route.replace('/page/', '')
    target = os.path.join(out_dir, name + '.txt')
    try:
        p = subprocess.run(
            ['node', 'tasknet/scripts/render_click.mjs', route, '--wait-before', '900', '--print-text', target],
            cwd=ROOT, capture_output=True, text=True, timeout=90)
        out = (p.stdout or '') + (p.stderr or '')
    except subprocess.TimeoutExpired:
        rows.append((route, -1, 'TIMEOUT'))
        bad.append((route, 'TIMEOUT'))
        continue
    text = ''
    if os.path.exists(target):
        text = open(target, encoding='utf-8', errors='ignore').read()
    n = len(text.strip())
    err = ''
    if '渲染失败' in out or 'NOT_FOUND' in out:
        err = 'render-fail'
    elif n < 200:
        err = 'near-white'
    elif any(k in text for k in ('Cannot read properties', 'is not a function', 'Minified React error')):
        err = 'js-error'
    rows.append((route, n, err))
    if err:
        bad.append((route, err))
    if idx % 25 == 0:
        print(f'  …{idx}/{len(routes)}  {route} n={n}', flush=True)

print(f'\n总路由 {len(rows)}，异常 {len(bad)}，耗时 {time.time()-t0:.0f}s')
for route, err in bad:
    print(f'  FAIL {route}  {err}')
lens = sorted([n for _, n, _ in rows if n > 0])
if lens:
    print(f'正文长度：min={lens[0]} p50={lens[len(lens)//2]} max={lens[-1]}')

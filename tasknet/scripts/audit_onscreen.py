#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""上屏假标识扫描（只读）：344 页逐页真实渲染，用统一正则判页面上是否还有编造标识。
与源码扫描的区别：源码命中含死代码/注释；这里只看用户真正看得见的正文。
用法：python3 tasknet/scripts/audit_onscreen.py [--limit N] [--only substr] [--json out]
"""
import os, sys, json, subprocess, time

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PATTERN = ('[A-Z]{2,5}-20[0-9]{2}-[0-9]{2,5}|DRILL-|DEMO-|演练|示例数据|样例数据|'
           '不代表实际|非真实|未接入主数据')
# 逐个词的报告名（命中时便于定位是哪一类）
WORDS = ['DRILL-', 'DEMO-', '演练', '示例数据', '样例数据', '不代表实际', '非真实', '未接入主数据']


def arg(name, default=''):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


limit = int(arg('--limit', '0') or 0)
only = arg('--only', '')
# S2 落盘口径（i0）：路由清单与页文本落 evidence/audit/，不再依赖 /tmp 残留
AUD = os.path.join(ROOT, 'tasknet', '治理-后续任务总排期-20261211', 'evidence', 'audit')
os.makedirs(AUD, exist_ok=True)
routes = [l.strip() for l in open(os.path.join(AUD, 'routes.txt'), encoding='utf-8') if l.strip()]
if only:
    routes = [r for r in routes if only in r]
if limit:
    routes = routes[:limit]

rows, t0 = [], time.time()
for i, route in enumerate(routes, 1):
    name = route.replace('/page/', '').replace('/', '_')
    txt = os.path.join(AUD, 'onscreen', name + '.txt')
    os.makedirs(os.path.join(AUD, 'onscreen'), exist_ok=True)
    hit, err = '', ''
    try:
        p = subprocess.run(['node', 'tasknet/scripts/render_click.mjs', route, '--wait-before', '900',
                            '--absent', PATTERN, '--print-text', txt],
                           cwd=ROOT, capture_output=True, text=True, timeout=120)
        out = (p.stdout or '') + (p.stderr or '')
        if '仍出现' in out:
            seg = out.split('→')[-1].strip()
            hit = seg.strip('「」 ')
        elif p.returncode != 0:
            err = 'render-fail'
    except subprocess.TimeoutExpired:
        err = 'TIMEOUT'
    n = 0
    if os.path.exists(txt):
        n = len(open(txt, encoding='utf-8', errors='ignore').read().strip())
    rows.append({'path': route, 'text': n, 'hit': hit, 'err': err,
                 'kind': [w for w in WORDS if w in hit] or (['编号'] if hit else [])})
    if i % 10 == 0 or i == len(routes):
        print(f'  …{i}/{len(routes)}  {route}  hit={hit or "-"}')

dirty = [r for r in rows if r['hit']]
bad = [r for r in rows if r['err']]
print(f'路由 {len(rows)}｜上屏有假标识 {len(dirty)}｜渲染异常 {len(bad)}｜耗时 {int(time.time()-t0)}s')
json.dump({'rows': rows, 'dirty': len(dirty), 'bad': len(bad)},
          open(arg('--json', os.path.join(AUD, 'audit_onscreen.json')), 'w'), ensure_ascii=False, indent=1)
print('JSON:', arg('--json', os.path.join(AUD, 'audit_onscreen.json')))

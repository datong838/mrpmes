#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""运行时逐页审计（只读）：每页真实渲染 → 抓它实际发的 /api/tnet 请求 → 回查端点是否真有数据。
用法：python3 tasknet/scripts/audit_runtime.py [--limit N] [--only substr] [--json out]
产出每页一行：正文长度 / tnet 请求数 / 端点 / 端点 total / 判定档
判定档：
  A  零请求（页面一个 /api/tnet 都没发）
  B  有请求但全部端点 total=0（空态页，需确认是否显性空态）
  C  有请求且有端点有数据（接了真数据）
  X  渲染异常/白屏/超时
"""
import os, sys, json, subprocess, urllib.request, urllib.parse, time

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
API = 'http://localhost:8080'
# S2 落盘口径（i0）：所有中间产物落 evidence/audit/（仓内可复跑），不再依赖 /tmp 残留
OUT = os.path.join(ROOT, 'tasknet', '治理-后续任务总排期-20261211', 'evidence', 'audit')
os.makedirs(OUT, exist_ok=True)


def arg(name, default=''):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


limit = int(arg('--limit', '0') or 0)
only = arg('--only', '')
routes = [l.strip() for l in open(os.path.join(OUT, 'routes.txt'), encoding='utf-8') if l.strip()]
if only:
    routes = [r for r in routes if only in r]
if limit:
    routes = routes[:limit]


def ep_total(url):
    """回查端点，返回 (total, ok)。total 取数字字段，取不到就用数组长度。"""
    try:
        u = url if url.startswith('http') else API + url
        # 统一压到 pageSize=1，减轻服务端压力
        p = urllib.parse.urlparse(u)
        q = dict(urllib.parse.parse_qsl(p.query))
        q['pageSize'] = '1'
        u = urllib.parse.urlunparse(p._replace(query=urllib.parse.urlencode(q)))
        with urllib.request.urlopen(u, timeout=15) as r:
            d = json.loads(r.read().decode('utf-8', 'ignore'))
        if isinstance(d, dict):
            for k in ('total', 'totalCount', 'count'):
                if isinstance(d.get(k), (int, float)):
                    return int(d[k]), True
            for k in ('rows', 'items', 'list', 'data'):
                if isinstance(d.get(k), list):
                    return len(d[k]), True
        if isinstance(d, list):
            return len(d), True
        return None, True
    except Exception:
        return None, False


rows = []
t0 = time.time()
for i, route in enumerate(routes, 1):
    name = route.replace('/page/', '').replace('/', '_')
    netp, txtp = f'{OUT}/{name}.net.json', f'{OUT}/{name}.txt'
    rec = {'path': route, 'text': 0, 'net': 0, 'eps': [], 'ep_totals': {}, 'total_max': None, 'grade': '?', 'err': ''}
    try:
        p = subprocess.run(['node', 'tasknet/scripts/render_click.mjs', route, '--wait-before', '900',
                            '--print-net', netp, '--print-text', txtp],
                           cwd=ROOT, capture_output=True, text=True, timeout=120)
        rec['err'] = '' if p.returncode == 0 else ('render-fail' if p.returncode == 1 else 'rc=%d' % p.returncode)
    except subprocess.TimeoutExpired:
        rec['err'] = 'TIMEOUT'
    if os.path.exists(txtp):
        rec['text'] = len(open(txtp, encoding='utf-8', errors='ignore').read().strip())
    if rec['text'] and rec['text'] < 200:
        rec['err'] = rec['err'] or 'near-white'
    eps = []
    if os.path.exists(netp):
        try:
            for x in json.load(open(netp, encoding='utf-8')):
                u = x.get('url', '')
                if '/api/tnet/' in u:
                    u = u.split('localhost:5173')[-1]
                    if u not in eps:
                        eps.append(u)
        except Exception:
            pass
    rec['eps'] = eps
    rec['net'] = len(eps)
    totals = []
    for u in eps[:12]:
        tot, ok = ep_total(u)
        rec['ep_totals'][u] = tot
        if ok and tot is not None:
            totals.append(tot)
    rec['total_max'] = max(totals) if totals else None
    if rec['err']:
        rec['grade'] = 'X'
    elif not eps:
        rec['grade'] = 'A'
    elif rec['total_max'] == 0:
        rec['grade'] = 'B'
    elif rec['total_max'] and rec['total_max'] > 0:
        rec['grade'] = 'C'
    else:
        rec['grade'] = 'B'
    rows.append(rec)
    if i % 10 == 0 or i == len(routes):
        print(f'  …{i}/{len(routes)}  {route}  档={rec["grade"]} 正文={rec["text"]} 端点={rec["net"]}')

# 阶段 2：剔除全局端点（出现在 >25% 页面里的，如 employee-roster 这类壳层请求），按业务端点重定档
from collections import Counter
cnt = Counter()
for r in rows:
    for e in {u.split('?')[0] for u in r['eps']}:
        cnt[e] += 1
thr = max(8, int(len(rows) * 0.25))
global_eps = {e for e, c in cnt.items() if c >= thr}
for r in rows:
    biz = [u for u in r['eps'] if u.split('?')[0] not in global_eps]
    r['biz'] = biz
    tots = [r['ep_totals'].get(u) for u in biz if r['ep_totals'].get(u) is not None]
    r['biz_max'] = max(tots) if tots else None
    if r['err']:
        r['grade2'] = 'X'
    elif not biz:
        r['grade2'] = 'A'
    elif r['biz_max'] and r['biz_max'] > 0:
        r['grade2'] = 'C'
    else:
        r['grade2'] = 'B'
print('全局端点（按出现率剔除）：' + ', '.join(f'{e}({c})' for e, c in cnt.most_common() if e in global_eps))
stat = {}
for r in rows:
    stat[r['grade']] = stat.get(r['grade'], 0) + 1
stat2 = {}
for r in rows:
    stat2[r['grade2']] = stat2.get(r['grade2'], 0) + 1
print('初档 ' + ' '.join(f'{k}={v}' for k, v in sorted(stat.items())))
print('去全局后 ' + ' '.join(f'{k}={v}' for k, v in sorted(stat2.items())))
print(f'路由 {len(rows)}｜分档 ' + ' '.join(f'{k}={v}' for k, v in sorted(stat.items())) + f'｜耗时 {int(time.time()-t0)}s')
json.dump({'rows': rows, 'stat': stat, 'stat2': stat2, 'global_eps': sorted(global_eps)}, open(arg('--json', os.path.join(OUT, 'audit_runtime.json')), 'w'), ensure_ascii=False, indent=1)
print('JSON:', arg('--json', os.path.join(OUT, 'audit_runtime.json')))

#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""建卡前实查：把 71 份节点报告的结构化字段 + 代码/端点/数据库实况落成 facts.json（只读）。

输出：开发任务卡/_build/facts_nodes.json, facts_sys.json
"""
import csv
import glob
import hashlib
import json
import os
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path('/Users/ddt/work/projects/aiagent/mrpmes')
BASE = ROOT / 'tasknet/专题-协同与任务链路设计-20261211'
OUT = BASE / '开发任务卡/_build'
PSQL = ['/Users/ddt/pgenv18/bin/psql', 'postgres://mrpmes@127.0.0.1:5432/mes_shard_01', '-Atc']


def sec(t, start, nxt='\n## '):
    i = t.find(start)
    if i < 0:
        return ''
    i += len(start)
    j = t.find(nxt, i) if nxt else -1
    return t[i:j if j > 0 else len(t)].strip()


def one_line(sec_text, label):
    m = re.search(r'[-*]\s*' + re.escape(label) + r'[^\n：:]*[：:]\s*(.+)', sec_text)
    return m.group(1).strip() if m else ''


def clean_md(s):
    # keep text, drop heavy markup
    s = re.sub(r'\*\*(.+?)\*\*', r'\1', s)
    return s.strip()


# ---------- CSV route/component map ----------
rows = list(csv.DictReader(open(ROOT / 'tasknet/数据契约卡/页面端点映射.csv', encoding='utf-8-sig')))
pages = {}
for r in rows:
    pages.setdefault(r['页面'], []).append(r)

# ---------- server route index ----------
server_routes = {}
route_def_re = re.compile(r"\{\s*path:\s*'([^']+)',\s*method:\s*'([A-Z]+)'")
set_re = re.compile(r"routes\.set\('([A-Z]+) ([^']+)'")
for f in glob.glob(str(ROOT / 'cloud/server/src/page/*.ts')) + glob.glob(str(ROOT / 'cloud/server/src/**/*.ts'), recursive=True):
    if f.endswith('.test.ts') or '/node_modules/' in f:
        continue
    try:
        t = open(f, encoding='utf-8').read()
    except Exception:
        continue
    for m in route_def_re.finditer(t):
        p, method = m.group(1), m.group(2)
        server_routes.setdefault((method, p), os.path.relpath(f, ROOT))
    for m in set_re.finditer(t):
        method, p = m.group(1), m.group(2)
        server_routes.setdefault((method, p), os.path.relpath(f, ROOT))


def norm_endpoint(ep):
    ep = ep.strip().strip('`').strip('"').strip("'")
    ep = ep.split('?')[0]
    if not ep.startswith('/api/'):
        return None
    rest = ep[len('/api/tnet/'):] if ep.startswith('/api/tnet/') else None
    return (ep, rest)


def find_server(rest):
    if not rest:
        return []
    out = []
    if rest.startswith('page/'):
        for method in ('GET', 'POST', 'PATCH', 'PUT', 'DELETE'):
            hit = server_routes.get((method, rest)) or server_routes.get((method, rest.replace('page/', '', 1)))
            if hit:
                out.append(f'{method} {hit}')
    else:
        for method in ('GET', 'POST', 'PATCH', 'PUT', 'DELETE'):
            hit = server_routes.get((method, rest))
            if hit:
                out.append(f'{method} {hit}')
    return sorted(set(out))


# ---------- DB tables + counts ----------
table_list = subprocess.run(PSQL + ["select table_name from information_schema.tables where table_schema='public'"],
                            capture_output=True, text=True).stdout.split()
tables_set = set(table_list)
print('db tables:', len(tables_set))

# ---------- parse 71 node docs ----------
nodes = {}
for f in sorted(glob.glob(str(BASE / '*.md'))):
    name = os.path.basename(f)
    t = open(f, encoding='utf-8').read()
    m = re.search(r'^task:\s*(N\d+)\s*$', t[:400], re.M)
    if not m:
        continue
    nid = m.group(1)
    head = t[:3000]
    h1 = re.search(r'^# (.*)$', t, re.M).group(1).strip()
    route_m = re.search(r'路由[：:]\s*`([^`]+)`', head)
    route = route_m.group(1) if route_m else ''
    page_route = route if route.startswith('/page/') else ('/page/' + route if route else '')
    hits = pages.get(page_route, []) if route else []
    comp_file = next((h['组件文件'] for h in hits if 'Workspace' in h['组件']), hits[0]['组件文件'] if hits else '')
    comp = next((h['组件'] for h in hits if 'Workspace' in h['组件']), hits[0]['组件'] if hits else '')
    csv_endpoints = []
    for h in hits:
        for e in (h.get('端点(静态)') or '').split('|'):
            e = e.strip()
            if e.startswith('/api/'):
                csv_endpoints.append(e)
    csv_has_req = any(h.get('代码里有请求') == 'Y' for h in hits)

    rect = t[t.find('## 页面整改'):] if '## 页面整改' in t else ''
    tri = ''
    mt = re.search(r'三症判定\*\*[：:]\s*([^\n]+)', rect)
    if mt:
        tri = mt.group(1).strip().rstrip('。')

    def bullet(label):
        mm = re.search(r'\*\*' + re.escape(label) + r'[^*]*\*\*[：:]\s*([^\n]+)', rect)
        return clean_md(mm.group(1).strip()) if mm else ''

    # A/B/C sub bullets under 三症判定 (indented)
    tri_detail = {}
    for k, pat in (('A', r'A\s*松弛[^\n]*'), ('B', r'B\s*子模块[^\n]*'), ('C', r'C\s*节点定位[^\n]*')):
        mm = re.search(r'^\s*-\s*' + pat, rect, re.M)
        if mm:
            tri_detail[k] = clean_md(mm.group(0).strip().lstrip('- ').strip())
    wire_m = re.search(r'`?(04-执行记录/线框图-[^`）)\s]+\.html)`?', t)
    wire = wire_m.group(1) if wire_m else ''

    # 端面 read/write endpoints mentioned in report
    doc_eps = []
    for e in re.findall(r'/api/tnet/[A-Za-z0-9_\-/{}$.:]+', t):
        e = e.rstrip('.,;)`\'"')
        # normalize ${...} and {...} placeholders
        doc_eps.append(e)
    all_eps = []
    for e in csv_endpoints + doc_eps:
        if e not in all_eps:
            all_eps.append(e)

    # referenced source files
    refs = sorted(set(re.findall(r'(?:client/renderer/src|cloud/server/src)/[A-Za-z0-9_./\-]+\.(?:tsx?|mjs|cjs)', t)))
    refs_exist = [x for x in refs if (ROOT / x).exists()]
    if not comp_file:
        for x in refs_exist:
            if '/pages/' in x and (x.endswith('Workspace.tsx') or 'Home' in x or x.endswith('Page.tsx')):
                comp_file, comp = x, os.path.basename(x).rsplit('.', 1)[0]
                break

    # q1..q4
    s6 = sec(t, '## 6. 协同设计思考（Q1–Q4）', '\n## 7.')
    q = {}
    for k in ('Q1', 'Q2', 'Q3', 'Q4'):
        mm = re.search(r'-\s*' + k + r'[^\n：:]*[：:]\s*(.+)', s6)
        q[k] = clean_md(mm.group(1).strip()) if mm else ''

    s5 = sec(t, '## ⑤ 定性 + 方案', '\n## 6.')
    def field_block(text, label):
        m = re.search(r'^- ' + label + r'[^\n：:]*[：:]', text, re.M)
        if not m:
            return ''
        start = m.end()
        nxt = re.search(r'^- [^\n]+', text[start:], re.M)
        return text[start:start + nxt.start()].strip() if nxt else text[start:].strip()
    qual_raw = field_block(s5, '定性')
    qual = qual_raw.replace('**', '').replace('*', '').strip()
    plan_raw = field_block(s5, '方案')
    if not plan_raw:
        plan_raw = '\n'.join(ln for ln in s5.split('\n') if re.match(r'^\s+\d+\.|^\s+- ', ln)).strip()
    pending_raw = field_block(s5, '待用户决策')

    s7 = sec(t, '## 7. 数据列表与探查', '\n## 证据')
    lf = {}
    for label in ('实际是否有数据列表', '列表入口/位置', '数据来源端点', '是否有行内点选/详情入口'):
        lf[label] = clean_md(one_line(s7, label))
    intent = sec(t, '## 页面设计意图（新 MES 为何这样设计）', '\n## ⑥')
    review = sec(t, '## ⑥ 方案审查与源头复核', '\n## 页面整改')
    form = one_line(sec(t, '## 0. 形态判定', '\n## ①'), '形态')
    updown = one_line(t[:3000], '前置节点 / 后置节点') or one_line(t[:3000], '前置节点/后置节点')
    checks = one_line(t[:3000], '检查项')

    nodes[nid] = {
        'nid': nid, 'doc': name, 'h1': h1,
        'menu': one_line(t[:3000], '左侧菜单'),
        'route': route, 'page_route': page_route, 'seg': one_line(t[:3000], '页段').split('｜')[0].strip(),
        'chain': sec(t, '## ⑤', '').strip() and '',
        'checks': checks, 'updown': updown, 'form': clean_md(form),
        'qual': qual,
        'plan': clean_md(plan_raw).strip(),
        'pending': clean_md(pending_raw)[:900],
        'q': q, 'list_fields': lf,
        'intent': clean_md(intent)[:1800],
        'review': clean_md(review)[:1400],
        'rectify': {
            'tri': tri, 'detail': tri_detail,
            'stepper': bullet('链路锚定'),
            'points': bullet('整改要点'),
            'r22': bullet('端面与验证'),
            'compact': bullet('紧凑规范'),
            'wire_line': bullet('线框图'),
        },
        'wire': wire,
        'comp': comp, 'comp_file': comp_file,
        'csv_endpoints': csv_endpoints, 'csv_has_req': csv_has_req,
        'doc_endpoints': all_eps,
        'refs_exist': refs_exist[:12],
        'decisions': sorted(set(re.findall(r'D-\d+', t))),
        'sha256': hashlib.sha256(open(f, 'rb').read()).hexdigest(),
    }

# ---------- manual overrides for nodes without own route ----------
OVERRIDES = {
    'N69': {
        'route': 'material-conversion', 'page_route': '/page/material-conversion',
        'comp': 'MaterialConversionWorkspace',
        'comp_file': 'client/renderer/src/pages/d/materialConversionVisual/MaterialConversionWorkspace.tsx',
        'alt_page': '/page/aluminium-exchange（AluminiumExchangePage，旧 D 页；菜单无入口，换棒单真端点 GET/POST page/aluminiumExchange 已挂）',
    },
    'N71': {
        'route': 'expenses', 'page_route': '/page/expenses',
        'comp': 'ExpensesWorkspace',
        'comp_file': 'client/renderer/src/pages/d/expensesVisual/ExpensesWorkspace.tsx',
        'alt_page': '无菜单页签入口（菜单11 7 页签无 FIN-07）；仅 roleViews 步骤链 #expenses / 业务入口标签「办理费用报销」旁路可达',
    },
}
for _nid, _ov in OVERRIDES.items():
    if _nid in nodes:
        nodes[_nid].update(_ov)

# ---------- code facts per node component ----------
SAMPLE_TOKENS = ['张伟', 'DRILL', 'fixtures.json', 'rev: 7', 'rev:7', 'EX-CLEAR', '示例数据', '合成案例', 'useWorkspaceState', 'useState(']
for nid, d in nodes.items():
    cf = d.get('comp_file')
    info = {'file': cf, 'exists': False}
    if cf:
        p = ROOT / cf
        if p.exists():
            t = p.read_text(encoding='utf-8', errors='ignore')
            info.update({
                'exists': True, 'lines': t.count('\n') + 1,
                'fetch_calls': len(re.findall(r'\bfetch\s*\(', t)),
                'http_get': len(re.findall(r'http\.get|http\.post|http\.patch', t)),
                'uses_local_state': 'useWorkspaceState' in t or 'useState(' in t,
                'endpoints_in_src': sorted(set(re.findall(r"/api/(?:tnet/)?[A-Za-z0-9_\-/]+", t)))[:10],
                'sample_hits': [tok for tok in SAMPLE_TOKENS if tok in t],
            })
    d['comp_info'] = info
    # directory scan for written endpoints in component dir? skip

# ---------- endpoint probes (GET only, no placeholders) ----------
import urllib.request, urllib.error

probe_cache = {}
def probe(ep):
    if ep in probe_cache:
        return probe_cache[ep]
    if any(x in ep for x in ('{', '}', '${')):
        probe_cache[ep] = {'status': None, 'note': 'placeholder'}
        return probe_cache[ep]
    url = 'http://127.0.0.1:8080' + ep
    try:
        req = urllib.request.Request(url, headers={'Accept': 'application/json'})
        with urllib.request.urlopen(req, timeout=4) as r:
            body = r.read(400000).decode('utf-8', 'ignore')
            try:
                j = json.loads(body)
                keys = list(j.keys())[:8] if isinstance(j, dict) else ['<array>']
            except Exception:
                keys = []
            probe_cache[ep] = {'status': r.status, 'keys': keys, 'len': len(body)}
    except urllib.error.HTTPError as e:
        probe_cache[ep] = {'status': e.code, 'keys': []}
    except Exception as e:
        probe_cache[ep] = {'status': -1, 'err': str(e)[:80]}
    return probe_cache[ep]

for nid, d in nodes.items():
    eps = {}
    for e in d['csv_endpoints'] + d['doc_endpoints']:
        if e.startswith('/api/tnet/'):
            if e not in eps:
                norm = norm_endpoint(e)
                rest = norm[1] if norm else None
                pr = probe(e) if not any(x in e for x in ('{', '$')) else {'status': None, 'note': 'placeholder'}
                eps[e] = {'probe': pr, 'server': find_server(rest) if rest else []}
    d['endpoints'] = eps

# ---------- DB tables referenced per node ----------
refs_by_node = {}
all_ref = set()
for nid, d in nodes.items():
    txt = (BASE / d['doc']).read_text(encoding='utf-8')
    toks = set(re.findall(r'`([a-z][a-z0-9_]{2,})`', txt))
    hit = sorted(toks & tables_set)
    refs_by_node[nid] = hit
    all_ref |= set(hit)

# exact counts for referenced tables in batches
counts = {}
all_ref = sorted(all_ref)
for i in range(0, len(all_ref), 80):
    batch = all_ref[i:i + 80]
    sql = ' union all '.join(f"select '{tbl}', count(*) from \"{tbl}\"" for tbl in batch)
    p = subprocess.run(PSQL + ['set statement_timeout=120000; ' + sql], capture_output=True, text=True)
    if p.returncode != 0:
        print('count batch err', p.stderr[:300]); continue
    for line in p.stdout.splitlines():
        if '|' in line:
            k, v = line.rsplit('|', 1)
            try:
                counts[k] = int(v)
            except ValueError:
                pass
print('counts fetched:', len(counts), '/', len(all_ref))
for nid, d in nodes.items():
    hit = refs_by_node[nid]
    d['tables'] = [{'name': t, 'rows': counts.get(t)} for t in hit]

# ---------- write facts ----------
OUT.mkdir(parents=True, exist_ok=True)
(OUT / 'facts_nodes.json').write_text(json.dumps(nodes, ensure_ascii=False, indent=1), encoding='utf-8')
(OUT / 'facts_endpoint_probe.json').write_text(json.dumps(probe_cache, ensure_ascii=False, indent=1), encoding='utf-8')

# summary
print('nodes:', len(nodes))
print('missing comp_file:', [k for k, v in nodes.items() if not v['comp_file']])
print('missing wire:', [k for k, v in nodes.items() if not v['wire']])
print('sample N03:', json.dumps({k: (v if not isinstance(v, str) else v[:120]) for k, v in nodes['N03'].items() if k in ('qual', 'comp', 'comp_file', 'wire', 'rectify', 'endpoints', 'tables')}, ensure_ascii=False)[:1800])

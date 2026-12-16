#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""417 页结案审计（只读）：路由 → 组件目录 → 请求/编造/端点触库，输出初判分档。
用法：python3 tasknet/scripts/audit_pages.py [--json out.json] [--md out.md]
不改任何源码；只读 client/renderer/src 与 cloud/server/src。
"""
import re, sys, json, pathlib, argparse

ROOT = pathlib.Path(__file__).resolve().parents[2]
# S2 落盘口径（i0）：产物落 evidence/audit/（仓内可复跑），不再依赖 /tmp 残留
AUD = ROOT / 'tasknet/治理-后续任务总排期-20261211/evidence/audit'
AUD.mkdir(parents=True, exist_ok=True)
FE = ROOT / 'client/renderer/src'
BE = ROOT / 'cloud/server/src'
DOM = FE / 'routes/domains.tsx'

REQ_PAT = re.compile(r'api/tnet|/api/|fetch\(|axios')
FAKE_ID = re.compile(r'\b[A-Z]{2,5}-\d{4}-\d{2,5}\b')
FAKE_TAG = re.compile(r'DEMO-|DRILL-|演练|示例数据|样例数据|不代表实际|非真实|未接入主数据')
DB_HINT = re.compile(r'\bquery\s*\(|\.query\b|SELECT\s+|select\s+|FROM\s+|from\s+"|knex|pool\.|client\.query|db\.', )


def parse_imports(txt):
    m = {}
    for x in re.finditer(r"import\s+(?:(\w+)|\{([^}]*)\})\s+from\s+'\.\./pages/d/([A-Za-z0-9_]+)/", txt):
        default, named, d = x.groups()
        if default:
            m[default] = d
        if named:
            for n in named.split(','):
                n = n.strip().split(' as ')[-1].strip()
                if n:
                    m[n] = d
    return m


def parse_routes(txt, imports):
    pos = [(x.start(), x.group(1)) for x in re.finditer(r"path:\s*'([^']+)'", txt)]
    out = []
    for i, (p0, path) in enumerate(pos):
        end = pos[i + 1][0] if i + 1 < len(pos) else len(txt)
        seg = txt[p0:end]
        t = re.search(r"title:\s*'([^']*)'", seg)
        comps = set(re.findall(r'<([A-Z]\w+)', seg))
        dirs = sorted({imports[c] for c in comps if c in imports})
        out.append({'path': path, 'title': t.group(1) if t else '', 'dirs': dirs,
                    'comps': sorted(c for c in comps if c in imports)})
    return out


def dir_stats(d):
    p = FE / 'pages/d' / d
    if not p.is_dir():
        return {'req': 0, 'fake_id': 0, 'fake_tag': 0, 'files': 0, 'lines': 0, 'samples': []}
    req = fid = ftag = files = lines = 0
    samples = []
    eps = set()
    for f in p.rglob('*'):
        if not f.is_file() or f.suffix not in ('.ts', '.tsx'):
            continue
        files += 1
        try:
            t = f.read_text(encoding='utf-8', errors='ignore')
        except Exception:
            continue
        lines += t.count('\n')
        req += len(REQ_PAT.findall(t))
        eps |= set(re.findall(r"api/tnet/page/([\w\-]+)", t))
        eps |= set(re.findall(r"['\"]page/([\w\-]+)", t))
        a = FAKE_ID.findall(t)
        b = FAKE_TAG.findall(t)
        fid += len(a)
        ftag += len(b)
        for s in (a + b)[:3]:
            if len(samples) < 3:
                samples.append(s)
    return {'req': req, 'fake_id': fid, 'fake_tag': ftag, 'files': files, 'lines': lines, 'samples': samples,
            'ep': sorted(eps)}


def build_endpoint_map():
    """服务端 page 实现：端点名 → 文件（扫 'GET page/<name>' 与 '/api/tnet/page/<name>'）。"""
    m = {}
    if not (BE / 'page').is_dir():
        return m
    for f in (BE / 'page').glob('*.ts'):
        t = f.read_text(encoding='utf-8', errors='ignore')
        names = set(re.findall(r'GET\s+page/([\w\-]+)', t))
        names |= set(re.findall(r"/api/tnet/page/([\w\-]+)", t))
        names |= set(re.findall(r"path:\s*['\"]/?page/([\w\-]+)", t))
        hit = len(DB_HINT.findall(t))
        for n in names:
            m.setdefault(n, {'file': str(f.relative_to(ROOT)), 'db': hit > 0, 'db_hits': hit})
    return m


def server_page(title, epmap):
    """按端点名找服务端 page 实现，判是否触库。"""
    if not title:
        return {'file': '', 'db': None}
    if title in epmap:
        return epmap[title]
    return {'file': '', 'db': None}


def judge_endpoints(eps, epmap):
    if not eps:
        return {'file': '', 'db': None, 'db_hits': 0, 'eps': [], 'noimpl': []}
    files, noimpl, dbany, hits = [], [], False, 0
    for e in eps:
        info = epmap.get(e)
        if not info:
            noimpl.append(e)
            continue
        files.append(info['file'])
        hits += info.get('db_hits', 0)
        dbany = dbany or info.get('db', False)
    return {'file': files[0] if files else '', 'db': dbany if files else None,
            'db_hits': hits, 'eps': eps, 'noimpl': noimpl}


def grade(r):
    if r['req'] == 0:
        return 'A'          # 零请求
    if r['sp_db'] is None:
        return 'B'          # 有请求但找不到服务端实现
    if r['sp_db'] is False:
        return 'B'          # 有请求但端点不触库（疑似假响应）
    if r['fake_id'] + r['fake_tag'] > 0:
        return 'C'          # 触库但源码仍有编造标识
    return 'D'              # 静态看无异常


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--json', default='/tmp/audit_pages.json')
    ap.add_argument('--md', default='')
    a = ap.parse_args()
    if not DOM.exists():
        sys.exit(f'找不到 {DOM}')
    txt = DOM.read_text(encoding='utf-8', errors='ignore')
    imports = parse_imports(txt)
    routes = parse_routes(txt, imports)
    cache = {}
    epmap = build_endpoint_map()
    routes = [r for r in routes if r['path'].startswith('/page/')]
    rows = []
    for r in routes:
        agg = {'req': 0, 'fake_id': 0, 'fake_tag': 0, 'files': 0, 'lines': 0, 'samples': [], 'ep': []}
        for d in r['dirs']:
            if d not in cache:
                cache[d] = dir_stats(d)
            s = cache[d]
            for k in ('req', 'fake_id', 'fake_tag', 'files', 'lines'):
                agg[k] += s[k]
            for e in s.get('ep', []):
                if e not in agg['ep']:
                    agg['ep'].append(e)
            for x in s['samples']:
                if len(agg['samples']) < 3:
                    agg['samples'].append(x)
        sp = judge_endpoints(agg['ep'], epmap)
        row = {'path': r['path'], 'title': r['title'], 'dirs': r['dirs'],
               'req': agg['req'], 'fake_id': agg['fake_id'], 'fake_tag': agg['fake_tag'],
               'files': agg['files'], 'lines': agg['lines'], 'samples': agg['samples'],
               'sp_file': sp['file'], 'sp_db': sp['db'], 'sp_hits': sp.get('db_hits', 0)}
        row['grade'] = grade(row)
        rows.append(row)
    rows.sort(key=lambda x: (x['grade'], -x['req']))
    stat = {}
    for r in rows:
        stat[r['grade']] = stat.get(r['grade'], 0) + 1
    print(f"路由 {len(rows)}｜分档 " + ' '.join(f"{k}={v}" for k, v in sorted(stat.items())))
    print(f"涉及目录 {len(cache)}｜零请求目录 {sum(1 for v in cache.values() if v['req'] == 0)}｜有端点不触库 "
          f"{sum(1 for r in rows if r['sp_db'] is False)}｜找不到服务端 {sum(1 for r in rows if r['sp_db'] is None)}")
    json.dump({'rows': rows, 'stat': stat}, open(a.json, 'w'), ensure_ascii=False, indent=1)
    print('JSON:', a.json)
    if a.md:
        with open(a.md, 'w', encoding='utf-8') as f:
            f.write('| 档 | 路由 | 目录 | 请求 | 假编号 | 假标记 | 端点 | 触库 | 样例 |\n|---|---|---|---|---|---|---|---|---|\n')
            for r in rows:
                f.write(f"| {r['grade']} | `{r['path']}` | {','.join(r['dirs']) or '—'} | {r['req']} | {r['fake_id']} | "
                        f"{r['fake_tag']} | {pathlib.Path(r['sp_file']).name if r['sp_file'] else '—'} | "
                        f"{'是' if r['sp_db'] else ('否' if r['sp_db'] is False else '?')} | {'/'.join(r['samples'])} |\n")
        print('MD:', a.md)


if __name__ == '__main__':
    main()

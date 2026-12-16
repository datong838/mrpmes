#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""S2-i2 每块来源 · 机器对账器（只读）。

方法：对每页的业务端点（recheck.json biz[]）回查响应，收集响应体里的数字全集；
页面块（s2_blocks.json blocks[].text）中的数字，凡能在端点数字全集里找到等值
（含千分位归一）→ 端点块；找不到 → 非端点块（写死/计算，人工待核）。

边界（如实）：端点响应数字集是「可能来源」证据，非充分证据（写死值恰好等于
端点数字会误判端点块）。因此非端点块是**下界**，端点块是**上界**；i2 人工复核
在上下界之间做确认。产物 s2_block_sources.json。

用法：python3 tasknet/scripts/s2_trace_sources.py [--only name]
"""
import os, sys, re, json, argparse
import urllib.request, urllib.parse

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
AUD = os.path.join(ROOT, 'tasknet', '治理-后续任务总排期-20261211', 'evidence', 'audit')
API = 'http://localhost:8080'

NUM = re.compile(r'\d[\d,，.]*')

def norm(nstr):
    """'191,509.88' → 191509.88；'3,460' → 3460"""
    try:
        return float(nstr.replace(',', '').replace('，', '').rstrip('.'))
    except ValueError:
        return None

def walk_nums(d, acc, depth=0):
    if depth > 3:
        return
    if isinstance(d, dict):
        for v in d.values():
            walk_nums(v, acc, depth + 1)
    elif isinstance(d, list):
        for v in d:
            walk_nums(v, acc, depth + 1)
    elif isinstance(d, (int, float)) and not isinstance(d, bool):
        acc.add(float(d))

def fetch_ep_nums(url, cache={}):
    if url in cache:
        return cache[url]
    try:
        u = url if url.startswith('http') else API + url
        p = urllib.parse.urlparse(u)
        q = dict(urllib.parse.parse_qsl(p.query))
        q['pageSize'] = '50'   # 取 50 行样本数字（页面上屏通常 ≤50 行）
        u = urllib.parse.urlunparse(p._replace(query=urllib.parse.urlencode(q)))
        with urllib.request.urlopen(u, timeout=15) as r:
            d = json.loads(r.read().decode('utf-8', 'ignore'))
        acc = set()
        if isinstance(d, dict) and 'code' in d and 'message' in d:
            acc = None  # 错误响应
        else:
            walk_nums(d, acc)
        cache[url] = acc
        return acc
    except Exception:
        cache[url] = None
        return None

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--only', default='')
    a = ap.parse_args()
    blocks = json.load(open(os.path.join(AUD, 's2_blocks.json'), encoding='utf-8'))
    recheck = {x['name']: x for x in json.load(open(os.path.join(AUD, 'recheck.json'), encoding='utf-8'))}
    names = [a.only] if a.only else sorted(blocks)
    out = {}
    for name in names:
        v = blocks[name]
        rc = recheck.get(name) or {}
        # i2 修正：用页面真实请求参数（net.json 原始 URL，含 page/pageSize），
        # 否则页码敏感数据（首页明细行）对不上账。recheck biz 作兜底。
        netp = os.path.join(AUD, name + '.net.json')
        biz = []
        if os.path.exists(netp):
            try:
                for n in json.load(open(netp, encoding='utf-8')):
                    u = n.get('url', '')
                    if '/api/tnet/' in u and 'employee-roster' not in u:
                        biz.append(u.split('localhost:5173')[-1])
            except Exception:
                pass
        biz = sorted(set(biz)) or (rc.get('biz') or [])
        # 端点数字全集
        epnums = set()
        ep_ok = False
        for u in biz:
            acc = fetch_ep_nums(u)
            if acc:
                ep_ok = True
                epnums |= acc
        rows = []
        for b in v['blocks']:
            nums = [norm(m) for m in NUM.findall(b['text'])]
            nums = [n for n in nums if n is not None]
            hit = any(n in epnums for n in nums) if (nums and ep_ok) else False
            rows.append({'text': b['text'], 'nums': nums,
                         'src': 'endpoint' if hit else ('no-ep' if not ep_ok else 'non-ep')})
        n_ep = sum(1 for r in rows if r['src'] == 'endpoint')
        out[name] = {'n_blocks': len(rows), 'n_endpoint': n_ep,
                     'n_non_ep': len(rows) - n_ep, 'blocks': rows}
    fp = os.path.join(AUD, 's2_block_sources.json')
    if a.only:
        all_out = json.load(open(fp, encoding='utf-8')) if os.path.exists(fp) else {}
        all_out.update(out)
        json.dump(all_out, open(fp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    else:
        json.dump(out, open(fp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    tot = sum(v['n_blocks'] for v in out.values())
    epb = sum(v['n_endpoint'] for v in out.values())
    print(f'页数 {len(out)}｜块 {tot}｜端点块 {epb}（{100*epb//max(tot,1)}%）｜非端点块 {tot-epb}')
    print('JSON:', fp)

if __name__ == '__main__':
    main()

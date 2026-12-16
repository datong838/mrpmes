#!/usr/bin/env python3
"""check_page_truncation.py —— 页面「一次拉 200 条冒充全量」体检器

判据（三条同时成立才算截断）：
  1. 页面源码里有写死的 pageSize（>=100），且没有翻页控件（上一页 / 下一页 / setPage）
  2. 该页对应端点响应里有 total
  3. total > 页面写死的 pageSize　→ 真数据被静默丢弃

输出：每个页面一行；截断的汇总在最末尾，退出码 1（有截断）/ 0（无）。

用法：
  python3 tasknet/scripts/check_page_truncation.py            # 全量扫
  python3 tasknet/scripts/check_page_truncation.py --json     # 机器可读
"""
import json
import os
import re
import subprocess
import sys
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PAGES_DIR = os.path.join(ROOT, 'client/renderer/src/pages/d')
HOST = 'http://127.0.0.1:8080'

# 2026-12-10 修盲区：原来只扫 /api/tnet/page/，把 production/demands、material-requisition/list 这类
# 非 page 前缀的真截断全漏了（780 只取 200、4,328 只取 200）。改成扫全部 /api/tnet/ 前缀。
API_RE = re.compile(r"/api/tnet/(?!auth/)[A-Za-z0-9_\-/]+")
PS_RE = re.compile(r"""pageSize['"]?\s*[=:]\s*['"]?(\d{2,4})""")
PAGER_RE = re.compile(r"上一页|下一页|setPage\b|onPageChange")
# 2026-12-10 补第二条盲区：有翻页控件 ≠ 真分页。若请求里根本没带 page 参数，
# 翻页只是在「已经截断的那 200 条」里翻（MaterialRequisition 就是这样）。
REAL_PAGING_RE = re.compile(r"qs\.set\(['\"]page['\"]|[?&]page=\$\{|page:\s*[A-Za-z_$][\w$.]*|page=\$\{")
# 显式声明「这里就是要一次拉这么多，且页面已写清范围」——必须带理由，检查器会打印出来
DECLARED_RE = re.compile(r"PAGE_TRUNCATION_OK:\s*(.+)")


def http_json(url):
    req = urllib.request.Request(url, headers={'Accept': 'application/json'})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode('utf-8'))


def scan():
    rows = []
    for dirpath, _dirnames, filenames in os.walk(PAGES_DIR):
        for fn in filenames:
            if not fn.endswith('.tsx'):
                continue
            path = os.path.join(dirpath, fn)
            try:
                src = open(path, encoding='utf-8').read()
            except OSError:
                continue
            m = PS_RE.search(src)
            if not m:
                continue
            page_size = int(m.group(1))
            if page_size < 100:
                continue
            apis = sorted(set(API_RE.findall(src)))
            if not apis:
                continue
            has_pager = bool(PAGER_RE.search(src))
            real_paging = bool(REAL_PAGING_RE.search(src))
            # 只有「有翻页控件且请求真带 page」才算分页；否则按截断处理
            has_pager = has_pager and real_paging
            declared = DECLARED_RE.search(src)
            declared_reason = declared.group(1).strip() if declared else ''
            rel = os.path.relpath(path, ROOT)
            for api in apis:
                total = None
                note = ''
                try:
                    data = http_json(f'{HOST}{api}?pageSize=1')
                    if isinstance(data, dict):
                        total = data.get('total')
                except Exception as exc:  # noqa: BLE001
                    note = f'请求失败 {type(exc).__name__}'
                rows.append({
                    'file': rel,
                    'api': api,
                    'pageSize': page_size,
                    'hasPager': has_pager,
                    'total': total,
                    'truncated': bool(total is not None and not has_pager and not declared_reason and total > page_size),
                    'declared': declared_reason,
                    'note': note,
                })
    return rows


def main():
    as_json = '--json' in sys.argv
    rows = scan()
    bad = [r for r in rows if r['truncated']]
    if as_json:
        print(json.dumps({'rows': rows, 'truncated': len(bad)}, ensure_ascii=False, indent=2))
    else:
        for r in rows:
            flag = 'TRUNC' if r['truncated'] else ('decl' if r['declared'] else ('pager' if r['hasPager'] else '  ok '))
            total = r['total'] if r['total'] is not None else '?'
            print(f"{flag:5} pageSize={r['pageSize']:<4} total={str(total):>8}  {r['api']:<44} {r['file']} {r['note']}")
        print(f'\n扫描 {len(rows)} 处端点引用，截断 {len(bad)} 处')
        for r in bad:
            print(f"  - {r['api']}  显示 {r['pageSize']} / 真实 {r['total']}  丢 {r['total'] - r['pageSize']}")
        decl = [r for r in rows if r['declared']]
        if decl:
            print(f'\n显式声明（不算截断，理由已写在页面里）：{len(decl)} 处')
            for r in decl:
                print(f"  · {r['api']}  {r['pageSize']}/{r['total']}  {r['declared']}")
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())

#!/usr/bin/env python3
"""
audit_selfconsistency.py — S2 第 13 列「业务数字自洽」的机器初判（只读）

只做一件事：把 344 个路由页的源码里**写死的业务数值**捞出来。
写死 = 字面数字（不是变量、不是 ${} 拼接），因为来自变量的数字不会是字面量。

判据（保守，宁少勿多）：
  1. 命中形态：数字 + 业务单位（吨/kg/件/张/条/套/个/%/元/小时/台/批/人）
  2. 排除：px/ms/版本/年份/日期/精度串（0.1 / 2 / 3 这类单独小数）、属性值（className=/style=）
  3. 排除：注释（// 与 /* */）
  4. 排除：含 ${ 的模板串（动态）
输出：
  --json 明细；--md 摘要表
同页同一单位出现 ≥2 个不同数值 → 标 strong（同指标多值，自洽矛盾强信号）
"""
import argparse, json, pathlib, re, sys
from collections import defaultdict

ROOT = pathlib.Path(__file__).resolve().parents[2]
PAGES = ROOT / 'client/renderer/src/pages/d'

UNIT = r'(?:吨|kg|KG|Kg|件|张|条|套|个|%|元|小时|台|批|人|米|吨位)'
NUM = r'\d[\d,]*(?:\.\d+)?'
PAT = re.compile(rf'({NUM})\s*({UNIT})')
BAD_CTX = re.compile(r'className=|style=|px\b|ms\b|version|Version|width|height|zIndex|flex|grid|rgba?\(|fontSize|opacity|202\d|月份|第\s*\d|step|Step')
DATEISH = re.compile(r'20\d{2}[-/年]\d{1,2}')


def strip_code(line: str) -> str:
    """去注释、去 {...} 表达式、去标签属性，只留可见文本与字符串字面量"""
    out, i, n = [], 0, len(line)
    depth = 0
    in_s = None
    while i < n:
        c = line[i]
        if in_s:
            out.append(c)
            if c == in_s and line[i - 1] != '\\':
                in_s = None
            i += 1
            continue
        if c in '\'"`':
            in_s = c
            out.append(c)
            i += 1
            continue
        if c == '/' and i + 1 < n and line[i + 1] == '/':
            break                      # 行注释，后面全丢
        if c == '{':
            depth += 1
            i += 1
            continue
        if c == '}':
            depth = max(0, depth - 1)
            i += 1
            continue
        if depth == 0:
            out.append(c)
        i += 1
    return ''.join(out)


def scan_file(f: pathlib.Path, page: str, rows: list):
    try:
        lines = f.read_text(encoding='utf-8', errors='ignore').split('\n')
    except Exception:
        return
    in_block = False
    for no, ln in enumerate(lines, 1):
        s = ln
        if in_block:
            if '*/' in s:
                s = s.split('*/', 1)[1]
                in_block = False
            else:
                continue
        while '/*' in s:
            a, b = s.split('/*', 1)
            if '*/' in b:
                s = a + b.split('*/', 1)[1]
            else:
                s = a
                in_block = True
                break
        t = strip_code(s)
        if '${' in t or len(t.strip()) < 2:
            continue
        if DATEISH.search(t):
            continue
        if not re.search(r'[\u4e00-\u9fa5]', t):   # 必须含中文，纯英文/纯数字跳过
            continue
        for m in PAT.finditer(t):
            num, unit = m.group(1), m.group(2)
            # 排除精度串与 id 片段
            if len(num.replace(',', '').split('.')[0]) > 7:
                continue
            if re.fullmatch(r'0\.\d', num):
                continue
            head = t[:m.start()]
            if head.rfind('<') > head.rfind('>'):   # 命中点落在标签内部（属性）→ 排除
                continue
            if BAD_CTX.search(t[max(0, m.start() - 12):m.start()]):
                continue
            ctx = t.strip()[:110]
            rows.append({'page': page, 'file': str(f.relative_to(ROOT)), 'line': no,
                         'num': num, 'unit': unit, 'ctx': ctx})


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--json', default='')
    ap.add_argument('--md', default='')
    ap.add_argument('--dossier', default='/tmp/dossier.json')
    a = ap.parse_args()

    d = json.load(open(a.dossier, encoding='utf-8'))
    pages = {}
    for r in d:
        if r.get('dirs'):
            pages[r['path']] = r['dirs'].split(',')

    rows = []
    for path, dirs in pages.items():
        for dd in dirs:
            base = PAGES / dd
            if not base.is_dir():
                continue
            for f in sorted(base.rglob('*')):
                if f.is_file() and f.suffix in ('.tsx', '.ts'):
                    scan_file(f, path, rows)

    bypage = defaultdict(list)
    for r in rows:
        bypage[r['page']].append(r)

    strong = {}
    for p, rs in bypage.items():
        mu = defaultdict(set)
        for r in rs:
            mu[r['unit'].lower()].add(r['num'].replace(',', ''))
        multi = {u: v for u, v in mu.items() if len(v) >= 2}
        if multi:
            strong[p] = multi

    print(f'扫 {len(pages)} 页｜命中写死业务数值 {len(rows)} 处｜涉及 {len(bypage)} 页')
    print(f'同页同单位 ≥2 个不同数值（自洽矛盾强信号）：{len(strong)} 页')
    dist = defaultdict(int)
    for p, rs in bypage.items():
        dist[min(len(rs), 11)] += 1
    print('每页命中数分布：' + ' '.join(f'{k}{"+" if k==11 else ""}={v}' for k, v in sorted(dist.items())))

    if a.json:
        json.dump({'rows': rows, 'strong': {k: {u: sorted(v) for u, v in m.items()} for k, m in strong.items()}},
                  open(a.json, 'w', encoding='utf-8'), ensure_ascii=False)
    if a.md:
        L = ['task: S2', '', '# 写死业务数值 · 全量初判（S2 第 13 列机器初判）', '',
             f'- 扫 {len(pages)} 页，命中 **{len(rows)}** 处，涉及 **{len(bypage)}** 页',
             f'- 同页同单位 ≥2 值（强信号）**{len(strong)}** 页', '',
             '| 路由 | 命中 | 同单位多值 | 样例（文件:行 · 文本） |', '|---|---|---|---|']
        for p, rs in sorted(bypage.items(), key=lambda x: -len(x[1]))[:80]:
            s0 = rs[0]
            L.append(f"| `{p}` | {len(rs)} | {'是' if p in strong else ''} | `{pathlib.Path(s0['file']).name}:{s0['line']}` {s0['ctx'][:60]} |")
        open(a.md, 'w', encoding='utf-8').write('\n'.join(L) + '\n')
    return 0


if __name__ == '__main__':
    sys.exit(main())

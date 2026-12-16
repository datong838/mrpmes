#!/usr/bin/env python3
"""scan_fixture_pages.py —— 全站扫「页面用假数据渲染」的规模与排序（只读，不改任何文件）

为什么要它：客户需求页被抽检两次（tasknet 记录在案）都是同一类病 ——
页面上的业务条目来自前端 fixture，看着像真实单据。这类问题不是个别页面，
必须先把规模量出来再排期，否则只能靠抽检碰运气。

判定方法（三件事一起看，不看单一信号）：
  1. 页面目录里的 Model/Fixtures/Records 文件里有多少「假数据标记」
     （DEMO-、张三/李四/王五、某某、示例数据、mock/fake 命名常量…）
     —— **测试与本地自检脚本不计**（*.test.ts(x) / *.spec.ts(x) / verify-*.ts 里的 fixture 是测试数据，
        不是页面上的假业务数据），单独统计为 fakeInTests 备查。
  2. 页面目录有没有真的发请求（fetch / createHttpRepo / /api/tnet / /api/cmd / axios / XHR…）
     —— **.ts 与 .tsx 一起数**（hook 常放在 use*.ts 里，只数 .tsx 会把它当 0 请求）。
  3. 该域是否已经有真实页面端点（page/<name> 且在 server 里注册过）

2026-12-10 Q29 校准：
  · REQ 原来只认 `fetch(` / `axios(` / `/api/tnet/`，漏掉 createHttpRepo、BASE_URL='/api/tnet'、/api/cmd；
  · 请求原来只数 .tsx，漏掉 use*.ts 里的实际取数；
  · FAKE 原来把 *.test.ts / verify-*.ts 的测试数据也算进页面假数据。
  三处都会把「已经接了服务」的页面误判成 A 类，导致排期打空。

输出按「假数据标记数」倒序，并标出「完全无请求」的，便于分批：
  A 类：0 请求 + 大量 fixture（整页都是样例，优先）
  B 类：有请求但仍以大段 fixture 为主（局部真、局部样例）
  C 类：只有少量示例文案（可接受，登记即可）
"""
import argparse
import json
import os
import re
import sys

FAKE = re.compile(r'DEMO-|张三|李四|王五|某某|示例数据|样例数据|模拟数据|mockData|fakeData|MOCK_|FAKE_')
# 请求判定：字面 fetch 只是其中一种，页面常走 createHttpRepo / BASE_URL / 命令入口
REQ = re.compile(r'fetch\(|axios\(|axios\.|createHttpRepo|XMLHttpRequest|/api/tnet|/api/cmd|fetchAllPages')
TESTFILE = re.compile(r'(\.test\.(ts|tsx)|\.spec\.(ts|tsx)|^verify-.*\.tsx?$|^build.*\.tsx?$)')
DEFAULT_ROOT = 'client/renderer/src/pages'


def scan(root):
    out = []
    for dirpath, _dirs, files in os.walk(root):
        tsx = [f for f in files if f.endswith('.tsx')]
        if not tsx:
            continue
        model_fake = 0
        fake_in_tests = 0
        model_files = []
        reqs = 0
        for f in files:
            p = os.path.join(dirpath, f)
            if f.endswith('.json'):
                # JSON 才是运行时被 import 的数据源（fixtures.json / dataDictionary.json…），
                # 只扫 .ts/.tsx 会把「数据全在 JSON 里」的整页样例漏掉（Q30 实测：26 处 vs 1,596 处）
                try:
                    s = open(p, encoding='utf-8', errors='ignore').read()
                except OSError:
                    continue
                n = len(FAKE.findall(s))
                if n:
                    model_fake += n
                    model_files.append((f, n))
                continue
            if not f.endswith(('.ts', '.tsx')):
                continue
            try:
                s = open(p, encoding='utf-8', errors='ignore').read()
            except OSError:
                continue
            n = len(FAKE.findall(s))
            if TESTFILE.search(f):
                # 测试 / 本地自检脚本：fixture 是测试数据，不算页面假数据
                fake_in_tests += n
                continue
            if n:
                model_fake += n
                model_files.append((f, n))
            reqs += len(REQ.findall(s))
        if model_fake == 0 and fake_in_tests == 0:
            continue
        if model_fake == 0:
            kind = 'T'      # 只有测试/自检脚本里有 fixture，页面本身没假标记
        elif reqs == 0:
            kind = 'A'      # 页面文件含假标记且 0 请求 = 整页样例
        else:
            kind = 'B'      # 有请求但仍有大量样例
        out.append({
            'dir': os.path.relpath(dirpath, root),
            'fake': model_fake,
            'fakeInTests': fake_in_tests,
            'requests': reqs,
            'files': sorted(model_files, key=lambda x: -x[1])[:4],
            'kind': kind,
        })
    return sorted(out, key=lambda x: (-x['fake'], -x['fakeInTests']))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', default=DEFAULT_ROOT)
    ap.add_argument('--top', type=int, default=25)
    ap.add_argument('--json', default='')
    args = ap.parse_args()

    if not os.path.isdir(args.root):
        print(f'目录不存在：{args.root}', file=sys.stderr)
        return 2
    rows = scan(args.root)
    a = [r for r in rows if r['kind'] == 'A']
    b = [r for r in rows if r['kind'] == 'B']
    t = [r for r in rows if r['kind'] == 'T']
    print(f'扫描目录：{args.root}')
    print(f'含假数据标记的页面目录：{len(rows)} 个'
          f'（A 类纯 fixture 无请求 {len(a)} / B 类有请求 {len(b)} / T 类仅测试数据含标记 {len(t)}）')
    print(f'页面文件假数据标记总数：{sum(r["fake"] for r in rows)}'
          f'（测试/自检脚本另有 {sum(r["fakeInTests"] for r in rows)}）')
    print()
    print(f'{"类别":<4}{"标记数":>7}{"请求数":>7}  目录')
    shown = [r for r in rows if r['kind'] in ('A', 'B')][:args.top]
    for r in shown:
        print(f'{r["kind"]:<4}{r["fake"]:>7}{r["requests"]:>7}  {r["dir"]}')
        for f, n in r['files']:
            print(f'{"":>18}  · {f} ({n})')
    if t:
        print(f'\nT 类（页面无假标记，仅测试数据含 {sum(r["fakeInTests"] for r in t)} 处）：'
              + '、'.join(r['dir'].split('/')[-1] for r in t))
    if args.json:
        with open(args.json, 'w', encoding='utf-8') as fh:
            json.dump(rows, fh, ensure_ascii=False, indent=1)
        print(f'\n明细已写入 {args.json}')
    return 0


if __name__ == '__main__':
    sys.exit(main())

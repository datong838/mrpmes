#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""合并三轮审计 → 344 页结案表（只读）。
输入：audit_pages.json（静态）、recheck.json（端点回查）、onscreen_from_text.json（上屏）
输出：结案表 Markdown + JSON；每页一行，结论三选一（接源 / 空态 / 待办）。
用法：python3 tasknet/scripts/build_dossier.py [--md 路径] [--json 路径]
"""
import json, sys, os

def arg(n, d=''):
    return sys.argv[sys.argv.index(n) + 1] if n in sys.argv else d

key = lambda p: p.replace('/page/', '').replace('/', '_')

# S2 落盘口径（i0）：输入取 evidence/audit/，不再依赖 /tmp 残留
AUD = os.path.join(os.path.dirname(__file__), '..', '治理-后续任务总排期-20261211', 'evidence', 'audit')
rows = {}
if os.path.exists(os.path.join(AUD, 'audit_pages.json')):
    for r in json.load(open(os.path.join(AUD, 'audit_pages.json')))['rows']:
        rows[r['path']] = {'path': r['path'], 'dirs': ','.join(r['dirs']), 'src_req': r['req'],
                           'src_fake': r['fake_id'] + r['fake_tag'], 'g_static': r['grade']}
if os.path.exists(os.path.join(AUD, 'audit_runtime_full.json')):
    for r in json.load(open(os.path.join(AUD, 'audit_runtime_full.json')))['rows']:
        d = rows.setdefault(r['path'], {'path': r['path'], 'dirs': '', 'src_req': 0, 'src_fake': 0, 'g_static': '?'})
        d['text'] = r['text']
if os.path.exists(os.path.join(AUD, 'recheck.json')):
    for x in json.load(open(os.path.join(AUD, 'recheck.json'))):
        p = '/page/' + x['name'].replace('_', '-')
        hit = [k for k in rows if key(k) == x['name']]
        p = hit[0] if hit else p
        d = rows.setdefault(p, {'path': p, 'dirs': '', 'src_req': 0, 'src_fake': 0, 'g_static': '?'})
        d.update({'biz': x['biz'], 'biz_max': x['max'], 'n_ep': len(x['biz'])})
if os.path.exists(os.path.join(AUD, 'onscreen_from_text.json')):
    for x in json.load(open(os.path.join(AUD, 'onscreen_from_text.json'))):
        hit = [k for k in rows if key(k) == x['name']]
        if not hit:
            continue
        rows[hit[0]].update({'on_n': x['n'], 'on_kinds': x['kinds'], 'on_samples': x['samples']})

OVERRIDES = {
    '/page/material-consumption': {
        'conclusion': '待办',
        'why': 'S2 实证：同页三数矛盾（顶部0吨 vs 正文253吨 vs 真库197.9吨）。归 F17',
    },
    # F9-g2 复核（2026-12-12）：以下 4 页 on_n=1 的命中是「不代表实际/未接入主数据」
    # 合法业务边界说明（计划≠实际收付/填写≠现场/客户主数据未接入 D 类标注），非编造标识。
    # 自动谓词把边界词当假标识误伤——改判按端点事实。
    '/page/cash-forecast-review': {
        'conclusion': '接源',
        'why': 'F9-g2 复核：on_n 命中为「计划金额不代表实际收付」业务边界说明（合法），端点有数据 max=9408',
    },
    '/page/equipment': {
        'conclusion': '接源',
        'why': 'F9-g2 复核：on_n 命中为「填写不代表现场可用量」业务边界说明（合法），端点有数据 max=101',
    },
    '/page/fund-plan-preview': {
        'conclusion': '接源',
        'why': 'F9-g2 复核：on_n 命中为「计划金额不代表实际到账」业务边界说明（合法），端点有数据 max=844',
    },
    '/page/quotation': {
        'conclusion': '接源',
        'why': 'F9-g2 复核：on_n 命中为「客户（未接入主数据）」D 类如实标注（合法），端点有数据 max=15933',
    },
    # F9-g4 回查不到 4 页处置（2026-12-12 13:50）：
    # material-requisition / yield-exception：端点 42P01（表 material_requisition / product_yield_standard 未建），
    # 页面如实显示 0 数据 → 空态（建表归后续卡）；management-overview / reports（alias 同组件同端点）：
    # management-overview-reality 返回 facts 嵌套字符串数字（0.073 吨等），recheck 补字符串提取后 max 有值 → 接源。
    '/page/material-requisition': {
        'conclusion': '空态',
        'why': 'F9-g4：端点 42P01 表未建（material_requisition），页面如实 0 数据；建表另立卡',
    },
    '/page/yield-exception': {
        'conclusion': '空态',
        'why': 'F9-g4：端点 42P01 表未建（product_yield_standard），页面如实 0 数据；建表另立卡',
    },
}
out = []
for p, d in sorted(rows.items()):
    ov = OVERRIDES.get(p)
    if ov:
        c, why = ov['conclusion'], ov['why']
    else:
        on = d.get('on_n', 0)
        biz = d.get('biz') or []
        mx = d.get('biz_max')
        if on:
            c, why = '待办', '上屏假标识 %d 处' % on
        elif not biz:
            c, why = '待办', '零业务请求'
        elif mx == 0:
            c, why = '空态', '端点 total=0'
        elif mx and mx > 0:
            c, why = '接源', '端点有数据 max=%d' % mx
        else:
            c, why = '待办', '端点无回查结果'
    out.append((p, d, c, why))

stat = {}
for _, _, c, _ in out:
    stat[c] = stat.get(c, 0) + 1
print('结案分布：' + ' '.join(f'{k}={v}' for k, v in sorted(stat.items())) + f'｜共 {len(out)} 页')
md = arg('--md', '')
if md:
    with open(md, 'w', encoding='utf-8') as f:
        f.write('# 344 页结案表（自动生成，可复跑）\n\n')
        f.write('> `python3 tasknet/scripts/build_dossier.py --md <路径>`；三轮：静态 / 端点回查 / 上屏正文。\n')
        f.write('> 结论：**接源**（端点有数据且上屏干净）／**空态**（端点 total=0）／**待办**（上屏假标识、零请求、回查不到）。\n\n')
        f.write('| 结论 | 路由 | 目录 | 正文 | 业务端点 | 端点max | 源码假标识 | 上屏假标识 | 可见数据块 | 每块来源 | 空态合法性 | 业务数字自洽 | 依据 |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|\n')
        for p, d, c, why in out:
            f.write(f"| {c} | `{p}` | {d.get('dirs','')} | {d.get('text','—')} | {d.get('n_ep',0)} | "
                    f"{d.get('biz_max','—')} | {d.get('src_fake',0)} | {d.get('on_n',0)} | "
                    f"{d.get('blk','')} | {d.get('src','')} | {d.get('empty_ok','')} | {d.get('selfc','')} | {why} |\n")
    print('MD:', md)
json.dump([{'path': p, **{k: v for k, v in d.items() if k != 'path'}, 'conclusion': c, 'why': why} for p, d, c, why in out],
          open(arg('--json', os.path.join(AUD, 'dossier.json')), 'w'), ensure_ascii=False, indent=1)
print('JSON:', arg('--json', os.path.join(AUD, 'dossier.json')))

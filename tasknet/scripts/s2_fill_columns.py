#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""S2 人工列回填器（只改结案表 10–13 列，不改结论/依据列）。

职责边界（用户纪律：不许代填人工结论）：
  本脚本只回填**机器可观测的辅助信息**：
  - 第 10 列 可见数据块：块数 + 声明性描述（来自渲染文本，非判断）
  - 第 11 列 每块来源：只标「块数 N（人工待核）」的占位编号，不判来源真伪
  - 第 12 列 空态合法性：只回填静默 0 计数（来自块提取，非判断）
  - 第 13 列 业务数字自洽：只回填同单位多值信号（页级，非结论）

结论性判定（有真源/无真源/自洽/合法）由 S2 人工列逐页复核后**单独**更新
（见 s2_fill_manual.py，需要人工批次的复核记录作输入）。

用法：python3 tasknet/scripts/s2_fill_columns.py [--table 路径] [--dry]
"""
import os, sys, json, re, argparse

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
AUD = os.path.join(ROOT, 'tasknet', '治理-后续任务总排期-20261211', 'evidence', 'audit')
TABLE = os.path.join(ROOT, 'tasknet', '治理-后续任务总排期-20261211', '04-执行记录', '344页结案表.md')

def name_of(path):
    return path.replace('/page/', '').replace('/', '_')

def fmt_blocks(v):
    if not v:
        return '0 块'
    n = v['n_blocks']
    return f'{n} 块'

def fmt_src(v):
    n = v['n_blocks'] if v else 0
    return f'{n} 块待核' if n else '—'

def fmt_empty(v):
    if not v:
        return '—'
    n = len(v['silent_zero'])
    return f'静默0×{n}' if n else '无0块'

def fmt_selfc(v):
    if not v:
        return '—'
    n = len(v['selfc_same_unit'])
    return f'同单位多值×{n}' if n else '单值'

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--table', default=TABLE)
    ap.add_argument('--dry', action='store_true')
    a = ap.parse_args()
    blocks = json.load(open(os.path.join(AUD, 's2_blocks.json'), encoding='utf-8'))
    lines = open(a.table, encoding='utf-8').read().splitlines()
    out, filled, skipped = [], 0, 0
    for ln in lines:
        if not ln.startswith('|') or '可见数据块' in ln or ln.startswith('|---'):
            out.append(ln)
            continue
        cells = ln.split('|')
        if len(cells) < 15:
            out.append(ln)
            continue
        route = cells[2].strip().strip('`')
        if not route.startswith('/page/'):
            out.append(ln)
            continue
        # cells: ['', 结论, 路由, 目录, 正文, 端点数, max, src_fake, on_n, 块, src, 空, 自洽, 依据, '']
        name = name_of(route)
        v = blocks.get(name)
        cells[9] = f' {fmt_blocks(v)} '
        cells[10] = f' {fmt_src(v)} '
        cells[11] = f' {fmt_empty(v)} '
        cells[12] = f' {fmt_selfc(v)} '
        out.append('|'.join(cells))
        filled += 1
    print(f'回填 {filled} 行｜skipped {skipped}')
    if not a.dry:
        open(a.table, 'w', encoding='utf-8').write('\n'.join(out) + '\n')
        print('written:', a.table)
    else:
        print('dry-run，未写盘')

if __name__ == '__main__':
    main()

#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""S2 人工列辅助提取（只读，供人工核对，不代填结论）。

i1 可见数据块：从 evidence/audit/<page>.txt 提取「数字+单位/金额/百分比」的数据行（剥壳层），
  输出每页的块数与样例，供人工判定块清单。
i3 空态合法性辅助：检出「静默 0」（数字块存在但值为 0/¥0）与显性空态说明句。
i4 自洽辅助：检出同页同单位多值（41 号文第 4 把尺子的文字版）。

用法：
  python3 tasknet/scripts/s2_extract_blocks.py [--page name] [--json out]
产物默认落 evidence/audit/s2_blocks.json
"""
import os, re, sys, json, argparse

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
AUD = os.path.join(ROOT, 'tasknet', '治理-后续任务总排期-20261211', 'evidence', 'audit')

# 数字+单位/百分比/金额（中文数字或阿拉伯，含千分位）
NUM_UNIT = re.compile(
    r'\d[\d,，.]*\s*(吨|kg|公斤|千克|g|支|根|卷|捆|件|套|张|条|个|人|批|次|班|天|月|年|'
    r'万元|元|手|米|m|mm|㎡|行|种|类|%)|¥\s*\d[\d,，.]*')

# 壳层剥离标记（出现即认为其后为页面主体）
SHELL_MARKS = [
    '本页不在页签序列 ｜ 可点上方节点进入对应工作区段',
    '本页所在段',
]
# 段位行本身也是壳层（「本页所在段 批次… ｜ 上游 …」格式）
SEG_ROW = re.compile(r'^(本页不在页签序列|本页所在段|本页不占段位|左侧「.*」域)')

def strip_shell(lines):
    """返回主体行下标起点。壳层判定：先找业务链节点条结束标记，再退段位行。"""
    cut = 0
    for i, l in enumerate(lines):
        if any(m in l for m in SHELL_MARKS):
            cut = max(cut, i + 1)
    # 若没有标记（部分页无业务链条），尝试从「域代码 + 标题」结构定位
    if not cut:
        m = re.compile(r'^[A-Z]{1,3}-\d{2} ?·')
        for i, l in enumerate(lines):
            if m.search(l):
                cut = i
                break
    return cut

def extract(page_txt):
    lines = [l.strip() for l in page_txt.splitlines() if l.strip()]
    cut = strip_shell(lines)
    body = lines[cut:]
    blocks, silent_zero, selfc = [], [], []
    for idx, l in enumerate(body):
        if NUM_UNIT.search(l):
            blocks.append({'line': idx, 'text': l[:120]})
            # 静默 0：块值恰为 0
            if re.search(r'(^|\s)(0|0\.0+|¥\s*0)(\s|吨|kg|公斤|件|套|张|条|个|人|批|次|元|万|$)', l):
                silent_zero.append({'line': idx, 'text': l[:120]})
    # i4 辅助：同单位多值（页面级别信号，非行级）
    units = {}
    for b in blocks:
        for u in NUM_UNIT.findall(b['text']) or []:
            u = (u or '').strip()
            if u:
                units.setdefault(u, []).append(b['text'])
    for u, texts in units.items():
        if len(texts) >= 3:
            selfc.append({'unit': u, 'n': len(texts), 'samples': texts[:5]})
    return {'n_blocks': len(blocks), 'blocks': blocks, 'silent_zero': silent_zero, 'selfc_same_unit': selfc}

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--page', default='')
    ap.add_argument('--json', default=os.path.join(AUD, 's2_blocks.json'))
    a = ap.parse_args()
    pages = [a.page] if a.page else sorted(f[:-4] for f in os.listdir(AUD) if f.endswith('.txt') and '/' not in f)
    out = {}
    for name in pages:
        fp = os.path.join(AUD, name + '.txt')
        if not os.path.exists(fp):
            continue
        out[name] = extract(open(fp, encoding='utf-8', errors='ignore').read())
    json.dump(out, open(a.json, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    total = sum(v['n_blocks'] for v in out.values())
    sz = sum(len(v['silent_zero']) for v in out.values())
    sc = sum(len(v['selfc_same_unit']) for v in out.values())
    print(f'页数 {len(out)}｜数据块总数 {total}｜静默0块 {sz}｜同单位多值页信号 {sc}')
    print('JSON:', a.json)

if __name__ == '__main__':
    main()

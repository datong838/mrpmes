# -*- coding: utf-8 -*-
r"""
911 码值三条派生规则的全量落地（离线，只读本地快照 CSV，不连库）

D1  clrkdml.rkms        -> goods_receipt.receipt_mode   (planned / unplanned)   依据 clrkdnr.cgdh
D2  employeeStation.dataType -> employment_assignment_scope 区间 (valid_from / valid_to)
D3  cljhcgdnr.priceType -> price_rule_revision.price_basis (kg / meter / piece)

输出：D:\MES\线上数据\数据\派生\*.csv   （utf-8-sig，可直接给导入器读）
"""
import csv, os, collections, sys

BASE = r'D:\MES\线上数据\数据'
OUT = os.path.join(BASE, '派生')
os.makedirs(OUT, exist_ok=True)


def rd(name):
    with open(os.path.join(BASE, name), encoding='utf-8-sig', newline='') as fh:
        return list(csv.DictReader(fh))


def wr(name, header, rows):
    p = os.path.join(OUT, name)
    with open(p, 'w', encoding='utf-8-sig', newline='') as fh:
        w = csv.writer(fh)
        w.writerow(header)
        w.writerows(rows)
    print('  写出 %-22s %6d 行 -> %s' % (name, len(rows), p))


# ---------------- D1 receipt_mode ----------------
def d1():
    hdr = rd('clrkdml.csv')
    det = rd('clrkdnr.csv')
    yes, no = collections.Counter(), collections.Counter()
    for r in det:
        k = r['rkdh'].strip()
        if r['cgdh'].strip():
            yes[k] += 1
        else:
            no[k] += 1
    out, stat = [], collections.Counter()
    for h in hdr:
        k = h['rkdh'].strip()
        a, b = yes.get(k, 0), no.get(k, 0)
        if a == 0 and b == 0:
            mode, note = '', '无明细行，无法判定'
            stat['无明细'] += 1
        elif a > 0 and b > 0:
            mode, note = 'planned', '混合单(部分行无采购单号)，需人工复核'
            stat['planned(混合)'] += 1
        elif a > 0:
            mode, note = 'planned', ''
            stat['planned'] += 1
        else:
            mode, note = 'unplanned', '全部明细无采购单号'
            stat['unplanned'] += 1
        out.append([k, h['gysdm'].strip(), h['rksj'][:10], h['je'].strip(),
                    h['rkms'].strip(), mode, a, b, note])
    wr('receipt_mode.csv',
       ['rkdh', 'gysdm', 'rksj', 'je', 'rkms_原值', 'receipt_mode', '有采购单明细数', '无采购单明细数', '备注'],
       out)
    print('    D1 分布:', dict(stat))
    return stat


# ---------------- D2 employment_assignment_scope ----------------
def d2():
    rows = rd('employeeStation.csv')
    emp = {r['ygdm'].strip(): r for r in rd('pubygxx.csv')}
    # 最后报工日期（离职人员的结束日兜底之一）
    lastpw = {}
    for fn in os.listdir(BASE):
        if fn.startswith('produceWorkers-') and fn.endswith('.csv'):
            for row in rd(fn):
                w = row.get('workerCode', '').strip()
                st = row.get('startTime', '').strip()
                if w and st and (w not in lastpw or st > lastpw[w]):
                    lastpw[w] = st
    by = collections.defaultdict(list)
    for r in rows:
        by[r['ygdm'].strip()].append(r)
    out = []
    stat = collections.Counter()
    for yg, vs in by.items():
        vs.sort(key=lambda x: (x['stationDate'].strip(), x['stationId'].strip(),
                               0 if x['dataType'].strip() == '0' else 1))
        # 同日 0/1 时先关后开：库内 12 例「1, 0, 1」的 0 与后一个 1 是同一天（当天离岗当天复岗）
        open_scope = None
        seq = 0
        for r in vs:
            dt = r['dataType'].strip()
            sid = r['stationId'].strip()
            d = r['stationDate'][:10]
            if dt == '1':
                if open_scope is not None:  # 上一段未关闭就换岗 -> 视为同日关闭
                    open_scope['valid_to'] = d
                    stat['未关闭即换岗(补关闭)'] += 1
                seq += 1
                open_scope = {'ygdm': yg, 'seq': seq, 'position_id': sid,
                              'valid_from': d, 'valid_to': '', 'closed': 0}
                out.append(open_scope)
                stat['开区间'] += 1
            elif dt == '0':
                if open_scope is not None and open_scope['position_id'] == sid:
                    open_scope['valid_to'] = d
                    open_scope['closed'] = 1
                    open_scope = None
                    stat['关区间'] += 1
                else:
                    stat['孤立0记录'] += 1
    # 未关闭区间的 valid_to 兜底：离职人员系统只改 pubygxx.yesornotinjob，不写 dataType=0
    for o in out:
        o['valid_to_sug'], o['src'] = o['valid_to'], ('stationDate(0记录)' if o['closed'] else '')
        if o['closed']:
            continue
        e = emp.get(o['ygdm'], {})
        if e.get('yesornotinjob', '').strip() == '0':
            lt = e.get('lastTransDate', '').strip()
            if lt:
                o['valid_to_sug'], o['src'] = lt[:10], 'lastTransDate(离职异动日)'
                stat['兜底:lastTransDate'] += 1
            elif o['ygdm'] in lastpw:
                o['valid_to_sug'], o['src'] = lastpw[o['ygdm']][:10], '最后报工日(推断)'
                stat['兜底:最后报工'] += 1
            else:
                o['src'] = '离职但无任何结束日线索(留空)'
                stat['离职无结束日'] += 1
        else:
            o['src'] = '在职至今(留空)'
            stat['在职未关闭'] += 1
    wr('employment_scope.csv',
       ['ygdm', 'seq', 'position_id', 'valid_from', 'valid_to', 'valid_to_建议', '结束日来源', '是否已关闭'],
       [[o['ygdm'], o['seq'], o['position_id'], o['valid_from'], o['valid_to'],
         o['valid_to_sug'], o['src'], o['closed']] for o in out])
    print('    D2 分布:', dict(stat))
    return stat


# ---------------- D3 price_basis ----------------
KG = {'kg', 'KG', '公斤', '千克'}
M = {'米', 'M', 'm'}


def d3():
    rows = rd('cljhcgdnr.csv')
    out, stat = [], collections.Counter()
    for i, r in enumerate(rows, 1):
        pt = r['priceType'].strip()
        u = r['jldw'].strip()
        if pt == '3':
            basis, why = 'kg', '3=吨加工费'
        elif pt == '1':
            if u in KG:
                basis, why = 'kg', '1=价格(计量)，单位 kg'
            elif u in M:
                basis, why = 'meter', '1=价格(计量)，单位 米'
            else:
                basis, why = 'piece', '1=价格(计量)，按件类单位'
        else:
            basis, why = '', 'priceType 非 1/3，未定'
        stat[(pt, basis)] += 1
        out.append([i, r['cgdh'].strip(), r['cldm'].strip(), r['jldw'].strip(),
                    pt, basis, r['cgxj'].strip(), why])
    wr('price_basis.csv',
       ['行号', 'cgdh', 'cldm', 'jldw', 'priceType_原值', 'price_basis', 'cgxj', '依据'],
       out)
    print('    D3 分布:', {('%s->%s' % k): v for k, v in stat.items()})
    return stat


if __name__ == '__main__':
    print('== D1 入库计划性')
    d1()
    print('== D2 岗位任职区间')
    d2()
    print('== D3 定价基准')
    d3()
    print('完成')

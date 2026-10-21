# -*- coding: utf-8 -*-
"""
parse_dfm_tree.py -- 结构化解析 XDAPP.exe 内的 DFM(TPF0) 二进制块，
还原每个窗体的【完整控件树】：控件类名 + 实例名 + Left/Top/Width/Height + Caption/Text/Hint/FieldName/Items。
用途：离线重建 UI 线框图 + 控件级功能清单（不登录、不点界面、不连库）。
纯只读：只读 E:\\MES\\XDAPP.exe，只写 D:\\MES。
"""
import os, re, json, struct, csv, collections

EXE = r"E:\MES\XDAPP.exe"
OUT = r"D:\MES\MES客户端解析\窗体解析"

def rd_str(b, p):
    n = b[p]; p += 1
    if n == 0xFF:
        n = struct.unpack_from('<i', b, p)[0]; p += 4
    s = b[p:p+n].decode('latin-1', 'replace'); p += n
    return s, p

def rd_val(b, p, hi):
    t = b[p]; p += 1
    if t == 0:  return ('null', None), p
    if t == 1:  # vaList
        vals = []
        while p < hi and b[p] != 0:
            (vt, vv), p = rd_val(b, p, hi); vals.append(vv)
        p += 1
        return ('list', vals), p
    if t == 2:  return ('int', struct.unpack_from('<b', b, p)[0]), p+1
    if t == 3:  return ('int', struct.unpack_from('<h', b, p)[0]), p+2
    if t == 4:  return ('int', struct.unpack_from('<i', b, p)[0]), p+4
    if t == 5:  return ('ext', None), p+10
    if t == 6:  # vaString (1B len, GBK)
        n = b[p]; p += 1; s = b[p:p+n].decode('gbk', 'replace'); p += n
        return ('str', s), p
    if t == 7:  # vaIdent
        n = b[p]; p += 1; s = b[p:p+n].decode('latin-1', 'replace'); p += n
        return ('ident', s), p
    if t == 8:  return ('bool', False), p
    if t == 9:  return ('bool', True), p
    if t == 10: # vaBinary
        n = struct.unpack_from('<i', b, p)[0]; p += 4 + n
        return ('bin', n), p
    if t == 11: # vaSet
        mem = []
        while p < hi and b[p] != 0:
            s, p = rd_str(b, p); mem.append(s)
        p += 1
        return ('set', mem), p
    if t == 12: # vaLString (4B len, GBK/ANSI)
        n = struct.unpack_from('<i', b, p)[0]; p += 4
        s = b[p:p+n].decode('gbk', 'replace'); p += n
        return ('lstr', s), p
    if t == 13: return ('nil', None), p
    if t == 14: # vaCollection —— 元素无类名：`<01> <props> <00>` * N，集合以 <00> 结束
        items = []
        while p < hi:
            if b[p] == 0:
                p += 1; break
            if b[p] == 1:
                p += 1
            props = {}
            while p < hi and b[p] != 0:
                pn, p = rd_str(b, p)
                (vt, vv), p = rd_val(b, p, hi)
                props[pn] = vv
            if p < hi:
                p += 1  # 消费元素属性结束符 0x00
            items.append(props)
        return ('coll', items), p
    if t == 15: return ('single', None), p+4
    if t == 16: return ('cur', None), p+8
    if t == 17: return ('double', None), p+8
    if t == 18: # 本程序：UnicodeString (4B 字符数 + UTF-16LE)
        n = struct.unpack_from('<i', b, p)[0]; p += 4
        s = b[p:p+2*n].decode('utf-16le', 'replace'); p += 2*n
        return ('wstr', s), p
    if t == 19: return ('int64', struct.unpack_from('<q', b, p)[0]), p+8
    if t == 20:
        n = struct.unpack_from('<i', b, p)[0]; p += 4
        s = b[p:p+n].decode('utf-8', 'replace'); p += n
        return ('utf8', s), p
    if t == 21:
        n = struct.unpack_from('<i', b, p)[0]; p += 4
        s = b[p:p+n].decode('utf-8', 'replace'); p += n
        return ('utf8', s), p
    raise ValueError('bad type %d @0x%x' % (t, p-1))

def rd_obj(b, p, hi):
    cls, p = rd_str(b, p)
    name, p = rd_str(b, p)
    obj = {'class': cls, 'name': name, 'props': {}, 'children': []}
    while p < hi:
        if b[p] == 0:
            p += 1; break
        pn, p = rd_str(b, p)
        (vt, vv), p = rd_val(b, p, hi)
        obj['props'][pn] = vv
    while p < hi:
        if b[p] == 0:
            p += 1; break
        ch, p = rd_obj(b, p, hi)
        obj['children'].append(ch)
    return obj, p

KEEP = ('Left','Top','Width','Height','ClientWidth','ClientHeight','Caption','Text',
        'Hint','FieldName','Items','Lines','Strings','DataSource','Title.Caption')

def walk(o, out):
    pr = o['props']
    out.append({
        'class': o['class'], 'name': o['name'],
        'left': pr.get('Left'), 'top': pr.get('Top'),
        'width': pr.get('Width'), 'height': pr.get('Height'),
        'caption': pr.get('Caption') or pr.get('Text') or '',
        'hint': pr.get('Hint') or '',
        'field': pr.get('FieldName') or '',
        'items': pr.get('Items') or pr.get('Lines') or pr.get('Strings'),
        'datasource': pr.get('DataSource') or '',
    })
    # 集合型属性（如 DBGrid.Columns / CoolBar.Bands）：展开成伪控件，保留 FieldName/Title
    for pn, pv in pr.items():
        if isinstance(pv, list) and pv and isinstance(pv[0], dict):
            for it in pv:
                out.append({
                    'class': '%s.CollectionItem' % o['class'], 'name': pn,
                    'left': None, 'top': None, 'width': it.get('Width'), 'height': None,
                    'caption': it.get('Title.Caption') or it.get('Caption') or '',
                    'hint': '', 'field': it.get('FieldName') or '',
                    'items': None, 'datasource': '',
                })
    for c in o['children']:
        walk(c, out)

def main():
    data = open(EXE, 'rb').read()
    offs = []
    i = data.find(b'TPF0')
    while i != -1:
        offs.append(i); i = data.find(b'TPF0', i+1)

    forms = {}
    ok = 0; fail = 0; rep = []
    for idx, off in enumerate(offs):
        hi = offs[idx+1] if idx+1 < len(offs) else len(data)
        try:
            cls, p0 = rd_str(data, off+4)
            if not re.match(r'^T[A-Za-z]\w*$', cls):
                continue
            root, pend = rd_obj(data, off+4, hi)
            # 校验：解析应基本吃掉本块
            # 相邻块之间可能有少量尾部字节；差异过大视为失败
            gap = hi - pend
            if gap > 64 and gap > 0.05*(hi-off):
                fail += 1; rep.append('%-40s desync gap=%d' % (cls, gap)); continue
            if root['class'] != cls:
                root['class'] = cls
            ctrl = []
            walk(root, ctrl)
            pr = root['props']
            forms[cls] = {
                'form_class': cls,
                'instance': root['name'],
                'caption': pr.get('Caption') or pr.get('Text') or '',
                'client_width': pr.get('ClientWidth') or pr.get('Width'),
                'client_height': pr.get('ClientHeight') or pr.get('Height'),
                'n_controls': len(ctrl),
                'controls': ctrl,
            }
            ok += 1
        except Exception as e:
            fail += 1; rep.append('%-40s ERR %s' % (cls if 'cls' in dir() else '?', e))

    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, 'form_controls.json'), 'w', encoding='utf-8') as f:
        json.dump(forms, f, ensure_ascii=False)

    # 汇总
    rows = []
    cls_counter = collections.Counter()
    for fc, d in forms.items():
        cc = collections.Counter(c['class'] for c in d['controls'])
        cls_counter.update(cc)
        rows.append([
            fc, d['caption'], d['n_controls'],
            cc.get('TButton',0)+cc.get('TBitBtn',0)+cc.get('TSpeedButton',0)+cc.get('TToolButton',0),
            cc.get('TEdit',0)+cc.get('TMaskEdit',0)+cc.get('TDBEdit',0)+cc.get('TComboBox',0)+cc.get('TDBComboBox',0),
            cc.get('TLabel',0)+cc.get('TDBText',0),
            cc.get('TDBGrid',0)+cc.get('TStringGrid',0)+cc.get('TGrid',0),
            cc.get('TTabSheet',0)+cc.get('TPageControl',0),
            d['client_width'], d['client_height'],
        ])
    rows.sort(key=lambda r: -r[2])
    with open(os.path.join(OUT, 'form_controls_summary.csv'), 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f)
        w.writerow(['form_class','caption','n_controls','n_buttons','n_inputs','n_labels','n_grids','n_tabs','w','h'])
        w.writerows(rows)

    with open(os.path.join(OUT, '_parse_report.txt'), 'w', encoding='utf-8') as f:
        f.write('READ ONLY local parse of E:\\MES\\XDAPP.exe\n')
        f.write('TPF0 blocks=%d  parsed_ok=%d  failed=%d\n' % (len(offs), ok, fail))
        f.write('total controls=%d  distinct control classes=%d\n'
                % (sum(d['n_controls'] for d in forms.values()), len(cls_counter)))
        f.write('\n== top control classes ==\n')
        for k, v in cls_counter.most_common(40):
            f.write('  %-22s %d\n' % (k, v))
        f.write('\n== failures/desync ==\n')
        for r in rep[:60]:
            f.write('  ' + r + '\n')
        f.write('\n== top-20 forms by controls ==\n')
        for r in rows[:20]:
            f.write('  %-36s ctrl=%-5d %s\n' % (r[0], r[2], r[1]))
    print('ok=%d fail=%d controls=%d classes=%d' %
          (ok, fail, sum(d['n_controls'] for d in forms.values()), len(cls_counter)))
    print('done ->', OUT)

if __name__ == '__main__':
    main()

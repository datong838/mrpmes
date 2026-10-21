# -*- coding: utf-8 -*-
"""
render_wireframe.py -- 用 DFM 解析出的真实控件坐标，离线渲染窗体线框图(SVG)。
复用 parse_dfm_tree.py 的解析器；纯只读，只写 D:\\MES。
用法: python render_wireframe.py Tfrmkhdd [另一个窗体类名...]
"""
import os, sys, re, html
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import parse_dfm_tree as P

EXE = r"E:\MES\XDAPP.exe"
OUT = r"D:\MES\MES客户端解析\窗体解析\线框图"
os.makedirs(OUT, exist_ok=True)

# 控件样式: (填充, 描边, 文字色)
STYLE = {
    'TLabel':       ('none', 'none', '#334155'),
    'TEdit':        ('#ffffff', '#94a3b8', '#0f172a'),
    'TMaskEdit':    ('#ffffff', '#94a3b8', '#0f172a'),
    'TDBEdit':      ('#ffffff', '#94a3b8', '#0f172a'),
    'TComboBox':    ('#ffffff', '#94a3b8', '#0f172a'),
    'TDBLookupComboBox': ('#ffffff', '#94a3b8', '#0f172a'),
    'TMemo':        ('#ffffff', '#94a3b8', '#0f172a'),
    'TRichEdit':    ('#ffffff', '#94a3b8', '#0f172a'),
    'TCheckBox':    ('none', 'none', '#0f172a'),
    'TRadioButton': ('none', 'none', '#0f172a'),
    'TButton':      ('#e2e8f0', '#94a3b8', '#0f172a'),
    'TBitBtn':      ('#e2e8f0', '#94a3b8', '#0f172a'),
    'TSpeedButton': ('#f1f5f9', '#cbd5e1', '#0f172a'),
    'TToolButton':  ('#f8fafc', '#e2e8f0', '#334155'),
    'TPanel':       ('#f8fafc', '#e2e8f0', '#334155'),
    'TGroupBox':    ('none', '#cbd5e1', '#334155'),
    'TToolBar':     ('#f1f5f9', '#e2e8f0', '#334155'),
    'TCoolBar':     ('#f1f5f9', '#e2e8f0', '#334155'),
    'TPageControl': ('#f8fafc', '#cbd5e1', '#334155'),
    'TTabSheet':    ('#ffffff', '#cbd5e1', '#334155'),
    'TScrollBox':   ('#ffffff', '#e2e8f0', '#334155'),
    'TDBGrid':      ('#ffffff', '#94a3b8', '#0f172a'),
    'TStringGrid':  ('#ffffff', '#94a3b8', '#0f172a'),
    'TImage':       ('#f1f5f9', '#cbd5e1', '#94a3b8'),
    'TClientDataSet': ('none', 'none', 'none'),
    'TDataSource':  ('none', 'none', 'none'),
    'TADODataSet':  ('none', 'none', 'none'),
    'TADOStoredProc': ('none', 'none', 'none'),
    'TADOQuery':    ('none', 'none', 'none'),
    'TADOCommand':  ('none', 'none', 'none'),
}
SKIP = ('TDataSource','TADODataSet','TADOStoredProc','TADOQuery','TADOCommand',
        'TClientDataSet','TImageList','TOpenDialog','TFontDialog','TColorDialog',
        'TPopupMenu','TMainMenu','TTimer','TSaveDialog','TPrintDialog','TField',
        'TIntegerField','TStringField','TBCDField','TFloatField','TDateTimeField')

def esc(s):
    return html.escape(s or '', quote=True)

def render(root, fw, fh, title):
    W = fw or 1000; H = fh or 700
    out = []
    out.append('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" width="%d" height="%d" '
               'font-family="Segoe UI, Microsoft YaHei, sans-serif">' % (W, H, W, H))
    out.append('<rect x="0" y="0" width="%d" height="%d" fill="#ffffff" stroke="#cbd5e1"/>' % (W, H))

    def draw(o, ox, oy, depth):
        pr = o['props']
        cls = o['class']
        if cls in SKIP:
            return
        L = pr.get('Left'); T = pr.get('Top'); Wi = pr.get('Width'); He = pr.get('Height')
        if pr.get('Visible') is False:
            return
        x = ox + (L if isinstance(L, (int, float)) else 0)
        y = oy + (T if isinstance(T, (int, float)) else 0)
        w = Wi if isinstance(Wi, (int, float)) else None
        h = He if isinstance(He, (int, float)) else None
        cap = pr.get('Caption') or pr.get('Text') or ''
        fill, stroke, tx = STYLE.get(cls, ('#ffffff', '#cbd5e1', '#334155'))
        if len(cls) > 40:
            return
        if cls == 'TTabSheet':
            cap = pr.get('Caption') or ''
        if w and h and 0 < w < 4000 and 0 < h < 3000:
            out.append('<rect x="%d" y="%d" width="%d" height="%d" rx="2" fill="%s" stroke="%s"/>'
                       % (x, y, w, h, fill, stroke))
        # 网格列头
        colls = [v for k, v in pr.items() if isinstance(v, list) and v and isinstance(v[0], dict)]
        if colls and w and h:
            cx = x
            for it in colls[0][:24]:
                cw = it.get('Width') or 90
                cap2 = it.get('Title.Caption') or it.get('FieldName') or ''
                out.append('<rect x="%d" y="%d" width="%d" height="18" fill="#f1f5f9" stroke="#cbd5e1"/>' % (cx, y, cw))
                out.append('<text x="%d" y="%d" font-size="10" fill="#334155">%s</text>' % (cx+3, y+13, esc(cap2[:12])))
                cx += cw
        if cap and cls not in ('TDataSource',):
            fs = 11 if cls in ('TLabel','TCheckBox','TRadioButton','TToolButton') else 10
            ty = y + (min(h, 14) if h else 12) - 2
            out.append('<text x="%d" y="%d" font-size="%d" fill="%s" font-weight="%s">%s</text>'
                       % (x+2, ty, fs, tx, '600' if cls in ('TButton','TBitBtn','TGroupBox','TTabSheet','TPageControl') else '400', esc(cap[:30])))
        # 名字（控件标识），仅当无 caption
        if not cap and cls in ('TEdit','TComboBox','TMemo') and w and h:
            out.append('<text x="%d" y="%d" font-size="9" fill="#94a3b8">%s</text>' % (x+3, y+min(h,12), esc(o['name'][:16])))
        for c in o['children']:
            draw(c, x, y, depth+1)

    for c in root['children']:
        draw(c, 0, 0, 0)
    out.append('</svg>')
    return '\n'.join(out)

def main():
    targets = sys.argv[1:] or ['Tfrmkhdd']
    data = open(EXE, 'rb').read()
    offs = []
    i = data.find(b'TPF0')
    while i != -1:
        offs.append(i); i = data.find(b'TPF0', i+1)
    idx = {}
    for k, off in enumerate(offs):
        hi = offs[k+1] if k+1 < len(offs) else len(data)
        cls, _ = P.rd_str(data, off+4)
        idx.setdefault(cls, (off, hi))
    manifest = []
    for t in targets:
        if t not in idx:
            print('not found:', t); continue
        off, hi = idx[t]
        root, _ = P.rd_obj(data, off+4, hi)
        pr = root['props']
        fw = pr.get('ClientWidth') or pr.get('Width') or 1000
        fh = pr.get('ClientHeight') or pr.get('Height') or 700
        svg = render(root, fw, fh, t)
        fn = os.path.join(OUT, t + '.svg')
        open(fn, 'w', encoding='utf-8').write(svg)
        manifest.append((t, pr.get('Caption') or '', fw, fh))
        print('rendered %-28s %sx%s -> %s' % (t, fw, fh, fn))

if __name__ == '__main__':
    main()

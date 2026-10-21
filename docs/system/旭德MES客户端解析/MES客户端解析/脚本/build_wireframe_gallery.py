# -*- coding: utf-8 -*-
"""
build_wireframe_gallery.py -- 批量渲染关键窗体线框图，并生成可浏览的 HTML 画廊。
纯只读（读 XDAPP.exe + 本地 JSON），只写 D:\\MES。
"""
import os, sys, csv, json, html
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import parse_dfm_tree as P
import render_wireframe as R
import lightbox

EXE = r"E:\MES\XDAPP.exe"
BASE = r"D:\MES\MES客户端解析\窗体解析"
OUT = os.path.join(BASE, '线框图')
os.makedirs(OUT, exist_ok=True)
MIN_CTRL = 18   # 只渲染控件数 >= 阈值的窗体（有实际界面）

def main():
    cat = {r['form_class']: r for r in csv.DictReader(open(os.path.join(BASE,'form_catalogue.csv'),encoding='utf-8-sig'))}
    fc_json = json.load(open(os.path.join(BASE,'form_controls.json'), encoding='utf-8'))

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

    targets = sorted([fc for fc, f in fc_json.items() if f['n_controls'] >= MIN_CTRL
                      and f['caption']],
                     key=lambda x: -fc_json[x]['n_controls'])
    print('待渲染窗体:', len(targets))
    made = []
    for t in targets:
        if t not in idx:
            continue
        off, hi = idx[t]
        try:
            root, _ = P.rd_obj(data, off+4, hi)
            pr = root['props']
            fw = pr.get('ClientWidth') or pr.get('Width') or 1000
            fh = pr.get('ClientHeight') or pr.get('Height') or 700
            svg = R.render(root, fw, fh, t)
            open(os.path.join(OUT, t+'.svg'), 'w', encoding='utf-8').write(svg)
            c = cat.get(t, {})
            made.append({'cls': t, 'caption': fc_json[t]['caption'], 'domain': c.get('domain',''),
                         'ctrl': fc_json[t]['n_controls'], 'w': fw, 'h': fh})
        except Exception as e:
            print('  skip', t, e)
    print('已渲染:', len(made))

    # 画廊 HTML
    bydom = {}
    for m in made:
        bydom.setdefault(m['domain'] or '未分域', []).append(m)
    head_css = '''<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8">
<title>MES 窗体线框图画廊（离线重建）</title>
<style>
 body{margin:0;font-family:"Microsoft YaHei",Segoe UI,sans-serif;background:#f8fafc;color:#0f172a}
 header{position:sticky;top:0;background:#0f172a;color:#fff;padding:14px 22px;z-index:9}
 header h1{margin:0;font-size:18px} header p{margin:4px 0 0;font-size:12px;color:#94a3b8}
 main{padding:18px 22px}
 .dom{margin:22px 0 8px;font-size:15px;font-weight:700;color:#1e293b;border-left:4px solid #0ea5e9;padding-left:10px}
 .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(420px,1fr));gap:16px}
 .card{background:#fff;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;box-shadow:0 1px 2px rgba(15,23,42,.05)}
 .cap{padding:8px 12px;font-size:13px;font-weight:600;border-bottom:1px solid #f1f5f9;display:flex;justify-content:space-between}
 .cap span{font-weight:400;color:#64748b;font-size:11px}
 .box{padding:8px;background:#fbfdff;overflow:auto;max-height:340px}
 .box svg{max-width:100%;height:auto;border:1px solid #eef2f7}
 .hintbar{padding:10px 22px;background:#eff6ff;border-top:1px solid #dbeafe;border-bottom:1px solid #dbeafe;
   color:#1d4ed8;font-size:13px;display:flex;align-items:center;gap:8px}
 .hintbar b{background:#1d4ed8;color:#fff;border-radius:5px;padding:1px 7px;font-size:11px;font-weight:600}
 footer{padding:24px;text-align:center;color:#94a3b8;font-size:12px}
</style></head><body>
<header><h1>MES 桌面客户端 · 窗体线框图画廊</h1>
<p>来源：XDAPP.exe 内 DFM(TPF0) 二进制资源，离线结构化解析重建｜共 ''' + str(len(made)) + ''' 个窗体｜控件坐标均为程序内真实值（左/上/宽/高）</p></header>
<div class="hintbar"><b>点击放大</b> 任意线框图可点开全屏查看：滚轮缩放、拖动平移、适应宽度 / 100%、双击切换、Esc 关闭</div>
<main>'''
    parts = [head_css]
    for dom in sorted(bydom):
        arr = sorted(bydom[dom], key=lambda x: -x['ctrl'])
        parts.append('<div class="dom">%s <span style="font-weight:400;color:#94a3b8">（%d 个）</span></div><div class="grid">'
                     % (html.escape(dom), len(arr)))
        for m in arr:
            svg = open(os.path.join(OUT, m['cls']+'.svg'), encoding='utf-8').read()
            meta = '%s · %dx%d · %d 控件' % (m['cls'], m['w'], m['h'], m['ctrl'])
            parts.append('<div class="card"><div class="cap">%s<span>%s · %dx%d · %d控件</span></div>'
                         '<div class="box" data-lb data-w="%d" data-h="%d" data-title="%s" data-meta="%s">%s</div></div>'
                         % (html.escape(m['caption']), html.escape(m['cls']), m['w'], m['h'], m['ctrl'],
                            m['w'], m['h'], html.escape(m['caption']), html.escape(meta), svg))
        parts.append('</div>')
    parts.append('</main><footer>只读生成，未登录、未连库、未改动生产系统</footer>')
    parts.append(lightbox.block())
    parts.append('</body></html>')
    gp = os.path.join(BASE, 'MES_窗体线框图画廊.html')
    open(gp, 'w', encoding='utf-8').write(''.join(parts))
    print('画廊 ->', gp)

if __name__ == '__main__':
    main()

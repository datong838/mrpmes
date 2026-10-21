# -*- coding: utf-8 -*-
"""
build_module_function_map.py -- 生成"MES 全模块功能地图"（覆盖全部 54 模块 / 214 功能项 / 293 窗体）。
链路：职能域 → 权限模块 → 功能项(含授权人数) → 窗体 → 控件 → 线框图。
纯本地只读加工，只写 D:\\MES。
"""
import os, csv, json, html, collections, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lightbox

BASE = r"D:\MES\MES客户端解析"
D_EXP = os.path.join(BASE, '数据导出')
D_ALIGN = os.path.join(BASE, '对齐分析')
D_FORM = os.path.join(BASE, '窗体解析')
D_SVG = os.path.join(D_FORM, '线框图')
OUT = os.path.join(BASE, '功能地图')
os.makedirs(OUT, exist_ok=True)

def rd(p):
    return list(csv.DictReader(open(p, encoding='utf-8-sig')))

def esc(s):
    return html.escape(str(s or ''), quote=True)

def main():
    cat = rd(os.path.join(D_EXP, 'sys_power_catalogue.csv'))          # grid_pos,module,operation,power_id,sub_index,granted_users
    dom = rd(os.path.join(D_ALIGN, 'domain_summary.csv'))             # domain,permission_modules,...
    forms = rd(os.path.join(D_FORM, 'form_catalogue.csv'))            # form_class,caption,domain,...
    fctrl = {r['form_class']: r for r in rd(os.path.join(D_FORM, 'form_controls_summary.csv'))}
    svgs = set(os.path.splitext(f)[0] for f in os.listdir(D_SVG) if f.endswith('.svg'))

    # 每个线框图的原生尺寸（读 svg 根标签的 viewBox/width/height），供灯箱按真实比例放大
    svg_dim = {}
    for fn in os.listdir(D_SVG):
        if not fn.endswith('.svg'):
            continue
        head = open(os.path.join(D_SVG, fn), encoding='utf-8', errors='replace').read(400)
        mm = re.search(r'viewBox="0 0 ([\d.]+) ([\d.]+)"', head) or re.search(r'width="([\d.]+)"\s+height="([\d.]+)"', head)
        if mm:
            svg_dim[os.path.splitext(fn)[0]] = (float(mm.group(1)), float(mm.group(2)))

    # 模块 -> 域
    mod2dom = {}
    for r in dom:
        for m in (r['permission_modules'] or '').split('|'):
            m = m.strip()
            if m:
                mod2dom.setdefault(m, r['domain'])
    # 模块 -> 功能项
    mod2items = collections.OrderedDict()
    for r in cat:
        mod2items.setdefault(r['module'].strip(), []).append(r)

    # 域 -> 窗体
    dom2forms = collections.OrderedDict()
    for f in forms:
        dom2forms.setdefault(f['domain'] or '未分域', []).append(f)

    # ---------- CSV 全表：一行一功能项 ----------
    rows = []
    for m, items in mod2items.items():
        d = mod2dom.get(m, '')
        for it in items:
            rows.append([d, m, it['operation'], it['power_id'], it['sub_index'], it['granted_users']])
    with open(os.path.join(OUT, 'MES_全模块功能项表.csv'), 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f)
        w.writerow(['职能域', '模块', '功能项', '权限ID', '子序号', '授权账号数'])
        w.writerows(rows)

    # ---------- HTML 全景 ----------
    P = []
    P.append('''<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8">
<title>MES 全模块功能地图</title>
<style>
 body{margin:0;font-family:"Microsoft YaHei",Segoe UI,sans-serif;background:#f8fafc;color:#0f172a;font-size:14px}
 header{position:sticky;top:0;background:#0f172a;color:#fff;padding:14px 22px;z-index:9}
 header h1{margin:0;font-size:18px} header p{margin:4px 0 0;font-size:12px;color:#94a3b8}
 .bar{padding:12px 22px;background:#fff;border-bottom:1px solid #e2e8f0;position:sticky;top:62px;z-index:8}
 .bar input{width:340px;padding:7px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px}
 .bar b{color:#0ea5e9}
 main{padding:16px 22px 40px}
 .dom{margin:22px 0 6px;font-size:15px;font-weight:700;color:#1e293b;border-left:4px solid #0ea5e9;padding-left:10px}
 .mods{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:12px;margin-top:8px}
 .mod{background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px}
 .mod h3{margin:0 0 6px;font-size:14px;font-weight:600;display:flex;justify-content:space-between}
 .mod h3 em{font-style:normal;color:#64748b;font-weight:400;font-size:12px}
 .it{font-size:12px;color:#334155;padding:2px 0;border-bottom:1px dashed #f1f5f9;display:flex;justify-content:space-between}
 .it span{color:#94a3b8}
 .thumbs{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
 .th{width:150px;border:1px solid #e2e8f0;border-radius:6px;overflow:hidden;background:#fbfdff}
 .th img{width:100%;display:block}
 .th b{display:block;font-size:11px;font-weight:400;padding:3px 5px;color:#334155;background:#f1f5f9}
 .th i{display:block;font-size:10px;font-style:normal;color:#94a3b8;padding:0 5px 4px}
 .none{color:#94a3b8;font-size:12px;padding:4px 0}
 footer{padding:20px;text-align:center;color:#94a3b8;font-size:12px}
 .hide{display:none}
</style></head><body>
<header><h1>MES 全模块功能地图</h1>
<p>权限模块 · 功能项 · 窗体 · 线框图　四层贯通｜来源：dbo.sys_power / DFM 资源 / 只读解析</p></header>
<div class="bar">搜索：<input id="q" placeholder="模块 / 功能项 / 窗体名，如 资金、订单、采购计划"> <b id="cnt"></b>
  <span style="margin-left:14px;color:#1d4ed8;font-size:12px;background:#eff6ff;border:1px solid #dbeafe;border-radius:6px;padding:4px 9px">点击任意线框图可放大：滚轮缩放 · 拖动平移 · 双击切换 · Esc 关闭</span></div>
<main>''')

    total_mods = len(mod2items)
    total_items = len(cat)
    total_forms = len(forms)
    P.append('<p style="color:#64748b;font-size:12px;margin:0 0 8px">共 <b>%d</b> 个权限模块 · <b>%d</b> 个功能项 · <b>%d</b> 个窗体 · <b>%d</b> 张线框图</p>'
             % (total_mods, total_items, total_forms, len(svgs)))

    # 以域为章：先列该域下的模块+功能项，再列该域窗体缩略
    used_mods = set()
    for d, flist in dom2forms.items():
        mods_here = [m for m in mod2items if mod2dom.get(m) == d]
        used_mods.update(mods_here)
        P.append('<div class="dom" data-s="%s">%s <span style="font-weight:400;color:#94a3b8">（模块 %d · 窗体 %d）</span></div>'
                 % (esc(d), esc(d), len(mods_here), len(flist)))
        P.append('<div class="mods">')
        for m in mods_here:
            items = mod2items[m]
            P.append('<div class="mod" data-s="%s %s">' % (esc(m), esc(' '.join(i['operation'] for i in items))))
            P.append('<h3>%s <em>%d 项</em></h3>' % (esc(m), len(items)))
            for it in items:
                P.append('<div class="it">%s<span>%s 人</span></div>' % (esc(it['operation']), esc(it['granted_users'])))
            P.append('</div>')
        P.append('</div>')
        # 窗体缩略
        P.append('<div class="thumbs">')
        for f in sorted(flist, key=lambda x: -int(fctrl.get(x['form_class'], {}).get('n_controls', 0) or 0)):
            fc = f['form_class']
            if fc in svgs:
                w, h = svg_dim.get(fc, (1150, 700))
                P.append('<div class="th" data-lb data-w="%g" data-h="%g" data-title="%s" data-meta="%s · %s · %gx%g" '
                         'data-s="%s %s %s"><img src="线框图/%s.svg" loading="lazy"><b>%s</b><i>%s · %d控件</i></div>'
                         % (w, h, esc(f['caption']), esc(fc), esc(d), w, h,
                            esc(fc), esc(f['caption']), esc(d), esc(fc), esc(f['caption']),
                            esc(fc), int(fctrl.get(fc, {}).get('n_controls', 0) or 0)))
        P.append('</div>')

    # 未归入任何域的模块（若有）
    rest = [m for m in mod2items if m not in used_mods]
    if rest:
        P.append('<div class="dom">其他模块（未映射到窗体系）</div><div class="mods">')
        for m in rest:
            P.append('<div class="mod" data-s="%s"><h3>%s <em>%d 项</em></h3>' % (esc(m), esc(m), len(mod2items[m])))
            for it in mod2items[m]:
                P.append('<div class="it">%s<span>%s 人</span></div>' % (esc(it['operation']), esc(it['granted_users'])))
            P.append('</div>')
        P.append('</div>')

    P.append('''</main><footer>只读生成，未登录、未连库、未改动生产系统</footer>
<script>
var q=document.getElementById('q'), cnt=document.getElementById('cnt');
function f(){
  var k=q.value.trim().toLowerCase(), n=0;
  document.querySelectorAll('.mod,.th').forEach(function(e){
    var s=(e.getAttribute('data-s')||'').toLowerCase();
    var ok=!k||s.indexOf(k)>=0; e.classList.toggle('hide',!ok); if(ok)n++;
  });
  cnt.textContent=k?('命中 '+n+' 项'):'';
}
q.addEventListener('input',f);
</script>''')
    P.append(lightbox.block())
    P.append('</body></html>')
    gp = os.path.join(OUT, 'MES_全模块功能地图.html')
    open(gp, 'w', encoding='utf-8').write(''.join(P))
    print('模块', total_mods, '功能项', total_items, '窗体', total_forms, '线框图', len(svgs))
    print('->', gp)

if __name__ == '__main__':
    main()

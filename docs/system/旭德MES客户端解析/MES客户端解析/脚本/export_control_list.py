# -*- coding: utf-8 -*-
"""
export_control_list.py -- 导出【纯文本 · 窗体→控件清单】，供大模型直接阅读。

数据源：E:\\MES\\XDAPP.exe 内 DFM(TPF0) 二进制资源（离线结构化解析，非截图、非 OCR）。
产物（全部写入 D:\\MES\\MES客户端解析\\控件清单\\）：
  00_清单说明与索引.txt    格式说明 + 窗体索引
  索引.csv                 一行一窗体（便于程序化）
  按窗体\\<类名>.txt        每个窗体一个文件（推荐：分块喂模型 / RAG）
  按域\\<业务域>.txt        按业务域合并
  全量_单文件.txt           全部窗体拼接（便于全文检索）
  紧凑版_全量.txt           只保留有语义的控件（体量小，可直接整篇喂模型）

只读：只读 E:\\MES\\XDAPP.exe，只写 D:\\MES。不连库、不登录、不运行客户端。
"""
import os, sys, re, csv, collections

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import parse_dfm_tree as P

EXE = r"E:\MES\XDAPP.exe"
BASE = r"D:\MES\MES客户端解析"
FORM_DIR = os.path.join(BASE, '窗体解析')
OUT = os.path.join(BASE, '控件清单')
RUN_DATE = '2026-10-10'

# ---------- 控件分类 ----------
CLICKABLE = {'TButton', 'TBitBtn', 'TSpeedButton', 'TToolButton', 'TMenuItem', 'TMainMenu', 'TPopupMenu'}
INPUTS = {'TEdit', 'TMaskEdit', 'TDBEdit', 'TComboBox', 'TDBComboBox', 'TDBLookupComboBox',
          'TDateTimePicker', 'TMemo', 'TRichEdit', 'TSpinEdit', 'TCheckBox', 'TRadioButton',
          'TListBox', 'TCheckListBox'}
CHECKABLE = {'TCheckBox', 'TRadioButton', 'TMenuItem', 'TToolButton', 'TSpeedButton'}
GRIDS = {'TDBGrid', 'TStringGrid', 'TGrid', 'TListView', 'TTreeView', 'TDBGridEh'}
TEXTS = {'TLabel', 'TDBText', 'TStaticText'}
SEMANTIC = CLICKABLE | INPUTS | GRIDS | TEXTS | {'TPageControl', 'TTabSheet',
                                                 'TStatusBar', 'TProgressBar', 'TChart'}
TITLED_CONTAINER = {'TPanel', 'TGroupBox', 'TTabSheet', 'TScrollBox'}
# 紧凑版保留的交互类（去装饰容器与数据管道；文本标签按"字段名"启发式另留）
COMPACT_SET = CLICKABLE | INPUTS | GRIDS | {'TPageControl', 'TTabSheet', 'TDBText'}


def is_field_label(cap):
    """形如 '订单编号：' / '客户:' 的标签 = 字段名，保留；其余纯装饰标签丢弃"""
    return bool(cap) and (cap.endswith('：') or cap.endswith(':'))


def eff_cap(name, cap):
    """文案与组件名相同 → 视为无文案（Delphi 设计器默认值，无信息量）"""
    return '' if (cap and cap == name) else cap


def is_noise_btn(pr, name, cap):
    """分隔符 / 无文案 / 文案等于组件名 的按钮 —— 不承载功能语义"""
    if pr.get('Style') in ('tbsSeparator', 'tbsDivider'):
        return True
    return not eff_cap(name, cap)


def clean(v):
    if isinstance(v, str):
        v = v.replace('\r\n', ' ⏎ ').replace('\n', ' ⏎ ').replace('\r', ' ')
        v = re.sub(r'\s+', ' ', v).strip()
    return v


def cap_of(pr):
    for k in ('Caption', 'Text', 'Lines.Strings', 'Strings'):
        v = pr.get(k)
        if isinstance(v, list):
            v = ' / '.join(str(x) for x in v if str(x).strip())
        if v:
            return clean(str(v))
    return ''


def items_of(pr):
    for k in ('Items', 'Items.Strings', 'PickList'):
        v = pr.get(k)
        if isinstance(v, list) and v:
            return [clean(str(x)) for x in v if str(x).strip()]
    return []


def clip(s, n):
    s = str(s)
    return s if len(s) <= n else s[:n] + '…[截断%d字]' % (len(s) - n)


def ctrl_line(cls, name, pr, idx, maxlen=10 ** 9):
    seg = [cls, name]
    L, T = pr.get('Left'), pr.get('Top')
    W, H = pr.get('Width'), pr.get('Height')
    if isinstance(L, int) and isinstance(T, int):
        seg.append('@(%d,%d)' % (L, T))
    if isinstance(W, int) and isinstance(H, int):
        seg.append('%dx%d' % (W, H))
    cap = eff_cap(name, cap_of(pr))
    if cap:
        seg.append('"%s"' % clip(cap, maxlen).replace('"', '”'))
    fld = pr.get('FieldName') or pr.get('DataField') or ''
    if fld:
        seg.append('字段=%s' % clean(str(fld)))
    lab = pr.get('DisplayLabel') or ''
    if lab:
        seg.append('显示=%s' % clean(str(lab)))
    its = items_of(pr)
    if its:
        s = ' / '.join(its[:14])
        if len(its) > 14:
            s += ' …(+%d)' % (len(its) - 14)
        seg.append('选项=%s' % clip(s, maxlen))
    ds = pr.get('DataSource') or pr.get('DataSet') or ''
    if ds:
        seg.append('数据=%s' % clean(str(ds)))
    hint = pr.get('Hint') or ''
    if hint:
        seg.append('提示=%s' % clip(clean(str(hint)), min(maxlen, 90)))
    ev = pr.get('OnClick') or ''
    if ev:
        seg.append('事件=%s' % clean(str(ev)))
    al = pr.get('Align') or ''
    if al:
        seg.append('布局=%s' % al)
    kind = pr.get('Kind') or ''
    if kind:
        seg.append('类型=%s' % kind)
    if pr.get('Style') in ('tbsSeparator', 'tbsDivider'):
        seg.append('分隔符')
    if pr.get('Visible') is False:
        seg.append('[隐藏]')
    if pr.get('Enabled') is False:
        seg.append('[禁用]')
    if pr.get('ReadOnly') is True:
        seg.append('[只读]')
    if cls in CHECKABLE and 'Checked' in pr:
        seg.append('[√]' if pr.get('Checked') else '[ ]')
    if cls in ('TToolButton', 'TSpeedButton', 'TBitBtn', 'TButton') and not cap and pr.get('ImageIndex') is not None:
        seg.append('[图标按钮]')
    return '[%s] %s' % (idx, ' '.join(str(x) for x in seg))


def collection_lines(pr, addr):
    """集合型属性（DBGrid.Columns / CoolBar.Bands）展开为子行"""
    out = []
    for pn, pv in pr.items():
        if not (isinstance(pv, list) and pv and isinstance(pv[0], dict)):
            continue
        for n, it in enumerate(pv, 1):
            if pn == 'Columns':
                bits = ['列']
                f = clean(str(it.get('FieldName') or ''))
                t = clean(str(it.get('Title.Caption') or it.get('Caption') or ''))
                if f:
                    bits.append('字段=%s' % f)
                if t:
                    bits.append('"标题=%s"' % t.replace('"', '”'))
                if isinstance(it.get('Width'), int):
                    bits.append('宽=%d' % it['Width'])
                out.append('[%s.列%d] %s' % (addr, n, ' '.join(bits)))
            elif pn == 'Bands':
                t = clean(str(it.get('Text') or it.get('Caption') or ''))
                if t:
                    out.append('[%s.段%d] 工具条段 "%s"' % (addr, n, t.replace('"', '”')))
    return out


SQL_HEAD = re.compile(
    r'(?is)^\s*(select\s|insert\s+into\s|update\s+[\w\[\]]+\s+set\s|delete\s+from\s|'
    r'exec\s|execute\s|declare\s+@|with\s+[\w]+\s+as\s*\()')


def collect_sql(root):
    """部分窗体会把 SQL 语句直接写在 TMemo/TEdit/Lines 里（运行时拼查询用），抽出来"""
    hits = []

    def rec(o, addr):
        pr = o['props']
        cands = []
        for k in ('Lines.Strings', 'Text', 'Caption', 'Items', 'Strings'):
            v = pr.get(k)
            if isinstance(v, list):
                cands.append(' ⏎ '.join(str(x) for x in v))
            elif isinstance(v, str):
                cands.append(v)
        for t in cands:
            if len(t) > 40 and SQL_HEAD.match(t):
                hits.append((addr, o['class'], o['name'], clean(t)))
                break
        for i, ch in enumerate(visual_order(o['children']), 1):
            rec(ch, ('%s.%d' % (addr, i)) if addr else str(i))

    for i, ch in enumerate(visual_order(root['children']), 1):
        rec(ch, str(i))
    return hits


def visual_order(children):
    """按界面位置(上→下, 左→右)排列子控件，更贴近人看界面的顺序；无坐标的保持原序排最后"""
    def key(item):
        i, ch = item
        pr = ch['props']
        t = pr.get('Top'); l = pr.get('Left')
        if isinstance(t, int) and isinstance(l, int):
            return (0, t, l, i)
        if isinstance(t, int):
            return (0, t, 10 ** 6, i)
        return (1, 0, 0, i)
    return [ch for _, ch in sorted(enumerate(children), key=key)]


def walk(node, addr, out, keep_only, maxlen=10 ** 9):
    """深度优先；addr 用点分数字（位置固定，不因过滤而变号）"""
    pr = node['props']
    cls = node['class']
    name = node['name']
    cap = cap_of(pr)
    ecap = eff_cap(name, cap)
    if keep_only:
        titled = cls in TITLED_CONTAINER and ecap
        if cls in TEXTS:
            keep = is_field_label(ecap)
        elif cls in ('TToolButton', 'TSpeedButton', 'TButton', 'TBitBtn') and is_noise_btn(pr, name, ecap):
            keep = False          # 分隔符 / 纯图标按钮：紧凑版不展开，只在摘要里计数
        else:
            keep = (cls in COMPACT_SET) or bool(titled)
    else:
        keep = True
    if keep:
        out.append(ctrl_line(cls, name, pr, addr, maxlen))
        out.extend(collection_lines(pr, addr))
    for i, ch in enumerate(visual_order(node['children']), 1):
        walk(ch, ('%s.%d' % (addr, i)) if addr else str(i), out, keep_only, maxlen)


def summarize(root):
    buttons, checks, combos, grids, fields, datas, hints = [], [], [], [], [], [], []
    hidden, iconbtn = [0], [0]

    def rec(o):
        pr = o['props']
        c = o['class']
        cc = eff_cap(o['name'], cap_of(pr))
        if pr.get('Visible') is False:
            hidden[0] += 1
        if c in ('TButton', 'TBitBtn', 'TSpeedButton', 'TToolButton', 'TMenuItem'):
            if is_noise_btn(pr, o['name'], cc):
                if c in ('TToolButton', 'TSpeedButton', 'TBitBtn', 'TButton'):
                    iconbtn[0] += 1
            else:
                buttons.append(cc)
        if c in ('TCheckBox', 'TRadioButton') and cc:
            checks.append(cc + ('√' if pr.get('Checked') else ''))
        if c in ('TComboBox', 'TDBComboBox', 'TDBLookupComboBox'):
            combos.append(cc or o['name'])
        if c in GRIDS:
            ncol = 0
            for pn, pv in pr.items():
                if pn == 'Columns' and isinstance(pv, list):
                    ncol = len(pv)
            grids.append('%s(%d列)' % (cc or o['name'], ncol) if ncol else (cc or o['name']))
        f = pr.get('FieldName')
        if f and str(f).strip():
            fields.append(clean(str(f)))
        d = pr.get('DataSource') or pr.get('DataSet')
        if d:
            datas.append(clean(str(d)))
        h = pr.get('Hint')
        if h:
            hints.append(clean(str(h)))
        for ch in o['children']:
            rec(ch)

    rec(root)

    def uniq(seq):
        s, seen = [], set()
        for x in seq:
            if x not in seen:
                seen.add(x); s.append(x)
        return s

    def join(seq, n):
        s = uniq(seq)
        return (' / '.join(s[:n]) + ' …(+%d)' % (len(s) - n)) if len(s) > n else ' / '.join(s)

    L = []
    if buttons:
        L.append('按键: ' + join(buttons, 60))
    if checks:
        L.append('复选: ' + join(checks, 40))
    if combos:
        L.append('下拉: ' + join(combos, 25))
    if grids:
        L.append('表格: ' + join(grids, 20))
    if datas:
        L.append('数据源: ' + join(datas, 20))
    if fields:
        L.append('字段: ' + join(fields, 60))
    if hints:
        L.append('提示: ' + join(hints, 20))
    if iconbtn[0]:
        L.append('图标按钮(无文字): %d 个' % iconbtn[0])
    if hidden[0]:
        L.append('隐藏控件: %d 个' % hidden[0])
    return L


def form_block(cls, cap, domain, w, h, root, mode='full'):
    """mode: full 全量 / compact 仅语义控件 / summary 仅摘要"""
    sum_lines = summarize(root)
    head = ['=' * 100,
            '窗体: %s   标题: %s' % (cls, cap or '(无标题)'),
            '业务域: %s   界面: %dx%d' % (domain or '(未分域)', w or 0, h or 0)]
    if mode == 'summary':
        out = head + ['-' * 100] + sum_lines + ['']
        return '\n'.join(out), 0
    body = []
    maxlen = 140 if mode == 'compact' else 400
    for i, ch in enumerate(visual_order(root['children']), 1):
        walk(ch, str(i), body, mode == 'compact', maxlen)
    head.append('控件: %d' % len(body))
    out = head + ['-' * 100] + sum_lines + ['-' * 100] + body + ['']
    return '\n'.join(out), len(body)


def main():
    os.makedirs(os.path.join(OUT, '按窗体'), exist_ok=True)
    os.makedirs(os.path.join(OUT, '按域'), exist_ok=True)

    cat = {}
    catp = os.path.join(FORM_DIR, 'form_catalogue.csv')
    if os.path.exists(catp):
        for r in csv.DictReader(open(catp, encoding='utf-8-sig')):
            cat[r['form_class']] = r

    data = open(EXE, 'rb').read()
    offs = []
    i = data.find(b'TPF0')
    while i != -1:
        offs.append(i); i = data.find(b'TPF0', i + 1)

    forms = {}
    for k, off in enumerate(offs):
        hi = offs[k + 1] if k + 1 < len(offs) else len(data)
        try:
            cls, _ = P.rd_str(data, off + 4)
            if not re.match(r'^T[A-Za-z]\w*$', cls) or cls in forms:
                continue
            root, pend = P.rd_obj(data, off + 4, hi)
            gap = hi - pend
            if gap > 64 and gap > 0.05 * (hi - off):
                continue
            pr = root['props']
            forms[cls] = {'root': root, 'caption': cap_of(pr),
                          'domain': (cat.get(cls) or {}).get('domain', ''),
                          'w': pr.get('ClientWidth') or pr.get('Width') or 0,
                          'h': pr.get('ClientHeight') or pr.get('Height') or 0}
        except Exception:
            continue
    print('窗体解析成功:', len(forms))

    header = ('MES 窗体控件清单（纯文本 · 供大模型直接阅读）\n'
              '来源：%s 内 DFM(TPF0) 二进制资源，离线结构化解析（非截图、非 OCR）\n'
              '生成日期：%s    窗体数：%d    只读导出：未登录、未连库、未改动生产系统\n' % (EXE, RUN_DATE, len(forms)))

    full, compact, summ, index_rows = [], [], [], []
    by_dom = collections.defaultdict(list)
    sql_map = collections.OrderedDict()
    for cls in sorted(forms, key=lambda x: -len(forms[x]['root']['children'])):
        f = forms[cls]
        args = (cls, f['caption'], f['domain'], f['w'], f['h'], f['root'])
        blk, n1 = form_block(*args, mode='full')
        cblk, n2 = form_block(*args, mode='compact')
        sblk, _ = form_block(*args, mode='summary')
        full.append(blk); compact.append(cblk); summ.append(sblk)
        by_dom[f['domain'] or '未分域'].append(blk)
        with open(os.path.join(OUT, '按窗体', cls + '.txt'), 'w', encoding='utf-8') as fh:
            fh.write(header + '\n' + blk)
        hits = collect_sql(f['root'])
        if hits:
            sql_map[cls] = (f['caption'], f['domain'], hits)
        index_rows.append([cls, f['caption'], f['domain'], n1, n2, f['w'], f['h']])

    with open(os.path.join(OUT, '全量_单文件.txt'), 'w', encoding='utf-8') as fh:
        fh.write(header + '\n' + ''.join(full))
    with open(os.path.join(OUT, '紧凑版_全量.txt'), 'w', encoding='utf-8') as fh:
        fh.write(header + '\n【紧凑版：摘要 + 交互类控件明细（按钮/菜单/输入/表格/页签/有标题的容器/字段名标签），'
                    '已剔除纯装饰与数据管道组件】\n\n' + ''.join(compact))
    with open(os.path.join(OUT, '摘要版_全量.txt'), 'w', encoding='utf-8') as fh:
        fh.write(header + '\n【摘要版：每个窗体只有 头 + 功能摘要，没有控件明细；体量最小，适合整篇喂模型】\n\n'
                 + ''.join(summ))
    for dom, blocks in by_dom.items():
        safe = re.sub(r'[\\/:*?"<>|]', '_', dom)
        with open(os.path.join(OUT, '按域', safe + '.txt'), 'w', encoding='utf-8') as fh:
            fh.write(header + '\n业务域：%s    窗体数：%d\n\n' % (dom, len(blocks)) + ''.join(blocks))

    with open(os.path.join(OUT, '索引.csv'), 'w', encoding='utf-8-sig', newline='') as fh:
        w = csv.writer(fh)
        w.writerow(['窗体类名', '标题', '业务域', '控件数', '紧凑版控件数', '宽', '高', '按窗体文件'])
        for r in index_rows:
            w.writerow(r + ['按窗体/%s.txt' % r[0]])

    big = sorted(index_rows, key=lambda r: -r[3])
    rd = [header, '', '【怎么用】',
          '- 按单个窗体喂模型（推荐，一个文件 = 一个窗体，天然适合分块 / RAG）→ 按窗体\\<窗体类名>.txt',
          '- 按业务域浏览 → 按域\\<业务域>.txt',
          '- 全文检索 / 整篇喂模型 → 全量_单文件.txt（最大，一行一控件）',
          '- 控件太多、想省 token → 紧凑版_全量.txt（摘要 + 交互控件，去装饰）',
          '- 只要功能概览、要最小体量 → 摘要版_全量.txt（仅摘要，无明细）',
          '- 窗体里内嵌的 SQL 语句（带表名/字段名）→ 内嵌SQL_来自窗体.txt',
          '- 程序化读取 → 索引.csv', '',
          '【行格式】',
          '[层级号] 类名 实例名 @(左,上) 宽x高 "文案" 字段=xx 数据=xx 选项=a/b 提示=xx 事件=xx 布局=alTop [隐藏] [只读] [√] [图标按钮]',
          '  层级号形如 [3]、[3.1]、[3.1.2]，点号个数 = 嵌套深度；同级按界面位置（上→下、左→右）排列。',
          '  字段=     该控件绑定的数据库字段名（DBEdit / DBGrid 列 / DBLookupComboBox 等）',
          '  数据=     DataSource / DataSet 组件名，可顺藤摸到数据集',
          '  选项=     下拉框 / 列表 / 备注框的候选项内容',
          '  提示=     Hint 悬停说明（常直接写明功能）',
          '  事件=     OnClick 事件处理过程名（由命名可推断动作，如 btnAddClick）',
          '  布局=     Align 布局方式（alTop / alClient / alLeft…），用于理解版面结构',
          '  [隐藏]    Visible=False，通常由代码动态控制',
          '  [只读]    ReadOnly=True，只显示不可改',
          '  [√]/[ ]  复选框 / 菜单项 / 选项按钮的默认勾选状态',
          '  [图标按钮] 工具按钮无文字、靠图标表达（图标内容不在资源中，无法还原）',
          '',
          '【每个窗体的三段结构】',
          '  1) 头：窗体类名 / 中文标题 / 业务域 / 界面尺寸 / 控件数',
          '  2) 摘要：按键、复选、下拉、表格、数据源、字段、提示、图标按钮数、隐藏控件数',
          '  3) 明细：控件树（一行一控件，带层级）',
          '',
          '【常见控件类速查】',
          '  TButton / TBitBtn 按钮 | TToolButton 工具栏按钮 | TSpeedButton 图标按钮 | TMenuItem 菜单项',
          '  TEdit 单行输入 | TDBEdit 绑定字段输入 | TMaskEdit 格式输入 | TComboBox 下拉 | TDBComboBox 绑定下拉',
          '  TDateTimePicker 日期选择 | TMemo 多行文本 | TCheckBox 复选 | TRadioButton 单选',
          '  TDBGrid 数据表格 | TStringGrid 普通表格 | TListView 列表 | TTreeView 树',
          '  TLabel 文字标签 | TDBText 绑定字段只读文字',
          '  TPageControl 页签组 | TTabSheet 页签 | TPanel 面板 | TGroupBox 分组框 | TToolBar 工具栏 | TCoolBar 工具条',
          '  TDataSource 数据源 | TClientDataSet / TADOQuery / TADOStoredProc 数据集 | TStringField 等为数据集字段定义',
          '  注：数据集的 CommandText / 存储过程名在运行时赋值，资源里没有；',
          '      但部分窗体会把 SQL 作为文本内容写进 TMemo / TEdit，这些已抽到 内嵌SQL_来自窗体.txt。',
          '',
          '【已知偏差】',
          '  业务域来自 form_catalogue.csv 的自动归类；TFRMMAIN（主框架/主菜单）等少数窗体',
          '  被归到“系统/第三方组件”，属自动分类的已知偏差，不影响控件数据本身。',
          '',
          '━' * 50,
          '【窗体索引】共 %d 个（按控件数降序）' % len(big),
          '控件数  紧凑  尺寸        业务域              窗体类名                        标题']
    for r in big:
        rd.append('%-7d %-5d %-11s %-19s %-30s %s'
                  % (r[3], r[4], '%dx%d' % (r[5], r[6]), (r[2] or '-')[:18], r[0], r[1]))
    with open(os.path.join(OUT, '00_清单说明与索引.txt'), 'w', encoding='utf-8') as fh:
        fh.write('\n'.join(rd) + '\n')

    # 内嵌 SQL（写在 memo/edit 里、运行时拼查询用的语句）
    sqlt = [header, '',
            '【内嵌 SQL —— 部分窗体会把 SQL 语句直接写在 TMemo / TEdit 里，运行时取出拼查询】',
            '说明：数据集的 CommandText / 存储过程名是运行时赋值的，资源里没有；',
            '      但下列控件把 SQL 作为“文本内容”存在窗体资源中，故可直接看到。',
            '命中窗体: %d 个   语句: %d 条' % (len(sql_map), sum(len(v[2]) for v in sql_map.values())), '']
    for cls, (cap, dom, hits) in sql_map.items():
        sqlt.append('=' * 100)
        sqlt.append('窗体: %s   标题: %s   业务域: %s   （%d 条）' % (cls, cap or '-', dom or '-', len(hits)))
        for addr, c, n, t in hits:
            sqlt.append('  [%s] %s %s' % (addr, c, n))
            for ln in t.split(' ⏎ '):
                sqlt.append('      ' + clip(ln, 300))
    with open(os.path.join(OUT, '内嵌SQL_来自窗体.txt'), 'w', encoding='utf-8') as fh:
        fh.write('\n'.join(sqlt) + '\n')

    tf = sum(len(p) for p in full)
    tc = sum(len(p) for p in compact)
    ts = sum(len(p) for p in summ)
    print('按窗体文件: %d   按域文件: %d' % (len(forms), len(by_dom)))
    print('全量 %d 字符 (%.1f KB)   紧凑 %d 字符 (%.1f KB)   摘要 %d 字符 (%.1f KB)'
          % (tf, tf / 1024, tc, tc / 1024, ts, ts / 1024))
    print('内嵌 SQL: %d 个窗体 / %d 条语句' % (len(sql_map), sum(len(v[2]) for v in sql_map.values())))
    print('->', OUT)


if __name__ == '__main__':
    main()

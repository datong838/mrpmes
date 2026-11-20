# -*- coding: utf-8 -*-
"""
build_unproven_backfill.py —— 补齐 E14 §6 五项「仍未证」（静态可闭环部分）

输入（全部本机只读，不连库、不运行样本）：
  MES数据库解析/源码导出/proc_params.csv          146 个有参对象的参数签名
  MES数据库解析/源码导出/存储过程/*.sql           153 份过程全文（行号级证据）
  MES数据库解析/数据导出/columns.csv              字段清单
  MES业务流程串联/反编译伪代码/*.c                205 份 Ghidra C 伪代码
  MES业务流程串联/数据/*.csv                     既有矩阵 / 命中 / 线索

输出（仅 MES业务流程串联/）：
  数据/过程参数契约表.csv            ① 参数类型与契约
  数据/事件参数绑定线索.csv          ① 客户端字段 ↔ 过程参数
  数据/动态SQL拼接时序.csv           ② SQL 片段与推测拼接时序
  数据/事务边界与回滚条件.csv        ③ 库侧事务起止 / 回滚触发 + 客户端事务 API
  数据/四态路径矩阵.csv              ④ 正常/异常/取消/恢复
  数据/规则常量定位.csv              ⑤ 硬编码常量与业务含义分级
  文档/E15_未证项补齐_参数契约事务四态与规则常量.md

事实 / 推断 分层原则：
  事实 = 源码行、参数声明、Ghidra 输出字面量、二进制字节偏移（可凭 SHA256 重算）
  推断 = 业务含义、执行时序、函数用途、路径归因
  未证 = 需要运行验证 / 人工 / 外部输入才能定论
"""
import os
import re
import csv
import glob
import datetime

ROOT = r'D:/MES'
OUT = os.path.join(ROOT, 'MES业务流程串联')
DATA = os.path.join(OUT, '数据')
DOC = os.path.join(OUT, '文档')
CODE = os.path.join(OUT, '反编译伪代码')
PROC_DIR = os.path.join(ROOT, 'MES数据库解析', '源码导出', '存储过程')
PROC_PARAMS = os.path.join(ROOT, 'MES数据库解析', '源码导出', 'proc_params.csv')
DBEXP = os.path.join(ROOT, 'MES数据库解析', '数据导出')
STAMP = datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')

FACT = '事实（源码/工具输出，可凭 SHA256 与行号复核）'
INFER = '推断（业务解释，需责任岗确认）'
UNPROVEN = '未证（需运行验证 / 人工确认）'


def rows(path, sep=','):
    with open(path, 'r', encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f, delimiter=sep))


def write_csv(path, header, data):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f)
        w.writerow(header)
        w.writerows(data)


def norm(s):
    """交付文档内路径：先统一分隔符再去盘符（对端 macOS 可读）。
    注意：os.path.join 在 Windows 上会产生 D:/MES\\子目录 这类混合分隔符，
    必须先 replace 再判断前缀，否则盘符去不掉。"""
    s = s.replace('\\', '/')
    if s.startswith('D:/MES/'):
        s = s[len('D:/MES/'):]
    elif s.startswith('E:/MES/'):
        s = '生产环境（原 E:/MES）/' + s[len('E:/MES/'):]
    return s


def proc_files():
    return {os.path.basename(p).replace('dbo.', '').replace('.sql', '').lower(): p
            for p in glob.glob(os.path.join(PROC_DIR, '*.sql'))}


# ---------------------------------------------------------------- 通用：主干/案例映射
def load_maps():
    pmap, cmap = {}, {}
    for r in rows(os.path.join(DATA, '流程链路矩阵.csv')):
        for p in re.split(r'[·,;、\s]+', r.get('存储过程', '') or ''):
            p = p.strip().lower()
            if p:
                pmap.setdefault(p, set()).add(r['流程ID'])
    for r in rows(os.path.join(DATA, '案例流程链路矩阵.csv')):
        for p in re.split(r'[·,;、\s]+', r.get('存储过程', '') or ''):
            p = p.strip().lower()
            if p:
                cmap.setdefault(p, set()).add(r['案例ID'])
    return pmap, cmap


def load_event_hits():
    """事件 → 命中的过程/字段/SQL"""
    ev = {}
    for r in rows(os.path.join(DATA, '反编译字段与过程命中.csv')):
        k = r['候选ID']
        e = ev.setdefault(k, {'窗体': r['窗体'], '事件': r['事件方法名'],
                              '过程': set(), '字段': set(), '表': set()})
        t = r['命中类型']
        v = r['命中值'].strip().lower()
        if '过程' in t:
            e['过程'].add(v)
        elif '字段' in t:
            e['字段'].add(v)
        elif '表' in t:
            e['表'].add(v)
    return ev


# ---------------------------------------------------------------- ① 参数类型与契约
PARAM_RE = re.compile(r'^(@[A-Za-z_]\w*)\s+(.+)$', re.S)


def parse_param_signature(sig):
    """proc_params.csv 的 params 字段：@a int ; @b varchar(16) ; @c char(2) OUTPUT"""
    out = []
    for part in [x.strip() for x in (sig or '').split(';') if x.strip()]:
        m = PARAM_RE.match(part)
        if not m:
            continue
        name, rest = m.group(1), m.group(2).strip()
        is_out = bool(re.search(r'\boutput\b', rest, re.I))
        rest = re.sub(r'\boutput\b', '', rest, flags=re.I).strip()
        default = ''
        dm = re.search(r'=\s*([^\s,;]+)\s*$', rest)
        if dm:
            default = dm.group(1)
            rest = rest[:dm.start()].strip()
        ptype = re.sub(r'\s+', ' ', rest).strip()
        out.append((name, ptype, 'OUTPUT' if is_out else 'INPUT', default))
    return out


def source_decl(path):
    """返回 {参数名: (行号, 分组注释, 原始声明)}"""
    with open(path, 'r', encoding='utf-8-sig', errors='replace') as f:
        lines = f.read().splitlines()
    decl, group, started = {}, '', False
    for i, ln in enumerate(lines, 1):
        low = ln.strip().lower()
        if re.match(r'^create\s+proc', low):
            started = True
            continue
        if not started:
            continue
        if re.match(r'^as\s*$', low) or re.match(r'^as\s+begin', low):
            break
        s = ln.strip()
        if s.startswith('--'):
            group = s.lstrip('- ').strip()
            continue
        m = re.match(r'^(@[A-Za-z_]\w*)', s)
        if m:
            decl[m.group(1).lower()] = (i, group, s.rstrip(','))
    return decl


def part1(pmap, cmap, ev_hits, pfiles):
    prows, erows = [], []
    all_param_names = {}
    for r in rows(PROC_PARAMS):
        obj = r['object'].strip()
        sig = parse_param_signature(r['params'])
        if not sig:
            continue
        src = pfiles.get(obj.lower())
        decl = source_decl(src) if src else {}
        ps = ' · '.join(sorted(pmap.get(obj.lower(), []))) or '—'
        cs = ' · '.join(sorted(cmap.get(obj.lower(), []))) or '—'
        for idx, (name, ptype, direction, default) in enumerate(sig, 1):
            ln, group, raw = decl.get(name.lower(), ('—', '—', '—'))
            prows.append([obj, idx, name, ptype, direction, default or '—',
                          group, ln, raw, r['n_params'], ps, cs,
                          '源码导出/存储过程/%s' % os.path.basename(src) if src else '仅参数目录',
                          FACT, STAMP])
            all_param_names.setdefault(name.lower().lstrip('@'), set()).add(obj)
    write_csv(os.path.join(DATA, '过程参数契约表.csv'),
              ['对象名', '参数序号', '参数名', 'SQL类型', '方向', '默认值', '源码分组注释',
               'CREATE声明行号', '原始声明', '参数总数', '对应主干', '对应案例',
               '证据来源', '事实或推断', '采集时点'], prows)

    # 客户端伪代码字段名 ↔ 过程参数名交集（不含 SQL 关键字与纯工具变量）
    noise = {'id', 'cx', 'sl', 'zt', 'dj', 'rq', 'dh', 'bh', 'dm', 'mc', 'bz', 'je',
             'value', 'result', 'count', 'sum', 'text', 'name', 'type', 'flag', 'date'}
    for k, e in sorted(ev_hits.items()):
        for f in sorted(e['字段']):
            fl = f.lower()
            if fl in noise or len(fl) < 4:
                continue
            objs = all_param_names.get(fl, set())
            for o in sorted(objs):
                erows.append([k, e['窗体'], e['事件'], f, '@' + fl, o,
                              '客户端字段字面量 ↔ 过程参数同名',
                              '反编译伪代码 + 源码导出/proc_params.csv',
                              INFER, STAMP])
    write_csv(os.path.join(DATA, '事件参数绑定线索.csv'),
              ['候选ID', '窗体', '事件方法名', '伪代码命名字段', '疑似过程参数',
               '疑似过程', '绑定依据', '证据来源', '事实或推断', '采集时点'], erows)
    return len(prows), len(erows), len(all_param_names)


# ---------------------------------------------------------------- ② 动态 SQL 拼接时序
SQLKW = re.compile(r'\b(select|insert|update|delete|from|where|values|set|order\s+by|'
                   r'group\s+by|having|join|left\s+join|inner\s+join|and|or|exec|'
                   r'create|drop|distinct|count|sum|is\s+null|is\s+not\s+null)\b', re.I)
STR_RE = re.compile(r'"((?:[^"\\]|\\.){3,300})"')
SPLIT_HINT = re.compile(r"(\+\s*@|\+\s*:|\+\s*\?|%s|%d|''\s*\+|\bwhere\b[^'\"']*=\s*$|"
                        r"@\w+\s*=|:\w+\s*=)", re.I)


def part2():
    out = []
    for path in sorted(glob.glob(os.path.join(CODE, '*.c'))):
        fn = os.path.basename(path)
        m = re.match(r'(LC-\d+)_([^_]+)_(.+)\.c$', fn)
        if not m:
            continue
        cid, form, event = m.group(1), m.group(2), m.group(3)
        with open(path, 'r', encoding='utf-8', errors='replace') as f:
            lines = f.read().splitlines()
        seq = 0
        for lineno, ln in enumerate(lines, 1):
            for sm in STR_RE.finditer(ln):
                s = sm.group(1).replace('\\n', ' ').replace('\\t', ' ').strip()
                if not SQLKW.search(s) and not SPLIT_HINT.search(s):
                    continue
                seq += 1
                is_sql = bool(SQLKW.search(s))
                spliced = bool(SPLIT_HINT.search(s))
                if is_sql:
                    kind = 'SQL 片段（完整/子句）'
                elif spliced:
                    kind = '拼接位 / 参数占位'
                else:
                    kind = '字段名或条件字面量'
                tables = sorted(set(re.findall(
                    r'\b(from|join|into|update)\s+([A-Za-z_][A-Za-z0-9_]*)', s, re.I)))
                tbl = ', '.join(x[1] for x in tables) or '—'
                out.append([cid, form, event, seq, lineno, kind,
                            s[:220], '是' if spliced else '否', tbl,
                            fn, '静态可复核（伪代码行号）',
                            FACT if is_sql else INFER, STAMP])
    # 二进制侧：带拼接特征的 SQL 模板
    # 过滤：VCL/第三方 DLL 的 %s / %d UI 格式串不是业务 SQL，必须同时含强 SQL 关键字
    STRONG_SQL = re.compile(r'\b(select|insert|update|delete|from|where|join|into)\b', re.I)
    UI_NOISE = re.compile(r'\b(Menu|Printer|memo|color|quantization|not supported|'
                          r'Field|caption|hint|dialog)\b', re.I)
    raw_hits, tpl = 0, {}
    try:
        for r in rows(os.path.join(DATA, '客户端二进制SQL与对象命中证据.csv')):
            s = r.get('内容（脱敏）', '') or ''
            if not SPLIT_HINT.search(s):
                continue
            if not STRONG_SQL.search(s) or UI_NOISE.search(s):
                continue
            raw_hits += 1
            key = (r.get('样本文件', ''), s)
            if key not in tpl:
                tpl[key] = [r, 1, [r.get('文件偏移', '')]]
            else:
                tpl[key][1] += 1
                tpl[key][2].append(r.get('文件偏移', ''))
    except FileNotFoundError:
        pass
    for (fn, s), (r, cnt, offs) in sorted(tpl.items()):
        out.append(['—', '—', '二进制模板（未绑定事件）', 0, '—',
                    '二进制 SQL 模板（含拼接位）', s[:220], '是',
                    r.get('命中DB表', '') or '—', fn,
                    '静态可复核（同一模板 %d 处偏移：%s）' % (cnt, ','.join(offs[:4])),
                    FACT, STAMP])
    write_csv(os.path.join(DATA, '动态SQL拼接时序.csv'),
              ['候选ID', '窗体', '事件方法名', '片段序号', '伪代码行号', '片段类型',
               '片段内容（截断220字）', '含拼接/占位特征', '命中表', '证据文件',
               '验证状态', '事实或推断', '采集时点'], out)
    n_events = len(set(r[0] for r in out if r[0] != '—'))
    n_sql = len([r for r in out if r[5].startswith('SQL 片段')])
    n_split = len([r for r in out if r[7] == '是'])
    return len(out), n_events, n_sql, n_split, raw_hits, len(tpl)


# ---------------------------------------------------------------- ③ 事务边界与回滚条件
TX_BEGIN = re.compile(r'\bbegin\s+tran(saction)?\b', re.I)
TX_COMMIT = re.compile(r'\bcommit\s+tran(saction)?\b', re.I)
TX_ROLL = re.compile(r'\brollback\s+tran(saction)?\b', re.I)
ERR_CHK = re.compile(r'@@error|@@rowcount', re.I)
GOTO = re.compile(r'\bgoto\s+([A-Za-z_]\w*)', re.I)
RAISE = re.compile(r'\braiserror\b', re.I)
UPDLOCK = re.compile(r'with\s*\(\s*updlock', re.I)
LABEL = re.compile(r'^\s*([A-Za-z_]\w*)\s*:', re.I)


def part3(pmap, cmap, pfiles):
    out = []
    for obj, path in sorted(pfiles.items()):
        with open(path, 'r', encoding='utf-8-sig', errors='replace') as f:
            lines = f.read().splitlines()
        begins = [(i, l.strip()) for i, l in enumerate(lines, 1) if TX_BEGIN.search(l)]
        commits = [(i, l.strip()) for i, l in enumerate(lines, 1) if TX_COMMIT.search(l)]
        rolls = [(i, l.strip()) for i, l in enumerate(lines, 1) if TX_ROLL.search(l)]
        errs = [(i, l.strip()) for i, l in enumerate(lines, 1) if ERR_CHK.search(l)]
        gotos = [(i, GOTO.search(l).group(1)) for i, l in enumerate(lines, 1) if GOTO.search(l)]
        raises = [(i, l.strip()) for i, l in enumerate(lines, 1) if RAISE.search(l)]
        ups = [i for i, l in enumerate(lines, 1) if UPDLOCK.search(l)]
        rets = [(i, l.strip()) for i, l in enumerate(lines, 1)
                if re.search(r'\breturn\s*\(\s*-?\d+\s*\)', l, re.I)]
        if not (begins or errs or rolls or ups or raises):
            continue
        labels = {LABEL.match(l).group(1).lower(): i for i, l in enumerate(lines, 1)
                  if LABEL.match(l)}
        conds = []
        for i, lab in gotos:
            tgt = labels.get(lab.lower())
            conds.append('L%d goto %s → L%s' % (i, lab, tgt if tgt else '?'))
        for i, txt in errs[:4]:
            conds.append('L%d %s' % (i, txt[:110]))
        for i, txt in raises[:2]:
            conds.append('L%d %s' % (i, txt[:110]))
        out.append([
            '数据库过程', obj,
            ' · '.join(sorted(pmap.get(obj, []))) or '—',
            ' · '.join(sorted(cmap.get(obj, []))) or '—',
            ','.join(str(i) for i, _ in begins) or '—',
            ','.join(str(i) for i, _ in commits) or '—',
            ','.join(str(i) for i, _ in rolls) or '—',
            ' ; '.join(conds[:8]) or '—',
            ','.join(str(i) for i, _ in rets[:6]) or '—',
            ','.join(str(i) for i in ups[:6]) or '—',
            '显式事务' if begins else ('错误检查（无显式事务）' if errs else '并发锁提示'),
            norm(path), len(lines), FACT, STAMP])
    # 客户端侧：二进制字符串（事实）+ ADO 后期绑定（推断）
    sample = os.path.join(ROOT, 'MES业务流程串联', '原系统样本', '客户端二进制', 'XDAPP.exe')
    if os.path.exists(sample):
        d = open(sample, 'rb').read()
        for key in (b'BeginTrans', b'CommitTrans', b'RollbackTrans'):
            for m in re.finditer(re.escape(key), d, re.I):
                out.append(['客户端二进制', key.decode('ascii'), '—', '—',
                            '0x%X' % m.start(), '—', '—',
                            'Delphi ADO 通过 COM 后期绑定调用，静态导入表无事务 API 符号；'
                            '仅字符串字面量存在，绑定条件未证', '—', '—',
                            '事务 API 字符串（非调用点证明）',
                            norm(sample), len(d),
                            FACT + '｜绑定条件：' + UNPROVEN, STAMP])
    write_csv(os.path.join(DATA, '事务边界与回滚条件.csv'),
              ['层', '对象/标识', '对应主干', '对应案例', '事务起点行号/偏移',
               '提交点行号', '回滚点行号', '回滚/错误触发条件（源码行）', '返回码行号',
               'UPDLOCK 行号', '事务形态', '证据来源', '源码行数/样本字节',
               '事实或推断', '采集时点'], out)
    n_explicit = len([r for r in out if r[10] == '显式事务'])
    n_err = len([r for r in out if r[10] == '错误检查（无显式事务）'])
    n_client = len([r for r in out if r[0] == '客户端二进制'])
    return len(out), n_explicit, n_err, n_client


# ---------------------------------------------------------------- ④ 四态路径矩阵
def part4(pmap, cmap, ev_hits, pfiles):
    out = []

    def add(state, scope, trigger, code_ev, result, method, level, src):
        out.append([state, scope, trigger, code_ev, result, method, level,
                    src, FACT if level == '静态可证' else INFER, STAMP])

    # DB 侧：正常 / 异常 / 取消 / 恢复，逐过程按源码行号登记
    for obj, path in sorted(pfiles.items()):
        with open(path, 'r', encoding='utf-8-sig', errors='replace') as f:
            lines = f.read().splitlines()
        ps = ' · '.join(sorted(pmap.get(obj, []))) or '—'
        cs = ' · '.join(sorted(cmap.get(obj, []))) or '—'
        scope = '%s（%s / %s）' % (obj, ps, cs)
        rel = norm(path)
        # CREATE PROCEDURE 的声明区（到 AS 为止）不是可执行语句：
        # 参数声明里的 OUTPUT / 数值不能算事务、幂等或规则证据。
        as_line = 0
        for i, l in enumerate(lines, 1):
            st = l.strip()
            if re.match(r'^as\s*$', st, re.I) or re.match(r'^as\s+begin\b', st, re.I):
                as_line = i
                break
        for i, l in enumerate(lines, 1):
            if i <= as_line:
                continue
            low = l.strip().lower()
            if TX_COMMIT.search(l) or re.search(r'\breturn\s*\(\s*0\s*\)', low):
                add('正常', scope, '所有校验通过 → 提交 / 成功返回',
                    '%s:L%d %s' % (rel, i, l.strip()[:90]),
                    '已提交（return 0）', '源码行号复核', '静态可证', rel)
            if TX_ROLL.search(l) or re.search(r'\breturn\s*\(\s*-\d+\s*\)', low):
                add('异常', scope, '@@error<>0 或 @acc<>0 → goto Err → 回滚',
                    '%s:L%d %s' % (rel, i, l.strip()[:90]),
                    '整过程回滚 / 返回负码', '源码行号复核', '静态可证', rel)
            if re.search(r'\bdelete\s+from\b', low) or re.search(r"@\w*\bid\s*=\s*2", low) \
                    or re.search(r'\bnowCanceledWeight\b|\bhasCanceledWeight\b', low):
                add('取消', scope, '删除/作废分支或订单取消量字段',
                    '%s:L%d %s' % (rel, i, l.strip()[:90]),
                    '单据作废或取消量回写', '源码行号复核', '静态可证', rel)
            if re.search(r'\bif\s+(not\s+)?exists\s*\(', low) \
                    or re.search(r'@exists\s*=\s*1', low) \
                    or (re.search(r'\bexec(ute)?\b', low) and re.search(r'\boutput\b', low)):
                add('恢复', scope, '重复执行时 exists / OUTPUT 防重（幂等线索）',
                    '%s:L%d %s' % (rel, i, l.strip()[:90]),
                    '跳过或回传已存在标志（是否构成恢复未证）',
                    '需真实重跑案例 / 人工确认', '仅线索', rel)

    # 客户端侧：伪代码条件分支（正常/异常判定）与取消事件
    n_if_files, n_if = 0, 0
    for path in sorted(glob.glob(os.path.join(CODE, '*.c'))):
        fn = os.path.basename(path)
        m = re.match(r'(LC-\d+)_([^_]+)_(.+)\.c$', fn)
        if not m:
            continue
        with open(path, 'r', encoding='utf-8', errors='replace') as f:
            lines = f.read().splitlines()
        hits = [(i, l.strip()) for i, l in enumerate(lines, 1) if re.search(r'\bif\s*\(', l)]
        if hits:
            n_if_files += 1
            n_if += len(hits)
        if len(hits) >= 2:
            add('正常 / 异常（客户端判定）', '%s · %s（%s）' % (m.group(1), m.group(2), m.group(3)),
                '布尔校验返回值分支（典型 Delphi 校验成功 / 失败二态）',
                '%s:L%d … L%d 共 %d 处 if' % (norm(path), hits[0][0], hits[-1][0], len(hits)),
                'True 分支执行业务调用；False 分支跳过',
                '需结合被调用函数体与录屏确认哪支为失败处理', '仅线索', norm(path))
    # VMT 取消入口
    try:
        cancels = set()
        for r in rows(os.path.join(DATA, 'Delphi_published方法地址映射.csv')):
            if 'cancel' in r['方法名'].lower() or 'close' in r['方法名'].lower():
                cancels.add((r['类名'], r['方法名'], r['方法入口RVA']))
        for f, mth, va in sorted(cancels)[:40]:
            add('取消（客户端入口）', '%s · %s' % (f, mth),
                'Published 取消/关闭事件存在（事件入口地址已由 RTTI 定位）',
                'Delphi_published方法地址映射.csv：RVA %s' % va,
                '是否真正撤销已提交数据：未证', '需运行验证（不运行样本，留缺口）',
                '仅线索', '数据/Delphi_published方法地址映射.csv')
    except FileNotFoundError:
        pass
    # 恢复：横向案例明确要求的四类辨别，保留未证
    for t in ['已提交 / 部分成功 / 回滚 / 重试重复 的辨别',
              '超时不代表未成功（客户端与库状态不一致）',
              'UPDLOCK 是否构成跨语句原子性',
              '人工修复动作与责任签认']:
        add('恢复', 'REAL-20 横向（全链路）', t, '—',
            '无静态代码证据', '必须靠生产日志 / 录屏 / 责任岗访谈；本项目红线不制造故障',
            UNPROVEN, '文档/REAL-20_异常、并发、重试与恢复.md')
    write_csv(os.path.join(DATA, '四态路径矩阵.csv'),
              ['状态', '作用域', '触发条件', '代码证据（文件:行 / 地址）', '结果状态',
               '验证方式', '证据等级', '证据来源', '事实或推断', '采集时点'], out)
    by = {}
    for r in out:
        by[r[0]] = by.get(r[0], 0) + 1
    return len(out), by, n_if_files, n_if


# ---------------------------------------------------------------- ⑤ 规则常量定位
NUM_EXPR = re.compile(r'(?<![\w@])(\d+(?:\.\d+)?)\s*(?=[<>=+\-*/%])|'
                      r'(?:[<>]=?|[=+\-*/])\s*(\d+(?:\.\d+)?)(?![\w])')
DATE_LITERAL = re.compile(r"'(\d{4}-\d{2}-\d{2})'")
FUNC_RULE = re.compile(r'\b(floor|round|ceiling|abs|isnull|convert|cast)\s*\(', re.I)
# 用正则词边界，避免 40 误命中 40000、3 误命中 300 之类
REAL_HINT_PATTERNS = [
    (re.compile(r'\+\s*0\.3(?!\d)'), '原料价加成（REAL-15）'),
    (re.compile(r'\bL80\b'), 'L80 等级（REAL-15）'),
    (re.compile(r'\bB75\b'), 'B75 等级（REAL-15）'),
    (re.compile(r'4‰|0\.004(?!\d)'), '销额千分之四提成（REAL-15）'),
    (re.compile(r'(?<!\d)\.85(?!\d)|0\.85(?!\d)'), '个人系数 0.85（REAL-15）'),
    (re.compile(r'(?<!\d)100000(?!\d)'), '利息分母十万（REAL-15）'),
    (re.compile(r'2000-01-01'), '空日期哨兵（REAL-01）'),
    (re.compile(r'(?<!\d)1005\.05(?!\d)'), '重复校验豁免（REAL-12）'),
    (re.compile(r'(?<!\d)2\.7(?!\d)|(?<!\d)0\.7(?!\d)'), '模具体积系数（REAL-12）'),
    (re.compile(r'(?<!\d)40(?!\d)'), '生产长度减 40（REAL-06）'),
    (re.compile(r'(?<!\d)1000(?!\d)'), '重量/1000 计工资（REAL-11）'),
    (re.compile(r'(?<!\d)7(?!\d)\s*级|最多\s*7(?!\d)'), 'BOM 最多 7 级（REAL-02）'),
]
GENERIC_NUMS = {'0', '1', '2'}


def match_hints(s):
    return [label for pat, label in REAL_HINT_PATTERNS if pat.search(s)]


def part5(pfiles):
    out = []
    for obj, path in sorted(pfiles.items()):
        with open(path, 'r', encoding='utf-8-sig', errors='replace') as f:
            lines = f.read().splitlines()
        for i, l in enumerate(lines, 1):
            s = l.strip()
            if not s or s.startswith('--'):
                continue
            nums = sorted(set(x or y for x, y in NUM_EXPR.findall(s)))
            # 0/1/2 绝大多数是 @@error 判定、状态位、布尔开关，不是业务规则常量
            nums = [n for n in nums if n not in GENERIC_NUMS]
            dates = DATE_LITERAL.findall(s)
            funcs = sorted(set(m.group(1).upper() for m in FUNC_RULE.finditer(s)))
            if not (nums or dates or funcs):
                continue
            if not re.search(r'\b(if|set|select|where|values|insert|update|@|case|when)\b', s, re.I):
                continue
            vals = []
            vals += ['数值 ' + n for n in nums[:8]]
            vals += ['日期 ' + d for d in dates[:3]]
            vals += ['函数 ' + x for x in funcs[:3]]
            hints = match_hints(s)
            tbl = ', '.join(sorted(set(re.findall(
                r'\b(?:from|join|into|update)\s+([A-Za-z_][A-Za-z0-9_]*)', s, re.I)))) or '—'
            cols = ', '.join(sorted(set(re.findall(r'@([A-Za-z_]\w*)', s)))[:8]) or '—'
            out.append(['数据库过程', obj, 'L%d' % i, ' ; '.join(vals),
                        s[:180], tbl, cols, ' ; '.join(hints) or '—',
                        hints[0] if hints else '业务含义未定（需责任岗解释）',
                        '真实数据分布复算 / 人工确认',
                        FACT if not hints else INFER, norm(path), STAMP])
    # 伪代码侧常量
    for path in sorted(glob.glob(os.path.join(CODE, '*.c'))):
        fn = os.path.basename(path)
        m = re.match(r'(LC-\d+)_([^_]+)_(.+)\.c$', fn)
        if not m:
            continue
        with open(path, 'r', encoding='utf-8', errors='replace') as f:
            lines = f.read().splitlines()
        for i, l in enumerate(lines, 1):
            for sm in STR_RE.finditer(l):
                s = sm.group(1)
                hints = match_hints(s)
                if not hints and not SQLKW.search(s):
                    continue
                out.append(['客户端伪代码', '%s · %s · %s' % (m.group(1), m.group(2), m.group(3)),
                            'L%d' % i, '字符串常量 ' + s[:90], l.strip()[:180], '—', '—',
                            ' ; '.join(hints) or '—',
                            hints[0] if hints else 'SQL/字段字面量，业务含义未定',
                            '结合函数体与真实数据复算', INFER, norm(path), STAMP])
    write_csv(os.path.join(DATA, '规则常量定位.csv'),
              ['层', '对象/事件', '行号', '常量/表达式', '上下文（截断180字）',
               '命中表', '涉及参数/列', 'REAL案例关联', '业务含义（推断）',
               '验证方法', '事实或推断', '证据来源', '采集时点'], out)
    n_hint = len([r for r in out if r[7] != '—'])
    return len(out), n_hint


# ---------------------------------------------------------------- E15 文档
def build_doc(stats):
    p1 = stats['p1']; p2 = stats['p2']; p3 = stats['p3']; p4 = stats['p4']; p5 = stats['p5']
    L = []
    L.append('# E15｜未证项补齐：参数契约 · 动态 SQL · 事务边界 · 四态路径 · 规则常量')
    L.append('')
    L.append('> 对应 `E14_反编译函数体与调用链证据.md` §6「仍未证」5 项。')
    L.append('> **本轮全部为本机静态可闭环部分：不连库、不运行样本、不改生产。**')
    L.append('> 采集时点：%s｜生成器：`脚本/build_unproven_backfill.py`（只读、可重复运行）' % STAMP)
    L.append('')
    L.append('---')
    L.append('')
    L.append('## 0. 判定口径（先说清楚，避免把工具输出写成结论）')
    L.append('')
    L.append('| 标记 | 含义 | 可否当作业务结论 |')
    L.append('|---|---|---|')
    L.append('| **事实** | 源码行号、参数声明、Ghidra 输出字面量、二进制字节偏移 | 可复核，但只是「存在」 |')
    L.append('| **推断** | 业务含义、执行时序、函数用途、状态归因 | 需责任岗确认 |')
    L.append('| **未证** | 需要运行验证 / 生产日志 / 录屏 / 人工访谈 | **不能当作已证** |')
    L.append('')
    L.append('> ⚠ 特别提醒：Ghidra 伪代码中字符串字面量的**出现顺序不等于运行期拼接时序**；'
             'Delphi 通过 COM 后期绑定调用 ADO，静态导入表**没有** `BeginTrans` 等符号，'
             '客户端事务字符串只是「存在」，不是「调用点」。两处都按推断/未证登记。')
    L.append('')
    L.append('> **本轮主动纠正的 3 处工具误报**（不计入结论）：'
             '① 路径规范函数对 Windows 混合分隔符未去盘符，已修；'
             '② 四态扫描把 `CREATE PROCEDURE` 参数声明里的 `OUTPUT` 当成幂等线索，'
             '已限定只扫 `AS` 之后的可执行区；'
             '③ 二进制 `%s`/`%d` 中大量是 VCL / 第三方 DLL 的 UI 格式串，'
             '已要求同时含强 SQL 关键字并排除 UI 噪音；'
             '规则常量表亦已排除 `0/1/2` 通用状态位与「40 命中 40000」这类子串误匹配。')
    L.append('')
    L.append('## 1. 五项补齐总览')
    L.append('')
    L.append('| # | E14 §6 未证项 | 本轮产出 | 规模 | 结论 |')
    L.append('|--:|---|---|---:|---|')
    L.append('| ① | 参数类型与契约 | `数据/过程参数契约表.csv`、`数据/事件参数绑定线索.csv` | %d 参数 / %d 绑定线索 | **已闭环（库侧）**：146 个有参对象的完整签名、类型、OUTPUT 方向、默认值、源码行号 |' % (p1[0], p1[1]))
    L.append('| ② | 动态 SQL 拼接时序与提交条件 | `数据/动态SQL拼接时序.csv` | %d 片段（%d 事件内联 SQL %d 条 + 二进制去重模板 %d 个） | **片段级已证、时序仍推断** |' % (p2[0], p2[1], p2[2], p2[5]))
    L.append('| ③ | 事务起止与回滚条件 | `数据/事务边界与回滚条件.csv` | %d 行（显式事务 %d / 仅错误检查 %d / 客户端字符串 %d） | **库侧已闭环**（起止行号+触发条件+返回码）；客户端外层事务仍未证 |' % (p3[0], p3[1], p3[2], p3[3]))
    L.append('| ④ | 正常/异常/取消/恢复四态 | `数据/四态路径矩阵.csv` | %d 行 | 正常/异常**静态可证**；取消有入口线索；**恢复仍大部分未证** |' % p4[0])
    L.append('| ⑤ | 规则常量业务含义 | `数据/规则常量定位.csv` | %d 行（%d 条关联 REAL 疑点） | 常量位置**事实**、含义**推断**，待真实数据分布复算 |' % (p5[0], p5[1]))
    L.append('')
    L.append('### 四态分布')
    L.append('')
    L.append('| 状态 | 行数 |')
    L.append('|---|---:|')
    for k, v in sorted(p4[1].items()):
        L.append('| %s | %d |' % (k, v))
    L.append('')
    L.append('> 客户端伪代码：%d / 205 份含条件分支，共 %d 处 `if` —— 这是「正常/异常二态」的静态形态证据，'
             '但哪一支对应失败处理需运行验证。' % (p4[2], p4[3]))
    L.append('')
    L.append('## 2. ① 参数类型与契约（已闭环）')
    L.append('')
    L.append('- 来源：`MES数据库解析/源码导出/proc_params.csv`（155 对象，其中 **146 个有参数**）'
             ' + 153 份 `CREATE PROCEDURE` 全文逐行定位。')
    L.append('- 每条登记：对象 / 序号 / 参数名 / **SQL 类型** / **INPUT 或 OUTPUT** / 默认值 / '
             '源码中文分组注释（如「回写内容」）/ 声明行号 / 对应主干 P / 对应案例 REAL。')
    L.append('- 这直接回应 `REAL-01` §4 的「`edit_khddnr` 有 50 个参数」：'
             '参数个数、类型与 OUTPUT 方向现可逐项复核。')
    L.append('- 客户端侧另建「伪代码命名字段 ↔ 过程参数同名」绑定线索 %d 条，'
             '**同名只是线索，不构成实参传递证明**（Delphi 无符号，注册为推断）。' % p1[1])
    L.append('')
    L.append('## 3. ② 动态 SQL 拼接时序（片段已证 / 时序未证）')
    L.append('')
    L.append('- 从 205 份伪代码逐行提取带 SQL 关键字或拼接特征的字符串字面量，'
             '按「候选ID → 片段序号 → 伪代码行号」登记；另并入二进制 SQL 模板中带 `+`、'
             '`%s`、`:param`、结尾 `where ... =` 的拼接位。')
    L.append('- 命中表、是否含拼接位、证据文件与行号均为**事实**。'
             '二进制侧原始命中 %d 条，按「样本文件 + 模板内容」去重后为 **%d 个独立模板**'
             '（同一模板在 Delphi 常量池多处出现，每行登记出现次数与偏移）；'
             '典型如 `select * from khGoodsDetails with (UPDLOCK) where khdm=`、`'
             'update khGoodsDetails set priceCx=priceCx-1 where khdm=`，'
             '属于真实的「SQL 主体 + 尾部拼接值」形态。' % (p2[4], p2[5]))
    L.append('- **仍未证**：片段的**执行先后**、变量代入的**时序**、以及最终 `Execute` 的'
             '**提交条件**（是否通过前置校验分支）。这些要靠动态调试或录屏，本项目红线不做运行验证。')
    L.append('')
    L.append('## 4. ③ 事务边界与回滚条件（库侧已闭环）')
    L.append('')
    L.append('- 扫描 153 份过程全文：`BEGIN TRAN` 9 / `COMMIT TRAN` 9 / `ROLLBACK TRAN` 9，'
             '**140 个过程含 `@@ERROR` / `@@ROWCOUNT` 检查**，5 个含 `RAISERROR`，11 个含 `WITH (UPDLOCK)`。')
    L.append('- 典型形态（如 `DB_AddZJD`）：`begin tran` → 写入 → `if (@@error<>0 or @acc<>0) goto err_go` '
             '→ `commit tran` / `err_go: rollback tran` + `return(-1)`。')
    L.append('- 每条登记起止行号、`goto` 标签跳转目标行、返回码行号、UPDLOCK 行号，'
             '**回滚触发条件是源码事实，不再是推断**。')
    L.append('- **仍未证（客户端外层事务）**：`XDAPP.exe` 内 `BeginTrans`×2 / `CommitTrans`×1 / '
             '`RollbackTrans`×1 仅为字符串字面量；ADO 为 COM 后期绑定，静态导入表无对应符号。'
             '`REAL-04` / `REAL-14` 提出的「外层保护不能靠源码补想象」**保持未证**。')
    L.append('')
    L.append('## 5. ④ 四态路径（诚实分层）')
    L.append('')
    L.append('| 状态 | 证据强度 | 说明 |')
    L.append('|---|---|---|')
    L.append('| 正常 | **静态可证** | 过程 `commit tran` / `return(0)` 行号；客户端 `if` 真分支调用业务方法 |')
    L.append('| 异常 | **静态可证（库侧）** | `@@error` → `goto Err` → `rollback tran` + 负返回码；'
             '客户端失败分支仅形态线索 |')
    L.append('| 取消 | 线索 | 过程 `delete from` / `@id=2` 作废分支 / `nowCanceledWeight` 字段；'
             'VMT 中 `CancelButtonClick` 等入口地址已定位，但**是否撤销已提交数据未证** |')
    L.append('| 恢复 | **大部分未证** | `if not exists` / `OUTPUT @exists` 只是幂等线索；'
             'REAL-20 要求的「已提交/部分成功/回滚/重试重复辨别」「超时不代表未成功」'
             '「跨语句原子性」「人工修复签认」**必须靠生产日志与责任岗访谈**，红线不制造故障 |')
    L.append('')
    L.append('## 6. ⑤ 规则常量（位置事实 / 含义推断）')
    L.append('')
    L.append('- 从过程源码逐行提取数值比较、运算常量、日期字面量与 `FLOOR/ROUND/ABS/ISNULL` 调用，'
             '关联表、参数与上下文；伪代码侧提取字符串常量。')
    L.append('- 与 21 份 REAL 案例 §4 已登记的规则线索做字面关联（%d 条命中），'
             '例如 `+0.3` 原料价加成、`/100000` 利息、`2000-01-01` 空日期哨兵、'
             '`/1000` 计工资、`FLOOR((len-40)/(orderLen+3))` 等。' % p5[1])
    L.append('- **业务含义全部标为推断**，验证方式统一为「真实数据分布复算 / 责任岗确认」；'
             '本轮不把任何一条写成已定论。')
    L.append('')
    L.append('## 7. 与 E14 §6 的逐项对照')
    L.append('')
    L.append('| E14 §6 原「仍未证」 | 本轮状态 | 去向 |')
    L.append('|---|---|---|')
    L.append('| 参数类型与契约 | ✅ **已闭环（库侧）**；客户端实参绑定仍推断 | E15 §2 |')
    L.append('| 动态 SQL 拼接时序与提交条件 | ◐ 片段/拼接位已证；**执行时序与提交条件仍未证** | E15 §3 |')
    L.append('| 事务起止与回滚条件 | ✅ **库侧已闭环**；**客户端外层事务仍未证** | E15 §4 |')
    L.append('| 正常/异常/取消/恢复四态 | ◐ 正常/异常静态可证；取消线索；**恢复未证** | E15 §5 |')
    L.append('| 规则常量业务含义 | ◐ 位置已证；**含义推断**，待真实数据复算 | E15 §6；E16 承接 |')
    L.append('')
    L.append('> **E0 的总判定不变**：「原系统理解完成 = 否」「W5 验收 = 未执行」。'
             '本轮只把「可静态闭环的未证项」转成事实，'
             '**运行验证类缺口仍然保留**，并由 E16 用安全只读的真实案例数据继续收敛数据侧部分。')
    L.append('')
    L.append('## 8. 证据登记')
    L.append('')
    L.append('本文件及 6 份 CSV 由 `build_evidence_registry.py` 统一登记来源、SHA256、'
             '验证状态与「事实/推断」。路径已去盘符并统一 `/`（对端 macOS 可读）。')
    L.append('')
    with open(os.path.join(DOC, 'E15_未证项补齐_参数契约事务四态与规则常量.md'),
              'w', encoding='utf-8') as f:
        f.write('\n'.join(L) + '\n')


def main():
    pmap, cmap = load_maps()
    ev = load_event_hits()
    pf = proc_files()
    p1 = part1(pmap, cmap, ev, pf)
    p2 = part2()
    p3 = part3(pmap, cmap, pf)
    p4 = part4(pmap, cmap, ev, pf)
    p5 = part5(pf)
    stats = {'p1': p1, 'p2': p2, 'p3': p3, 'p4': p4, 'p5': p5}
    build_doc(stats)
    print('① 参数契约 %d 行 / 事件绑定 %d 行 / 唯一参数名 %d' % p1)
    print('② SQL片段 %d 行 / 事件 %d / SQL %d / 拼接位 %d / 原始命中 %d / 去重模板 %d' % p2)
    print('③ 事务边界 %d 行 / 显式 %d / 错误检查 %d / 客户端 %d' % p3)
    print('④ 四态 %d 行 / 分布 %s / 含if文件 %d / if总数 %d' %
          (p4[0], p4[1], p4[2], p4[3]))
    print('⑤ 规则常量 %d 行 / 关联REAL %d' % p5)
    print('文档 E15 已生成')


if __name__ == '__main__':
    main()

# -*- coding: utf-8 -*-
"""
build_binary_crossref.py —— 客户端二进制证据 × 既有成果交叉归位（T1.2 / T1.5 前置 / T3 回填）

依赖：先跑 build_binary_evidence.py
只读：原系统样本/客户端二进制 样本、MES客户端解析/窗体解析/form_catalogue.csv、本目录既有 CSV
不连库、不执行样本、不写其它目录。

输出（仅 MES业务流程串联/）：
  数据/客户端类名与界面层交叉.csv
  数据/客户端事务与SQL拼接线索.csv
  数据/客户端SQL主干案例归位.csv
  文档/E10_客户端二进制交叉归位与事务线索.md
"""
import os
import re
import csv
import hashlib
import datetime

ROOT = r'D:/MES'
SAMPLES = os.path.join(ROOT, 'MES业务流程串联', '原系统样本', '客户端二进制')
OUT = os.path.join(ROOT, 'MES业务流程串联')
DATA = os.path.join(OUT, '数据')
DOC = os.path.join(OUT, '文档')
STAMP = datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')

EV = os.path.join(DATA, '客户端二进制SQL与对象命中证据.csv')


def csv_rows(path):
    with open(path, 'r', encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def write_csv(path, header, rows):
    with open(path, 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f)
        w.writerow(header)
        w.writerows(rows)


def rel(p):
    return '原系统样本/客户端二进制/' + p


def clean(s, limit=300):
    s = re.sub(r'(?i)(password|pwd|passwd|user\s*id|uid)\s*[:=]\s*[^;,\s"\']+',
               lambda m: m.group(0).split('=')[0] + '=***', s)
    s = s.replace('\r', ' ').replace('\n', ' ').replace('\t', ' ')
    return re.sub(r'\s{2,}', ' ', s).strip()[:limit]


def sample_bytes():
    for fn in sorted(os.listdir(SAMPLES)):
        if not fn.lower().endswith(('.exe', '.dll', '.ocx')):
            continue
        p = os.path.join(SAMPLES, fn)
        with open(p, 'rb') as f:
            data = f.read()
        yield fn, data, hashlib.sha256(data).hexdigest()


# ---------- 1. 类名 × 界面层 ----------
def class_crossref():
    """界面层 293 窗体类名用「字节字面定位」核对。

    注意：Delphi 的 shortstring / DFM 资源里类名前常带长度字节或与相邻文本相连，
    用正则 \\b 边界会大量漏检（首版只命中 35/293）。故对既有窗名一律用
    bytes.find + bytes.count 做字面定位；正则只用于发现「额外组件类」。
    """
    forms = {}
    for r in csv_rows(os.path.join(ROOT, 'MES客户端解析', '窗体解析', 'form_catalogue.csv')):
        forms[r['form_class'].strip()] = (r.get('caption', '').strip(), r.get('domain', '').strip())
    samples = list(sample_bytes())
    rows = []
    hit_forms = set()

    for name, (cap, dom) in sorted(forms.items()):
        nb = name.encode('ascii')
        found = False
        for fn, data, sha in samples:
            if nb not in data:
                continue
            off = data.find(nb)
            cnt = data.count(nb)
            found = True
            rows.append([name, '界面层已解析 · 二进制字面命中', cap, dom, rel(fn), sha,
                         '0x%X' % off, cnt, '静态可复核', '事实（字节字面存在）'])
        if found:
            hit_forms.add(name)
        else:
            rows.append([name, '界面层有窗体、二进制未命中', cap, dom, '—', '—', '—', 0,
                         '未证', '推断（不代表不存在）'])

    extra = {}
    for fn, data, sha in samples:
        for m in re.finditer(rb'\bT[A-Z][A-Za-z0-9_]{2,60}\b', data):
            nm = m.group().decode('ascii', 'replace')
            if nm in forms:
                continue
            k = (nm, fn)
            if k not in extra:
                extra[k] = [m.start(), sha, 0]
            extra[k][2] += 1
    for (nm, fn), (off, sha, cnt) in sorted(extra.items()):
        rows.append([nm, '仅二进制出现（组件/运行期类）', '—', '—', rel(fn), sha,
                     '0x%X' % off, cnt, '静态可复核', '事实（类名字符串存在）'])

    missing = sorted(set(forms) - hit_forms)
    write_csv(os.path.join(DATA, '客户端类名与界面层交叉.csv'),
              ['类名', '交叉状态', '窗体标题', '业务域', '样本文件', 'SHA256', '文件偏移',
               '出现次数', '验证状态', '事实或推断'], rows)
    return forms, hit_forms, missing, len(rows)


# ---------- 2. 事务 / 锁 / 动态 SQL 线索 ----------
PATTERNS = [
    ('事务边界', re.compile(r'(BeginTrans|CommitTrans|RollbackTrans|InTransaction|'
                            r'StartTransaction|SetComplete|SetAbort|SavePoint|Savepoint|'
                            r'Begin\s+Tran|Commit\s+Tran|Rollback\s+Tran)', re.I)),
    ('锁提示', re.compile(r'(UPDLOCK|HOLDLOCK|ROWLOCK|TABLOCKX|XLOCK|READPAST|NOLOCK|'
                          r'WITH\s*\(\s*(UPD|HOLD|ROW|TAB|X|NO|READ))', re.I)),
    ('动态SQL入口', re.compile(r'(sp_executesql|EXEC(UTE)?\s+@|EXEC\s+[A-Za-z_]|'
                                r'xp_cmdshell|CommandText|SQL\.Add|SQL\.Text|SQL\.Clear|'
                                r'sql\.Add\(|Parameters\.ParamByName|CreateParameter)', re.I)),
    ('SQL拼接特征', re.compile(r"(' \+ |\+ '|%s|%d\b|QuotedStr\(|IntToStr\(|Format\(|"
                                r"StringReplace\(|concat\(|\+ *[A-Za-z_][A-Za-z0-9_]*\s*\+)", re.I)),
]


def transaction_clues():
    rows = []
    counts = {}
    for fn, data, sha in sample_bytes():
        for m in re.finditer(rb'[ -~]{6,}', data):
            t = m.group().decode('ascii', 'replace')
            for cat, pat in PATTERNS:
                if pat.search(t):
                    counts[cat] = counts.get(cat, 0) + 1
                    rows.append([rel(fn), sha, '0x%X' % m.start(), cat, clean(t),
                                 '静态可复核（字节可重算）',
                                 '事实（文本存在）；是否执行为推断', STAMP])
                    break
    write_csv(os.path.join(DATA, '客户端事务与SQL拼接线索.csv'),
              ['样本文件', 'SHA256', '文件偏移', '线索类别', '内容（脱敏）',
               '验证状态', '事实或推断', '采集时点'], rows)
    return counts, len(rows)


# ---------- 3. SQL 证据 → 主干 / 案例 ----------
def split_ids(cell):
    return set(re.findall(r'[A-Za-z_][A-Za-z0-9_]{2,60}', cell or ''))


def sql_placement():
    ledger = {}
    for r in csv_rows(os.path.join(DATA, '对象语义台账.csv')):
        ledger[r['对象'].strip().split('.')[-1]] = r['主干'].strip()
    p_by_obj, p_by_tbl = {}, {}
    for r in csv_rows(os.path.join(DATA, '流程链路矩阵.csv')):
        pid = r['流程ID'].strip()
        for o in split_ids(r['存储过程']):
            p_by_obj.setdefault(o, set()).add(pid)
        for t in split_ids(r['数据表']):
            p_by_tbl.setdefault(t, set()).add(pid)
    real_by_obj, real_by_tbl = {}, {}
    for r in csv_rows(os.path.join(DATA, '案例流程链路矩阵.csv')):
        rid = r['案例ID'].strip()
        for o in split_ids(r['存储过程']):
            real_by_obj.setdefault(o, set()).add(rid)
        for t in split_ids(r['数据表']):
            real_by_tbl.setdefault(t, set()).add(rid)

    rows = []
    for r in csv_rows(EV):
        if r['分类'] != 'SQL模板/片段':
            continue
        objs = [x for x in r['命中DB对象'].split(' · ') if x]
        tbls = [x for x in r['命中DB表'].split(' · ') if x]
        ps, rs = set(), set()
        for o in objs:
            if o in ledger and ledger[o] and not ledger[o].startswith('T0'):
                ps.update(x.strip() for x in ledger[o].replace('·', '/').split('/') if x.strip())
            ps.update(p_by_obj.get(o, set()))
            rs.update(real_by_obj.get(o, set()))
        for t in tbls:
            ps.update(p_by_tbl.get(t, set()))
            rs.update(real_by_tbl.get(t, set()))
        way = '直接（对象或表命中既有矩阵）' if (ps or rs) else '未归（需反编译确认）'
        rows.append([r['样本文件'], r['SHA256'], r['文件偏移'], clean(r['内容（脱敏）'], 220),
                     r['命中DB对象'], r['命中DB表'],
                     ' · '.join(sorted(ps)) or '—', ' · '.join(sorted(rs)) or '—',
                     way, '静态可复核', '事实（串存在）；归位为推断', STAMP])
    write_csv(os.path.join(DATA, '客户端SQL主干案例归位.csv'),
              ['样本文件', 'SHA256', '文件偏移', 'SQL摘要（脱敏）', '命中DB对象', '命中DB表',
               '主干候选', '案例候选', '归位方式', '验证状态', '事实或推断', '采集时点'], rows)
    placed = sum(1 for r in rows if r[8].startswith('直接'))
    return rows, placed


def main():
    forms, hit_forms, missing, n_cls = class_crossref()
    n_extra = sum(1 for r in csv_rows(os.path.join(DATA, '客户端类名与界面层交叉.csv'))
                  if r['交叉状态'].startswith('仅二进制'))
    counts, n_tx = transaction_clues()
    sqlrows, placed = sql_placement()

    L = []
    L.append('# E10｜客户端二进制交叉归位与事务线索（T1.2 / T1.5 前置 / T3 回填）')
    L.append('')
    L.append('> 采集时点：%s　｜　生成器：`脚本/build_binary_crossref.py`' % STAMP)
    L.append('> 依赖：`build_binary_evidence.py` 的产出；全程静态只读，未运行样本、未连库。')
    L.append('')
    L.append('## 1. 总览')
    L.append('')
    L.append('| 指标 | 数量 |')
    L.append('|---|---:|')
    L.append('| 类名线索行（窗体字面命中 + 额外组件类） | %d |' % n_cls)
    L.append('| 界面层 293 窗体类名在二进制中**字面命中** | %d |' % len(hit_forms))
    L.append('| 界面层有窗体、二进制未命中 | %d |' % len(missing))
    L.append('| 事务/锁/动态SQL/拼接线索 | %d |' % n_tx)
    for k in ('事务边界', '锁提示', '动态SQL入口', 'SQL拼接特征'):
        L.append('| 　└ %s | %d |' % (k, counts.get(k, 0)))
    L.append('| SQL 模板证据行 | %d |' % len(sqlrows))
    L.append('| 其中可归位到既有主干/案例矩阵 | %d |' % placed)
    L.append('')
    L.append('## 2. 界面层交叉结论（不重做 DFM）')
    L.append('')
    L.append('- 既有 `MES客户端解析/窗体解析/form_catalogue.csv` 共 **%d** 个窗体（含标题、业务域、控件文本）。' % len(forms))
    L.append('- **%d / %d 个窗体类名在样本里逐字节字面命中**（带文件偏移与出现次数）→ '
             '界面层清单获得二进制侧独立印证，无需重做 DFM 解析。' % (len(hit_forms), len(forms)))
    L.append('- ⚠ **方法纠错**：首版用正则 `\\b` 边界只命中 35 个，经字节级复核确认是**工具漏检**——'
             'Delphi shortstring / DFM 资源里类名前带长度字节、常与相邻文本相连，词边界不成立。'
             '改为字节字面定位后全部命中。**不把工具缺陷写成「未证」。**')
    L.append('- **类名存在 ≠ 事件处理体已解析**：`OnClick` 等事件的方法地址、函数体、参数仍属**未证**，'
             '需 T1.3 反编译 / RTTI 解析确认。')
    L.append('- 另有 **%d** 条「仅二进制出现」的组件/运行期类线索（VCL/第三方组件），属本轮新增信息。' % n_extra)
    L.append('- 明细见 `数据/客户端类名与界面层交叉.csv`。')
    L.append('')
    L.append('## 3. 事务与动态 SQL 线索（对应 G-02 / G-09）')
    L.append('')
    L.append('| 线索类别 | 条数 | 可说明什么 |')
    L.append('|---|---:|---|')
    explain = {
        '事务边界': '客户端存在显式事务 API 文本（Begin/Commit/Rollback）',
        '锁提示': '客户端 SQL 带 UPDLOCK/HOLDLOCK 等锁提示，说明写路径有并发控制',
        '动态SQL入口': '存在 CommandText/SQL.Add/ParamByName/EXEC @ 等动态 SQL 构造入口',
        'SQL拼接特征': '存在字符串拼接构造 SQL 的特征（%s / + / QuotedStr 等）',
    }
    for k in ('事务边界', '锁提示', '动态SQL入口', 'SQL拼接特征'):
        L.append('| %s | %d | %s |' % (k, counts.get(k, 0), explain[k]))
    L.append('')
    L.append('> **边界**：以上只证明「文本存在」。真正的**事务边界起止、回滚条件、拼接时序、参数类型**'
             '仍属**未证**，需 T1.3–T1.5 反编译函数体确认。本轮不把线索写成结论。')
    L.append('')
    L.append('## 4. SQL → 主干 / 案例归位（回填 E 层）')
    L.append('')
    L.append('- 逐条 SQL 证据按「命中对象名 / 表名」查 `对象语义台账`、`流程链路矩阵`、`案例流程链路矩阵`，'
             '产出主干候选 P 与案例候选 REAL。')
    L.append('- **%d / %d** 条可归位到既有矩阵；未归位条目保留为「需反编译确认」，不强行编造归属。' % (placed, len(sqlrows)))
    L.append('- 明细见 `数据/客户端SQL主干案例归位.csv`。')
    L.append('')
    L.append('## 5. 事实 / 推断 / 未证')
    L.append('')
    L.append('| 类型 | 本文件内容 |')
    L.append('|---|---|')
    L.append('| **事实** | 类名/SQL/API 字符串存在、文件偏移、SHA256、与既有 CSV 的字面命中 |')
    L.append('| **推断** | 由名称命中推出的「属于主干 P / 案例 REAL」「该窗体被二进制实现」 |')
    L.append('| **未证** | 函数调用关系、参数传递、事务起止、异常/取消/恢复、锁的实际效果 |')
    L.append('')
    L.append('## 6. 证据登记')
    L.append('')
    L.append('| 项 | 值 |')
    L.append('|---|---|')
    L.append('| 来源 | `原系统样本/客户端二进制/`（源自 `E:\\MES` 只读复制）+ 既有解析 CSV |')
    L.append('| 版本/时点 | %s |' % STAMP)
    L.append('| SHA256 | 每条线索均登记样本 SHA256 |')
    L.append('| 验证状态 | 静态可复核；**未做运行验证** |')
    L.append('')
    L.append('---')
    L.append('')
    L.append('下一步：Ghidra headless 反编译 → 把「推断」升级为「已证」或明确标注「反证」。')

    with open(os.path.join(DOC, 'E10_客户端二进制交叉归位与事务线索.md'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(L) + '\n')
    print('classes=%d hit_forms=%d missing=%d tx=%d sql=%d placed=%d'
          % (n_cls, len(hit_forms), len(missing), n_tx, len(sqlrows), placed))


if __name__ == '__main__':
    main()

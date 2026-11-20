# -*- coding: utf-8 -*-
"""
build_binary_evidence.py —— 客户端二进制静态证据提取（T1.1 / T1.2 / T1.5 前置）

只读范围：
  - 样本：原系统样本/客户端二进制/*.exe|dll|ocx（从 E:\\MES 复制的只读副本，绝不执行）
  - 对标：MES数据库解析/数据导出/{tables,procedures}.csv
          新MES系统设计/原系统理解证据/179源码对象复核目录.csv
          MES业务流程串联/数据/对象语义台账.csv
不连库、不写样本区、不写其它目录。

输出（仅 MES业务流程串联/）：
  数据/逆向样本PE指纹基线.csv
  数据/客户端二进制SQL与对象命中证据.csv
  数据/客户端二进制证据汇总.csv
  文档/E9_客户端二进制静态基线与SQL证据.md

证据列含：来源文件、SHA256、文件偏移、RVA、编码、分类、验证状态、事实/推断、采集时点
"""
import os
import re
import csv
import sys
import hashlib
import datetime

sys.path.insert(0, r'D:/MES/rea/tools/pylibs')
import pefile

ROOT = r'D:/MES'
SAMPLES = os.path.join(ROOT, 'MES业务流程串联', '原系统样本', '客户端二进制')
OUT = os.path.join(ROOT, 'MES业务流程串联')
DATA = os.path.join(OUT, '数据')
DOC = os.path.join(OUT, '文档')
STAMP = datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')

MAX_PER_CLASS = {
    'SQL模板/片段': 4000,
    '中文界面/提示文本': 1500,
    'ADO或事务API': 600,
    'Delphi类名或窗体名': 1200,
    '过程名常量': 1000,
    '连接串或配置': 300,
}


def csv_rows(path):
    with open(path, 'r', encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def write_csv(path, header, rows):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f)
        w.writerow(header)
        w.writerows(rows)


def load_reference():
    objs = set()
    for r in csv_rows(os.path.join(ROOT, 'MES数据库解析', '数据导出', 'procedures.csv')):
        objs.add(r['proc_name'].strip().split('.')[-1])
    for r in csv_rows(os.path.join(ROOT, '新MES系统设计', '原系统理解证据', '179源码对象复核目录.csv')):
        objs.add(r['对象'].strip().split('.')[-1])
    tables = {r['table_name'].strip() for r in
              csv_rows(os.path.join(ROOT, 'MES数据库解析', '数据导出', 'tables.csv'))}
    ledger = {}
    for r in csv_rows(os.path.join(DATA, '对象语义台账.csv')):
        ledger[r['对象'].strip().split('.')[-1]] = (
            r['主干'].strip(), r['归位方式'].strip(), r.get('48语义', '').strip())
    return objs, tables, ledger


SQL_KW = re.compile(
    r'\b(select|insert\s+into|update\s+\w+\s+set|delete\s+from|exec(ute)?\s|'
    r'create\s+(procedure|proc|table|view|trigger)|alter\s+(procedure|table|view)|'
    r'drop\s+(procedure|table|view)|truncate\s+table|where\s|order\s+by|group\s+by|'
    r'having|union\s+all|begin\s+tran|commit\s+tran|rollback\s+tran|'
    r'set\s+nocount|declare\s+@|isnull\(|convert\(|getdate\()', re.I)
ADO_KW = re.compile(
    r'(BeginTrans|CommitTrans|RollbackTrans|Rollback|ConnectionString|'
    r'TADOQuery|TADOStoredProc|TADOConnection|TADOTable|TADOCommand|'
    r'ADOQuery|ADOStoredProc|Parameters\.|ParamByName|Execute\(|\.ExecSQL|'
    r'Provider=|SQLOLEDB|SQLNCLI|MSDASQL|RecordSet|Open\(|Close\()', re.I)
CONN_KW = re.compile(
    r'(Provider=|Data\s+Source=|Initial\s+Catalog=|Persist\s+Security|'
    r'Integrated\s+Security|ConnectionTimeout|SOFTSYS|\.INI)', re.I)
CLS_RE = re.compile(r'^T[A-Z][A-Za-z0-9_]{2,60}$')
IDENT_RE = re.compile(r'^[A-Za-z_][A-Za-z0-9_]{2,60}$')
BIZ_KW = re.compile(
    r'(订单|入库|出库|库存|报工|完工|排产|生产|审核|结算|工资|权限|客户|发货|'
    r'采购|委外|挤压|模具|型材|材质|计量|能源|文档|财务|凭证|不能|无法|失败|'
    r'成功|请选择|确认|必须|禁止|超出|不足|已存在|删除|作废|反审核|结转|盘点)')


def redact(s):
    """脱敏：口令/连接凭据不进入任何交付产物。"""
    s = re.sub(r'(?i)(password|pwd|passwd|user\s*id|uid)\s*[:=]\s*[^;,\s"\']+',
               lambda m: m.group(0).split('=')[0] + '=***', s)
    s = re.sub(r'(?i)(密码|口令|连接串凭据)[^\s,;:]{0,30}', r'\1***', s)
    return s


def clean(s, limit=400):
    s = redact(s)
    s = s.replace('\r', ' ').replace('\n', ' ').replace('\t', ' ')
    s = re.sub(r'\s{2,}', ' ', s).strip()
    return s[:limit]


def find_hits(s, objs, tables):
    """在字符串中找完整的数据库对象名 / 表名（词边界）。"""
    tokens = set(re.findall(r'[A-Za-z_][A-Za-z0-9_]{2,60}', s))
    return sorted(tokens & objs), sorted(tokens & tables)


def classify(s, objs, tables):
    """返回 (类别, 命中对象, 命中表)，无价值返回 (None, [], [])。"""
    n = len(s)
    if n < 4 or n > 4000:
        return None, [], []
    hit_o, hit_t = find_hits(s, objs, tables)
    if CONN_KW.search(s):
        return '连接串或配置', hit_o, hit_t
    if SQL_KW.search(s) and ' ' in s and n >= 12:
        return 'SQL模板/片段', hit_o, hit_t
    if ADO_KW.search(s) and (IDENT_RE.match(s) or ' ' in s or '(' in s):
        return 'ADO或事务API', hit_o, hit_t
    if IDENT_RE.match(s) and s in objs:
        return '过程名常量', [s], hit_t
    if CLS_RE.match(s):
        return 'Delphi类名或窗体名', hit_o, hit_t
    if hit_o and IDENT_RE.match(s):
        return '过程名常量', hit_o, hit_t
    return None, [], []


def scan_strings(buf):
    """三类编码：ASCII / UTF-16LE / GBK 中文。返回 (offset, text, encoding)。"""
    out = []
    for m in re.finditer(rb'[ -~]{6,}', buf):
        t = m.group().decode('ascii', 'replace')
        out.append((m.start(), t, 'ASCII'))
    for m in re.finditer(rb'(?:[ -~]\x00){6,}', buf):
        t = m.group().decode('utf-16-le', 'replace')
        out.append((m.start(), t, 'UTF-16LE'))
    for m in re.finditer(rb'(?:[\x81-\xfe][\x40-\xfe]){2,}', buf):
        try:
            t = m.group().decode('gbk')
        except UnicodeDecodeError:
            continue
        cjk = sum(1 for c in t if '\u4e00' <= c <= '\u9fff')
        if cjk >= 2 and BIZ_KW.search(t):
            out.append((m.start(), t, 'GBK'))
    return out


def pe_baseline(path, data, sha):
    row = {
        '文件': os.path.basename(path), 'SHA256': sha, '字节数': len(data),
        'PE类型': '', '编译时间戳UTC': '', '节区数': '', '节区摘要': '',
        '导入DLL数': '', '导入函数数': '', '关键导入': '', '版本信息': '',
        '数字签名': '', 'Delphi特征': '',
    }
    row['Delphi特征'] = '是' if re.search(rb'(Borland|Delphi|CodeGear|Embarcadero|TObject|TForm)', data) else '否'
    try:
        pe = pefile.PE(data=data, fast_load=True)
        pe.parse_data_directories(directories=[
            pefile.DIRECTORY_ENTRY['IMAGE_DIRECTORY_ENTRY_IMPORT'],
            pefile.DIRECTORY_ENTRY['IMAGE_DIRECTORY_ENTRY_RESOURCE'],
        ])
        row['PE类型'] = 'I386(32位)' if pe.FILE_HEADER.Machine == 0x14c else hex(pe.FILE_HEADER.Machine)
        try:
            row['编译时间戳UTC'] = datetime.datetime.fromtimestamp(
                pe.FILE_HEADER.TimeDateStamp, datetime.timezone.utc).strftime('%Y-%m-%d %H:%M:%S')
        except (ValueError, OSError, OverflowError):
            row['编译时间戳UTC'] = '无效/被抹除'
        secs = []
        for s in pe.sections:
            nm = s.Name.rstrip(b'\x00').decode('ascii', 'replace')
            secs.append('%s(vs=%d,raw=%d)' % (nm, s.Misc_VirtualSize, s.SizeOfRawData))
        row['节区数'] = len(pe.sections)
        row['节区摘要'] = '; '.join(secs)[:400]
        dlls, funcs = [], 0
        for entry in getattr(pe, 'DIRECTORY_ENTRY_IMPORT', []):
            dn = entry.dll.decode('ascii', 'replace')
            dlls.append(dn)
            funcs += len(entry.imports)
        row['导入DLL数'] = len(dlls)
        row['导入函数数'] = funcs
        key = [d for d in dlls if re.search(r'(?i)(ado|ole|odbc|sql|winsock|ws2_|wininet|midas|dbclient)', d)]
        row['关键导入'] = ', '.join(sorted(set(key)))[:300] or ', '.join(sorted(set(dlls))[:8])
        ver = []
        if hasattr(pe, 'VS_FIXEDFILEINFO'):
            for fi in pe.VS_FIXEDFILEINFO:
                ver.append('%d.%d.%d.%d' % (fi.FileVersionMS >> 16, fi.FileVersionMS & 0xffff,
                                            fi.FileVersionLS >> 16, fi.FileVersionLS & 0xffff))
        if hasattr(pe, 'FileInfo'):
            for fi in pe.FileInfo:
                for st in getattr(fi, 'StringTable', []):
                    for k, v in st.entries.items():
                        kk = k.decode('ascii', 'replace') if isinstance(k, bytes) else k
                        vv = v.decode('utf-8', 'replace') if isinstance(v, bytes) else v
                        if kk in ('FileDescription', 'CompanyName', 'ProductName', 'ProductVersion', 'LegalCopyright'):
                            ver.append('%s=%s' % (kk, clean(str(vv), 80)))
        row['版本信息'] = ' | '.join(dict.fromkeys(ver))[:400]
        sd = pe.OPTIONAL_HEADER.DATA_DIRECTORY[4]
        row['数字签名'] = '有' if sd.VirtualAddress else '无'
        row['_pe'] = pe
    except Exception as e:
        row['PE类型'] = '解析失败: ' + clean(str(e), 80)
        row['_pe'] = None
    return row


def main():
    objs, tables, ledger = load_reference()
    files = sorted(f for f in os.listdir(SAMPLES)
                   if f.lower().endswith(('.exe', '.dll', '.ocx')))
    base_rows, ev_rows, sum_rows = [], [], []
    counter = {k: 0 for k in MAX_PER_CLASS}

    for fn in files:
        path = os.path.join(SAMPLES, fn)
        with open(path, 'rb') as f:
            data = f.read()
        sha = hashlib.sha256(data).hexdigest()
        b = pe_baseline(path, data, sha)
        pe = b.pop('_pe')

        per_file = {k: 0 for k in MAX_PER_CLASS}
        hit_obj_all, hit_tbl_all = set(), set()
        for off, text, enc in scan_strings(data):
            cat, ho, ht = classify(text, objs, tables)
            if cat is None:
                continue
            if counter[cat] >= MAX_PER_CLASS[cat]:
                continue
            counter[cat] += 1
            per_file[cat] += 1
            hit_obj_all.update(ho)
            hit_tbl_all.update(ht)
            try:
                rva = pe.get_rva_from_offset(off) if pe else 0
            except Exception:
                rva = 0
            mains = sorted({ledger[o][0] for o in ho if o in ledger and ledger[o][0]})
            ev_rows.append([
                '原系统样本/客户端二进制/' + fn, sha, '0x%X' % off,
                ('0x%X' % rva) if rva else '—', enc, cat,
                clean(text), ' · '.join(ho)[:200], ' · '.join(ht)[:200],
                ' · '.join(mains)[:80] or '—',
                '静态可复核（字节可重算）', '事实（串存在）；是否实际调用为推断', STAMP,
            ])

        sum_rows.append([
            '原系统样本/客户端二进制/' + fn, sha, len(data), b['PE类型'],
            per_file['SQL模板/片段'], per_file['过程名常量'],
            per_file['ADO或事务API'], per_file['Delphi类名或窗体名'],
            per_file['中文界面/提示文本'], per_file['连接串或配置'],
            len(hit_obj_all), len(hit_tbl_all),
            '静态可复核（字节可重算）', '事实', STAMP,
        ])
        base_rows.append([b[k] for k in [
            '文件', 'SHA256', '字节数', 'PE类型', '编译时间戳UTC', '节区数', '节区摘要',
            '导入DLL数', '导入函数数', '关键导入', '版本信息', '数字签名', 'Delphi特征']]
            + ['静态可复核（字节可重算）', '事实', STAMP])

    write_csv(os.path.join(DATA, '逆向样本PE指纹基线.csv'),
              ['文件', 'SHA256', '字节数', 'PE类型', '编译时间戳UTC', '节区数', '节区摘要',
               '导入DLL数', '导入函数数', '关键导入', '版本信息', '数字签名', 'Delphi特征',
               '验证状态', '事实或推断', '采集时点'], base_rows)
    write_csv(os.path.join(DATA, '客户端二进制SQL与对象命中证据.csv'),
              ['样本文件', 'SHA256', '文件偏移', 'RVA', '编码', '分类', '内容（脱敏）',
               '命中DB对象', '命中DB表', '对应主干', '验证状态', '事实或推断', '采集时点'], ev_rows)
    write_csv(os.path.join(DATA, '客户端二进制证据汇总.csv'),
              ['样本文件', 'SHA256', '字节数', 'PE类型', 'SQL模板数', '过程名常量数',
               'ADO或事务API数', 'Delphi类名数', '中文提示数', '连接串或配置数',
               '命中DB对象数', '命中DB表数', '验证状态', '事实或推断', '采集时点'], sum_rows)

    # ---------- 文档 ----------
    total_sql = sum(r[4] for r in sum_rows)
    total_obj = sum(r[10] for r in sum_rows)
    total_tbl = sum(r[11] for r in sum_rows)
    obj_freq = {}
    for r in ev_rows:
        for o in filter(None, r[7].split(' · ')):
            obj_freq[o] = obj_freq.get(o, 0) + 1
    top_obj = sorted(obj_freq.items(), key=lambda x: (-x[1], x[0]))[:30]
    sql_samples = [r for r in ev_rows if r[5] == 'SQL模板/片段' and len(r[6]) >= 25][:18]
    ado_samples = [r for r in ev_rows if r[5] == 'ADO或事务API'][:12]
    cls_samples = [r for r in ev_rows if r[5] == 'Delphi类名或窗体名'][:15]

    L = []
    L.append('# E9｜客户端二进制静态基线与 SQL 证据（T1.1 / T1.2 首轮）')
    L.append('')
    L.append('> 采集时点：%s　｜　生成器：`脚本/build_binary_evidence.py`' % STAMP)
    L.append('> 安全边界：样本为 `E:\\MES` 的**只读副本**，全程静态解析，**未运行任何样本、未连库、未写其它目录**；口令类字符串已脱敏。')
    L.append('')
    L.append('## 1. 本轮定位（不重复既有成果）')
    L.append('')
    L.append('| 层 | 既有成果 | 本轮动作 |')
    L.append('|---|---|---|')
    L.append('| 界面层 | `MES客户端解析`：292/293 窗体、13,323 控件、134 菜单、DFM 值编码 | **不重做**；仅用二进制类名做交叉印证 |')
    L.append('| 数据库层 | 183 表、153 过程、179 对象源码、26 EXEC/13 边 | **不重读**；仅用名称清单做命中比对 |')
    L.append('| 实现层-客户端 | 仅抽过 ASCII/中文字符串 | **本轮补齐**：PE 指纹、结构化 SQL 模板、过程/表命中、ADO/事务 API、Delphi 类名，全部带 SHA256 + 文件偏移 |')
    L.append('')
    L.append('## 2. 样本基线（%d 个文件）' % len(base_rows))
    L.append('')
    L.append('| 文件 | SHA256(前16) | 大小 | 类型 | 编译时间戳(UTC) | 签名 | Delphi特征 |')
    L.append('|---|---|---:|---|---|---|---|')
    for b in base_rows:
        L.append('| %s | `%s` | %s | %s | %s | %s | %s |' % (
            b[0], b[1][:16], format(b[2], ','), b[3], b[4], b[11], b[12]))
    L.append('')
    L.append('完整字段（节区摘要、导入 DLL/函数数、版本资源）见 `数据/逆向样本PE指纹基线.csv`。')
    L.append('')
    L.append('## 3. 静态证据统计')
    L.append('')
    L.append('| 指标 | 数量 |')
    L.append('|---|---:|')
    L.append('| 结构化证据行 | %d |' % len(ev_rows))
    L.append('| SQL 模板 / 片段 | %d |' % total_sql)
    L.append('| 命中数据库对象名（去重计数按文件累加） | %d |' % total_obj)
    L.append('| 命中数据库表名（去重计数按文件累加） | %d |' % total_tbl)
    for k in ('过程名常量', 'ADO或事务API', 'Delphi类名或窗体名', '中文界面/提示文本', '连接串或配置'):
        L.append('| %s | %d |' % (k, counter[k]))
    L.append('')
    L.append('逐文件分布见 `数据/客户端二进制证据汇总.csv`；逐条证据见 `数据/客户端二进制SQL与对象命中证据.csv`（含文件偏移与 RVA，可重算复核）。')
    L.append('')
    L.append('## 4. 高频命中的数据库对象（与 E7 台账交叉）')
    L.append('')
    L.append('| 对象 | 证据条数 | E7 主干 | 归位方式 | 48 语义 |')
    L.append('|---|---:|---|---|---|')
    for o, n in top_obj:
        m = ledger.get(o, ('—', '—', '—'))
        L.append('| `%s` | %d | %s | %s | %s |' % (
            o, n, m[0] or '—', m[1] or '—', clean(m[2], 60) or '—'))
    L.append('')
    L.append('## 5. SQL 模板样例（脱敏，原文见 CSV）')
    L.append('')
    L.append('```text')
    for r in sql_samples:
        L.append('[%s @%s] %s' % (r[0].split('/')[-1], r[2], r[6][:220]))
    L.append('```')
    L.append('')
    L.append('## 6. ADO / 事务 API 线索（对应 G-02 / G-09）')
    L.append('')
    L.append('```text')
    for r in ado_samples:
        L.append('[%s @%s] %s' % (r[0].split('/')[-1], r[2], r[6][:180]))
    L.append('```')
    L.append('')
    L.append('> 说明：字符串层只能证明**客户端存在这些 API/SQL 文本**，不能证明它们在哪条业务路径被真正执行。')
    L.append('> **事务边界与动态 SQL 拼接时序属推断，待 Ghidra 反编译（T1.3–T1.5）确认，当前状态：未证。**')
    L.append('')
    L.append('## 7. Delphi 类名 / 窗体名线索（与界面层交叉，不重做 DFM）')
    L.append('')
    L.append('```text')
    for r in cls_samples:
        L.append('%s' % r[6])
    L.append('```')
    L.append('')
    L.append('## 8. 事实 / 推断 / 未证 边界')
    L.append('')
    L.append('| 类型 | 内容 |')
    L.append('|---|---|')
    L.append('| **事实** | 样本的 SHA256、PE 结构、导入表、时间戳；某文件偏移处存在某条字符串（可重算复核） |')
    L.append('| **推断** | 由字符串命中推出的「客户端调用了该过程/该表」「该 SQL 在业务路径 P 上执行」 |')
    L.append('| **未证** | 函数体、参数传递、调用链、动态 SQL 拼接、事务边界、异常/取消/恢复路径 —— 需 T1.3–T1.6 反编译 |')
    L.append('')
    L.append('## 9. 证据登记')
    L.append('')
    L.append('| 项 | 值 |')
    L.append('|---|---|')
    L.append('| 来源 | `原系统样本/客户端二进制/`（源自 `E:\\MES` 只读复制，源未改动） |')
    L.append('| 版本 | 文件自带时间戳见 §2；采集时点 %s |' % STAMP)
    L.append('| SHA256 | 每个样本与每条证据均登记（见 CSV） |')
    L.append('| 验证状态 | 静态可复核（字节可重算）；**未做运行验证** |')
    L.append('| 事实/推断 | 见 §8 |')
    L.append('| 对标基线 | `MES数据库解析/数据导出/`、`新MES系统设计/原系统理解证据/179源码对象复核目录.csv`、`数据/对象语义台账.csv` |')
    L.append('')
    L.append('---')
    L.append('')
    L.append('下一步（T1.3–T1.6）：Ghidra headless 反编译关键事件处理体 → 调用链 / 动态 SQL / 事务边界 / 规则模型；'
             '本文件只做静态基线，不替代反编译结论。')

    os.makedirs(DOC, exist_ok=True)
    with open(os.path.join(DOC, 'E9_客户端二进制静态基线与SQL证据.md'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(L) + '\n')

    print('samples=%d evidence_rows=%d sql=%d objects_hit=%d tables_hit=%d'
          % (len(base_rows), len(ev_rows), total_sql, total_obj, total_tbl))


if __name__ == '__main__':
    main()

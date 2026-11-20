# -*- coding: utf-8 -*-
"""
build_decompiled_evidence.py —— Ghidra 反编译产物整理与证据登记（T1.3 / T1.4 / T1.5 / T1.6）

输入（工具目录，只读）：
  原系统样本/反编译中间产物/decompiled_all/index.tsv + *.c   （BatchDecompile.java 产出）
既有只读对标：
  MES数据库解析/数据导出/{columns,procedures,tables}.csv
  MES业务流程串联/数据/224动作_事件入口地址回填.csv

输出（仅 MES业务流程串联/）：
  反编译伪代码/*.c                    206 份 Ghidra C 伪代码全文（供对端全量阅读）
  反编译伪代码/manifest.csv           逐份 SHA256 / 版本 / 验证状态
  数据/反编译函数索引.csv
  数据/反编译调用边.csv
  数据/反编译字段与过程命中.csv
  文档/E14_反编译函数体与调用链证据.md
"""
import os
import re
import csv
import glob
import shutil
import hashlib
import datetime

ROOT = r'D:/MES'
OUT = os.path.join(ROOT, 'MES业务流程串联')
DATA = os.path.join(OUT, '数据')
DOC = os.path.join(OUT, '文档')
CODE = os.path.join(OUT, '反编译伪代码')
SRC = os.path.join(OUT, '原系统样本', '反编译中间产物', 'decompiled_all')
STAMP = datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')

DB = os.path.join(ROOT, 'MES数据库解析', '数据导出')

C_KEYWORDS = {
    'if', 'while', 'for', 'return', 'sizeof', 'switch', 'case', 'default', 'break',
    'continue', 'void', 'int', 'char', 'long', 'short', 'unsigned', 'signed', 'float',
    'double', 'undefined', 'undefined1', 'undefined2', 'undefined4', 'undefined8',
    'byte', 'bool', 'true', 'false', 'else', 'do', 'goto', 'typedef', 'struct',
}
SQL_WORDS = ('select', 'insert', 'update', 'delete', 'exec', 'execute', 'where',
             'from', 'values', 'set', 'order', 'group', 'having', 'join', 'commit',
             'rollback', 'begin', 'tran', 'nolock', 'updlock', 'create', 'drop')
TX_WORDS = ('begintran', 'committran', 'rollbacktrans', 'rollback', 'intransaction',
            'starttransaction', 'setcomplete', 'setabort')


def rows(path, sep=','):
    with open(path, 'r', encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f, delimiter=sep))


def write_csv(path, header, data):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f)
        w.writerow(header)
        w.writerows(data)


def sha(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''):
            h.update(b)
    return h.hexdigest()


def main():
    os.makedirs(CODE, exist_ok=True)
    idx_path = os.path.join(SRC, 'index.tsv')
    if not os.path.isfile(idx_path):
        raise SystemExit('反编译索引不存在：' + idx_path)
    idx = rows(idx_path, '\t')

    fields = {r['column_name'].strip().lower(): r['column_name'].strip()
              for r in rows(os.path.join(DB, 'columns.csv'))}
    procs = {r['proc_name'].strip().lower(): r['proc_name'].strip()
             for r in rows(os.path.join(DB, 'procedures.csv'))}
    tables = {r['table_name'].strip().lower(): r['table_name'].strip()
              for r in rows(os.path.join(DB, 'tables.csv'))}

    backfill = {}
    for r in rows(os.path.join(DATA, '224动作_事件入口地址回填.csv')):
        backfill[r['候选ID']] = r

    manifest, func_rows, edge_rows, hit_rows, sql_rows = [], [], [], [], []
    ok = 0
    total_calls = 0
    call_freq = {}
    SQL_KW = re.compile(
        r'\b(select|insert\s+into|update\s+\w+\s+set|delete\s+from|exec(ute)?\s|'
        r'where|order\s+by|group\s+by|having|union|create\s+(table|view|proc)|'
        r'alter\s+table|drop\s+table|with\s*\()', re.I)

    for r in idx:
        cid = r['id']
        form = r['form']
        event = r['event']
        va = r['va']
        status = r['status']
        fname = re.sub(r'[^A-Za-z0-9_.-]', '_', cid + '_' + form + '_' + event) + '.c'
        src = os.path.join(SRC, fname)
        if not os.path.isfile(src):
            continue
        dst = os.path.join(CODE, fname)
        shutil.copy2(src, dst)
        c = open(src, 'r', encoding='utf-8', errors='replace').read()
        csha = sha(src)
        manifest.append([fname, cid, form, event, va, r.get('rva', ''),
                         r.get('file_offset', ''), os.path.getsize(src), csha,
                         'Ghidra 12.1.4 静态反编译', '静态可复核（SHA256 已登记）',
                         '事实（Ghidra 输出的伪代码）；语义推断需人工确认', STAMP])

        if status != 'OK':
            continue
        ok += 1
        addr_calls = re.findall(r'\b(FUN_[0-9A-Fa-f]{6,}|func_0x[0-9A-Fa-f]{4,})\s*\(', c)
        named_calls = [n for n in re.findall(r'\b([A-Za-z_][A-Za-z0-9_]{2,60})\s*\(', c)
                       if n.lower() not in C_KEYWORDS and n != event]
        literals = re.findall(r'"([^"\\\r\n]{2,120})"', c)
        for lit in set(literals):
            txt = lit.strip()
            if len(txt) >= 12 and SQL_KW.search(txt):
                sql_rows.append([cid, form, event, va, txt[:600], csha,
                                 '静态可复核', '事实（伪代码字符串中存在该 SQL）', STAMP])
        tokens = set(re.findall(r'\b[A-Za-z_][A-Za-z0-9_]{2,60}\b', c))

        low_lit = {x.strip().lower() for x in literals}
        low_tok = {t.lower() for t in tokens}
        hit_f = sorted({fields[k] for k in low_lit & set(fields)})
        hit_p = sorted({procs[k] for k in low_tok & set(procs)})
        hit_t = sorted({tables[k] for k in low_tok & set(tables)})
        sql_n = sum(len(re.findall(r'\b' + w + r'\b', c, re.I)) for w in SQL_WORDS)
        tx_n = sum(len(re.findall(w, c, re.I)) for w in TX_WORDS)

        for name, cnt in _count(addr_calls + named_calls).items():
            kind = '地址型(FUN_/func_0x)' if re.match(r'^(FUN_|func_0x)', name) else '命名函数'
            edge_rows.append([cid, form, event, va, name, kind, cnt,
                              '静态可复核', '事实（伪代码中存在该调用）', STAMP])
            call_freq[name] = call_freq.get(name, 0) + cnt
        total_calls += len(addr_calls) + len(named_calls)

        for htype, vals in (('DB字段', hit_f), ('存储过程', hit_p), ('DB表', hit_t)):
            for v in vals:
                line = next((ln.strip()[:180] for ln in c.splitlines()
                             if v.lower() in ln.lower()), '')
                hit_rows.append([cid, form, event, va, htype, v, line,
                                 '静态可复核', '事实（伪代码中出现该标识符）', STAMP])

        func_rows.append([cid, form, event, va, r.get('rva', ''), r.get('file_offset', ''),
                          status, len(c), len(addr_calls), len(set(addr_calls)),
                          len(hit_f), len(hit_p), len(hit_t), sql_n, tx_n, csha,
                          '静态可复核', '事实（伪代码存在）；业务语义为推断', STAMP])

    write_csv(os.path.join(CODE, 'manifest.csv'),
              ['伪代码文件', '候选ID', '窗体', '事件方法名', '入口VA', '入口RVA', '文件偏移',
               '字节数', 'SHA256', '生成工具', '验证状态', '事实或推断', '采集时点'], manifest)
    write_csv(os.path.join(DATA, '反编译函数索引.csv'),
              ['候选ID', '窗体', '事件方法名', '入口VA', '入口RVA', '文件偏移', '反编译状态',
               'C字符数', '调用数', '唯一地址调用数', '命中DB字段数', '命中过程数',
               '命中DB表数', 'SQL关键词数', '事务关键词数', 'SHA256',
               '验证状态', '事实或推断', '采集时点'], func_rows)
    write_csv(os.path.join(DATA, '反编译调用边.csv'),
              ['候选ID', '窗体', '事件方法名', '入口VA', '被调函数', '调用类型', '次数',
               '验证状态', '事实或推断', '采集时点'], edge_rows)
    write_csv(os.path.join(DATA, '反编译字段与过程命中.csv'),
              ['候选ID', '窗体', '事件方法名', '入口VA', '命中类型', '命中值',
               '伪代码证据行', '验证状态', '事实或推断', '采集时点'], hit_rows)
    write_csv(os.path.join(DATA, '反编译SQL语句归属.csv'),
              ['候选ID', '窗体', '事件方法名', '入口VA', 'SQL文本（来自函数体字符串）',
               '伪代码SHA256', '验证状态', '事实或推断', '采集时点'], sql_rows)

    top_calls = sorted(call_freq.items(), key=lambda x: (-x[1], x[0]))[:20]
    hit_f_total = sum(1 for r in hit_rows if r[4] == 'DB字段')
    hit_p_total = sum(1 for r in hit_rows if r[4] == '存储过程')
    sample = sorted(func_rows, key=lambda r: -r[7])[:5]

    L = []
    L.append('# E14｜Ghidra 反编译函数体、调用链与字段命中证据（T1.3–T1.6 首轮）')
    L.append('')
    L.append('> 采集时点：%s　｜　生成器：`脚本/build_decompiled_evidence.py`' % STAMP)
    L.append('> 工具链：`rea` 6.7.0（已构建并启动）+ Ghidra **12.1.4** + Temurin JDK 21.0.13+9；'
             '样本 `原系统样本/客户端二进制/XDAPP.exe` 只读副本。')
    L.append('> 安全：Ghidra 只做**静态导入与反编译**，临时项目结束即删（`-deleteProject`）；'
             '**未运行样本、未连库、未写生产**。')
    L.append('')
    L.append('## 1. 为什么需要这一轮')
    L.append('')
    L.append('E11 从 Delphi VMT 拿到 4,192 个事件方法入口，E13 把 224 条无文案动作中的 '
             '**206 条**定位到具体入口地址；但地址本身不等于实现。'
             'Ghidra 默认分析不会把这些无符号 Delphi 方法识别为函数，'
             '因此用 `BatchDecompile.java` 在 headless 会话里把目标地址注册为函数后反编译，'
             '取得**函数体伪代码**。')
    L.append('')
    L.append('## 2. 结果总览')
    L.append('')
    L.append('| 指标 | 数量 |')
    L.append('|---|---:|')
    L.append('| 目标事件函数（E13 命中） | %d |' % len(idx))
    L.append('| **成功反编译** | **%d** |' % ok)
    L.append('| 交付 C 伪代码全文 | %d 份（`反编译伪代码/`） |' % len(manifest))
    L.append('| 提取的调用边（事件 → 被调函数） | %d |' % len(edge_rows))
    L.append('| 伪代码中的调用点总数 | %d |' % total_calls)
    L.append('| 命中数据库字段名 | %d |' % hit_f_total)
    L.append('| 命中存储过程名 | %d |' % hit_p_total)
    L.append('| **事件函数体内的 SQL 语句（带函数归属）** | **%d** |' % len(sql_rows))
    L.append('')
    L.append('逐函数明细见 `数据/反编译函数索引.csv`；调用边见 `数据/反编译调用边.csv`；'
             '字段/过程命中见 `数据/反编译字段与过程命中.csv`；'
             '**事件函数体内直接出现的 SQL 语句（含函数归属）见 `数据/反编译SQL语句归属.csv`**；'
             '每份伪代码的 SHA256 见 `反编译伪代码/manifest.csv`。')
    L.append('')
    L.append('> 说明：E9 的 3,748 条 SQL 模板来自二进制裸字符串，**不知道属于哪个函数**；'
             '这里的 SQL 是从**已定位的事件函数体**中提取的，因此具备「事件 → SQL」归属，'
             '是 E9 的升级证据。')
    L.append('')
    L.append('## 3. 高频被调函数（共享方法候选）')
    L.append('')
    L.append('| 被调函数 | 调用次数 | 说明 |')
    L.append('|---|---:|---|')
    for n, c in top_calls:
        L.append('| `%s` | %d | 多个事件共用，疑似共享业务方法 / VCL 运行时 |' % (n, c))
    L.append('')
    L.append('## 4. 函数体样例（节选，全文见 `反编译伪代码/`）')
    L.append('')
    for r in sample:
        fname = re.sub(r'[^A-Za-z0-9_.-]', '_', r[0] + '_' + r[1] + '_' + r[2]) + '.c'
        p = os.path.join(CODE, fname)
        if not os.path.isfile(p):
            continue
        body = open(p, 'r', encoding='utf-8', errors='replace').read().strip().splitlines()[:14]
        L.append('**%s · %s · `%s`**（入口 `%s`，C 字符 %d）' % (r[0], r[1], r[2], r[3], r[7]))
        L.append('')
        L.append('```c')
        L.extend(body)
        L.append('```')
        L.append('')
    L.append('## 5. 与既有成果对齐（不重做）')
    L.append('')
    L.append('| 既有成果 | 本轮关系 |')
    L.append('|---|---|')
    L.append('| `调用与事务.csv` 的 26 有效 EXEC / 13 边 | 那是**数据库内过程间调用**；'
             '本轮是**客户端函数间调用**，两者是不同层，互补而非重复 |')
    L.append('| `对象语义台账.csv` 179 对象 / 48 语义 | 本轮伪代码里命中过程名时，'
             '可把「客户端事件」与「库内过程」连起来 |')
    L.append('| E9 的 3,748 条 SQL 模板 | 本轮给出「哪个事件函数构造/触发了 SQL」的候选，'
             '但**拼接时序仍需逐函数人工确认** |')
    L.append('| E10 的事务/锁线索 984 条 | 本轮统计伪代码里的事务关键词，'
             '用于区分「文本线索」与「函数体实际涉及」 |')
    L.append('')
    L.append('## 6. 事实 / 推断 / 仍未证')
    L.append('')
    L.append('| 类型 | 内容 |')
    L.append('|---|---|')
    L.append('| **事实** | Ghidra 12.1.4 对每个入口输出的 C 伪代码、其中的调用指令、'
             '字符串字面量、标识符（可凭 SHA256 与入口地址重算复核） |')
    L.append('| **推断** | 某 `FUN_xxx` 是某共享业务方法；某字段命中意味着参与该业务规则；'
             '事件 → 主干/案例的归属 |')
    L.append('| **仍未证** | 参数**类型与契约**（Delphi 结构/ADO 参数未恢复符号）、'
             '动态 SQL 的**拼接时序与提交条件**、事务**起止与回滚条件**、'
             '正常/异常/取消/恢复四态路径、规则常量的业务含义 |')
    L.append('')
    L.append('> 提醒：Ghidra 对无符号 Delphi 二进制的反编译是**近似还原**，'
             '`FUN_xxx` 地址型函数、`undefined*` 类型、栈变量命名都属工具输出，'
             '**不能直接当作源码**；本轮把它登记为「事实（工具输出存在）」，'
             '业务结论仍按推断处理。')
    L.append('')
    L.append('## 7. 证据登记')
    L.append('')
    L.append('| 项 | 值 |')
    L.append('|---|---|')
    L.append('| 来源 | `原系统样本/反编译中间产物/decompiled_all/`（Ghidra headless 产出）→ `反编译伪代码/` |')
    L.append('| 版本 | Ghidra 12.1.4 / JDK 21.0.13+9 / rea 6.7.0；采集 %s |' % STAMP)
    L.append('| SHA256 | 每份伪代码登记于 `manifest.csv`；样本 `XDAPP.exe` SHA 见 E9 |')
    L.append('| 验证状态 | 静态可复核；**未做运行验证** |')
    L.append('')
    L.append('---')
    L.append('')
    L.append('后续可做：把高频 `FUN_xxx` 逐个反编译并命名 → 形成客户端调用链图；'
             '再把字段/过程命中回填 E1 证据等级与 REAL 案例步骤。')

    with open(os.path.join(DOC, 'E14_反编译函数体与调用链证据.md'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(L) + '\n')
    print('index=%d ok=%d pseudocode=%d edges=%d hits=%d' %
          (len(idx), ok, len(manifest), len(edge_rows), len(hit_rows)))


def _count(seq):
    d = {}
    for x in seq:
        d[x] = d.get(x, 0) + 1
    return d


if __name__ == '__main__':
    main()

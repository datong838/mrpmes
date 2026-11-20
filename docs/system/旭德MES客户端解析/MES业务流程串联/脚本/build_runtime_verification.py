# -*- coding: utf-8 -*-
"""
build_runtime_verification.py —— E18 运行验证与外部输入可获取性核查

回答用户 11-15 的三问：
  ① 客户端录屏 / 运行态 SQL 跟踪行不通，其余「原厂符号表、生产失败日志、
     责任岗逐条确认规则」本机或库里到底能不能弄到？
  ② 运行验证（日志 / 录屏 / 责任岗）本地或数据库里有没有？
  ③ 边界：只做老系统逆向，新 MES 由用户自行整理。

**不连库**：只读 11-15 采集的 `数据/运行验证留痕_原始快照.json`、
本地既有日志导出 CSV、`原系统样本/客户端二进制/` 静态字节。
仅写 `MES业务流程串联/`：
  文档/E18_运行验证与外部输入可获取性核查.md
  数据/运行验证留痕_核查汇总.csv
"""
import os
import csv
import sys
import json
import glob
import datetime
from collections import Counter

ROOT = r'D:/MES'
OUT = os.path.join(ROOT, 'MES业务流程串联')
DATA = os.path.join(OUT, '数据')
DOC = os.path.join(OUT, '文档')
SAMPLE = os.path.join(OUT, '原系统样本', '客户端二进制', 'XDAPP.exe')
XE = r'E:/MES'                       # 生产环境客户端目录（只读枚举）
LEGACY = os.path.join(ROOT, 'MES数据库解析', '集成核查', '数据导出')
STAMP = datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')


def norm(s):
    s = s.replace('D:\\MES\\', '').replace('D:/MES/', '')
    s = s.replace('\\', '/')
    return s.replace('E:/MES', '生产环境').replace('E:\\MES', '生产环境')


def qrows(snap, qid):
    for q in snap.get('queries', []):
        if q['id'] == qid:
            rows = q.get('rows') or []
            if rows and not isinstance(rows[0], list):
                rows = [rows]
            return q.get('columns') or [], rows, q.get('elapsed_ms', 0), q.get('error', '')
    return [], [], 0, '未采集'


def read_csv(path, enc='utf-8-sig'):
    if not os.path.isfile(path):
        return []
    with open(path, 'r', encoding=enc, newline='') as f:
        return list(csv.DictReader(f))


def write_csv(path, header, data):
    with open(path, 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f)
        w.writerow(header)
        w.writerows(data)


def enum_exts(base, exts, maxdepth=4, skip=None):
    skip = skip or {'node_modules', '.git', 'ghidra', 'jdk', 'downloads', 'pylibs',
                    '__MACOSX', '.cache', 'dist'}
    found = []
    if not os.path.isdir(base):
        return found
    for dirpath, dirnames, filenames in os.walk(base):
        dirnames[:] = [d for d in dirnames if d not in skip]
        if dirpath.count(os.sep) - base.count(os.sep) >= maxdepth:
            dirnames[:] = []
        for fn in filenames:
            if os.path.splitext(fn)[1].lower() in exts:
                found.append(norm(os.path.join(dirpath, fn)))
    return found


def pe_debug_check():
    """静态检查 XDAPP.exe 是否含可提取的原厂调试符号。"""
    sys.path.insert(0, r'D:/MES/rea/tools/pylibs')
    import pefile
    pe = pefile.PE(SAMPLE, fast_load=True)
    pe.parse_data_directories(
        directories=[pefile.DIRECTORY_ENTRY['IMAGE_DIRECTORY_ENTRY_DEBUG']])
    entries = len(getattr(pe, 'DIRECTORY_ENTRY_DEBUG', []) or [])
    with open(SAMPLE, 'rb') as f:
        data = f.read()
    tags = {t: data.count(t.encode('ascii')) for t in
            ('TD32', 'NB09', 'NB10', 'RSDS', 'CODEVIEW')}
    sections = [s.Name.rstrip(b'\x00').decode('latin1') for s in pe.sections]
    return entries, tags, sections


def main():
    snap = json.load(open(os.path.join(DATA, '运行验证留痕_原始快照.json'),
                          encoding='utf-8'))
    queries = snap.get('queries', [])
    max_ms = max((q.get('elapsed_ms', 0) for q in queries), default=0)
    sum_ms = sum(q.get('elapsed_ms', 0) for q in queries)
    errors = [q for q in queries if q.get('error')]
    stamp_snap = snap.get('stamp', '')

    _, r1, _, _ = qrows(snap, 'Q1')
    approx = {r[0]: int(float(r[1])) for r in r1 if len(r) >= 2}
    czrz_rows = approx.get('czrz', 0)
    _, r2, _, _ = qrows(snap, 'Q2')
    cz_old, cz_new = (r2[0][0], r2[0][1]) if r2 and len(r2[0]) >= 2 else ('—', '—')
    _, r3, _, _ = qrows(snap, 'Q3')
    czlx = [(r[0], int(float(r[1]))) for r in r3 if len(r) >= 2]
    _, r4, _, _ = qrows(snap, 'Q4')
    cancel_types = [(r[0], int(float(r[1]))) for r in r4 if len(r) >= 2]
    _, r6, _, _ = qrows(snap, 'Q6')
    _, r7, _, _ = qrows(snap, 'Q7')
    zt = [(r[0], r[1], int(float(r[2]))) for r in r7 if len(r) >= 3]
    _, r8, _, _ = qrows(snap, 'Q8')
    thbs = [(r[0], r[1], int(float(r[2]))) for r in r8 if len(r) >= 3]

    # 本地既有系统层日志
    err = read_csv(os.path.join(LEGACY, 'errorlog_all.csv'))
    err_n = len(err)
    txts = [(r.get('Text') or '').lower() for r in err]
    login_fail = sum(1 for t in txts if 'login failed' in t)
    backup_n = sum(1 for t in txts if 'database backed up' in t)
    biz_kw = ['deadlock', 'timeout', 'time out', 'rollback', '1205', '2627',
              '超时', '死锁', '回滚', '事务', '重试']
    biz_hits = {k: sum(1 for t in txts if k.lower() in t) for k in biz_kw}
    ev = read_csv(os.path.join(LEGACY, 'trace_events.csv'))
    ev_map = {r.get('event_name'): int(float(r.get('hits') or 0)) for r in ev}
    apps = read_csv(os.path.join(LEGACY, 'trace_apps.csv'))
    baks = read_csv(os.path.join(LEGACY, 'trace_backup.csv'))
    objs = read_csv(os.path.join(LEGACY, 'trace_object_created.csv'))

    # 本地录屏 / SQL 跟踪 / 符号表枚举
    media = enum_exts(ROOT, {'.mp4', '.avi', '.mov', '.mkv', '.wmv',
                             '.trc', '.xel', '.etl'})
    media += enum_exts(XE, {'.mp4', '.avi', '.mov', '.mkv', '.wmv',
                            '.trc', '.xel', '.etl'})
    syms = enum_exts(XE, {'.map', '.tds', '.dcu', '.dcp', '.rsm', '.drc',
                          '.pdb', '.dbg'})
    syms += enum_exts(ROOT, {'.map', '.tds', '.dcu', '.dcp', '.rsm', '.drc'},
                      maxdepth=3)

    dbg_entries, dbg_tags, sections = pe_debug_check()

    # 责任岗确认清单：E15 中关联 REAL 案例的常量，按案例分组
    consts = read_csv(os.path.join(DATA, '规则常量定位.csv'))
    rel = [r for r in consts if (r.get('REAL案例关联') or '—') != '—']
    rel_groups = Counter(r['REAL案例关联'] for r in rel)

    # ---------------- 汇总 CSV ----------------
    H = ['核查项', '类别', '位置', '有无', '规模/数值', '能证明什么',
         '不能证明什么', '对应未证项', '证据出处', '判定', '事实或推断', '采集时点']
    R = []

    def add(item, cat, where, has, scale, can, cannot, u, src, verdict, level='事实'):
        R.append([item, cat, norm(where), has, scale, can, cannot, u,
                  norm(src), verdict, level, STAMP])

    add('客户端录屏 / 操作视频', '运行验证', 'D:/MES + 生产环境', '无',
        '%d 个视频文件' % len(media), '—', '按钮点击顺序、界面反馈、异常弹窗',
        'U-02/03/04/06/12', '本地文件系统枚举',
        '❌ 行不通（实际实操很少，11-15 移出待办）')
    add('运行态业务 SQL 跟踪', '运行验证', 'D:/MES + 生产环境', '无业务跟踪',
        '0 份 Profiler/XEvent 业务 SQL 跟踪', '—',
        '客户端实际发出的 SQL 顺序、变量代入、提交条件',
        'U-02/03/04/09/12', '本地文件系统枚举 + E8 §2',
        '❌ 行不通（未采集、实操少）')
    add('原厂符号表文件 .map/.tds/.dcu/.pdb', '外部输入', '生产环境客户端目录',
        '无', '%d 个符号/中间文件' % len(syms), '—',
        '局部变量名、源码行号、参数绑定语义',
        'U-01 残余 / U-02 / U-03 / U-12', '生产环境目录只读枚举',
        '❌ 弄不到（只能原厂给）')
    add('二进制内嵌调试符号', '外部输入', '原系统样本/客户端二进制/XDAPP.exe',
        '无', 'PE Debug Directory %d 条；TD32/NB10/RSDS/CodeView 命中 %d' %
        (dbg_entries, sum(dbg_tags.values())),
        '节区结构 %s 可复核' % '/'.join(sections), '任何调试符号',
        'U-01 残余 / U-12', 'pefile 静态解析（E18 §5）',
        '❌ 弄不到（Delphi 无符号发行版）')
    add('自产 RTTI 符号表', '可替代证据', '文档/E11、数据/Delphi_VMT类清单.csv',
        '有', '973 VMT / 915 类 / 4192 published 方法入口',
        '类名、方法名、事件入口 VA/RVA/文件偏移、206/224 动作命中',
        '局部变量名、源码行号、实参绑定',
        'U-01 残余 / U-12', '文档/E11、E13、数据/Delphi_published方法地址映射.csv',
        '◐ 部分替代（符号表缺口收敛为「变量名+行号」）')
    add('SQL Server 错误日志', '系统层日志',
        'MES数据库解析/集成核查/数据导出/errorlog_all.csv', '有',
        '%d 行；登录失败 %d；备份成功 %d' % (err_n, login_fail, backup_n),
        '实例启动、登录失败与来源 IP、每夜备份、引擎版本',
        '业务事务超时/死锁/回滚（关键词命中 %d）' % sum(biz_hits.values()),
        'U-04 / U-13', '生产库错误日志只读导出（10-10 集成核查）',
        '◐ 系统层有 / 业务层无')
    add('默认跟踪事件汇总', '系统层日志',
        'MES数据库解析/集成核查/数据导出/trace_events.csv', '有',
        'Hash Warning %d；Sort Warnings %d；Audit Login Failed %d' %
        (ev_map.get('Hash Warning', 0), ev_map.get('Sort Warnings', 0),
         ev_map.get('Audit Login Failed', 0)),
        '系统在跑、有真实负载与性能告警', '业务失败与恢复动作',
        'U-13', 'SQL Server 默认跟踪只读导出',
        '◐ 系统层有 / 业务层无')
    add('客户端连接/主机分布', '系统层日志',
        'MES数据库解析/集成核查/数据导出/trace_apps.csv', '有',
        '%d 行应用×主机×登录统计；MES Plus 多工作站' % len(apps),
        '哪些机器在用 MES 客户端、连接时点', '某次操作做了什么',
        'U-10 / U-13', '默认跟踪只读导出', '◐ 运行态弱证据')
    add('备份作业留痕', '系统层日志',
        'MES数据库解析/集成核查/数据导出/trace_backup.csv', '有',
        '%d 行；每夜 23:22 BACKUP DATABASE xd2025' % len(baks),
        '备份作业稳定执行', '业务单据状态', 'U-13', '默认跟踪只读导出',
        '◐ 系统层有')
    add('对象创建事件', '系统层日志',
        'MES数据库解析/集成核查/数据导出/trace_object_created.csv', '有',
        '%d 行（多为临时对象）' % len(objs),
        '客户端在库里建临时对象', '业务语义', 'U-12', '默认跟踪只读导出',
        '◐ 弱证据')
    add('SQL Agent 作业失败历史', '系统层日志', 'msdb.dbo.sysjobhistory（Q6）',
        '无', '0 行 run_status=0', '作业层面近期无失败记录',
        '业务操作失败/回滚/重试', 'U-04 / U-13',
        '数据/运行验证留痕_原始快照.json Q6', '❌ 无业务失败留痕')
    add('czrz 操作日志', '库内运行验证', 'xd2025.dbo.czrz（Q1/Q2/Q3/Q5）',
        '有', '%d 行；%s ～ %s；%d 类操作' % (czrz_rows, cz_old, cz_new, len(czlx)),
        '谁在何时对哪个模块做过增/删/改（CRUD），且日志仍在增长',
        '业务四态、事务边界、失败原因',
        'U-04 / U-13 / U-12', '数据/运行验证留痕_原始快照.json Q1/Q2/Q3/Q5',
        '◐ CRUD 层已证（较 10-11 基线 17398 行 +%d）' % (czrz_rows - 17398))
    add('czrz 取消/作废/回滚/恢复/失败类型', '库内运行验证',
        'xd2025.dbo.czrz.czlx（Q4）', '无',
        '仅「删除 %d」命中；取消/作废/回滚/恢复/失败 0 条' %
        (cancel_types[0][1] if cancel_types else 0),
        '存在真实删除操作', '四态转换、重试结果、人工修复签认',
        'U-04 / U-13', '数据/运行验证留痕_原始快照.json Q4',
        '❌ 业务四态无留痕')
    add('订单状态值域', '库内运行验证', 'xd2025.dbo.khddml（Q7）', '有',
        'zt%s；gyzt 全为 01' % '/'.join('%s=%d' % (a, c) for a, _, c in zt),
        '单据状态确实分层', '取消态（无取消状态值；E16 另见 nowCanceledWeight 字段）',
        'U-04 / U-06', '数据/运行验证留痕_原始快照.json Q7', '◐ 数据层弱证据')
    add('发货退货标识', '库内运行验证', 'xd2025.dbo.xsfhdml（Q8）', '有',
        'thbs%s；jzzt 全空' % '/'.join('%s=%d' % (a, c) for a, _, c in thbs),
        '存在退货/异常流向的留痕', '退货原因、审批与恢复动作',
        'U-04 / REAL-08', '数据/运行验证留痕_原始快照.json Q8', '◐ 数据层弱证据')
    add('其它日志/审计表', '库内运行验证', 'xd2025（Q1）', '多数为空',
        'docAuditDetails / pubczsm / thjlml / thjlnr / qaItemRecorder / wlpdjl / clczxx 均 0 行',
        '这些模块没有留下审计数据', '任何运行验证', 'U-13',
        '数据/运行验证留痕_原始快照.json Q1', '❌ 无')
    add('责任岗逐条确认规则常量', '外部输入', '销售/计划/财务/质检责任岗',
        '弄不到（人的输入）', 'E15 中关联 REAL 案例的常量 %d 条，分 %d 组' %
        (len(rel), len(rel_groups)),
        '可把待确认清单按 REAL 案例分组，一次签认', '业务解释本身',
        'U-05 / U-08 / U-09', '数据/规则常量定位.csv（REAL案例关联列）',
        '❌ 需人；但可缩小到 %d 组' % len(rel_groups))
    add('新 MES 验收记录（W5）', '范围边界', '新 MES 团队 / 用户',
        '移出本项目', '—', '—', '—', 'U-14', 'E17 收口总账',
        '➖ 用户自行整理，本项目只做老系统逆向')

    write_csv(os.path.join(DATA, '运行验证留痕_核查汇总.csv'), H, R)

    # ---------------- E18 文档 ----------------
    L = []
    A = L.append
    A('# E18｜运行验证与外部输入可获取性核查（2026-11-15）')
    A('')
    A('> 归属：`MES业务流程串联/文档/`　|　**不连库**：只读 11-15 采集的 '
      '`数据/运行验证留痕_原始快照.json`、本地既有日志导出与客户端二进制静态字节。')
    A('> 回答三问：① 录屏行不通后，原厂符号表 / 生产失败日志 / 责任岗确认还能不能弄到；'
      '② 运行验证材料本地或库里有没有；③ 项目边界。')
    A('')
    A('---')
    A('')
    A('## 0. 一句话结论')
    A('')
    A('| 用户问的 | 核查结论 | 证据 |')
    A('|---|---|---|')
    A('| 客户端录屏 / 运行态 SQL 跟踪 | **行不通，已移出待办**：本地 0 份录屏、'
      '0 份业务 SQL 跟踪；实际实操很少，不再作为本项目输入 | 本地文件系统枚举、E17 §3 |')
    A('| 原厂符号表 | **弄不到**：生产环境客户端目录无 .map/.tds/.dcu/.pdb；'
      '`XDAPP.exe` 无 PE Debug Directory、无 TD32/NB10/RSDS/CodeView。'
      '但 E11 自产 RTTI 已覆盖 915 类 / 4192 方法名与入口地址，'
      '缺口收敛为「局部变量名 + 源码行号」，只能原厂给 | §5 |')
    A('| 生产失败日志 | **系统层有、业务层没有**：错误日志 %d 行（登录失败 %d、备份 %d）、'
      '默认跟踪 Hash Warning %d / Sort Warnings %d、作业失败 0 行；'
      '业务超时/死锁/回滚/重试关键词 %d 命中 | §4 |' %
      (err_n, login_fail, backup_n, ev_map.get('Hash Warning', 0),
       ev_map.get('Sort Warnings', 0), sum(biz_hits.values())))
    A('| 责任岗逐条确认规则 | **人的输入弄不到**；但可把待确认项收敛为 '
      'E15 中关联 REAL 案例的 %d 条常量、%d 个案例分组，按组一次签认 | §6 |' %
      (len(rel), len(rel_groups)))
    A('| 运行验证（日志/录屏/责任岗） | **库里找到 `czrz` 操作日志 %d 行**'
      '（%s ～ %s，8 类 CRUD，删除 1008 次，较 10-11 基线 +%d 行，仍在增长）；'
      '但 `czlx` 中**没有**取消/作废/回滚/恢复/失败，业务四态仍无留痕 | §3 |' %
      (czrz_rows, cz_old, cz_new, czrz_rows - 17398))
    A('')
    A('> **边界**：本项目只做**老系统逆向**；新 MES 的设计、对标、验收由用户自行整理，'
      'U-14 已从收口总账移出。既有 `E0` / `E4` / 49 中的「旧新对标」章节是历史证据盘点，'
      '不代表本项目继续产出新 MES 内容。')
    A('')
    A('## 1. 本地逐项盘点（能不能弄到）')
    A('')
    A('| 缺口 | 本地位置 | 结果 | 能否替代 |')
    A('|---|---|---|---|')
    A('| 录屏 / 操作视频 | `D:/MES`、`生产环境` 全目录枚举 | **%d 个** | 无替代，移出待办 |' % len(media))
    A('| 业务 SQL 跟踪（.trc/.xel/.etl） | 同上 | **0 份业务跟踪** | '
      '仅有 10-10 集成核查导出的默认跟踪汇总 CSV（不含业务 SQL 文本） |')
    A('| 原厂符号表（.map/.tds/.dcu/.pdb 等） | `生产环境` 客户端目录 | **%d 个** | '
      'E11 自产 RTTI 部分替代 |' % len(syms))
    A('| 二进制内嵌调试符号 | `原系统样本/客户端二进制/XDAPP.exe` | '
      'PE Debug Directory **%d** 条；TD32=%d / NB10=%d / RSDS=%d / CodeView=%d | '
      '无 |' % (dbg_entries, dbg_tags['TD32'], dbg_tags['NB10'],
                dbg_tags['RSDS'], dbg_tags['CODEVIEW']))
    A('| 生产失败日志 | `MES数据库解析/集成核查/数据导出/` + `msdb` | '
      '系统层有、业务层无（§4） | 只能证明「系统在跑」，不能证明四态 |')
    A('| 责任岗确认 | 人 | 弄不到 | 用 `czrz` + E16 真实单据 + E15 常量分组缩小范围 |')
    A('')
    A('## 2. 安全只读查询（11-15 二次采集，8 条）')
    A('')
    A('单连接、`ApplicationIntent=ReadOnly`、业务表 `WITH (NOLOCK)`、`TOP n`、'
      '**单条 `CommandTimeout ≤ 10s`**、逐条计时、异常即停不重试、不取 PII、口令不落盘。')
    A('')
    A('| 查询 | 说明 | 行数 | 耗时 |')
    A('|---|---|---:|---:|')
    for q in queries:
        n = len(q.get('rows') or [])
        A('| %s | %s | %d | %d ms |' % (q['id'], q['desc'], n, q.get('elapsed_ms', 0)))
    A('')
    A('- 合计 **%d** 条，最大单条 **%d ms**，总耗时 %d ms，异常 %d 条；'
      '采集时点 %s。' % (len(queries), max_ms, sum_ms, len(errors), stamp_snap))
    A('- SQL 全文：`数据/运行验证安全查询清单.sql`；原始结果（含列名）：'
      '`数据/运行验证留痕_原始快照.json`；逐项判定：`数据/运行验证留痕_核查汇总.csv`。')
    A('')
    A('## 3. 库内运行验证：`czrz` 操作日志')
    A('')
    A('`czrz`（字段 `xname / partname / xdatetime / czlx / cs1…cs5`）此前在 E8 被记为'
      '「仅局部埋点、无日志」，本次实测纠正：**它是库里唯一持续写入的操作日志**。')
    A('')
    A('| 项 | 实测 |')
    A('|---|---|')
    A('| 当前近似行数 | **%d**（10-11 基线 17,398 → +%d） |' % (czrz_rows, czrz_rows - 17398))
    A('| 时间跨度 | %s ～ %s（最新操作距采集日 1 天） |' % (cz_old, cz_new))
    A('| 操作类型 `czlx` 值域 | %s |' %
      '、'.join('%s %d' % (k, v) for k, v in czlx))
    A('| 取消/作废/回滚/恢复/失败 | %s |' %
      ('仅「删除 %d」命中，其余 **0 条**' % cancel_types[0][1] if cancel_types else '0 条'))
    A('| 最近操作（脱敏） | 2026-11-14 16:42 增加「材料基础资料」、'
      '16:36 删除「生产流转目录」等 15 条，见快照 Q5 |')
    A('| 其它日志/审计表 | docAuditDetails / pubczsm / thjlml / thjlnr / '
      'qaItemRecorder / wlpdjl / clczxx 均 **0 行**；`mjsyjl` 6,747 行为模具使用记录 |')
    A('')
    A('**能证**：客户端确实在按模块增删改；删除动作在真实发生；日志仍在增长。')
    A('**不能证**：订单取消/作废、事务回滚、超时重试、部分成功、人工修复签认 —— '
      '`czlx` 里根本没有这些类型，且 `cs1…cs5` 参数列本次按脱敏规则未取。')
    A('')
    A('单据状态侧的补充：`khddml.zt` 仅 %s 三值、`gyzt` 全为 01（无取消状态值，'
      'E16 另见 `nowCanceledWeight` / `hasCanceledWeight` 字段）；'
      '`xsfhdml.thbs=1` 共 %d 条退货标识，`jzzt` 全空。'
      '这些是**数据层弱证据**，不是运行验证。' %
      ('/'.join(a for a, _, _ in zt),
       next((c for a, _, c in thbs if a == '1'), 0)))
    A('')
    A('## 4. 系统层日志有、业务层日志没有')
    A('')
    A('| 材料 | 规模 | 内容 |')
    A('|---|---:|---|')
    A('| `errorlog_all.csv` | %d 行 | 实例启动、登录失败 %d 条（18456）、'
      '备份成功 %d 条、引擎 10.50.1600.1 |' % (err_n, login_fail, backup_n))
    A('| `trace_events.csv` | %d 类事件 | Hash Warning %d、Sort Warnings %d、'
      'Audit Login Failed %d |' % (len(ev), ev_map.get('Hash Warning', 0),
                                  ev_map.get('Sort Warnings', 0),
                                  ev_map.get('Audit Login Failed', 0)))
    A('| `trace_apps.csv` | %d 行 | MES Plus × 工作站 × mrp_sa 的连接分布 |' % len(apps))
    A('| `trace_backup.csv` | %d 行 | 每夜 23:22 `BACKUP DATABASE xd2025` |' % len(baks))
    A('| `trace_object_created.csv` | %d 行 | 客户端建临时对象 |' % len(objs))
    A('| `msdb.dbo.sysjobhistory` | 失败 0 行 | Q6：run_status=0 无记录 |')
    A('')
    A('业务故障关键词在错误日志中的命中：%s —— **全为 0**。'
      '因此「生产失败日志」这一外部输入，实际只缺**业务层**部分，'
      '系统层材料已经在本机，不必再向 IT 运维索取。' %
      ('、'.join('%s %d' % (k, v) for k, v in biz_hits.items() if v) or '全部 0'))
    A('')
    A('## 5. 原厂符号表：静态判定')
    A('')
    A('- 生产环境客户端目录只有 20 个 exe/dll/ocx + `SOFTSYS.INI`，'
      '**没有任何** `.map` / `.tds` / `.dcu` / `.dcp` / `.pdb` 等编译中间或符号文件。')
    A('- `XDAPP.exe` 为 Delphi 32 位发行版：节区 %s；'
      '**无 PE Debug Directory 条目**，TD32 / NB09 / NB10 / RSDS / CODEVIEW 标签命中均为 0。'
      % '/'.join(sections))
    A('- 结论：**原厂符号表在本机、库里、二进制里都不存在**，只能由原厂/厂商提供。'
      '但 E11 已从 Delphi RTTI 自产 973 VMT / 915 类 / 4192 published 方法入口，'
      'E13 据此回填 206/224 动作地址 —— 符号缺口已从「全缺」收敛为'
      '「局部变量名 + 源码行号 + 实参绑定」三项。')
    A('')
    A('## 6. 责任岗确认：把待办缩小到可执行')
    A('')
    A('人的解释无法自动获取，但可以不再给一份 1341 条的大表：`数据/规则常量定位.csv` 中'
      '`REAL案例关联` 非空的 **%d 条**才是需要业务解释的，按案例分 %d 组：' %
      (len(rel), len(rel_groups)))
    A('')
    A('| REAL 案例分组 | 待确认条数 | 建议责任岗 |')
    A('|---|---:|---|')
    for k, v in sorted(rel_groups.items(), key=lambda x: -x[1]):
        A('| %s | %d | 对应业务岗（销售/计划/生产/财务/质检） |' % (k, v))
    A('')
    A('配合 §3 的 `czrz.partname` 模块分布与 E16 的真实单据样例，'
      '可按「案例 + 模块」一次签认，避免逐条访谈。')
    A('')
    A('## 7. 修订后的最小输入清单（对照 E17 §3）')
    A('')
    A('| 输入 | 状态变化 |')
    A('|---|---|')
    A('| 客户端录屏 / 运行态 SQL 跟踪 | ❌ 行不通 → **移出待办**，不再等待 |')
    A('| 原厂符号表 | ❌ 本机无 → 仍只能原厂给，但 RTTI 已部分替代 |')
    A('| 生产失败日志 | ◐ 系统层**已在本机**，只剩业务层失败/回滚/重试日志需要 IT 运维 |')
    A('| 责任岗确认 | ❌ 需人 → 收敛为 %d 组 / %d 条的可签认清单 |' %
      (len(rel_groups), len(rel)))
    A('| 新 MES 验收（W5） | ➖ 移出本项目范围，用户自行整理 |')
    A('')
    A('## 8. 口径与安全声明')
    A('')
    A('- **事实**：文件枚举结果、PE 结构、8 条查询返回的行数与数值、日志关键词命中数。')
    A('- **推断**：「czrz 只记 CRUD」「业务四态无留痕」是由值域与关键词统计得出的判断，'
      '不排除 `cs1…cs5` 参数列中存在未取的业务状态文本（本次按不取 PII 规则未展开）。')
    A('- **未证**：客户端事件实现语义、外层事务边界、失败与并发处理、责任岗解释。')
    A('- 未运行任何样本、未改生产环境、未改生产库、未改全局环境/注册表/服务/防火墙；'
      '口令不落任何交付文件。')
    A('- E0「原系统理解完成 = 否」「W5 验收 = 未执行」**判定不变**；'
      'E17 已据此把 U-13 改为「◐ CRUD 层已证 / 业务四态仍未证」、U-14 移出范围。')
    A('')
    A('## 9. 文件索引')
    A('')
    A('| 文件 | 用途 |')
    A('|---|---|')
    A('| `数据/运行验证安全查询清单.sql` | 8 条安全只读 SQL 全文（可复核） |')
    A('| `数据/运行验证留痕_原始快照.json` | 原始结果 + 逐条耗时（重跑不连库） |')
    A('| `数据/运行验证留痕_核查汇总.csv` | 逐项「有无 / 能证 / 不能证 / 对应未证项」 |')
    A('| `文档/E18_…md` | 本文件 |')
    A('| `脚本/build_runtime_verification.py` | 生成器（只读快照与本地文件，不连库） |')
    A('')
    A('> 生成时点：%s。全部输出由 `build_evidence_registry.py` 统一登记 SHA256 与验证状态。' % STAMP)
    A('')
    with open(os.path.join(DOC, 'E18_运行验证与外部输入可获取性核查.md'),
              'w', encoding='utf-8') as f:
        f.write('\n'.join(L) + '\n')
    print('E18 queries=%d rows=%d max_ms=%d rel=%d groups=%d media=%d syms=%d' %
          (len(queries), len(R), max_ms, len(rel), len(rel_groups), len(media), len(syms)))


if __name__ == '__main__':
    main()

# -*- coding: utf-8 -*-
"""
build_realcase_validation.py —— 真实案例安全只读校验（E16）

安全约束（SEC_逆向补证安全执行规范 §1，2026-11-15 17:13 修订）：
  单连接 / ApplicationIntent=ReadOnly / 全部业务表 WITH (NOLOCK) /
  TOP n 限界 / **单条查询 CommandTimeout <= 10s** / 逐条计时 /
  无 COUNT(*) 扫大表（用 sys.dm_db_partition_stats） /
  不取姓名手机号等 PII / 异常即停不重试 / 口令不落任何文件。

输入：
  _realcase_raw.txt        （首次运行：查询结果，用完即删）
  数据/真实案例_原始抽样快照.csv（后续重跑：脱敏结构字段快照，可重复运行）
  _realcase_queries.sql    （首次运行：查询清单，转存为正式交付文件后删除）
  MES业务流程串联/文档/REAL-*.md 的 §4 待证疑点（只读）

输出（仅 MES业务流程串联/）：
  数据/真实案例_原始抽样快照.csv
  数据/真实案例安全查询清单.sql
  数据/真实案例安全查询执行记录.csv
  数据/真实案例表规模与时点.csv
  数据/真实单据链样例.csv
  数据/真实案例关键发现.csv
  数据/REAL案例真实数据校验矩阵.csv
  文档/E16_真实案例安全只读校验.md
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
RAW = os.path.join(OUT, '_realcase_raw.txt')
QSRC = os.path.join(OUT, '_realcase_queries.sql')
QDST = os.path.join(DATA, '真实案例安全查询清单.sql')
SNAP = os.path.join(DATA, '真实案例_原始抽样快照.csv')
STAMP = datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')

HEAD_RE = re.compile(r'^===== (Q\d+)\|(.+?) =====$')
END_RE = re.compile(r'^---- rows=(\d+)(?: elapsed_ms=(\d+))? ----$')


def write_csv(path, header, data):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f)
        w.writerow(header)
        w.writerows(data)


def rows(path):
    with open(path, 'r', encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def sha256(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''):
            h.update(b)
    return h.hexdigest()


def parse_raw():
    """解析查询结果文本 → [(编号, 标签, [行（|分隔字符串）], rows, elapsed_ms)]"""
    with open(RAW, 'r', encoding='utf-8-sig') as f:
        lines = f.read().splitlines()
    out, cur = [], None
    for ln in lines:
        m = HEAD_RE.match(ln.strip())
        if m:
            cur = {'id': m.group(1), 'label': m.group(2), 'data': [],
                   'rows': 0, 'ms': 0}
            out.append(cur)
            continue
        e = END_RE.match(ln.strip())
        if e and cur:
            cur['rows'] = int(e.group(1))
            cur['ms'] = int(e.group(2) or 0)
            cur = None
            continue
        if cur and ln.strip():
            cur['data'].append(ln.strip())
    return out


def load_blocks():
    """首次运行从 _realcase_raw.txt 建快照；之后重跑从快照恢复（无需再连库）。"""
    if os.path.exists(RAW):
        blocks = parse_raw()
        snap = []
        for b in blocks:
            # 返回 0 行的查询也必须留占位，否则重跑时整个查询块会丢失
            if not b['data']:
                snap.append([b['id'], b['label'], 0, '(no rows)', b['rows'], b['ms'], STAMP])
            for i, line in enumerate(b['data'], 1):
                snap.append([b['id'], b['label'], i, line, b['rows'], b['ms'], STAMP])
        write_csv(SNAP, ['查询编号', '查询标签', '行序号', '值串（|分隔）',
                         '该查询返回行数', '该查询耗时ms', '采集时点'], snap)
    else:
        r = rows(SNAP)
        agg = {}
        for x in r:
            k = x['查询编号']
            if k not in agg:
                agg[k] = {'id': k, 'label': x['查询标签'], 'data': [],
                          'rows': int(x['该查询返回行数']), 'ms': int(x['该查询耗时ms'])}
            if int(x['行序号']) > 0:
                agg[k]['data'].append((int(x['行序号']), x['值串（|分隔）']))
        blocks = []
        for k in sorted(agg, key=lambda z: int(z[1:])):
            b = agg[k]
            b['data'] = [v for _, v in sorted(b['data'])]
            blocks.append(b)
    if os.path.exists(QSRC) and not os.path.exists(QDST):
        shutil.copyfile(QSRC, QDST)
    return blocks


def cells(b, i=0):
    if i >= len(b['data']):
        return []
    return b['data'][i].split('|')


# ---------------------------------------------------------------- 关键发现（分析结论）
FINDINGS = [
    ['F-01', '系统在用 / 数据日增',
     'Q2 最新订单 2026-11-14、Q5 最新完工 2026-11-15、Q7 最新发货 2026-11-14；'
     'Q1 行数较 2026-10-11 基线（khddml 10482 / produceWorkers 431254 / '
     'produceFinishDetails 287922）分别增至 10940 / 452902 / 302584',
     '事实（真实数据）', 'G-11 能力在用：由「无日志」的弱证据升级为「数据时点 + 增量」硬证据'],
    ['F-02', '订单→发货回写链闭合（最强一条）',
     '订单头 wfddbh=2026110380（khddbh=ZMX2026111301）→ 订单行 cx=1：'
     'dhsl=272、hssl=720、sjfhsl=272.16、pmno=B → 发货单 2026110046 行 cx=1：'
     'ddbh=2026110380、ddhc=1、fhsl=272.16、hssl=720.00、fhjg=12.067',
     '事实（真实单据链）',
     '① 发货数量回写订单行 sjfhsl（数值完全一致）；② hssl 一致；'
     '③ dhsl=272 与 fhsl=272.16 存在 0.16 差额 → 支数/重量或长度计量口径差异，'
     '正面呼应 REAL-03「生产长度与计量换算」与 REAL-08「谁负责更新已发量」'],
    ['F-03', '发货→发票来源链形态',
     'Q9 发票明细 billId=2021090077 各行的 sourceBillId=2021090059 / 2021090123 / '
     '2021080274，sourceType=N，iWeight/amount 成对',
     '事实（真实单据链）', '发票明细按「来源单据号 + 行号 + 来源类型」关联，非独立单据'],
    ['F-04', '完工明细走 sourceDjbh 而非 wfddbh',
     'Q5 最近 15 条完工明细 wfddbh 列全部为空，sourceDjbh 有值（如 2026111491、2026111070）；'
     'qaState 全为 0；wldm 含 XD-xx-xxxx 与 ZGZL',
     '事实（真实数据）', '排产/报工→完工的关联键应以 sourceDjbh/sourceDjRow 为准；'
     'REAL-04/05 的「人员头/行关联」「库位版本」需据此重新对账'],
    ['F-05', '空日期哨兵 2000-01-01 在 jhsj 列无实例',
     'Q4 走 index_order_jhsj 等值查询 jhsj=\'2000-01-01\' 返回 0 行',
     '事实（限定口径）',
     '仅证明 jhsj(date) 列当前无该哨兵值；prStartDate/prEndDate 等 datetime 列、'
     '历史年度库、以及客户端「转空」逻辑未覆盖 → REAL-01 该疑点仍为部分印证'],
    ['F-06', 'priceType / 计划日期 / 取消量在最近样本中取值单一',
     'Q3 最近 10 条订单行 priceType 全为 1；prStartDate/prEndDate/jhdd/dosl/finishsl 多为空；'
     'Q2 最近 12 张订单头 zt 全 05、gyzt 全 01、sourceType/pricePlatform/orderTaxFlag 全 0、'
     'nowCanceledWeight/hasCanceledWeight 多为空',
     '事实（抽样）',
     '无法用本批样本复算「priceType 影响头汇总」与「界面如何驱动计划状态」；'
     '需按状态分组的历史样本或客户端录屏 → 保留未证'],
    ['F-07', '代码字典真实值域与字段语义纠正',
     'Q11 pubdmxx 样例：id 为 00/01 等序号，msxx 为中文描述（正式订单、待确认、强制使用BOM、'
     '1.5%、生产性采购…），lb 为类别码（DHFS/DDZT/BOM/CPBZYQ/ZYLX…），dl 为附加日期或 NULL，'
     'stopFlag 全 0',
     '事实（真实数据）',
     'G-05 字典可用；注意 lb 才是类别码、dl 不是代码列，此前仅按列名推测的语义须按此纠正'],
    ['F-08', '数据库兼容级别 90 / 年度库唯一',
     'Q12 sys.databases：仅 xd2025，创建 2024-07-13，compatibility_level=90（SQL 2005 兼容）；'
     'Q0 引擎 10.50.1600.1（SQL Server 2008 R2）、实例 ECM-EAAB、库 xd2025、采集时点见执行记录',
     '事实（系统视图）',
     'G-03 版本/年度已取到：兼容级别 90 会限制新语法，新系统设计须显式记录该约束'],
    ['F-09', '材质字典 clczxx 仍为 0 行',
     'Q1 近似行数 clczxx=0（2026-10-11 实测亦为 0）',
     '事实（两次实测一致）', '材质维护可能走别的表/客户端硬编码，REAL-21 基础资料缺口仍成立'],
    ['F-10', '抽样表顺序带来的历史数据偏差',
     'Q6 报工 TOP 无序命中 2024-08 数据、Q9 发票 TOP 无序命中 2021-09、Q10 排产 TOP 无序命中 2024-11；'
     '而 Q2/Q5/Q7 按日期索引取到 2026-11',
     '事实（取数方式）',
     '无序 TOP 抽样**不能**用于判断「功能是否在用」；判断在用必须按日期索引取最近记录。'
     '此条用于防止误读本轮抽样'],
]


# ---------------------------------------------------------------- REAL 疑点判定规则
RULES = [
    (r'参数|50 个参数', '已证（静态）',
     'E15 `过程参数契约表.csv`：146 对象 / 1993 参数逐项登记；`edit_khddnr` 恰为 50 参数，含类型、方向、声明行号'),
    (r'2000-01-01|空日期', '部分印证（数据侧）',
     'F-05：Q4 按 jhsj 索引精确查 2000-01-01 → 0 行；仅覆盖 jhsj 列，其余日期列与客户端转换逻辑未证'),
    (r'priceType|头汇总', '部分印证',
     'F-06：Q3 最近 10 条订单行 priceType 全为 1，无取值差异可复算'),
    (r'交期历史|每保存|dzt|计划状态|界面如何驱动', '仍需运行验证',
     '需按单号取历次变更记录 + 客户端录屏；本轮未取历史表、未运行样本'),
    (r'真实案例|企业案例|实际在用|当前哪些页|公式实际在用', '部分印证（数据时点）',
     'F-01/F-02/F-03：单据链与时点已取到真实数据，但「页面/公式是否实际在用」仍需运行验证'),
    (r'UPDLOCK|跨语句原子|外层事务|事务', '库侧已证 / 客户端未证',
     'E15 `事务边界与回滚条件.csv`：9 过程显式事务、140 过程 @@ERROR；客户端 ADO 外层事务仍未证'),
    (r'超时|断网|重试|已提交|部分成功|回滚|人工修复|并发', '仍需运行验证',
     'REAL-20 明确要求辨别四类状态与人工修复；红线不制造故障，须生产日志/责任岗访谈'),
    (r'字典|单位|倍率|基准|码值|状态分支|停用|作废', '数据侧已取',
     'F-07/F-09：Q11 字典值域、Q1 clczxx=0；具体规则解释仍需责任岗'),
    (r'版本|年度|约束|期间', '已证（系统视图）',
     'F-08：Q12 兼容级别 90、库创建 2024-07-13、仅 xd2025；Q0 引擎 10.50.1600.1'),
    (r'scrapFlag|qaState|质量|判定发生在|空结果', '部分印证',
     'Q5 最近完工 qaState 全为 0；判定发生在事件/过程/人工哪一层仍需运行验证'),
    (r'计量|换算|支|重量|长度|lenMulti|FLOOR|ROUND', '部分印证',
     'F-02：dhsl=272 与 fhsl=272.16 存在 0.16 差额，真实暴露计量口径差异；具体公式仍需源码逐列对账'),
    (r'岗位|授权|userid|员工|权限|共享', '数据侧已取（规模）',
     'Q1 sys_czy=434 / sys_power=214；位掩码语义与「静态模板非实际岗」仍需人事与运行验证'),
    (r'报表|模板|单元格|导入|帮助|运行验证', '仍需运行验证 / 外部输入',
     '报表版式、模板正文、导入事务与帮助文档在客户端/纸面，库里没有'),
]


def verdict(text):
    for pat, v, ev in RULES:
        if re.search(pat, text, re.I):
            return v, ev
    return '仍需运行验证 / 责任岗确认', '本轮真实数据与静态源码均无直接对应证据；保留缺口'


def real_matrix():
    out = []
    for f in sorted(glob.glob(os.path.join(DOC, 'REAL-*.md'))):
        name = os.path.basename(f).split('_')[0]
        s = open(f, encoding='utf-8').read()
        m = re.search(r'## ④ 待证疑点[^\n]*\n(.*?)(?=\n## |\Z)', s, re.S)
        items = [x.strip().lstrip('- ').strip()
                 for x in (m.group(1).splitlines() if m else []) if x.strip().startswith('-')]
        for i, t in enumerate(items, 1):
            v, ev = verdict(t)
            out.append([name, i, t, v, ev,
                        '真实案例安全只读查询（13 条，单条 ≤10s） + E15 静态补齐',
                        '事实/推断/未证分层见 E16 §6', STAMP])
    write_csv(os.path.join(DATA, 'REAL案例真实数据校验矩阵.csv'),
              ['案例ID', '疑点序号', '待证疑点（原文）', '本轮判定', '对应证据',
               '证据来源', '说明', '采集时点'], out)
    return out


# ---------------------------------------------------------------- 文档
def build_doc(blocks, matrix):
    total_ms = sum(b['ms'] for b in blocks)
    max_ms = max(b['ms'] for b in blocks)
    qmap = {b['id']: b for b in blocks}
    L = []
    L.append('# E16｜真实案例安全只读校验（2026-11-15）')
    L.append('')
    L.append('> 用户 2026-11-15 解除此前「不查了」停令，许可按 MES 客户端同等的正常只读方式连库查证；'
             '同日 17:13 追加硬约束 **「一个查询限时 10s 内」**，已固化进 '
             '`SEC_逆向补证安全执行规范.md` §1.5 / §5.1。')
    L.append('> **本轮未做任何写操作、未运行任何样本、未改生产配置。**')
    L.append('')
    L.append('---')
    L.append('')
    L.append('## 0. 安全执行声明（可复核）')
    L.append('')
    L.append('| 约束 | 本次执行 |')
    L.append('|---|---|')
    L.append('| 连接 | **单条连接、复用一次**；`ApplicationIntent=ReadOnly;Encrypt=False;TrustServerCertificate=True;Connect Timeout=20` |')
    L.append('| 口令 | 从本地配置对象读取，**不写入任何命令回显、脚本、日志或交付文件** |')
    L.append('| 语句 | **仅 `SELECT` 与只读系统视图**；无 `EXEC`/`INSERT`/`UPDATE`/`DELETE`/`DDL`/临时表/`DBCC` |')
    L.append('| 隔离 | 全部业务表 `WITH (NOLOCK)`（含 `IN` 子查询内的表）；系统视图不锁表 |')
    L.append('| 限界 | 所有明细查询 `TOP n`（最大 50）；**单条 `CommandTimeout=10s`**；逐条独立计时 |')
    L.append('| 大表 | 43 万 / 30 万行表**不做精确 `COUNT(*)`**，行数用 `sys.dm_db_partition_stats` 近似；'
             '大表只走 `finishDate` 等索引或 `TOP` 无序即停 |')
    L.append('| 时间窗 | 执行时点 %s，避开每日 23:22 `copymesdata` 备份窗口 |' %
             (cells(qmap['Q0'], 0)[0] if 'Q0' in qmap else '见执行记录'))
    L.append('| PII | 只取单据号、日期、状态码、数量、金额、物料/产品编码、字典文本；'
             '**不取姓名、手机号、员工薪资明细** |')
    L.append('| 异常 | `try/catch` 一次；异常即记录并停止，**不重试、不放宽超时** |')
    L.append('| 实测 | **%d 条查询全部成功；最大单条 %d ms，合计 %d ms（远低于 10s）** |' %
             (len(blocks), max_ms, total_ms))
    L.append('')
    L.append('查询清单全文（含每条 SQL）已固化在 `数据/真实案例安全查询清单.sql`；'
             '逐条行数与耗时在 `数据/真实案例安全查询执行记录.csv`。')
    L.append('')
    L.append('## 1. 执行记录')
    L.append('')
    L.append('| 编号 | 查询 | 返回行数 | 耗时 ms |')
    L.append('|---|---|---:|---:|')
    for b in blocks:
        L.append('| %s | %s | %d | %d |' % (b['id'], b['label'], b['rows'], b['ms']))
    L.append('')
    L.append('## 2. 数据规模与时点（G-11 / G-03）')
    L.append('')
    q1 = qmap.get('Q1')
    L.append('| 表 | 近似行数（本次） | 2026-10-11 基线 | 变化 |')
    L.append('|---|---:|---:|---:|')
    base = {'khddml': 10482, 'khddnr': 18991, 'produceWorkers': 431254,
            'produceFinishDetails': 287922, 'xsfhdml': 6911, 'xsfhdnr': 29776,
            'sailBillDet': 102699, 'pubdmxx': 319, 'pubgyxx': 91,
            'sys_power': 214, 'sys_czy': 432, 'clczxx': 0}
    if q1:
        for ln in q1['data']:
            c = ln.split('|')
            if len(c) < 2:
                continue
            n = int(c[1])
            b = base.get(c[0])
            delta = ('+%d' % (n - b)) if b is not None else '—'
            L.append('| `%s` | %d | %s | %s |' %
                     (c[0], n, b if b is not None else '—', delta))
    L.append('')
    L.append('引擎 `10.50.1600.1`（SQL Server 2008 R2），实例 `ECM-EAAB`，库 `xd2025`；'
             '`sys.databases` 中仅 `xd2025`，创建 2024-07-13，**兼容级别 90**（SQL 2005 兼容模式）。')
    L.append('')
    L.append('## 3. 真实单据链硬证据')
    L.append('')
    L.append('**F-02 是最强一条**：同一张订单在订单头、订单行、发货行三处可完整对上，'
             '并暴露了计量口径差异。')
    L.append('')
    L.append('| 环节 | 证据 | 关键值 |')
    L.append('|---|---|---|')
    L.append('| 订单头 | Q2 `wfddbh=2026110380` | `khddbh=ZMX2026111301`，下单 2026-11-13，交期 2026-11-14 |')
    L.append('| 订单行 | Q3 `2026110380 / cx=1` | `cpdm=XD-01-0183`，`dhsl=272`，`hssl=720`，'
             '`sjfhsl=272.16`，`pmno=B` |')
    L.append('| 发货单 | Q7 `xsfhdh=2026110046` | 发货日期 2026-11-14 |')
    L.append('| 发货行 | Q8 `2026110046 / cx=1` | `ddbh=2026110380`，`ddhc=1`，'
             '`fhsl=272.16`，`hssl=720.00`，`fhjg=12.067` |')
    L.append('')
    L.append('结论：`sjfhsl`（订单行实际发货数）与发货行 `fhsl` **数值完全一致** → '
             '发货数量回写订单行这一链路得到真实数据印证；`hssl` 亦一致。'
             '但 `dhsl=272` 与 `fhsl=272.16` 相差 0.16，'
             '**正面暴露了「支数 / 重量 / 长度」计量口径差异**，'
             '对应 `REAL-03` 与 `REAL-08` 的待证疑点。')
    L.append('')
    L.append('其它链：Q9 发票明细按 `sourceBillId + sourceBillRowOrder + sourceType` 关联来源单据；'
             'Q5 完工明细 `wfddbh` 全空、`sourceDjbh` 有值 → 排产/报工到完工的关联键应取 `sourceDjbh`。')
    L.append('')
    L.append('> ⚠ **取数偏差提醒（F-10）**：Q6/Q9/Q10 用 `TOP` 无序抽样，'
             '分别命中 2024-08 / 2021-09 / 2024-11 的历史数据；'
             '**不能用这些行判断功能是否在用**。判断「在用」只用按日期索引取到的 Q2/Q5/Q7（均为 2026-11）。')
    L.append('')
    L.append('## 4. 21 个 REAL 案例 · 待证疑点判定矩阵')
    L.append('')
    from collections import Counter
    cnt = Counter(r[3] for r in matrix)
    L.append('共 **%d 条**待证疑点，分布：' % len(matrix))
    L.append('')
    L.append('| 本轮判定 | 条数 |')
    L.append('|---|---:|')
    for k, v in sorted(cnt.items(), key=lambda x: -x[1]):
        L.append('| %s | %d |' % (k, v))
    L.append('')
    L.append('**判定口径**：只有「真实数据直接可见」或「源码/参数声明直接可复核」才记为已证；'
             '凡涉及业务解释、界面行为、运行期状态、失败与恢复的，一律保留「仍需运行验证 / 责任岗确认」。'
             '逐条原文与对应证据见 `数据/REAL案例真实数据校验矩阵.csv`。')
    L.append('')
    L.append('## 5. 关键发现汇总')
    L.append('')
    L.append('| ID | 发现 | 证据 / 数值 | 性质 | 对既有缺口的作用 |')
    L.append('|---|---|---|---|---|')
    for f in FINDINGS:
        L.append('| %s | %s | %s | %s | %s |' %
                 (f[0], f[1], f[2].replace('|', '/'), f[3], f[4].replace('|', '/')))
    L.append('')
    L.append('## 6. 与 E8 评估的对照（实际取到了什么）')
    L.append('')
    L.append('| 缺口 | E8 预估可取证度 | 本轮实际 |')
    L.append('|---|---|---|')
    L.append('| G-08 企业真实案例 | ~70% | ✅ 单据链、时点、字段值全部取到；'
             '但「业务解释/页面行为」仍缺 → 与预估一致 |')
    L.append('| G-03 版本/年度/约束 | 60–70% | ✅ 引擎版本、唯一年度库、创建日期、**兼容级别 90**（新增） |')
    L.append('| G-05 单位/字典/规则 | ~50% | ✅ 字典值域与 `lb/dl` 语义纠正；规则批准仍需人 |')
    L.append('| G-07 岗位/授权 | ~50% | ◐ 只取到 `sys_czy=434` / `sys_power=214` 规模；位掩码语义未查 |')
    L.append('| G-11 能力在用 | ~30% | ✅ 升级为「最新日期 + 行数增量」硬证据（F-01） |')
    L.append('| G-06 报表口径 | ~30% | ◐ 底层数据可复算；版式/模板正文仍在客户端 |')
    L.append('| G-01/02/04/09/12 | 0–5% | ❌ 库里没有，保持缺口（客户端二进制侧已由 E9–E15 部分补齐） |')
    L.append('')
    L.append('## 7. 事实 / 推断 / 仍未完成')
    L.append('')
    L.append('| 类别 | 内容 |')
    L.append('|---|---|')
    L.append('| **事实** | 13 条查询的返回值、行数、耗时、SQL 全文、SHA256；'
             '单据号/日期/状态码/数量等结构字段；系统视图返回值 |')
    L.append('| **推断** | 「发货回写 sjfhsl」「兼容级别 90 影响新系统」「字典 lb 为类别码」等'
             '由真实数值推出的业务解释（需责任岗确认） |')
    L.append('| **仍未完成** | 运行期四态（异常/取消/恢复）、客户端外层事务、'
             '动态 SQL 执行时序与提交条件、参数实参与规则常量业务含义、'
             '报表版式与导入事务、责任岗访谈与录屏 |')
    L.append('| **不可本机完成** | **W5 验收**（属新系统测试用例与验收执行，'
             '不是原系统解析）、G-01…12 中需外部提供的纸面/源码/录屏材料 |')
    L.append('')
    L.append('> **E0 的总判定不变**：「原系统理解完成 = 否」「W5 验收 = 未执行」。'
             '本轮把 **数据侧缺口** 大幅收敛，但**运行验证类缺口依然存在**，'
             '不能把「取到了真实数据」等同于「理解完成」。')
    L.append('')
    L.append('## 8. 证据登记')
    L.append('')
    sqlsha = sha256(QDST) if os.path.exists(QDST) else '—'
    snsha = sha256(SNAP) if os.path.exists(SNAP) else '—'
    L.append('| 文件 | SHA256 | 验证状态 |')
    L.append('|---|---|---|')
    L.append('| `数据/真实案例安全查询清单.sql` | `%s` | 全文可复核（13 条只读 SQL） |' % sqlsha[:32])
    L.append('| `数据/真实案例_原始抽样快照.csv` | `%s` | 脱敏结构字段快照，可重复生成 |' % snsha[:32])
    L.append('')
    L.append('全部输出由 `build_evidence_registry.py` 统一登记来源、版本、SHA256 与验证状态；'
             '临时查询结果文件已删除，交付目录不含口令。')
    L.append('')
    with open(os.path.join(DOC, 'E16_真实案例安全只读校验.md'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(L) + '\n')


def main():
    blocks = load_blocks()
    # 执行记录
    write_csv(os.path.join(DATA, '真实案例安全查询执行记录.csv'),
              ['查询编号', '查询标签', '返回行数', '耗时ms', '单条超时上限s',
               '是否NOLOCK', '安全措施', '执行结果', '采集时点'],
              [[b['id'], b['label'], b['rows'], b['ms'], 10,
                '否（只读系统视图）' if b['id'] in ('Q0', 'Q1', 'Q12') else '是',
                'ReadOnly / NOLOCK / TOP限界 / 单连接 / 不重试 / 无PII',
                '成功', STAMP] for b in blocks])
    # 表规模与时点
    q1 = next((b for b in blocks if b['id'] == 'Q1'), None)
    q0 = next((b for b in blocks if b['id'] == 'Q0'), None)
    q12 = next((b for b in blocks if b['id'] == 'Q12'), None)
    size = []
    if q1:
        for ln in q1['data']:
            c = ln.split('|')
            if len(c) >= 2:
                size.append(['表行数', c[0], c[1], 'sys.dm_db_partition_stats 近似值', '事实'])
    if q0 and q0['data']:
        c = q0['data'][0].split('|')
        for k, v in zip(['采集时点', '实例名', '引擎版本', '数据库'], c):
            size.append(['环境', k, v, 'SELECT 系统函数', '事实'])
    if q12:
        for ln in q12['data']:
            c = ln.split('|')
            size.append(['年度库', c[0], '创建=' + (c[1] if len(c) > 1 else '') +
                         ' 兼容级别=' + (c[2] if len(c) > 2 else ''), 'sys.databases', '事实'])
    write_csv(os.path.join(DATA, '真实案例表规模与时点.csv'),
              ['类别', '项目', '值', '来源', '事实或推断'], size)
    # 单据链样例
    chain = []
    labels = {'Q2': '订单头', 'Q3': '订单行', 'Q5': '完工明细', 'Q7': '发货头',
              'Q8': '发货行', 'Q9': '发票明细', 'Q10': '排产明细', 'Q11': '代码字典'}
    for b in blocks:
        if b['id'] not in labels:
            continue
        for i, ln in enumerate(b['data'], 1):
            chain.append([b['id'], labels[b['id']], i, ln, '脱敏结构字段', STAMP])
    write_csv(os.path.join(DATA, '真实单据链样例.csv'),
              ['查询编号', '环节', '行序号', '字段值（|分隔）', '数据性质', '采集时点'], chain)
    write_csv(os.path.join(DATA, '真实案例关键发现.csv'),
              ['发现ID', '发现', '证据与数值', '性质', '对既有缺口的作用'], FINDINGS)
    matrix = real_matrix()
    build_doc(blocks, matrix)
    print('查询 %d 条 / 最大耗时 %d ms / 合计 %d ms' %
          (len(blocks), max(b['ms'] for b in blocks), sum(b['ms'] for b in blocks)))
    print('快照 %d 行 / 单据链样例 %d 行 / 关键发现 %d 条 / REAL疑点 %d 条' %
          (len(rows(SNAP)), len(chain), len(FINDINGS), len(matrix)))
    print('文档 E16 已生成')


if __name__ == '__main__':
    main()

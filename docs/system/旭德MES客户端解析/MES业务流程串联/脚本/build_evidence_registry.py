# -*- coding: utf-8 -*-
"""
build_evidence_registry.py —— 统一证据登记与版本基线（T3.1 / T3.2）

按用户要求：所有输出登记「来源、版本、SHA、验证状态」，并明确区分事实 / 推断。
全程只读其它目录，仅写 MES业务流程串联/。

登记范围：
  A 交付产物：MES业务流程串联/ 下所有 md / csv / html / py / README
  B 二进制样本：原系统样本/客户端二进制/ 下 20 个 exe/dll/ocx（源为 E:\\MES 只读副本）
  C 只读输入源：顶层 45/47/48/49 + 224、新MES系统设计/原系统理解证据/、
                 全波次设计附件/、MES数据库解析/数据导出/、MES客户端解析 关键 CSV

输出：
  数据/证据登记总表.csv
  文档/E12_证据登记总表.md
"""
import os
import csv
import glob
import hashlib
import datetime

ROOT = r'D:/MES'
OUT = os.path.join(ROOT, 'MES业务流程串联')
DATA = os.path.join(OUT, '数据')
DOC = os.path.join(OUT, '文档')
STAMP = datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')

DELIVER_EXT = {'.md', '.csv', '.html', '.py', '.txt', '.c', '.tsv', '.sql'}
SENSITIVE = {'SEC_登录安全核查_20261011.md': '内部敏感（含攻击来源 IP），不随业务资料外发'}


def rel(p):
    return os.path.relpath(p, ROOT).replace('\\', '/')


def sha256(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b''):
            h.update(chunk)
    return h.hexdigest()


def collect():
    items = []

    def add(path, category, source, note=''):
        if not os.path.isfile(path):
            return
        st = os.stat(path)
        items.append({
            '类别': category,
            '相对路径': rel(path),
            '文件名': os.path.basename(path),
            '字节数': st.st_size,
            'SHA256': sha256(path),
            '来源系统': source,
            '版本或时点': datetime.datetime.fromtimestamp(st.st_mtime).strftime('%Y-%m-%d %H:%M:%S'),
            '验证状态': '静态可复核（SHA256 已登记）',
            '事实或推断': '事实（文件存在且哈希可复核）；文内结论的事实/推断见各文档声明',
            '备注': note or SENSITIVE.get(os.path.basename(path), ''),
        })

    # A 交付产物
    for dirpath, dirnames, filenames in os.walk(OUT):
        for fn in sorted(filenames):
            if os.path.splitext(fn)[1].lower() in DELIVER_EXT or fn == 'README.md':
                add(os.path.join(dirpath, fn), 'A 交付产物', 'MES业务流程串联（本轮/既有）')

    # B 二进制样本
    for p in sorted(glob.glob(os.path.join(OUT, '原系统样本', '客户端二进制', '*'))):
        if os.path.splitext(p)[1].lower() in {'.exe', '.dll', '.ocx'}:
            add(p, 'B 二进制样本', 'E:\\MES 只读副本 → 原系统样本/客户端二进制',
                '静态解析对象，未执行；不含 SOFTSYS.INI')

    # C 只读输入源
    for p in sorted(glob.glob(os.path.join(ROOT, '*.md'))):
        if os.path.basename(p)[:2] in {'45', '47', '48', '49'}:
            add(p, 'C 只读输入源', '顶层需求/证据文档')
    for p in sorted(glob.glob(os.path.join(ROOT, '224*.csv'))):
        add(p, 'C 只读输入源', '顶层 224 逐项复核')

    input_dirs = [
        ('新MES系统设计/原系统理解证据', None, '新MES系统设计 · 原系统理解证据'),
        ('新MES系统设计/全波次设计附件', None, '新MES系统设计 · 全波次设计附件'),
        ('MES数据库解析/数据导出', {'.csv', '.txt'}, 'MES数据库解析 · 数据导出'),
        ('MES客户端解析/窗体解析', {'.csv'}, 'MES客户端解析 · 窗体解析'),
        ('MES客户端解析/功能地图', {'.csv'}, 'MES客户端解析 · 功能地图'),
        ('MES客户端解析/对齐分析', {'.csv'}, 'MES客户端解析 · 对齐分析'),
    ]
    for sub, exts, src in input_dirs:
        d = os.path.join(ROOT, *sub.split('/'))
        if not os.path.isdir(d):
            continue
        for dirpath, dirnames, filenames in os.walk(d):
            for fn in sorted(filenames):
                if exts and os.path.splitext(fn)[1].lower() not in exts:
                    continue
                add(os.path.join(dirpath, fn), 'C 只读输入源', src)
    return items


def main():
    items = collect()
    header = ['证据ID', '类别', '相对路径', '文件名', '字节数', 'SHA256',
              '来源系统', '版本或时点', '验证状态', '事实或推断', '备注']
    rows = []
    for i, it in enumerate(sorted(items, key=lambda x: (x['类别'], x['相对路径'])), 1):
        rows.append(['EV-%04d' % i] + [it[k] for k in header[1:]])
    with open(os.path.join(DATA, '证据登记总表.csv'), 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f)
        w.writerow(header)
        w.writerows(rows)

    by_cat = {}
    for r in rows:
        by_cat[r[1]] = by_cat.get(r[1], 0) + 1
    total_bytes = sum(r[4] for r in rows)

    L = []
    L.append('# E12｜证据登记总表与版本基线（T3.1 / T3.2）')
    L.append('')
    L.append('> 采集时点：%s　｜　生成器：`脚本/build_evidence_registry.py`' % STAMP)
    L.append('> 口径：**只读取其它目录**，成果仅写 `MES业务流程串联/`。路径相对 `D:\\MES` 根、统一 `/`、去盘符（Mac 友好）。')
    L.append('')
    L.append('## 1. 登记总览')
    L.append('')
    L.append('| 类别 | 文件数 |')
    L.append('|---|---:|')
    for k in sorted(by_cat):
        L.append('| %s | %d |' % (k, by_cat[k]))
    L.append('| **合计** | **%d** |' % len(rows))
    L.append('| 登记文件总字节 | %s |' % format(total_bytes, ','))
    L.append('')
    L.append('全量逐文件清单见 `数据/证据登记总表.csv`（每行含 SHA256、来源系统、版本/时点、验证状态、事实或推断）。')
    L.append('')
    L.append('## 2. 登记字段口径')
    L.append('')
    L.append('| 字段 | 含义 |')
    L.append('|---|---|')
    L.append('| 来源 | `相对路径` + `来源系统`，可追溯到 `E:\\MES` 只读副本 / 既有解析成果 / 本轮生成器 |')
    L.append('| 版本 | `版本或时点` = 文件 mtime；二进制样本另在 `数据/逆向样本PE指纹基线.csv` 登记 PE 编译时间戳 |')
    L.append('| SHA | `SHA256` 全量逐文件计算，可重算复核 |')
    L.append('| 验证状态 | 统一为「静态可复核（SHA256 已登记）」；**运行验证一律未执行**，不冒充已验证 |')
    L.append('| 事实/推断 | 文件存在与哈希 = 事实；文内业务结论的事实/推断由 E9/E10/E11/E0–E8 各自声明 |')
    L.append('')
    L.append('## 3. 版本基线说明')
    L.append('')
    L.append('- **客户端二进制**：20 个 exe/dll/ocx 的 SHA256 见总表；PE 编译时间戳、节区、导入表、'
             '版本资源见 `数据/逆向样本PE指纹基线.csv`。')
    L.append('- **数据库对象**：179 个对象源码的 SHA256 **已在既有** '
             '`新MES系统设计/原系统理解证据/179源码对象复核目录.csv` 中登记，本轮**不重算、不重读**，直接引用。')
    L.append('- **窗体/控件**：293 窗体、13,323 控件的清单 SHA 见总表 C 类；本轮不重做 DFM。')
    L.append('- **数据库侧**：本轮**未连库**，无新的数据库版本快照；既有库内信息以 '
             '`MES数据库解析/数据导出/` 为准。')
    L.append('')
    L.append('## 4. 明确「未证」清单（不因登记而变成已证）')
    L.append('')
    L.append('| 缺口 | 状态 | 为什么库/静态都给不了 |')
    L.append('|---|---|---|')
    L.append('| G-01 客户端事件语义 | 部分已补 | E11 已给出 4,192 个事件方法名与入口地址；'
             '**方法体逻辑仍需反编译** |')
    L.append('| G-02 外层事务边界 | 未证 | E10 只有 984 条事务/锁/拼接文本线索，起止条件需函数体 |')
    L.append('| G-04 224 动作语义 | 部分已补 | 方法名可对齐，但动作含义需反编译 + 责任岗确认 |')
    L.append('| G-09 动态 SQL 提交时序 | 未证 | 字符串层无法证明执行顺序 |')
    L.append('| G-12 失败/并发路径 | 未证 | 需异常分支反编译或运行验证（红线禁止） |')
    L.append('| REAL 真实案例数据 / 运行验证 / W5 验收 | 未执行 | 需外部授权与真实业务数据；'
             '本轮遵守「不查了」的既有指令，未连库 |')
    L.append('')
    L.append('> 说明：E0 的「原系统理解完成 = 否」与 W5「验收 100% 未执行」**保持不变**。'
             '本登记表只证明「证据文件存在且可追溯」，**不等于理解完成或验收通过**。')
    L.append('')
    L.append('## 5. 敏感项')
    L.append('')
    L.append('- `SEC_登录安全核查_20261011.md` 含攻击来源 IP，已在总表备注标记「内部敏感，不随业务资料外发」。')
    L.append('- `_探索归档/` 内 4 个明文口令文件不在交付范围，未登记、未外发。')
    L.append('- 样本区**不含** `SOFTSYS.INI`（明文连接串），详见 `SEC_逆向补证安全执行规范.md`。')
    L.append('')
    L.append('---')
    L.append('')
    L.append('下一步：Ghidra 反编译完成后，把 E10/E11 标为「推断」的条目逐条升级为「已证」或「反证」，'
             '并回填 E 层缺口状态。')

    with open(os.path.join(DOC, 'E12_证据登记总表.md'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(L) + '\n')
    print('registered=%d by_cat=%s' % (len(rows), by_cat))


if __name__ == '__main__':
    main()

# -*- coding: utf-8 -*-
"""
build_action_address_backfill.py —— 224 无文案动作 × Delphi RTTI 事件入口回填（T1.2 → E6 回填）

224 清单已知「窗体 + 控件 + 事件方法名」，但判定为「C-缺少事件实现或运行绑定」。
E11 的 VMT published 方法表给出了每个事件方法的入口 VA/RVA/文件偏移，可直接补齐该缺口。

只读：顶层 224无文案动作逐项复核.csv、数据/Delphi_published方法地址映射.csv
仅写 MES业务流程串联/。不连库、不执行样本。

输出：
  数据/224动作_事件入口地址回填.csv
  文档/E13_224动作事件入口回填.md
"""
import os
import csv
import datetime

ROOT = r'D:/MES'
OUT = os.path.join(ROOT, 'MES业务流程串联')
DATA = os.path.join(OUT, '数据')
DOC = os.path.join(OUT, '文档')
STAMP = datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')

SRC224 = os.path.join(ROOT, '224无文案动作逐项复核.csv')
RTTI = os.path.join(DATA, 'Delphi_published方法地址映射.csv')


def csv_rows(path):
    with open(path, 'r', encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def main():
    a224 = csv_rows(SRC224)
    rtti = csv_rows(RTTI)

    idx = {}
    by_class = {}
    for r in rtti:
        key = (r['类名'].strip(), r['方法名'].strip())
        idx.setdefault(key, []).append(r)
        by_class.setdefault(r['类名'].strip(), set()).add(r['方法名'].strip())

    rows = []
    hit = hit_class_only = miss = 0
    for a in a224:
        form = (a.get('窗体') or '').strip()
        event = (a.get('事件') or '').strip()
        key = (form, event)
        m = idx.get(key)
        if m:
            hit += 1
            r = m[0]
            status = '已定位事件入口（精确命中 published 方法）'
            va, rva, foff, sha = r['方法入口VA'], r['方法入口RVA'], r['方法文件偏移'], r['SHA256']
            fact = '事实（VMT 登记了该方法入口）；业务动作语义为推断'
        elif form in by_class:
            hit_class_only += 1
            status = '窗体已解析但该事件名未登记为 published（可能在祖先类/动态绑定）'
            va = rva = foff = '—'
            sha = ''
            fact = '未证（不猜测归属）'
        else:
            miss += 1
            status = '未命中（窗体或事件名不在 VMT published 表）'
            va = rva = foff = '—'
            sha = ''
            fact = '未证（不猜测归属）'
        rows.append([
            a.get('候选ID', ''), form, a.get('标题', ''), a.get('控件', ''),
            a.get('类', ''), event, a.get('判定', ''),
            status, va, rva, foff, sha or '—',
            '静态可复核（VMT 结构可重算）', fact, STAMP,
        ])

    header = ['候选ID', '窗体', '标题', '控件', '控件类', '事件方法名', '原判定',
              '回填状态', '事件入口VA', '事件入口RVA', '事件文件偏移', '样本SHA256',
              '验证状态', '事实或推断', '采集时点']
    with open(os.path.join(DATA, '224动作_事件入口地址回填.csv'), 'w',
              encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f)
        w.writerow(header)
        w.writerows(rows)

    total = len(a224)
    L = []
    L.append('# E13｜224 无文案动作 · 事件入口地址回填（T1.2 → E6 回填）')
    L.append('')
    L.append('> 采集时点：%s　｜　生成器：`脚本/build_action_address_backfill.py`' % STAMP)
    L.append('> 输入：`224无文案动作逐项复核.csv`（只读）+ `数据/Delphi_published方法地址映射.csv`（E11 产出）。')
    L.append('> 全程静态，未连库、未运行样本；未命中项**一律标未证，不猜测归属**。')
    L.append('')
    L.append('## 1. 结论')
    L.append('')
    L.append('| 状态 | 条数 | 占 224 |')
    L.append('|---|---:|---:|')
    L.append('| **精确命中**：窗体+事件名 = published 方法，已给出入口 VA/RVA/文件偏移 | **%d** | %.1f%% |' % (hit, 100.0 * hit / total))
    L.append('| 窗体已解析但事件名未登记为 published（祖先类/动态绑定可能） | %d | %.1f%% |' % (hit_class_only, 100.0 * hit_class_only / total))
    L.append('| 完全未命中 | %d | %.1f%% |' % (miss, 100.0 * miss / total))
    L.append('| **合计** | **%d** | 100%% |' % total)
    L.append('')
    L.append('原判定以「C-缺少事件实现或运行绑定」为主。本轮回填把其中 **%d 条**从'
             '「只有事件名」推进到「**有可复核的事件处理函数入口地址**」，'
             '为 Ghidra 反编译提供了明确的地址清单。' % hit)
    L.append('')
    L.append('## 2. 命中样例（前 25 条）')
    L.append('')
    L.append('| 候选ID | 窗体 | 控件 | 事件方法名 | 入口 RVA | 文件偏移 |')
    L.append('|---|---|---|---|---|---|')
    shown = 0
    for r in rows:
        if r[7].startswith('已定位') and shown < 25:
            L.append('| %s | `%s` | %s | `%s` | %s | %s |' % (r[0], r[1], r[3], r[5], r[9], r[10]))
            shown += 1
    L.append('')
    L.append('全量见 `数据/224动作_事件入口地址回填.csv`。')
    L.append('')
    L.append('## 3. 未命中项怎么处理（不编造）')
    L.append('')
    L.append('可能原因：事件处理器定义在**祖先类**的 published 表、通过 `TAction`/运行期动态绑定、'
             '名称大小写或拼写差异、或该窗体类不在 VMT 解析出的 %d 个类中。'
             '这些条目保持「未证」，待 Ghidra 交叉引用（xrefs）确认，**不写成已实现**。' % len(by_class))
    L.append('')
    L.append('## 4. 边界：补齐了什么、仍缺什么')
    L.append('')
    L.append('| 层级 | 状态 |')
    L.append('|---|---|')
    L.append('| 事件方法名 | 既有 224 清单已提供 |')
    L.append('| **事件处理函数入口地址** | **本轮补齐（%d 条）** |' % hit)
    L.append('| 方法体逻辑 / 参数 / 数据流 | **未证**，需 T1.3–T1.6 反编译 |')
    L.append('| 正常/异常/取消/恢复四态 | 未证，需函数体分支或录屏（红线禁止运行） |')
    L.append('| 真实评分 / 许可到位后验证 | 未执行 |')
    L.append('')
    L.append('## 5. 证据登记')
    L.append('')
    L.append('| 项 | 值 |')
    L.append('|---|---|')
    L.append('| 来源 | `224无文案动作逐项复核.csv` + E11 VMT 方法表 |')
    L.append('| 版本/时点 | %s |' % STAMP)
    L.append('| SHA256 | 命中行登记 `XDAPP.exe` 的 SHA256（见 CSV） |')
    L.append('| 验证状态 | 静态可复核；**未做运行验证** |')
    L.append('| 事实/推断 | 见 §4 |')
    L.append('')
    L.append('---')
    L.append('')
    L.append('下一步：把命中行的入口 RVA 批量交给 Ghidra 反编译，产出方法体伪代码 → '
             '调用链 / 动态 SQL / 事务边界 / 规则模型，并逐条回填 E 层缺口。')

    with open(os.path.join(DOC, 'E13_224动作事件入口回填.md'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(L) + '\n')
    print('total=%d hit=%d class_only=%d miss=%d' % (total, hit, hit_class_only, miss))


if __name__ == '__main__':
    main()

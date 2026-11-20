# -*- coding: utf-8 -*-
"""
build_delphi_rtti.py —— Delphi 32 位 VMT / published 方法表静态提取（T1.2 核心补齐）

原理（事实基础）：
  Delphi 32 位类 VMT 指针 P 的负偏移处存有自引用指针 vmtSelfPtr = -76，
  vmtClassName = -44，vmtMethodTable = -52，vmtParent = -36。
  published 方法表条目 = { Size:Word; Code:Pointer; Name:ShortString }，
  Size 为整条记录长度。published 方法主要就是 DFM 里 OnClick 等事件的处理函数。

只读：原系统样本/客户端二进制/XDAPP.exe 字节；既有 form_catalogue.csv。
不执行样本、不连库、不写其它目录。解析不出的部分一律标「未证」，不猜测。

输出（仅 MES业务流程串联/）：
  数据/Delphi_VMT类清单.csv
  数据/Delphi_published方法地址映射.csv
  文档/E11_Delphi_RTTI与事件地址映射.md
"""
import os
import sys
import csv
import struct
import hashlib
import datetime
import re

sys.path.insert(0, r'D:/MES/rea/tools/pylibs')
import pefile

ROOT = r'D:/MES'
SAMPLE = os.path.join(ROOT, 'MES业务流程串联', '原系统样本', '客户端二进制', 'XDAPP.exe')
OUT = os.path.join(ROOT, 'MES业务流程串联')
DATA = os.path.join(OUT, '数据')
DOC = os.path.join(OUT, '文档')
STAMP = datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')

VMT_SELF = -76
VMT_METHOD_TABLE = -52
VMT_CLASS_NAME = -44
VMT_PARENT = -36


def csv_rows(path):
    with open(path, 'r', encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def write_csv(path, header, rows):
    with open(path, 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f)
        w.writerow(header)
        w.writerows(rows)


class Reader:
    def __init__(self, pe, data):
        self.pe = pe
        self.data = data
        self.base = pe.OPTIONAL_HEADER.ImageBase
        self.size = pe.OPTIONAL_HEADER.SizeOfImage

    def off(self, rva):
        if rva is None or rva < 0 or rva >= self.size:
            return None
        try:
            o = self.pe.get_offset_from_rva(rva)
        except Exception:
            return None
        if o is None or o < 0 or o >= len(self.data):
            return None
        return o

    def u32(self, rva):
        o = self.off(rva)
        if o is None or o + 4 > len(self.data):
            return None
        return struct.unpack_from('<I', self.data, o)[0]

    def u16(self, rva):
        o = self.off(rva)
        if o is None or o + 2 > len(self.data):
            return None
        return struct.unpack_from('<H', self.data, o)[0]

    def shortstring(self, rva, maxlen=100):
        o = self.off(rva)
        if o is None or o + 1 > len(self.data):
            return None
        n = self.data[o]
        if not (1 <= n <= maxlen) or o + 1 + n > len(self.data):
            return None
        b = self.data[o + 1: o + 1 + n]
        if not all(32 <= c < 127 for c in b):
            return None
        return b.decode('ascii', 'replace')

    def va_to_rva(self, va):
        if not isinstance(va, int) or va < self.base or va >= self.base + self.size:
            return None
        return va - self.base

    def file_offset(self, rva):
        return self.off(rva)


def main():
    with open(SAMPLE, 'rb') as f:
        data = f.read()
    sha = hashlib.sha256(data).hexdigest()
    pe = pefile.PE(data=data, fast_load=False)
    R = Reader(pe, data)

    print('ImageBase=0x%X SizeOfImage=0x%X sections=%s'
          % (R.base, R.size, ','.join(
              s.Name.rstrip(b'\x00').decode('ascii', 'replace') for s in pe.sections)))

    # 1) 找 VMT 自引用：段内每个 4 字节值 V，检查 [V-ImageBase-76] == V
    candidates = set()
    for s in pe.sections:
        start = s.PointerToRawData
        end = min(start + s.SizeOfRawData, len(data))
        if end - start < 4:
            continue
        buf = data[start: end - ((end - start) % 4)]
        for i, (v,) in enumerate(struct.iter_unpack('<I', buf)):
            if v < R.base or v >= R.base + R.size:
                continue
            rv = v - R.base
            if R.u32(rv + VMT_SELF) == v:
                candidates.add((rv, v))
    print('VMT 自引用候选=%d' % len(candidates))

    forms = {}
    for r in csv_rows(os.path.join(ROOT, 'MES客户端解析', '窗体解析', 'form_catalogue.csv')):
        forms[r['form_class'].strip()] = (r.get('caption', '').strip(), r.get('domain', '').strip())

    class_rows, method_rows = [], []
    resolved = 0
    for rv, va in sorted(candidates):
        cn_rva = R.va_to_rva(R.u32(rv + VMT_CLASS_NAME) or 0)
        cname = R.shortstring(cn_rva) if cn_rva is not None else None
        if not cname:
            continue
        resolved += 1
        parent_va = R.u32(rv + VMT_PARENT)
        parent_rva = R.va_to_rva(parent_va) if parent_va else None
        cap, dom = forms.get(cname, ('—', '—'))
        is_form = '是' if cname in forms else '否'

        mt_va = R.u32(rv + VMT_METHOD_TABLE)
        mt_rva = R.va_to_rva(mt_va) if mt_va else None
        n_methods = 0
        if mt_rva is not None:
            cnt = R.u16(mt_rva)
            if cnt is not None and 0 < cnt <= 2000:
                p = mt_rva + 2
                for _ in range(cnt):
                    size = R.u16(p)
                    code_va = R.u32(p + 2)
                    name = R.shortstring(p + 6)
                    if size is None or size < 8 or size > 512:
                        break
                    if name:
                        code_rva = R.va_to_rva(code_va) if code_va else None
                        foff = R.file_offset(code_rva) if code_rva is not None else None
                        method_rows.append([
                            cname, cap, dom, is_form, '0x%X' % rv, name,
                            ('0x%X' % code_va) if code_va else '—',
                            ('0x%X' % code_rva) if code_rva is not None else '—',
                            ('0x%X' % foff) if foff is not None else '—',
                            'XDAPP.exe', sha, '静态可复核（VMT 结构可重算）', '事实（结构存在）；业务语义为推断', STAMP,
                        ])
                        n_methods += 1
                    p += size

        class_rows.append([
            cname, cap, dom, is_form, '0x%X' % rv, '0x%X' % va,
            ('0x%X' % parent_rva) if parent_rva is not None else '—',
            n_methods, 'XDAPP.exe', sha, '静态可复核', '事实（VMT 结构存在）', STAMP,
        ])

    write_csv(os.path.join(DATA, 'Delphi_VMT类清单.csv'),
              ['类名', '窗体标题', '业务域', '界面层已解析窗体', 'VMT_RVA', 'VMT_VA',
               '父类VMT_RVA', 'published方法数', '样本文件', 'SHA256',
               '验证状态', '事实或推断', '采集时点'], class_rows)
    write_csv(os.path.join(DATA, 'Delphi_published方法地址映射.csv'),
              ['类名', '窗体标题', '业务域', '界面层已解析窗体', 'VMT_RVA', '方法名',
               '方法入口VA', '方法入口RVA', '方法文件偏移', '样本文件', 'SHA256',
               '验证状态', '事实或推断', '采集时点'], method_rows)

    form_classes = [r for r in class_rows if r[3] == '是']
    form_methods = [r for r in method_rows if r[3] == '是']
    evt = [r for r in method_rows if re.match(r'(?i)^(btn|button|bitbtn|speedbutton|menu|mi|n\d|act|dx)', r[5] or '')]

    L = []
    L.append('# E11｜Delphi RTTI / VMT 与事件处理函数地址映射（T1.2 补齐）')
    L.append('')
    L.append('> 采集时点：%s　｜　生成器：`脚本/build_delphi_rtti.py`' % STAMP)
    L.append('> 样本：`原系统样本/客户端二进制/XDAPP.exe`　SHA256 `%s`' % sha)
    L.append('> 安全：纯静态字节解析，**未运行样本、未连库**；不修改界面层既有成果。')
    L.append('')
    L.append('## 1. 为什么做这一轮')
    L.append('')
    L.append('既有 `MES客户端解析` 已完成 292/293 窗体、13,323 控件、134 菜单、214 权限，'
             '但**控件的事件处理函数名/入口地址**从未提取（E 层记为「34 待动作 + 259 待语义」、'
             '224 条「无文案动作」）。Delphi 把 published 方法（主要即 `OnClick` 等事件处理器）'
             '登记在 VMT 的 `vmtMethodTable` 里，因此可在**不运行程序、不重做 DFM** 的前提下补齐。')
    L.append('')
    L.append('## 2. 方法与事实基础')
    L.append('')
    L.append('| VMT 负偏移 | 含义 | 用途 |')
    L.append('|---|---|---|')
    L.append('| `-76` | `vmtSelfPtr` 自引用 | 用「段内指针 P 满足 `[P-76]==P`」定位所有 VMT，不依赖符号 |')
    L.append('| `-52` | `vmtMethodTable` | published 方法表（事件处理器） |')
    L.append('| `-44` | `vmtClassName` | ShortString 类名，用于与 293 窗体交叉 |')
    L.append('| `-36` | `vmtParent` | 父类 VMT，可构继承链 |')
    L.append('')
    L.append('方法表条目结构：`{ Size:Word; Code:Pointer; Name:ShortString }`，`Size` 为整条记录长度。')
    L.append('')
    L.append('## 3. 结果')
    L.append('')
    L.append('| 指标 | 数量 |')
    L.append('|---|---:|')
    L.append('| VMT 自引用候选 | %d |' % len(candidates))
    L.append('| 成功解出类名 | %d |' % resolved)
    L.append('| 其中与界面层 293 窗体同名 | %d |' % len(form_classes))
    L.append('| published 方法（带入口 VA/RVA/文件偏移） | %d |' % len(method_rows))
    L.append('| 其中属于已解析窗体 | %d |' % len(form_methods))
    L.append('| 命名疑似事件/动作处理器 | %d |' % len(evt))
    L.append('')
    L.append('> 未解出类名的候选一律**不写入结论**；解析失败部分标「未证」，待 Ghidra 交叉确认。')
    L.append('')
    L.append('## 4. 窗体 → 事件处理方法（样例，前 30 条）')
    L.append('')
    L.append('| 窗体类 | 标题 | 业务域 | 方法名 | 入口 RVA | 文件偏移 |')
    L.append('|---|---|---|---|---|---|')
    for r in form_methods[:30]:
        L.append('| `%s` | %s | %s | `%s` | %s | %s |' % (r[0], r[1], r[2], r[5], r[7], r[8]))
    L.append('')
    L.append('全量见 `数据/Delphi_published方法地址映射.csv`（每行含 SHA256 与可复核偏移）。')
    L.append('')
    L.append('## 5. 事实 / 推断 / 未证')
    L.append('')
    L.append('| 类型 | 内容 |')
    L.append('|---|---|')
    L.append('| **事实** | VMT 结构存在、类名字符串、方法名字符串、入口 VA/RVA/文件偏移（可字节重算） |')
    L.append('| **推断** | 某 published 方法即某控件的 `OnClick` 处理器；方法所属业务动作语义 |')
    L.append('| **未证** | 方法体逻辑、参数、调用链、SQL 拼接与事务时序 —— 待 T1.3–T1.6 反编译 |')
    L.append('')
    L.append('## 6. 证据登记')
    L.append('')
    L.append('| 项 | 值 |')
    L.append('|---|---|')
    L.append('| 来源 | `原系统样本/客户端二进制/XDAPP.exe`（源自 `E:\\MES` 只读复制） |')
    L.append('| SHA256 | `%s` |' % sha)
    L.append('| 版本/时点 | 文件编译时间戳见 `数据/逆向样本PE指纹基线.csv`；采集 %s |' % STAMP)
    L.append('| 验证状态 | 静态可复核；**未做运行验证** |')
    L.append('')
    L.append('---')
    L.append('')
    L.append('下一步：把这些入口地址交给 Ghidra 反编译，即可把「推断」升级为「已证」，'
             '并回填 224 条无文案动作与 E 层缺口。')

    with open(os.path.join(DOC, 'E11_Delphi_RTTI与事件地址映射.md'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(L) + '\n')
    print('candidates=%d resolved=%d form_classes=%d methods=%d form_methods=%d'
          % (len(candidates), resolved, len(form_classes), len(method_rows), len(form_methods)))


if __name__ == '__main__':
    main()

# -*- coding: utf-8 -*-
"""
probe_dfm_bytes.py -- 只读探针：验证 XDAPP.exe 内 DFM(TPF0) 二进制块
能否结构化解析出【控件类名 + 实例名 + Left/Top/Width/Height + Caption】。
目的：确认"离线重建线框图"是否可行（不登录、不点 UI）。
输出：_probe_dfm.txt（避免控制台编码问题）
"""
import os, re, struct, io

EXE = r"E:\MES\XDAPP.exe"
OUT = r"D:\MES\MES客户端解析\窗体解析\_probe_dfm.txt"
TARGETS = ["TfrmAdjustOrderDate", "TfrmAdjustOrderQauntity"]

def hexdump(b, base, printfrom=0, n=520):
    lines = []
    for i in range(printfrom, min(len(b), printfrom + n), 16):
        chunk = b[i:i+16]
        hx = ' '.join('%02x' % c for c in chunk)
        asc = ''.join(chr(c) if 32 <= c < 127 else '.' for c in chunk)
        lines.append('  %06x  %-47s  %s' % (base + i, hx, asc))
    return '\n'.join(lines)

def rd_short(b, p):
    n = b[p]; p += 1
    if n == 0xFF:
        n = struct.unpack_from('<i', b, p)[0]; p += 4
    s = b[p:p+n].decode('latin-1', 'replace'); p += n
    return s, p

def main():
    data = open(EXE, 'rb').read()
    offs = []
    i = data.find(b'TPF0')
    while i != -1:
        offs.append(i); i = data.find(b'TPF0', i+1)
    fo = io.StringIO()
    fo.write('TPF0 blocks = %d\n' % len(offs))
    # 建类名->offset 索引
    index = {}
    for idx, off in enumerate(offs):
        hi = offs[idx+1] if idx+1 < len(offs) else min(len(data), off + 4_000_000)
        cls, _ = rd_short(data, off+4)
        if re.match(r'^T[A-Za-z]\w*$', cls):
            index.setdefault(cls, []).append((off, hi))
    fo.write('unique classes = %d\n' % len(index))
    for t in TARGETS:
        if t not in index:
            fo.write('\n### %s NOT FOUND\n' % t); continue
        off, hi = index[t][0]
        fo.write('\n\n########## %s  off=0x%x size=%d ##########\n' % (t, off, hi-off))
        # 头部分：找 ClassName / Name
        p = off + 4
        cls, p = rd_short(data, p)
        nm, p = rd_short(data, p)
        fo.write('ClassName=%r Name=%r  (props start @0x%x)\n' % (cls, nm, p))
        fo.write('--- raw hex from props start ---\n')
        fo.write(hexdump(data, 0, p, 640))
        fo.write('\n--- ascii strings (len<=20 短串, 属性名/类名候选) in region ---\n')
        # 提取区域内所有短串
        q = off + 4
        cnt = 0
        while q < hi and cnt < 200:
            if 1 <= data[q] <= 30:
                L = data[q]
                s = data[q+1:q+1+L]
                if all(32 <= c < 127 for c in s) and L >= 3:
                    fo.write('  @0x%06x  %r\n' % (q, s.decode('latin-1')))
                    cnt += 1
                    q += 1 + L
                    continue
            q += 1
    open(OUT, 'w', encoding='utf-8').write(fo.getvalue())
    print('done ->', OUT)

if __name__ == '__main__':
    main()

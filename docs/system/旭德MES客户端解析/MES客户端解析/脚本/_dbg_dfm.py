# -*- coding: utf-8 -*-
"""_dbg_dfm.py -- 调试：定位 DFM 解析在哪一行属性后错位，打印上下文十六进制。"""
import struct, re, sys

EXE = r"E:\MES\XDAPP.exe"
TARGETS = ["Tfrmclcgsj", "TfrmAbout", "TfrmChooseCompany", "Tfrmclckd", "Tfrmbmclxh"]

def rd_str(b, p):
    n = b[p]; p += 1
    if n == 0xFF:
        n = struct.unpack_from('<i', b, p)[0]; p += 4
    s = b[p:p+n].decode('latin-1', 'replace'); p += n
    return s, p

def hexdump(b, base, printfrom, n=96):
    out=[]
    for i in range(printfrom, min(len(b), printfrom+n), 16):
        c=b[i:i+16]
        out.append('    %06x  %-47s  %s' % (base+i, ' '.join('%02x'%x for x in c),
                   ''.join(chr(x) if 32<=x<127 else '.' for x in c)))
    return '\n'.join(out)

LOG=[]
def walk(data, p, hi, path):
    cls,p = rd_str(data,p); name,p = rd_str(data,p)
    path2 = path + '/' + name
    # props
    while p < hi:
        if data[p]==0: p+=1; break
        pn,p = rd_str(data,p)
        tb_pos = p
        t = data[p]; p += 1
        try:
            p = skip(data,p,t,hi)
        except Exception as e:
            LOG.append('FAIL at %s prop=%r type=0x%02x(%d) @0x%x : %s' % (path2,pn,t,t,tb_pos,e))
            LOG.append('--- ctx ---'); LOG.append(hexdump(data,0,tb_pos-48,120))
            return p, False
        if pn in ('Caption','Text','Font.Name','FieldName','CommandText','Name'):
            LOG.append('   ok %s.%s type=%d' % (path2,pn,t))
    # children
    while p < hi:
        if data[p]==0: p+=1; break
        p,ok = walk(data,p,hi,path2)
        if not ok: return p, False
    return p, True

def skip(b,p,t,hi):
    if t==0: return p
    if t==1:
        while p<hi and b[p]!=0:
            tt=b[p]; p+=1; p=skip(b,p,tt,hi)
        return p+1
    if t==2: return p+1
    if t==3: return p+2
    if t==4: return p+4
    if t==5: return p+10
    if t==6: n=b[p]; return p+1+n
    if t==7: n=b[p]; return p+1+n
    if t==8: return p
    if t==9: return p
    if t==10: n=struct.unpack_from('<i',b,p)[0]; return p+4+n
    if t==11:
        while p<hi and b[p]!=0:
            n=b[p]; p+=1+n
        return p+1
    if t==12: n=struct.unpack_from('<i',b,p)[0]; return p+4+n
    if t==13: return p
    if t==14:
        while p<hi and b[p]!=0:
            p,ok=walk(b,p,hi,'[]')
            if not ok: raise ValueError('coll')
        return p+1
    if t==15: return p+4
    if t==16: return p+8
    if t==17: return p+8
    if t==18: n=struct.unpack_from('<i',b,p)[0]; return p+4+2*n
    if t==19: n=struct.unpack_from('<i',b,p)[0]; return p+8  # int64?
    raise ValueError('bad type %d'%t)

def main():
    data=open(EXE,'rb').read()
    offs=[]; i=data.find(b'TPF0')
    while i!=-1: offs.append(i); i=data.find(b'TPF0',i+1)
    idx={}
    for k,off in enumerate(offs):
        hi=offs[k+1] if k+1<len(offs) else len(data)
        cls,_=rd_str(data,off+4); idx.setdefault(cls,(off,hi))
    for t in TARGETS:
        LOG.clear()
        if t not in idx: print('### %s not found'%t); continue
        off,hi=idx[t]
        print('\n########## %s ##########' % t)
        p,ok=walk(data,off+4,hi,'')
        print('result ok=%s end=0x%x hi=0x%x'%(ok,p,hi))
        print('\n'.join(LOG[-40:]))

main()

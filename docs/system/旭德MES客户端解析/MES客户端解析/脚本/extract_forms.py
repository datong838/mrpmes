# -*- coding: utf-8 -*-
"""
extract_forms.py -- 从 XDAPP.exe 的 DFM 资源中稳健提取每个窗体的
  标题Caption / 全部UI文案 / 网格列(FieldName) / DataSource / Hint / 下拉项
方法：定位 TPF0 块 -> 在块字节范围内做「属性名+值」配对扫描（容忍二进制图片块）
纯本地只读，不连库、不写 E:\\MES。
"""
import os, re, json, csv

EXE = r"E:\MES\XDAPP.exe"
OUT = r"D:\MES\MES客户端解析\窗体解析"
os.makedirs(OUT, exist_ok=True)

STR_T = (0x12, 0x06, 0x18)      # 字符串值类型（本程序主要 0x12=UTF16LE，前缀 Int32 字符数）


def r_nm(buf, p):
    n = buf[p]; p += 1
    if n == 0xFF:
        n = int.from_bytes(buf[p:p + 4], 'little', signed=True); p += 4
    if n <= 0:
        return "", p
    return buf[p:p + n].decode('latin-1', 'replace'), p + n


def prop_before(buf, i, lo):
    """属性名紧邻在值前：[len][ascii]，返回名字或 None"""
    for L in range(1, 24):
        st = i - L - 1
        if st < lo:
            break
        if buf[st] == L:
            nm = buf[st + 1:i]
            if all(32 <= c < 127 or c in (0x5b, 0x5d, 0x2e) for c in nm):
                return nm.decode('ascii')
    return None


def scan_range(buf, lo, hi):
    """返回 [(prop, value)]，按出现顺序"""
    out = []
    i = lo
    while i < hi - 6:
        if buf[i] == 0x12:
            n = int.from_bytes(buf[i + 1:i + 5], 'little', signed=True)
            if 0 < n < 3000 and i + 5 + 2 * n <= hi:
                raw = buf[i + 5:i + 5 + 2 * n]
                try:
                    s = raw.decode('utf-16le')
                except Exception:
                    i += 1; continue
                if s and all(c == '\ufffd' or c.isprintable() or c in '\r\n\t' for c in s):
                    if '\ufffd' not in s:
                        pn = prop_before(buf, i, lo)
                        out.append((pn or '', s))
                        i += 5 + 2 * n
                        continue
            i += 1
        elif buf[i] == 0x06:                      # VaString(byte len)
            ln = buf[i + 1]
            if 0 < ln < 255 and i + 2 + ln <= hi:
                raw = buf[i + 2:i + 2 + ln]
                try:
                    s = raw.decode('gbk')
                    if s and all(c.isprintable() for c in s):
                        pn = prop_before(buf, i, lo)
                        out.append((pn or '', s))
                        i += 2 + ln
                        continue
                except Exception:
                    pass
            i += 1
        else:
            i += 1
    return out


def main():
    data = open(EXE, 'rb').read()
    offs = []
    i = data.find(b'TPF0')
    while i != -1:
        offs.append(i)
        i = data.find(b'TPF0', i + 1)

    forms = []
    for idx, off in enumerate(offs):
        hi = offs[idx + 1] if idx + 1 < len(offs) else min(len(data), off + 4_000_000)
        cls, _ = r_nm(data, off + 4)
        if not re.match(r'^T[A-Za-z]\w*$', cls):
            continue
        nm, _ = r_nm(data, off + 4 + 1 + len(cls))
        pairs = scan_range(data, off + 4, hi)

        cap = ""
        for k, v in pairs[:6]:
            if k == 'Caption' and v.strip():
                cap = v.strip(); break
        if not cap:
            for k, v in pairs:
                if k == 'Caption' and v.strip():
                    cap = v.strip(); break

        texts, fields, hints, dsrc, procs, tcols = [], [], [], [], [], []
        for k, v in pairs:
            v = v.strip()
            if not v:
                continue
            if k == 'FieldName':
                fields.append(v)
            elif k == 'Hint':
                hints.append(v)
            elif k == 'DataSource':
                dsrc.append(v)
            elif k == 'ProcedureName':
                procs.append(v)
            elif k in ('Caption', 'Text', 'Title.Caption'):
                if v != cap:
                    if k == 'Title.Caption':
                        tcols.append(v)
                    else:
                        texts.append(v)
        # 去重保序
        def dedup(x):
            s = set(); r = []
            for i in x:
                if i not in s:
                    s.add(i); r.append(i)
            return r
        texts, fields, hints, tcols = dedup(texts), dedup(fields), dedup(hints), dedup(tcols)

        forms.append({
            "form_class": cls, "instance": nm, "caption": cap,
            "n_texts": len(texts), "n_fields": len(fields),
            "has_grid": 1 if fields else 0,
            "texts": " | ".join(texts[:500]),
            "fields": ";".join(fields),
            "grid_cols": " | ".join(tcols[:80]),
            "hints": " | ".join(hints[:40]),
            "datasources": ";".join(dsrc[:10]),
            "procs": ";".join(procs[:10]),
        })

    forms.sort(key=lambda r: r["form_class"].lower())
    with open(os.path.join(OUT, "form_inventory.csv"), "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(forms[0].keys())); w.writeheader(); w.writerows(forms)
    with open(os.path.join(OUT, "form_detail.json"), "w", encoding="utf-8") as f:
        json.dump({r["form_class"]: r for r in forms}, f, ensure_ascii=False, indent=1)

    allfields = set()
    for r in forms:
        allfields.update(x for x in r["fields"].split(";") if x)
    with open(os.path.join(OUT, "_summary.txt"), "w", encoding="utf-8") as f:
        f.write("extract_forms  READ ONLY local\n")
        f.write("forms=%d\nwith_caption=%d\nwith_texts=%d\nwith_fields=%d\nwith_grid=%d\n"
                % (len(forms), sum(1 for r in forms if r["caption"]),
                   sum(1 for r in forms if r["n_texts"]), sum(1 for r in forms if r["n_fields"]),
                   sum(1 for r in forms if r["has_grid"])))
        f.write("distinct field names = %d\n" % len(allfields))
        f.write("procs bound in DFM = %d\n" % sum(1 for r in forms if r["procs"]))
    print("forms=%d caption=%d fields=%d distinctFields=%d"
          % (len(forms), sum(1 for r in forms if r["caption"]),
             sum(1 for r in forms if r["n_fields"]), len(allfields)))
    print("done ->", OUT)


if __name__ == "__main__":
    main()

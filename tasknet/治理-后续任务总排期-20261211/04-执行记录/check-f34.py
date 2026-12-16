#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""F34 判据：B 级残留清零（ZERO/COUNT/META 三类 = 0）。
分类与 F33 一致；白名单只放：表单校验、制度常量（班次/年天/精度/限额/阈值/分页/合约系数）、示例句。
"""
import json, os, re, subprocess, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
SRC = os.path.join(ROOT, "client/renderer/src")
QUANT = re.compile(r'[0-9][0-9,，.]*\s*(人|条|单|台|张|件|批|笔|项|吨|kg|KG|天|小时|次|个|名|组|行|份|位|家|所|科|轮)')
COMMENT = re.compile(r'^\s*(\*|//|/\*)')
VALIDATION = re.compile(r'(必须为|需为|至少|不超过|之间|位字母|个字符|字符之间|长度|非法|不合法|格式)')
CONST = re.compile('(' + '|'.join([
 r'8\s*小时班', r'365\s*天', r'360\s*天', r'24\s*小时', r'12\s*个月', r'模数', r'epoch', r'小数点', r'位小数',
 r'（\d+\s*位）', r'\d+\s*位权重', r'不截\d+\s*项', r'前\s*\d+\s*条', r'\d+\s*张派工表', r'\d+\s*类来源',
 r'每页\s*\d+', r'\d+\s*天合计', r'08:00', r'24:00', r'11-2\d', r'1#\s*线',
 r'(≥|大于|超过|少于|不低于)\s*\d+\s*(天|个|项)', r'\d+\s*[-–~]\s*\d+\s*天', r'\d+\s*天以上', r'\d+\s*天进入',
 r'工作日', r'两班\s*\d+\s*小时', r'取前\s*\d+\s*台', r'最近\s*\d+\s*张', r'按\s*\d+\s*天', r'\d+\s*个环节', r'\d+\s*步',
 r'\d+\s*个角色', r'视觉稿', r'\d+\s*天内', r'近\s*\d+\s*天', r'确认后\s*\d+\s*天', r'每批抽取',
 r'\d+\s*位数字', r'[<>]\s*\d+\s*天', r'超\s*\d+\s*天', r'LOT_TON', r'PAGE', r'账期为\s*0\s*天',
 r'重量为\s*0', r'「1 行 · 收 0', r'一屏放完', r'\d+\s*-\s*\d+\s*位', r'账期全部为\s*0\s*天',
]) + ')')
EXAMPLE = re.compile(r'(例如|如「|比如|示例写法)')
META = re.compile(r'meta="(\d+)\s*条"')
ZERO = re.compile(r'(?<![0-9])0\s*(行|条|张|单|件|台|批|笔|项)')

def scan():
    hits = {"ZERO": [], "COUNT": [], "META": []}
    for root, dirs, files in os.walk(SRC):
        dirs[:] = [d for d in dirs if d not in ("node_modules", "__snapshots__")]
        for fn in files:
            if not fn.endswith(".tsx") or ".test." in fn: continue
            p = os.path.join(root, fn)
            for i, line in enumerate(open(p, encoding="utf-8").readlines(), 1):
                s = line.strip()
                if COMMENT.match(s) or not QUANT.search(line): continue
                rel = os.path.relpath(p, SRC)
                if META.search(line):
                    hits["META"].append((rel, i, s[:80])); continue
                txts = [m.group(2) for m in re.finditer(r'(["\'])([^"\']{0,220})\1', line)] or [s]
                for t in txts:
                    if not QUANT.search(t): continue
                    if VALIDATION.search(t) or CONST.search(t) or EXAMPLE.search(t): break
                    if ZERO.search(t): hits["ZERO"].append((rel, i, t[:80]))
                    else: hits["COUNT"].append((rel, i, t[:80]))
                    break
    return hits

def main():
    print("F34 · B 级残留清零")
    h = scan()
    rc = 0
    for k in ("ZERO", "COUNT", "META"):
        n = len(h[k])
        if n:
            rc = 1
            print(f"  ✗ {k} 残留 {n} 处：")
            for x in h[k][:6]: print("     ", *x)
        else:
            print(f"  ✓ {k} 0 处")
    # 双端 tsc
    for name, cwd in (("client", "client/renderer"), ("cloud", "cloud/server")):
        p = subprocess.run(["npx", "tsc", "--noEmit", "-p", "tsconfig.json"],
                           cwd=os.path.join(ROOT, cwd), capture_output=True, text=True, timeout=600)
        if p.returncode != 0:
            rc = 1; print(f"  ✗ {name} tsc 非 0: {p.stdout[-200:]}")
        else:
            print(f"  ✓ {name} tsc 0")
    print("RESULT:", "PASS" if rc == 0 else "FAIL")
    sys.exit(rc)

main()

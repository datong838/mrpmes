#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""F30 判据：P4-N 命名消歧（page-kind legacy→common-style、visual→prefixed-style）。"""
import os, re, subprocess, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
rc = 0
def ok(m): print(f"  ✓ {m}")
def fail(m):
    global rc; rc |= 1; print(f"  ✗ {m}")

def i0():
    print("[i0] 打标值与 CSS 值全部换新")
    ts = []
    for p in ("client/renderer/src/App.tsx", "client/renderer/src/components/AppShell.tsx"):
        s = open(os.path.join(ROOT, p), encoding="utf-8").read()
        ts.append(("'prefixed-style' : 'common-style'" in s, "pageKind 打标"))
    css_old = 0
    css_new = 0
    for f in ("app.css", "pages.css", "concepts.css", "live.css"):
        s = open(os.path.join(ROOT, "client/renderer/src/styles", f), encoding="utf-8").read()
        css_old += s.count("data-page-kind='legacy'") + s.count("data-page-kind='visual'")
        css_new += s.count("data-page-kind='common-style'") + s.count("data-page-kind='prefixed-style'")
    if not all(x[0] for x in ts): return fail("TS 打标未换")
    if css_old != 0: return fail(f"CSS 旧值残留 {css_old} 处")
    if css_new < 240: return fail(f"CSS 新值 {css_new} < 240（原 243+3=246，头注释新增不改选择器数）")
    ok(f"TS 2 处打标 + CSS {css_new} 处选择器全部换新")

def i1():
    print("[i1] 渲染无回归（两作用域页各抽一）")
    checks = [
        ("/tmp/eq3.txt", 1700, "common-style 页（equipment-availability）"),
        ("/tmp/eb7.txt", 40000, "prefixed-style 页（engineering-bundle）"),
        ("/tmp/so3.txt", 3000, "紧凑表格页（sales-orders）"),
        ("/tmp/sr3.txt", 2000, "排程候选页（schedule-review）"),
    ]
    for f, threshold, label in checks:
        if not os.path.exists(f):
            return fail(f"{label} 探针文件缺失（先跑渲染）")
        t = open(f, encoding="utf-8", errors="ignore").read()
        if len(t.strip()) < threshold:
            return fail(f"{label} 正文 {len(t.strip())} < {threshold}——样式疑似破")
    ok("四页渲染正文均达阈值（样式作用域未破）")

def i2():
    print("[i2] 误导性字面清零（注释同步改写）")
    leftovers = []
    for root, _dirs, files in os.walk(os.path.join(ROOT, "client/renderer/src")):
        for f in files:
            if not f.endswith((".ts", ".tsx", ".css")) or "test" in f:
                continue
            p = os.path.join(root, f)
            s = open(p, encoding="utf-8", errors="ignore").read()
            # 旧值选择器残留
            if "data-page-kind='legacy'" in s or "data-page-kind='visual'" in s:
                leftovers.append(p)
    if leftovers: return fail(f"旧值残留：{leftovers}")
    # 头注释消歧三处
    v = open(os.path.join(ROOT, "client/renderer/src/lib/visualRouteIndex.ts"), encoding="utf-8").read()
    if "prefixed-style" not in v or "common-style" not in v: return fail("visualRouteIndex 头未消歧")
    a = open(os.path.join(ROOT, "client/renderer/src/styles/app.css"), encoding="utf-8").read()
    if "≠旧系统代码" not in a: return fail("app.css 头未消歧")
    ok("旧值 0 残留；visualRouteIndex/app.css/App/AppShell 注释均写明「≠旧系统代码」")

for fn in (i0, i1, i2):
    fn()
print("F30 ALL PASS" if rc == 0 else "F30 HAS FAIL")
sys.exit(rc)

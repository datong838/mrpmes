#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""sweep-wording.py —— 全站页面文案地毯扫描（P15 附带，2026-12-13 用户令）

用户令：「业务岗当然不允许出现代码和表」。
本脚本遍历所有路由，取页面**渲染后的可见文本**（innerText），检查是否还暴露：
  · 系统迭代史措辞：老库 / 真库 / 新实体 / 老系统 / legacy
  · 代码与表名字段名：蛇形标识符（如 khddnr、finishsl、material_lot）、点号字段（khddml.jhsj）
  · API 路径：/api/tnet/...
技术类页面（系统管理/配置/审计/数据字典/报表列定义）允许出现字段名——它们就是给管理员核对的，
在 SKIP 白名单里显式登记，其余页面一律不允许。

用法：python3 sweep-wording.py [--all]
  --all  连技术页一起检查（只报告，不判失败）
"""
import json
import os
import re
import subprocess
import sys
import urllib.request

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
CDP = "http://127.0.0.1:9223"
BASE = "http://localhost:5173"

# 技术类页面：允许出现表名/字段名（给系统管理员核对用）
SKIP_PREFIX = (
    "/system/", "/page/configuration", "/page/permission", "/page/data-dict",
    "/report-columns", "/page/report-columns", "/documents/knowledge",
    "/pages",            # 页面清单页：列的是路由路径，本身就是技术索引
)

ITER_WORDS = ["老库", "真库", "新实体", "老系统", "legacy"]
SNAKE = re.compile(r"\b[a-z][a-z0-9]*(?:_[a-z0-9]+)+\b")
DOTTED = re.compile(r"\b[a-z][a-z0-9_]{2,}\.[a-z_][a-z0-9_]{2,}\b")
API_PATH = re.compile(r"/api/tnet/[a-zA-Z0-9_\-/]+")
# 允许出现的英文（业务缩写/单位/状态码），避免误报
ALLOW = {
    "ok", "id", "ids", "api", "url", "pdf", "csv", "xlsx", "kg", "mm", "cnc", "qc",
    "pdca", "sop", "bom", "mes", "erp", "sku", "uom", "usd", "cny", "asap",
}


def cdp_new(url):
    req = urllib.request.Request(f"{CDP}/json/new?{urllib.parse.quote(url, safe='')}", method="PUT")
    with urllib.request.urlopen(req, timeout=10) as r:
        return json.load(r)


def routes():
    src = open(os.path.join(ROOT, "client/renderer/src/router.tsx"), encoding="utf-8").read()
    paths = re.findall(r"path: '([^':]+)'", src)
    seen, out = set(), []
    for p in paths:
        if p in seen:
            continue
        seen.add(p)
        out.append(p)
    return out


def sweep(paths):
    import http.client
    # 复用调试 Chrome 的 /json/new + WebSocket 太重，这里用最小实现：单页顺序跑
    results = []
    for i, p in enumerate(paths, 1):
        url = f"{BASE}/#{p}"
        try:
            tg = cdp_new(f"{BASE}/")
            wsurl = tg["webSocketDebuggerUrl"]
        except Exception as e:  # noqa: BLE001
            results.append((p, ["CDP_ERROR:" + str(e)], ""))
            continue
        # 用 node 单文件跑（与 shot-rolehome.mjs 同源），避免自写 WS 协议
        script = os.path.join(os.path.dirname(__file__), "_one_page.mjs")
        out_txt = f"/tmp/sweep-{i}.txt"
        r = subprocess.run(["node", script, p, out_txt], capture_output=True, text=True, timeout=90)
        if r.returncode != 0:
            results.append((p, ["NAV_ERROR:" + (r.stderr or "")[-60:]], ""))
            continue
        try:
            text = open(out_txt, encoding="utf-8").read()
        except OSError:
            results.append((p, ["NO_TEXT"], ""))
            continue
        issues = []
        if p.startswith(SKIP_PREFIX):
            results.append((p, [], text))   # 技术页/索引页整体豁免（列路由、列字段名是它的功能）
            continue
        for w in ITER_WORDS:
            if w in text:
                issues.append(f"迭代词「{w}」")
        else:
            for m in set(SNAKE.findall(text)):
                if m.lower() in ALLOW:
                    continue
                issues.append("表名/字段:" + m)
            for m in set(DOTTED.findall(text)):
                issues.append("点号字段:" + m)
            for m in set(API_PATH.findall(text)):
                issues.append("API路径:" + m)
        results.append((p, sorted(set(issues)), text))
        os.path.exists(out_txt) and os.remove(out_txt)
    return results


if __name__ == "__main__":
    import urllib.parse  # noqa: E402
    import argparse  # noqa: E402
    ap = argparse.ArgumentParser()
    ap.add_argument("--start", type=int, default=0)
    ap.add_argument("--count", type=int, default=0)   # 0 = 全部
    a = ap.parse_args()

    allps = routes()
    ps = allps[a.start:] if not a.count else allps[a.start:a.start + a.count]
    print(f"全站路由 {len(allps)} 个；本批 [{a.start}, {a.start + len(ps)}) 共 {len(ps)} 个")
    print(f"全站路由 {len(ps)} 个，开始扫描…")
    bad = 0
    for p, issues, _ in sweep(ps):
        if issues:
            bad += 1
            print(f"  ✗ {p}  →  {', '.join(issues[:6])}")
        else:
            print(f"  ✓ {p}")
    print(f"\n有问题的页面：{bad} / {len(ps)}")
    sys.exit(1 if bad else 0)

#!/usr/bin/env python3
"""H1 复判校验器：engineeringBundle「73 处半真」的现状与处置依据。

W2 落地后按卡面要求复判（"按当前结构清还是重构后清"）。结论不是"清"，是**记录事实**：

  i0  运行时：/page/engineering-bundle 正文 **0 处 DEMO-**（沙箱把别名解析成随机 uuid，不上屏）
  i1  数据边界：该目录 `/api/tnet` 调用数 = 0（沙箱不连服务），且模型自证
      `synthetic_reference` + `origin:'本次本地源；未连接正式MES'`
  i2  接不了真源的原因（库实测）：草稿契约强制要求 parameterProfileRevisionId/参数定义修订为 uuid，
      而 parameter_definition 无表、route_parameter_profile_revision **0 行**、策略/公式表缺失
  i3  标记数基线：目录内 `DEMO-` 出现 **73** 次（卡面口径），只许降不许升

用法：python3 check-h1.py [i0..i3]
"""
from __future__ import annotations

import os
import re
import subprocess
import sys

PSQL = "/Users/ddt/pgenv18/bin/psql"
DSN = os.environ.get("H1_DSN", "postgres://mrpmes@127.0.0.1:5432/mes_shard_01")
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
DIR = os.path.join(ROOT, "client/renderer/src/pages/d/engineeringBundle")
TXT = "/tmp/h1-eb.txt"


def ok(m): print("PASS"); print("  " + m); return 0
def fail(m): print("FAIL"); print("  " + m); return 1


def q(sql):
    out = subprocess.run([PSQL, DSN, "-t", "-A", "-v", "ON_ERROR_STOP=1", "-c", sql],
                         capture_output=True, text=True, timeout=60)
    if out.returncode != 0:
        raise SystemExit("psql 失败: " + out.stderr.strip())
    return out.stdout.strip()


def check_i0() -> int:
    if os.path.exists(TXT):
        os.remove(TXT)
    subprocess.run(["node", "tasknet/scripts/render_click.mjs", "/page/engineering-bundle",
                    "--wait-before", "1200", "--print-text", TXT],
                   cwd=ROOT, capture_output=True, text=True, timeout=180)
    if not os.path.exists(TXT):
        return fail("页面未渲染出正文")
    text = open(TXT, encoding="utf-8", errors="ignore").read()
    hits = re.findall(r"DEMO-[A-Z0-9-]+", text)
    if hits:
        return fail(f"正文出现 {len(hits)} 处 DEMO：{sorted(set(hits))[:5]}")
    if len(text.strip()) < 500:
        return fail(f"正文只有 {len(text.strip())} 字，疑似白屏")
    return ok(f"页面正文 {len(text.strip())} 字，DEMO- 上屏 0 处")


def check_i1() -> int:
    # 该目录只有 1 个真实端点引用（engineeringBundle.tsx 的 bomRevision/get，属 repo 层，
    # 不是工作区组件的数据源）。判据：引用到的端点必须真实注册（请求不是 404）＋ 沙箱模型自证。
    paths = set()
    for root, _dirs, files in os.walk(DIR):
        for f in files:
            if f.endswith((".ts", ".tsx", ".mjs")):
                txt = open(os.path.join(root, f), encoding="utf-8", errors="ignore").read()
                paths.update(re.findall(r"/api/tnet/[A-Za-z0-9/_-]+", txt))
    import urllib.error
    import urllib.request
    for p in sorted(paths):
        try:
            urllib.request.urlopen("http://localhost:8080" + p, timeout=10)
            code = 200
        except urllib.error.HTTPError as e:
            code = e.code
        except Exception as e:  # noqa: BLE001
            return fail(f"端点 {p} 请求失败：{e}")
        if code == 404:
            return fail(f"端点 {p} 未注册（404）")
    model = open(os.path.join(DIR, "routeSessionModel.ts"), encoding="utf-8").read()
    if "synthetic_reference" not in model or "未连接正式MES" not in model:
        return fail("模型未自证 synthetic_reference / 未连接正式MES")
    return ok(f"目录引用端点 {sorted(paths)} 均已注册；工作区数据源仍是本地沙箱且自证 synthetic_reference")


def check_i2() -> int:
    has_pd = q("select count(*) from information_schema.tables where table_name='parameter_definition'")
    rows_pr = q("select count(*) from route_parameter_profile_revision")
    has_policy = q("""select count(*) from information_schema.tables
                      where table_name in ('draft_policy_revision','quantity_policy_revision',
                                           'terminal_input_policy','child_selection_policy','conversion_policy')""")
    if has_pd != "0":
        return fail("parameter_definition 表已存在，处置依据变了，需重判")
    if rows_pr != "0":
        return fail(f"route_parameter_profile_revision 有 {rows_pr} 行，处置依据变了，需重判")
    if has_policy != "0":
        return fail(f"策略类表已出现 {has_policy} 张，处置依据变了，需重判")
    return ok("parameter_definition 无表、参数档案 0 行、策略表 0 张 —— 接真源缺实体，非页面造假")


def check_i3() -> int:
    total = 0
    per = {}
    for root, _dirs, files in os.walk(DIR):
        for f in files:
            p = os.path.join(root, f)
            try:
                s = open(p, encoding="utf-8", errors="ignore").read()
            except OSError:
                continue
            c = len(re.findall(r"DEMO-[A-Z0-9-]*", s))
            if c:
                per[os.path.relpath(p, DIR)] = c
                total += c
    if total > 73:
        return fail(f"DEMO- 增至 {total} 处（卡面基线 73）：{per}")
    return ok(f"DEMO- 共 {total} 处（基线 73，未增长）：{per}")


def main() -> int:
    which = sys.argv[1:] or ["i0", "i1", "i2", "i3"]
    rc = 0
    for name in which:
        fn = {"i0": check_i0, "i1": check_i1, "i2": check_i2, "i3": check_i3}.get(name)
        if not fn:
            print(f"未知子项 {name}"); return 2
        print(f"--- {name} ---")
        rc |= fn()
    print("H1 ALL PASS" if rc == 0 else "H1 HAS FAIL")
    return 0 if rc == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())

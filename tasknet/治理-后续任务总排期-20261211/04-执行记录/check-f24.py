#!/usr/bin/env python3
"""F24 校验器：工程路线编制接真实 route_revision/route_step。

判据（每条对应一个真实缺口，不是形式主义）：
  i0  端点：page/engineering-route-source 返回 operation_type ≥80 条（带真名）、路线 >0 条、
      且指定路线带 step_no 连续的工序链
  i1  页面：/page/engineering-bundle 正文出现**真实路线码**（型号#模号）与真实工序名，
      且 DEMO- 上屏 0 处（此前是 DEMO-OP-EXTRUSION/AGING 撑起来的假工序链）
  i2  脏值：route_step.parameters 全部是 jsonb object（原 16,421 行是标量 0/1 的脏值）
  i3  字典：演练库 operation_type 的 name 不再等于 code（曾 87/87 全是 code，名称在迁移里丢了）
  i4  参数实体：engineering_parameter_definition / route_parameter_profile_revision 如实 0 行
      （不许为"能保存草稿"而伪造定义）

用法：python3 check-f24.py [i0..i4]；DSN 默认正式库，可用 F24_DSN 覆盖
"""
from __future__ import annotations

import json
import os
import re
import subprocess
import sys
import urllib.request

PSQL = "/Users/ddt/pgenv18/bin/psql"
DSN = os.environ.get("F24_DSN", "postgres://mrpmes@127.0.0.1:5432/mes_shard_01")
API = "http://localhost:8080/api/tnet/page/engineering-route-source"
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
TXT = "/tmp/f24-eb.txt"


def ok(m): print("PASS"); print("  " + m); return 0
def fail(m): print("FAIL"); print("  " + m); return 1


def q(sql):
    out = subprocess.run([PSQL, DSN, "-t", "-A", "-v", "ON_ERROR_STOP=1", "-c", sql],
                         capture_output=True, text=True, timeout=90)
    if out.returncode != 0:
        raise SystemExit("psql 失败: " + out.stderr.strip())
    return out.stdout.strip()


def check_i0() -> int:
    d = json.loads(urllib.request.urlopen(API + "?code=XD-01-0067%23normalPmno", timeout=30).read())
    ops, routes, route = d["operationTypes"], d["routes"], d["route"]
    if len(ops) < 80:
        return fail(f"工序类型只有 {len(ops)} 条（应 ≥80）")
    named = [o for o in ops if o["name"] and o["name"] != o["code"]]
    if len(named) < 80:
        return fail(f"工序类型里带真名的只有 {len(named)} 条")
    if not routes:
        return fail("路线列表为空")
    if not route or not route["steps"]:
        return fail("指定路线没有工序链")
    no = [s["stepNo"] for s in route["steps"]]
    if no != list(range(1, len(no) + 1)):
        return fail(f"工序序号不是 1..N：{no[:5]}…")
    return ok(f"端点：工序类型 {len(ops)} 条（真名 {len(named)}）、路线 {len(routes)} 条、"
              f"{route['code']} 有 {len(no)} 道工序且序号连续")


def check_i1() -> int:
    if os.path.exists(TXT):
        os.remove(TXT)
    subprocess.run(["node", "tasknet/scripts/render_click.mjs", "/page/engineering-bundle",
                    "--wait-before", "2500", "--print-text", TXT],
                   cwd=ROOT, capture_output=True, text=True, timeout=240)
    if not os.path.exists(TXT):
        return fail("页面未渲染出正文")
    text = open(TXT, encoding="utf-8", errors="ignore").read()
    demo = re.findall(r"DEMO-[A-Z0-9-]+", text)
    if demo:
        return fail(f"正文仍有 {len(demo)} 处 DEMO：{sorted(set(demo))[:5]}")
    code = re.search(r"XD-\d{2}-\d{4}#[A-Za-z0-9]+", text)
    if not code:
        return fail("正文没有出现真实路线码（型号#模号）")
    names = [n for n in ("铝挤", "时效", "精切", "切边", "打磨") if n in text]
    if not names:
        return fail("正文没有真实工序名")
    return ok(f"正文 {len(text.strip())} 字：路线 {code.group(0)}、工序名 {names}、DEMO 0 处")


def check_i2() -> int:
    bad = q("select count(*) from route_step where jsonb_typeof(parameters) <> 'object'")
    if bad != "0":
        return fail(f"route_step.parameters 仍有 {bad} 行不是 jsonb object")
    return ok("route_step.parameters 全部是 jsonb object（原 16,421 行标量脏值已清）")


def check_i3() -> int:
    rows = q("""select count(*) filter (where name = code)::text || '/' || count(*)::text
                  from operation_type""")
    eq, total = rows.split("/")
    if int(eq) > 2:
        return fail(f"operation_type 里 name=code 的仍有 {eq}/{total}（名称没同步）")
    return ok(f"operation_type 名称已同步：name=code 仅 {eq}/{total}")


def check_i4() -> int:
    a = q("select count(*) from engineering_parameter_definition")
    b = q("select count(*) from route_parameter_profile_revision")
    if a != "0" or b != "0":
        return fail(f"参数实体出现数据（definition={a} profile={b}），需确认不是伪造")
    return ok("参数实体如实 0 行（未为『能保存草稿』伪造定义）")


def main() -> int:
    which = sys.argv[1:] or ["i0", "i1", "i2", "i3", "i4"]
    rc = 0
    for name in which:
        fn = {"i0": check_i0, "i1": check_i1, "i2": check_i2,
              "i3": check_i3, "i4": check_i4}.get(name)
        if not fn:
            print(f"未知子项 {name}"); return 2
        print(f"--- {name} ---")
        rc |= fn()
    print("F24 ALL PASS" if rc == 0 else "F24 HAS FAIL")
    return 0 if rc == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())

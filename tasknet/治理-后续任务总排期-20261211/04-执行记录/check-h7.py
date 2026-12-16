#!/usr/bin/env python3
"""H7 校验器：employee.name 明文凭据清理（备份 → 事务 UPDATE → diff 复核）。

用法：python3 check-h7.py <i0|i1|i2|i3>

  i0  取证：演练库备份表 employee_bak_h7 4,030 行、含凭据行 1；现行 employee 含凭据行 0。
      **判据只输出行数/哈希/布尔，不输出明文凭据。**
  i1  复核：employee 与备份逐行 to_jsonb 差异恰 1 行；该行 code=161004006、
      name=code，department_id 等其它列与备份一致；总行数不变。
  i2  端点读回：GET page/employee-roster?q=161004006 返回该行，name 无凭据字样。
  i3  正式库 mes_shard_01 同步：需用户明确确认后执行，未确认时**如实 FAIL**（不许判绿）。
"""
from __future__ import annotations

import json
import subprocess
import sys
import urllib.request

PSQL = "/Users/ddt/pgenv18/bin/psql"
DRILL = "postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe"
PROD = "postgres://mrpmes@127.0.0.1:5432/mes_shard_01"
API = "http://localhost:8080/api/tnet/page/employee-roster?q=161004006&limit=10"
CRED = r"name ~* '(密码|卡号|passwd|password|pwd)'"
CONFIRM = "/Users/ddt/work/projects/aiagent/mrpmes/tasknet/治理-后续任务总排期-20261211/04-执行记录/H7-正式库同步确认.md"


def ok(m: str) -> int:
    print("PASS")
    print("  " + m)
    return 0


def fail(m: str) -> int:
    print("FAIL")
    print("  " + m)
    return 1


def q(dsn: str, sql: str) -> list[str]:
    out = subprocess.run([PSQL, dsn, "-t", "-A", "-F", "\x1f", "-v", "ON_ERROR_STOP=1", "-c", sql],
                         capture_output=True, text=True, timeout=120)
    if out.returncode != 0:
        raise SystemExit("psql 失败: " + out.stderr.strip())
    return [c.strip() for c in out.stdout.strip().split("\x1f")]


# ---------------------------------------------------------------- i0
def check_i0() -> int:
    bk, cur, dirty_bk = q(DRILL, f"""
      select (select count(*) from employee_bak_h7),
             (select count(*) from employee),
             (select count(*) from employee_bak_h7 where {CRED})""")
    if int(bk) != 4030 or int(cur) != 4030:
        return fail(f"备份/现行行数 {bk}/{cur}，应为 4030/4030")
    if int(dirty_bk) != 1:
        return fail(f"备份表里含凭据行 {dirty_bk}，应为 1（唯一脏行）")
    dirty_now = int(q(DRILL, f"select count(*) from employee where {CRED}")[0])
    if dirty_now != 0:
        return fail(f"演练库 employee 仍有 {dirty_now} 行含凭据")
    return ok("演练库：备份 4030 行含唯一脏行；现行表含凭据行 0（判据不输出明文）")


# ---------------------------------------------------------------- i1
def check_i1() -> int:
    diff = int(q(DRILL, """
      select count(*) from employee e join employee_bak_h7 b using (id)
       where to_jsonb(e) is distinct from to_jsonb(b)""")[0])
    if diff != 1:
        return fail(f"备份与现行差异 {diff} 行，应恰 1 行")
    row = q(DRILL, f"""
      select e.code, e.name = e.code, e.department_id = b.department_id,
             e.status = b.status, length(e.name)
        from employee e join employee_bak_h7 b using (id)
       where to_jsonb(e) is distinct from to_jsonb(b)""")
    if row[0] != "161004006" or row[1] != "t" or row[2] != "t" or row[3] != "t":
        return fail(f"变动行不符预期：code={row[0]} name=code:{row[1]} dept:{row[2]} status:{row[3]}")
    if row[4] != "9":
        return fail(f"清理后 name 长度 {row[4]}，应为工号长度 9")
    return ok("diff 恰 1 行：code=161004006，name→工号，department_id/status 与备份一致，总行数不变")


# ---------------------------------------------------------------- i2
def check_i2() -> int:
    with urllib.request.urlopen(API, timeout=30) as resp:
        if resp.status != 200:
            return fail(f"端点 HTTP {resp.status}")
        payload = json.loads(resp.read().decode("utf-8"))
    rows = payload.get("rows") or payload.get("items") or []
    hit = [r for r in rows if str(r.get("code", "")) == "161004006"]
    if len(hit) != 1:
        return fail(f"端点返回该工号 {len(hit)} 行，应 1 行")
    name = str(hit[0].get("name", ""))
    if any(x in name for x in ("密码", "卡号", "password", "pwd")):
        return fail("端点读回的 name 仍含凭据字样")
    if name != "161004006":
        return fail(f"端点读回 name 不是工号（长度 {len(name)}）")
    return ok("page/employee-roster?q=161004006 读回 name 为工号，无密码/卡号字样")


# ---------------------------------------------------------------- i3
def check_i3() -> int:
    dirty = int(q(PROD, f"select count(*) from employee where {CRED}")[0])
    if dirty == 0:
        bk = int(q(PROD, "select count(*) from employee_bak_h7")[0])
        return ok(f"正式库已同步：含凭据行 0、备份表 {bk} 行")
    from pathlib import Path
    if not Path(CONFIRM).exists():
        return fail(f"正式库 mes_shard_01 仍有 {dirty} 行凭据；未见用户确认文件 {CONFIRM} —— 不越权写入，本项如实红")
    return fail(f"正式库仍有 {dirty} 行凭据；确认文件已存在，请按备份+事务+diff 流程执行同步后再验")


def main() -> int:
    which = sys.argv[1] if len(sys.argv) > 1 else ""
    fn = {"i0": check_i0, "i1": check_i1, "i2": check_i2, "i3": check_i3}.get(which)
    if not fn:
        raise SystemExit("用法: check-h7.py <i0|i1|i2|i3>")
    return fn()


if __name__ == "__main__":
    raise SystemExit(main())

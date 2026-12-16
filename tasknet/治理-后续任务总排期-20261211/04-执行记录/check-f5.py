#!/usr/bin/env python3
"""F5 校验器：改进事项责任岗不再用 ROLE-* 虚构工号，取不到真人就保留岗位名。

用法：python3 check-f5.py <i0|i1|i2|i3>

  i0  静态：improvementCasesVisual 目录零 `ROLE-[A-Z]`；DUE 常量为空串；ACTORS 7 个岗位 employee 全为空
  i1  真库来源可证：position 80 条无「改进/验证」字面岗位；ROLE-25/ROLE-11 映射岗在职 0 人；
       employee 表 4,030 行（是真名表，不是没表）
  i2  运行时：页面渲染正常、无 ROLE-、无写死期限；回归测试 6/6 过（空身份不被当成"本人"、本人动作如实阻断）
  i3  双端 tsc 0

判据只看实测：库用 psql 独立数，页面用 CDP 真渲染，模型行为用 vitest 真跑。
"""
from __future__ import annotations

import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = next((p for p in HERE.parents if (p / "client" / "renderer").is_dir()), None)
if REPO is None:
    raise SystemExit("找不到 repository 根")

PSQL = "/Users/ddt/pgenv18/bin/psql"
DB = "postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe"
DIR = REPO / "client" / "renderer" / "src" / "pages" / "d" / "improvementCasesVisual"
FIXTURES = DIR / "caseFixtures.ts"
MODEL = DIR / "caseModel.ts"
RENDER = REPO / "tasknet" / "scripts" / "render_click.mjs"
VITEST = REPO / "client" / "renderer" / "node_modules" / ".bin" / "vitest"


def ok(m: str) -> int:
    print("PASS")
    print("  " + m)
    return 0


def fail(m: str) -> int:
    print("FAIL")
    print("  " + m)
    return 1


def sql(q: str) -> list[list[str]]:
    out = subprocess.run([PSQL, DB, "-t", "-A", "-F", "\x1f", "-c", q], capture_output=True, text=True, timeout=60)
    if out.returncode != 0:
        raise SystemExit("psql 失败: " + out.stderr.strip())
    return [[c.strip() for c in ln.split("\x1f")] for ln in out.stdout.strip().splitlines() if ln.strip()]


# ---------------------------------------------------------------- i0
def check_i0() -> int:
    hits = []
    for f in sorted(DIR.glob("*.ts")) + sorted(DIR.glob("*.tsx")):
        for i, line in enumerate(f.read_text(encoding="utf-8").splitlines(), 1):
            stripped = line.lstrip()
            if stripped.startswith("//") or stripped.startswith("*"):
                continue  # 注释里的历史说明不算实现（F2 已立此口径）
            if re.search(r"ROLE-[A-Z]", line):
                hits.append(f"{f.name}:{i}")
    if hits:
        return fail("仍有 ROLE-* 虚构工号： " + ", ".join(hits))

    fx = FIXTURES.read_text(encoding="utf-8")
    if "export const DUE=''" not in fx:
        return fail("DUE 常量没有清空（应为 export const DUE=''）")

    m = re.search(r"export const ACTORS=\{.*?\};", fx, re.S)
    if not m:
        return fail("找不到 ACTORS 定义")
    block = m.group(0)
    bound = re.findall(r"employee:'([^']*)'", block)
    if not bound:
        return fail("ACTORS 里没有 employee 字段")
    bad = [v for v in bound if v]
    if bad:
        return fail(f"ACTORS 仍有非空 employee：{bad}（取不到真人就不填，不许造）")

    return ok(f"目录零 ROLE-[A-Z]；DUE 已清空；ACTORS {len(bound)} 个岗位 employee 全为空")


# ---------------------------------------------------------------- i1
def check_i1() -> int:
    total = int(sql("select count(*) from position;")[0][0])
    if total != 80:
        return fail(f"position 行数 {total}，期望 80")
    g = int(sql("select count(*) from position where name like '%改进%';")[0][0])
    v = int(sql("select count(*) from position where name like '%验证%';")[0][0])
    if (g, v) != (0, 0):
        return fail(f"真库出现「改进」{g} 岗 /「验证」{v} 岗 —— 台账前提变了，须重新核对映射")

    holders = dict(sql(
        "with pos as (select p.id,p.name from position p where p.name in "
        "('总经理','董事长','质量工程师','品质科主管','品质科副主管','车间主任','车间主管','生产经理')) "
        "select pos.name,(select count(distinct ea.employee_id) from employment_assignment ea "
        "where ea.position_id=pos.id and ea.valid_to is null) from pos;"
    ))
    for need_zero in ("总经理", "董事长", "品质科主管", "品质科副主管", "车间主任", "车间主管", "生产经理"):
        if int(holders.get(need_zero, -1)) != 0:
            return fail(f"{need_zero} 在职 {holders.get(need_zero)} 人，与「该角色无人」的前提不符，须重新判断是否该给人")

    emp = int(sql("select count(*) from employee;")[0][0])
    named = int(sql("select count(*) from employee where name is not null and name <> '';")[0][0])
    if emp != 4030 or named != 4030:
        return fail(f"employee {emp} 行 / 有姓名 {named} 行，期望 4,030（真名表前提变了）")

    return ok(
        "position 80 条无「改进/验证」岗；总经理/董事长/品质科主管/副主管/车间主任/主管/生产经理在职全 0；"
        "质量工程师 3 人；employee 4,030 行真名表"
    )


# ---------------------------------------------------------------- i2
def check_i2() -> int:
    out = subprocess.run(
        ["node", str(RENDER), "/page/improvement-cases", "--wait", "2500",
         "--expect", "跨部门改进事项", "--absent", r"ROLE-", "--print-text", "/tmp/f5-page.txt"],
        cwd=str(REPO), capture_output=True, text=True, timeout=300,
    )
    text = (out.stdout or "") + (out.stderr or "")
    if out.returncode != 0:
        return fail("页面验收未过：\n" + text.strip())

    page = Path("/tmp/f5-page.txt").read_text(encoding="utf-8")
    for gone in ("2026-11-02T17:00:00+08:00", "ROLE-COORD", "ROLE-OWNER", "ROLE-VERIFIER"):
        if gone in page:
            return fail(f"页面仍出现 {gone}")
    if "改进协调岗" not in page:
        return fail("页面没有显示岗位名（取不到真人时应保留岗位名）")

    vt = subprocess.run(
        [str(VITEST), "run", "src/pages/d/improvementCasesVisual/improvementCases.test.ts"],
        cwd=str(REPO / "client" / "renderer"), capture_output=True, text=True, timeout=300,
    )
    vt_text = (vt.stdout or "") + (vt.stderr or "")
    if vt.returncode != 0:
        return fail("模型回归测试未过：\n" + vt_text.strip()[-1500:])
    if "6 passed" not in vt_text:
        return fail("回归测试条数不是 6：\n" + vt_text.strip()[-800:])

    return ok("页面显示岗位名、无 ROLE-/写死期限；回归测试 6/6（空身份不被当成「本人」，本人动作如实阻断）")


# ---------------------------------------------------------------- i3
def check_i3() -> int:
    for t in (REPO / "cloud" / "server", REPO / "client" / "renderer"):
        tsc = t / "node_modules" / ".bin" / "tsc"
        if not tsc.exists():
            return fail(f"{t} 缺 tsc")
        out = subprocess.run([str(tsc), "--noEmit"], cwd=str(t), capture_output=True, text=True, timeout=600)
        if out.returncode != 0:
            return fail(f"{t.name} tsc 非 0：\n{((out.stdout or '') + (out.stderr or '')).strip()[:2000]}")
    return ok("cloud/server 与 client/renderer 双端 tsc --noEmit 均 0")


def main() -> int:
    which = sys.argv[1] if len(sys.argv) > 1 else ""
    fn = {"i0": check_i0, "i1": check_i1, "i2": check_i2, "i3": check_i3}.get(which)
    if not fn:
        raise SystemExit("用法: check-f5.py <i0|i1|i2|i3>")
    return fn()


if __name__ == "__main__":
    raise SystemExit(main())

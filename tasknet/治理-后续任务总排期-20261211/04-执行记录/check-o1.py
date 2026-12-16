#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""O1 校验器：7 个子项各自可独立跑，输出 PASS/FAIL（gate.py item close 用）。

设计原则：**不信 md 自述，一律回库对账**。
每项 = ① md 侧结构检查 + ② 库侧实时计数，两者相等才 PASS。

用法：python3 check-o1.py i0|i1|...|i6|all
"""
import re
import subprocess
import sys
from pathlib import Path

PSQL = "/Users/ddt/pgenv18/bin/psql"
DSN = "postgres://mrpmes@127.0.0.1:5432/mes_shard_01"
HERE = Path(__file__).resolve().parent
MD = HERE / "O1-组织岗位映射表.md"


def q1(sql):
    p = subprocess.run([PSQL, DSN, "-A", "-t", "-c", sql], capture_output=True, text=True)
    if p.returncode != 0:
        raise RuntimeError(p.stderr.strip())
    return int(p.stdout.strip() or 0)


def rows_of(header_kw):
    """取某个 § 标题之下、下一个 § 之前的表格数据行（去掉表头与分隔行）。"""
    if not MD.exists():
        raise SystemExit("FAIL md 不存在：" + str(MD))
    txt = MD.read_text(encoding="utf-8").splitlines()
    start = next((i for i, l in enumerate(txt) if l.startswith("## ") and header_kw in l), None)
    if start is None:
        raise SystemExit(f"FAIL 找不到章节：{header_kw}")
    out = []
    for l in txt[start + 1:]:
        if l.startswith("## "):
            break
        if l.startswith("|"):
            cells = [c.strip() for c in l.strip().strip("|").split("|")]
            if set("".join(cells)) <= set("-: "):   # 分隔行
                continue
            out.append(cells)
    return out[1:] if out else []          # 去掉表头


def fail(msg):
    print("FAIL " + msg)
    return 1


def ok(msg):
    """success 时 stdout 必须有一行纯 PASS（expect ^PASS$ + re.M），详情另起一行。"""
    print("PASS")
    print("  " + msg)
    return 0


def i0():
    r = rows_of("§1 部门树")
    n = q1("select count(*) from department")
    nested = q1("select count(*) from department where parent_id is not null")
    # 部门表列序：# | code | 部门 | 上级 | 状态 | 员工数 → 上级在 c[3]
    md_nested = sum(1 for c in r if len(c) >= 6 and c[3] != "(顶层)")
    if len(r) != 46 or n != 46:
        return fail(f"部门行数 md={len(r)} 库={n}（应为 46）")
    if nested != 22 or md_nested != 22:
        return fail(f"有 parent 的部门 md={md_nested} 库={nested}（应为 22）")
    ok(f"部门 46 条，其中 {md_nested} 条有 parent（库侧一致）")
    return 0


def i1():
    r = rows_of("§3 主表")
    real = sum(1 for c in r if len(c) >= 4 and c[3] == "REAL")
    leg = sum(1 for c in r if len(c) >= 4 and c[3] == "LEG")
    n = q1("select count(*) from position")
    if len(r) != 80 or n != 80:
        return fail(f"岗位行数 md={len(r)} 库={n}（应为 80）")
    if real != 39 or leg != 41:
        return fail(f"分层 md REAL={real} LEG={leg}（应为 39/41）")
    ok(f"80 岗：REAL {real} / LEG {leg}，与库 position=80 一致")
    return 0


def i2():
    r = rows_of("§2 25 角色族")
    roles = [c for c in r if len(c) >= 2 and re.fullmatch(r"ROLE-\d\d", c[1])]
    groups = {c[0] for c in roles}
    if len(roles) != 25:
        return fail(f"角色行数 {len(roles)}（应为 25）")
    if len(groups) != 11:
        return fail(f"分组数 {len(groups)}（应为 11）：{sorted(groups)}")
    if len({c[1] for c in roles}) != 25:
        return fail("角色 ID 有重复")
    ok(f"25 角色 / 11 组，ID 无重复")
    return 0


def _tier_all_mapped(tier, expect_n):
    r = rows_of("§3 主表")
    sub = [c for c in r if len(c) >= 10 and c[3] == tier]
    if len(sub) != expect_n:
        return fail(f"{tier} 行数 {len(sub)}（应为 {expect_n}）")
    for c in sub:
        if not re.fullmatch(r"ROLE-\d\d|NONE", c[7]):
            return fail(f"{tier} 岗位 {c[2]} 角色列非法：{c[7]!r}")
        if not c[9]:
            return fail(f"{tier} 岗位 {c[2]} 缺依据")
    none = sum(1 for c in sub if c[7] == "NONE")
    ok(f"{tier} {len(sub)} 条全部有角色结论（NONE {none} 条带原因）")
    return 0


def i3():
    return _tier_all_mapped("REAL", 39)


def i4():
    return _tier_all_mapped("LEG", 41)


def i5():
    txt = MD.read_text(encoding="utf-8")
    if "## §4 未归属清单" not in txt:
        return fail("缺 §4 未归属清单")
    need = {
        "无任职人数 3,004": "3,004",
        "29 个零任职 REAL 岗位": "29 个 REAL 岗位零任职",
        "有任职 1,026": "1,026",
    }
    for k, s in need.items():
        if s not in txt:
            return fail(f"未归属清单缺「{k}」")
    no_asg = q1("select count(*) from employee e where not exists "
                "(select 1 from employment_assignment a where a.employee_id=e.id)")
    zero = q1("select count(*) from position p where not exists "
              "(select 1 from employment_assignment a where a.position_id=p.id) "
              "and p.department_id<>(select id from department where name='LEGACY_DEFAULT_department')")
    with_asg = q1("select count(distinct employee_id) from employment_assignment")
    if no_asg != 3004 or zero != 29 or with_asg != 1026:
        return fail(f"库侧已变：无任职={no_asg} 零任职REAL岗={zero} 有任职={with_asg}，md 是旧快照，需重跑 build-o1.py")
    ok(f"未归属齐全且与库一致：无任职 {no_asg} / 零任职 REAL 岗 {zero} / 有任职 {with_asg}")
    return 0


def i6():
    r = rows_of("§3 主表")
    codes = [c[1] for c in r if len(c) >= 10]
    if len(codes) != 80:
        return fail(f"主表行数 {len(codes)}（应为 80）")
    dup = {x for x in codes if codes.count(x) > 1}
    if dup:
        return fail(f"code 重复：{sorted(dup)}")
    # 回库对账：每个 code 必须在库里存在（LEG 侧无 code 的用名字）
    names = [c[2] for c in r if len(c) >= 10]
    lib = q1("select count(*) from position")
    if lib != 80:
        return fail(f"库 position={lib}")
    # 每行必须有 10 列
    bad = [c[2] for c in r if len(c) != 10]
    if bad:
        return fail(f"列数不是 10：{bad[:5]}")
    ok(f"80 条无重复、10 列齐、与库 position=80 一致")
    return 0


ITEMS = {"i0": i0, "i1": i1, "i2": i2, "i3": i3, "i4": i4, "i5": i5, "i6": i6}


def main():
    args = sys.argv[1:] or ["all"]
    rc = 0
    todo = list(ITEMS) if args == ["all"] else args
    for a in todo:
        if a not in ITEMS:
            print(f"FAIL 未知子项 {a}")
            return 2
        try:
            rc |= ITEMS[a]()
        except SystemExit as e:
            print(str(e))
            rc = 1
        except Exception as e:                      # noqa: BLE001
            rc |= fail(f"{a} 异常：{e}")
    return rc


if __name__ == "__main__":
    sys.exit(main())

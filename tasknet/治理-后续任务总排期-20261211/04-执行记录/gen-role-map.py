#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""从 build-o1.py 的两张判断表生成后端常量 role-position-map.ts。

为什么生成而不是手写：
- 映射是「视图层归属」这一份判断，O1 文档 / 后端 / F11 三处必须是同一份；
  手抄 80 条必出错，故只写一次（build-o1.py），其余全部生成。
- 生成物头部带 DO NOT EDIT，改口径只能改 build-o1.py 再重生成。

用法：python3 gen-role-map.py
"""
import importlib.util
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
TARGET = Path("/Users/ddt/work/projects/aiagent/mrpmes/cloud/server/src/page/role-position-map.ts")
PSQL = "/Users/ddt/pgenv18/bin/psql"
DSN = "postgres://mrpmes@127.0.0.1:5432/mes_shard_01"


def load_build():
    spec = importlib.util.spec_from_file_location("bo", HERE / "build-o1.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def q(sql):
    p = subprocess.run([PSQL, DSN, "-A", "-F", "\x1f", "-t", "-c", sql], capture_output=True, text=True)
    if p.returncode != 0:
        print(p.stderr, file=sys.stderr)
        sys.exit(2)
    return [l.split("\x1f") for l in p.stdout.splitlines() if l]


def esc(s):
    return s.replace("\\", "\\\\").replace("'", "\\'")


def main():
    bo = load_build()
    rows = q("""
        select p.id::text, coalesce(p.code,'-'), p.name,
               case when d.name='LEGACY_DEFAULT_department' then 'LEG' else 'REAL' end
        from position p left join department d on d.id=p.department_id
        order by 4 desc, 2
    """)
    out, n_none = [], 0
    for pid, code, name, tier in rows:
        key = code if tier == "REAL" else name
        table = bo.REAL if tier == "REAL" else bo.LEG
        if key not in table:
            print(f"⛔ 未分类：{tier} {code} {name}", file=sys.stderr)
            return 2
        rid, why = table[key]
        if rid == "NONE":
            n_none += 1
        out.append((pid, code, name, tier, rid, why))

    L = []
    A = L.append
    A("// @ts-nocheck")
    A("/**")
    A(" * role-position-map.ts —— 岗位 → 25 角色族 的视图层归属（DO NOT EDIT，由脚本生成）")
    A(" *")
    A(" * 生成：tasknet/治理-后续任务总排期-20261211/04-执行记录/gen-role-map.py")
    A(" * 口径：同上目录 `O1-组织岗位映射表.md`（2026-12-12 O1 定版），80 条 = 39 REAL + 41 LEG。")
    A(" * 性质：这是**配置**（哪个岗位在页面上算哪个角色族），不是业务数据；不改 position 表任何一行。")
    A(" * ROLE-* 见 client/renderer/src/pages/d/roleHome/roleViews.json（25 条 / 11 组）。")
    A(" */")
    A("")
    A("export interface RolePositionRow {")
    A("  positionId: string;")
    A("  code: string;")
    A("  name: string;")
    A("  tier: 'REAL' | 'LEG';")
    A("  roleId: string;   // 'ROLE-01'..'ROLE-25' 或 'NONE'（25 角色确实无对应）")
    A("  basis: string;")
    A("}")
    A("")
    A(f"export const ROLE_POSITION_MAP: RolePositionRow[] = [")
    for pid, code, name, tier, rid, why in out:
        A(f"  {{positionId:'{pid}', code:'{esc(code)}', name:'{esc(name)}', tier:'{tier}', "
          f"roleId:'{rid}', basis:'{esc(why)}'}},")
    A("];")
    A("")
    A("/** 角色族 → 岗位 id 列表（NONE 不参与角色视图） */")
    A("export function positionIdsByRole(roleId: string): string[] {")
    A("  return ROLE_POSITION_MAP.filter((r) => r.roleId === roleId).map((r) => r.positionId);")
    A("}")
    A("")
    A("/** 反查：岗位 id → 角色 id */")
    A("export const ROLE_BY_POSITION = new Map(ROLE_POSITION_MAP.map((r) => [r.positionId, r.roleId]));")
    TARGET.write_text("\n".join(L) + "\n", encoding="utf-8")
    print(f"✅ 写出 {TARGET}：{len(out)} 条（NONE {n_none}）")


if __name__ == "__main__":
    main()

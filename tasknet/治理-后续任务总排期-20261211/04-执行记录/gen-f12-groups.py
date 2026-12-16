#!/usr/bin/env python3
"""F12 · 按真实组织生成 12 个 IM 协作群的成员表（写入 pilot-groups.json）。

口径（全部现场查库 `mes_911_ddl_probe`，不手抄名单）：
  在职 3,460 → 规范 9 位工号 165 → 排除车间操作工（legacy.full.employeeStation 的 stationId='8'）
  → 43 → 排除 name 是锚点笔记的（`xude:员工手册`，name 含冒号/换行）→ **40 人**
  按 department 归群；无对应真部门的群（tooling/equipment/document）先建空群。

与卡面数字的差异（如实记录）：卡写「41 人」，实测 40 —— 165−117(操作工) 的口径是早期估算，
现场是 165−122(含操作工 122 人)。以现场为准。

用法：python3 gen-f12-groups.py [--write]
"""
from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = next((p for p in HERE.parents if (p / "client" / "renderer").is_dir()), None)
if REPO is None:
    raise SystemExit("找不到 repository 根")
CONFIG = REPO / "cloud" / "im" / "group" / "pilot-groups.json"
DB = "postgres://mrpmes@127.0.0.1:5432/mes_911_ddl_probe"
TENANT = "11111111-1111-4111-8111-111111111111"

# 部门名 → 群 key。tooling / equipment / document 在该厂没有对应真部门（无模具/设备/文控岗）。
DEPT_TO_GROUP = {
    "财务科": "finance",
    "统计科": "management",       # 统计科在该厂做经营统计，归经营协作群（25 角色里它无对应角色视图）
    "人力资源科": "people",
    "业务科": "sales",
    "采购科": "purchasing",
    "品质科": "quality",
    "技术科": "engineering",
    "仓库": "warehouse",
    "制造一科(挤压)": "production",
    "制造二科(加工)": "production",
    "制造四科(全检)": "production",
    "制造科": "production",
    "加工": "production",
}
EXTRA_MEMBERS = {
    # 双群（卡面既定规则 + 原配置沿革）：一人可在多个协作群
    "production": ["140101001"],   # 采购科刘海峰兼管生产安排 → 也在生产管理群
    "finance": ["210301011"],      # 统计科杨宇晴原就在财务群（财务/统计同线）→ 同时在经营群
}

# 群名定稿（用户 22:04 定「技术与工装」；其余沿用视觉稿 12 协作群名）
GROUP_META = {
    "finance":     ("财务协作群",       "0102 财务科"),
    "people":      ("人事薪资协作群",   "0101 人力资源科"),
    "sales":       ("销售协作群",       "0201 业务科"),
    "purchasing":  ("采购协作群",       "0301 采购科"),
    "quality":     ("质量协作群",       "0401 品质科"),
    "engineering": ("工程协作群",       "0501 技术科"),
    "management":  ("经营协作群",       "总经理 / 董事长 / 统计科"),
    "production":  ("生产管理协作群",   "制造科 / 制造一科(挤压) / 制造二科(加工) / 制造四科(全检)"),
    "warehouse":   ("仓库协作群",       "仓库"),
    "tooling":     ("技术与工装协作群", "（该厂无模具/工装岗）"),
    "equipment":   ("设备能源协作群",   "（该厂无设备/能源岗）"),
    "document":    ("文件协作群",       "（该厂无文控岗）"),
}


def sql(q: str) -> list[list[str]]:
    out = subprocess.run(
        ["/Users/ddt/pgenv18/bin/psql", DB, "-A", "-F", "\x1f", "-t", "-c", q],
        capture_output=True, text=True, timeout=120,
    )
    if out.returncode != 0:
        raise SystemExit("SQL 失败：" + out.stderr[:400])
    return [line.split("\x1f") for line in out.stdout.splitlines() if line.strip()]


def main() -> int:
    # 唯一口径：在职 + 规范 9 位工号 + 非操作工 + name 不是锚点笔记
    rows = sql(f"""
      select e.code, e.name, coalesce(d.name,'(空)'),
             coalesce((select string_agg(distinct p.name, '/')
                         from employment_assignment a join position p on p.id=a.position_id
                        where a.employee_id=e.id), '')
        from employee e left join department d on d.id=e.department_id
       where e.tenant_id='{TENANT}' and e.status='active'
         and e.code ~ '^[0-9]{{9}}$'
         and e.name not like '%:%'
         and not exists (select 1 from records_data rd
                where rd.tenant_id='{TENANT}' and rd.kind='legacy.full.employeeStation'
                  and rd.doc->>'ygdm'=e.code and rd.doc->>'stationId'='8')
       order by d.name, e.code
    """)
    if not rows:
        raise SystemExit("没查到人，先确认库连接")

    buckets: dict[str, list[dict]] = {k: [] for k in GROUP_META}
    unmapped: list[tuple[str, str, str]] = []
    seen: set[str] = set()
    for code, name, dept, positions in rows:
        key = DEPT_TO_GROUP.get(dept)
        if key is None:
            unmapped.append((code, name, dept))
            continue
        buckets[key].append({"identifier": f"m_{code}", "nick": name, "role": positions})
        seen.add(code)

    for key, codes in EXTRA_MEMBERS.items():
        by_code = {m["identifier"][2:]: m for m in buckets[key]}
        for c in codes:
            if c in by_code:
                continue
            hit = [m for m in sum(buckets.values(), []) if m["identifier"] == f"m_{c}"]
            if hit:
                buckets[key].append(dict(hit[0]))

    cfg = json.loads(CONFIG.read_text(encoding="utf-8"))
    note = (
        "IM 协作群配置（2026-12-12 F12 全建 12 群）。"
        "成员来自真库 employee（在职 3,460 → 规范 9 位工号 165 → 排除车间操作工 stationId=8 → "
        "排除 name 含冒号的锚点笔记 → 40 人），按 department 归群；"
        "tooling/equipment/document 在该厂没有对应真部门（无模具/工装/设备能源/文控岗），先建空群，端面可随时加人。"
        "visualName=视觉稿示意名（前端联动锚点，不改）；realName=真实科室名（IM 群显示名）。"
        "生成器：tasknet/治理-后续任务总排期-20261211/04-执行记录/gen-f12-groups.py"
    )
    cfg["note"] = note
    cfg["groups"] = [
        {
            "key": key,
            "name": GROUP_META[key][0],
            "dept": GROUP_META[key][1],
            "enabled": True,
            "members": buckets[key],
            "realName": GROUP_META[key][0],
        }
        for key in GROUP_META
    ]

    total = sum(len(v) for v in buckets.values())
    print(f"归群 {len(seen)} 人（跨群合计 {total} 条）")
    for key in GROUP_META:
        print(f"  {key:12} {len(buckets[key]):3} 人  {GROUP_META[key][0]}")
    if unmapped:
        print("未归群（部门无对应群）：")
        for c, n, d in unmapped:
            print(f"  {c} {n} @ {d}")

    if "--write" in sys.argv:
        CONFIG.write_text(json.dumps(cfg, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"已写入 {CONFIG}")
    else:
        print("（加 --write 才落盘）")
    return 0


if __name__ == "__main__":
    sys.exit(main())

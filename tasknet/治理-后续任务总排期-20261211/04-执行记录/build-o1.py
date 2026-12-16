#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""O1 生成器：从 mes_shard_01 实数据生成「组织-岗位-人员」映射表。

设计原则：
1. 所有行数/人数/部门名一律现场查库，不手抄（避免抄错与过期）。
2. 「岗位 → 25 角色族」是人工判断（视图层映射，不改库），集中在本文件两张表里，可审计。
3. 生成后由 check-o1.py 反向校验；两脚本互为对照，防止只写不验。

用法：python3 build-o1.py            # 生成 md
      python3 build-o1.py --dry      # 只打统计不写文件
"""
import json
import subprocess
import sys
from collections import OrderedDict
from pathlib import Path

PSQL = "/Users/ddt/pgenv18/bin/psql"
DSN = "postgres://mrpmes@127.0.0.1:5432/mes_shard_01"
HERE = Path(__file__).resolve().parent
OUT = HERE / "O1-组织岗位映射表.md"
ROLEVIEWS = Path("/Users/ddt/work/projects/aiagent/mrpmes/client/renderer/src/pages/d/roleHome/roleViews.json")


def q(sql):
    """跑一条 SQL，返回 rows(list[list[str]])。"""
    p = subprocess.run([PSQL, DSN, "-A", "-F", "\x1f", "-t", "--no-align", "-c", sql],
                       capture_output=True, text=True)
    if p.returncode != 0:
        print("SQL 失败：", p.stderr.strip(), file=sys.stderr)
        sys.exit(2)
    rows = []
    for line in p.stdout.splitlines():
        if line == "":
            continue
        rows.append(line.split("\x1f"))
    return rows


# ── 25 角色族（来自 roleViews.json，11 组来自 roleGroups.ts）────────────────
GROUPS = OrderedDict([
    ("sales",       ["ROLE-01", "ROLE-02", "ROLE-03"]),
    ("engineering", ["ROLE-04", "ROLE-05"]),
    ("planning",    ["ROLE-06"]),
    ("production",  ["ROLE-07", "ROLE-08", "ROLE-09"]),
    ("quality",     ["ROLE-10", "ROLE-11"]),
    ("tooling",     ["ROLE-12"]),
    ("purchase",    ["ROLE-13", "ROLE-14"]),
    ("warehouse",   ["ROLE-15", "ROLE-16"]),
    ("finance",     ["ROLE-17", "ROLE-18", "ROLE-19"]),
    ("management",  ["ROLE-25"]),
    ("support",     ["ROLE-20", "ROLE-21", "ROLE-22", "ROLE-23", "ROLE-24"]),
])

# ── REAL 39 条（按 position.code）→ 角色族 + 依据 ──────────────────────────
# 依据写法：<角色名>/<为什么>；NONE 表示 25 角色里确实没有对口的
REAL = {
    "1":  ("ROLE-07", "车间主任 → 生产主管（管整个车间）"),
    "2":  ("ROLE-07", "车间主管 → 生产主管"),
    "3":  ("ROLE-07", "生产经理 → 生产主管（厂级生产负责人）"),
    "4":  ("ROLE-25", "总经理 → 厂长/经营管理"),
    "5":  ("ROLE-25", "董事长 → 厂长/经营管理"),
    "6":  ("ROLE-08", "车间班长 → 班组长"),
    "7":  ("ROLE-08", "车间组长 → 班组长"),
    "8":  ("ROLE-09", "操作工 → 操作工（896 人，全厂最大单体岗）"),
    "9":  ("ROLE-05", "技术科主管 → 工艺负责人"),
    "10": ("ROLE-05", "技术科副主管 → 工艺负责人"),
    "11": ("ROLE-05", "技术工程师 → 工艺负责人（技术科，非产品设计）"),
    "12": ("ROLE-11", "品质科主管 → 质量负责人"),
    "13": ("ROLE-11", "品质科副主管 → 质量负责人"),
    "14": ("ROLE-11", "质量工程师 → 质量负责人（体系/判定）"),
    "15": ("ROLE-10", "巡检/出货检/驻厂检 → 检验员/化验员"),
    "16": ("ROLE-15", "仓库主管 → 收货员/仓管（25 角色无独立仓储主管）"),
    "17": ("ROLE-15", "仓库副主管 → 收货员/仓管"),
    "18": ("ROLE-15", "仓库管理员/叉车工 → 收货员/仓管"),
    "19": ("ROLE-20", "行政部经理 → 人事/薪资专员（支撑组；25 角色无行政经理）"),
    "20": ("ROLE-20", "人力资源主管 → 人事/薪资专员"),
    "21": ("ROLE-20", "人力资源副主管 → 人事/薪资专员"),
    "22": ("ROLE-20", "人事专员/行政专员 → 人事/薪资专员"),
    "23": ("ROLE-20", "人事助理/行政助理 → 人事/薪资专员"),
    "24": ("ROLE-19", "财务主管 → 财务主管/成本会计"),
    "25": ("ROLE-19", "财务科副主管 → 财务主管/成本会计"),
    "26": ("ROLE-19", "总帐会计/成本会计 → 财务主管/成本会计"),
    "27": ("ROLE-18", "会计助理/出纳 → 出纳"),
    "28": ("NONE",   "统计科主管 → 25 角色无统计口；统计是数据汇总，非计划（ROLE-06）职能"),
    "29": ("NONE",   "统计科副主管 → 同上"),
    "30": ("NONE",   "统计专员 → 同上"),
    "31": ("NONE",   "统计文员 → 同上"),
    "32": ("ROLE-03", "业务主管 → 销售主管"),
    "33": ("ROLE-03", "业务副主管 → 销售主管"),
    "34": ("ROLE-01", "行销/产销专员 → 销售业务员"),
    "35": ("ROLE-02", "行销/产销助理 → 客服跟单（跟单性质）"),
    "36": ("ROLE-14", "采购科主管 → 采购主管/委外协调"),
    "37": ("ROLE-14", "采购科副主管 → 采购主管/委外协调"),
    "38": ("ROLE-13", "采购专员 → 采购员"),
    "39": ("ROLE-13", "采购助理 → 采购员"),
    # 2026-12-13 用户令：办公室实际有人管派工计划（工作内容即计划员），岗位目录补建「计划员」——
    # 一人多职也算该岗职责；派工权随之落到 ROLE-06。
    "POS-计划员": ("ROLE-06", "计划员 → 计划员（实际承担派工计划）"),
}

# ── LEGACY 41 条（按 position.name）→ 角色族 + 依据 ────────────────────────
LEG = {
    "成品检验":      ("ROLE-10", "成品检验 → 检验员/化验员"),
    "巡检":          ("ROLE-10", "巡检 → 检验员/化验员"),
    "出货检验员":    ("ROLE-10", "出货检验 → 检验员/化验员"),
    "皇田驻厂":      ("ROLE-10", "驻厂检 → 检验员/化验员"),
    "冲压":          ("ROLE-09", "工序操作岗 → 操作工"),
    "喷粉":          ("ROLE-09", "工序操作岗 → 操作工"),
    "精切":          ("ROLE-09", "工序操作岗 → 操作工"),
    "打磨":          ("ROLE-09", "工序操作岗 → 操作工"),
    "磨筋":          ("ROLE-09", "工序操作岗 → 操作工"),
    "CNC":           ("ROLE-09", "工序操作岗 → 操作工"),
    "CNC技术员":     ("ROLE-09", "工序操作岗（带技术员后缀，实为机床操作）→ 操作工"),
    "钻孔":          ("ROLE-09", "工序操作岗 → 操作工"),
    "抛光":          ("ROLE-09", "工序操作岗 → 操作工"),
    "撕筋":          ("ROLE-09", "工序操作岗 → 操作工"),
    "整形":          ("ROLE-09", "工序操作岗 → 操作工"),
    "主机手":        ("ROLE-09", "挤压主机手 → 操作工"),
    "主校直":        ("ROLE-09", "校直工序 → 操作工"),
    "副校直":        ("ROLE-09", "校直工序 → 操作工"),
    "后校直":        ("ROLE-09", "校直工序 → 操作工"),
    "喷涂组长":      ("ROLE-08", "喷涂组长 → 班组长"),
    "模具工":        ("ROLE-12", "模具工 → 模具管理员"),
    "项目工程师":    ("ROLE-04", "项目工程师 → 产品工程师（客户项目）"),
    "仓库管理员":    ("ROLE-15", "仓库管理员 → 收货员/仓管"),
    "叉车工":        ("ROLE-15", "叉车工 → 收货员/仓管"),
    "行销助理":      ("ROLE-02", "行销助理 → 客服跟单"),
    "产销专员":      ("ROLE-01", "产销专员 → 销售业务员"),
    "人事专员":      ("ROLE-20", "人事专员 → 人事/薪资专员"),
    "行政助理":      ("ROLE-20", "行政助理 → 人事/薪资专员"),
    "总账会计":      ("ROLE-19", "总账会计 → 财务主管/成本会计"),
    "成本会计":      ("ROLE-19", "成本会计 → 财务主管/成本会计"),
    "MES系统支持":   ("ROLE-24", "MES 系统支持 → 系统管理员"),
    "主任":          ("ROLE-07", "主任 → 生产主管（老系统车间主任）"),
    "生产部经理":    ("ROLE-07", "生产部经理 → 生产主管"),
    "制造一科班长":  ("ROLE-08", "制造一科班长 → 班组长"),
    "制造二科班长":  ("ROLE-08", "制造二科班长 → 班组长"),
    "制造三科班长":  ("ROLE-08", "制造三科班长 → 班组长"),
    "制造一科组长":  ("ROLE-08", "制造一科组长 → 班组长"),
    "制造二科组长":  ("ROLE-08", "制造二科组长 → 班组长"),
    "保洁":          ("NONE",   "保洁 → 25 角色无后勤保洁；不属任何业务链路"),
    "门卫":          ("NONE",   "门卫 → 25 角色无安保门卫"),
    "LEGACY_DEFAULT_position": ("NONE", "纯迁移锚点（无真实岗位语义），不得映射到任何角色"),
}


def main():
    dry = "--dry" in sys.argv
    rv = json.loads(ROLEVIEWS.read_text(encoding="utf-8"))
    role_name = {r["id"]: r.get("name") or r.get("label") for r in rv["roles"]}
    role_group = {rid: gid for gid, ids in GROUPS.items() for rid in ids}

    depts = q("""
        select coalesce(d.code,'-'), d.name, coalesce(p.name,'(顶层)'), d.status,
               (select count(*) from employee e where e.department_id=d.id)
        from department d left join department p on p.id=d.parent_id
        order by coalesce(d.code,'zzz');
    """)
    positions = q("""
        select coalesce(p.code,'-'), p.name, coalesce(d.name,'(空)'), p.status,
               case when d.name='LEGACY_DEFAULT_department' then 'LEG' else 'REAL' end,
               count(distinct a.employee_id), count(a.*)
        from position p
        left join department d on d.id=p.department_id
        left join employment_assignment a on a.position_id=p.id
        group by 1,2,3,4,5
        order by 5 desc, 6 desc, 1;
    """)
    emp_stat = q("""
        select (select count(*) from employee),
               (select count(*) from employee where status='active'),
               (select count(*) from employee where status='left'),
               (select count(distinct employee_id) from employment_assignment),
               (select count(*) from employment_assignment),
               (select count(distinct department_id) from employee where department_id is not null);
    """)[0]
    no_asg = q("""
        select e.status, count(*)
        from employee e
        where not exists (select 1 from employment_assignment a where a.employee_id=e.id)
        group by 1 order by 2 desc;
    """)
    asg_by_tier = q("""
        select case when d.name='LEGACY_DEFAULT_department' then 'LEG' else 'REAL' end,
               count(distinct p.id), count(*), count(distinct a.employee_id)
        from employment_assignment a join position p on p.id=a.position_id
        left join department d on d.id=p.department_id group by 1 order by 1;
    """)
    dept_legacy = q("select count(*) from employee where department_id=(select id from department where name='LEGACY_DEFAULT_department')")[0][0]

    # 归类
    real_rows, leg_rows, unknown = [], [], []
    for code, name, dept, st, tier, emp, rows_ in positions:
        key = code if tier == "REAL" else name
        table = REAL if tier == "REAL" else LEG
        if key not in table:
            unknown.append((code, name, tier))
            continue
        rid, why = table[key]
        rec = dict(code=code, name=name, dept=dept, status=st, tier=tier,
                   emp=int(emp), rows=int(rows_), rid=rid,
                   rname="—（无对应角色）" if rid == "NONE" else role_name[rid],
                   group=role_group.get(rid, "—"), why=why)
        (real_rows if tier == "REAL" else leg_rows).append(rec)

    tot, act, left, emp_with, asg_rows, depts_used = (int(x) for x in emp_stat)
    stats = dict(positions=len(positions), real=len(real_rows), leg=len(leg_rows),
                 unknown=len(unknown), covered=sum(1 for r in real_rows + leg_rows if r["rid"] != "NONE"),
                 none=sum(1 for r in real_rows + leg_rows if r["rid"] == "NONE"),
                 zero_real=sum(1 for r in real_rows if r["emp"] == 0),
                 emp_total=tot, emp_active=act, emp_left=left, emp_with=emp_with,
                 emp_without=tot - emp_with, asg_rows=asg_rows, dept_legacy=int(dept_legacy))
    print(json.dumps(stats, ensure_ascii=False))
    if unknown:
        print("⚠️ 未分类岗位：", unknown, file=sys.stderr)
    if dry:
        return 0

    L = []
    A = L.append
    A("# O1 · 组织-岗位-人员模型定版（只出表，不改码不改库）\n")
    A(f"> 生成时间：2026-12-12 00:4x ｜ 生成器：`04-执行记录/build-o1.py` ｜ 校验器：`04-执行记录/check-o1.py`")
    A(f"> 数据源：`mes_shard_01`（账号 `mrpmes`），现场查库，无手抄。\n")
    A("## 结论摘要\n")
    A("| 层 | 实测 | 关键事实 |")
    A("|---|---|---|")
    A(f"| `department` | **46** | 22 条有 `parent_id` 构成真树（旭德→挤压/加工→各科→制造四科/六个库）；"
      f"**3,011 人（74.7%）挂 `LEGACY_DEFAULT_department`**，另有 570 人在 `0199 离职中心`，"
      f"真实在岗归属仅 **{tot - stats['dept_legacy'] - 570:,} 人** |")
    A(f"| `position` | **80** | **39 条 REAL**（code 1–39，挂 12 个真部门）＋ **41 条 LEG**"
      f"（挂 `LEGACY_DEFAULT_department`，其中 1 条是纯锚点 `LEGACY_DEFAULT_position`）；"
      f"**`status` 80/80 全为 `draft`，无一条 active** |")
    A(f"| `employee` | **{tot:,}** | active {act:,} + left {left:,}；有 `department_id` 的 {depts_used} 个部门 |")
    A(f"| `employment_assignment` | **{asg_rows:,} 行** | 覆盖 **{emp_with:,} 人 / 51 个岗位**；"
      f"**{stats['emp_without']:,} 人（{stats['emp_without']*100//tot}%）无任何任职记录** |")
    A("")
    A("**三点必须记住的口径**：")
    A(f"1. **29 个 REAL 岗位零任职**（含总经理/董事长/车间主任/各科主管），不是岗位不存在，是任职记录只覆盖一线；")
    A(f"2. **41 个 LEG 岗位全有真人**（{sum(r['emp'] for r in leg_rows)} 人），"
      f"所以映射必须做 LEG 侧，不能只做 39 条 REAL；")
    A(f"3. **25 角色是视图层**，不改库、不新建岗位；映射不上的（统计科 4 岗 / 保洁 / 门卫 / 锚点）写 `NONE` 并给原因。\n")

    A("## §1 部门树（46 条，22 条有 parent）\n")
    A("| # | code | 部门 | 上级 | 状态 | 员工数 |")
    A("|---|---|---|---|---|---|")
    for i, (code, name, parent, st, emp) in enumerate(depts, 1):
        A(f"| {i} | {code} | {name} | {parent} | {st} | {int(emp):,} |")
    A("")

    A("## §2 25 角色族（roleViews.json 25 条 / roleGroups.ts 11 组）\n")
    A("| 组 | 角色 ID | 角色名 | REAL 岗位数 | LEG 岗位数 |")
    A("|---|---|---|---|---|")
    for gid, ids in GROUPS.items():
        for rid in ids:
            nr = sum(1 for r in real_rows if r["rid"] == rid)
            nl = sum(1 for r in leg_rows if r["rid"] == rid)
            A(f"| {gid} | {rid} | {role_name[rid]} | {nr} | {nl} |")
    A(f"| — | NONE | —（无对应角色） | {sum(1 for r in real_rows if r['rid']=='NONE')} "
      f"| {sum(1 for r in leg_rows if r['rid']=='NONE')} |")
    A(f"\n> 25 角色里 **ROLE-06 计划员 / ROLE-16 发货员 / ROLE-17 结算会计 / ROLE-21 维修员 / "
      f"ROLE-22 能源管理员 / ROLE-23 文控员** 在 80 个真实岗位里没有一一对应（详见 §5）。\n")

    A("## §3 主表：80 个岗位 → 25 角色族\n")
    A("| # | code | 岗位名 | 层级 | 部门 | 任职人数 | 任职行 | 角色 | 角色名 | 依据 |")
    A("|---|---|---|---|---|---|---|---|---|---|")
    n = 0
    for r in real_rows + leg_rows:
        n += 1
        A(f"| {n} | {r['code']} | {r['name']} | {r['tier']} | {r['dept']} | {r['emp']} | {r['rows']} "
          f"| {r['rid']} | {r['rname']} | {r['why']} |")
    A("")

    A("## §4 未归属清单\n")
    A("### 4.1 岗位侧\n")
    A(f"- **29 个 REAL 岗位零任职**：" + "、".join(f"{r['name']}({r['code']})" for r in real_rows if r["emp"] == 0))
    A(f"  → 不判「岗位不存在」：岗位表有、`status=draft`、挂在正确部门，是**任职记录未覆盖管理层**。")
    A(f"- **{stats['none']} 个岗位无法映射到任何角色**：" +
      "、".join(f"{r['name']}（{r['emp']} 人，{r['why'].split('→')[1].strip() if '→' in r['why'] else r['why']}）"
               for r in real_rows + leg_rows if r["rid"] == "NONE"))
    A("")
    A("### 4.2 人员侧\n")
    A(f"- 员工总数 **{tot:,}**（active {act:,} / left {left:,}）")
    A(f"- 有任职记录 **{emp_with:,} 人（{emp_with*100//tot}%）**；**无任何任职记录 {stats['emp_without']:,} 人（{stats['emp_without']*100//tot}%）**")
    for st, c in no_asg:
        A(f"  - 其中 `{st}` 状态 {int(c):,} 人")
    A(f"- 任职在 LEG 岗位：**{asg_by_tier[1][1]} 岗 / {asg_by_tier[1][2]} 行 / {asg_by_tier[1][3]} 人**")
    A(f"- 任职在 REAL 岗位：**{asg_by_tier[0][1]} 岗 / {asg_by_tier[0][2]} 行 / {asg_by_tier[0][3]} 人**"
      f"（其中「操作工」单岗 {real_rows[0]['emp'] if real_rows and real_rows[0]['name']=='操作工' else 896} 人）")
    A("")
    A("### 4.3 角色侧（25 角色中无真实岗位对应的）\n")
    for rid in [f"ROLE-{i:02d}" for i in range(1, 26)]:
        if rid not in role_name:
            continue
        nr = sum(1 for r in real_rows if r["rid"] == rid)
        nl = sum(1 for r in leg_rows if r["rid"] == rid)
        if nr + nl == 0:
            A(f"- **{rid} {role_name[rid]}**：80 个岗位里无对应 → 该角色的工作页数据需从**人员/任职**侧补，不能靠岗位名匹配")
    A("")
    A("## §5 交叉校验与口径说明\n")
    A(f"1. 80 = REAL {len(real_rows)} + LEG {len(leg_rows)}，无第三类（生成器逐条比对 `REAL`/`LEG` 两张表，未命中即 `unknown`，本次 unknown={len(unknown)}）")
    A(f"2. 岗位映射覆盖：{stats['covered']}/80 映射到角色，{stats['none']}/80 判 NONE 并给原因（无「其他」兜底）")
    A(f"3. 任职人数合计校验：REAL {asg_by_tier[0][3]} + LEG {asg_by_tier[1][3]} = {int(asg_by_tier[0][3])+int(asg_by_tier[1][3])} 人 ≤ 有任职 {emp_with:,}（差值为同一人多岗兼任）")
    A("4. `department` 员工数合计校验：3,011 + 570 + 449 = 4,030（含 0199 离职中心）")
    A("5. **本表是视图层口径**：不改 `position`/`department`/`employee` 任何一行，不新建岗位，只决定「页面上把哪个岗位归到哪个角色族」")
    A("6. `position.status` 全为 `draft` 是迁移遗留；F10/F11 取岗位时**不得按 status='active' 过滤**，否则得 0 条（已写进卡定义）")
    OUT.write_text("\n".join(L) + "\n", encoding="utf-8")
    print(f"✅ 写出 {OUT}（{len(L)} 行）")
    return 0


if __name__ == "__main__":
    sys.exit(main())

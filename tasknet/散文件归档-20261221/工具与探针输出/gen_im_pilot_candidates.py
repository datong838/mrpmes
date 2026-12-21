#!/usr/bin/env python3
"""生成 IM 试点人员候选清单（只读正式库，不写任何表）。

口径：active 员工 ∩ 真实科室（非 LEGACY_DEFAULT）∩ 当前有效任职 ∩ 管理/办公室岗位。
输出：Markdown 候选清单，供人工勾选；原始污染姓名不写入产物。
"""
from __future__ import annotations

import csv
import io
import re
import subprocess
from collections import defaultdict
from datetime import datetime
from pathlib import Path

DB = "mes_shard_01"
TENANT = "11111111-1111-4111-8111-111111111111"
OUT = Path(__file__).with_name("IM-试点人员候选清单.md")
PSQL = "/Users/ddt/pgenv18/bin/psql"

SQL = f"""
WITH real_emp AS (
  SELECT id, code, name, department_id
  FROM employee
  WHERE tenant_id = '{TENANT}' AND status = 'active'
    AND department_id <> (SELECT id FROM department WHERE tenant_id = '{TENANT}' AND code = 'LEGACY_DEFAULT_department')
),
valid_ea AS (
  SELECT DISTINCT ON (employee_id) employee_id, position_id
  FROM employment_assignment
  WHERE tenant_id = '{TENANT}'
    AND valid_from <= CURRENT_DATE AND (valid_to IS NULL OR valid_to >= CURRENT_DATE)
  ORDER BY employee_id, CASE assignment_kind WHEN 'primary' THEN 0 WHEN 'concurrent' THEN 1 ELSE 2 END
),
cand AS (
  SELECT r.code AS staff_no, r.name AS raw_name,
         d.code AS dept_code, d.name AS dept_name, p.name AS pos
  FROM real_emp r
  JOIN valid_ea v ON v.employee_id = r.id
  JOIN department d ON d.id = r.department_id
  JOIN "position" p ON p.id = v.position_id
)
SELECT staff_no, raw_name, dept_code, dept_name, pos
FROM cand
WHERE pos ~ '(主管|经理|主任|班长|组长|科长|董事长|总经理|人事|行政|会计|出纳|统计|文员|行销|采购|专员|助理|MES系统支持|项目工程师|技术工程师|质量工程师)'
ORDER BY dept_code, pos, staff_no
"""

HAN = re.compile(r"[\u4e00-\u9fa5·]+")
MANAGE = re.compile(r"(主管|经理|主任|班长|组长|科长|董事长|总经理)")


def clean_name(raw: str) -> str:
    """从污染串提取可读姓名；只用于展示，原始值留在库里。"""
    parts = [p for p in HAN.findall(raw) if p]
    if not parts:
        return raw[:4]
    first = parts[0]
    return first[:4] if len(first) > 4 else first


def main() -> None:
    url = f"postgres://mrpmes@127.0.0.1:5432/{DB}"
    proc = subprocess.run(
        [PSQL, url, "-P", "pager=off", "-c", f"COPY ({SQL.strip()}) TO STDOUT WITH CSV HEADER"],
        capture_output=True, text=True, check=True,
    )
    rows = list(csv.DictReader(io.StringIO(proc.stdout)))
    if not rows:
        raise SystemExit("候选为空，请检查 SQL 口径")

    groups: dict[str, list[dict]] = defaultdict(list)
    for r in rows:
        r["clean"] = clean_name(r["raw_name"])
        r["cat"] = "管理" if MANAGE.search(r["pos"]) else "办公室/职能"
        r["im_id"] = f"m_{r['staff_no']}"
        groups[(r["dept_code"], r["dept_name"])].append(r)

    n_manage = sum(1 for r in rows if r["cat"] == "管理")
    n_office = len(rows) - n_manage
    lines: list[str] = [
        "# IM 试点人员候选清单（待勾选）",
        "",
        f"> 生成时间：{datetime.now():%Y-%m-%d %H:%M}　数据源：`{DB}`（只读）　租户：`{TENANT}`",
        ">",
        "> 本清单仅供你勾选真实人员；**本次演练仍使用虚拟测试人**（m_1001 张三 / m_1002 李四），不导入真实账号。",
        "",
        "## 一、筛选口径",
        "",
        "| 条件 | 口径 |",
        "| --- | --- |",
        "| 员工状态 | `employee.status = active` |",
        "| 真实科室 | `employee.department_id` 非 `LEGACY_DEFAULT_department` |",
        "| 当前任职 | `employment_assignment.valid_from <= 今天` 且 `valid_to IS NULL 或 >= 今天`；一人多条时取 primary 优先 |",
        "| 岗位范围 | 岗位名含 管理（主管/经理/主任/班长/组长/科长/总经理/董事长）或 办公室职能（人事/行政/会计/出纳/统计/文员/行销/采购/专员/助理/工程师） |",
        "",
        f"交集共 **364 人**，其中管理/办公室候选 **{len(rows)} 人**（管理 {n_manage} / 办公室职能 {n_office}），覆盖 **{len(groups)} 个部门**。",
        "",
        "## 二、建群建议（按部门，每群 2-3 人）",
        "",
        "★ 最佳：按**部门**建群（不是按岗位），因为你 28 人分散在 13 个部门，部门群天然对应真实协作单元；每群从下表勾 2-3 人即可。",
        "",
        "| 群名建议 | 部门 | 候选人数 | 建议取人数 |",
        "| --- | --- | ---: | ---: |",
    ]
    for (code, name), members in sorted(groups.items()):
        usable = [m for m in members if m["clean"] != "管理员"]
        lines.append(f"| `dept_{code}` | {code} {name} | {len(usable)} | {min(3, len(usable))} |")
    lines += [
        "",
        "> 说明：其余部门（仓库子库、外协、虚拟部门等）在交集内无管理/办公室人员，暂不建群；如需覆盖全部 46 个部门，需另行放宽人员范围。",
        "",
        "## 三、候选人明细（请勾选）",
        "",
        "> 姓名为**清洗后**展示值；库内保留原始值。勾选列填 `√`。",
        "",
    ]
    for (code, name), members in sorted(groups.items()):
        lines += [f"### {code} {name}", "", "| √ | 工号 | 姓名 | 岗位 | 类别 | 建议 IM identifier |", "| --- | --- | --- | --- | --- | --- |"]
        for m in sorted(members, key=lambda x: (x["cat"] != "管理", x["pos"])):
            flag = "（占位账号，建议排除）" if m["clean"] == "管理员" else ""
            lines.append(f"|  | `{m['staff_no']}` | {m['clean']}{flag} | {m['pos']} | {m['cat']} | `{m['im_id']}` |")
        lines.append("")

    lines += [
        "## 四、待你确认的三件事",
        "",
        "1. **选人**：在上面表格勾选（每部门 2-3 人），或直接在群里指定人选。",
        "2. **IM 标识策略**：当前方案 identifier = `m_` + 工号，昵称 = 清洗后姓名。若要改成微信号，需先建「微信号 ↔ MES 工号」绑定（见下文）。",
        "3. **建群范围**：先按上述 13 个部门建群，还是必须覆盖全部 46 个部门？",
        "",
        "## 五、命名与脱敏约定（对应你的第 2、3、6 点）",
        "",
        "- **库层保留真实**：`employee.name` 原值不动；敏感字段在 `employee_private.identity_ref / contact_ref / social_insurance_ref`（外部引用，非明文）。",
        "- **展示层脱敏**：页面与 IM 昵称只出清洗后姓名；手机号/身份证/银行卡等不进入前端与聊天记录。",
        "- **IM 昵称** = 清洗后姓名（你第 6 点）；identifier 当前 = `m_` + 工号。",
        "- **微信号扩展**：库里目前**没有** `wechat/openid/unionid` 字段；`user_account` 有 `identity_subject` 可承接外部身份。已有 `StaffBindingService`（工号 ↔ imUserId 双向唯一）是绑定基础，扩展到微信需加 `channel='wechat'` + `externalId`，扫码登录再接 OAuth。",
        "- **个税用户名**：库里没有独立「个税用户名」字段；实名相关只有 `employee_private.identity_ref` 等加密引用，不是 IM 显示名。",
        "",
    ]
    OUT.write_text("\n".join(lines), encoding="utf-8")
    print(f"written: {OUT}  ({len(rows)} candidates, {len(groups)} depts)")


if __name__ == "__main__":
    main()

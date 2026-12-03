#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
汇总 911 承接缺口报告（只读，不改任何库表）。

输入：
  tasknet/911-承接缺口列清单.csv   load_911.mjs --gap-csv 真实口径逐表缺口
  tasknet/911-全量干跑.log         load_911.mjs 全量 dry-run 逐表统计
  cloud/db/baseline-161/model-proposal.json  冻结契约（取域/类型/约束）

输出：
  tasknet/911-承接缺口清单.md       按域/按表的阻塞清单
  tasknet/911-可承接表清单.csv      可写入实体表的老表清单（阶段化承接范围）

口径纪律：
  - 只覆盖「老库有数据的 182 张来源表」；733 张无老来源的新设计表本就不承接老数据，
    不计缺口（坑 25：不能把整个 911 契约的非空列都当缺口，否则结论会从 129 张膨胀到 911 张）。
  - 缺口列来自导入器真实判定（MIGRATION_FILL / CELL_FILL / FK 锚点已排除），
    不在本脚本里另算一遍，避免两套口径漂移（坑 23）。
"""
import csv
import json
import os
import re
import collections

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
MODEL = os.path.join(ROOT, "cloud/db/baseline-161/model-proposal.json")
GAP_CSV = os.path.join(ROOT, "tasknet/911-承接缺口列清单.csv")
DRY_LOG = os.path.join(ROOT, "tasknet/911-全量干跑.log")
OUT_MD = os.path.join(ROOT, "tasknet/911-承接缺口清单.md")
OUT_OK = os.path.join(ROOT, "tasknet/911-可承接表清单.csv")

DRY_RE = re.compile(r"^\[dry\] (\S+): 源 (\d+) / 主表 (\S+) / 实体 (\d+) / 旁表 (\d+) / 未映射 (\d+)$")


def first_enum(expression):
    m = re.search(r"IN \('([^']+)'", str(expression))
    if m:
        return m.group(1)
    if "~ '" in str(expression):
        return "正则约束"
    return ""


def main():
    model = json.load(open(MODEL, encoding="utf-8"))
    tables = {t["name"]: t for t in model["tables"]}

    stats = {}
    for line in open(DRY_LOG, encoding="utf-8"):
        m = DRY_RE.match(line.strip())
        if not m:
            continue
        src, n, main, ent, attr, unm = m.groups()
        stats[src] = dict(src_rows=int(n), main=main if main != "-" else "",
                          entity=int(ent), attr=int(attr), unmapped=int(unm))

    gaps = list(csv.DictReader(open(GAP_CSV, encoding="utf-8-sig")))
    ok = []
    blocked = []
    no_main = []
    for src, v in sorted(stats.items()):
        rec = {"老表": src, "源行数": v["src_rows"], "主表": v["main"],
               "实体行数": v["entity"], "旁表行数": v["attr"], "未映射行数": v["unmapped"]}
        if not v["main"]:
            no_main.append(rec)
        elif v["entity"] > 0:
            ok.append(rec)
        else:
            blocked.append(rec)

    with open(OUT_OK, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=["老表", "源行数", "主表", "实体行数", "旁表行数", "未映射行数"])
        w.writeheader()
        w.writerows(ok)

    # 缺口按实体表 / 域 / 动作归类
    by_entity = collections.defaultdict(list)
    for g in gaps:
        by_entity[g["实体表"]].append(g)
    by_domain = collections.defaultdict(lambda: {"entities": set(), "cols": 0, "occ": 0})
    action_count = collections.Counter()
    src_rows = {rec["老表"]: rec["源行数"] for rec in blocked + ok + no_main}
    for g in gaps:
        ent, cn = g["实体表"], g["缺失列"]
        t = tables.get(ent, {})
        col = next((c for c in t.get("columns", []) if c["name"] == cn), {})
        enums = []
        for chk in t.get("check_constraints") or []:
            if cn in (chk.get("columns") or []):
                v = first_enum(chk.get("expression"))
                if v:
                    enums.append(v)
        fk = next((f for f in t.get("foreign_keys") or []
                   if cn in (f.get("columns") or [])), None)
        typ = col.get("type", "")
        if enums and all("IN (" in str(c.get("expression")) for c in t.get("check_constraints", [])
                         if cn in (c.get("columns") or [])):
            action = "可安全默认(枚举首值 %s)" % enums[0]
        elif fk:
            action = "需锚点主数据(FK→%s)" % fk.get("target")
        elif typ.startswith(("numeric", "int", "decimal", "float", "bigint")):
            action = "需业务确认(金额/数量不可猜0)"
        elif typ.startswith(("timestamp", "date")):
            action = "可显式迁移时间(锚点)"
        elif enums:
            action = "需业务确认(正则约束)"
        else:
            action = "需业务确认(无来源)"
        g["建议动作"] = action
        action_count[action] += 1
    # 坑 26：同一老行可能缺多个列，直接累加「出现次数」会把 139 万行放大成几百万，
    # 按域的影响规模必须按老表去重后求和（每张老表只计一次源行数）。
    domain_src = collections.defaultdict(set)
    for ent, arr in by_entity.items():
        dom = tables.get(ent, {}).get("domain") or "(无域)"
        by_domain[dom]["entities"].add(ent)
        by_domain[dom]["cols"] += len(arr)
        for g in arr:
            domain_src[dom].add(g["老表"])
    for dom, srcset in domain_src.items():
        by_domain[dom]["occ"] = sum(src_rows.get(s, 0) for s in srcset)

    lines = [
        "# 911 数据承接缺口清单（真实干跑口径，只读产出）",
        "",
        "> 口径：由 `load_911.mjs --gap-csv` 全量干跑（1,391,100 行）直接产出，",
        "> 与导入器真实判定完全一致；`MIGRATION_FILL`/`CELL_FILL`/FK 锚点已排除。",
        "> 只覆盖老库有数据的 182 张来源表——733 张无老来源的新设计表本来就不承接老数据，不计缺口。",
        "> 逐列明细：`911-承接缺口列清单.csv`；可承接范围：`911-可承接表清单.csv`；",
        "> 全量干跑原始日志：`911-全量干跑.log`。",
        "",
        "## 总览",
        "",
        "| 分类 | 老表数 | 说明 |",
        "|---|---:|---|",
        "| 可承接实体行 | %d | 已进入阶段化承接范围 |" % len(ok),
        "| 阻塞（实体 0） | %d | 老数据暂留旁表+快照，待码值确认 |" % len(blocked),
        "| 无主表映射 | %d | 老表在列级台账里无目标实体 |" % len(no_main),
        "",
        "| 指标 | 数值 |",
        "|---|---:|",
        "| 缺口列次（老表×实体表×列） | %d |" % len(gaps),
        "| 涉及实体表 | %d |" % len(by_entity),
        "| 涉及老表 | %d |" % len({g["老表"] for g in gaps}),
        "",
        "## 按域汇总（阻塞缺口）",
        "",
        "| 域 | 涉及实体表 | 缺口列次 | 涉及老表源行数(去重) |",
        "|---|---:|---:|---:|",
    ]
    for d, v in sorted(by_domain.items(), key=lambda x: -x[1]["cols"]):
        lines.append("| %s | %d | %d | %d |" % (d, len(v["entities"]), v["cols"], v["occ"]))
    lines += ["", "## 阻塞表（%d 张，按源行数排序 TOP30）" % len(blocked), "",
              "| 老表 | 源行数 | 主表 | 缺失列（前 5） |", "|---|---:|---|---|"]
    gap_by_src = collections.defaultdict(list)
    for g in gaps:
        gap_by_src[g["老表"]].append(g)
    for rec in sorted(blocked, key=lambda x: -x["源行数"])[:30]:
        cols = [x["实体表"] + "." + x["缺失列"] for x in gap_by_src.get(rec["老表"], [])][:5]
        lines.append("| %s | %d | %s | %s |" % (rec["老表"], rec["源行数"], rec["主表"], ", ".join(cols)))
    lines += ["", "## 缺口列频次 TOP30", "", "| 实体表.列 | 出现的老表数 | 受影响源行数 |", "|---|---:|---:|"]
    cnt = collections.defaultdict(lambda: [0, 0])
    for g in gaps:
        k = g["实体表"] + "." + g["缺失列"]
        cnt[k][0] += 1
        cnt[k][1] += int(g["出现次数"])
    for k, (tabs, occ) in sorted(cnt.items(), key=lambda x: -x[1][1])[:30]:
        lines.append("| %s | %d | %d |" % (k, tabs, occ))
    lines += ["", "## 下一步（需人工确认的动作分类）", ""]
    for a, n in action_count.most_common():
        lines.append("- %s：%d 列次" % (a, n))
    lines += [
        "",
        "本轮不猜值、不补假数据。按域把清单交给业务确认码值/默认值后，",
        "再决定是否扩大承接范围；在此之前正式库不建 911、不跑批量导入。",
    ]

    with open(OUT_MD, "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")

    print("可承接", len(ok), "阻塞", len(blocked), "无主表", len(no_main),
          "缺口列次", len(gaps), "实体表", len(by_entity))
    print("输出", OUT_MD, OUT_OK)


if __name__ == "__main__":
    main()

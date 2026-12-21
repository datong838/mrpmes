#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""生成阶段⑤的两份台账（只读冻结件，可重跑，不写库）

产出：
  tasknet/911-数据承接台账.csv          178 行（911 中声明 legacy_tables 的表逐表）
  tasknet/911-临时表作用承接台账.csv     6 类作用 / 11 张 temp（+2 张已承接 mold 参照）

输入（全部只读）：
  cloud/db/baseline-161/model-proposal.json
  tasknet/收尾探查-承接台账.csv          182 行（老表 → 新表，含行数/拆分基数）
  tasknet/收尾探查-列级承接台账.csv      2,566 行（逐列 A/B/C 档）

🐞 踩坑记录（2026-12-01）
  坑 1：legacy_tables 里有一条中文描述「供应商直发委外业务能力」，不是表名。
        不去重会在 join 时静默漏表 / 误建假映射；本脚本用 REAL_LEGACY 白名单剔除并记录。
  坑 2：178（911 声明表数）≠ 177（台账目标表数）≠ 172（覆盖老表数），三个口径不可混。
  坑 3：C 档列没有目标表字段（值=EXTENSION），1:N 拆分时按"主承接表"归属：
        取该老表 A/B 列目标表中频次最高者；没有 A/B 列时取台账第一张目标表。
        这是旁表 entity_table 的归属规则，不进 911 表结构。
  坑 4：CSV 带 UTF-8 BOM，读取必须 utf-8-sig，否则首列名变成 \\ufeff 开头。
  坑 5：旧探查文档写于"全建 911"拍板之前，其中"911 不作承接目标"的口径已作废；
        本脚本一律以冻结 model-proposal.json 的 legacy_tables 为表级权威。
"""
from __future__ import annotations

import csv
import json
import os
from collections import Counter, defaultdict

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
MODEL = os.path.join(ROOT, "cloud/db/baseline-161/model-proposal.json")
LEDGER182 = os.path.join(ROOT, "tasknet/散文件归档-20261221/收尾探查族/收尾探查-承接台账.csv")
COLS2566 = os.path.join(ROOT, "tasknet/散文件归档-20261221/收尾探查族/收尾探查-列级承接台账.csv")
OUT_LOAD = os.path.join(ROOT, "tasknet/911-数据承接台账.csv")
OUT_TEMP = os.path.join(ROOT, "tasknet/911-临时表作用承接台账.csv")

# 中文描述误入 legacy_tables，不是老表名
PSEUDO_NAMES = {"供应商直发委外业务能力"}

# 11 张 temp 的作用承接（与 911-临时表作用承接设计.md 一一对应）
TEMP_DESIGN = [
    ("A 字典标准化", "temp_color", 34, 4, "颜色改名映射（20 真改名 + 14 原名即新名）", "dictionary_entry + color_alias 转换规则", "dictionary_entry"),
    ("A 字典标准化", "tempGyDetails", 240, 5, "工序明细字典（gydm/gymc）", "dictionary_entry（process），与 colorGy 去重", "dictionary_entry"),
    ("A 字典标准化", "temp_delygxx", 256, 3, "离职/临时员工名单（256 人已在 pubygxx）", "employee.status=left_on + employee_identifier", "employee"),
    ("B 价格匹配", "temp_pmPrice", 3036, 4, "工序单价输入（cpgy → price）", "process_commercial_price（route_step 粒度）", "process_commercial_price"),
    ("B 价格匹配", "temp_pmPricePass", 15933, 10, "匹配运行结果，matchLevle 1~8 是置信度", "process_commercial_price / process_price_sync(_item)，等级作质量证据", "process_commercial_price"),
    ("C 期初快照", "temp_store", 1051, 14, "一次性库存盘点（与正式余额只重合 16/732）", "stock_count + stock_count_line，禁止直写余额", "stock_count"),
    ("C 期初快照", "temp_yfkqc", 844, 13, "应付期初 88 + 付款/开票 756", "cash_account_opening + payment", "cash_account_opening"),
    ("C 期初快照", "temp_sbxx", 82, 7, "设备初始化批次", "equipment（不编造产能字段）", "equipment"),
    ("D 订单中间态", "temp_formalOrder", 2958, 6, "正式订单产品清单（订单行子集）", "sales_order_line + item / dictionary_entry", "sales_order_line"),
    ("D 订单中间态", "temp_preOrder", 822, 7, "预订单产品清单", "demand_request（source_key 幂等）", "demand_request"),
    ("D 订单中间态", "temp_order", 47, 21, "订单拆分/转发映射，wfddbh 全空", "demand_conversion + draft_line_mapping", "demand_conversion"),
]
# 已被 911 承接的模具临时表（参照范本，不进未承接分母）
MOLD_REFERENCE = [
    ("E 模具（已承接）", "tempMjxx", 1692, 15, "模具导入暂存", "合并进 mold", "mold"),
    ("E 模具（已承接）", "tempMjxx2", 1693, 15, "模具导入暂存", "合并进 mold", "mold"),
]


def read_csv(path):
    with open(path, encoding="utf-8-sig", newline="") as fh:
        return list(csv.DictReader(fh))


def main() -> int:
    model = json.load(open(MODEL, encoding="utf-8"))
    tables = {t["name"]: t for t in model["tables"]}
    l182 = {r["老表"]: r for r in read_csv(LEDGER182)}
    cols = read_csv(COLS2566)

    # 老表 → 台账目标表列表；老表 → 行数
    targets_of = {}
    for name, r in l182.items():
        targets_of[name] = [x.strip() for x in (r.get("新模型落位(911表)") or "").split("|") if x.strip()]

    # 老表 → A/B 列目标表频次（用于推断主承接表）
    ab_by_src = defaultdict(Counter)
    c_by_src = Counter()
    ab_by_target = Counter()
    for r in cols:
        src, grade, tgt = r["老表"], r["档"], r["目标表"]
        if grade in ("A", "B"):
            ab_by_src[src][tgt] += 1
            ab_by_target[tgt] += 1
        elif grade == "C":
            c_by_src[src] += 1

    def main_target(src):
        if ab_by_src[src]:
            return ab_by_src[src].most_common(1)[0][0]
        ts = targets_of.get(src) or []
        return ts[0] if ts else ""

    # 目标表 → 继承的 C 档列数（旁表归属）
    c_by_main = Counter()
    for src, n in c_by_src.items():
        mt = main_target(src)
        if mt:
            c_by_main[mt] += n

    declared = {n: list(t.get("legacy_tables") or [])
                for n, t in tables.items() if t.get("legacy_tables")}
    rows_out = []
    stats = Counter()
    pseudo_hits = []
    for name in sorted(declared):
        t = tables[name]
        raw_srcs = declared[name]
        srcs = [x for x in raw_srcs if x not in PSEUDO_NAMES]
        real_srcs = [s for s in srcs if s in l182]
        missing = [s for s in srcs if s not in l182]
        for s in raw_srcs:
            if s in PSEUDO_NAMES:
                pseudo_hits.append((name, s))
        src_rows = sum(int(l182[s]["记录数"]) for s in real_srcs)
        cards = sorted({l182[s]["承接方式"] for s in real_srcs})
        grade_ab = ab_by_target[name]
        c_inherit = c_by_main[name]
        if not real_srcs:
            status = "无真实老表来源（伪名剔除）"
            stats["no_real_source"] += 1
        elif missing:
            status = "部分老表未命中台账:" + "|".join(missing)
            stats["partial_missing"] += 1
        else:
            status = "待承接"
            stats["ready"] += 1
        rows_out.append({
            "table": name,
            "domain": t.get("domain") or "",
            "legacy_tables": "|".join(srcs),
            "real_legacy_tables": "|".join(real_srcs),
            "legacy_rows": src_rows,
            "split_cardinality": "|".join(cards),
            "mapped_ab_cols": grade_ab,
            "grade_A": sum(1 for r in cols if r["目标表"] == name and r["档"] == "A"),
            "grade_B": sum(1 for r in cols if r["目标表"] == name and r["档"] == "B"),
            "inherited_C_cols": c_inherit,
            "physical_scope": "control_plane" if (t.get("physical_scope") or "") == "control_plane" else "tenant_shard",
            "status": status,
            "notes": "C档列按主承接表归属旁表；11张temp与1条伪名不进分母" if c_inherit else "",
        })

    fields = ["table", "domain", "legacy_tables", "real_legacy_tables", "legacy_rows",
              "split_cardinality", "mapped_ab_cols", "grade_A", "grade_B",
              "inherited_C_cols", "physical_scope", "status", "notes"]
    with open(OUT_LOAD, "w", encoding="utf-8-sig", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=fields)
        w.writeheader()
        w.writerows(rows_out)

    temp_fields = ["category", "legacy_table", "rows", "columns", "role", "承接目标", "primary_entity_table", "new_table_created", "对账分母"]
    with open(OUT_TEMP, "w", encoding="utf-8-sig", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=temp_fields)
        w.writeheader()
        for cat, tab, nrow, ncol, role, target, ent in TEMP_DESIGN:
            w.writerow(dict(zip(temp_fields, [cat, tab, nrow, ncol, role, target, ent, "否", "否"])))
        for cat, tab, nrow, ncol, role, target, ent in MOLD_REFERENCE:
            w.writerow(dict(zip(temp_fields, [cat, tab, nrow, ncol, role, target, ent, "否", "否（已由 mold 承接）"])))

    temp_rows = sum(x[2] for x in TEMP_DESIGN)
    mold_rows = sum(x[2] for x in MOLD_REFERENCE)
    print("=== ⑤台账生成闸门 ===")
    print("911 声明 legacy_tables 的表:", len(declared))
    print("台账行数:", len(rows_out), "| 待承接", stats["ready"], "| 无真实来源", stats["no_real_source"])
    print("伪名命中:", pseudo_hits)
    print("11 temp 行数:", temp_rows, "| mold 参照行数:", mold_rows)
    print("列级 A/B 落表:", len([r for r in cols if r["档"] in ("A", "B")]))
    print("产出:", os.path.relpath(OUT_LOAD, ROOT), "|", os.path.relpath(OUT_TEMP, ROOT))
    assert len(rows_out) == 178, "178 行闸门失败"
    assert temp_rows == 25303, "temp 行数闸门失败"
    assert len(pseudo_hits) == 1, "伪名剔除数应为 1"
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

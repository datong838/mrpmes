#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
build_enums.py —— 生成 out/enums.json（vd-004 的机器可读产出）。

每条 = 一处枚举核对，含：
  table / column / type / default_sql / literals / source / status   ← 任务要求的字段
  另加：desc / desc_literals / check_ref（证据指针）/ draft_*（稿中位置）/ mapping

status 口径（任务规定）：
  verified —— CHECK 约束给出了封闭字面量集合，可按原值实现
  partial  —— 源里只给了举例或中文描述，没有封闭集合，实现前仍需确认
  missing  —— 源里没有这一列（或整张表）

mapping 另有一层，只描述"稿中那个词对不对得上"：
  exact —— 稿中括号里就写了原值，且该原值在 literals 内
  none  —— 稿中写的是空态词（待采集/未绑定/空），不是枚举值
  gap   —— 稿中写了值，但 literals 里没有它
  infer —— 稿中只写中文，按语义推到唯一原值（需人确认）
"""
import json
from pathlib import Path

import enum_probe as P

OUT = Path(__file__).parent / "out"
TABLES = Path(P.SRC)

# ── 稿中位置：段号/代号/段名/标签/渲染值 ──────────────────────────────
# 由 extract_from_draft.py 从 02-设计稿-same-object-chain.html 抽出后固化，
# 避免本脚本再依赖设计稿（本包不放宽写界）。
DRAFT = {
    "order_commitment_series.lifecycle_state": dict(stage=3, code="SAL-03", name="订单确认", label="承诺批次状态", value="在册（active）"),
    "customer_quote_line.price_mode": dict(stage=2, code="SAL-02", name="报价", label="计价模式", value="固定单价（fixed_unit）"),
    "financial_document_line.billing_mode": dict(stage=12, code="FIN-01", name="结算", label="计价模式", value="按量（quantity）"),
    "resource_execution_phase.kind": dict(stage=8, code="SHOP-01", name="现场执行", label="阶段物理语义分类", value="生产（production）"),
    "production_source_origin.source_kind": dict(stage=5, code="PLN-01", name="生产来源", label="出生来源种类", value="销售订单（sales_order）"),
    "quality_observation.observation_kind": dict(stage=10, code="QLT-01/02", name="检验", label="测量/缺测/NA种类", value="待采集"),
    "quality_sample_piece_control.physical_status": dict(stage=10, code="QLT-01/02", name="检验", label="物理状态", value="待采集（批次未绑定）"),
    "quality_sample_piece_control.custody_status": dict(stage=10, code="QLT-01/02", name="检验", label="保管状态", value="待采集（未入留样柜）"),
    "quality_measurement_attempt_piece_outcome.physical_effect": dict(stage=10, code="QLT-01/02", name="检验", label="逐件物理效果", value="待采集"),
    "production_report_line_data.quality_status": dict(stage=9, code="SHOP-02", name="报工", label="报告质量标签", value="待检"),
    # 范围外补充（同一类缺陷，顺手核到，见汇报附录）
    "demand_request.kind": dict(stage=1, code="SAL-01", name="需求", label="需求类型", value="常规订单"),
    "engineering_bundle_control.state": dict(stage=4, code="ENG-01/02", name="规格与路线", label="整包控制状态", value="已发布"),
    "bom_revision.structure_kind": dict(stage=4, code="ENG-01/02", name="规格与路线", label="BOM结构种类", value="单层"),
    "schedule_simulation.state": dict(stage=6, code="PLN-02", name="排程发布", label="仿真状态", value="可行"),
    "delivery.shipment_kind": dict(stage=11, code="WH-04", name="发货出库", label="普通/直发种类", value="普通发货（待确认）"),
    "delivery_notice.state": dict(stage=11, code="WH-04", name="发货出库", label="通知状态", value="已批准 / 部分履约 / 已履约 / 已关闭 / 已取消（当前：草稿）"),
    "customer_quote_line.tax_basis": dict(stage=2, code="SAL-02", name="报价", label="税口径", value="不含税"),
    # 稿中未使用（只出现在源里）
    "inspection.status": None,
    "inspection.decision": None,
    "inspection_result.result": None,
    # 第 2/3 项的定位产物
    "order_commitment_series.price_mode": None,
    "billing_source.billing_mode": None,
    "billing_price_snapshot.billing_mode": None,
    "tax_document_line.billing_mode": None,
    "tax_debt_allocation.billing_mode": None,
    "tax_credit_allocation.billing_mode": None,
}

# 稿中词 → 原值的判定。只写结论，不猜。
MAPPING = {
    "order_commitment_series.lifecycle_state": ("exact", "active", "稿中括号已写 active；retired（退役）稿中未渲染"),
    "customer_quote_line.price_mode": ("exact", "fixed_unit", "稿中括号已写 fixed_unit"),
    "financial_document_line.billing_mode": ("exact", "quantity", "稿中括号已写 quantity；amount_only 稿中未渲染"),
    "resource_execution_phase.kind": ("exact", "production", "稿中括号已写 production"),
    "production_source_origin.source_kind": ("exact", "sales_order", "稿中括号已写 sales_order"),
    "quality_observation.observation_kind": ("none", None, "「待采集」不是枚举值，是空态；measured/missing/not_applicable 都不等于它"),
    "quality_sample_piece_control.physical_status": ("none", None, "同上；available/consumed/reserved/unknown/unusable 无一对应"),
    "quality_sample_piece_control.custody_status": ("none", None, "同上；disposed/in_operation/in_storage/transferred_out/unknown 无一对应"),
    "quality_measurement_attempt_piece_outcome.physical_effect": ("gap", None, "「待采集」有 not_started / unknown 两个候选，语义不同，须产品定后写入"),
    "production_report_line_data.quality_status": ("infer", "pending", "「待检」= 未出结论，对应 pending（默认值也是 pending）"),
    "demand_request.kind": ("gap", None, "「常规订单」不在源给的四个中文词（预测/授权备货/样品/正式申请）里"),
    "engineering_bundle_control.state": ("infer", "published", "「已发布」→ published"),
    "bom_revision.structure_kind": ("infer", "legacy_flat", "「单层」→ legacy_flat（另一值 fixed_nested 是多层）；legacy 前缀含义需确认"),
    "schedule_simulation.state": ("infer", "feasible", "「可行」→ feasible"),
    "delivery.shipment_kind": ("infer", "notice", "「普通发货」→ notice（另一值 direct 是直发）；稿中自带「待确认」"),
    "delivery_notice.state": ("gap", None, "原值 5 项无「草稿」；稿中「当前：草稿」在原枚举里不存在"),
    "customer_quote_line.tax_basis": ("infer", "exclusive", "「不含税」→ exclusive"),
    "inspection.status": ("unused", None, "稿中未引用该列"),
    "inspection.decision": ("unused", None, "稿中未引用该列"),
    "inspection_result.result": ("unused", None, "稿中未引用该列"),
    # 定位产物：这些列稿中不渲染，只用来证明"这一列在别的表口径一致 / 这一列根本不存在"
    "order_commitment_series.price_mode": ("absent", None, "该表 13 列中无任何价格列；计价模式在 customer_quote_line，不在承诺批次上"),
    "billing_source.billing_mode": ("sibling", None, "稿中未使用；同列另一张表"),
    "billing_price_snapshot.billing_mode": ("sibling", None, "稿中未使用；同列另一张表"),
    "tax_document_line.billing_mode": ("sibling", None, "稿中未使用；同列另一张表"),
    "tax_debt_allocation.billing_mode": ("sibling", None, "稿中未使用；同列另一张表"),
    "tax_credit_allocation.billing_mode": ("sibling", None, "稿中未使用；同列另一张表"),
}

# 本包必须逐条处理的 6 组（顺序与任务包一致）
REQUIRED = [
    ("1", ["order_commitment_series.lifecycle_state"]),
    # 第 2 项：任务包写的 order_commitment_series.price_mode 在源里不存在（该表只有 13 列，
    # 无任何价格列）。稿中真正渲染的计价模式是 customer_quote_line.price_mode。
    # 两条都记，前者 missing，后者 verified —— 不把"找不到"改写成"不用核"。
    ("2", ["order_commitment_series.price_mode",
           "customer_quote_line.price_mode"]),
    # 第 3 项：billing_mode 在 6 张表都有，稿中只用 financial_document_line 那一处。
    # 6 张全核，证明"同一列在不同表口径一致"。
    ("3", ["financial_document_line.billing_mode",
           "billing_source.billing_mode",
           "billing_price_snapshot.billing_mode",
           "tax_document_line.billing_mode",
           "tax_debt_allocation.billing_mode",
           "tax_credit_allocation.billing_mode"]),
    ("4", ["resource_execution_phase.kind"]),
    ("5", ["production_source_origin.source_kind"]),
    ("6", ["production_report_line_data.quality_status",
           "quality_observation.observation_kind",
           "quality_sample_piece_control.physical_status",
           "quality_sample_piece_control.custody_status",
           "quality_measurement_attempt_piece_outcome.physical_effect",
           "inspection.status", "inspection.decision", "inspection_result.result"]),
]

APPENDIX = ["demand_request.kind", "engineering_bundle_control.state", "bom_revision.structure_kind",
            "schedule_simulation.state", "delivery.shipment_kind", "delivery_notice.state",
            "customer_quote_line.tax_basis"]

GROUP_OF = {}
for gid, refs in REQUIRED:
    for r in refs:
        GROUP_OF[r] = gid
for r in APPENDIX:
    GROUP_OF[r] = "A"


def check_ref(model, table_name, column):
    """给出可点回去的证据指针：tables[i].check_constraints[j]"""
    for i, t in enumerate(model["tables"]):
        if t["name"] != table_name:
            continue
        refs = []
        for j, cc in enumerate(t.get("check_constraints") or []):
            e = cc.get("expression") or ""
            if column in (cc.get("columns") or []) or column in e:
                refs.append(f"tables[{i}].check_constraints[{j}]")
        return {"table_index": i, "check_constraints": refs}
    return None


def scan_column(model, column):
    """全库扫同名同名列（用于"先定位在哪张表"）"""
    out = []
    for i, t in enumerate(model["tables"]):
        col = next((c for c in t.get("columns") or [] if c["name"] == column), None)
        if col is None:
            continue
        _, lits = P.checks_for(t, column)
        cr = check_ref(model, t["name"], column)
        out.append({
            "table": t["name"], "title": t.get("title"), "table_index": i,
            "type": col["type"], "default_sql": col["default_sql"],
            "description": col["description"], "literals": lits,
            "status": "verified" if lits else "partial",
            "evidence": cr,
        })
    return out


def quality_inventory(model):
    """检验/质量域所有"带 CHECK 字面量"的字符串列。

    为什么要全扫：任务第 6 项说"可能不止一处"。实测确实不止 —— 而是 100+ 处。
    全量落盘，汇报里只展开稿中真正渲染的那几个，避免汇报变成倾倒。
    """
    out = []
    for i, t in enumerate(model["tables"]):
        n = t["name"]
        if not any(k in n for k in ("inspection", "quality")):
            continue
        for c in t.get("columns") or []:
            if not (c.get("type") or "").startswith(("varchar", "text", "char")):
                continue
            _, lits = P.checks_for(t, c["name"])
            if not lits:
                continue
            out.append({
                "table": n, "column": c["name"], "type": c["type"],
                "default_sql": c["default_sql"], "literals": lits,
                "description": c["description"],
                "evidence": check_ref(model, n, c["name"]),
            })
    out.sort(key=lambda x: (x["table"], x["column"]))
    return out


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    model = P.load()
    got_sha = P.sha256(P.SRC)
    rows = []

    for ref, group in GROUP_OF.items():
        r = P.verify(model, ref)
        d = DRAFT.get(ref)
        mp = MAPPING.get(ref, ("unmapped", None, "未登记判定"))
        row = {
            "group": group,
            "table": r["table"],
            "column": r["column"],
            "type": r.get("type"),
            "default_sql": r.get("default_sql"),
            "literals": r.get("check_literals") or [],
            "source": "docs/dbmodule/新MES数据库模型方案/模型整合工作稿/"
                      "对象目录商品161联合精简候选516/model-proposal.json",
            "status": r["status"],
            "description": r.get("description"),
            "desc_literals": r.get("desc_literals") or [],
            "literal_origin": "check_constraint" if r.get("check_literals") else
                              ("description_only" if r.get("desc_literals") else "none"),
            "evidence": check_ref(model, r["table"], r["column"]),
            "draft": d,
            "draft_mapping": {"kind": mp[0], "literal": mp[1], "why": mp[2]},
        }
        if r["status"] == "missing":
            row["literals"] = []
            row["reason"] = r.get("reason")
            row["siblings"] = r.get("siblings")
        rows.append(row)

    order = {"1": 1, "2": 2, "3": 3, "4": 4, "5": 5, "6": 6, "A": 9}
    rows.sort(key=lambda x: (order.get(x["group"], 8), x["table"], x["column"]))

    payload = {
        "package": "vd-004",
        "generated_from": str(P.SRC),
        "source_sha256": got_sha,
        "source_sha256_expected": P.EXPECTED_SHA,
        "source_unchanged": got_sha == P.EXPECTED_SHA,
        "schema_tables": len(model["tables"]),
        "status_legend": {
            "verified": "CHECK 约束给出封闭字面量集合，可按原值实现",
            "partial": "源只给举例或中文描述，无封闭集合",
            "missing": "源中无此表/此列",
        },
        "count": len(rows),
        "items": rows,
    }
    (OUT / "enums.json").write_text(
        json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    print(f"写入 out/enums.json：{len(rows)} 条")
    print(f"源 sha256 {'一致' if payload['source_unchanged'] else '不一致'}")
    for r in rows:
        print(f"  [{r['group']}] {r['table']}.{r['column']:44} {r['status']:9} "
              f"map={r['draft_mapping']['kind']:7} literals={len(r['literals'])}")

    # ── 三份扫描清单：证明"先定位"真做了，而不是直接抄稿 ──
    bm = scan_column(model, "billing_mode")
    sk = scan_column(model, "source_kind")
    ql = quality_inventory(model)
    (OUT / "billing_mode_scan.json").write_text(
        json.dumps({"column": "billing_mode", "table_count": len(bm), "tables": bm},
                   ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (OUT / "source_kind_scan.json").write_text(
        json.dumps({"column": "source_kind", "table_count": len(sk), "tables": sk},
                   ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (OUT / "quality_enum_inventory.json").write_text(
        json.dumps({"scope": "表名含 inspection/quality 且带 CHECK 字面量的字符串列",
                    "column_count": len(ql), "tables": sorted({x['table'] for x in ql}),
                    "columns": ql}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"  billing_mode 扫到 {len(bm)} 张表；source_kind 扫到 {len(sk)} 张表；"
          f"检验域枚举列 {len(ql)} 个（{len({x['table'] for x in ql})} 张表）")


if __name__ == "__main__":
    main()

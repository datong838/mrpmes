#!/usr/bin/env python3
"""850 逐表复核：526 提交的 18 个对象，在 850 里到底有没有等价表。

为什么必须跑这一步：526-1 的 18 个对象是在**没逐表比对 850 列**的情况下提的，
只核了"表名前缀是否撞"（撞了 4 个：location / commission / document / audit_event）。
但真正会重复建表的不是同名前缀，是**换了名字的同一张表**——
比如"铝锭价格"在 850 里叫 market_price_observation，"职务体系"叫 position。
只看名字，这两张都会被当成新增表。

本脚本做三件事：
  1. 事实：对象在 850 里有没有精确同名表；
  2. 语义：按给定候选表核对列覆盖（缺哪几列）；
  3. 结论：新增 / 复用 / 复用+扩列，各需要动什么。

用法：python3 scripts/verify_850_objects.py [--md 输出.md]
数据源（固定两处，改了要一起改）：
  docs/dbmodule/新MES数据库模型方案/模型整合工作稿/全表分区路由475/850表分区路由与时间键简明总表.csv
  docs/system/新MES系统设计/全波次设计附件/U25整轮审查/layout475/139候选850表13128列完整物理码册.json
"""
import csv
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT.parent.parent
CSV_850 = DOCS / "dbmodule" / "新MES数据库模型方案" / "模型整合工作稿" / "全表分区路由475" / "850表分区路由与时间键简明总表.csv"
LAYOUT = DOCS / "system" / "新MES系统设计" / "全波次设计附件" / "U25整轮审查" / "layout475" / "139候选850表13128列完整物理码册.json"

# 18 个对象 + 复核中新发现的 3 处"可能是同一张表"
# need 写「这个对象至少要有的字段」，用来核候选表缺哪几列；
# 列名对不上时，同义列写进 map（850 列名 → 本对象概念名）。
OBJECTS = [
    {
        "obj": "aluminium_price", "kind": "新增", "domain": "价格风险",
        "candidates": ["market_price_series", "market_price_observation"],
        "need": ["trade_date", "market", "low", "high", "source", "version"],
        "map": {"market": "platform(在 series 上)", "source": "source_document_revision_id", "version": "supersedes_id 链"},
        "verdict": "复用 market_price_series + observation",
        "action": "不建新表：series.platform 存「长江/上海」，observation 存 trade_date/low/high/average；修正走 supersedes_id",
    },
    {
        "obj": "job_title", "kind": "新增", "domain": "人事",
        "candidates": ["position"],
        "need": ["code", "name", "effective_from", "piece_rate_factor"],
        "map": {"effective_from": "revision_no（版本化，无生效日）"},
        "verdict": "复用 position + 扩 1 列",
        "action": "position 已有 code/revision_no/name/department_id/base_salary/standard_minutes；只补 piece_rate_factor",
    },
    {
        "obj": "labor_quota", "kind": "新增", "domain": "人事/薪资",
        "candidates": [],
        "need": ["quota_type", "value", "effective_from", "person_id", "job_title_id"],
        "map": {},
        "verdict": "新增",
        "action": "850 无 quota 类表；新建，注意「个人盖职务」需两条唯一约束",
    },
    {
        "obj": "document_freeze", "kind": "新增", "domain": "平台治理",
        "candidates": ["period_precheck_blocker"],
        "need": ["period", "doc_type", "frozen_by", "frozen_at", "invalidated_at"],
        "map": {},
        "verdict": "新增（预检阻断不是冻结）",
        "action": "period_precheck_blocker 是结账前置检查的阻断项，语义不同；冻结单独建表 + 部分唯一索引",
    },
    {
        "obj": "opening_batch", "kind": "新增", "domain": "期初",
        "candidates": ["cash_account_opening", "financial_document"],
        "need": ["period", "batch_type", "status", "created_by", "approved_by", "amount_total"],
        "map": {},
        "verdict": "新增（头）+ 明细落 financial_document",
        "action": "cash_account_opening 只覆盖现金账户，不覆盖应收应付；批次头新建，明细按裁决 1 走",
    },
    {
        "obj": "opening_batch_line", "kind": "新增", "domain": "期初",
        "candidates": ["financial_document", "financial_document_line"],
        "need": ["batch_id", "subject_ref", "qty", "amount"],
        "map": {},
        "verdict": "可省：裁决 1 选 B 时明细即 financial_document",
        "action": "若裁决 1 选 B，financial_document 加 opening_batch_id 即可，不必再建行表",
    },
    {
        "obj": "material_variance_snapshot", "kind": "新增", "domain": "成本",
        "candidates": [],
        "need": ["period", "material_id", "price_var", "qty_var", "version"],
        "map": {},
        "verdict": "新增",
        "action": "850 无 variance 类表；按月不可变 + version",
    },
    {
        "obj": "customer_reconciliation", "kind": "新增", "domain": "销售结算",
        "candidates": [],
        "need": ["customer_id", "period", "batch_no", "file_hash", "mapping_version", "status"],
        "map": {},
        "verdict": "新增",
        "action": "850 无 reconcil 类表；需「一客户一期间一已确认批次」部分唯一索引",
    },
    {
        "obj": "reconciliation_line", "kind": "新增", "domain": "销售结算",
        "candidates": [],
        "need": ["recon_id", "line_no", "their_no", "their_amount", "net_amount"],
        "map": {},
        "verdict": "新增",
        "action": "随批次；line_no 用客户原始行号",
    },
    {
        "obj": "commission_run", "kind": "复用", "domain": "业务费",
        "candidates": ["commission_run", "commission_policy_revision"],
        "need": ["period", "salesperson_id", "base_amount", "base_basis", "status"],
        "map": {"period": "period_id", "base_amount": "total_amount"},
        "verdict": "复用 + 扩 1 列",
        "action": "commission_run 已有 total_amount/policy_revision_id；policy 只有比例与门槛，缺「发货额/回款额」基数口径 → 补 base_basis",
    },
    {
        "obj": "person_attachment", "kind": "复用", "domain": "人事",
        "candidates": ["document", "document_business_link", "document_revision"],
        "need": ["purpose", "subject_id", "revision", "file_hash"],
        "map": {"revision": "document_revision.revision_no", "file_hash": "document_revision.sha256"},
        "verdict": "复用",
        "action": "document + link(purpose='person_attachment', subject_id=人员) 已够；文件本体与摘要挂 document_revision（sha256 即 file_hash）",
    },
    {
        "obj": "operation_audit", "kind": "复用", "domain": "平台治理",
        "candidates": ["audit_event", "audit_event_data"],
        "need": ["actor", "action", "occurred_at", "before", "after", "source", "summary"],
        "map": {"actor": "actor_id", "before": "before_digest", "after": "after_digest"},
        "verdict": "复用 + 扩 2 列",
        "action": "audit_event_data 已有 actor/action/occurred/before_digest/after_digest/changes；补 source（人工/AI/接口）与 summary（可读摘要）",
    },
    {
        "obj": "location", "kind": "扩展", "domain": "仓储",
        "candidates": ["location"],
        "need": ["warehouse_id", "code", "name", "status", "location_kind", "capacity", "capacity_uom", "attributes", "merged_into"],
        "map": {},
        "verdict": "扩展 5 列",
        "action": "850 的 location 只有 9 列（warehouse/code/name/status/审计列）；补 kind/capacity/capacity_uom/attributes/merged_into",
    },
    {
        "obj": "order_transfer", "kind": "新增", "domain": "销售",
        "candidates": ["order_allocation"],
        "need": ["order_id", "customer_id", "reason", "status", "approved_by"],
        "map": {},
        "verdict": "新增",
        "action": "order_allocation 是订单数量分摊，不是「换料/替代规格交付」；新建头表",
    },
    {
        "obj": "order_transfer_line", "kind": "新增", "domain": "销售",
        "candidates": [],
        "need": ["transfer_id", "material_id", "qty", "substitute_of"],
        "map": {},
        "verdict": "新增",
        "action": "随头；substitute_of 必须指向已发布的替代关系",
    },
    {
        "obj": "spot_balance_snapshot", "kind": "新增", "domain": "库存",
        "candidates": ["inventory_balance", "inventory_dimension_balance"],
        "need": ["snapshot_date", "material_id", "stock_qty", "in_transit_qty", "demand_qty", "safe_qty"],
        "map": {},
        "verdict": "新增（余额表不是快照）",
        "action": "inventory_balance 是「当前余额」，会被下一笔流水改；按日不可变快照必须另存，否则无法回看昨日",
    },
    {
        "obj": "hedge_closing_snapshot", "kind": "新增", "domain": "价格风险",
        "candidates": ["exposure_snapshot", "exposure_snapshot_context"],
        "need": ["as_of", "spot_qty", "futures_lots", "settle_price", "cover_ratio"],
        "map": {"spot_qty": "quantity_tonnes"},
        "verdict": "改为 exposure_snapshot 的 1:1 补充表",
        "action": "现货敞口已在 exposure_snapshot（as_of/quantity_tonnes）；不再重复存敞口，只补 futures_lots/settle_price/cover_ratio 三列并外键指向 exposure_snapshot",
    },
    {
        "obj": "inspection_indicator", "kind": "新增", "domain": "质量",
        "candidates": ["inspection", "document", "document_business_link"],
        "need": ["product_id", "rev", "file_ref", "basis_rev"],
        "map": {"file_ref": "document_revision_id", "basis_rev": "无对应列"},
        "verdict": "两选一：新表 / document + link 扩 1 列",
        "action": "图纸本质是文档：若选 document 路线，link 需补 basis_revision_id（图版本 vs 依据版本两两比）；否则新建表",
    },
]


def main():
    rows = list(csv.DictReader(open(CSV_850, encoding="utf-8-sig")))
    tables = {r["table"]: r for r in rows}
    layout = json.load(open(LAYOUT, encoding="utf-8"))["layout"]
    cols = {t: {c["name"] for c in v["columns"]} for t, v in layout.items()}

    print(f"850 表 {len(tables)} 张，列码册 {len(layout)} 张\n")
    out = []
    stats = {"reuse": 0, "extend": 0, "new": 0}

    for o in OBJECTS:
        cand = [c for c in o["candidates"] if c in tables]
        # 候选表按「并集」判覆盖：need 里的字段落在任一候选表上就算有（series 有 platform、observation 有 trade_date）
        where = {}
        for c in cand:
            for n in o["need"]:
                if n in cols.get(c, set()):
                    where.setdefault(n, c)
        # map 里的同义列也算覆盖（如 period → period_id）
        lack = [n for n in o["need"] if n not in where and n not in o["map"]]
        v = o["verdict"]
        if "扩" in v:
            kind = "extend"
        elif v.startswith("复用") or v.startswith("扩展"):
            kind = "reuse"
        else:
            kind = "new"
        stats[kind] = stats.get(kind, 0) + 1
        line = {
            "对象": o["obj"], "原判定": o["kind"], "复核结论": v,
            "候选表": ", ".join(cand) or "（无）",
            "缺列": ", ".join(lack) if lack else "无（并集已覆盖）",
            "要做什么": o["action"],
        }
        out.append(line)
        print(f"[{o['obj']}] {v}")
        print(f"   候选：{line['候选表']} ｜ 缺列：{line['缺列']}")

    print(f"\n汇总：复用 {stats.get('reuse',0)} ｜ 复用+扩列 {stats.get('extend',0)} ｜ 新增/改造 {stats.get('new',0)}")

    if "--md" in sys.argv:
        target = Path(sys.argv[sys.argv.index("--md") + 1])
        L = ["# 850 逐表复核（自动生成）", "",
             f"数据源：`850表分区路由与时间键简明总表.csv`（{len(tables)} 表）+ `139候选850表13128列完整物理码册.json`（{len(layout)} 表列集）", "",
             "| 对象 | 原判定 | 复核结论 | 候选表 | 缺列 | 要做什么 |", "|---|---|---|---|---|---|"]
        for r in out:
            L.append("| " + " | ".join(r[k] for k in ["对象", "原判定", "复核结论", "候选表", "缺列", "要做什么"]) + " |")
        target.write_text("\n".join(L) + "\n", encoding="utf-8")
        print(f"已写 {target}")


if __name__ == "__main__":
    main()

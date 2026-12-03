#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
生成 911 分区子表计划 SQL（只生成文件，不连库、不执行）。

背景：13 张分区父表（PARTITION BY RANGE(created_at)）在 ④ 只建了父表，
月份子分区按计划留到 ⑤「按真实数据建」。演练库已用 DEFAULT 兜底验证可写。

口径（坑 45）：
  - 正式库必须「先建月份分区、再建 DEFAULT」——已有 DEFAULT 分区时新增月份分区，
    PG 会检查默认分区是否含新范围数据，非空则报错。
  - 迁移写入的 created_at 多为迁移时刻，因此至少覆盖当前月；再预建未来 N 个月，
    避免新业务写入即落 DEFAULT。

输出：tasknet/911-分区计划.sql
"""
import datetime
import os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
OUT = os.path.join(ROOT, "tasknet/911-分区计划.sql")

PARENTS = [
    "ai_run_event_data", "ai_usage_record_data", "attendance_entry_data",
    "audit_event_data", "business_state_event_data", "command_result_document_data",
    "energy_reading_data", "inventory_txn_line_data", "labor_entry_data",
    "material_consumption_data", "offline_origin_event_data",
    "process_measurement_data", "production_report_line_data",
]
FUTURE_MONTHS = 12


def months(start: datetime.date, n: int):
    y, m = start.year, start.month
    for _ in range(n):
        yield y, m
        m += 1
        if m > 12:
            y, m = y + 1, 1


def main():
    today = datetime.date.today().replace(day=1)
    ms = list(months(today, 1 + FUTURE_MONTHS))
    lines = [
        "-- 911 分区子表计划（生成器：tasknet/scripts/gen_911_partition_plan.py）",
        "-- 顺序纪律：先月份分区，再 DEFAULT；否则 DEFAULT 非空时新增分区会失败。",
        "-- 执行前请过目；正式库执行需用户单独确认。",
        "BEGIN;",
        "",
    ]
    for p in PARENTS:
        lines.append(f"-- {p}")
        for y, m in ms:
            ny, nm = (y + 1, 1) if m == 12 else (y, m + 1)
            name = f"{p}_{y}_{m:02d}"
            lines.append(
                f"CREATE TABLE IF NOT EXISTS {name} PARTITION OF {p} "
                f"FOR VALUES FROM ('{y}-{m:02d}-01') TO ('{ny}-{nm:02d}-01');"
            )
        lines.append(f"CREATE TABLE IF NOT EXISTS {p}_default PARTITION OF {p} DEFAULT;")
        lines.append("")
    lines += [
        "COMMIT;",
        "",
        f"-- 覆盖：{len(PARENTS)} 张父表 × {len(ms)} 个月分区 + {len(PARENTS)} 张 DEFAULT",
    ]
    with open(OUT, "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")
    print("生成", OUT, f"{len(PARENTS)} 父表 × {len(ms)} 月 + DEFAULT")


if __name__ == "__main__":
    main()

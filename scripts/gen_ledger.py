#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""gen_ledger.py —— 生成「老库 → 新系统」承接台账（收尾探查第 1 步）

输入：
  1) 线上全量 CSV：docs/dbmodule/旭德MES解析/线上数据/数据/*.csv
  2) 业务用途说明：同目录 数据表业务用途说明.md（20 个模块，182 张表 100% 覆盖）
输出：
  tasknet/收尾探查-承接台账.csv（逻辑表级 182 行）
  tasknet/收尾探查-文件清单.csv（文件级 410 行，便于逐文件核对）

口径（踩过的坑，勿改）：
  - 表数按「去掉 -N 分片后缀」去重；有 13 张表只有分片文件、没有基名文件。
  - 记录数用 csv.reader 读（字段内可能含换行，wc -l 会偏高）。
  - 空表判定 = 记录数 0（72 张），空表同样入台账，不豁免。
"""
from __future__ import annotations

import csv
import os
import re
import sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]          # mrpmes/
DATA = ROOT / "docs/dbmodule/旭德MES解析/线上数据/数据"
BIZ = DATA / "数据表业务用途说明.md"
OUT_TABLE = ROOT / "tasknet/散文件归档-20261221/收尾探查族/收尾探查-承接台账.csv"
OUT_FILE = ROOT / "tasknet/散文件归档-20261221/收尾探查族/收尾探查-文件清单.csv"

SHARD = re.compile(r"^(?P<base>.+?)(?:-(?P<n>\d+))?\.csv$")


def parse_biz() -> tuple[dict[str, dict[str, str]], set[str]]:
    """解析用途说明：返回 ({表名: {module, purpose, scene}}, 段4大表集合)。

    支持单元格里 '`a` / `b`' 多表。**附录取舍**：文末「附：段4 大表」只是专项说明，
    表列格式是 4 列（表/行数/用途/主键），且与正文重复——只用来标记 big_table，
    不覆盖正文的模块与用途（否则 khddnr 的用途会变成行数「19959」）。
    """
    out: dict[str, dict[str, str]] = {}
    big: set[str] = set()
    module = ""
    for line in BIZ.read_text(encoding="utf-8").splitlines():
        if line.startswith("## "):
            module = line[3:].strip()
            continue
        if not line.startswith("|"):
            continue
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) < 3:
            continue
        names = re.findall(r"`([A-Za-z_][A-Za-z0-9_]*)`", cells[0])
        if not names:
            continue
        if module.startswith("附"):
            big.update(names)
            continue
        for n in names:
            out[n] = {"module": module, "purpose": cells[1], "scene": cells[2]}
    return out, big


def table_of(fname: str) -> tuple[str, int]:
    m = SHARD.match(fname)
    assert m, fname
    return m.group("base"), int(m.group("n") or 0)


def main() -> int:
    biz, big = parse_biz()
    files = sorted(f for f in os.listdir(DATA) if f.endswith(".csv"))

    groups: dict[str, list[tuple[int, str]]] = defaultdict(list)
    for f in files:
        base, n = table_of(f)
        groups[base].append((n, f))

    rows: list[dict[str, object]] = []
    file_rows: list[dict[str, object]] = []
    total_records = 0

    for base in sorted(groups):
        parts = sorted(groups[base])
        cols: list[str] = []
        records = 0
        size = 0
        for shard_no, fname in parts:
            path = DATA / fname
            size += path.stat().st_size
            with path.open(encoding="utf-8-sig", errors="replace", newline="") as fh:
                rd = csv.reader(fh)
                header = next(rd, [])
                if not cols:
                    cols = [c.strip() for c in header]
                n = sum(1 for _ in rd)
            records += n
            file_rows.append({
                "老表": base, "分片序号": shard_no,
                "文件名": fname, "记录数": n, "字节": path.stat().st_size, "列数": len(cols),
            })
        total_records += records
        info = biz.get(base, {})
        rows.append({
            "序号": len(rows) + 1,
            "模块": info.get("module", ""),
            "老表": base,
            "业务用途": info.get("purpose", ""),
            "使用场景": info.get("scene", ""),
            "分片数": len(parts),
            "记录数": records,
            "空表": "是" if records == 0 else "",
            "列数": len(cols),
            "段4大表": "是" if base in big else "",
            "列清单": "|".join(cols),
            "新模型落位(911表)": "",
            "承接方式": "",
            "映射来源": "",
            "运行kind": "",
            "映射方式": "",
            "备注": "",
        })

    OUT_TABLE.parent.mkdir(parents=True, exist_ok=True)
    with OUT_TABLE.open("w", encoding="utf-8-sig", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=list(rows[0]))
        w.writeheader()
        w.writerows(rows)

    with OUT_FILE.open("w", encoding="utf-8-sig", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=list(file_rows[0]))
        w.writeheader()
        w.writerows(file_rows)

    covered = sum(1 for r in rows if r["业务用途"])
    empty = sum(1 for r in rows if r["空表"] == "是")
    total_cols = sum(int(r["列数"]) for r in rows)
    print(f"逻辑表: {len(rows)} 张 / 文件: {len(file_rows)} 个 / 记录: {total_records:,} 行")
    print(f"业务用途覆盖: {covered}/{len(rows)}（{covered/len(rows)*100:.1f}%）")
    print(f"空表(0 记录): {empty} 张 · 列合计: {total_cols}")
    print(f"→ {OUT_TABLE.relative_to(ROOT)}")
    print(f"→ {OUT_FILE.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())

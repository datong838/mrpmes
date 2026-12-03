#!/usr/bin/env python3
"""export_legacy_ndjson.py —— 把老库（xd2025）脱敏 CSV 导出成可灌库的 NDJSON。

背景：`docs/部分数据资料补齐/20261121-A/` 是老 MES（SQL Server 2008 R2）导出的
13 张表 / 35,954 行脱敏 CSV（客户 C###、人员 E###、金额 ×0.87）。
用户要求：**先用线上数据灌进测试库当测试数据**，而不是拿 27 行手工造数做联调。

落法（务实，不假装是新模型）：
  · kind = `legacy.<原表名>` —— 明确是"老库镜像"，不会和业务 kind（customerProjectDoc 等）混淆；
  · doc  = 原表列名 → 值（自动识别整数/小数），另加 `_source` 元信息（表名/行号/批次）；
  · key  = `<业务主键>#r<行号>`（行号必须带：实测 khddnr/xsfhdnr 等表按业务主键会撞 2,813 行，
           撞了就静默覆盖丢数据 —— 镜像表要的是"一行不漏"，不是"按业务键去重"）。

为什么不直接建 13 张同名关系表：新系统读 `records_data`，建镜像表等于灌了没人读的数据。

用法：python3 scripts/export_legacy_ndjson.py [--out /tmp/legacy.ndjson]
"""
from __future__ import annotations

import argparse
import csv
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
SRC = ROOT / "docs/部分数据资料补齐/20261121-A"

# 表 → 主键列（按老库语义；缺主键的表用行号，保证 key 唯一且可复跑）
PRIMARY_KEY: dict[str, list[str]] = {
    "xsfhdml": ["xsfhdh"],
    "xsfhdnr": ["xsfhdh", "cx"],
    "khddnr": ["wfddbh", "cpdm"],
    "hkhl": ["pjid"],
    "hkhlHonourDet": ["pjid", "sourcePjid", "cx"],
    "cjAlPrice": ["iDate", "pricePlatForm"],
    "yfkqcye": ["khdm"],
    "wlkqcye": ["khdm"],
    "scbzSchedule": ["sbdm"],
    "scheduleTotalInfo": ["iDate", "Gydm", "Scsb"],
    "yearInitStoreForMegerPh": ["wldm", "iLength", "iColor", "pmno", "khdm", "station"],
    "sailBillDet": ["billId", "rowOrder"],
    "orderSchedulDetails": ["wfddbh", "ddhc", "gydm", "pccx"],
}


# 只有这些列才转数字；其余一律保留字符串。
# 原因（实测）：单号 `2026080001`、部门码 `0299` 若被转成 int，前导零与尾号语义就变了，
# 跟老库对单永远对不上。编码类字段一律字符串。
NUMERIC_COLS = {
    "je", "hl", "cx", "nowAmt", "dhsl", "hssl", "dhjg",
    "topPrice", "downPrice", "iCount", "iWeight",
    "scheduleWeight", "finishWeight",
    "zmye", "wjsye", "payAmount", "ykpje",
    "orderAlPrice", "pmFee", "iLength",
}


def coerce(v: str, col: str) -> object:
    s = v.strip()
    if s == "":
        return ""
    if col not in NUMERIC_COLS:
        return s
    try:
        if "." in s or "e" in s.lower():
            return float(s)
        return int(s)
    except ValueError:
        return s


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="/tmp/legacy-xd2025.ndjson")
    args = ap.parse_args()

    manifest = json.loads((SRC / "manifest.json").read_text(encoding="utf-8"))
    total = 0
    per_table: dict[str, int] = {}
    out = pathlib.Path(args.out)
    with out.open("w", encoding="utf-8") as fh:
        for meta in manifest["files"]:
            table = meta["table"]
            path = SRC / f"{table}.csv"
            if not path.exists():
                print(f"  ⊘ 缺文件 {path.name}（manifest 记 {meta['rows']} 行）")
                continue
            keys = PRIMARY_KEY.get(table)
            if keys is None:
                print(f"  ✗ 表 {table} 没有主键配置，跳过（不许静默塞 row-n）")
                continue
            n = 0
            with path.open(encoding="utf-8-sig", newline="") as cf:
                reader = csv.DictReader(cf)
                for row in reader:
                    n += 1
                    key_parts = [str(row.get(k, "")).strip() for k in keys]
                    base = "#".join(key_parts) if any(key_parts) else ""
                    key = f"{base}#r{n}" if base else f"r{n}"
                    doc = {k: coerce(v if v is not None else "", k) for k, v in row.items() if k is not None}
                    doc["_source"] = {"db": "xd2025", "table": table, "row": n, "batch": manifest["batch"]}
                    fh.write(json.dumps({"kind": f"legacy.{table}", "key": key, "doc": doc}, ensure_ascii=False) + "\n")
            per_table[table] = n
            total += n
            flag = "✓" if n == meta["rows"] else f"⚠ manifest={meta['rows']}"
            print(f"  {table:26} {n:>6} 行 {flag}")

    print(f"\n合计 {total} 行 / {len(per_table)} 表 → {out}")
    expect = sum(m["rows"] for m in manifest["files"])
    errs = []
    if total != expect:
        errs.append(f"总行数 {total} != manifest {expect}")
    for m in manifest["files"]:
        got = per_table.get(m["table"])
        if got is not None and got != m["rows"]:
            errs.append(f"{m['table']}: {got} != {m['rows']}")
    print("自检：" + ("✓ 通过（逐表行数与 manifest 一致）" if not errs else "✗ " + "；".join(errs)))
    return 0 if not errs else 1


if __name__ == "__main__":
    sys.exit(main())

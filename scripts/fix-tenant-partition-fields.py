#!/usr/bin/env python3
"""fix-tenant-partition-fields.py -- 每表必备「租户字段 + 分区字段」精确口径（2026-11-26 23:31 用户强调），幂等。

用户口径："每个表必须有 租户、分区 字段"。
ground-truth 校正：model.json 164 表中 163 张业务表带 tenant_id；唯一例外 tenant 身份根表
（主键 id 即租户身份，方案27§'根tenant引用id'），它同样带 created_at 分区字段。
→ 精确口径：每张表必备租户字段(业务表 tenant_id / 根表自身 id) + 分区字段(created_at)，无表缺字段；
   不给根表塞冗余 tenant_id 列。

把现有卡"164/164 一律带 tenant_id"的笼统措辞改为精确口径，加 tag【租户字段+分区字段-全表必备】幂等。
用法：python3 scripts/fix-tenant-partition-fields.py [--dry-run]
"""
from __future__ import annotations
import argparse, json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PROJ = ROOT / "tasknet/mes-project.json"

TAG = "【租户字段+分区字段-全表必备】"

# 精确替换（old 必须在对应卡的 accept 中存在；不存在则跳过，不报错）
REPL = {
    "T-G3-partition-field-contract": [
        ("164/164 表 DDL 必须保留 tenant_id + created_at",
         "164/164 表必备租户字段+分区字段：163 张业务表 tenant_id(租户字段) + created_at(分区字段)，tenant 身份根表主键 id 即租户字段且同样带 created_at（方案27§根tenant引用id，不塞冗余 tenant_id 列）"),
        ("164/164 表一律带 tenant_id + created_at，任何表都不得省略键列",
         "每张表必备租户字段(业务表 tenant_id / 根表自身 id) + 分区字段 created_at，无表缺字段、无豁免"),
    ],
    "T-X0-ddl-gen": [
        ("schema.sql 全部 164 表必须保留 tenant_id + created_at",
         "schema.sql 全部 164 表必备租户字段+分区字段：163 张业务表 tenant_id + created_at，tenant 身份根表主键 id 即租户字段且同样带 created_at，不得给根表塞冗余 tenant_id 列"),
        ("164/164 表一律带 tenant_id + created_at 路由键，无任何豁免表、无'可能不带键'情形",
         "每张表必备租户字段(业务表 tenant_id / 根表自身 id)+created_at 分区字段，无表缺字段、无'可能不带键'情形"),
    ],
    "T-G2-fullbuild": [
        ("full.ddl 全部表 DDL 保留统一路由字段 tenant_id + created_at",
         "full.ddl 全部表必备租户字段+分区字段：163 张业务表 tenant_id + created_at，tenant 身份根表主键 id 即租户字段且同样带 created_at，不得给根表塞冗余 tenant_id 列"),
        ("164/164 表一律带 tenant_id + created_at 路由键，无任何豁免表、无'可能不带键'情形",
         "每张表必备租户字段(业务表 tenant_id / 根表自身 id)+created_at 分区字段，无表缺字段、无'可能不带键'情形"),
    ],
    "T-G3-key-guard": [
        ("门禁覆盖范围是全表 164 张，无豁免表、无跳过路径",
         "门禁覆盖全表 164 张：业务表按 tenant_id+分区键、tenant 根表按 id 路由，每张表必备租户字段+分区字段，无表缺字段、无跳过路径"),
    ],
    "T-G3-partition-policy-contract": [
        ("164/164 表一律带 tenant_id + created_at 路由键，无豁免表、无'可能不带键'的例外",
         "每张表必备租户字段(业务表 tenant_id / 根表自身 id)+created_at 分区字段，无表缺字段、无'可能不带键'的例外"),
    ],
    "T-partitionPolicy.list": [
        ("【全表强制带键】返回列表对 164 表全覆盖，无缺表无豁免",
         "【全表强制带键】返回列表对 164 表全覆盖：业务表 tenant_id+created_at、根表 id+created_at，无缺表无豁免"),
    ],
}

TAIL = "；【租户字段+分区字段-全表必备】每张表必须有租户字段+分区字段：业务表 tenant_id+created_at、tenant 身份根表 id(即租户身份)+created_at，无表缺字段；分区字段均为普通持久列 NOT NULL（禁生成列/可空 posted_at/当前时间补填）"

def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args(argv)
    data = json.loads(PROJ.read_text(encoding="utf-8"))
    byid = {c["card_id"]: c for c in data["cards"]}

    fixed, missed = [], []
    for cid, pairs in REPL.items():
        c = byid.get(cid)
        if not c:
            missed.append(f"{cid}:卡不存在"); continue
        acc = c.get("accept", "") or ""
        if TAG in acc:
            continue
        hit = 0
        for old, new in pairs:
            if old in acc:
                acc = acc.replace(old, new); hit += 1
            else:
                missed.append(f"{cid}:未命中'{old[:28]}'")
        c["accept"] = acc + TAIL
        fixed.append(f"{cid}({hit}/{len(pairs)})")

    data["total_cards"] = len(data["cards"])
    data["total_human_days"] = round(sum(float(c.get("human_days") or 0) for c in data["cards"]), 1)
    print(f"修正卡 {len(fixed)}: {fixed}")
    if missed:
        print("未命中(需复查):", missed)
    print(f"总卡 {data['total_cards']} / 总人日 {data['total_human_days']}")
    if a.dry_run:
        print("--dry-run：未写盘"); return 0
    PROJ.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"已写盘 {PROJ}")
    return 0

if __name__ == "__main__":
    sys.exit(main())

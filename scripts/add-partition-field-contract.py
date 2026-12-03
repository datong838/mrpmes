#!/usr/bin/env python3
"""add-partition-field-contract.py -- 全表分区字段预置契约，幂等。

用户 2026-11-26 23:13 指令：方案"暂不启用分区"≠不设计分区；全部表必须带分区字段/键，
粒度可随时演进（当前单键/年、未来月），自由度交给客户规模（旭德中小客户不分区，大客户按月分区）。

核对发现：164/164 表已带 created_at，但真正产 DDL 的 T-X0-ddl-gen / T-G2-fullbuild 验收
没有"全表带分区字段 + 粒度可演进"断言。方案 21§1 明确"不能把'所有表都有created_at'当作
分区已经准备好"，P01 要求"不能仅验证列存在"。

方案原文依据：
- 21 §1：暂不启用分区也提前明确时间字段与生命周期；不能把"所有表都有created_at"当作分区已经准备好；
  P01 普通表预留时间列、未来分区键与全部唯一/FK，不能仅验证列存在。
- 21 §2：历史表原地挂载——既有普通表可成为新分区父表的子表，数据堆不必逐行复制；
  结构、边界、约束、索引及依赖必须先满足要求。
- 21 §3：路由键使用普通持久列、NOT NULL、明确合法范围；不能用生成列、未知历史时间、
  当前时间补填或可空 posted_at 作为通用分区键；created_at 是接收/创建审计时间，不是统一业务时间。
- 29 §3：服务端正式登记 created_at 作为路由，稳定非空、不随补录业务日修改。
- 29 §7：首期把 _data 建为普通表也从第一天保存同一 created_at、复合键和锚关系；
  未来创建匹配父表把整个旧 _data 作为有确定边界的历史子表挂入，无需逐行复制堆。

本脚本：
1. 新增 1 张契约卡 T-G3-partition-field-contract（全表字段预置 + 粒度可演进 + 自由度）。
2. 给 T-X0-ddl-gen / T-G2-fullbuild 补"全表分区字段预置"断言 + 挂契约依赖。
3. 给 T-G3-partition-ready 补"粒度可演进"断言 + 挂契约依赖。

用法：python3 scripts/add-partition-field-contract.py [--dry-run]
"""
from __future__ import annotations
import argparse, json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PROJ = ROOT / "tasknet/mes-project.json"

def card(cid, api, domain, module_id, line, hd, deps, deliverables, verify, ifaces, refs, write_set, accept, module="M-infra"):
    return {
        "card_id": cid, "api_id": api, "domain": domain, "module_id": module_id,
        "line": line, "human_days": hd, "depends_on": deps,
        "deliverables": deliverables, "verify_cmd": verify,
        "dep_interfaces": ifaces, "contract_refs": refs, "write_set": write_set,
        "accept": accept, "status": "todo", "module": module,
    }

NEW = [
    card(
        "T-G3-partition-field-contract", "partition.fieldContract", "partition", "M-infra", "G", 2.5,
        [],
        ["cloud/db/partition/FIELD-CONTRACT.md",
         "cloud/db/partition/table-partition-decision.csv",
         "cloud/contracts/schemas/partition-field.required.schema.json"],
        "set -e; test -s cloud/db/partition/FIELD-CONTRACT.md && test -s cloud/db/partition/table-partition-decision.csv && test -s cloud/contracts/schemas/partition-field.required.schema.json && echo 'VERIFY-PASS: partition field contract present'",
        {},
        [],
        ["cloud/db/partition/FIELD-CONTRACT.md", "cloud/db/partition/table-partition-decision.csv",
         "cloud/contracts/schemas/partition-field.required.schema.json"],
        "G0: 全表分区字段契约 + 逐表决定表 + 字段 schema 齐。G1(暂不启用≠不设计)：①全表字段预置——164/164 表必备租户字段(业务表 tenant_id / tenant 身份根表自身 id)+分区字段 created_at（服务端正式登记的普通持久列、NOT NULL、合法范围明确；不得用生成列/未知历史时间/当前时间补填/可空 posted_at 冒充路由键；created_at 是登记时间不是业务日期）；②逐表决定——每张表在 table-partition-decision.csv 标注「保持普通 / 未来分区键(含粒度) / 独立身份登记」三选一 + 理由 + 引用去向，字段存在不等于分区就绪；③粒度可演进——当前单租户小数据可用单键或年级键不分区；设计必须支持从某一年(如 2027)起换用新分区数值、写入自动落新分区：首期 _data 建普通表也从第一天保存同一 created_at + 复合键 + 锚关系，未来创建匹配父表把整个旧 _data 作为有确定边界的历史子表原地挂入(ATTACH)，无需逐行复制堆、不改表结构、不迁移历史行；④自由度——中小客户(旭德单租户单分片)可长期不分区，大客户接入按月分区，切换只改父表边界定义；⑤纪律——P01 不接受仅验列存在，须有已批准字段契约与键方案；P01-P10 全过才真正启用分区。",
    ),
]

# 给产 DDL 的卡 + 就绪门卡补断言与契约依赖（幂等：靠 tag 判重）
PATCH = {
    "T-X0-ddl-gen": {
        "tag": "全表分区字段预置",
        "accept": "；【全表分区字段预置】schema.sql 全部 164 表必备租户字段(业务表 tenant_id / 根表 id)+分区字段 created_at（服务端登记的普通持久列、NOT NULL、非生成列、非可空 posted_at），逐表决定标注保持普通/未来分区键(含粒度)/身份登记三选一；字段存在不等于分区就绪，须附已批准字段契约与键方案（见 T-G3-partition-field-contract），P01 不接受仅验列存在；首期不分区但预置复合键/锚关系，保证未来按年/月粒度原地挂子表无需逐行复制",
        "dep": "T-G3-partition-field-contract",
    },
    "T-G2-fullbuild": {
        "tag": "全表分区字段预置",
        "accept": "；【全表分区字段预置】full.ddl 全部表必备租户字段(业务表 tenant_id / 根表 id)+分区字段 created_at（普通持久列、NOT NULL、非生成列）；首期不分区但按 T-G3-partition-field-contract 预置复合键/锚关系，未来换分区数值(如 2027 起按月)可直接原地挂子表、不改表结构不迁移历史行；partition.sql 只声明结构不执行，不冒称已分区",
        "dep": "T-G3-partition-field-contract",
    },
    "T-G3-partition-ready": {
        "tag": "粒度可演进",
        "accept": "；【粒度可演进】就绪门须写明粒度演进路径：当前单租户小数据可用单键/年级键不分区；从某年起换用新分区数值后写入自动落新分区——首期 _data 普通表也保存同一 created_at + 复合键 + 锚关系，未来创建匹配父表把旧 _data 作为有确定边界历史子表原地 ATTACH（无需逐行复制堆，不改表结构/不迁移历史行）；旭德单租户可长期不分区、大客户按月分区，自由度交给客户数据规模",
        "dep": "T-G3-partition-field-contract",
    },
}

def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args(argv)
    data = json.loads(PROJ.read_text(encoding="utf-8"))
    cards = data["cards"]
    ids = {c["card_id"] for c in cards}
    byid = {c["card_id"]: c for c in cards}

    added = []
    for c in NEW:
        if c["card_id"] not in ids:
            cards.append(c); ids.add(c["card_id"]); byid[c["card_id"]] = c; added.append(c["card_id"])

    patched = []
    dep_added = []
    for cid, spec in PATCH.items():
        c = byid.get(cid)
        if not c:
            print(f"  WARN 卡不存在: {cid}")
            continue
        acc = c.get("accept", "") or ""
        if spec["tag"] not in acc:
            c["accept"] = acc + spec["accept"]; patched.append(cid)
        deps = c.get("depends_on", [])
        if spec["dep"] not in deps:
            deps.append(spec["dep"]); c["depends_on"] = deps; dep_added.append(cid)

    data["total_cards"] = len(cards)
    data["total_human_days"] = round(sum(float(c.get("human_days") or 0) for c in cards), 1)

    print(f"新增卡 {len(added)}: {added}")
    print(f"补断言 {len(patched)} 张: {patched}")
    print(f"挂契约依赖 {len(dep_added)} 张: {dep_added}")
    print(f"总卡 {data['total_cards']} / 总人日 {data['total_human_days']}")
    if a.dry_run:
        print("--dry-run：未写盘"); return 0
    PROJ.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"已写盘 {PROJ}")
    return 0

if __name__ == "__main__":
    sys.exit(main())

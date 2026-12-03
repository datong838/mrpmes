#!/usr/bin/env python3
"""add-key-contract.py -- 把"带键定位分区"定为最高最严原则并写进卡，幂等。

用户 2026-11-26 23:04 指令：带键才快、不带键更慢，这是技术方案里最高最严原则，
必须通过键直接定位到分区。核对发现该原则一条都没写进卡验收。

方案原文依据：
- 21-时间分区预留与历史数据治理.md §3：查询契约应带 tenant 和合理时间范围；只按 UUID 查询
  可能访问多个分区，不能指望自动剪枝。§4 建库前必须把查询契约写入模型并验证。
- 29-U20逐表分区全时间身份与引用设计.md §3/§6：按 tenant/id 读 = 先读锚→取 created_at→
  带 tenant/id/created_at 查 _data；按自然键读 = 锚定位→按月批量；缓存保留三身份列。
  只按业务日期无锚定位仍可能扫多分区，不承诺自动剪枝。
- 30-U20租户分片 §1：不提供无 tenant 的跨租户查询。

本脚本：
1. 新增 2 张键卡：T-G3-key-contract（键契约：三种合法读路径 + 禁止无键查询）、
   T-G3-key-guard（静态门禁脚本，扫描全部 handler 强制带键）。
2. 给 22 张 A 线读类接口卡（get/list/detail）补"必须带键定位"验收断言。
3. 给 5 张分区链卡补"经键契约校验、带键剪枝"验收断言。

用法：python3 scripts/add-key-contract.py [--dry-run]
"""
from __future__ import annotations
import argparse, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PROJ = ROOT / "tasknet/mes-project.json"

def card(cid, api, domain, module_id, line, hd, deps, deliverables, verify, ifaces, refs, write_set, accept, module="D-basic"):
    return {
        "card_id": cid, "api_id": api, "domain": domain, "module_id": module_id,
        "line": line, "human_days": hd, "depends_on": deps,
        "deliverables": deliverables, "verify_cmd": verify,
        "dep_interfaces": ifaces, "contract_refs": refs, "write_set": write_set,
        "accept": accept, "status": "todo", "module": module,
    }

NEW = [
    card(
        "T-G3-key-contract", "partition.keyContract", "partition", "M-infra", "G", 2.5,
        ["T-G3-partition-ready"],
        ["cloud/db/partition/KEY-CONTRACT.md",
         "cloud/db/partition/key-paths.csv",
         "cloud/contracts/schemas/query-key.required.schema.json"],
        "set -e; test -s cloud/db/partition/KEY-CONTRACT.md && grep -qi 'tenant' cloud/db/partition/KEY-CONTRACT.md && grep -qi 'created_at' cloud/db/partition/KEY-CONTRACT.md && echo 'VERIFY-PASS: key contract present'",
        {"T-G3-partition-ready": "提供已批准的路由键（登记月 created_at / 月边界 business_date）与复合 PK/FK 方案；本卡据此定义强制读路径"},
        [],
        ["cloud/db/partition/KEY-CONTRACT.md", "cloud/db/partition/key-paths.csv", "cloud/contracts/schemas/query-key.required.schema.json"],
        "G0: 键契约文档 + 读路径表 + 查询键 schema 齐; G1(最高原则): 定义三种且仅三种合法读路径——①按 tenant/id：先读锚取 created_at→带 tenant/id/created_at 精确查 _data；②按自然键(订单/员工/表计)：锚索引定位→带锚 created_at + tenant 按月批量取载荷；③缓存读：保留 tenant/id/created_at + 数据版本，端侧过期副本不得用于余额提交。显式禁止：无 tenant 的跨租户查询、只按 UUID 裸查分区表、只按业务日期无锚定位；每条读路径标注期望剪枝的分区键与 EXPLAIN 判据",
    ),
    card(
        "T-G3-key-guard", "partition.keyGuard", "partition", "M-infra", "A", 3.0,
        ["T-G3-key-contract"],
        ["scripts/check-query-keys.py",
         "scripts/check-query-keys.test.ts",
         "cloud/server/src/db/query-key.ts"],
        "set -e; test -s scripts/check-query-keys.py && test -s cloud/server/src/db/query-key.ts && echo 'VERIFY-PASS: key guard present'",
        {"T-G3-key-contract": "提供 KEY-CONTRACT.md 三种合法读路径与禁止清单；本卡把其固化为静态门禁"},
        [],
        ["scripts/check-query-keys.py", "scripts/check-query-keys.test.ts", "cloud/server/src/db/**"],
        "G0: 门禁脚本 + 测试 + 查询键工具齐; G1(最高原则): check-query-keys.py 扫描全部 cloud/server/src/**/*.ts，凡查询涉及分区表(labor_entry/production_report_line/journal_line 等)必须带 tenant + 分区键(created_at/锚)；检测到无 tenant 查询或裸 UUID 查分区表直接非零退出并报文件路径；提供 query-key.ts 统一构造带键查询（调用方无法绕过）；测试覆盖 合法通过 / 无 tenant 拒绝 / 裸 UUID 拒绝 / 无锚业务日期拒绝 四分支；门禁接入 CI 不可跳过",
    ),
]

# A 线读类接口卡补键断言
READ_GUARD = "；【键原则-最高】读路径必须带 tenant + 分区键/锚定位（禁无 tenant 跨租户查、禁裸 UUID 查分区表、禁无锚业务日期），经 T-G3-key-guard 门禁通过、EXPLAIN 命中目标分区"
READ_PAT = re.compile(r'\.(list|query|select|search|page|find|detail|byId|load|view|read|get)\b', re.I)

# 分区链卡补键断言
PARTITION_GUARD = {
    "T-G3-partition-ready": "；【键原则-最高】查询契约写入模型：三种带键读路径 + 禁止无键清单（见 T-G3-key-contract），未带键的表不得标分区就绪",
    "T-G3-partition-maintenance": "；【键原则-最高】分区维护后核对索引含 tenant + 分区键，裸 UUID 查询路径不得上线（由 T-G3-key-guard 拦截）",
    "T-G3-partition-large3": "；【键原则-最高】3 张大表建分区时同步建 tenant+created_at 复合索引；所有查询经 T-G3-key-contract 三路径，EXPLAIN 验证剪枝命中目标月分区",
    "T-G3-partition-p01p10": "；【键原则-最高】P09 增加带键 vs 裸查对比：带 tenant+分区键必须剪枝到目标月，裸 UUID 查询必须被门禁拒绝（不承诺自动剪枝）",
    "T-G3-partition-archive": "；【键原则-最高】归档后历史查询仍须带 tenant+锚取完整事实，禁止无键扫全部分区",
}

def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args(argv)
    data = json.loads(PROJ.read_text(encoding="utf-8"))
    cards = data["cards"]
    ids = {c["card_id"] for c in cards}

    added = []
    for c in NEW:
        if c["card_id"] not in ids:
            cards.append(c); ids.add(c["card_id"]); added.append(c["card_id"])

    patched = []
    for c in cards:
        cid = c["card_id"]
        acc = c.get("accept", "") or ""
        if cid == "T-G3-key-contract" or cid == "T-G3-key-guard":
            continue
        if cid in PARTITION_GUARD:
            if "键原则-最高" not in acc:
                c["accept"] = acc + PARTITION_GUARD[cid]; patched.append(cid)
        elif c.get("line") == "A" and READ_PAT.search(c.get("api_id", "")):
            if "键原则-最高" not in acc:
                c["accept"] = acc + READ_GUARD; patched.append(cid)

    data["total_cards"] = len(cards)
    data["total_human_days"] = round(sum(float(c.get("human_days") or 0) for c in cards), 1)

    print(f"新增卡 {len(added)}: {added}")
    print(f"补键断言 {len(patched)} 张")
    print(f"总卡 {data['total_cards']} / 总人日 {data['total_human_days']}")
    if a.dry_run:
        print("--dry-run：未写盘"); return 0
    PROJ.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"已写盘 {PROJ}")
    return 0

if __name__ == "__main__":
    sys.exit(main())

#!/usr/bin/env python3
"""add-partition-policy.py -- 按表粒度的分区策略配置（用户 2026-11-26 23:25 指令），幂等。

用户指令两处：
① 纠正措辞："worker 完全可能生成不带键契约的表"不对，全表强制带键、无例外——
   把风险表述改成强制断言（全表 164/164 一律带 tenant_id + created_at，无豁免表）。
② 新功能：按「表 + 时间(年/年-月)」定义该表是否分区、何时换分区键；每张表独立决定，
   例如只给 3 张大表在 2028 设新分区键、其余表保持原有固定分区；服务端有配置页面定义/配置每表分区取值。
③ 2026-11-26 23:28 用户补口径：以上配置「针对某租户(片/库)」——策略主键 (tenant_id, table_name)，
   每租户在自己的分片库独立配一套；同一表跨租户可有不同 mode/生效年月；tenant_id 从认证上下文取。

查重：现有卡无任何"按表分区策略配置"落点（A线 config 类是业务规则/字典，D-configurationGovernance
是业务配置治理页，rule.partitionCapacity 是容量规则不是策略配置）。纯新增。

新卡：
1. T-G3-partition-policy-contract (G) 分区策略配置契约：每表模式 NONE(分区键固定值)/YEAR(年)/MONTH(年-月) + 生效年月 + 路由键 + 状态；
   明确全表强制带键无豁免。
2. T-G3-partition-policy-store  (G) 分区策略配置表 DDL + 164 表 seed（默认 NONE，3 张大表可设 2028 MONTH）。
3. T-partitionPolicy.list       (A) 查询所有表当前分区策略（带 tenant）。
4. T-partitionPolicy.setPlan    (A) 配置某表分区模式 + 生效年月（draft）。
5. T-partitionPolicy.activate   (A) 发布生效 + 写入路由按配置落分区（含 guard 校验带键）。
6. T-D-partitionPolicyConfig    (D) 服务端配置页面：逐表配置分区取值 + 生效时间 + 发布。

说明：A 线 partitionPolicy.* 卡不读业务 DDL（读写的是控制面 partition_policy 表），
属服务骨架先行，需加 apply-stage-gates.py 门1例外（与 auth./authz./key-guard 同类）。

用法：python3 scripts/add-partition-policy.py [--dry-run]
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
        "T-G3-partition-policy-contract", "partition.policyContract", "partition", "M-infra", "G", 2.0,
        ["T-G3-partition-field-contract"],
        ["cloud/db/partition/POLICY-CONTRACT.md",
         "cloud/contracts/schemas/partition-policy.schema.json"],
        "set -e; test -s cloud/db/partition/POLICY-CONTRACT.md && test -s cloud/contracts/schemas/partition-policy.schema.json && echo 'VERIFY-PASS: policy contract present'",
        {"T-G3-partition-field-contract": "提供全表强制带键契约与逐表决定表；本卡定义在其之上的按表分区策略配置"},
        [],
        ["cloud/db/partition/POLICY-CONTRACT.md", "cloud/contracts/schemas/partition-policy.schema.json"],
        "G0: 策略契约文档 + schema 齐。G1(全表强制带键-无例外)：每张表必备租户字段(业务表 tenant_id / 根表 id)+created_at 分区字段，无表缺字段、无'可能不带键'的例外；G1(按表粒度自由度)：策略记录字段 = table_name(唯一) + mode(NONE固定键值/YEAR按年/MONTH按年-月) + effective_from(生效年月,如2028-01) + route_key(默认created_at) + status(draft/active/superseded) + 变更审计。每张表独立配置，可对 3 张大表(labor_entry/production_report_line/journal_line)设 2028-01 起 MONTH，其余表保持 NONE 固定键值（多年不足1000行的小表适用，分区键写死一个固定值、单一逻辑分区，字段/带键查询与大表一致）；mode 切换只改策略记录不改表结构、历史行不迁移；启用前须过 T-G3-key-guard 带键门禁 + P01-P10。",
    ),
    card(
        "T-G3-partition-policy-store", "partition.policyStore", "partition", "M-infra", "G", 2.5,
        ["T-G3-partition-policy-contract"],
        ["cloud/db/partition/policy/partition_policy.ddl",
         "cloud/db/partition/policy/seed.sql",
         "cloud/db/partition/policy/verify.sql"],
        "set -e; test -s cloud/db/partition/policy/partition_policy.ddl && test -s cloud/db/partition/policy/seed.sql && test -s cloud/db/partition/policy/verify.sql && echo 'VERIFY-PASS: policy store present'",
        {"T-G3-partition-policy-contract": "提供 partition_policy 表结构与 164 表模式枚举；本卡落 DDL 与 seed"},
        [],
        ["cloud/db/partition/policy/**"],
        "G0: 策略表 DDL + seed + 核对 SQL 齐; G1: partition_policy 控制面表含 table_name 唯一、mode 枚举(NONE固定键值/YEAR按年/MONTH按年-月)、effective_from、route_key、status、审计列; seed 预置 164 表 NONE 固定键值默认，支持按需把指定表(如3张大表)改 active MONTH 2028-01; 策略表本身按 tenant 隔离; verify.sql 核对 164 表均有策略行且 mode 合法。",
    ),
    card(
        "T-partitionPolicy.list", "partitionPolicy.list", "partition", "M-infra", "A", 1.0,
        ["T-G3-partition-policy-store"],
        ["cloud/server/src/partitionPolicy/partitionPolicy.list.handler.ts",
         "cloud/server/src/partitionPolicy/partitionPolicy.list.test.ts"],
        "set -e; test -s cloud/server/src/partitionPolicy/partitionPolicy.list.handler.ts && test -s cloud/server/src/partitionPolicy/partitionPolicy.list.test.ts && echo 'VERIFY-PASS: handler+test present'",
        {"T-G3-partition-policy-store": "提供 partition_policy 表与 164 表 seed；本卡返回每表当前分区策略"},
        ["cloud/contracts/schemas/partitionPolicy.list.request.schema.json", "cloud/contracts/schemas/partitionPolicy.list.response.schema.json"],
        ["cloud/server/src/partitionPolicy/partitionPolicy.list.*"],
        "G0: 产物齐且写域合规; G1: pnpm contract-check partitionPolicy.list; 返回按 tenant 的全部表策略(table_name/mode/effective_from/status)，只读控制面表不碰业务表; 【全表强制带键】返回列表对 164 表全覆盖，无缺表无豁免。",
    ),
    card(
        "T-partitionPolicy.setPlan", "partitionPolicy.setPlan", "partition", "M-infra", "A", 1.5,
        ["T-partitionPolicy.list"],
        ["cloud/server/src/partitionPolicy/partitionPolicy.setPlan.handler.ts",
         "cloud/server/src/partitionPolicy/partitionPolicy.setPlan.test.ts"],
        "set -e; test -s cloud/server/src/partitionPolicy/partitionPolicy.setPlan.handler.ts && test -s cloud/server/src/partitionPolicy/partitionPolicy.setPlan.test.ts && echo 'VERIFY-PASS: handler+test present'",
        {"T-partitionPolicy.list": "提供现有策略用于校验幂等与冲突"},
        ["cloud/contracts/schemas/partitionPolicy.setPlan.request.schema.json", "cloud/contracts/schemas/partitionPolicy.setPlan.response.schema.json"],
        ["cloud/server/src/partitionPolicy/partitionPolicy.setPlan.*"],
        "G0: 产物齐且写域合规; G1: pnpm contract-check partitionPolicy.setPlan; 入参 table_name + mode(NONE固定键值/YEAR按年/MONTH按年-月) + effective_from(年月) + route_key; 校验表存在、模式合法、生效年月不早于当前月、同一表只留一个 draft; 写入 status=draft 不立即生效; 单表独立配置(改3张大表不影响其余表); 【全表强制带键】route_key 默认且强制 created_at，拒绝空/生成列/可空键。",
    ),
    card(
        "T-partitionPolicy.activate", "partitionPolicy.activate", "partition", "M-infra", "A", 2.0,
        ["T-partitionPolicy.setPlan", "T-G3-key-guard"],
        ["cloud/server/src/partitionPolicy/partitionPolicy.activate.handler.ts",
         "cloud/server/src/partitionPolicy/partitionPolicy.activate.test.ts",
         "cloud/server/src/partitionPolicy/route-policy.ts"],
        "set -e; test -s cloud/server/src/partitionPolicy/partitionPolicy.activate.handler.ts && test -s cloud/server/src/partitionPolicy/route-policy.ts && echo 'VERIFY-PASS: handler+route present'",
        {"T-partitionPolicy.setPlan": "提供 draft 策略用于发布", "T-G3-key-guard": "提供带键静态门禁，发布前强制校验目标表带键"},
        ["cloud/contracts/schemas/partitionPolicy.activate.request.schema.json", "cloud/contracts/schemas/partitionPolicy.activate.response.schema.json"],
        ["cloud/server/src/partitionPolicy/**"],
        "G0: 产物齐且写域合规; G1: pnpm contract-check partitionPolicy.activate; 发布 draft→active 并 supersede 旧策略；发布前跑 T-G3-key-guard 校验目标表查询带 tenant+路由键、P01-P10 已过，否则拒绝发布; route-policy.ts 按 active 策略把写入路由到对应粒度分区(NONE走固定键值单一逻辑分区/YEAR按年/MONTH按年-月)，生效年月前写旧分区、到达后写新分区; 【全表强制带键】路由只按 created_at + tenant 定位，禁止无键路由; 切换不改表结构不迁移历史行。",
    ),
    card(
        "T-D-partitionPolicyConfig", "D.page.partitionPolicyConfig", "page", "TNET", "D", 2.0,
        ["T-D1-shell", "T-D2-api-client", "T-F1-workbench-home", "T-partitionPolicy.list", "T-partitionPolicy.setPlan", "T-partitionPolicy.activate"],
        ["client/renderer/src/pages/d/partitionPolicyConfig/partitionPolicyConfig.tsx",
         "client/renderer/src/pages/d/partitionPolicyConfig/partitionPolicyConfig.test.ts"],
        "set -e; test -s client/renderer/src/pages/d/partitionPolicyConfig/partitionPolicyConfig.tsx && test -s client/renderer/src/pages/d/partitionPolicyConfig/partitionPolicyConfig.test.ts && echo 'VERIFY-PASS: page present'",
        {"T-partitionPolicy.list": "列出每表当前策略", "T-partitionPolicy.setPlan": "配置某表模式与生效年月", "T-partitionPolicy.activate": "发布生效", "T-D2-api-client": "类型化 HTTP 客户端接真 API"},
        ["docs/产品视觉交互设计/交互原型/"],
        ["client/renderer/src/pages/d/partitionPolicyConfig/**"],
        "G0: 产物齐且写域合规; G1: 服务端分区策略配置页面——表格列出 164 表当前 mode/effective_from/status；每表可下拉选 NONE(固定键值)/YEAR(按年)/MONTH(按年-月) + 选择生效年月 + 保存 draft + 发布；典型用例：只给 3 张大表设 2028-01 起 MONTH、其余保持 NONE 固定键值（小表适用），界面能独立配置且互不影响；发布前显示带键/P01-P10 校验结果，未通过不可发布；vitest 过 + 界面可访问(探活) + 接真 API(不mock); 【全表强制带键】页面不提供任何'去掉键'的选项，164 表键列只读展示。",
        module="D-basic",
    ),
]

# 租户作用域补丁（2026-11-26 23:28）：分区策略按某租户(片/库)隔离，
# 策略主键从 table_name(唯一) 改为 (tenant_id, table_name)，接口/页面带租户上下文。
# 用 tag "租户作用域" 实现幂等；同时改 NEW 模板，让脚本重建时也带租户维度。
SCOPE_TAG = "【租户作用域-片/库】"
SCOPE_REPL = {
    "T-G3-partition-policy-contract": [
        ("策略记录字段 = table_name(唯一)", "策略记录字段 = tenant_id + table_name((tenant_id,table_name) 联合唯一, 每租户独立一套)"),
        ("每张表独立配置，可对 3 张大表", "策略针对某租户(片/库)：同一张表在不同租户可有不同 mode/生效年月、互不影响，旭德铝制品(单租户单分片)一套，未来大公司租户各自一套；每张表独立配置，可对 3 张大表"),
    ],
    "T-G3-partition-policy-store": [
        ("含 table_name 唯一", "含 tenant_id + table_name 联合唯一（每租户独立一套策略，同表跨租户互不影响）"),
        ("seed 预置 164 表 NONE 固定键值默认", "seed 按每租户预置 164 表 NONE 固定键值默认（旭德铝制品一套，新租户接入时自动 seed 一套）"),
        ("verify.sql 核对 164 表均有策略行且 mode 合法", "verify.sql 按租户核对 164 表均有策略行且 mode 合法、跨租户同表策略互不覆盖"),
    ],
    "T-partitionPolicy.list": [
        ("返回按 tenant 的全部表策略(table_name/mode/effective_from/status)", "入参 tenant_id(认证租户所属分片/库，禁跨租户查)；返回该 tenant 的全部表策略(table_name/mode/effective_from/status)，跨租户同表返回各自策略"),
    ],
    "T-partitionPolicy.setPlan": [
        ("入参 table_name + mode", "入参 tenant_id(认证租户所属分片/库，禁跨租户配) + table_name + mode"),
        ("同一表只留一个 draft", "同一租户同一表只留一个 draft（不同租户同表可各有一份）"),
    ],
    "T-partitionPolicy.activate": [
        ("发布 draft→active 并 supersede 旧策略", "按 tenant_id + table_name 定位 draft 发布→active 并 supersede 该租户该表的旧策略（不影响其他租户同表策略）"),
    ],
    "T-D-partitionPolicyConfig": [
        ("服务端分区策略配置页面——表格列出 164 表当前", "服务端分区策略配置页面——顶部先选租户(片/库，默认认证租户所属分片)，再配置该租户 164 表；表格列出当前租户 164 表当前"),
        ("典型用例：只给 3 张大表设 2028-01 起 MONTH、其余保持 NONE 固定键值（小表适用），界面能独立配置且互不影响", "典型用例：在旭德铝制品租户(片/库)下只给 3 张大表设 2028-01 起 MONTH、其余保持 NONE 固定键值（小表适用）；切到另一租户可独立配置、互不影响"),
    ],
}
SCOPE_TAIL = "；【租户作用域-片/库】全链路按 tenant_id 隔离：策略表主键(tenant_id,table_name)、接口入参带 tenant_id 且从认证租户解析、页面先选租户(片/库)再配置；同一表跨租户可有不同 mode/生效年月、互不影响"

# 跨租户隔离硬验收（2026-11-26 23:30 用户强调"旭德配置不能影响其他公司、互不相干"）：
# 把"互不影响"从文字描述升级为可执行测试用例断言。tag 幂等。
ISO_TAG = "【跨租户隔离-硬验收】"
ISO_PATCH = {
    "T-G3-partition-policy-store": "；【跨租户隔离-硬验收】verify.sql 必须 seed 两个租户(A=旭德铝制品, B=另一公司)的同表 t 均 NONE：在 A 把 t 改为 active MONTH 2028-01 后，逐字段(mode/effective_from/route_key/status/审计)断言 B 的 t 完全未变，A 的变更不写穿到 B；隔离核对失败即 G1 不过",
    "T-partitionPolicy.setPlan": "；【跨租户隔离-硬验收】setPlan.test.ts 必须含用例：双租户同表各一份 draft → 改 A(旭德) 的 draft 后，逐字段断言 B 的 draft 未变、A 只改自己那份；缺此用例或串写则 G1 不过",
    "T-partitionPolicy.activate": "；【跨租户隔离-硬验收】activate.test.ts 必须含用例：A(旭德) 发布 t=MONTH 并 supersede 旧策略后，逐字段断言 B 同表仍保持原 mode/effective_from/status(不受 A 的 supersede 波及)；supersede 作用域仅限本租户本表，串写则 G1 不过",
}

# 应用到 NEW 模板
for _c in NEW:
    _iso = ISO_PATCH.get(_c["card_id"])
    if _iso and ISO_TAG not in _c["accept"]:
        _c["accept"] += _iso

# 应用到 NEW 模板（保证脚本重建出的卡也带租户维度）
for _c in NEW:
    _acc = _c["accept"]
    for _old, _new in SCOPE_REPL.get(_c["card_id"], []):
        _acc = _acc.replace(_old, _new)
    if SCOPE_TAG not in _acc:
        _acc += SCOPE_TAIL
    _c["accept"] = _acc

# 全表强制带键断言：给产 DDL/契约/门禁的卡补"无例外"措辞（幂等靠 tag）
NO_EXEMPT = "；【全表强制带键-无例外】每张表必备租户字段(业务表 tenant_id / 根表 id)+created_at 分区字段，无表缺字段、无'可能不带键'情形；这是硬约束不是风险描述"
PATCH = {
    "T-G3-partition-field-contract": "；【全表强制带键-无例外】全表带键是硬约束：每张表必备租户字段(业务表 tenant_id / 根表 id)+created_at 分区字段，无表缺字段；逐表决定三选一只决定分区策略，不改变全表带键",
    "T-X0-ddl-gen": NO_EXEMPT,
    "T-G2-fullbuild": NO_EXEMPT,
    "T-G3-key-guard": "；【全表强制带键-无例外】门禁覆盖全表 164 张：业务表按 tenant_id+分区键、tenant 根表按 id 路由，每张表必备租户字段+分区字段，无表缺字段、无跳过路径",
}

def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args(argv)
    data = json.loads(PROJ.read_text(encoding="utf-8"))
    cards = data["cards"]
    ids = {c["card_id"] for c in cards}
    byid = {c["card_id"]: c for c in cards}

    added = [c["card_id"] for c in NEW if c["card_id"] not in ids]
    for c in NEW:
        if c["card_id"] not in ids:
            cards.append(c); ids.add(c["card_id"]); byid[c["card_id"]] = c

    patched = []
    for cid, text in PATCH.items():
        c = byid.get(cid)
        if not c:
            print(f"  WARN 卡不存在: {cid}"); continue
        acc = c.get("accept", "") or ""
        if "全表强制带键-无例外" not in acc:
            c["accept"] = acc + text; patched.append(cid)

    # 租户作用域补丁（对已入网的 6 张卡，幂等靠 tag）
    scoped = []
    for cid, pairs in SCOPE_REPL.items():
        c = byid.get(cid)
        if not c:
            print(f"  WARN 卡不存在(租户作用域): {cid}"); continue
        acc = c.get("accept", "") or ""
        if SCOPE_TAG in acc:
            continue
        for old, new in pairs:
            acc = acc.replace(old, new)
        c["accept"] = acc + SCOPE_TAIL
        scoped.append(cid)

    # 跨租户隔离硬验收补丁（双租户 seed + 逐字段断言另一公司未变），tag 幂等
    isolated = []
    for cid, text in ISO_PATCH.items():
        c = byid.get(cid)
        if not c:
            continue
        acc = c.get("accept", "") or ""
        if ISO_TAG in acc:
            continue
        c["accept"] = acc + text
        isolated.append(cid)

    data["total_cards"] = len(cards)
    data["total_human_days"] = round(sum(float(c.get("human_days") or 0) for c in cards), 1)

    print(f"新增卡 {len(added)}: {added}")
    print(f"补强制带键断言 {len(patched)} 张: {patched}")
    print(f"补租户作用域 {len(scoped)} 张: {scoped}")
    print(f"补跨租户隔离硬验收 {len(isolated)} 张: {isolated}")
    print(f"总卡 {data['total_cards']} / 总人日 {data['total_human_days']}")
    if a.dry_run:
        print("--dry-run：未写盘"); return 0
    PROJ.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"已写盘 {PROJ}")
    return 0

if __name__ == "__main__":
    sys.exit(main())

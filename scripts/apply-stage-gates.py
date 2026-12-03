#!/usr/bin/env python3
"""apply-stage-gates.py -- 把任务网改成「数据链+DB → 后端服务 → 前端长相」三段串行。

三道门（门内仍并行）：
  门1 数据底座就绪 = T-X0-ddl-gen   → A 线 472 入口卡（接口骨架可开工）
  门2 真数据就绪   = T-X3-e2e-order → L2-smoke（活体冒烟必须打真数据）
  门3 服务就绪     = T-L2-smoke     → F1-workbench-home（364 页面卡总开关）+ E 线端到端

同时反转反向依赖：X3-e2e 四卡去掉 T-L2-smoke（数据端到端不该等服务冒烟）。

用法：python3 scripts/apply-stage-gates.py [--dry-run]
"""
from __future__ import annotations
import argparse, json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PROJ = ROOT / "tasknet/mes-project.json"

G1 = "T-X0-ddl-gen"        # 门1：DDL/DB 底座就绪
G2 = "T-X3-e2e-order"      # 门2：真数据端到端就绪
G3 = "T-L2-smoke"          # 门3：真服务冒烟就绪

IFACE = {
    G1: "门1数据底座：T-X0-ddl-gen 产出全量 DDL/分区/RLS 与 staging 结构，接口按冻结表结构实现，不 mock",
    G2: "门2真数据：T-X3-e2e-order 已让订单→排产→完工→发货真数据端到端跑通，服务冒烟打的是真库",
    G3: "门3服务就绪：T-L2-smoke 已起真进程且 /healthz 200 + 每域接口 schema 合规，前端才接真 API",
}

def add_dep(card, dep, note, log, tag):
    if dep in card["depends_on"]:
        return False
    card["depends_on"].append(dep)
    card.setdefault("dep_interfaces", {})[dep] = note
    log.append((tag, card["card_id"], "+", dep))
    return True

def del_dep(card, dep, log, tag):
    if dep not in card["depends_on"]:
        return False
    card["depends_on"].remove(dep)
    card.get("dep_interfaces", {}).pop(dep, None)
    log.append((tag, card["card_id"], "-", dep))
    return True

def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args(argv)

    data = json.loads(PROJ.read_text(encoding="utf-8"))
    cards = data["cards"]
    byid = {c["card_id"]: c for c in cards}
    def line(cid):
        c = byid.get(cid)
        return c.get("line") if c else "?"
    log = []

    # 门1：A 线入口卡（上游无 A 卡）挂 T-X0-ddl-gen
    # 例外：认证/授权卡（api_id 前缀 auth./authz.）自建 auth 表、不依赖业务 DDL，
    #       属"服务骨架先行"，不挂门1（见 add-permission-cards.py 设计）。
    # 例外：键门禁卡（partition.keyGuard）是静态检查工具 + 查询构造器，不读业务表，
    #       属"基建先行"，不挂门1（见 add-key-contract.py 设计）。
    # 例外：分区策略控制面接口（partitionPolicy.*）读写 partition_policy 控制面表、不碰业务 DDL，
    #       属"服务骨架先行"，不挂门1（见 add-partition-policy.py 设计）。
    # 用「改造前」的拓扑判定入口，避免加了 X 依赖后判定失真（X 本就不是 A）
    a_roots = [c for c in cards if line(c["card_id"]) == "A"
               and not any(line(d) == "A" for d in c["depends_on"])
               and not str(c.get("api_id", "")).startswith(("auth.", "authz.", "partitionPolicy."))
               and c["card_id"] != "T-G3-key-guard"]
    for c in a_roots:
        add_dep(c, G1, IFACE[G1], log, "G1/A线入口")

    # 反转：X3-e2e 四卡去掉 T-L2-smoke（数据端到端不依赖服务冒烟）
    for c in cards:
        if c["card_id"].startswith("T-X3-e2e-"):
            del_dep(c, "T-L2-smoke", log, "反转/X3←L2")

    # 门2：L2-smoke 挂 T-X3-e2e-order（真数据就绪后冒烟）
    add_dep(byid["T-L2-smoke"], G2, IFACE[G2], log, "G2/活体冒烟")

    # 门3：F1（364 页面卡总开关）挂 T-L2-smoke
    add_dep(byid["T-F1-workbench-home"], G3, IFACE[G3], log, "G3/前端总开关")

    # 门3：E 线端到端验收卡挂 T-L2-smoke
    for c in cards:
        if line(c["card_id"]) == "E":
            add_dep(c, G3, IFACE[G3], log, "G3/E线端到端")

    # 报告
    from collections import Counter
    cnt = Counter(t for t, _, _, _ in log)
    print("改造汇总:")
    for k, v in cnt.items():
        print(f"  {k}: {v} 条")
    print(f"  合计改动: {len(log)} 条依赖边")
    print("\n明细（前 12 条）:")
    for t, cid, op, dep in log[:12]:
        print(f"  [{t}] {cid} {op} {dep}")

    if a.dry_run:
        print("\n--dry-run：未写盘")
        return 0

    PROJ.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"\n已写盘: {PROJ}")
    return 0

if __name__ == "__main__":
    sys.exit(main())

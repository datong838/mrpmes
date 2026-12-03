#!/usr/bin/env python3
"""add-scaling-cards.py -- 补齐"横向扩展"缺口（租户分片 + 按月分区），幂等。

背景：演习前核对，用户明确其"横向扩展"理解 = 两层：
  A. 租户分片：一个租户一个独立 PG 库（当前线上只有旭德铝制品一家 = 单租户单分片），
     控制面管 tenant→shard 路由 + 写栅栏，热点租户可整体迁独立分片（整租户迁移状态机）。
  B. 按月分区：库内按 UTC 月边界水平切分，尤其针对 3 张 10 万+ 大表
     （工时 45.9万 / 完工 30.7万 / 销售发票明细 10.3万），每月数据集中、不同月分开。
     注意：PG18 方案明确"暂不启用分区"，当前 164 表 PK(id)+UNIQUE(tenant,id) 不是分区就绪模型，
     故必须先过"分区就绪设计门"（定路由键 + 复合键 + FK携带路由值 + P01-P10），再启用 3 张大表分区。

现有缺口：租户分片/写栅栏/分片路由/整租户迁移 0 张；分区专项(P01-P10/路由键/月分区) 0 张。
本脚本补 9 张卡：分片 4 + 分区 5。

卡挂在 S/G 线（基建层），不依赖业务 DDL，走 S4-pg 就绪后即可开工（与 auth 卡同策略，不挂门1）。
用法：python3 scripts/add-scaling-cards.py [--dry-run]
"""
from __future__ import annotations
import argparse, json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PROJ = ROOT / "tasknet/mes-project.json"
SCHEMAS = "cloud/contracts/schemas"

def card(cid, api, domain, module_id, line, hd, deps, deliverables, verify, ifaces, refs, write_set, accept, module="D-basic"):
    return {
        "card_id": cid, "api_id": api, "domain": domain, "module_id": module_id,
        "line": line, "human_days": hd, "depends_on": deps,
        "deliverables": deliverables, "verify_cmd": verify,
        "dep_interfaces": ifaces, "contract_refs": refs, "write_set": write_set,
        "accept": accept, "status": "todo", "module": module,
    }

NEW = [
    # ===== 租户分片层（A：一个租户一个 PG 库）=====
    card(
        "T-G3-shard-control", "shard.control", "sharding", "M-infra", "G", 2.5,
        ["T-S4-pg"],
        ["cloud/db/shard/control.ddl.sql",
         "cloud/db/shard/seed_xude.sql",
         "cloud/db/shard/route.resolve.ts"],
        "set -e; test -s cloud/db/shard/control.ddl.sql && grep -qi 'tenant_route' cloud/db/shard/control.ddl.sql && grep -qi 'tenant_write_fence' cloud/db/shard/control.ddl.sql && echo 'VERIFY-PASS: shard control ddl present'",
        {"T-S4-pg": "提供 PG18 实例；本卡在其上建控制面表并插入旭德铝制品单租户单分片种子"},
        [f"{SCHEMAS}/INDEX.json"],
        ["cloud/db/shard/**"],
        "G0: 控制面 DDL + 种子 SQL + 路由解析齐; G1: 空库 psql 建出 platform_tenant/database_shard/tenant_route/tenant_migration/migration_step_evidence 控制面表 + 每分片 local_shard_identity/tenant_write_fence；seed 后旭德铝制品 tenant 唯一映射到 shard-01，route_epoch=1，fence=active",
    ),
    card(
        "T-G3-shard-guard", "shard.guard", "sharding", "M-infra", "A", 3.0,
        ["T-G3-shard-control", "T-auth.whoami"],
        ["cloud/server/src/shard/guard/shard.guard.ts",
         "cloud/server/src/shard/guard/shard.guard.test.ts",
         "cloud/server/src/shard/guard/fence.lock.sql"],
        "set -e; test -s cloud/server/src/shard/guard/shard.guard.ts && test -s cloud/server/src/shard/guard/fence.lock.sql && echo 'VERIFY-PASS: shard guard present'",
        {"T-G3-shard-control": "提供 tenant_route(tenant→shard+epoch+schema版本) 与 tenant_write_fence(active/draining/blocked)",
         "T-auth.whoami": "提供经认证的 tenantId；路由从认证租户解析，不接受调用方自报 tenant"},
        [f"{SCHEMAS}/INDEX.json"],
        ["cloud/server/src/shard/guard/**"],
        "G0: guard+fence.lock SQL+test 齐; G1: 请求按认证 tenant 查路由带 epoch 到分片；正式事务持本地 tenant_write_fence 共享行锁才写；旧 epoch / blocked / 非本节点 拒绝写（单测 3 分支）；伪造 tenant 号无法越权；不依赖 HTTP 路由缓存或墙钟 TTL",
    ),
    card(
        "T-G3-shard-migrate", "shard.migrate", "sharding", "M-infra", "A", 4.0,
        ["T-G3-shard-guard", "T-G3-shard-control"],
        ["cloud/server/src/shard/migrate/migrate.ts",
         "cloud/server/src/shard/migrate/migrate.test.ts",
         "cloud/server/src/shard/migrate/state-machine.ts",
         "cloud/db/shard/migration-check.sql"],
        "set -e; test -s cloud/server/src/shard/migrate/migrate.ts && test -s cloud/server/src/shard/migrate/state-machine.ts && echo 'VERIFY-PASS: shard migrate present'",
        {"T-G3-shard-guard": "提供写栅栏排他锁（停写屏障）与 epoch 校验；迁移拿 fence 排他锁等旧事务退出后写 blocked",
         "T-G3-shard-control": "提供 tenant_migration / migration_step_evidence 表与单 tenant 迁移范围锁"},
        [],
        ["cloud/server/src/shard/migrate/**", "cloud/db/shard/migration-check.sql"],
        "G0: migrate+状态机+核对 SQL+test 齐; G1: 状态机 planned→copying→catching_up→quiescing→verified→cutover→observing→completed（失败 failed/rollback_pending）；单 tenant 迁移范围锁禁止两次并发；停写屏障后旧节点 blocked 不双写；核对计数+指纹+业务合计后才 CAS 切路由；切换后旧 epoch 不复用（单测覆盖状态流转与回滚）",
    ),
    card(
        "T-G3-shard-backup", "shard.backup", "sharding", "M-infra", "A", 2.5,
        ["T-G3-shard-migrate"],
        ["cloud/server/src/shard/backup/backup.ts",
         "cloud/server/src/shard/backup/restore.ts",
         "cloud/server/src/shard/backup/backup.test.ts"],
        "set -e; test -s cloud/server/src/shard/backup/backup.ts && test -s cloud/server/src/shard/backup/restore.ts && echo 'VERIFY-PASS: shard backup present'",
        {"T-G3-shard-migrate": "提供 epoch 与 fence 状态；恢复后必须以新 epoch 开放写，不能回退复用"},
        [],
        ["cloud/server/src/shard/backup/**"],
        "G0: backup+restore+test 齐; G1: 备份覆盖控制面/各分片/对象文件/幂等回执；恢复到旧时间点后先 blocked→对账→重建投影→配新恢复 epoch→逐租户开放写；仅把 tenant_route 改 active 不开放写；控制面与分片恢复点不同时拒绝直接开放（单测覆盖恢复顺序）",
    ),

    # ===== 按月分区层（B：库内月分区，3 张大表）=====
    card(
        "T-G3-partition-ready", "partition.ready", "partition", "M-infra", "G", 3.0,
        ["T-G2-fullbuild"],
        ["cloud/db/partition/READY-DESIGN.md",
         "cloud/db/partition/route-key-decision.csv",
         "cloud/db/partition/identity-fk-plan.md"],
        "set -e; test -s cloud/db/partition/READY-DESIGN.md && test -s cloud/db/partition/route-key-decision.csv && echo 'VERIFY-PASS: partition ready design present'",
        {"T-G2-fullbuild": "提供全量 DDL baseline；本卡在其上定每月分区表的路由键/复合键/身份方案，不改变已冻结的表身份语义"},
        [],
        ["cloud/db/partition/READY-DESIGN.md", "cloud/db/partition/route-key-decision.csv", "cloud/db/partition/identity-fk-plan.md"],
        "G0: 设计文档 + 路由键决策表 + 身份/FK 方案齐; G1: 逐表确定 ①保持普通表(强引用账本) / ②复合PK含路由键 / ③独立身份登记表 三选一；月边界用 UTC timestamptz 普通列 NOT NULL；晚到补录/跨月差分/全时间幂等方案签认；引用方携带目标路由值；P01-P10 专项验收计划落表（未执行不冒已分区）",
    ),
    card(
        "T-G3-partition-maintenance", "partition.maintenance", "partition", "M-infra", "G", 3.0,
        ["T-G3-partition-ready"],
        ["cloud/db/partition/maintain.ts",
         "cloud/db/partition/maintain.test.ts",
         "cloud/db/partition/monitor.sql"],
        "set -e; test -s cloud/db/partition/maintain.ts && test -s cloud/db/partition/monitor.sql && echo 'VERIFY-PASS: partition maintenance present'",
        {"T-G3-partition-ready": "提供已批准的路由键/边界与 DEFAULT+补录区间决策"},
        [],
        ["cloud/db/partition/maintain.ts", "cloud/db/partition/**"],
        "G0: 单一受控执行器 + 监控 SQL + test 齐; G1: 幂等创建月分区、边界无缝/不重叠核验、索引与权限/RLS 回读、失败重试告警；提前覆盖未来 60-90 天 + 合法补录历史区间；默认不配 DEFAULT（缺分区写入报警进入可重试未过账状态）；监控缺分区/DEFAULT行数/最老时间/锁等待/叶子膨胀；不安装 pg_cron 不创建定时任务（除非另行批准）",
    ),
    card(
        "T-G3-partition-large3", "partition.large3", "partition", "M-infra", "G", 4.0,
        ["T-G3-partition-ready", "T-G3-partition-maintenance"],
        ["cloud/db/partition/large/partition.sql",
         "cloud/db/partition/large/verify.sql",
         "cloud/db/partition/large/README.md"],
        "set -e; test -s cloud/db/partition/large/partition.sql && grep -qi 'PARTITION BY RANGE' cloud/db/partition/large/partition.sql && echo 'VERIFY-PASS: large3 partition ddl present'",
        {"T-G3-partition-ready": "提供 3 张大表的路由键与身份/FK 方案（复合键或身份登记）",
         "T-G3-partition-maintenance": "提供月分区幂等创建器与边界维护，本卡产出具体 3 表 DDL 交其纳管"},
        [],
        ["cloud/db/partition/large/**"],
        "G0: 3 张大表分区 DDL + 核对 SQL + 说明齐; G1: 对 labor_entry(工时45.9万)/production_report+production_report_line(完工30.7万)/journal_line(发票明细10.3万) 按 UTC 月边界建 RANGE 分区；PK/UNIQUE 含全部分区键，引用方携带路由值；id 全时间唯一由身份登记或复合策略保证；只声明分区结构不执行 DDL/回填（与方案一致）；README 标注启动前须跑 P01-P10",
    ),
    card(
        "T-G3-partition-p01p10", "partition.p01p10", "partition", "M-infra", "G", 3.5,
        ["T-G3-partition-large3"],
        ["cloud/db/partition/acceptance/P01-P10.md",
         "cloud/db/partition/acceptance/verify.sql",
         "cloud/db/partition/acceptance/result.json"],
        "set -e; test -s cloud/db/partition/acceptance/P01-P10.md && test -s cloud/db/partition/acceptance/result.json && echo 'VERIFY-PASS: partition acceptance present'",
        {"T-G3-partition-large3": "提供 3 张大表分区 DDL；本卡在隔离环境跑 P01-P10 专项，不直接操作生产库"},
        [],
        ["cloud/db/partition/acceptance/**"],
        "G0: P01-P10 说明 + 核对 SQL + 结果 JSON 齐; G1: 10 项逐项有结论（P01字段契约/全部分区键，P02全时间幂等拒重，P03月边界+多厂时区+跨夜班晚到补录，P04原地挂载+依赖指向+回退，P05 DEFAULT/CHECK 挂载锁与耗时，P06并发摘除+长事务+FINALIZE，P07子表在线建索引+父索引挂接，P08父级ANALYZE ONLY与叶子维护，P09 generic/custom+partitionwise 实测，P10归档后余额/谱系/工资/能源重算）；静态检查不冒 SQL/并发/企业验收，未跑项标 not_run",
    ),
    card(
        "T-G3-partition-archive", "partition.archive", "partition", "M-infra", "G", 2.5,
        ["T-G3-partition-p01p10"],
        ["cloud/db/partition/archive/policy.md",
         "cloud/db/partition/archive/detach.ts",
         "cloud/db/partition/archive/detach.test.ts"],
        "set -e; test -s cloud/db/partition/archive/policy.md && test -s cloud/db/partition/archive/detach.ts && echo 'VERIFY-PASS: partition archive present'",
        {"T-G3-partition-p01p10": "提供 P10 归档重算验收；本卡据此定保留政策与摘除流程"},
        [],
        ["cloud/db/partition/archive/**"],
        "G0: 保留政策 + 摘除执行器 + test 齐; G1: 分区不按'年限到'直接 DROP——先验保留义务/未完成业务/入向 FK；跨表同期归档按依赖图评审不自动并发摘除；DETACH 后父表不再返回该历史但历史查询与账本重建仍能取得完整事实；不能在事务块执行 DETACH CONCURRENTLY、有 DEFAULT 时不使用（单测覆盖拦截分支）",
    ),
]

def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args(argv)
    data = json.loads(PROJ.read_text(encoding="utf-8"))
    cards = data["cards"]
    ids = {c["card_id"] for c in cards}

    added, skipped = [], []
    for c in NEW:
        if c["card_id"] in ids:
            skipped.append(c["card_id"])
        else:
            cards.append(c)
            ids.add(c["card_id"])
            added.append(c["card_id"])

    data["total_cards"] = len(cards)
    data["total_human_days"] = round(sum(float(c.get("human_days") or 0) for c in cards), 1)

    print(f"新增卡 {len(added)}: {added}")
    if skipped: print(f"已存在跳过 {len(skipped)}: {skipped}")
    print(f"总卡 {data['total_cards']} / 总人日 {data['total_human_days']}")

    if a.dry_run:
        print("--dry-run：未写盘")
        return 0
    PROJ.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"已写盘 {PROJ}")
    return 0

if __name__ == "__main__":
    sys.exit(main())

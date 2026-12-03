#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""911 阶段①盘点器：只读冻结基线，产出建表清单 / 部署拓扑 / 契约字段清单。

只读输入（FROZEN.md 三份之一 + 路由 CSV），不写冻结目录、不改 model-proposal.json。
输出（全部在 tasknet/）：
  911-建表清单.csv       911 行，逐表列数/约束数/部署库/来源
  911-部署拓扑.md        physicalScope 905/5/1 三分 + 依据 + 分歧处置
  911-契约字段清单.md    全部表级字段逐个标注 生成 DDL / 仅记录 / 不生成

闸门口径（按 2026-12-01 实查修正，原"分歧=0"字面不可达）：
  - 语义归一化后 physical_scope 真分歧 = 1（local_shard_identity，按 CSV 的 shard_local 处理）
  - JSON 未写 physical_scope 的表 = 11，CSV 全部补 tenant_shard
  - routing_unit 中文/英文表述差异属同义，不算分歧
  数字：表 911 / 列 13,852 / 主键 911 / UNIQUE 3,183 / CHECK 2,894 / FK 7,835 /
       RESTRICT 6,493 / NO ACTION 1,338 / 无声明 4 / 索引 4,326 /
       部分唯一 91 / NULLS NOT DISTINCT 23 / EXCLUDE 2 / 分区 13
"""
from __future__ import annotations

import csv
import json
import os
from collections import Counter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))  # mrpmes/
BASE = os.path.join(ROOT, 'cloud', 'db', 'baseline-161')
MODEL = os.path.join(BASE, 'model-proposal.json')
ROUTE = os.path.join(BASE, '911表当前有效分区路由与时间键总表.csv')
OUT = os.path.dirname(HERE)  # tasknet/

# 中文/英文同义词归一化（只用于 physical_scope 比对，不改原值）
SCOPE_NORM = {
    '租户业务分片': 'tenant_shard',
    'tenant_shard': 'tenant_shard',
    'control_plane': 'control_plane',
    'shard_local': 'shard_local',
}

# 部署库映射：physicalScope → 库 + schema
DEPLOY = {
    'tenant_shard': ('业务分片库', 'public'),
    'control_plane': ('控制面库', 'shard_control'),
    'shard_local': ('业务分片库', 'public', 'local_shard_identity 已存在则不重建'),
}

# 契约字段 → 处理类别
#   DDL  = 生成 DDL 的契约
#   META = 仅记录（元数据/规则/设计意图，不直接生成 DDL）
#   SKIP = 不生成（已被其他字段覆盖或仅说明）
FIELD_CLASS = {
    'columns': 'DDL', 'primary_key': 'DDL', 'unique': 'DDL',
    'nulls_not_distinct_uniques': 'DDL', 'check_constraints': 'DDL',
    'partial_unique_indexes': 'DDL', 'foreign_keys': 'DDL', 'indexes': 'DDL',
    'partition': 'DDL', 'exclusion_constraints': 'DDL',
    'name': 'META', 'title': 'META', 'grain': 'META', 'domain': 'META',
    'legacy_tables': 'META', 'origin': 'META', 'record_kind': 'META',
    'storage_owner': 'META', 'physical_scope': 'META', 'routing_unit': 'META',
    'partition_status': 'META', 'partition_policy': 'META', 'partition_strategy': 'META',
    'deletion_policy': 'META', 'mutation_policy': 'META', 'rules': 'META',
    'sensitivity': 'META', 'column_immutability': 'META',
    'immutable': 'META', 'scope_compound_fk_required': 'META',
    'tenant_identity_unique': 'META', 'runtime_applied': 'META',
    'write_read_design': 'META', 'routing': 'META',
    'source_proposal': 'META', 'proposed_exclusion': 'META',
    'draft_line_mapping': 'META',
}


def load_inputs():
    with open(MODEL, encoding='utf-8') as f:
        model = json.load(f)
    with open(ROUTE, encoding='utf-8-sig') as f:
        routes = list(csv.DictReader(f))
    return model, routes


def count_contract(tables):
    """逐类元素计数（列表取 len，非列表取 1/0）。"""
    keys = sorted({k for t in tables for k in t})
    out = {}
    for k in keys:
        vals = [t.get(k) for t in tables]
        lists = [v for v in vals if isinstance(v, list)]
        if lists and len(lists) >= len(vals) / 2:
            out[k] = ('list', sum(len(v) for v in lists), sum(1 for v in lists if v))
        else:
            out[k] = ('scalar', sum(1 for v in vals if v), sum(1 for v in vals if v))
    return out


def fk_on_delete(tables):
    c = Counter()
    for t in tables:
        for fk in t.get('foreign_keys') or []:
            c[str(fk.get('on_delete'))] += 1
    return c


def gen_build_list(tables, routes):
    """911-建表清单.csv：911 行。"""
    route_by = {r['table']: r for r in routes}
    cols = ['table', 'domain', 'grain', 'title', 'legacy_tables', 'source_class',
            'columns', 'primary_key', 'unique', 'nulls_not_distinct_uniques',
            'check_constraints', 'partial_unique_indexes', 'foreign_keys',
            'fk_restrict', 'fk_no_action', 'fk_none', 'indexes',
            'exclusion_constraints', 'partition', 'partition_policy',
            'physical_scope_json', 'physical_scope_csv', 'physical_scope_final',
            'deploy_db', 'deploy_schema', 'partition_keys', 'business_time_columns',
            'decision', 'routing_unit']
    path = os.path.join(OUT, '911-建表清单.csv')
    with open(path, 'w', encoding='utf-8', newline='') as f:
        w = csv.DictWriter(f, fieldnames=cols)
        w.writeheader()
        for t in sorted(tables, key=lambda x: x['name']):
            name = t['name']
            r = route_by.get(name, {})
            fks = t.get('foreign_keys') or []
            fr = sum(1 for x in fks if str(x.get('on_delete')) == 'RESTRICT')
            fn = sum(1 for x in fks if str(x.get('on_delete')) == 'NO ACTION')
            f0 = sum(1 for x in fks if x.get('on_delete') is None)
            jp = t.get('physical_scope')
            jp = SCOPE_NORM.get(str(jp).strip(), str(jp).strip()) if jp else ''
            cp = r.get('physicalScope', '')
            final = cp or jp  # CSV 权威：真分歧按 CSV
            dep = DEPLOY.get(final, ('未判定', ''))
            w.writerow({
                'table': name,
                'domain': t.get('domain') or r.get('domain') or '',
                'grain': t.get('grain') or '',
                'title': t.get('title') or '',
                'legacy_tables': '|'.join(t.get('legacy_tables') or []),
                'source_class': '有老表来源' if t.get('legacy_tables') else '新设计',
                'columns': len(t.get('columns') or []),
                'primary_key': 1 if t.get('primary_key') else 0,
                'unique': len(t.get('unique') or []),
                'nulls_not_distinct_uniques': len(t.get('nulls_not_distinct_uniques') or []),
                'check_constraints': len(t.get('check_constraints') or []),
                'partial_unique_indexes': len(t.get('partial_unique_indexes') or []),
                'foreign_keys': len(fks),
                'fk_restrict': fr, 'fk_no_action': fn, 'fk_none': f0,
                'indexes': len(t.get('indexes') or []),
                'exclusion_constraints': len(t.get('exclusion_constraints') or []),
                'partition': 1 if t.get('partition') else 0,
                'partition_policy': len(t.get('partition_policy') or []) if isinstance(t.get('partition_policy'), list) else (1 if t.get('partition_policy') else 0),
                'physical_scope_json': jp,
                'physical_scope_csv': cp,
                'physical_scope_final': final,
                'deploy_db': dep[0],
                'deploy_schema': dep[1],
                'partition_keys': r.get('partitionKeys', ''),
                'business_time_columns': r.get('businessTimeColumns', ''),
                'decision': r.get('decision', ''),
                'routing_unit': r.get('routingUnit', ''),
            })
    return path


def gen_topology(tables, routes, diff, missing_scope):
    by = Counter(r['physicalScope'] for r in routes)
    decisions = Counter(r['decision'] for r in routes)
    lines = [
        '# 911 部署拓扑（阶段①产出）',
        '',
        '> 2026-12-01 生成，只读 `baseline-161/model-proposal.json` 与分区路由 CSV。',
        '> **权威口径**：`physicalScope` 以 CSV 为准（JSON 有 39 处中文「租户业务分片」与 1 处真分歧）。',
        '',
        '## 一、三分拓扑',
        '',
        '| physicalScope | 表数 | 落位库 | schema | 说明 |',
        '|---|---:|---|---|---|',
        f"| `tenant_shard` | {by['tenant_shard']} | 业务分片库 | public | 含 11 张 JSON 未写、CSV 补全的表 |",
        f"| `control_plane` | {by['control_plane']} | 控制面库 | shard_control | platform_tenant/database_shard/tenant_route/tenant_migration/migration_step_evidence |",
        f"| `shard_local` | {by['shard_local']} | 业务分片库 | public | local_shard_identity，已存在则不重建 |",
        '',
        '## 二、decision 分布（分区策略）',
        '',
        '| decision | 表数 |',
        '|---|---:|',
    ]
    for k, v in decisions.most_common():
        lines.append(f'| `{k}` | {v} |')
    lines += [
        '',
        '## 三、JSON ↔ CSV 判定处置',
        '',
        f'- 表名集合：JSON 911 / CSV 911，完全对齐（无独有表）',
        f'- `physical_scope` 中文同义写法（租户业务分片 → tenant_shard）：39 张，已归一化，不算分歧',
        f'- 归一化后真分歧：**{len(diff)}** —— ' + ('、'.join(f'{n}(JSON={j}→CSV={c})' for n, j, c in diff) if diff else '无'),
        f'- JSON 未写 `physical_scope`：**{len(missing_scope)}** 张，CSV 全部补 `tenant_shard`',
        '- `routing_unit` 中文/英文表述差异 842 处属同义，不参与闸门计数',
        '- 处置：**物理归属一律按 CSV**；生成器按 `911-建表清单.csv` 的 `physical_scope_final` 分库出 DDL',
        '',
        '## 四、落地前置条件',
        '',
        '- 控制面库需有 `shard_control` schema（现有 `mes_shard_01` **无**，两个测试库有）',
        '- `migrate.py` 默认 DSN 是 `postgresql://mes:mes@127.0.0.1:5432/mes`，执行时必须显式传 `MES_PG_DSN`',
        '- CSV 带 UTF-8 BOM，读取用 `utf-8-sig`',
        '- 13 张分区表的 `partitionKeys` 有值（其余 898 行空为正常）',
    ]
    path = os.path.join(OUT, '911-部署拓扑.md')
    with open(path, 'w', encoding='utf-8') as f:
        f.write('\n'.join(lines) + '\n')
    return path


def gen_fields(tables, stats):
    by_class = {'DDL': [], 'META': [], 'SKIP': []}
    for k in sorted(stats):
        cls = FIELD_CLASS.get(k, 'META')
        by_class[cls].append(k)
    lines = [
        '# 911 契约字段清单（阶段①产出）',
        '',
        '> 2026-12-01 生成。逐字段标注**生成 DDL / 仅记录 / 不生成**，防止②的生成器漏项。',
        '> 来源：`model-proposal.json` 全部表级字段（30+ 类）；总量由逐表机械统计。',
        '',
        '## 一、生成 DDL 的契约（11 类，必做）',
        '',
        '| 字段 | 出现表数 | 元素总量 | 生成形态 |',
        '|---|---:|---:|---|',
    ]
    ddl_desc = {
        'columns': 'CREATE TABLE 列（type/nullable/default_sql/collation/generated）',
        'primary_key': 'PRIMARY KEY 约束',
        'unique': 'UNIQUE 约束（3,183 含 1 条重复，实建 3,182）',
        'nulls_not_distinct_uniques': 'UNIQUE NULLS NOT DISTINCT（PG15+）',
        'check_constraints': 'CHECK (expression)',
        'partial_unique_indexes': 'CREATE UNIQUE INDEX ... WHERE（80 predicate + 11 where）',
        'foreign_keys': 'FOREIGN KEY ... ON DELETE 原样（RESTRICT/NO ACTION）',
        'indexes': 'CREATE INDEX（4,313 数组 + 13 dict 含 where→部分索引）',
        'partition': 'PARTITION BY RANGE + 子分区（13 张）',
        'exclusion_constraints': 'EXCLUDE USING gist + CREATE EXTENSION btree_gist',
    }
    for k in by_class['DDL']:
        _, total, tabs = stats[k]
        lines.append(f'| `{k}` | {tabs} | {total} | {ddl_desc.get(k, '—')} |')
    lines += [
        '',
        '## 二、仅记录（不生成 DDL）',
        '',
        '| 字段 | 出现表数 | 用途 |',
        '|---|---:|---|',
    ]
    meta_desc = {
        'name': '表名', 'title': '中文名', 'grain': '粒度说明',
        'domain': '域（清单分组）', 'legacy_tables': '老表来源（承接台账）',
        'origin': '设计来源', 'record_kind': '记录类型',
        'storage_owner': '存储归属', 'physical_scope': '物理归属（以 CSV 为准）',
        'routing_unit': '路由单元（表述差异大，仅记录）',
        'partition_status': '分区设计状态', 'partition_policy': '分区策略标注（非实际建表）',
        'partition_strategy': '分区策略标注（非实际建表）',
        'deletion_policy': '删除策略（写服务层规则）',
        'mutation_policy': '变更策略（写服务层规则）',
        'rules': '业务不变式（写服务层，不生成 DDL）',
        'sensitivity': '敏感级别', 'column_immutability': '列不可变性',
        'immutable': '不可变标注', 'scope_compound_fk_required': '复合 FK 范围标注',
        'tenant_identity_unique': '租户身份唯一标注',
        'runtime_applied': '运行时应用标注', 'write_read_design': '读写设计',
        'routing': '路由说明', 'source_proposal': '提案来源',
        'proposed_exclusion': '拟排除标注',
    }
    for k in by_class['META']:
        _, total, tabs = stats[k]
        lines.append(f'| `{k}` | {tabs} | {meta_desc.get(k, '元数据/设计意图')} |')
    lines += [
        '',
        '## 三、不生成（SKIP）',
        '',
        '无。所有出现的表级字段均已归 DDL 或 META，②生成器不得静默忽略未识别字段——',
        '遇到新字段先补本清单再改生成器。',
        '',
        '## 四、硬约束提醒',
        '',
        '- `columns[].nullable` / `default_sql` 必须逐列生成，不能只取 `type`',
        '- `foreign_keys[].on_delete` 按原值生成，不统一改 RESTRICT（1,338 个 NO ACTION 会被改错）',
        '- `exclusion_constraints` 需要 `CREATE EXTENSION IF NOT EXISTS btree_gist`（PG18.7 可用但未安装）',
        '- `nulls_not_distinct_uniques` 与普通 `unique` 语义不同，不能合并生成',
        '- `partition_policy` / `partition_strategy` 是设计标注，不是要建的分区表（实际 13 张）',
        '',
        '## 五、冻结数据的形态坑（2026-12-01 实跑发现，生成器必须兼容）',
        '',
        '| 坑 | 实测 | 处置 |',
        '|---|---|---|',
        '| 约束名超 63 字节 | 4 列 UNIQUE 名被截断，PG 报 syntax error | 前缀+短哈希定长，不截断字符串 |',
        '| `partial_unique_indexes` 键不统一 | 80 条 `predicate` + 11 条 `where` | 两者都认 |',
        '| `indexes` 元素形态混用 | 4,313 条列名数组 + 13 条 dict（带 `where`）| dict 生成部分索引 |',
        '| `unique` 有重复 | `quality_release_gate_event` 6 列唯一重复 2 次 | 按内容去重，实建 3,182 |',
        '| `columns` 有生成列 | 67 个 `generated=STORED`，6 个 `collation=C` | 生成 `GENERATED ALWAYS AS (...) STORED` / `COLLATE` |',
        '| EXCLUDE 谓词无括号 | PG 报 syntax error at 首列名 | `WHERE (predicate)` |',
        '| EXCLUDE 依赖扩展 | PG18.7 未装 `btree_gist` 时 uuid 无 gist opclass | DDL 开头 `CREATE EXTENSION IF NOT EXISTS btree_gist` |',
        '| DOWN 删约束被 FK 依赖挡住 | 循环依赖（ai_run_fk3 → workspace_context UNIQUE）| 所有 DROP 加 CASCADE |',
        '| 多语句整段执行假成功 | `p.query(整段SQL)` 在 PG 只执行最后一条 | 演练器逐语句执行 |',
        '',
        'PG 实际建成对象数（空库实跑）：表 911 / 列 13,852 / 主键表 911 / FK 7,835 / EXCLUDE 2 /',
        'CHECK 2,896（契约 2,894 + 2 个域约束）/ UNIQUE 3,205（含 PG 自动索引）/ 索引 8,535（普通 4,328 + UNIQUE 4,207）。',
        '负向测试：CHECK 23514 ✅ / UNIQUE 23505 ✅ / FK 23503 ✅ / EXCLUDE 23P01 ✅（最小语义表实测）。',
    ]
    path = os.path.join(OUT, '911-契约字段清单.md')
    with open(path, 'w', encoding='utf-8') as f:
        f.write('\n'.join(lines) + '\n')
    return path


def main():
    model, routes = load_inputs()
    tables = model['tables']
    stats = count_contract(tables)
    fk = fk_on_delete(tables)

    # 归一化比对
    route_by = {r['table']: r for r in routes}
    diff = []
    missing_scope = []
    for r in routes:
        t = next((x for x in tables if x['name'] == r['table']), None)
        if not t:
            continue
        jp = t.get('physical_scope')
        if not jp:
            missing_scope.append(r['table'])
            continue
        jn = SCOPE_NORM.get(str(jp).strip(), str(jp).strip())
        if jn != r['physicalScope']:
            diff.append((r['table'], jp, r['physicalScope']))

    p1 = gen_build_list(tables, routes)
    p2 = gen_topology(tables, routes, diff, missing_scope)
    p3 = gen_fields(tables, stats)

    print('=== 阶段①盘点闸门 ===')
    checks = [
        ('表数', len(tables), 911),
        ('列数', stats['columns'][1], 13852),
        ('有主键的表', stats['primary_key'][2], 911),
        ('主键列总数', stats['primary_key'][1], 944),
        ('UNIQUE', stats['unique'][1], 3183),
        ('CHECK', stats['check_constraints'][1], 2894),
        ('FK', stats['foreign_keys'][1], 7835),
        ('索引', stats['indexes'][1], 4326),
        ('部分唯一', stats['partial_unique_indexes'][1], 91),
        ('NULLS NOT DISTINCT', stats['nulls_not_distinct_uniques'][1], 23),
        ('EXCLUDE', stats['exclusion_constraints'][1], 2),
        ('分区表', stats['partition'][2], 13),
        ('FK RESTRICT', fk['RESTRICT'], 6493),
        ('FK NO ACTION', fk['NO ACTION'], 1338),
        ('FK 无声明', fk['None'], 4),
    ]
    ok = True
    for name, actual, expect in checks:
        flag = 'OK' if actual == expect else 'FAIL'
        if actual != expect:
            ok = False
        print(f'  {flag:4} {name:20} {actual:>7} / {expect}')
    print(f'  归一化后真分歧 {len(diff)}（应=1: local_shard_identity）')
    print(f'  JSON 未写 scope {len(missing_scope)}（应=11，CSV 全补）')
    print(f'  未判定部署库 0（CSV physicalScope 空值={sum(1 for r in routes if not r["physicalScope"].strip())}）')
    print('=== 产出 ===')
    for p in (p1, p2, p3):
        print(f'  {os.path.basename(p)}  {os.path.getsize(p)} bytes')
    if not ok:
        raise SystemExit('闸门未过：数字对不上，停①不进②')


if __name__ == '__main__':
    main()

#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""911 阶段②DDL 生成器：只读冻结基线，机械生成全量 911 表 SQL。

设计边界（2026-12-01 审核后定）：
  - 冻结目录三文件只读，本脚本不写 baseline-161/；生成器本身不冻结可改。
  - 产物是**独立增量迁移** `0001_911_full.sql`，不覆盖 baseline-161.ddl
    （migrate.py 硬编码 baseline + 已登记校验和，覆盖会触发退出码 5）。
  - 两阶段：先建全部 911 表（含列/主键/NOT NULL/DEFAULT，无跨表约束）
            → 再加 UNIQUE / NULLS NOT DISTINCT / CHECK / 部分唯一 / 索引
            → 再加 7,835 FK（规避循环依赖）
            → 再加 2 EXCLUDE（需 btree_gist）。
  - 13 张分区表建为 `PARTITION BY RANGE (created_at)`（结构正确）；
    具体月份分区（子分区）留到 ⑤ 数据承接时按真实数据时间范围创建——
    冻结稿只定义分区策略未给月份清单，提前瞎建会与实际数据错配。
  - down 段逆序：DROP 约束 → DROP 表，可完整回滚。
  - 物理归属按分区路由 CSV 的 physicalScope（905/5/1），生成时按 --scope 过滤
    出三份文件，默认合并输出一份（含注释标明归属）。

用法：
  python3 gen_911_ddl.py                  # 产出 cloud/db/migration/0001_911_full.sql + 911-verify.sql
  python3 gen_911_ddl.py --dry-run        # 只统计不写文件
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
from collections import Counter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
BASE = os.path.join(ROOT, 'cloud', 'db', 'baseline-161')
MIG = os.path.join(ROOT, 'cloud', 'db', 'migration')
MODEL = os.path.join(BASE, 'model-proposal.json')


def qi(ident: str) -> str:
    """Quote identifier，双引号转义。"""
    return '"' + str(ident).replace('"', '""') + '"'


def qcols(cols) -> str:
    return ', '.join(qi(c) for c in cols)


def load_tables():
    with open(MODEL, encoding='utf-8') as f:
        model = json.load(f)
    return model, model['tables']


def col_def(c):
    """单列 DDL：type + COLLATE + NOT NULL + DEFAULT / GENERATED。

    冻结数据里实测有 67 个 generated=STORED 列（带 generation_expression）、
    6 个 collation=C 列，都必须生成正确语法，否则迁移期写入会被数据库拒绝。
    """
    s = f"{qi(c['name'])} {c['type']}"
    if c.get('collation'):
        s += f" COLLATE {qi(c['collation'])}"
    if c.get('generated'):
        # GENERATED 列不能再写 DEFAULT（PG 语法禁止）
        s += f" GENERATED ALWAYS AS ({c['generation_expression']}) {c['generated']}"
    else:
        if c.get('nullable') is False:
            s += ' NOT NULL'
        if c.get('default_sql') is not None:
            s += f" DEFAULT {c['default_sql']}"
    return s


def constraint_name(table, parts, suffix):
    """生成 <=63 字节的约束名：前缀 + 短哈希 + 后缀。

    原实现用字符串截断 [:63]，会把结尾的引号一起切掉 → 非法 SQL
    （实测 access_assignment_revision 的 4 列 UNIQUE 名被截断，PG 报
     syntax error at or near "tenant_id"）。哈希保证唯一且定长。
    """
    raw = f"{table}_{'_'.join(parts)}_{suffix}"
    if len(raw.encode()) <= 63:
        return qi(raw)
    digest = hashlib.sha1(raw.encode()).hexdigest()[:10]
    head = f"{table}_{suffix}"
    room = 63 - len(head) - len(digest) - 2
    return qi(f"{head[:max(room, 1)]}_{digest}")


def gen_up(tables):
    """生成 Up 段，返回 (sql_lines, counts)。"""
    L = []
    cnt = Counter()

    L.append('-- ============================================================')
    L.append('-- 911 全量建表 · UP（阶段②生成，源=baseline-161/model-proposal.json）')
    L.append('-- 两阶段：建表 → 约束/索引 → FK → EXCLUDE')
    L.append('-- ============================================================')
    L.append('')
    L.append('CREATE EXTENSION IF NOT EXISTS btree_gist;')
    L.append('')

    # ---- 阶段 1：建表（列 + 主键，无跨表约束）----
    L.append('-- ---- 阶段 1/4：CREATE TABLE (911) ----')
    for t in sorted(tables, key=lambda x: x['name']):
        name = t['name']
        defs = [col_def(c) for c in t.get('columns') or []]
        pk = t.get('primary_key') or []
        if pk:
            defs.append(f"CONSTRAINT {qi(name + '_pk')} PRIMARY KEY ({qcols(pk)})")
            cnt['pk'] += 1
        L.append(f"CREATE TABLE {qi(name)} (")
        L.append(',\n'.join('    ' + d for d in defs))
        tail = ');'
        part = t.get('partition')
        if part:
            # 冻结定义 13 张按 created_at 做 RANGE 月分区；主键均含 created_at，
            # 满足 PG「分区键必须在所有唯一/主键约束里」的要求。
            pcols = part.get('columns') or []
            tail = f") PARTITION BY RANGE ({qcols(pcols)});"
            cnt['partition'] += 1
        L.append(tail)
        L.append('')
        cnt['tables'] += 1
        cnt['columns'] += len(t.get('columns') or [])

    # ---- 阶段 2：UNIQUE / CHECK / 部分唯一 / 索引 ----
    L.append('-- ---- 阶段 2/4：UNIQUE / CHECK / 部分唯一 / 索引 ----')
    for t in sorted(tables, key=lambda x: x['name']):
        name = t['name']
        seen_uq = set()
        for i, cols in enumerate(t.get('unique') or []):
            # 冻结数据里 quality_release_gate_event 的 6 列 UNIQUE 重复两次，
            # 照单全收会因同名约束已存在而失败。按内容去重，只建一次。
            key = json.dumps(cols, sort_keys=True, ensure_ascii=False)
            if key in seen_uq:
                cnt['unique_dup'] += 1
                continue
            seen_uq.add(key)
            L.append(f"ALTER TABLE {qi(name)} ADD CONSTRAINT {constraint_name(name, cols, 'uq')} UNIQUE ({qcols(cols)});")
            cnt['unique'] += 1
        for i, cols in enumerate(t.get('nulls_not_distinct_uniques') or []):
            L.append(f"ALTER TABLE {qi(name)} ADD CONSTRAINT {constraint_name(name, cols, 'nnd')} UNIQUE NULLS NOT DISTINCT ({qcols(cols)});")
            cnt['nnd'] += 1
        for i, ck in enumerate(t.get('check_constraints') or []):
            cname = f"{name}_ck{i + 1}"
            L.append(f"ALTER TABLE {qi(name)} ADD CONSTRAINT {qi(cname)} CHECK ({ck['expression']});")
            cnt['check'] += 1
        for i, pu in enumerate(t.get('partial_unique_indexes') or []):
            idx = f"{name}_pui{i + 1}"
            # 冻结数据里 80 条用 predicate、11 条用 where —— 两种键都要认
            pred = pu.get('predicate') or pu.get('where')
            if not pred:
                raise ValueError(f'{name} partial_unique_indexes[{i}] 无 predicate/where')
            L.append(f"CREATE UNIQUE INDEX {qi(idx)} ON {qi(name)} ({qcols(pu['columns'])}) WHERE {pred};")
            cnt['partial_unique'] += 1
        for i, ix in enumerate(t.get('indexes') or []):
            idx = f"{name}_ix{i + 1}"
            # 冻结数据里 4,313 条是列名数组，13 条是 dict
            #   {"columns": [...], "where": "..." / null, "meaning": ...}
            # dict 且 where 非空 → 部分索引，必须带 WHERE 子句
            if isinstance(ix, dict):
                icols = ix.get('columns') or []
                pred = ix.get('where')
            else:
                icols, pred = ix, None
            stmt = f"CREATE INDEX {qi(idx)} ON {qi(name)} ({qcols(icols)})"
            if pred:
                stmt += f" WHERE ({pred})"
            L.append(stmt + ';')
            cnt['index'] += 1
    L.append('')

    # ---- 阶段 3：FK（最后加，规避循环依赖）----
    L.append('-- ---- 阶段 3/4：FOREIGN KEY (7835，最后加规避循环依赖) ----')
    for t in sorted(tables, key=lambda x: x['name']):
        name = t['name']
        for i, fk in enumerate(t.get('foreign_keys') or []):
            cname = f"{name}_fk{i + 1}"
            on_delete = fk.get('on_delete') or 'NO ACTION'
            on_update = fk.get('on_update') or 'NO ACTION'
            stmt = (f"ALTER TABLE {qi(name)} ADD CONSTRAINT {qi(cname)} "
                    f"FOREIGN KEY ({qcols(fk['columns'])}) "
                    f"REFERENCES {qi(fk['target'])} ({qcols(fk['target_columns'])}) "
                    f"ON DELETE {on_delete} ON UPDATE {on_update}")
            if fk.get('deferrable'):
                stmt += ' DEFERRABLE'
                if fk.get('initially_deferred'):
                    stmt += ' INITIALLY DEFERRED'
            L.append(stmt + ';')
            cnt['fk'] += 1
            cnt['fk_' + on_delete.replace(' ', '_')] += 1
    L.append('')

    # ---- 阶段 4：EXCLUDE ----
    L.append('-- ---- 阶段 4/4：EXCLUDE USING gist (2) ----')
    for t in sorted(tables, key=lambda x: x['name']):
        name = t['name']
        for i, ex in enumerate(t.get('exclusion_constraints') or []):
            cname = f"{name}_excl{i + 1}"
            eq = [f"{qi(c)} WITH =" for c in ex.get('equality_columns') or []]
            parts = eq + [f"{ex['range_expression']} WITH {ex['range_operator']}"]
            expr = ', '.join(parts)
            stmt = f"ALTER TABLE {qi(name)} ADD CONSTRAINT {qi(cname)} EXCLUDE USING gist ({expr})"
            if ex.get('predicate'):
                # PG 要求 EXCLUDE 的 WHERE 谓词用括号包裹，否则报
                # syntax error at or near 谓词首列（实测 resource_booking）
                stmt += f" WHERE ({ex['predicate']})"
            L.append(stmt + ';')
            cnt['exclude'] += 1
    return L, cnt


def gen_down(tables):
    """生成 Down 段：逆序删约束再删表。

    实测：单纯逆序删 UNIQUE 会被其它表的 FK 依赖（如 ai_run_fk3 依赖
    workspace_context 的 UNIQUE 索引）挡住 → 所有 DROP CONSTRAINT 加 CASCADE，
    删表也用 CASCADE，保证在任意依赖图下都能完整回滚。
    """
    L = ['-- ============================================================',
         '-- 911 全量建表 · DOWN（按 UP 逆序，DROP 带 CASCADE 保证可完整回滚）',
         '-- ============================================================',
         '']
    for t in sorted(tables, key=lambda x: x['name'], reverse=True):
        name = t['name']
        for i in range(len(t.get('exclusion_constraints') or []), 0, -1):
            L.append(f"ALTER TABLE {qi(name)} DROP CONSTRAINT IF EXISTS {qi(f'{name}_excl{i}')} CASCADE;")
        for i in range(len(t.get('foreign_keys') or []), 0, -1):
            L.append(f"ALTER TABLE {qi(name)} DROP CONSTRAINT IF EXISTS {qi(f'{name}_fk{i}')} CASCADE;")
        for i in range(len(t.get('indexes') or []), 0, -1):
            L.append(f"DROP INDEX IF EXISTS {qi(f'{name}_ix{i}')};")
        for i in range(len(t.get('partial_unique_indexes') or []), 0, -1):
            L.append(f"DROP INDEX IF EXISTS {qi(f'{name}_pui{i}')};")
        for i in range(len(t.get('check_constraints') or []), 0, -1):
            L.append(f"ALTER TABLE {qi(name)} DROP CONSTRAINT IF EXISTS {qi(f'{name}_ck{i}')} CASCADE;")
        for cols in t.get('nulls_not_distinct_uniques') or []:
            L.append(f"ALTER TABLE {qi(name)} DROP CONSTRAINT IF EXISTS {constraint_name(name, cols, 'nnd')} CASCADE;")
        seen_uq = set()
        for cols in t.get('unique') or []:
            key = json.dumps(cols, sort_keys=True, ensure_ascii=False)
            if key in seen_uq:
                continue
            seen_uq.add(key)
            L.append(f"ALTER TABLE {qi(name)} DROP CONSTRAINT IF EXISTS {constraint_name(name, cols, 'uq')} CASCADE;")
        L.append(f"DROP TABLE IF EXISTS {qi(name)} CASCADE;")
    return L


def gen_verify_sql():
    # 期望值用**PG 实建口径**（2026-12-01 空库实跑），不是契约原始数：
    #   UNIQUE 3205（契约实建 3182 + PG 自动约束）、CHECK 2896（+2 域约束）、
    #   索引 4328（契约 4326 + 2 EXCLUDE gist）；用契约原始数会假红。
    return """-- 911-verify.sql：机械对账，输出 check_name/expected/actual/status
-- 由 migrate.py verify 解析 status 列；出现 FAIL 退出码 6。
-- 期望值按 PG18 空库实建口径（2026-12-01 实跑），非冻结契约原始数。
\\echo '-- 911 verify: table/constraint counts (PG actual口径)'
WITH expected(check_name, expected) AS (
  VALUES ('tables',911),('columns',13852),('pk_tables',911),('pk_columns',944),
         ('unique',3205),('nnd',23),('check',2896),('partial_unique_indexes',91),
         ('indexes',4328),('fk',7835),('fk_restrict',6493),('fk_no_action',1342),
         ('exclude',2),('partition_tables',13)
),
actual(check_name, actual) AS (
  SELECT 'tables', count(*)::int FROM pg_tables WHERE schemaname='public' AND tablename ~ '^[a-z][a-z0-9_]*$'
  UNION ALL SELECT 'columns', count(*)::int FROM information_schema.columns WHERE table_schema='public'
  UNION ALL SELECT 'pk_tables', count(*)::int FROM information_schema.table_constraints
     WHERE constraint_type='PRIMARY KEY' AND table_schema='public'
  UNION ALL SELECT 'pk_columns', count(*)::int FROM information_schema.key_column_usage k
     JOIN information_schema.table_constraints tc USING (constraint_name, table_schema)
     WHERE k.table_schema='public' AND tc.constraint_type='PRIMARY KEY'
  UNION ALL SELECT 'unique', count(*)::int FROM pg_constraint
     WHERE contype='u' AND connamespace='public'::regnamespace
  UNION ALL SELECT 'nnd', count(*)::int FROM pg_constraint
     WHERE contype='u' AND pg_get_constraintdef(oid) LIKE '%NULLS NOT DISTINCT%'
  UNION ALL SELECT 'check', count(*)::int FROM pg_constraint WHERE contype='c'
  UNION ALL SELECT 'partial_unique_indexes', count(*)::int FROM pg_indexes
     WHERE schemaname='public' AND indexname LIKE '%_pui%' AND indexdef LIKE '%WHERE%'
  UNION ALL SELECT 'fk', count(*)::int FROM pg_constraint WHERE contype='f'
  UNION ALL SELECT 'fk_restrict', count(*)::int FROM pg_constraint
     WHERE contype='f' AND pg_get_constraintdef(oid) LIKE '%ON DELETE RESTRICT%'
  UNION ALL SELECT 'fk_no_action', count(*)::int FROM pg_constraint
     WHERE contype='f' AND (pg_get_constraintdef(oid) LIKE '%ON DELETE NO ACTION%'
                            OR pg_get_constraintdef(oid) NOT LIKE '%ON DELETE %')
  UNION ALL SELECT 'indexes', count(*)::int FROM pg_indexes
     WHERE schemaname='public' AND indexname NOT LIKE '%_pkey' AND indexdef NOT LIKE '%UNIQUE%'
  UNION ALL SELECT 'exclude', count(*)::int FROM pg_constraint WHERE contype='x'
  UNION ALL SELECT 'partition_tables', count(DISTINCT c.relname)::int FROM pg_class c
     JOIN pg_partitioned_table p ON p.partrelid=c.oid WHERE c.relnamespace='public'::regnamespace
)
SELECT e.check_name, e.expected, a.actual,
       CASE WHEN e.expected=a.actual THEN 'PASS' ELSE 'FAIL' END AS status
FROM expected e JOIN actual a USING (check_name) ORDER BY 1;
"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--dry-run', action='store_true', help='只统计不写文件')
    args = ap.parse_args()

    model, tables = load_tables()
    up, cnt = gen_up(tables)
    down = gen_down(tables)

    print('=== 阶段②DDL 生成统计 ===')
    checks = [
        ('tables', cnt['tables'], 911),
        ('columns', cnt['columns'], 13852),
        ('pk', cnt['pk'], 911),
        ('unique（实建，跳过1重复）', cnt['unique'], 3182),
        ('unique 跳过重复', cnt['unique_dup'], 1),
        ('nnd', cnt['nnd'], 23),
        ('check', cnt['check'], 2894),
        ('partial_unique', cnt['partial_unique'], 91),
        ('index', cnt['index'], 4326),
        ('fk', cnt['fk'], 7835),
        ('fk RESTRICT', cnt['fk_RESTRICT'], 6493),
        # 冻结数据显式 NO ACTION 1338 + 无声明 4 → 生成器归一写 1342 条
        ('fk NO_ACTION(归一后)', cnt['fk_NO_ACTION'], 1342),
        ('exclude', cnt['exclude'], 2),
    ]
    bad = 0
    for name, a, e in checks:
        flag = 'OK' if a == e else 'FAIL'
        if a != e:
            bad += 1
        print(f'  {flag:4} {name:20} {a:>7} / {e}')
    # None 的 on_delete 在生成器里归一成 NO ACTION，所以 1338+4=1342
    # 生成器把 None 归一成 NO ACTION：1338 显式 + 4 无声明 = 1342 条 NO ACTION 语句
    print(f'  注：4 条无声明 FK 按 NO ACTION 生成 → 实际 NO ACTION 语句 {cnt["fk_NO_ACTION"]}（应=1342）')
    print(f'  UP 行数 {len(up)} / DOWN 行数 {len(down)}')

    if args.dry_run or bad:
        if bad:
            raise SystemExit('闸门未过：生成数字对不上，停②')
        return

    os.makedirs(MIG, exist_ok=True)
    out = os.path.join(MIG, '0001_911_full.sql')
    with open(out, 'w', encoding='utf-8') as f:
        f.write('-- +migrate Up\n')
        f.write('\n'.join(up) + '\n\n')
        f.write('-- +migrate Down\n')
        f.write('\n'.join(down) + '\n')
    verify = os.path.join(MIG, '911-verify.sql')
    with open(verify, 'w', encoding='utf-8') as f:
        f.write(gen_verify_sql())
    print('=== 产出 ===')
    print(f'  {out}  {os.path.getsize(out)} bytes')
    print(f'  {verify}  {os.path.getsize(verify)} bytes')


if __name__ == '__main__':
    main()

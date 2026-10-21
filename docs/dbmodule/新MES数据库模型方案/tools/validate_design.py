"""验证本地候选设计与来源证据，不连接或修改任何数据库。"""
from pathlib import Path
from collections import Counter
import csv
import hashlib
import json
import re

ROOT = Path(__file__).resolve().parents[1]


def csv_rows(path):
    with path.open(encoding='utf-8-sig', newline='') as stream:
        return list(csv.DictReader(stream))


def validate(model):
    tables = model['tables']
    by = {t['name']: t for t in tables}
    assert len(by) == len(tables), '表名重复'
    assert not set(by) & {'legacy_record_map', 'ai_run', 'ai_evidence', 'ai_proposal', 'knowledge_chunk'}
    for table in tables:
        name = table['name']
        cols = {c['name']: c for c in table['columns']}
        assert len(cols) == len(table['columns']), (name, '列名重复')
        assert table['primary_key'] == ['id'] and cols['id']['type'] == 'uuid'
        assert not cols['id']['nullable']
        if name != 'tenant':
            assert not cols['tenant_id']['nullable']
            assert ['tenant_id', 'id'] in table['unique']
        for field in cols.values():
            assert re.fullmatch(r'uuid|text|integer|bigint|boolean|date|timestamptz|jsonb|varchar\(\d+\)|numeric\(\d+,\d+\)', field['type']), (name, field['name'], '类型未落实')
        for constraint in [table['primary_key']] + table['unique'] + table['indexes']:
            assert constraint and len(set(constraint)) == len(constraint)
            assert set(constraint) <= cols.keys(), (name, constraint)
        expected_nullable_uniques = [u for u in table['unique'] if any(cols[n]['nullable'] for n in u)]
        assert table['nulls_not_distinct_uniques'] == expected_nullable_uniques
        declared_refs = {c['name']: c['ref'] for c in cols.values() if c['ref']}
        assert len(declared_refs) == len(table['foreign_keys'])
        for fk in table['foreign_keys']:
            target = by[fk['target']]
            target_cols = {c['name']: c for c in target['columns']}
            assert fk['on_delete'] == fk['on_update'] == 'RESTRICT'
            assert fk['target_columns'] in [target['primary_key']] + target['unique']
            assert len(fk['columns']) == len(fk['target_columns'])
            for source_column, target_column in zip(fk['columns'], fk['target_columns']):
                assert cols[source_column]['type'] == target_cols[target_column]['type']
            source_ref = fk['columns'][-1]
            assert declared_refs[source_ref] == fk['target']
            if fk['target'] == 'tenant':
                assert fk['columns'] == ['tenant_id'] and fk['target_columns'] == ['id']
            else:
                assert fk['columns'] == ['tenant_id', source_ref]
                assert fk['target_columns'] == ['tenant_id', 'id']
        for check in table['check_constraints']:
            assert set(check['columns']) <= cols.keys()
            expression = re.sub(r"'[^']*'", '', check['expression'])
            tokens = set(re.findall(r'[a-zA-Z_][a-zA-Z_0-9]*', expression))
            keywords = {'AND', 'OR', 'IS', 'NULL', 'IN', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END', 'NOT', 'TRUE', 'FALSE', 'numeric'}
            assert tokens - keywords <= set(check['columns']), (name, 'CHECK字段声明与表达不一致', tokens)
            assert not re.search(r'\bSELECT\b', expression, re.I), '禁止跨行伪CHECK'
        for index in table['partial_unique_indexes']:
            assert set(index['columns'] + index['predicate_columns']) <= cols.keys()
    valuation = by['inventory_valuation_entry']
    assert any(c['name'] == 'is_effective' and c['type'] == 'boolean' for c in valuation['columns'])
    assert valuation['partial_unique_indexes'][0]['columns'] == ['tenant_id', 'inventory_txn_line_id']
    for name in ['cutting_policy_revision', 'wage_rule_revision', 'price_rule_revision',
                 'receivable_interest_policy_revision', 'commission_policy_revision']:
        policy = by[name]
        fields = {c['name']: c for c in policy['columns']}
        assert fields['rule_revision_id']['ref'] == 'business_rule_revision'
        assert ['tenant_id', 'rule_revision_id'] in policy['unique']
        assert not {'code', 'revision_no', 'valid_from', 'valid_to', 'status', 'priority'} & fields.keys(), '不得有两套版本/审批状态权威'
    revision_fields = {c['name'] for c in by['business_rule_revision']['columns']}
    assert {'engine_version', 'contract_snapshot', 'content_digest'} <= revision_fields
    assert 'content_digest' in {c['name'] for c in by['rule_change_review']['columns']}
    for name, key in [('employee_identifier', ['tenant_id', 'namespace', 'code']),
                      ('file_transfer', ['tenant_id', 'request_key']),
                      ('scan_event', ['tenant_id', 'request_key']),
                      ('data_exchange_batch', ['tenant_id', 'request_key']),
                      ('data_exchange_row', ['tenant_id', 'batch_id', 'line_no'])]:
        assert key in by[name]['unique'], (name, '身份/请求幂等唯一键缺失')
    targets = {'item_id', 'spec_id', 'partner_id', 'employee_id',
               'maintenance_id', 'nonconformance_id', 'sales_order_id'}
    links = by['document_business_link']
    assert targets <= {c['name'] for c in links['columns'] if c['ref'] and c['nullable']}
    assert any(set(c['columns']) == targets and '= 1' in c['expression']
               for c in links['check_constraints']), '业务附件目标互斥约束缺失'
    assert any({'status', 'revision_id', 'committed_at'} <= set(c['columns'])
               for c in by['file_transfer']['check_constraints'])
    assert any({'direction', 'status', 'approved_by', 'approved_at'} <= set(c['columns'])
               for c in by['data_exchange_batch']['check_constraints'])
    return by


def main():
    model = json.loads((ROOT / 'model.json').read_text())
    by = validate(model)
    tables = model['tables']
    stats = json.loads((ROOT / '模型统计.json').read_text())
    assert stats['tables'] == len(tables)
    assert stats['columns'] == sum(len(t['columns']) for t in tables)
    assert stats['domains'] == dict(Counter(t['domain'] for t in tables))
    rows = csv_rows(ROOT / '新模型字段字典.csv')
    expected = {(t['name'], c['name']): (t, c) for t in tables for c in t['columns']}
    assert len(rows) == len(expected)
    assert len({(r['table'], r['column']) for r in rows}) == len(rows)
    for row in rows:
        table, column = expected[(row['table'], row['column'])]
        assert row['domain'] == table['domain']
        for key in ['type', 'default', 'description']:
            assert row[key] == column[key]
        assert row['reference'] == column['ref'] and row['nullable'] == str(column['nullable'])
    sections = {'基础': '04', '生产': '05', '库存质量': '06', '供应销售': '07',
                '财务人事': '08', '设备能源': '09', '文档平台': '10'}
    for domain, prefix in sections.items():
        document = next(ROOT.glob(prefix + '-*.md')).read_text()
        blocks = re.split(r'^## ', document, flags=re.M)[1:]
        parsed = {}
        for block in blocks:
            name = block.split(' · ')[0]
            parsed[name] = [re.split(r'\s*\|\s*', line.strip('| ')) for line in block.splitlines()
                            if line.startswith('| ') and not line.startswith('| 字段')]
        for table in [t for t in tables if t['domain'] == domain]:
            assert len(parsed[table['name']]) == len(table['columns'])
            for row, col in zip(parsed[table['name']], table['columns']):
                assert row == [col['name'], col['type'], '是' if col['nullable'] else '否', col['default'], col['description'], col['ref'] or '—']
            assert all(k['expression'] in document for k in table['check_constraints'])
    source = ROOT.parent / '旭德MES解析/MES数据库解析/数据导出'
    old = csv_rows(source / 'tables.csv')
    old_columns = {(r['table_name'], r['column_name']) for r in csv_rows(source / 'columns.csv')}
    old_names = {r['table_name'] for r in old}
    ledger = csv_rows(ROOT / '旧表去向台账-183表.csv')
    assert len(ledger) == len(old) == len({r['legacy_table'] for r in ledger}) == 183
    assert {r['legacy_table'] for r in ledger} == old_names
    actions = csv_rows(source / 'foreign_key_actions.csv')
    assert csv_rows(ROOT / '旧47外键状态专项台账.csv') == actions
    constraint_status = json.loads((ROOT / '旧库约束状态核对.json').read_text())
    assert constraint_status['foreign_keys'] == len(actions) == 47
    assert constraint_status['enabled'] == sum(r['is_disabled'] == 'False' for r in actions) == 47
    assert constraint_status['trusted'] == sum(r['is_not_trusted'] == 'False' for r in actions) == 44
    assert set(constraint_status['untrusted']) == {r['fk_name'] for r in actions if r['is_not_trusted'] == 'True'}
    assert len(constraint_status['untrusted']) == 3
    assert constraint_status['not_null_columns'] == 956 and constraint_status['nullable_columns'] == 1615
    assert constraint_status['has_default_unspecified'] == 2571
    assert not constraint_status['temporal_change_proven'] and not constraint_status['historical_orphans_checked']
    assert stats['candidate_target_mapped'] == sum(bool(r['target_tables']) for r in ledger)
    for table in tables:
        assert set(table['legacy_tables']) <= old_names
    for row in ledger:
        assert set(filter(None, row['target_tables'].split(','))) <= by.keys()
    mappings = csv_rows(ROOT / '关键字段业务语义对照.csv')
    for row in mappings:
        assert (row['source_table'], row['source_column']) in old_columns
        assert (row['target_table'], row['target_column']) in expected
    assert len(mappings) == stats['key_column_mappings']
    processes = csv_rows(ROOT / '旧过程审查台账-153项.csv')
    assert {r['procedure'] for r in processes} == {r['proc_name'] for r in csv_rows(source / 'procedures.csv')}
    assert len(processes) == 153
    other = csv_rows(ROOT / '旧视图函数审查台账-26项.csv')
    expected_objects = {('view', r['view_name']) for r in csv_rows(source / 'views.csv')}
    expected_objects |= {('function', r['object_name']) for r in csv_rows(source / 'functions.csv')}
    assert {(r['kind'], r['object']) for r in other} == expected_objects and len(other) == 26
    for record in json.loads((ROOT / '来源证据清单.json').read_text()):
        data = (ROOT.parent / record['path']).read_bytes()
        assert len(data) == record['bytes'] and hashlib.sha256(data).hexdigest() == record['sha256']
    source_manifest = json.loads((ROOT / '源码证据清单.json').read_text())
    for record in source_manifest:
        data = (ROOT.parent / record['path']).read_bytes()
        assert len(data) == record['bytes'] and hashlib.sha256(data).hexdigest() == record['sha256']
    source_objects = json.loads((ROOT / '旧179对象源码静态解析.json').read_text())
    assert len(source_objects) == 179
    assert all(o['definition_available'] and o['definition_bytes_match_manifest'] for o in source_objects)
    assert len({(o['kind'], o['schema'], o['object']) for o in source_objects}) == 179
    supplement = json.loads((ROOT / '补充证据清单-20261010.json').read_text())
    assert len(supplement) == len({r['path'] for r in supplement}) == 71
    for record in supplement:
        path = ROOT.parent / record['path']
        data = path.read_bytes()
        assert len(data) == record['bytes'] and hashlib.sha256(data).hexdigest() == record['sha256']
        if 'rows' in record:
            assert len(csv_rows(path)) == record['rows']
    source_root = ROOT.parent / '旭德MES解析/MES数据库解析/源码导出'
    callable_objects = {o['object'] for o in source_objects if o['kind'] != '视图'}
    for name in ['proc_params.csv', 'proc_write_targets.csv']:
        entries = csv_rows(source_root / name)
        assert len(entries) == 155 and {r['object'].split('.')[-1] for r in entries} == callable_objects
    assert len(csv_rows(ROOT / '旧179对象源码审查台账.csv')) == 179
    source_stats = json.loads((ROOT / '源码解析统计.json').read_text())
    assert source_stats['sql_lines'] == sum(o['lines'] for o in source_objects) == 23398
    source_rules = csv_rows(ROOT / '旧源码规则证据与新模型对照-24项.csv')
    assert len(source_rules) == len({r['rule_id'] for r in source_rules}) == 24
    case_ids = set(re.findall(r'\| (V\d+) \|', (ROOT / '13-模型验收场景与待决策清单.md').read_text()))
    assert len(case_ids) == 39
    for row in source_rules:
        path = ROOT.parent / row['source_file']
        assert 1 <= int(row['line_start']) <= int(row['line_end']) <= len(path.read_text(encoding='utf-8-sig').splitlines())
        assert set(row['new_tables'].split(',')) <= by.keys()
        assert set(row['planned_cases'].split(',')) <= case_ids
    for path in ROOT.glob('*.md'):
        for link in re.findall(r'\]\(([^)]+)\)', path.read_text()):
            if link.startswith(('https://', 'http://', '#')):
                continue
            assert (path.parent / link.split('#')[0]).exists(), (path.name, link, '链接不存在')
    overview = ROOT.parent / '00-数据库模型重建设计工作方案.md'
    for link in re.findall(r'\]\(([^)]+)\)', overview.read_text()):
        if not link.startswith(('https://', 'http://', '#')):
            assert (overview.parent / link.split('#')[0]).exists(), ('00总方案', link)
    profile = (ROOT / '附件-旧183表逐表字段与关系证据档案.md').read_text()
    assert len(re.findall(r'^## ', profile, re.M)) == 183
    assert len(re.findall(r'^\| \d+ \|', profile, re.M)) == len(old_columns) == 2571
    # 验证能拦截破坏租户边界的引用，避免验证器仅打印成功。
    bad = json.loads(json.dumps(model))
    victim = next(t for t in bad['tables'] if any(f['target'] != 'tenant' for f in t['foreign_keys']))
    fk = next(f for f in victim['foreign_keys'] if f['target'] != 'tenant')
    fk['columns'] = fk['columns'][1:]
    fk['target_columns'] = ['id']
    try:
        validate(bad)
    except AssertionError:
        rejection = True
    else:
        raise AssertionError('验证器未拦截租户外键退化')
    result = dict(result='PASS_STATIC_ONLY', tables=len(tables), columns=len(expected),
                  foreign_keys=sum(len(t['foreign_keys']) for t in tables),
                  row_checks=sum(len(t['check_constraints']) for t in tables),
                  partial_unique_indexes=sum(len(t['partial_unique_indexes']) for t in tables),
                  legacy_tables=len(ledger), legacy_columns=len(old_columns),
                  procedure_items=len(processes), view_function_items=len(other),
                  source_hashes_verified=True, tenant_boundary_negative_case_rejected=rejection,
                  source_objects=179, source_rules=24, source_hashes_and_lengths_verified=True,
                  rule_version_authority_structurally_consistent=True,
                  supplement_files=71, supplemental_evidence_hashes_verified=True,
                  file_identity_exchange_contracts_structurally_consistent=True,
                  legacy_fk_status_verified=True, legacy_untrusted_foreign_keys=3,
                  ddl_executed=False, business_cases_executed=False, coverage_accepted=False)
    (ROOT / '设计静态验证结果.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps(result, ensure_ascii=False))


if __name__ == '__main__':
    main()

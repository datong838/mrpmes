"""从无凭据的本地元数据构建证据附件；不连接数据库。"""
from pathlib import Path
import csv
import json
from collections import defaultdict

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT.parent / '旭德MES解析/MES数据库解析/数据导出'


def read(name):
    with (SOURCE / name).open(encoding='utf-8-sig', newline='') as stream:
        return list(csv.DictReader(stream))


def safe(value):
    return str(value).replace('|', '\\|').replace('\r', ' ').replace('\n', ' ')


tables = read('tables.csv')
columns = defaultdict(list)
keys = defaultdict(list)
relations = defaultdict(list)
annotations = defaultdict(list)
targets = {r['legacy_table']: r['target_tables'] for r in
           csv.DictReader((ROOT / '旧表去向台账-183表.csv').open(encoding='utf-8-sig'))}
for row in read('columns.csv'):
    columns[row['table_name']].append(row)
for row in read('primary_keys.csv'):
    keys[row['table_name']].append(row)
fk_rows = read('foreign_keys.csv')
fk_actions = read('foreign_key_actions.csv')
actions_by_name = {r['fk_name']: r for r in fk_actions}
assert {r['fk_name'] for r in fk_rows} == set(actions_by_name)
for row in fk_rows:
    for table_name in {row['parent_table'].split('.')[-1], row['ref_table'].split('.')[-1]}:
        relations[table_name].append({**row, **actions_by_name[row['fk_name']]})
for row in read('extended_properties.csv'):
    if row['property_name'] == 'MS_Description':
        annotations[(row['table_name'], row['column_name'])].append(row['property_value'])

lines = ['# 旧183表逐表字段与关系证据档案', '',
         '来源：tables/columns/primary_keys/foreign_keys/foreign_key_actions/extended_properties.csv；完整展开2571列。只包含结构与注释，不复制业务记录或登录信息。', '',
         '外键已定义不等于历史数据已验证：47条均启用，其中3条is_not_trusted=True；详细边界见23约束状态核对。', '',
         '粒度线索来自实际主键，不代表已确认业务语义；缺主键不能据此认定重复记录可删除。新实体为设计候选；字段注释未覆盖全部旧列，空白不补造解释。规则解析见15文档，能力验收见17文档。', '']
for table in sorted(tables, key=lambda r: r['table_name'].lower()):
    name = table['table_name']
    pk = [r['column_name'] for r in sorted(keys[name], key=lambda r: int(r['key_ordinal']))]
    lines += [f'## {name}', '',
              f"快照行数：{table['row_count']}；主键粒度线索：{', '.join(pk) or '源导出未定义主键'}。",
              f"新设计候选：{targets[name] or '独特业务事实/工具用途待确认'}。", '',
              '| 序号 | 字段 | SQL Server源类型 | 可空 | 身份列 | 原MS_Description |',
              '|---:|---|---|---|---|---|']
    for col in sorted(columns[name], key=lambda r: int(r['column_id'])):
        typ = col['data_type']
        if typ in {'varchar', 'nvarchar', 'char', 'nchar', 'varbinary', 'binary'}:
            length = int(col['max_length'])
            length = length // 2 if length > 0 and typ in {'nvarchar', 'nchar'} else length
            typ += '(' + ('max' if length == -1 else str(length)) + ')'
        elif typ in {'decimal', 'numeric'}:
            typ += f"({col['precision']},{col['scale']})"
        note = '；'.join(annotations[(name, col['column_name'])]) or '未提供'
        lines.append('| ' + ' | '.join(map(safe, [col['column_id'], col['column_name'], typ,
                     col['is_nullable'], col['is_identity'], note])) + ' |')
    lines += ['', '已定义外键列映射（字段名按源导出保留）：']
    lines += ['- `' + json.dumps(r, ensure_ascii=False) + '`' for r in relations[name]] or ['- 无已定义关系记录；不代表没有应用逻辑关系。']
    lines += ['', '待核：增删改入口、字段取值/单位、状态转移、撤销影响、关联报表与权限。', '']
(ROOT / '附件-旧183表逐表字段与关系证据档案.md').write_text('\n'.join(lines))

with (ROOT / '旧47外键状态专项台账.csv').open('w', encoding='utf-8-sig', newline='') as stream:
    writer = csv.DictWriter(stream, fieldnames=list(fk_actions[0]))
    writer.writeheader()
    writer.writerows(fk_actions)
constraint_status = dict(
    evidence_date='2026-10-10', temporal_change_proven=False,
    historical_orphans_checked=False,
    foreign_keys=len(fk_actions),
    enabled=sum(r['is_disabled'] == 'False' for r in fk_actions),
    trusted=sum(r['is_not_trusted'] == 'False' for r in fk_actions),
    untrusted=[r['fk_name'] for r in fk_actions if r['is_not_trusted'] == 'True'],
    not_null_columns=sum(r['is_nullable'] == 'False' for r in read('columns.csv')),
    nullable_columns=sum(r['is_nullable'] == 'True' for r in read('columns.csv')),
    has_default_unspecified=sum(r['has_default'] == '' for r in read('columns.csv')))
(ROOT / '旧库约束状态核对.json').write_text(json.dumps(constraint_status, ensure_ascii=False, indent=2) + '\n')

with (ROOT / '旧视图函数审查台账-26项.csv').open('w', encoding='utf-8-sig', newline='') as stream:
    writer = csv.writer(stream)
    writer.writerow(['kind', 'schema', 'object', 'definition_status', 'required_review', 'acceptance_status'])
    for kind, source, name_column in [('view', 'views.csv', 'view_name'),
                                      ('function', 'functions.csv', 'object_name')]:
        for row in read(source):
            writer.writerow([kind, row['schema_name'], row[name_column], '源码正文已提供且与清单长度核对；见179对象台账',
                             '依赖表/连接粒度/过滤状态/聚合与舍入/空值/日期边界/调用入口/新口径对照', '未通过'])
print(json.dumps({'legacy_tables': len(tables), 'legacy_columns': sum(map(len, columns.values())),
                  'views': len(read('views.csv')), 'functions': len(read('functions.csv'))}, ensure_ascii=False))

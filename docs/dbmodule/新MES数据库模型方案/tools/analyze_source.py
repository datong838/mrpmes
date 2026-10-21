"""只读179个旧SQL定义，生成静态线索和摘要；不是SQL语法或业务验证器。"""
from pathlib import Path
import csv
import hashlib
import json
import re

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT.parent / '旭德MES解析/MES数据库解析/源码导出'
BASE = ROOT.parent / '旭德MES解析/MES数据库解析/数据导出'


def read(path):
    raw = path.read_bytes()
    return raw.decode('utf-16') if raw.startswith((b'\xff\xfe', b'\xfe\xff')) else raw.decode('utf-8-sig')


def scrub(sql, strings=True):
    # 保留换行，避免行号漂移。注释或字符串不作为静态表引用证据。
    pattern = r"N?'(?:''|[^'])*'|--[^\n]*|/\*.*?\*/"
    def replace(match):
        value = match.group()
        if value.startswith(("'", "N'")) and not strings:
            return value
        return ''.join('\n' if c == '\n' else ' ' for c in value)
    return re.sub(pattern, replace, sql, flags=re.S | re.I)


def main():
    with (SOURCE / '源码清单.csv').open(encoding='utf-8-sig', newline='') as f:
        manifest = list(csv.DictReader(f))
    assert len(manifest) == 179
    expected = {(r['kind'], r['schema'], r['name']) for r in manifest}
    existing = {(folder, p.stem.split('.', 1)[0], p.stem.split('.', 1)[1])
                for folder in ['存储过程', '视图', '函数'] for p in (SOURCE / folder).glob('*.sql')}
    assert existing == expected
    old = {}
    for kind, filename, column in [('存储过程', 'procedures.csv', 'proc_name'),
                                    ('视图', 'views.csv', 'view_name'), ('函数', 'functions.csv', 'object_name')]:
        with (BASE / filename).open(encoding='utf-8-sig') as f:
            old[kind] = {r[column].lower() for r in csv.DictReader(f)}
        assert old[kind] == {r['name'].lower() for r in manifest if r['kind'] == kind}
    objects = {r['name'].lower() for r in manifest}
    records = []
    hashes = []
    identifier = r'(?:\[[^\]\n]+\]|[A-Za-z_#][\w#$]*)(?:\s*\.\s*(?:\[[^\]\n]+\]|[A-Za-z_][\w$]*))*'
    for row in manifest:
        path = SOURCE / row['kind'] / (row['schema'] + '.' + row['name'] + '.sql')
        text = read(path)
        definition_body = text.split('\n', 1)[1]
        definition_bytes = len(definition_body.encode('utf-16-le'))
        assert definition_bytes == int(row['def_bytes']), (path.name, '正文长度与清单不符')
        code = scrub(text)
        bare = code.replace('[', '').replace(']', '')
        assert re.search(r'\b(?:CREATE|ALTER)\s+(?:PROCEDURE|PROC|VIEW|FUNCTION)\b', bare, re.I), path.name
        refs = []
        for match in re.finditer(r'\b(FROM|JOIN|INSERT\s+(?:INTO\s+)?|UPDATE|DELETE\s+FROM|MERGE\s+(?:INTO\s+)?)\s*(' + identifier + ')', code, re.I):
            operation = match.group(1).upper()
            obj = re.sub(r'\s+', '', match.group(2)).replace('[', '').replace(']', '')
            if obj.split('.')[-1].startswith('#'):
                continue
            refs.append(dict(operation=operation, object=obj, line=text.count('\n', 0, match.start()) + 1))
        calls = []
        for match in re.finditer(r'\bEXEC(?:UTE)?\s+(?:@\w+\s*=\s*)?(' + identifier + ')', code, re.I):
            obj = re.sub(r'\s+', '', match.group(1)).replace('[', '').replace(']', '')
            calls.append(dict(object=obj, exported=obj.split('.')[-1].lower() in objects,
                              line=text.count('\n', 0, match.start()) + 1))
        markers = {}
        for label, pattern in [('begin_transaction', r'\bBEGIN\s+TRAN(?:SACTION)?\b'),
                               ('commit', r'\bCOMMIT\b'), ('rollback', r'\bROLLBACK\b'),
                               ('nolock', r'\bNOLOCK\b'), ('updlock', r'\bUPDLOCK\b'),
                               ('cursor', r'\bCURSOR\b'), ('error_code', r'@@ERROR'),
                               ('dynamic_exec', r'\bEXEC(?:UTE)?\s*(?:\(|@)|\bsp_executesql\b')]:
            markers[label] = [text.count('\n', 0, m.start()) + 1 for m in re.finditer(pattern, bare, re.I)]
        suspicious = [i for i, line in enumerate(code.splitlines(), 1)
                      if re.search(r'@\w+\s*=\s*OUTPUT\b', line, re.I)]
        definition = re.search(r'\b(?:CREATE|ALTER)\s+(?:PROCEDURE|PROC|VIEW|FUNCTION)\s+(' + identifier + ')', code, re.I)
        def_name = re.sub(r'\s+', '', definition.group(1)).replace('[', '').replace(']', '')
        records.append(dict(kind=row['kind'], schema=row['schema'], object=row['name'],
                            definition_declared_name=def_name,
                            declared_name_differs_from_catalog=def_name.split('.')[-1].lower()!=row['name'].lower(),
                            source_file=path.relative_to(ROOT.parent).as_posix(),
                            lines=len(text.splitlines()), definition_available=True,
                            definition_bytes_match_manifest=True,
                            source_review='静态线索提取；业务通过状态另列',
                            references=refs, calls=calls, markers=markers,
                            output_argument_text_anomaly_lines=suspicious,
                            classification='SQL图表工具候选' if row['name'].lower().startswith('sp_') or row['name']=='fn_diagramobjects' else '业务/平台对象',
                            semantic_acceptance=False))
        hashes.append(dict(path=path.relative_to(ROOT.parent).as_posix(), bytes=path.stat().st_size,
                           sha256=hashlib.sha256(path.read_bytes()).hexdigest()))
    for name in ['源码清单.csv', '_导出摘要.txt', '约束核查.txt', '合并_全部源码.sql']:
        path = SOURCE / name
        hashes.append(dict(path=path.relative_to(ROOT.parent).as_posix(), bytes=path.stat().st_size,
                           sha256=hashlib.sha256(path.read_bytes()).hexdigest()))
    (ROOT / '源码证据清单.json').write_text(json.dumps(hashes, ensure_ascii=False, indent=2) + '\n')
    (ROOT / '旧179对象源码静态解析.json').write_text(json.dumps(records, ensure_ascii=False, indent=2) + '\n')
    with (ROOT / '旧179对象源码审查台账.csv').open('w', encoding='utf-8-sig', newline='') as f:
        writer = csv.writer(f)
        writer.writerow(['kind', 'schema', 'object', 'source_file', 'lines', 'reference_candidates',
                         'called_objects', 'begin_transaction_lines', 'nolock_lines',
                         'output_argument_text_anomaly_lines', 'review_status', 'semantic_acceptance'])
        for r in records:
            writer.writerow([r['kind'], r['schema'], r['object'], r['source_file'], r['lines'],
                             ','.join(sorted({x['object'] for x in r['references']})),
                             ','.join(x['object'] for x in r['calls']),
                             ','.join(map(str, r['markers']['begin_transaction'])),
                             ','.join(map(str, r['markers']['nolock'])),
                             ','.join(map(str, r['output_argument_text_anomaly_lines'])),
                             r['source_review'], False])
    summary = dict(objects=len(records), procedures=sum(r['kind']=='存储过程' for r in records),
                   views=sum(r['kind']=='视图' for r in records), functions=sum(r['kind']=='函数' for r in records),
                   sql_lines=sum(r['lines'] for r in records), original_object_sets_match=True,
                   definition_bytes_all_match_manifest=True,
                   files_with_explicit_begin_transaction=sum(bool(r['markers']['begin_transaction']) for r in records),
                   files_with_nolock=sum(bool(r['markers']['nolock']) for r in records),
                   output_argument_anomaly_objects=[r['object'] for r in records if r['output_argument_text_anomaly_lines']],
                   declaration_name_differs_objects=[r['object'] for r in records if r['declared_name_differs_from_catalog']],
                   source_execution=False, semantic_acceptance=False)
    (ROOT / '源码解析统计.json').write_text(json.dumps(summary, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps(summary, ensure_ascii=False))


if __name__ == '__main__':
    main()

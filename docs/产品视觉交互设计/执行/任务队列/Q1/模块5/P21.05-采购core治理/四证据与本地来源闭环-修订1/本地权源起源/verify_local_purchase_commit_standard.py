from pathlib import Path
import hashlib
import json
import sys
import uuid
from jsonschema import Draft202012Validator, FormatChecker
from referencing import Registry, Resource
from referencing.jsonschema import DRAFT202012

source = Path(sys.argv[1]).resolve()
actual = json.loads(source.read_text())
repo = next(p for p in source.parents if (p / 'AGENTS.md').exists() and (p / 'docs/dbmodule').exists())
src = repo / 'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance'
model_path = repo / 'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json'
assert hashlib.sha256(model_path.read_bytes()).hexdigest() == '46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63'
model = {t['name']: t for t in json.loads(model_path.read_text())['tables']}
state = actual['state']['rows']
catalog = json.loads((src / 'corePurchaseRoleCatalog.json').read_text())
resources = dict(catalog['resources'])
for s in actual['state']['contentSchemas'].values():
    resources[s['schema']['$id']] = s['schema']
for s in actual['fourSchemas'].values():
    resources[s['$id']] = s
registry = Registry().with_resources((uri, Resource.from_contents(schema, default_specification=DRAFT202012)) for uri, schema in resources.items())
checks = []
def passed(name):
    checks.append({'name': name, 'passed': True})
def validate(schema, value):
    Draft202012Validator.check_schema(schema)
    Draft202012Validator(schema, registry=registry, format_checker=FormatChecker()).validate(value)
def encoded(value):
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(',', ':')).encode('utf-8')
def digest(value):
    return hashlib.sha256(encoded(value)).hexdigest()
def scalar(table, column, row):
    value = row[column]
    definition = next(c for c in model[table]['columns'] if c['name'] == column)
    if value is not None and definition['type'] == 'uuid':
        return str(uuid.UUID(value))
    return value

for table, rows in state.items():
    definition = model[table]
    fields = {c['name']: c for c in definition['columns']}
    for row in rows:
        assert set(row) == set(fields)
        for key, field in fields.items():
            assert row[key] is not None or field['nullable']
    for columns in [definition['primary_key'], *definition['unique'], *definition.get('nulls_not_distinct_uniques', [])]:
        nnd = columns in definition.get('nulls_not_distinct_uniques', [])
        seen = set()
        for row in rows:
            values = [scalar(table, c, row) for c in columns]
            if not nnd and None in values:
                continue
            key = json.dumps(values, ensure_ascii=False, sort_keys=True)
            assert key not in seen, (table, columns)
            seen.add(key)
    for fk in definition['foreign_keys']:
        if fk['target'] not in state:
            continue
        for row in rows:
            if any(row[c] is None for c in fk['columns']):
                continue
            expected = [scalar(table, c, row) for c in fk['columns']]
            assert any(expected == [scalar(fk['target'], c, parent) for c in fk['target_columns']] for parent in state[fk['target']]), (table, fk)
    passed('accurate161 columns/full unique sets/owned internal FK ' + table)

for snapshot in state['command_receipt_snapshot']:
    action = snapshot['request_json']['action']
    prefix = 'urn:mrpmes:local-candidate:purchase-author-command:2:' + action + '.'
    validate(resources[prefix + 'logical'], snapshot['request_json'])
    validate(resources[prefix + 'response'], snapshot['response_json'])
    assert digest(snapshot['request_json']) == snapshot['payload_digest']
    assert digest(snapshot['response_json']) == snapshot['response_digest']
    assert snapshot['response_json']['receipt']['replayed'] is False
    assert snapshot['canonicalization_code'] == 'mes.command-envelope.1'
    passed('original full L/R standardSchema and independent raw SHA')
for binding in state['command_execution_binding']:
    action = binding['execution_json']['logicalRequest']['action']
    prefix = 'urn:mrpmes:local-candidate:purchase-author-command:2:' + action + '.'
    validate(resources[prefix + 'execution'], binding['execution_json'])
    validate(resources[prefix + 'transport'], binding['transport_json'])
    assert digest(binding['execution_json']) == binding['execution_digest']
    assert digest(binding['transport_json']) == binding['transport_digest']
    assert binding['route_epoch'] == actual['state']['ownerRoutes'][0]['epoch']
    passed('full E/transport standardSchema and independent raw SHA/actual LOCAL route epoch')
for row in state['domain_draft_revision']:
    validate(actual['state']['contentSchemas']['body']['schema'], row['payload'])
for row in state['domain_draft_line']:
    validate(actual['state']['contentSchemas']['line']['schema'], row['line_payload'])
passed('actual registered typed T and every line standardSchema')

snapshot = state['command_receipt_snapshot'][0]
execution = state['command_execution_binding'][0]
for event in state['outbox_event']:
    action = snapshot['request_json']['action']
    validate(resources['urn:mrpmes:local-candidate:purchase-author-command:2:' + action + '.event'], event['payload'])
    assert event['payload']['createsSecondBusinessEffect'] is False
    assert event['status'] == 'pending' and event['published_at'] is None
passed('event standardSchema and pending outbox cannot create second effect')
for data in state['command_result_document_data']:
    raw = bytes.fromhex(data['body_bytes'][2:])
    assert len(raw) == int(data['byte_size']) and hashlib.sha256(raw).hexdigest() == data['content_digest']
    parsed = json.loads(raw.decode('utf-8'))
    assert encoded(parsed) == raw
    typed = next(r for r in state['command_result_document'] if r['id'] == data['id'])
    doc = next(r for r in state['document_revision'] if r['id'] == typed['document_revision_id'])
    assert doc['sha256'] == typed['content_digest'] == data['content_digest'] and doc['byte_size'] == typed['byte_size'] == data['byte_size']
    if typed['role_code'] == 'draft_effect':
        validate(resources['urn:mrpmes:local-candidate:purchase-author-command:2:' + snapshot['request_json']['action'] + '.business-result'], parsed)
        assert parsed == snapshot['response_json']['result']
    else:
        validate(actual['state']['contentSchemas']['sourceUsed']['schema'], parsed)
        assert parsed['evidence'] == execution['execution_json']['evidence']
        assert parsed['logicalRequestDigest'] == snapshot['payload_digest']
        assert parsed['transportDigest'] == execution['transport_digest'] and parsed['executionDigest'] == execution['execution_digest']
    passed('two document metadata/typed bridge/raw bytes/standardSchema ' + typed['role_code'])

originals = actual['fourJournal']['originals']
assert len(originals) == 4 and len({r['frame']['frameId'] for r in originals}) == 1
for original in originals:
    body = json.loads(original['bodyBytes'])
    validate(actual['fourSchemas'][original['schemaCode']], body)
    assert hashlib.sha256(original['bodyBytes'].encode()).hexdigest() == original['original']['contentDigest']
    assert digest(json.loads(body['canonicalPayloadBytes'])) == body['payloadDigest']
    ref = execution['execution_json']['evidence'][body['role']]['original']
    assert ref == original['original']
    passed('exact actual four original standardSchema/frame/SHA/847 reference ' + body['role'])
output = source.parent / ('local-purchase-standard-' + str(uuid.uuid4()) + '.json')
with output.open('x') as target:
    json.dump({'witness': str(source), 'witnessSHA256': hashlib.sha256(source.read_bytes()).hexdigest(), 'checks': checks,
               'engine': 'jsonschema2020-12 offline registry; independent hashlib and exact161 definitions',
               'limits': ['no SQL execution or external native parents qualification', 'not all predicates/partial indexes/global concurrency/browser proof']}, target, ensure_ascii=False, indent=2)
print(json.dumps({'checks': len(checks), 'output': str(output)}, ensure_ascii=False))

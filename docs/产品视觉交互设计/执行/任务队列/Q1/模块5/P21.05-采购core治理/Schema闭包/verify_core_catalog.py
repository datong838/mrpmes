"""Finite, fail-closed checks. NOT a standards validator / Ajv compile proof.

Supports only the explicitly enumerated vocabulary of this pinned closure.
Unknown keywords and formats fail the entire run, including inside unused defs.
"""
from pathlib import Path
from datetime import date, datetime
from urllib.parse import unquote
from copy import deepcopy
import hashlib
import importlib.util
import json
import re
import uuid

ROOT = next(p for p in Path(__file__).resolve().parents if (p / 'HANDOFF.md').is_file())
CATALOG = ROOT / 'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/coreDraftCatalog.json'
CAT = json.loads(CATALOG.read_text())
OUT = Path(__file__).with_name('有限核查结果.json')
ALLOWED = {'$defs', '$id', '$ref', '$schema', 'additionalProperties', 'allOf', 'const',
           'description', 'else', 'enum', 'format', 'if', 'items', 'maxItems', 'maxLength',
           'minItems', 'minLength', 'not', 'oneOf', 'pattern', 'properties', 'required',
           'then', 'title', 'type'}
RESOURCES = {x['schema']['$id']: x['schema'] for x in CAT['schemaResources']}
seen_keywords = set()
formats = set()


def ptr(doc, pointer):
    assert pointer == '' or pointer.startswith('/')
    for item in pointer.split('/')[1:]:
        item = item.replace('~1', '/').replace('~0', '~')
        doc = doc[int(item)] if isinstance(doc, list) else doc[item]
    return doc


def inspect(schema):
    assert isinstance(schema, (dict, bool))
    if isinstance(schema, bool):
        return
    seen_keywords.update(schema)
    assert not set(schema) - ALLOWED, ('unsupported keyword', set(schema) - ALLOWED)
    if 'format' in schema:
        formats.add(schema['format'])
        assert schema['format'] in {'uuid', 'date', 'date-time'}, ('unsupported format', schema['format'])
    for keyword in ['properties', '$defs']:
        for child in schema.get(keyword, {}).values():
            inspect(child)
    for keyword in ['allOf', 'oneOf']:
        for child in schema.get(keyword, []):
            inspect(child)
    for keyword in ['if', 'then', 'else', 'not', 'items', 'additionalProperties']:
        if keyword in schema:
            inspect(schema[keyword])


def format_valid(value, kind):
    try:
        if kind == 'uuid':
            return bool(re.fullmatch(r'[0-9a-fA-F]{8}(?:-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}', value)) and str(uuid.UUID(value)) == value.lower()
        if kind == 'date':
            return bool(re.fullmatch(r'\d{4}-\d{2}-\d{2}', value)) and date.fromisoformat(value).isoformat() == value
        if kind == 'date-time':
            return bool(re.fullmatch(r'\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})', value)) and datetime.fromisoformat(value.replace('Z', '+00:00')).tzinfo is not None
        raise AssertionError(('unknown format', kind))
    except ValueError:
        return False


def json_equal(left, right):
    """JSON value equality: booleans never equal numbers; arrays retain order.

    Numeric int/float mathematical equality is allowed (1 == 1.0). This is
    limited to Python's parsed JSON numbers, not an arbitrary precision codec.
    """
    if isinstance(left, bool) or isinstance(right, bool):
        return isinstance(left, bool) and isinstance(right, bool) and left is right
    if left is None or right is None:
        return left is None and right is None
    if isinstance(left, (int, float)) or isinstance(right, (int, float)):
        return (isinstance(left, (int, float)) and isinstance(right, (int, float))
                and left == right)
    if isinstance(left, str) or isinstance(right, str):
        return isinstance(left, str) and isinstance(right, str) and left == right
    if isinstance(left, list) or isinstance(right, list):
        return (isinstance(left, list) and isinstance(right, list) and len(left) == len(right)
                and all(json_equal(a, b) for a, b in zip(left, right)))
    if isinstance(left, dict) or isinstance(right, dict):
        return (isinstance(left, dict) and isinstance(right, dict) and left.keys() == right.keys()
                and all(json_equal(left[k], right[k]) for k in left))
    raise AssertionError(('non-JSON value in equality', type(left), type(right)))


def pattern_valid(pattern, value):
    # Python re has different end-anchor/Unicode semantics. Execute the actual
    # ECMAScript expression in bundled Node; no package install or network.
    import subprocess
    if not hasattr(pattern_valid, 'cache'):
        pattern_valid.cache = {}
    key = (pattern, value)
    if key not in pattern_valid.cache:
        code = "let text=''; for await(const chunk of process.stdin) text+=chunk; const [pattern,value]=JSON.parse(text); process.stdout.write(String(new RegExp(pattern,'u').test(value)));"
        result = subprocess.run(['/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node', '--input-type=module', '-e', code],
                                input=json.dumps([pattern, value]), capture_output=True, text=True, check=True)
        assert result.stdout in {'true', 'false'}, 'ECMAScript pattern evaluation unavailable'
        pattern_valid.cache[key] = result.stdout == 'true'
    return pattern_valid.cache[key]


def valid(schema, value, resource=None):
    if isinstance(schema, bool):
        return schema
    resource = schema.get('$id', resource)
    if '$ref' in schema:
        name, marker, frag = schema['$ref'].partition('#')
        target_resource = name or resource
        assert target_resource in RESOURCES, ('unresolved ref', schema['$ref'])
        target = ptr(RESOURCES[target_resource], unquote(frag) if marker else '')
        if not valid(target, value, target_resource):
            return False
    if 'type' in schema:
        t = schema['type']
        assert t in {'object', 'array', 'string', 'boolean', 'integer', 'number', 'null'}, ('unsupported type', t)
        matches = {'object': isinstance(value, dict), 'array': isinstance(value, list),
                   'string': isinstance(value, str), 'boolean': isinstance(value, bool),
                   'integer': isinstance(value, int) and not isinstance(value, bool),
                   'number': isinstance(value, (int, float)) and not isinstance(value, bool),
                   'null': value is None}
        if not matches[t]:
            return False
    if 'const' in schema and not json_equal(value, schema['const']):
        return False
    if 'enum' in schema and not any(json_equal(value, option) for option in schema['enum']):
        return False
    if isinstance(value, dict):
        if any(k not in value for k in schema.get('required', [])):
            return False
        props = schema.get('properties', {})
        if any(k in value and not valid(s, value[k], resource) for k, s in props.items()):
            return False
        if 'additionalProperties' in schema:
            if any(not valid(schema['additionalProperties'], v, resource) for k, v in value.items() if k not in props):
                return False
    if isinstance(value, list):
        if not schema.get('minItems', 0) <= len(value) <= schema.get('maxItems', float('inf')):
            return False
        if 'items' in schema and any(not valid(schema['items'], v, resource) for v in value):
            return False
    if isinstance(value, str):
        if not schema.get('minLength', 0) <= len(value) <= schema.get('maxLength', float('inf')):
            return False
        if 'pattern' in schema and not pattern_valid(schema['pattern'], value):
            return False
        if 'format' in schema and not format_valid(value, schema['format']):
            return False
    if 'allOf' in schema and not all(valid(s, value, resource) for s in schema['allOf']):
        return False
    if 'oneOf' in schema and sum(valid(s, value, resource) for s in schema['oneOf']) != 1:
        return False
    if 'not' in schema and valid(schema['not'], value, resource):
        return False
    if 'if' in schema:
        branch = 'then' if valid(schema['if'], value, resource) else 'else'
        if branch in schema and not valid(schema[branch], value, resource):
            return False
    return True


checks = []


def check(label, value):
    assert value, label
    checks.append({'check': label, 'passed': True})


for pin in CAT['sourcePins']:
    check('source SHA: ' + pin['path'], hashlib.sha256((ROOT / pin['path']).read_bytes()).hexdigest() == pin['sha256'])
for row in CAT['entries']:
    for mode, key in [('B', 'requestPin'), ('R', 'responsePin')]:
        pin = row[key]
        original = ptr(json.loads((ROOT / pin['path']).read_text()), pin['pointer'])
        check(row['identity']['commandCode'] + ' exact ' + mode, json_equal(original, row[mode]))
        inspect(row[mode])
for resource in CAT['schemaResources']:
    inspect(resource['schema'])
    check('resource exact original', json_equal(resource['schema'], json.loads((ROOT / resource['pin']['path']).read_text())))
for edge in CAT['referenceClosure']['resolvedEdges']:
    origin = ptr(json.loads((ROOT / edge['from']['path']).read_text()), edge['from']['pointer'])
    assert origin == edge['ref']
    destination = ptr(json.loads((ROOT / edge['to']['path']).read_text()), edge['to']['pointer'])
    assert isinstance(destination, dict)
check('852 exact ref edges to real source/pointer', len(CAT['referenceClosure']['resolvedEdges']) == 852)
check('847 real committed object defs preserved', len(next(iter(RESOURCES.values()))['$defs']) == 847)

u = '11111111-1111-4111-8111-111111111111'
v = '22222222-2222-4222-8222-222222222222'
t = '2026-10-27T03:00:00Z'
ref = {'id': u, 'expectedVersion': '1'}
headers = {'schemaVersion': 'u21-core.1.native464', 'idempotencyKey': 'core-check-1', 'businessDate': '2026-10-27', 'reason': '有限Schema测试'}
payloads = [
    {'draft': ref, 'draftRevisionId': u, 'targetCommandRevisionId': u, 'validationPolicyRevisionId': u},
    {'draftType': 'purchase.request', 'draft': ref, 'contentDigest': 'a' * 64,
     'intendedCommand': 'purchase.submitRequestDraft', 'dependencySnapshotId': u, 'workflowPolicyRevisionId': u, 'validationReportId': u},
    {'approvalRequest': ref, 'draftId': u, 'contentDigest': 'a' * 64, 'decision': 'approve',
     'decisionEvidenceRevisionIds': [v], 'resolutionReason': '合成独立审核', 'validationReportId': u},
    {'draftType': 'purchase.request', 'draft': ref, 'resolutionReason': '合成撤回', 'approvalRequest': ref},
    {'draftType': 'purchase.request', 'draft': ref, 'resolutionReason': '合成取消'},
]
results = [
    {'validationReportId': u, 'draftRevisionId': u, 'dependencySnapshotId': u,
     'contentDigest': 'a' * 64, 'outcome': 'passed', 'completedAt': t, 'expiresAt': '2026-10-28T03:00:00Z'},
    {'draftId': u, 'approvalRequestId': u, 'state': 'pending'},
    {'approvalRequestId': u, 'decision': 'approved', 'approvalId': u, 'resolutionEventId': v},
    {'draftId': u, 'resolutionEventId': v, 'state': 'draft'},
    {'draftId': u, 'resolutionEventId': v, 'state': 'cancelled'},
]
for i, row in enumerate(CAT['entries']):
    code = row['identity']['commandCode']
    b = {**headers, 'payload': deepcopy(payloads[i])}
    result_kind = ['validated', 'requested', 'recorded', 'recorded', 'recorded'][i]
    receipt = {'receiptId': u, 'commandCode': code, 'idempotencyKey': 'core-check-1',
               'resultKind': result_kind, 'completedAt': t, 'replayed': False,
               'affectedObjects': [{'objectType': 'tenant', 'objectKey': {'id': u},
                                    'versionKind': 'physical_column', 'version': '1', 'versionColumn': 'row_version'}]}
    r = {'status': 'completed', 'receipt': receipt, 'result': deepcopy(results[i])}
    check(code + ' B finite positive', valid(row['B'], b))
    check(code + ' R finite positive incl actual committed object resource', valid(row['R'], r))
    bad = deepcopy(b); bad['payload']['unexpected'] = True
    check(code + ' closed B rejects unknown key', not valid(row['B'], bad))
    bad = deepcopy(r); bad['receipt']['affectedObjects'][0]['version'] = '0'
    check(code + ' external resource rejects physical version zero', not valid(row['R'], bad))
    bad = deepcopy(r); bad['receipt']['affectedObjects'][0]['objectType'] = 'made.up'
    check(code + ' external resource rejects made-up object type', not valid(row['R'], bad))
    if i == 0:
        bad = deepcopy(b); bad['payload']['draftType'] = 'purchase.request'
        check('validate has no draftType', not valid(row['B'], bad))
        for outcome in ['failed', 'incomplete']:
            test = deepcopy(r); test['result']['outcome'] = outcome
            check('validate historical ' + outcome + ' expressible', valid(row['R'], test))
    if i == 1:
        bad = deepcopy(b); bad['payload']['intendedCommand'] = 'purchase.releaseOrder'
        check('purchase.request mismatched target rejected', not valid(row['B'], bad))
    if i == 2:
        bad = deepcopy(b); bad['payload']['decision'] = 'return'
        check('return with report rejected', not valid(row['B'], bad))
        del bad['payload']['validationReportId']
        check('return without report permitted', valid(row['B'], bad))
        bad = deepcopy(r); bad['result']['approvalBindingId'] = u
        check('old core review R rejects modern binding id', not valid(row['R'], bad))
        bad = deepcopy(r); bad['result']['decision'] = 'returned'
        check('returned R cannot carry approval id', not valid(row['R'], bad))
        del bad['result']['approvalId']
        check('returned R without approval id permitted', valid(row['R'], bad))

# Independent equality cases exercise const and enum at the evaluator boundary.
equality_cases = [
    ('true-vs-one', 1, True, False),
    ('false-vs-zero', 0, False, False),
    ('one-vs-true', True, 1, False),
    ('zero-vs-false', False, 0, False),
    ('numeric-one-float', 1, 1.0, True),
    ('numeric-zero-float', 0.0, 0, True),
    ('boolean-true', True, True, True),
    ('boolean-false', False, False, True),
    ('null', None, None, True),
    ('null-vs-false', None, False, False),
    ('string-vs-number', '1', 1, False),
    ('nested-bool-vs-number', {'a': [True, {'b': False}]}, {'a': [1, {'b': 0}]}, False),
    ('nested-reverse-bool-vs-number', {'a': [1, {'b': 0}]}, {'a': [True, {'b': False}]}, False),
    ('object-key-order-number-equivalence', {'a': [1, {'b': False}], 'z': None}, {'z': None, 'a': [1.0, {'b': False}]}, True),
    ('array-order', [1, 2], [2, 1], False),
    ('array-length', [1], [1, 1], False),
    ('object-extra-key', {'a': 1}, {'a': 1, 'b': 2}, False),
    ('array-vs-object', [], {}, False),
]
for label, expected_value, candidate, expected in equality_cases:
    check('strict JSON const ' + label, valid({'const': expected_value}, candidate) is expected)
    check('strict JSON enum ' + label, valid({'enum': [expected_value]}, candidate) is expected)

# Independently resolve every declared edge using original resource root $id.
for edge in CAT['referenceClosure']['resolvedEdges']:
    source_doc = json.loads((ROOT / edge['from']['path']).read_text())
    name, marker, fragment = edge['ref'].partition('#')
    resource_id = name or source_doc['$id']
    assert resource_id in RESOURCES
    assert edge['resourceId'] == resource_id
    resource = next(x for x in CAT['schemaResources'] if x['schema']['$id'] == resource_id)
    assert edge['to']['path'] == resource['pin']['path']
    assert edge['to']['sha256'] == resource['pin']['sha256']
    assert edge['to']['pointer'] == (unquote(fragment) if marker else '')
    ptr(RESOURCES[resource_id], edge['to']['pointer'])
check('852 edges independently resolve from original root $id', True)
check('all registered root resource ids unique', len(RESOURCES) == len(CAT['schemaResources']))
check('no unresolved refs declared', CAT['referenceClosure']['unresolved'] == [])

# A deliberately unknown assertion must fail audit, not be silently accepted.
try:
    inspect({'unevaluatedProperties': False})
except AssertionError:
    check('unsupported keyword fails closed', True)
else:
    raise AssertionError('unsupported keyword was ignored')
seen_keywords.discard('unevaluatedProperties')
check('ECMAScript end anchor rejects trailing LF', not valid({'type': 'string', 'pattern': '^[1-9][0-9]*$'}, '2\n'))
check('ECMAScript digit class rejects Arabic decimal glyphs', not valid({'type': 'string', 'pattern': r'^\d+$'}, '\u0662'))
check('ECMAScript positive ASCII integer remains accepted', valid({'type': 'string', 'pattern': r'^\d+$'}, '22'))
check('ECMAScript literal decimal point remains accepted', valid({'type': 'string', 'pattern': r'^[0-9]+(?:\.[0-9]+)?$'}, '1.25'))
report = {'scope': 'finite source/ref consistency and hand-written evaluator cases only',
          'standardValidatorCompile': False,
          'standardValidatorLimitation': 'No installed Ajv/jsonschema located in prototype, system Python or bundled runtimes; no dependency installed. This evaluator is not a JSON Schema 2020-12 conformance proof.',
          'supportedKeywords': sorted(ALLOWED), 'observedKeywords': sorted(seen_keywords),
          'formats': sorted(formats), 'checks': checks, 'passed': len(checks),
          'schemaClosureComplete': True, 'producerAccepted': False}
OUT.write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
print(json.dumps({'passed': len(checks), 'refEdges': 852, 'standardValidatorCompile': False,
                  'producerAccepted': False}, ensure_ascii=False))

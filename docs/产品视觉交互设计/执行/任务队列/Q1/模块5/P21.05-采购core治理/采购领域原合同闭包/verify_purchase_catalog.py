"""Independent finite provenance/ref and selected 475-body checks, not compile.

Full 46-resource closure is checked structurally without claiming a standards
validator. Selected 475 B cases use the prior explicit-vocabulary finite evaluator;
unsupported vocabulary in that evaluated schema is rejected, never ignored.
"""
from pathlib import Path
from urllib.parse import unquote
from copy import deepcopy
from datetime import date, datetime
import ast
import hashlib
import json
import re
import uuid

ROOT = next(p for p in Path(__file__).resolve().parents if (p / 'HANDOFF.md').is_file())
DOMAIN = ROOT / 'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance'
CAT = json.loads((DOMAIN / 'corePurchaseContractCatalog.json').read_text())
HERE = Path(__file__).parent
checks = []
documents = {}


def check(label, result):
    assert result, label
    checks.append({'check': label, 'passed': True})


def ptr(doc, location):
    assert location == '' or location.startswith('/')
    for key in location.split('/')[1:]:
        key = key.replace('~1', '/').replace('~0', '~')
        doc = doc[int(key)] if isinstance(doc, list) else doc[key]
    return doc


# Reuse only named functions from previous reviewed finite checker; do not execute
# its tests or write its prior evidence. Pin the exact helper code being reused.
helper_file = HERE.parent / 'Schema闭包/verify_core_catalog.py'
helper_raw = helper_file.read_bytes()
helper_sha = hashlib.sha256(helper_raw).hexdigest()
assert helper_sha == '23efb83e0c96439a99f4b76cd4d3e92c1a6a62a6c6eda8e710e1e0484529306a'
selected_functions = {'inspect', 'format_valid', 'json_equal', 'pattern_valid', 'valid'}
module = ast.parse(helper_raw.decode())
functions = ast.Module(body=[x for x in module.body if isinstance(x, ast.FunctionDef) and x.name in selected_functions], type_ignores=[])
ALLOWED = {'$defs', '$id', '$ref', '$schema', 'additionalProperties', 'allOf', 'const', 'description',
           'else', 'enum', 'format', 'if', 'items', 'maxItems', 'maxLength', 'minItems', 'minLength',
           'not', 'oneOf', 'pattern', 'properties', 'required', 'then', 'title', 'type'}
seen_keywords, formats = set(), set()
RESOURCES = {}  # populated after original resource registry is loaded
exec(compile(functions, str(helper_file), 'exec'), globals())

for pin in CAT['sourcePins']:
    raw = (ROOT / pin['path']).read_bytes()
    check('source SHA ' + pin['path'], hashlib.sha256(raw).hexdigest() == pin['sha256'])
    documents[pin['path']] = json.loads(raw)
resources = {x['resourceId']: x for x in CAT['schemaResources']}
RESOURCES.update({uri: x['schema'] for uri, x in resources.items()})
check('46 unique registered resources', len(resources) == len(CAT['schemaResources']) == 46)
for uri, item in resources.items():
    pin = item['pin']; original = ptr(documents[pin['path']], pin['pointer'])
    check('exact resource ' + uri, json_equal(original, item['schema']) and item['schema']['$id'] == uri)

# Independently scan every complete resource, retaining nested $id scope.
actual_refs = {}

def scan(value, path, location, base):
    if isinstance(value, dict):
        base = value.get('$id', base)
        if '$ref' in value:
            key = (path, location + '/$ref')
            candidate = (value['$ref'], base)
            assert key not in actual_refs or actual_refs[key] == candidate
            actual_refs[key] = candidate
        for k, child in value.items():
            scan(child, path, location + '/' + k.replace('~', '~0').replace('/', '~1'), base)
    elif isinstance(value, list):
        for i, child in enumerate(value):
            scan(child, path, location + '/' + str(i), base)

for uri, item in resources.items():
    scan(item['schema'], item['pin']['path'], item['pin']['pointer'], uri)
declared = CAT['referenceClosure']['resolvedEdges']
check('13148 exact distinct ref origins, none omitted', len(actual_refs) == len(declared) == 13148 and len({(e['from']['path'], e['from']['pointer']) for e in declared}) == 13148)
for edge in declared:
    key = (edge['from']['path'], edge['from']['pointer'])
    assert actual_refs[key] == (edge['ref'], edge['baseResourceId'])
    assert ptr(documents[key[0]], key[1]) == edge['ref']
    name, marker, fragment = edge['ref'].partition('#')
    uri = name or edge['baseResourceId']
    assert uri == edge['resourceId'] and uri in resources
    target = resources[uri]
    suffix = unquote(fragment) if marker else ''
    assert edge['to']['path'] == target['pin']['path']
    assert edge['to']['sha256'] == target['pin']['sha256']
    assert edge['to']['pointer'] == target['pin']['pointer'] + suffix
    assert json_equal(ptr(documents[edge['to']['path']], edge['to']['pointer']), ptr(target['schema'], suffix))
check('all declared refs resolve under original resource root ids', True)
check('unresolved is empty', CAT['referenceClosure']['unresolved'] == [])

for i, row in enumerate(CAT['entries']):
    identity = row['identity']; av = identity['actionVariantKey']; chain = row['selectionChain']
    check('actual three-hop inheritance ' + av, len(chain) == 3 and all(x['pin']['pointer'] == '/entries/' + str(134 + i) for x in chain))
    for j, link in enumerate(chain):
        pin = link['pin']; original = ptr(documents[pin['path']], pin['pointer'])
        assert json_equal(original, link['row'])
        assert original['commandCode'] == identity['commandCode'] and original['actionVariantKey'] == av
        if j + 1 < len(chain):
            inheritance = original['inheritFrom']; source = documents[pin['path']][inheritance['source']]
            assert (source['path'], source['sha256'], inheritance['pointer']) == tuple(chain[j + 1]['pin'][k] for k in ['path', 'sha256', 'pointer'])
    for role, pin in row['fiveRolePins'].items():
        original = ptr(documents[pin['path']], pin['pointer'])
        check('exact selected role ' + role + ' ' + av, json_equal(row['fiveRoleSchemas'][role], original) and original['$id'] == pin['uri'])
        assert pin['uri'].startswith('urn:mrpmes:purchasePhase485:' if role == 'execution' else 'urn:mrpmes:purchase477:')
        assert original['properties']['actionVariantKey']['const'] == av
    for key, pin_key in [('B', 'businessPin'), ('businessResult', 'businessResultPin'), ('R', 'responsePin')]:
        pin = row[pin_key]
        check('exact ' + key + ' ' + av, json_equal(row[key], ptr(documents[pin['path']], pin['pointer'])))
    check('B is logical.business reference ' + av, row['fiveRoleSchemas']['logicalRequest']['properties']['business']['$ref'].endswith('#/$defs/business.' + av))
    check('full R is 477 and distinct from 475 businessResult ' + av, row['R']['$id'].startswith('urn:mrpmes:purchase477:response.') and not json_equal(row['R'], row['businessResult']))

u = '11111111-1111-4111-8111-111111111111'
ref = {'id': u, 'expectedVersion': '9007199254740993'}
line = {'clientLineKey': 'LINE-1', 'item': ref, 'purpose': 'production', 'quantity': {'value': '2', 'uomId': u},
        'neededOn': '2026-10-30', 'productionOrder': ref, 'currencyCode': 'CNY', 'requestedPriceUomId': None}
body = {'businessDate': '2026-10-27', 'reason': '有限原Schema反例', 'payload': {'site': ref,
        'requestedOn': '2026-10-27', 'lines': [line], 'draftPolicyRevisionId': u}}
pattern_evidence = []
for i, row in enumerate(CAT['entries']):
    schema = row['B']; inspect(schema)
    if i == 0:
        sample = deepcopy(body)
    elif i == 1:
        sample = deepcopy(body); sample['payload'].update({'draft': ref, 'contentDigest': 'a' * 64})
    else:
        sample = {'businessDate': body['businessDate'], 'reason': body['reason'], 'payload': {'draft': ref, 'contentDigest': 'a' * 64, 'validationReportId': u}}
    check(row['identity']['commandCode'] + ' B integer finite positive', valid(schema, sample))
    bad = deepcopy(sample); bad['payload']['approvalBindingRef'] = u
    check(row['identity']['commandCode'] + ' B rejects transport binding injected into business', not valid(schema, bad))
    bad = deepcopy(sample); bad['payload'].pop(schema['properties']['payload']['required'][-1])
    check(row['identity']['commandCode'] + ' B rejects missing required', not valid(schema, bad))
    bad = deepcopy(sample)
    version_ref = bad['payload']['site'] if i == 0 else bad['payload']['draft']
    version_ref['expectedVersion'] = '2\n'
    check(row['identity']['commandCode'] + ' B rejects trailing LF in exact bigint', not valid(schema, bad))
    if i < 2:
        bad = deepcopy(sample); bad['payload']['lines'][0]['quantity']['value'] = '2\n'
        check('quantity rejects trailing LF ' + str(i), not valid(schema, bad))
        bad = deepcopy(sample); bad['payload']['lines'][0]['quantity']['value'] = '1.25'
        check('original decimal accepts 1.25 ' + str(i), valid(schema, bad))
        bad = deepcopy(sample); bad['payload']['lines'][0]['quantity']['value'] = '1\\x25'
        check('original decimal rejects backslash-x ' + str(i), not valid(schema, bad))
        pattern = schema['properties']['payload']['properties']['lines']['items']['properties']['quantity']['properties']['value']['pattern']
        pattern_evidence.append({'identity': row['identity'], 'pin': {**row['businessPin'], 'pointer': row['businessPin']['pointer'] + '/properties/payload/properties/lines/items/properties/quantity/properties/value/pattern'},
                                 'decodedPattern': pattern, 'decodedPatternCodepoints': [ord(x) for x in pattern], 'decimal_1_25': True, 'backslash_x_25': False,
                                 'decision': 'Original single escaped decimal point preserved. Earlier nested-output escape misreading is corrected by actual codepoint and finite regex checks.'})
    else:
        check('submit B does not contain source author body', set(schema['properties']['payload']['properties']) == {'draft', 'contentDigest', 'validationReportId'})
check('finite bool-number helper remains strict', not valid({'const': True}, 1) and not valid({'enum': [False]}, 0))
report = {'passed': len(checks), 'checks': checks, 'resources': 46, 'refEdges': 13148,
          'standardValidatorCompile': False, 'producerAccepted': False,
          'evaluationScope': 'Only selected 475 B finite cases evaluated; original complete resource/15 role/ref closure checked structurally. No full 477/485 result execution or standards conformance is asserted.',
          'helperPin': {'path': str(helper_file.relative_to(ROOT)), 'sha256': helper_sha},
          'selectedBEvaluatorKeywords': sorted(seen_keywords), 'originalPatternCounterexamples': pattern_evidence}
(HERE / '有限核查结果.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
print(json.dumps({'passed': len(checks), 'resources': 46, 'refEdges': 13148, 'standardValidatorCompile': False, 'originalDecimalPatternPreserved': True}, ensure_ascii=False))

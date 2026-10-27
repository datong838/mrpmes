"""Standard shape/registry and actual codec-projection checks; no issuer proof."""
from pathlib import Path
from copy import deepcopy
import hashlib, json, subprocess
from jsonschema import validators, FormatChecker, exceptions
from referencing import Registry, Resource
from referencing.jsonschema import specification_with

HERE = Path(__file__).resolve().parent
ROOT = next(p for p in HERE.parents if (p / 'HANDOFF.md').exists())
DOMAIN = ROOT / 'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance'
FORMAT = HERE.parent / '采购正文注册完整候选'
NODE = '/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node'
load = lambda p: json.loads(p.read_text())
catalog = load(DOMAIN / 'corePurchaseContractCatalog.json')
new = {p.stem.removesuffix('.schema'): load(p) for p in HERE.glob('*.schema.json')}
resources = {i['resourceId']: i['schema'] for i in catalog['schemaResources']}
specs = {}
for item in catalog['schemaResources']:
    pin = item['pin']
    raw = (ROOT / pin['path']).read_bytes()
    assert hashlib.sha256(raw).hexdigest() == pin['sha256']
    node = json.loads(raw)
    dialect = node.get('$schema') if isinstance(node, dict) else None
    for token in pin.get('pointer', '').split('/')[1:]:
        key = token.replace('~1', '/').replace('~0', '~')
        node = node[int(key)] if isinstance(node, list) else node[key]
        if isinstance(node, dict) and '$schema' in node:
            dialect = node['$schema']
    assert dialect is not None, ('missing actual ancestor dialect', pin)
    specs[item['resourceId']] = specification_with(dialect)
for p in FORMAT.glob('*.schema.json'):
    s = load(p)
    assert s['$id'] not in resources
    resources[s['$id']] = s
    specs[s['$id']] = specification_with(s['$schema'])
for s in new.values():
    assert s['$id'] not in resources
    resources[s['$id']] = s
    specs[s['$id']] = specification_with(s['$schema'])
registry = Registry().with_resources((uri, Resource.from_contents(s, default_specification=specs[uri])) for uri, s in resources.items())
bridge = subprocess.Popen([NODE, str(HERE.parent / '隔离标准Schema工具/node-pattern-bridge.mjs')],
                          stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)

def pattern(validator, value, instance, schema):
    if not isinstance(instance, str):
        return
    bridge.stdin.write(json.dumps({'pattern': value, 'value': instance}) + '\n')
    bridge.stdin.flush()
    result = json.loads(bridge.stdout.readline())
    assert result['ok'], result
    if not result['matched']:
        yield exceptions.ValidationError('Node ECMA Unicode pattern mismatch')

cls = validators.extend(validators.Draft202012Validator, {'pattern': pattern})
# A nested resource's declared dialect must evolve to this process-local class.
validators.validates('https://json-schema.org/draft/2020-12/schema')(cls)
fc = FormatChecker(formats=['uuid', 'date', 'date-time'])
checks = []

def check(label, condition):
    checks.append({'name': label, 'passed': bool(condition)})
    assert condition, label

def valid(name, value):
    return not list(cls(new[name], registry=registry, format_checker=fc).iter_errors(value))

for name, schema in new.items():
    cls.check_schema(schema, format_checker=fc)
    check('meta ' + name, True)
edges = []

def refs(node, base):
    if isinstance(node, dict):
        base = node.get('$id', base)
        if '$ref' in node:
            registry.resolver(base).lookup(node['$ref'])
            edges.append({'base': base, 'ref': node['$ref']})
        for value in node.values():
            refs(value, base)
    elif isinstance(node, list):
        for value in node:
            refs(value, base)

for uri, schema in resources.items():
    refs(schema, uri)
check('all original+format+new registry reference lookups', bool(edges))

# Obtain real outputs of the current codec using its existing teaching fixture.
# No sample is a registered row or posted receipt; only Schema witnesses follow.
prefix = (DOMAIN / 'verify-core-purchase-author-codec.mjs').read_text().split('const results = [];')[0]
sample_js = prefix + "console.log(JSON.stringify({create:run(fixture()),revise:run(revised(fixture()),'revise')}));"
outputs = json.loads(subprocess.check_output([NODE, '--input-type=module', '--eval', sample_js], cwd=DOMAIN, text=True))
uuid = 'a5100000-0000-4000-8000-000000000001'
hash64 = 'a' * 64
doc = {'id': uuid, 'contentSchemaRevisionId': uuid, 'contentDigest': hash64}
role_codes = load(HERE / 'role-registry.candidate.json')['privateEvidenceProfilesNotYetIssued']
evidence = {role: {'role': role, 'schemaCode': code, 'original': deepcopy(doc)} for role, code in role_codes.items()}
for action, out in outputs.items():
    check(action + ' actual codec output ready only as candidate', out['status'] == 'candidate-preimages-computed' and out['actualFixedContentDigest'] is None)
    logical = out['projections']['L']
    transport = {'schemaVersion': 'purchase-author.transport.local.2', 'commandRevisionId': uuid, 'logicalRequest': logical}
    execution = {'schemaVersion': 'purchase-author.execution.local.2', 'tenantId': uuid, 'actorId': uuid,
                 'commandRevisionId': uuid, 'logicalRequest': logical,
                 'capturedAt': '2026-10-28T00:00:00.123456Z', 'recheckedAt': '2026-10-28T00:00:00.123457Z',
                 'evidence': deepcopy(evidence), 'oldObservation': out['oldObservation'],
                 'logicalDigestL': out['candidateDigests']['L'], 'contentDigest': out['candidateDigests']['content'], 'scopeDigest': hash64}
    committed = {'objectType': 'domain_draft', 'objectKey': {'tenant_id': uuid, 'id': uuid},
                 'versionKind': 'physical_column', 'version': '9007199254740995', 'versionColumn': 'version'}
    result = {'draftId': uuid, 'draftVersion': '9007199254740995', 'currentRevisionId': uuid,
              'contentDigest': hash64, 'formalObjectsCreated': False, 'committedBusinessObjects': [committed],
              'authorRevision': 'Q1-PURCHASE-AUTHOR.local.1', 'action': action,
              'bodySchemaRevisionId': uuid, 'lineSchemaRevisionId': uuid, 'scopeDigest': hash64}
    response = {'schemaVersion': 'purchase-author.response.local.2', 'authorRevision': 'Q1-PURCHASE-AUTHOR.local.1',
                'action': action, 'status': 'completed', 'snapshotId': uuid,
                'receipt': {'receiptId': uuid, 'commandCode': logical['identity']['command'],
                            'idempotencyKey': logical['idempotencyKey'],
                            'completedAt': '2026-10-28T00:00:00.123458Z', 'replayed': False}, 'result': result}
    event = {'schemaVersion': 'purchase-author.event.local.2', 'authorRevision': 'Q1-PURCHASE-AUTHOR.local.1',
             'action': action, 'eventId': uuid, 'tenantId': uuid, 'receiptId': uuid,
             'businessResultDocument': doc, 'sourceUsedDocument': doc, 'createsSecondBusinessEffect': False}
    samples = {'logical': logical, 'transport': transport, 'execution': execution,
               'business-result': result, 'response': response, 'event': event}
    for role, value in samples.items():
        check(action + ' teaching shape ' + role, valid(action + '.' + role, value))
    wrong = deepcopy(logical)
    wrong['identity']['av'] = 'AV458-c02a25b13c904d7efc97' if action == 'create' else 'AV458-049e95d0a3755c9f0069'
    check(action + ' rejects swapped action identity', not valid(action + '.logical', wrong))
    wrong = deepcopy(transport)
    wrong['intentRef'] = {'draftId': uuid, 'revisionId': uuid, 'contentSchemaRevisionId': uuid, 'contentDigest': hash64}
    check(action + ' rejects borrowed future-intent transport', not valid(action + '.transport', wrong))
    for key in ['execution_json', 'sourceRows', 'approvalBindingRef']:
        wrong = deepcopy(transport)
        wrong[key] = {}
        check(action + ' no private authority in transport ' + key, not valid(action + '.transport', wrong))
    wrong = deepcopy(execution)
    wrong['oldObservation'] = outputs['revise']['oldObservation'] if action == 'create' else None
    check(action + ' old observation action responsibility', not valid(action + '.execution', wrong))
    wrong = deepcopy(execution)
    wrong['evidence']['authorization'] = deepcopy(evidence['current_source'])
    check(action + ' cannot relabel source as authorization', not valid(action + '.execution', wrong))
    wrong = deepcopy(execution)
    wrong['receiptId'] = uuid
    check(action + ' no own future receipt in execution', not valid(action + '.execution', wrong))
    wrong = deepcopy(response)
    wrong['receipt']['completedAt'] = '2026-10-28T00:00:00.1234567Z'
    check(action + ' rejects timestamp beyond microseconds', not valid(action + '.response', wrong))
    wrong = deepcopy(result)
    wrong['committedBusinessObjects'] = []
    check(action + ' does not accept count-only empty committed result', not valid(action + '.business-result', wrong))
    wrong = deepcopy(result)
    wrong['formalObjectsCreated'] = True
    check(action + ' does not turn draft save into formal purchase', not valid(action + '.business-result', wrong))
    old_proposal = load(FORMAT / (action + '.result.schema.json')) if (FORMAT / (action + '.result.schema.json')).exists() else load(FORMAT / (action + '.local.result.schema.json'))
    check(action + ' proposal-only result remains proposal-only', old_proposal['properties']['effect']['const'] == 'proposal-only-not-executed')

# The independent physical witness predates this new Schema definition. Its
# complete objects must fit, rather than replacing it with a shallow new sample.
witness = load(HERE / '物理接缝正反例/physical-positive-witness.json')
for action, sample in witness['actions'].items():
    for role, key in [('logical', 'logical'), ('transport', 'transport'), ('execution', 'execution'), ('response', 'response')]:
        check(action + ' preexisting physical full witness ' + role, valid(action + '.' + role, sample[key]))
    check(action + ' all17 committed objects preserved in witness', len(sample['response']['result']['committedBusinessObjects']) == 17)
    for mutate, label in [(lambda r: r.update(status='posted'), 'old posted status'),
                          (lambda r: r.pop('receipt'), 'missing receipt'),
                          (lambda r: r['receipt'].update(commandCode='wrong'), 'wrong nested command'),
                          (lambda r: r['receipt'].update(completedAt='2026-10-28T00:00:00Z'), 'not exact UTC6')]:
        wrong = deepcopy(sample['response'])
        mutate(wrong)
        check(action + ' new response rejects ' + label, not valid(action + '.response', wrong))

bridge.stdin.close()
assert bridge.wait() == 0
report = {'scope': 'Standard shape/registry checks and actual current codec L conformance; teaching UUID literals are not instances or issued results.',
          'resourceCount': len(resources), 'resolvedReferenceEdges': len(edges), 'checks': checks,
          'actualRowsCreated': False, 'sourceOrIssuerProven': False, 'writerImplemented': False,
          'sourcePins': {str(p.relative_to(ROOT)): hashlib.sha256(p.read_bytes()).hexdigest() for p in [DOMAIN / 'corePurchaseAuthorCodec.js', DOMAIN / 'corePurchaseContractCatalog.json', FORMAT / '最终交审SHA.json']}}
(HERE / '标准Schema与实际L形状核.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
print(json.dumps({'checks': len(checks), 'resources': len(resources), 'refs': len(edges), 'allPassed': True, 'sourceOrIssuerProven': False}))

"""Exact native464 generic B/R plus their original resource closure.

The schemas are not rewritten or flattened. Consumers must register schemaResources
by their original $id before compiling B/R. Missing refs and changed pins fail closed.
This extracts contracts; it does not issue permission, policies or business results.
"""
from pathlib import Path
from urllib.parse import unquote
import hashlib
import json
import sys

R = Path(__file__).resolve().parents[6]
BASE = 'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/'
SOURCE = BASE + 'bind464/contracts/version.fork.bundle.schema.json'
SELECTION = BASE + 'domainReview516/主代理集中合并/213准确采用及全613身份候选516.json'
COMMITTED = BASE + 'bind464/contracts/committed.objects.schema.json'
PINS = {
    SOURCE: '0cb46abbafd5a44faa79582ca265a595e3abb0082fd838fb7f2e4868b0394f2d',
    SELECTION: '85db1bcf7e3a1d33207c9c41d11dcfa29b3abba400b15846c0a8dca7fa4dd0ee',
    COMMITTED: 'dfc349b580c6817778b7ec5560a12cae6a7348530f86e19659fe8863dd3355b5',
}
ROOTS = [
    ('draft.validateCurrent', 'AV460-f8a6be3f92c17db8d4d6', 'c01321b600d1922f294a0be8', 'ca35e47ebaef48bf0e3b81fa'),
    ('draft.submitForApproval', 'AV460-ed86f021c2111aa68fe6', 'bf4f9d4c1572b63ee8ca1c50', '209d4c39274556708a0749bc'),
    ('draft.reviewApproval', 'AV460-ff39ef66e6fc1ea952aa', 'fecd107ef656afdf47ea0ee3', '3f661b8d3ad2d46f667d5716'),
    ('draft.withdrawApproval', 'AV460-6379cd8ffaf2c7d58ca8', '741436aa4e630bc001eca204', '14a45a9837abc58e17bd2ec7'),
    ('draft.cancelEditable', 'AV460-0b4372217bafb7fb1ba4', 'e75683628e8b9fd6bbddd1dd', '9cd5c7ff357e28d7312bd087'),
]


def pointer(document, value):
    assert not value or value.startswith('/'), ('unsupported fragment', value)
    result = document
    for segment in value.split('/')[1:]:
        segment = segment.replace('~1', '/').replace('~0', '~')
        result = result[int(segment)] if isinstance(result, list) else result[segment]
    return result


def escape(value):
    return str(value).replace('~', '~0').replace('/', '~1')


class Sources:
    def __init__(self):
        self.documents = {}

    def read(self, path, expected=None):
        raw = (R / path).read_bytes()
        sha = hashlib.sha256(raw).hexdigest()
        if expected is not None:
            assert sha == expected, ('source changed; re-read before adoption', path, sha)
        value = json.loads(raw)
        previous = self.documents.get(path)
        assert previous is None or previous['sha256'] == sha, ('source changed during generation', path)
        self.documents[path] = {'sha256': sha, 'document': value}
        return value

    def pin(self, path, location=''):
        return {'path': path, 'sha256': self.documents[path]['sha256'], 'pointer': location}


def build():
    sources = Sources()
    bundle = sources.read(SOURCE, PINS[SOURCE])
    selected = sources.read(SELECTION, PINS[SELECTION])
    committed = sources.read(COMMITTED, PINS[COMMITTED])
    assert committed['$id'] == 'urn:mrpmes:bind464:committed.objects'
    # The integration462 result is historical evidence, not this closure's proof.
    integration_path = BASE + 'integration462/资源解析待核结果.json'
    integration = sources.read(integration_path, 'b30f57811f5accb32ea786ad95bc40e2ea11d8d68b136006c850c8a227d9c88b')
    assert integration == {'resources': 186, 'references': 5624, 'missing': [], 'conflicts': []}

    rows = []
    for code, av, b, r in ROOTS:
        matches = [(i, x) for i, x in enumerate(selected['entries'])
                   if x.get('commandCode') == code and x.get('actionVariantKey') == av]
        assert len(matches) == 1, (code, av, len(matches))
        index, identity = matches[0]
        assert identity['pageId'] == 'ADM-02' and identity['futureMode'] == 'interactive_subtask'
        override = pointer(selected, identity['localOverridePointer'])
        assert all(override[k] == identity[k] for k in ['unitKey', 'actionVariantKey', 'commandCode'])
        detailed_pin = override['detailedDesign']
        detailed_doc = sources.read(detailed_pin['path'], detailed_pin['sha256'])
        detailed = pointer(detailed_doc, detailed_pin['pointer'])
        assert all(detailed[k] == identity[k] for k in ['unitKey', 'actionVariantKey', 'commandCode'])
        request_pointer, response_pointer = f'/$defs/{b}/oneOf/0', f'/$defs/{r}/oneOf/0'
        assert detailed['businessOriginal']['path'] == SOURCE
        assert detailed['businessOriginal']['pointer'] + '/oneOf/0' == request_pointer
        assert detailed['responseOriginal']['path'] == SOURCE
        assert detailed['responseOriginal']['pointer'] + '/oneOf/0' == response_pointer
        req, resp = pointer(bundle, request_pointer), pointer(bundle, response_pointer)
        assert req['properties']['schemaVersion']['const'] == 'u21-core.1.native464'
        assert resp['properties']['receipt']['properties']['commandCode']['const'] == code
        for role, pin in detailed['fiveRolePins'].items():
            doc = sources.read(pin['path'], pin['sha256'])
            schema = pointer(doc, pin['pointer'])
            assert schema['$id'] == pin['uri'], (role, pin)
        rows.append({
            'identity': identity, 'selectionPointer': f'/entries/{index}',
            'detailedDesignPin': detailed_pin, 'fiveRolePins': detailed['fiveRolePins'],
            'requestPin': sources.pin(SOURCE, request_pointer),
            'responsePin': sources.pin(SOURCE, response_pointer), 'B': req, 'R': resp,
        })

    # Register real resources. Local fragments always resolve against their own
    # original resource, rather than accidentally against the version bundle.
    resources = {committed['$id']: (COMMITTED, committed)}
    edges = []
    walked = set()

    def walk(node, path, location, resource):
        key = (path, location)
        if key in walked:
            return
        walked.add(key)
        if isinstance(node, list):
            for i, child in enumerate(node):
                walk(child, path, location + '/' + str(i), resource)
        elif isinstance(node, dict):
            if '$id' in node:
                assert node['$id'] == resource, ('unexpected resource boundary', path, location)
            if '$ref' in node:
                ref = node['$ref']
                name, marker, fragment = ref.partition('#')
                target_resource = name or resource
                assert target_resource in resources, ('unresolved resource', path, location, ref)
                target_path, target_doc = resources[target_resource]
                target_pointer = unquote(fragment) if marker else ''
                target = pointer(target_doc, target_pointer)
                edges.append({'from': sources.pin(path, location + '/$ref'), 'ref': ref,
                              'to': sources.pin(target_path, target_pointer), 'resourceId': target_resource})
                walk(target, target_path, target_pointer, target_resource)
            for k, child in node.items():
                if k not in ('$ref', '$defs'):
                    walk(child, path, location + '/' + escape(k), resource)

    # B/R themselves have no local references into the seven-branch bundle;
    # their sole external resource is complete, preserving all 847 typed cases.
    for row in rows:
        for mode, pin_key in [('B', 'requestPin'), ('R', 'responsePin')]:
            walk(row[mode], SOURCE, row[pin_key]['pointer'], bundle['$id'])
    assert len(committed['$defs']) == len(committed['oneOf']) == 847
    assert len(edges) == 852, len(edges)
    validate = rows[0]['B']['properties']['payload']
    assert 'draftType' not in validate['properties']
    submit = rows[1]['B']['properties']['payload']['properties']
    assert 'purchase.request' in submit['draftType']['enum']
    assert 'purchase.submitRequestDraft' in submit['intendedCommand']['enum']
    review_result = rows[2]['R']['properties']['result']['properties']
    assert 'approvalId' in review_result and 'approvalBindingId' not in review_result
    return {
        'revision': 'Q1-core-native-draft-20261027.2',
        'scope': 'Exact existing native464 generic B/R and original resource closure. Not a policy, producer, runtime permission or business acceptance.',
        'coreSchemaVersion': 'u21-core.1.native464',
        'consumer': 'Register every schemaResources[].schema by original $id before compiling entries[].B/R. Do not compile B/R without these resources, rewrite URNs, or treat Schema validation as authorization.',
        'selection': sources.pin(SELECTION), 'source': sources.pin(SOURCE),
        'schemaResources': [{'pin': sources.pin(COMMITTED), 'schema': committed}],
        'referenceClosure': {'rootSchemas': 10, 'resolvedEdges': edges, 'unresolved': [],
                             'integration462HistoricalResult': sources.pin(integration_path)},
        'sourcePins': [sources.pin(path) for path in sorted(sources.documents)],
        'entries': rows,
    }


if __name__ == '__main__':
    result = build()
    output = Path(__file__).with_name('coreDraftCatalog.json')
    text = json.dumps(result, ensure_ascii=False, indent=2) + '\n'
    if '--check' in sys.argv:
        assert output.read_text() == text, 'exact source projection changed; re-read before generation'
    else:
        output.write_text(text)
    print(json.dumps({'mode': 'check' if '--check' in sys.argv else 'write',
                      'existingIdentities': len(result['entries']), 'exactNativeSchemas': 10,
                      'resourceSchemas': len(result['schemaResources']),
                      'resolvedReferenceEdges': len(result['referenceClosure']['resolvedEdges']),
                      'notProducerAcceptance': True}, ensure_ascii=False))
